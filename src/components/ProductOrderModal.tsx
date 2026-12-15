import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { ProductTranslation, TranslationSchema } from '../../content/translations';
import { Button } from './Button';

export interface ProductOrderModalProps {
  isOpen: boolean;
  initialProduct: ProductTranslation | null;
  products: ProductTranslation[];
  modalText: TranslationSchema['orderModal'];
  whatsappNumber: string;
  onClose: () => void;
}

interface ModalErrors {
  name?: string;
  mobile?: string;
  address?: string;
  products?: string;
  location?: string;
}

interface CurrentLocation {
  latitude: number;
  longitude: number;
}

interface ProductOrderLine {
  product: ProductTranslation;
  weightGrams: number;
  estimatedTotal: number;
}

export function ProductOrderModal({
  isOpen,
  initialProduct,
  products,
  modalText,
  whatsappNumber,
  onClose,
}: ProductOrderModalProps) {
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [weights, setWeights] = useState<Record<string, string>>({});
  const [sweetness, setSweetness] = useState(modalText.sweetnessOptions[0].value);
  const [packing, setPacking] = useState(modalText.packingOptions[0].value);
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [location, setLocation] = useState<CurrentLocation | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [canRetryLocation, setCanRetryLocation] = useState(false);
  const [errors, setErrors] = useState<ModalErrors>({});
  const [readyUrl, setReadyUrl] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const defaultWeight = modalText.weights.find((weight) => weight.grams === 1000)?.grams
        ?? modalText.weights[0]?.grams
        ?? 1000;
      setSelectedProductIds(initialProduct ? [initialProduct.id] : []);
      setWeights(
        Object.fromEntries(products.map((product) => [product.id, String(defaultWeight)]))
      );
      setLocation(null);
      setIsLocating(false);
      setCanRetryLocation(false);
      setErrors({});
      setReadyUrl(null);
    }
  }, [isOpen, initialProduct?.id]);

  useEffect(() => {
    setSweetness(modalText.sweetnessOptions[0].value);
    setPacking(modalText.packingOptions[0].value);
  }, [modalText]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedProductOrders: ProductOrderLine[] = products
    .filter((product) => selectedProductIds.includes(product.id))
    .map((product) => {
      const weightGrams = Number(weights[product.id] ?? 1000);
      return {
        product,
        weightGrams,
        estimatedTotal: Math.round((weightGrams * product.pricePerKg) / 1000),
      };
    });
  const activeProduct = selectedProductOrders[0]?.product;
  const estimatedTotal = selectedProductOrders.reduce(
    (total, productOrder) => total + productOrder.estimatedTotal,
    0
  );
  const showSweetnessField = selectedProductOrders.some(
    ({ product }) => product.category === 'sweet' || product.category === 'khawa'
  );

  function handleProductToggle(productId: string, isSelected: boolean) {
    const defaultWeight = String(
      modalText.weights.find((weight) => weight.grams === 1000)?.grams ??
        modalText.weights[0]?.grams ??
        1000
    );
    if (isSelected) {
      setSelectedProductIds((current) => [...current, productId]);
      setWeights((current) => ({ ...current, [productId]: defaultWeight }));
      setErrors((current) => ({ ...current, products: undefined }));
    } else {
      setSelectedProductIds((current) => current.filter((id) => id !== productId));
      setWeights((current) => {
        const { [productId]: _removed, ...remaining } = current;
        return remaining;
      });
    }
    setReadyUrl(null);
  }

  function handleGetLocation() {
    setLocation(null);
    setIsLocating(true);
    setCanRetryLocation(false);
    setReadyUrl(null);
    setErrors((current) => ({ ...current, location: undefined }));

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setIsLocating(false);
      setCanRetryLocation(true);
      setErrors((current) => ({
        ...current,
        location: modalText.validation.locationUnsupported,
      }));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setIsLocating(false);
        setCanRetryLocation(false);
        setErrors((current) => ({ ...current, location: undefined }));
      },
      (error) => {
        const message =
          error.code === error.PERMISSION_DENIED
            ? modalText.validation.locationPermissionDenied
            : error.code === error.POSITION_UNAVAILABLE
              ? modalText.validation.locationPositionUnavailable
              : modalText.validation.locationTimeout;
        setIsLocating(false);
        setCanRetryLocation(true);
        setErrors((current) => ({ ...current, location: message }));
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanMobile = mobile.replace(/\D/g, '');
    const cleanAddress = address.trim();

    const nextErrors: ModalErrors = {};
    if (cleanName.length < 2) nextErrors.name = modalText.validation.nameRequired;
    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      nextErrors.mobile = modalText.validation.mobileInvalid;
    }
    if (selectedProductOrders.length === 0) {
      nextErrors.products = modalText.validation.productsRequired;
    }
    if (cleanAddress.length < 3) {
      nextErrors.address = modalText.validation.addressRequired;
    }
    if (!location || isLocating) {
      nextErrors.location = isLocating
        ? modalText.locatingMessage
        : errors.location ?? modalText.validation.locationRequired;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !location || isLocating) {
      setReadyUrl(null);
      return;
    }

    const message = modalText.whatsappOrderTemplate({
      products: selectedProductOrders.map(({ product, weightGrams, estimatedTotal }) => ({
        productName: product.name,
        weightGrams,
        estimatedTotal,
      })),
      estimatedTotal,
      sweetness: showSweetnessField ? sweetness : undefined,
      packing,
      customerName: cleanName,
      mobile: cleanMobile,
      address: cleanAddress,
      latitude: location.latitude,
      longitude: location.longitude,
    }).replace(/^[ \t]+• Address:/m, '• Address:');

    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    setReadyUrl(url);

    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.click();
  }

  const inputBase =
    'w-full min-h-[44px] px-3.5 py-2 rounded-[2px] bg-[#FFF6E5] border border-[#E5D4B3] text-[15px] text-[#2D1B10] placeholder:text-[#6E4F33]/75 focus:outline-none focus:border-[#7A2E1D] focus:ring-2 focus:ring-[#E8A317]/40';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#2D1B10]/60 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[480px] max-h-[calc(100dvh-24px)] overflow-y-auto bg-[#FFFDF9] rounded-[2px] border border-[#E5D4B3] shadow-[0_18px_40px_rgba(45,27,16,0.28)] my-auto">
        {/* Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-4 py-2.5 bg-[#7A2E1D] text-[#FFF6E5] rounded-t-[2px]">
          <h2 id="order-modal-title" className="text-[18px] sm:text-[20px] font-semibold text-[#FFF6E5]">
            {modalText.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={modalText.closeLabel}
            className="w-9 h-9 rounded-[2px] inline-flex items-center justify-center text-[#FFF6E5] hover:bg-black/20 transition-colors cursor-pointer"
          >
            <X size={20} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        {/* Selected Product Summary Strip */}
        {activeProduct && (
          <div className="px-4 py-2.5 bg-[#FBF0D9] border-b border-[#E5D4B3] flex items-center gap-3">
            <img
              src={activeProduct.images[0]?.src}
              alt={activeProduct.images[0]?.alt ?? activeProduct.name}
              className="w-12 h-10 rounded-[2px] object-cover border border-[#E5D4B3] shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="text-[13px] text-[#6E4F33]">{modalText.productLabel}</div>
              <div className="text-[15px] font-bold text-[#2D1B10] truncate">
                {activeProduct.name}
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="p-4 space-y-3">
          <fieldset
            aria-describedby={errors.products ? 'modal-products-error' : undefined}
            className="space-y-2"
          >
            <legend className="block text-[14px] font-medium text-[#2D1B10] mb-1">
              {modalText.productLabel}
            </legend>
            {products.map((product) => {
              const isSelected = selectedProductIds.includes(product.id);
              const productOrder = selectedProductOrders.find(
                (item) => item.product.id === product.id
              );
              const weightId = `modal-weight-${product.id}`;
              return (
                <div
                  key={product.id}
                  className="space-y-2 rounded-[2px] border border-[#E5D4B3] bg-[#FFF6E5] p-3"
                >
                  <label className="flex min-h-[44px] items-center gap-2 text-[14px] font-medium text-[#2D1B10]">
                    <input
                      type="checkbox"
                      name="products"
                      value={product.id}
                      checked={isSelected}
                      onChange={(e) => handleProductToggle(product.id, e.target.checked)}
                      className="h-5 w-5 accent-[#7A2E1D]"
                    />
                    <span className="flex-1">{product.name}</span>
                    <span className="text-[13px] text-[#6E4F33]">{product.rateLabel}</span>
                  </label>
                  {isSelected && productOrder && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:pl-7">
                      <div>
                        <label
                          htmlFor={weightId}
                          className="block text-[13px] font-medium text-[#2D1B10] mb-1"
                        >
                          {modalText.weightLabel}
                        </label>
                        <select
                          id={weightId}
                          name={`weight-${product.id}`}
                          required
                          value={productOrder.weightGrams}
                          onChange={(e) => {
                            setWeights((current) => ({
                              ...current,
                              [product.id]: e.target.value,
                            }));
                            setReadyUrl(null);
                          }}
                          className={inputBase}
                        >
                          {modalText.weights.map((weight) => (
                            <option key={weight.grams} value={weight.grams}>
                              {weight.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex items-end justify-between rounded-[2px] border border-[#E5D4B3] bg-[#FBF0D9] px-3 py-2">
                        <span className="text-[13px] text-[#6E4F33]">
                          {modalText.estimatedTotalLabel}
                        </span>
                        <span className="text-[16px] font-bold text-[#7A2E1D] tabular-nums">
                          ₹{productOrder.estimatedTotal.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            {errors.products && (
              <p id="modal-products-error" role="alert" className="text-[14px] text-[#7A2E1D] font-medium">
                {errors.products}
              </p>
            )}
          </fieldset>

          {selectedProductOrders.length > 0 && (
            <div className="px-3 py-2 rounded-[2px] bg-[#FBF0D9] border border-[#E5D4B3] flex items-center justify-between">
              <span className="text-[15px] font-medium text-[#2D1B10]">
                {modalText.estimatedTotalLabel}
              </span>
              <span className="text-[18px] font-bold text-[#7A2E1D] tabular-nums">
                ₹{estimatedTotal.toLocaleString('en-IN')}
              </span>
            </div>
          )}

          <div className="space-y-2">
            <Button
              type="button"
              variant="secondary"
              fullWidth
              onClick={handleGetLocation}
              disabled={isLocating}
            >
              {isLocating ? modalText.locatingMessage : modalText.getLocationButton}
            </Button>
            {location && (
              <p role="status" className="text-[14px] text-[#4F6B3A] font-medium">
                {modalText.locationCapturedMessage}
              </p>
            )}
            {errors.location && (
              <p id="modal-location-error" role="alert" className="text-[14px] text-[#7A2E1D] font-medium">
                {errors.location}
              </p>
            )}
            {errors.location && canRetryLocation && !isLocating && (
              <Button
                type="button"
                variant="secondary"
                fullWidth
                onClick={handleGetLocation}
              >
                {modalText.retryLocationButton}
              </Button>
            )}
          </div>

          <details className="rounded-[2px] border border-[#E5D4B3]">
            <summary className="min-h-[40px] px-3 flex items-center cursor-pointer text-[14px] font-medium text-[#6E4F33]">
              {modalText.moreOptionsLabel}
            </summary>
            <div className={`grid grid-cols-1 ${showSweetnessField ? 'sm:grid-cols-2' : ''} gap-3 p-3 pt-0`}>
              {showSweetnessField && (
                <div>
                  <label htmlFor="modal-sweetness" className="block text-[13px] font-medium text-[#2D1B10] mb-1">
                    {modalText.sweetnessLabel}
                  </label>
                  <select
                    id="modal-sweetness"
                    value={sweetness}
                    onChange={(e) => {
                      setSweetness(e.target.value);
                      setReadyUrl(null);
                    }}
                    className={inputBase}
                  >
                    {modalText.sweetnessOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label htmlFor="modal-packing" className="block text-[13px] font-medium text-[#2D1B10] mb-1">
                  {modalText.packingLabel}
                </label>
                <select
                  id="modal-packing"
                  value={packing}
                  onChange={(e) => {
                    setPacking(e.target.value);
                    setReadyUrl(null);
                  }}
                  className={inputBase}
                >
                  {modalText.packingOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </details>

          {/* Customer Name & Mobile */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="modal-name" className="block text-[14px] font-medium text-[#2D1B10] mb-1">
                {modalText.nameLabel}
              </label>
              <input
                id="modal-name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={modalText.namePlaceholder}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'modal-name-error' : undefined}
                className={inputBase}
              />
              {errors.name && (
                <p id="modal-name-error" role="alert" className="mt-1 text-[14px] text-[#7A2E1D] font-medium">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="modal-mobile" className="block text-[14px] font-medium text-[#2D1B10] mb-1">
                {modalText.mobileLabel}
              </label>
              <input
                id="modal-mobile"
                type="tel"
                inputMode="numeric"
                required
                maxLength={10}
                autoComplete="tel-national"
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder={modalText.mobilePlaceholder}
                aria-invalid={Boolean(errors.mobile)}
                aria-describedby={errors.mobile ? 'modal-mobile-error' : undefined}
                className={inputBase}
              />
              {errors.mobile && (
                <p id="modal-mobile-error" role="alert" className="mt-1 text-[14px] text-[#7A2E1D] font-medium">
                  {errors.mobile}
                </p>
              )}
            </div>
          </div>

          {/* Delivery Village / Address */}
          <div>
            <label htmlFor="modal-address" className="block text-[14px] font-medium text-[#2D1B10] mb-1">
              {modalText.addressLabel}
            </label>
            <input
              id="modal-address"
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={modalText.addressPlaceholder}
              aria-invalid={Boolean(errors.address)}
              aria-describedby={errors.address ? 'modal-address-error' : undefined}
              className={inputBase}
            />
            {errors.address && (
              <p id="modal-address-error" role="alert" className="mt-1 text-[14px] text-[#7A2E1D] font-medium">
                {errors.address}
              </p>
            )}
          </div>

          <Button type="submit" variant="primary" showWhatsappIcon fullWidth>
            {modalText.submitButton}
          </Button>

          {readyUrl && (
            <div
              role="status"
              className="p-3.5 rounded-[2px] bg-[#FFF6E5] border border-[#4F6B3A]/40 space-y-2.5"
            >
              <div className="text-[15px] font-semibold text-[#4F6B3A]">
                {modalText.readyTitle}
              </div>
              <p className="text-[14px] text-[#6E4F33]">{modalText.readyHint}</p>
              <Button
                variant="whatsapp"
                href={readyUrl}
                target="_blank"
                rel="noopener noreferrer"
                fullWidth
              >
                {modalText.openWhatsappButton}
              </Button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
