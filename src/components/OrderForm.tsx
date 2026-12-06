import React, { useEffect, useState } from 'react';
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
  delivery?: string;
}

export function OrderForm({ formText, products, whatsappNumber }: OrderFormProps) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [productId, setProductId] = useState(products[0]?.id ?? 'gavthi-pedha');
  const [quantity, setQuantity] = useState(formText.quantities[1]?.value ?? formText.quantities[0].value);
  const [delivery, setDelivery] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [readyWhatsappUrl, setReadyWhatsappUrl] = useState<string | null>(null);

  useEffect(() => {
    setQuantity((prev) => {
      const exists = formText.quantities.some((q) => q.value === prev);
      return exists ? prev : (formText.quantities[1]?.value ?? formText.quantities[0].value);
    });
  }, [formText]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanMobile = mobile.replace(/\D/g, '');
    const cleanDelivery = delivery.trim();

    const nextErrors: FormErrors = {};
    if (cleanName.length < 2) {
      nextErrors.name = formText.validation.nameRequired;
    }
    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      nextErrors.mobile = formText.validation.mobileInvalid;
    }
    if (cleanDelivery.length < 3) {
      nextErrors.delivery = formText.validation.deliveryRequired;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setReadyWhatsappUrl(null);
      return;
    }

    const selectedProduct =
      products.find((item) => item.id === productId)?.name ?? products[0].name;

    const message = formText.whatsappTemplate({
      name: cleanName,
      mobile: cleanMobile,
      product: selectedProduct,
      quantity,
      delivery: cleanDelivery,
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="bulk-product"
              className="block text-[15px] font-medium text-[#2D1B10] mb-1.5"
            >
              {formText.productLabel}
            </label>
            <select
              id="bulk-product"
              name="product"
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className={inputBase}
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="bulk-quantity"
              className="block text-[15px] font-medium text-[#2D1B10] mb-1.5"
            >
              {formText.quantityLabel}
            </label>
            <select
              id="bulk-quantity"
              name="quantity"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className={inputBase}
            >
              {formText.quantities.map((q) => (
                <option key={q.value} value={q.value}>
                  {q.label}
                </option>
              ))}
            </select>
          </div>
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
