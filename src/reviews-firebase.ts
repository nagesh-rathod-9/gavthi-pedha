import { initializeApp } from 'firebase/app';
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
}

export interface PublicReviewRecord {
  id: string;
  name: string;
  city: string;
  products: string[];
  rating: number;
  comment: string;
  dateLabel: string;
  createdAtMs: number;
}

export interface NewReviewInput {
  name: string;
  city: string;
  products: string[];
  rating: number;
  comment: string;
}

const VALID_PRODUCT_IDS = [
  'gavthi-pedha',
  'fresh-paneer',
  'danedar-khawa',
  'pure-cow-ghee',
];

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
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
  const products = [...new Set(input.products.map((product) => product.trim()))];
  const comment = input.comment.trim().slice(0, 500);
  const rating = Number(input.rating);

  return {
    name,
    city,
    products,
    rating,
    comment,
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
          products: Array.isArray(data.products)
            ? data.products.filter((product): product is string => typeof product === 'string')
            : typeof data.product === 'string'
              ? [data.product]
              : [],
          rating: typeof data.rating === 'number' ? data.rating : 5,
          comment: typeof data.comment === 'string' ? data.comment : '',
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
    payload.products.length < 1 ||
    payload.products.length > VALID_PRODUCT_IDS.length ||
    payload.products.some((product) => !VALID_PRODUCT_IDS.includes(product)) ||
    payload.comment.length < 5 ||
    !Number.isInteger(payload.rating) ||
    payload.rating < 1 ||
    payload.rating > 5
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
