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
}

export function ProductOrderModal({
  isOpen,
  initialProduct,
  products,
  modalText,
  whatsappNumber,
  onClose,
}: ProductOrderModalProps) {
  const [weightGrams, setWeightGrams] = useState<string>('500');
  const [sweetness, setSweetness] = useState(modalText.sweetnessOptions[0].value);
  const [packing, setPacking] = useState(modalText.packingOptions[0].value);
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [errors, setErrors] = useState<ModalErrors>({});
  const [readyUrl, setReadyUrl] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setWeightGrams('500');
      setErrors({});
      setReadyUrl(null);
    }
  }, [isOpen]);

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

  const activeProduct =
    products.find((product) => product.id === initialProduct?.id) ?? products[0];
  const selectedGrams = Number(weightGrams);
  const estimatedTotal = Math.round((selectedGrams * activeProduct.pricePerKg) / 1000);

  const showSweetnessField =
    activeProduct.category === 'sweet' || activeProduct.category === 'khawa';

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
    if (cleanAddress.length < 3) {
      nextErrors.address = modalText.validation.addressRequired;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setReadyUrl(null);
      return;
    }

    const message = modalText.whatsappOrderTemplate({
      productName: activeProduct.name,
      weightGrams: selectedGrams,
      estimatedTotal,
      sweetness: showSweetnessField ? sweetness : undefined,
      packing,
      customerName: cleanName,
      mobile: cleanMobile,
      address: cleanAddress,
    });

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

        <form onSubmit={handleSubmit} noValidate className="p-4 space-y-3">
          <div>
            <label htmlFor="modal-weight-grams" className="block text-[14px] font-medium text-[#2D1B10] mb-1">
              {modalText.weightLabel}
            </label>
            <select
              id="modal-weight-grams"
              value={weightGrams}
              onChange={(e) => {
                setWeightGrams(e.target.value);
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

          {/* Estimated Total Bar */}
          <div className="px-3 py-2 rounded-[2px] bg-[#FBF0D9] border border-[#E5D4B3] flex items-center justify-between">
            <span className="text-[15px] font-medium text-[#2D1B10]">
              {modalText.estimatedTotalLabel}
            </span>
            <span className="text-[18px] font-bold text-[#7A2E1D] tabular-nums">
              ₹{estimatedTotal.toLocaleString('en-IN')}
            </span>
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
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={modalText.namePlaceholder}
                className={inputBase}
              />
              {errors.name && (
                <p role="alert" className="mt-1 text-[14px] text-[#7A2E1D] font-medium">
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
                maxLength={10}
                autoComplete="tel-national"
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder={modalText.mobilePlaceholder}
                className={inputBase}
              />
              {errors.mobile && (
                <p role="alert" className="mt-1 text-[14px] text-[#7A2E1D] font-medium">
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
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={modalText.addressPlaceholder}
              className={inputBase}
            />
            {errors.address && (
              <p role="alert" className="mt-1 text-[14px] text-[#7A2E1D] font-medium">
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
