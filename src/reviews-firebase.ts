import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  collection,
  doc,
  getDocFromServer,
  getFirestore,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export interface PublicReviewRecord {
  id: string;
  name: string;
  city: string;
  product: string;
  rating: number;
  comment: string;
  photoData: string;
  dateLabel: string;
  createdAtMs: number;
}

export interface NewReviewInput {
  name: string;
  city: string;
  product: string;
  rating: number;
  comment: string;
  photoData: string;
}

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

function formatReviewDate(createdAt: unknown): { dateLabel: string; ms: number } {
  if (createdAt instanceof Timestamp) {
    const d = createdAt.toDate();
    return {
      dateLabel: d.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      ms: d.getTime(),
    };
  }
  const now = new Date();
  return {
    dateLabel: now.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    ms: now.getTime(),
  };
}

function sanitizeReviewPayload(input: NewReviewInput) {
  const name = input.name.trim().slice(0, 60);
  const city = input.city.trim().slice(0, 60);
  const product = input.product.trim().slice(0, 80);
  const comment = input.comment.trim().slice(0, 500);
  const rating = Math.min(5, Math.max(1, Math.round(Number(input.rating) || 5)));
  const photoData =
    typeof input.photoData === 'string' &&
    input.photoData.length <= 120000 &&
    (input.photoData === '' ||
      /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(
        input.photoData
      ))
      ? input.photoData
      : '';

  return {
    name,
    city,
    product,
    rating,
    comment,
    photoData,
    isPublic: true,
    createdAt: serverTimestamp(),
  };
}

export function subscribePublicReviews(
  onUpdate: (reviews: PublicReviewRecord[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const pathForReviews = 'reviews';
  const reviewsQuery = query(
    collection(db, pathForReviews),
    where('isPublic', '==', true),
    limit(50)
  );

  return onSnapshot(
    reviewsQuery,
    (snapshot) => {
      const items: PublicReviewRecord[] = snapshot.docs.map((snap) => {
        const data = snap.data();
        const { dateLabel, ms } = formatReviewDate(data.createdAt);
        return {
          id: snap.id,
          name: typeof data.name === 'string' ? data.name : 'ग्राहक',
          city: typeof data.city === 'string' ? data.city : '',
          product: typeof data.product === 'string' ? data.product : '',
          rating: typeof data.rating === 'number' ? data.rating : 5,
          comment: typeof data.comment === 'string' ? data.comment : '',
          photoData: typeof data.photoData === 'string' ? data.photoData : '',
          dateLabel,
          createdAtMs: ms,
        };
      });
      items.sort((a, b) => b.createdAtMs - a.createdAtMs);
      onUpdate(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, pathForReviews);
      } catch (wrappedError) {
        if (onError) onError(wrappedError);
      }
    }
  );
}

export async function submitPublicReview(input: NewReviewInput): Promise<string> {
  const pathForReviews = 'reviews';
  const reviewId = `rev_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const payload = sanitizeReviewPayload(input);

  if (
    payload.name.length < 2 ||
    payload.city.length < 2 ||
    payload.comment.length < 5
  ) {
    throw new Error('कृपया सर्व आवश्यक माहिती अचूक भरा.');
  }

  try {
    await setDoc(doc(db, pathForReviews, reviewId), payload);
    return reviewId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${pathForReviews}/${reviewId}`);
  }
}

declare global {
  interface Window {
    gavthiReviewsApi?: {
      subscribePublicReviews: typeof subscribePublicReviews;
      submitPublicReview: typeof submitPublicReview;
    };
  }
}

window.gavthiReviewsApi = {
  subscribePublicReviews,
  submitPublicReview,
};
window.dispatchEvent(new CustomEvent('gavthi-reviews-ready'));
