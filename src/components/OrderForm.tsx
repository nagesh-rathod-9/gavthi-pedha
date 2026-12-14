import React, { useState } from 'react';
import type { ProductTranslation, TranslationSchema } from '../../content/translations';
import { Card } from './Card';
import { Button } from './Button';

export interface OrderFormProps {
  formText: TranslationSchema['bulkOrders']['form'];
  products: ProductTranslation[];
  whatsappNumber: string;
}

interface FormErrors {
  name?: string;
  mobile?: string;
  products?: string;
  productQuantities?: Record<string, string>;
  address?: string;
  delivery?: string;
  location?: string;
}

interface CurrentLocation {
  latitude: number;
  longitude: number;
}

type ProductUnit = 'kg' | 'g' | 'piece' | 'litre';

export function OrderForm({ formText, products, whatsappNumber }: OrderFormProps) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [quantities, setQuantities] = useState<Record<string, string>>({});
  const [units, setUnits] = useState<Record<string, ProductUnit>>({});
  const [address, setAddress] = useState('');
  const [delivery, setDelivery] = useState('');
  const [notes, setNotes] = useState('');
  const [location, setLocation] = useState<CurrentLocation | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [canRetryLocation, setCanRetryLocation] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [readyWhatsappUrl, setReadyWhatsappUrl] = useState<string | null>(null);

  function handleGetLocation() {
    setLocation(null);
    setIsLocating(true);
    setCanRetryLocation(false);
    setErrors((current) => ({ ...current, location: undefined }));

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setIsLocating(false);
      setCanRetryLocation(true);
      setErrors((current) => ({
        ...current,
        location: formText.validation.locationUnsupported,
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
            ? formText.validation.locationPermissionDenied
            : error.code === error.POSITION_UNAVAILABLE
              ? formText.validation.locationPositionUnavailable
              : formText.validation.locationTimeout;
        setIsLocating(false);
        setCanRetryLocation(true);
        setErrors((current) => ({ ...current, location: message }));
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }

  function handleProductToggle(productId: string, isSelected: boolean) {
    if (isSelected) {
      setSelectedProductIds((current) => [...current, productId]);
      setQuantities((current) => ({ ...current, [productId]: '' }));
      setUnits((current) => ({ ...current, [productId]: 'kg' }));
      setErrors((current) => {
        const { [productId]: _removedError, ...remainingQuantityErrors } =
          current.productQuantities ?? {};
        return {
          ...current,
          products: undefined,
          productQuantities: remainingQuantityErrors,
        };
      });
      return;
    }

    setSelectedProductIds((current) => current.filter((id) => id !== productId));
    setQuantities((current) => {
      const { [productId]: _removed, ...remaining } = current;
      return remaining;
    });
    setUnits((current) => {
      const { [productId]: _removed, ...remaining } = current;
      return remaining;
    });
    setErrors((current) => {
      const { [productId]: _removedQuantityError, ...remainingQuantityErrors } =
        current.productQuantities ?? {};
      return {
        ...current,
        productQuantities: remainingQuantityErrors,
      };
    });
  }

  function handleQuantityChange(productId: string, value: string) {
    setQuantities((current) => ({ ...current, [productId]: value }));
    const quantity = Number(value);
    const isValid =
      value.trim() !== '' &&
      Number.isFinite(quantity) &&
      quantity >= 1 &&
      Number.isInteger(quantity * 2);
    setErrors((current) => {
      const { [productId]: _removedError, ...remainingQuantityErrors } =
        current.productQuantities ?? {};
      return {
        ...current,
        productQuantities: isValid
          ? remainingQuantityErrors
          : {
              ...remainingQuantityErrors,
              [productId]: formText.validation.productQuantityInvalid,
            },
      };
    });
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanMobile = mobile.replace(/\D/g, '');
    const cleanAddress = address.trim();
    const cleanDelivery = delivery.trim();

    const nextErrors: FormErrors = {};
    if (cleanName.length < 2) {
      nextErrors.name = formText.validation.nameRequired;
    }
    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      nextErrors.mobile = formText.validation.mobileInvalid;
    }
    if (selectedProductIds.length === 0) {
      nextErrors.products = formText.validation.productsRequired;
    }
    const productQuantityErrors: Record<string, string> = {};
    for (const productId of selectedProductIds) {
      const quantityText = quantities[productId] ?? '';
      const quantity = Number(quantityText);
      if (
        quantityText.trim() === '' ||
        !Number.isFinite(quantity) ||
        quantity < 1 ||
        !Number.isInteger(quantity * 2)
      ) {
        productQuantityErrors[productId] = formText.validation.productQuantityInvalid;
      }
    }
    if (Object.keys(productQuantityErrors).length > 0) {
      nextErrors.productQuantities = productQuantityErrors;
    }
    if (cleanAddress.length < 3) {
      nextErrors.address = formText.validation.addressRequired;
    }
    if (cleanDelivery.length < 3) {
      nextErrors.delivery = formText.validation.deliveryRequired;
    }
    if (!location || isLocating) {
      nextErrors.location = isLocating
        ? formText.locatingMessage
        : errors.location ?? formText.validation.locationRequired;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !location || isLocating) {
      setReadyWhatsappUrl(null);
      return;
    }

    const selectedProducts = products
      .filter((product) => selectedProductIds.includes(product.id))
      .map((product) => ({
        product: product.name,
        quantity: quantities[product.id],
        unit: units[product.id] ?? 'kg',
      }));

    const message = formText.whatsappTemplate({
      name: cleanName,
      mobile: cleanMobile,
      products: selectedProducts,
      address: cleanAddress,
      delivery: cleanDelivery,
      latitude: location.latitude,
      longitude: location.longitude,
      notes: notes.trim(),
    });

    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    setReadyWhatsappUrl(url);

    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.click();
  }

  const inputBase =
    'w-full min-h-[46px] px-3.5 py-2 rounded-[2px] bg-[#FFF6E5] border border-[#E5D4B3] text-[15px] text-[#2D1B10] placeholder:text-[#6E4F33]/75 focus:outline-none focus:border-[#7A2E1D] focus:ring-2 focus:ring-[#E8A317]/40';

  return (
    <Card>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="bulk-name"
              className="block text-[15px] font-medium text-[#2D1B10] mb-1.5"
            >
              {formText.nameLabel}
            </label>
            <input
              id="bulk-name"
              name="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={formText.namePlaceholder}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'bulk-name-error' : undefined}
              className={inputBase}
            />
            {errors.name && (
              <p id="bulk-name-error" role="alert" className="mt-1.5 text-[14px] text-[#7A2E1D] font-medium">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="bulk-mobile"
              className="block text-[15px] font-medium text-[#2D1B10] mb-1.5"
            >
              {formText.mobileLabel}
            </label>
            <input
              id="bulk-mobile"
              name="mobile"
              type="tel"
              inputMode="numeric"
              pattern="[6-9][0-9]{9}"
              maxLength={10}
              autoComplete="tel-national"
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder={formText.mobilePlaceholder}
              aria-invalid={Boolean(errors.mobile)}
              aria-describedby={errors.mobile ? 'bulk-mobile-error' : undefined}
              className={inputBase}
            />
            {errors.mobile && (
              <p id="bulk-mobile-error" role="alert" className="mt-1.5 text-[14px] text-[#7A2E1D] font-medium">
                {errors.mobile}
              </p>
            )}
          </div>
        </div>

        <fieldset
          aria-describedby={errors.products ? 'bulk-products-error' : undefined}
          className="space-y-2"
        >
          <legend className="block text-[15px] font-medium text-[#2D1B10] mb-1.5">
            {formText.productLabel}
          </legend>
          <div className="space-y-2">
            {products.map((product) => {
              const isSelected = selectedProductIds.includes(product.id);
              const quantityId = `bulk-quantity-${product.id}`;
              return (
                <div
                  key={product.id}
                  className="space-y-2 rounded-[2px] border border-[#E5D4B3] bg-[#FFF6E5] p-3"
                >
                  <label className="flex min-h-[44px] items-center gap-2 text-[15px] font-medium text-[#2D1B10]">
                    <input
                      type="checkbox"
                      name="products"
                      value={product.id}
                      checked={isSelected}
                      onChange={(e) => {
                        handleProductToggle(product.id, e.target.checked);
                      }}
                      className="h-5 w-5 accent-[#7A2E1D]"
                    />
                    {product.name}
                  </label>
                  {isSelected && (
                    <div className="space-y-1.5 sm:pl-7">
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label
                            htmlFor={quantityId}
                            className="block text-[13px] text-[#6E4F33] mb-1"
                          >
                            {formText.quantityLabel}
                          </label>
                          <input
                            id={quantityId}
                            name={`quantity-${product.id}`}
                            type="number"
                            min="1"
                            step="0.5"
                            required
                            inputMode="decimal"
                            value={quantities[product.id] ?? ''}
                            onChange={(e) => handleQuantityChange(product.id, e.target.value)}
                            aria-invalid={Boolean(errors.productQuantities?.[product.id])}
                            aria-describedby={
                              errors.productQuantities?.[product.id]
                                ? `${quantityId}-error`
                                : undefined
                            }
                            className={`${inputBase} min-h-[44px]`}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`${quantityId}-unit`}
                            className="block text-[13px] text-[#6E4F33] mb-1"
                          >
                            {formText.unitLabel}
                          </label>
                          <select
                            id={`${quantityId}-unit`}
                            name={`unit-${product.id}`}
                            value={units[product.id] ?? 'kg'}
                            onChange={(e) => {
                              const selectedUnit = formText.units.find(
                                (unit) => unit.value === e.target.value
                              )?.value;
                              if (selectedUnit) {
                                setUnits((current) => ({
                                  ...current,
                                  [product.id]: selectedUnit,
                                }));
                              }
                            }}
                            className={`${inputBase} min-h-[44px]`}
                          >
                            {formText.units.map((unit) => (
                              <option key={unit.value} value={unit.value}>
                                {unit.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      {errors.productQuantities?.[product.id] && (
                        <p
                          id={`${quantityId}-error`}
                          role="alert"
                          className="text-[13px] text-[#7A2E1D] font-medium"
                        >
                          {errors.productQuantities[product.id]}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {errors.products && (
            <p id="bulk-products-error" role="alert" className="mt-1.5 text-[14px] text-[#7A2E1D] font-medium">
              {errors.products}
            </p>
          )}
        </fieldset>

        <div>
          <label
            htmlFor="bulk-address"
            className="block text-[15px] font-medium text-[#2D1B10] mb-1.5"
          >
            {formText.addressLabel}
          </label>
          <input
            id="bulk-address"
            name="address"
            type="text"
            autoComplete="street-address"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder={formText.addressPlaceholder}
            aria-invalid={Boolean(errors.address)}
            aria-describedby={errors.address ? 'bulk-address-error' : undefined}
            className={inputBase}
          />
          {errors.address && (
            <p id="bulk-address-error" role="alert" className="mt-1.5 text-[14px] text-[#7A2E1D] font-medium">
              {errors.address}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="bulk-delivery"
            className="block text-[15px] font-medium text-[#2D1B10] mb-1.5"
          >
            {formText.deliveryLabel}
          </label>
          <input
            id="bulk-delivery"
            name="delivery"
            type="text"
            value={delivery}
            onChange={(e) => setDelivery(e.target.value)}
            placeholder={formText.deliveryPlaceholder}
            aria-invalid={Boolean(errors.delivery)}
            aria-describedby={errors.delivery ? 'bulk-delivery-error' : undefined}
            className={inputBase}
          />
          {errors.delivery && (
            <p id="bulk-delivery-error" role="alert" className="mt-1.5 text-[14px] text-[#7A2E1D] font-medium">
              {errors.delivery}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Button
            type="button"
            variant="secondary"
            fullWidth
            onClick={handleGetLocation}
            disabled={isLocating}
          >
            {isLocating ? formText.locatingMessage : formText.getLocationButton}
          </Button>
          {location && (
            <p role="status" className="text-[14px] text-[#4F6B3A] font-medium">
              {formText.locationCapturedMessage}
            </p>
          )}
          {errors.location && (
            <p id="bulk-location-error" role="alert" className="text-[14px] text-[#7A2E1D] font-medium">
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
              {formText.retryLocationButton}
            </Button>
          )}
        </div>

        <div>
          <label
            htmlFor="bulk-notes"
            className="block text-[15px] font-medium text-[#2D1B10] mb-1.5"
          >
            {formText.notesLabel}
          </label>
          <textarea
            id="bulk-notes"
            name="notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={formText.notesPlaceholder}
            className={`${inputBase} min-h-[88px] resize-y`}
          />
        </div>

        <Button type="submit" variant="primary" showWhatsappIcon fullWidth>
          {formText.submitButton}
        </Button>

        {readyWhatsappUrl && (
          <div
            role="status"
            className="p-4 rounded-[2px] bg-[#FFF6E5] border border-[#4F6B3A]/40 space-y-2.5"
          >
            <div className="text-[16px] font-semibold text-[#4F6B3A]">
              {formText.confirmationTitle}
            </div>
            <p className="text-[14px] text-[#6E4F33]">{formText.confirmationHint}</p>
            <Button
              variant="whatsapp"
              href={readyWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              fullWidth
            >
              {formText.openWhatsappButton}
            </Button>
          </div>
        )}
      </form>
    </Card>
  );
}
