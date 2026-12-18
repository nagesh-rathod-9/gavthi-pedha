import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { ProductTranslation, TranslationSchema } from '../../content/translations';
import { lookupPostalAddress, type PostalLookupStatus } from '../postal-code';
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
  pincode?: string;
  city?: string;
  district?: string;
  state?: string;
  products?: string;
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
  const [pincode, setPincode] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [state, setState] = useState('');
  const [postalLookupStatus, setPostalLookupStatus] = useState<PostalLookupStatus>('idle');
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
      setErrors({});
      setReadyUrl(null);
    }
  }, [isOpen, initialProduct?.id]);

  useEffect(() => {
    if (!isOpen || !/^\d{6}$/.test(pincode)) return;

    setPostalLookupStatus('loading');
    const controller = new AbortController();
    const timeoutId = window.setTimeout(async () => {
      try {
        const postalAddress = await lookupPostalAddress(pincode, controller.signal);
        if (!postalAddress) {
          setPostalLookupStatus('not-found');
          return;
        }

        setCity(postalAddress.city);
        setDistrict(postalAddress.district);
        setState(postalAddress.state);
        setPostalLookupStatus('success');
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error('Failed to look up PIN code', error);
        setPostalLookupStatus('error');
      }
    }, 350);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [isOpen, pincode]);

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
  const estimatedTotal = selectedProductOrders.reduce(
    (total, productOrder) => total + productOrder.estimatedTotal,
    0
  );
  const showSweetnessField = selectedProductOrders.some(
    ({ product }) => product.category === 'sweet' || product.category === 'khawa'
  );

  function handlePincodeChange(event: React.ChangeEvent<HTMLInputElement>) {
    const nextPincode = event.currentTarget.value.replace(/\D/g, '').slice(0, 6);
    const shouldDismissKeyboard = pincode.length < 6 && nextPincode.length === 6;
    setPincode(nextPincode);
    setCity('');
    setDistrict('');
    setState('');
    setPostalLookupStatus(nextPincode.length === 6 ? 'loading' : 'idle');
    setErrors((current) => ({
      ...current,
      pincode: undefined,
      city: undefined,
      district: undefined,
      state: undefined,
    }));
    setReadyUrl(null);
    if (shouldDismissKeyboard) event.currentTarget.blur();
  }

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

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanMobile = mobile.replace(/\D/g, '');
    const cleanAddress = address.trim();
    const cleanCity = city.trim();
    const cleanDistrict = district.trim();
    const cleanState = state.trim();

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
    if (!/^\d{6}$/.test(pincode)) {
      nextErrors.pincode = modalText.validation.pincodeInvalid;
    }
    if (cleanCity.length < 2) {
      nextErrors.city = modalText.validation.cityRequired;
    }
    if (cleanDistrict.length < 2) {
      nextErrors.district = modalText.validation.districtRequired;
    }
    if (cleanState.length < 2) {
      nextErrors.state = modalText.validation.stateRequired;
    }
    if (postalLookupStatus === 'loading') {
      nextErrors.pincode = modalText.validation.pincodeLookupPending;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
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
      address: `${cleanAddress}, ${cleanCity}, ${cleanDistrict}, ${cleanState} - ${pincode}`,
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
    'w-full min-h-[44px] px-3.5 py-2 rounded-[2px] bg-[#FFF6E5] border border-[#E5D4B3] text-[16px] text-[#2D1B10] placeholder:text-[#6E4F33]/75 focus:outline-none focus:border-[#7A2E1D] focus:ring-2 focus:ring-[#E8A317]/40';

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
      <div className="w-full max-w-[480px] max-h-[calc(100dvh-24px)] overflow-y-auto bg-[#FFFDF9] rounded-[2px] border border-[#E5D4B3] shadow-[0_18px_40px_rgba(45,27,16,0.28)] my-auto font-medium">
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

        <form onSubmit={handleSubmit} noValidate className="p-4 space-y-3">
          <fieldset
            aria-describedby={errors.products ? 'modal-products-error' : undefined}
            className="space-y-2"
          >
            <legend className="block text-[17px] font-medium text-[#2D1B10] mb-1">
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
                    {product.images[0] && (
                      <span className="h-10 w-12 shrink-0 overflow-hidden rounded-[5px] border border-[#E5D4B3]">
                        <img
                          src={product.images[0].src}
                          alt=""
                          aria-hidden="true"
                          className="h-full w-full scale-150 object-cover"
                        />
                      </span>
                    )}
                    <span className="flex-1 text-[16px]">{product.name}</span>
                    <span className="text-[16px] text-[#6E4F33]">{product.rateLabel}</span>
                  </label>
                  {isSelected && productOrder && (
                    <div className="grid grid-cols-2 gap-2 sm:pl-7">
                      <div>
                        <label
                          htmlFor={weightId}
                          className="block text-[15px] font-medium text-[#2D1B10] mb-1"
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
                      <div>
                        <span className="mb-1 block text-[15px] font-medium text-[#2D1B10]">
                          {modalText.estimatedTotalLabel}
                        </span>
                        <div className="flex min-h-[46px] items-center justify-end rounded-[6px] border border-[#E5D4B3] bg-[#FBF0D9] px-3">
                          <span className="text-[16px] font-bold text-[#7A2E1D] tabular-nums">
                            ₹{productOrder.estimatedTotal.toLocaleString('en-IN')}
                          </span>
                        </div>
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

          {/* Delivery address */}
          <div className="space-y-3">
            <div>
              <label htmlFor="modal-address" className="block text-[14px] font-medium text-[#2D1B10] mb-1">
                {modalText.addressLabel}
              </label>
              <input
                id="modal-address"
                type="text"
                autoComplete="address-line1"
                required
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  setErrors((current) => ({ ...current, address: undefined }));
                  setReadyUrl(null);
                }}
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

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="modal-pincode" className="block text-[14px] font-medium text-[#2D1B10] mb-1">
                  {modalText.pincodeLabel}
                </label>
                <input
                  id="modal-pincode"
                  type="text"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  required
                  maxLength={6}
                  value={pincode}
                  onChange={handlePincodeChange}
                  placeholder={modalText.pincodePlaceholder}
                  aria-invalid={Boolean(errors.pincode)}
                  aria-describedby={errors.pincode ? 'modal-pincode-error' : undefined}
                  className={inputBase}
                />
                {errors.pincode && (
                  <p id="modal-pincode-error" role="alert" className="mt-1 text-[14px] text-[#7A2E1D] font-medium">
                    {errors.pincode}
                  </p>
                )}
              </div>

              <div className="pt-6">
                {postalLookupStatus !== 'idle' && (
                  <p
                    role={postalLookupStatus === 'error' || postalLookupStatus === 'not-found' ? 'alert' : 'status'}
                    className={`text-[13px] font-medium ${
                      postalLookupStatus === 'error' || postalLookupStatus === 'not-found'
                        ? 'text-[#7A2E1D]'
                        : 'text-[#4F6B3A]'
                    }`}
                  >
                    {postalLookupStatus === 'loading'
                      ? modalText.postalLookupLoading
                      : postalLookupStatus === 'success'
                        ? modalText.postalLookupSuccess
                        : postalLookupStatus === 'not-found'
                          ? modalText.postalLookupNotFound
                          : modalText.postalLookupError}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="modal-city" className="block text-[14px] font-medium text-[#2D1B10] mb-1">
                {modalText.cityLabel}
              </label>
              <input
                id="modal-city"
                type="text"
                autoComplete="address-level2"
                required
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setErrors((current) => ({ ...current, city: undefined }));
                  setReadyUrl(null);
                }}
                aria-invalid={Boolean(errors.city)}
                aria-describedby={errors.city ? 'modal-city-error' : undefined}
                className={inputBase}
              />
              {errors.city && (
                <p id="modal-city-error" role="alert" className="mt-1 text-[14px] text-[#7A2E1D] font-medium">
                  {errors.city}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="modal-district" className="block text-[14px] font-medium text-[#2D1B10] mb-1">
                  {modalText.districtLabel}
                </label>
                <input
                  id="modal-district"
                  type="text"
                  autoComplete="address-level3"
                  required
                  value={district}
                  onChange={(e) => {
                    setDistrict(e.target.value);
                    setErrors((current) => ({ ...current, district: undefined }));
                    setReadyUrl(null);
                  }}
                  aria-invalid={Boolean(errors.district)}
                  aria-describedby={errors.district ? 'modal-district-error' : undefined}
                  className={inputBase}
                />
                {errors.district && (
                  <p id="modal-district-error" role="alert" className="mt-1 text-[14px] text-[#7A2E1D] font-medium">
                    {errors.district}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="modal-state" className="block text-[14px] font-medium text-[#2D1B10] mb-1">
                  {modalText.stateLabel}
                </label>
                <input
                  id="modal-state"
                  type="text"
                  autoComplete="address-level1"
                  required
                  value={state}
                  onChange={(e) => {
                    setState(e.target.value);
                    setErrors((current) => ({ ...current, state: undefined }));
                    setReadyUrl(null);
                  }}
                  aria-invalid={Boolean(errors.state)}
                  aria-describedby={errors.state ? 'modal-state-error' : undefined}
                  className={inputBase}
                />
                {errors.state && (
                  <p id="modal-state-error" role="alert" className="mt-1 text-[14px] text-[#7A2E1D] font-medium">
                    {errors.state}
                  </p>
                )}
              </div>
            </div>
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
