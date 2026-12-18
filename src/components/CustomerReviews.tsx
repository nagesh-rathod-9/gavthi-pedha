import { useEffect, useState, type FormEvent } from 'react';
import { Star, X } from 'lucide-react';
import type {
  ProductTranslation,
  TranslationSchema,
} from '../../content/translations';
import type { PublicReviewRecord } from '../reviews-firebase';
import { Button } from './Button';
import { Card } from './Card';

interface CustomerReviewsProps {
  text: TranslationSchema['reviews']['customerReviews'];
  products: ProductTranslation[];
}

type ReviewField = 'name' | 'city' | 'products' | 'rating' | 'comment';
type ReviewErrors = Partial<Record<ReviewField, string>>;

export function CustomerReviews({ text, products }: CustomerReviewsProps) {
  const [reviews, setReviews] = useState<PublicReviewRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [errors, setErrors] = useState<ReviewErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'success' | 'error' | null>(null);

  useEffect(() => {
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;

    void import('../reviews-firebase')
      .then(({ subscribePublicReviews }) => {
        if (cancelled) return;
        unsubscribe = subscribePublicReviews(
          (nextReviews) => {
            setReviews(nextReviews);
            setIsLoading(false);
            setLoadError(false);
          },
          () => {
            setIsLoading(false);
            setLoadError(true);
          }
        );
      })
      .catch((error: unknown) => {
        console.error('Failed to initialize customer reviews', error);
        if (!cancelled) {
          setIsLoading(false);
          setLoadError(true);
        }
      });

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);

  useEffect(() => {
    if (!isFormOpen) return;

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsFormOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFormOpen]);

  function handleProductToggle(productId: string, checked: boolean) {
    setSelectedProductIds((current) =>
      checked
        ? [...current, productId]
        : current.filter((id) => id !== productId)
    );
    setErrors((current) => ({ ...current, products: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const selectedProducts = products.filter((product) =>
      selectedProductIds.includes(product.id)
    );
    const nextErrors: ReviewErrors = {};

    if (name.trim().length < 2) {
      nextErrors.name = text.validation.nameRequired;
    }
    if (city.trim().length < 2) {
      nextErrors.city = text.validation.cityRequired;
    }
    if (selectedProducts.length === 0) {
      nextErrors.products = text.validation.productRequired;
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      nextErrors.rating = text.validation.ratingRequired;
    }
    if (comment.trim().length < 5) {
      nextErrors.comment = text.validation.commentRequired;
    }

    setErrors(nextErrors);
    setSubmitStatus(null);
    if (Object.keys(nextErrors).length > 0 || selectedProducts.length === 0) return;

    setIsSubmitting(true);
    try {
      const { submitPublicReview } = await import('../reviews-firebase');
      await submitPublicReview({
        name,
        city,
        products: selectedProducts.map((product) => product.id),
        rating,
        comment,
      });
      setName('');
      setCity('');
      setSelectedProductIds([]);
      setRating(0);
      setComment('');
      setSubmitStatus('success');
    } catch (error) {
      console.error('Failed to submit customer review', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClassName =
    'w-full min-h-[44px] rounded-[2px] border border-[#E5D4B3] bg-[#FFF6E5] px-3 py-2 text-[15px] text-[#2D1B10] placeholder:text-[#6E4F33]/75 focus:border-[#7A2E1D] focus:outline-none focus:ring-2 focus:ring-[#E8A317]/40';

  return (
    <section
      aria-labelledby="written-reviews-heading"
      className="pt-8 md:pt-10"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h3
            id="written-reviews-heading"
            className="text-[22px] font-semibold text-[#7A2E1D] sm:text-[26px]"
          >
            {text.heading}
          </h3>
          <Button
            type="button"
            variant="primary"
            className="!hidden"
            onClick={() => {
              setErrors({});
              setSubmitStatus(null);
              setIsFormOpen(true);
            }}
          >
            {text.writeHeading}
          </Button>
        </div>

        <div aria-live="polite">
          {isLoading && (
            <Card>
              <p className="text-[14px] text-[#6E4F33]">{text.loadingMessage}</p>
            </Card>
          )}
          {loadError && (
            <Card>
              <p role="alert" className="text-[14px] text-[#A51D2D]">
                {text.loadErrorMessage}
              </p>
            </Card>
          )}
          {!isLoading && !loadError && reviews.length === 0 && (
            <Card>
              <p className="text-[14px] text-[#6E4F33]">{text.emptyMessage}</p>
            </Card>
          )}
          {reviews.length > 0 && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {reviews.map((review) => {
                const productNames = review.products
                  .map((productId) =>
                    products.find((product) => product.id === productId)?.name
                      ?? productId
                  )
                  .join(' · ');

                return (
                  <Card key={review.id} className="space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-[#2D1B10]">{review.name}</p>
                        <p className="text-[13px] text-[#6E4F33]">
                          {review.city} · {productNames}
                        </p>
                      </div>
                      <time className="shrink-0 text-[12px] text-[#6E4F33]">
                        {review.dateLabel}
                      </time>
                    </div>
                    <div
                      role="img"
                      aria-label={text.ratingOptionLabel(review.rating)}
                      className="flex text-[#D4910F]"
                    >
                      {[1, 2, 3, 4, 5].map((value) => (
                        <Star
                          key={value}
                          size={16}
                          strokeWidth={1.8}
                          fill={value <= review.rating ? 'currentColor' : 'transparent'}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <p className="whitespace-pre-wrap break-words text-[14px] text-[#2D1B10]">
                      {review.comment}
                    </p>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {isFormOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-form-heading"
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#2D1B10]/65 p-3 backdrop-blur-sm sm:p-5"
          onClick={(event) => {
            if (event.target === event.currentTarget) setIsFormOpen(false);
          }}
        >
          <div className="my-auto max-h-[calc(100dvh-24px)] w-full max-w-[560px] overflow-y-auto rounded-[2px] border border-[#E5D4B3] bg-[#FFFDF9] p-4 shadow-[0_18px_40px_rgba(45,27,16,0.35)] sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h4 id="review-form-heading" className="text-[18px] font-semibold text-[#7A2E1D]">
                {text.writeHeading}
              </h4>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                aria-label={text.closeLabel}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] text-[#7A2E1D] hover:bg-[#7A2E1D]/10"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="review-name" className="mb-1 block text-[14px] font-medium">
                    {text.nameLabel}
                  </label>
                  <input
                    id="review-name"
                    autoFocus
                    autoComplete="name"
                    maxLength={60}
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      setErrors((current) => ({ ...current, name: undefined }));
                    }}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'review-name-error' : undefined}
                    className={inputClassName}
                  />
                  {errors.name && (
                    <p id="review-name-error" role="alert" className="mt-1 text-[13px] text-[#A51D2D]">
                      {errors.name}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="review-city" className="mb-1 block text-[14px] font-medium">
                    {text.cityLabel}
                  </label>
                  <input
                    id="review-city"
                    autoComplete="address-level2"
                    maxLength={60}
                    value={city}
                    onChange={(event) => {
                      setCity(event.target.value);
                      setErrors((current) => ({ ...current, city: undefined }));
                    }}
                    aria-invalid={Boolean(errors.city)}
                    aria-describedby={errors.city ? 'review-city-error' : undefined}
                    className={inputClassName}
                  />
                  {errors.city && (
                    <p id="review-city-error" role="alert" className="mt-1 text-[13px] text-[#A51D2D]">
                      {errors.city}
                    </p>
                  )}
                </div>
              </div>

              <fieldset
                aria-describedby={errors.products ? 'review-products-error' : undefined}
                className="space-y-2"
              >
                <legend className="mb-1 text-[14px] font-medium">{text.productLabel}</legend>
                <p className="text-[13px] text-[#6E4F33]">{text.productHint}</p>
                <div className="grid grid-cols-2 gap-2">
                  {products.map((product) => (
                    <label
                      key={product.id}
                      className="flex min-h-[42px] min-w-0 items-center gap-2 rounded-[2px] border border-[#E5D4B3] bg-[#FFF6E5] px-2.5 text-[14px] font-medium"
                    >
                      <input
                        type="checkbox"
                        name="review-products"
                        value={product.id}
                        checked={selectedProductIds.includes(product.id)}
                        onChange={(event) => handleProductToggle(product.id, event.target.checked)}
                        className="h-4 w-4 shrink-0 accent-[#7A2E1D]"
                      />
                      <span className="min-w-0">{product.name}</span>
                    </label>
                  ))}
                </div>
                {errors.products && (
                  <p id="review-products-error" role="alert" className="text-[13px] text-[#A51D2D]">
                    {errors.products}
                  </p>
                )}
              </fieldset>

              <fieldset
                aria-describedby={errors.rating ? 'review-rating-error' : undefined}
              >
                <legend className="mb-1 block text-[14px] font-medium">
                  {text.ratingLabel}
                </legend>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      aria-label={text.ratingOptionLabel(value)}
                      aria-pressed={rating === value}
                      onClick={() => setRating(value)}
                      className="rounded-sm p-1 text-[#D4910F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A2E1D]"
                    >
                      <Star
                        size={28}
                        strokeWidth={1.8}
                        fill={value <= rating ? 'currentColor' : 'transparent'}
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
                {errors.rating && (
                  <p id="review-rating-error" role="alert" className="mt-1 text-[13px] text-[#A51D2D]">
                    {errors.rating}
                  </p>
                )}
              </fieldset>

              <div>
                <label htmlFor="review-comment" className="mb-1 block text-[14px] font-medium">
                  {text.commentLabel}
                </label>
                <textarea
                  id="review-comment"
                  rows={4}
                  maxLength={500}
                  value={comment}
                  onChange={(event) => {
                    setComment(event.target.value);
                    setErrors((current) => ({ ...current, comment: undefined }));
                  }}
                  placeholder={text.commentPlaceholder}
                  aria-invalid={Boolean(errors.comment)}
                  aria-describedby={errors.comment ? 'review-comment-error' : undefined}
                  className={`${inputClassName} min-h-[100px] resize-y`}
                />
                {errors.comment && (
                  <p id="review-comment-error" role="alert" className="mt-1 text-[13px] text-[#A51D2D]">
                    {errors.comment}
                  </p>
                )}
              </div>

              <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
                {isSubmitting ? text.submittingLabel : text.submitButton}
              </Button>

              {submitStatus === 'success' && (
                <p role="status" className="text-[14px] font-medium text-[#4F6B3A]">
                  {text.successMessage}
                </p>
              )}
              {submitStatus === 'error' && (
                <p role="alert" className="text-[14px] font-medium text-[#A51D2D]">
                  {text.submitErrorMessage}
                </p>
              )}
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
