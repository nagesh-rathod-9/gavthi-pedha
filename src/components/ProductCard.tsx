import { useState } from 'react';
import { ChevronLeft, ChevronRight, Leaf, Plus } from 'lucide-react';
import type { ProductTranslation } from '../../content/translations';
import { Card } from './Card';
import { Button } from './Button';

export interface ProductCardProps {
  product: ProductTranslation;
  pureBadge: string;
  rateUnitLabel: string;
  prevPhotoLabel: string;
  nextPhotoLabel: string;
  onOrderClick: (product: ProductTranslation) => void;
}

export function ProductCard({
  product,
  pureBadge,
  rateUnitLabel,
  prevPhotoLabel,
  nextPhotoLabel,
  onOrderClick,
}: ProductCardProps) {
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});

  const images = product.images;
  const currentImage = images[activeImgIdx] ?? images[0];
  const imgFailed = Boolean(currentImage && failedSrcs[currentImage.src]);

  const handlePrev = () => {
    setActiveImgIdx((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNext = () => {
    setActiveImgIdx((prev) => (prev + 1) % images.length);
  };

  return (
    <Card as="article" className="group flex flex-col h-full p-3.5 sm:p-4">
      {/* Main Product Photo with subtle crossfade + hover focus */}
      <div className="relative w-full aspect-[4/3] rounded-[2px] overflow-hidden bg-[#FFF6E5] ring-1 ring-inset ring-[#E5D4B3]">
        {!imgFailed && currentImage ? (
          images.map((img, idx) => (
            <img
              key={img.src}
              src={img.src}
              alt={img.alt}
              loading="eager"
              decoding="sync"
              referrerPolicy="no-referrer"
              aria-hidden={idx !== activeImgIdx}
              onError={() =>
                setFailedSrcs((prev) => ({ ...prev, [img.src]: true }))
              }
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
                idx === activeImgIdx
                  ? 'opacity-100 scale-100 group-hover:scale-[1.045]'
                  : 'opacity-0 scale-[1.02] pointer-events-none'
              }`}
            />
          ))
        ) : (
          <div className="w-full h-full flex items-center justify-center p-3 text-center text-[15px] font-semibold text-[#7A2E1D]">
            {product.name}
          </div>
        )}

        {images.length > 1 && (
          <div className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-between pointer-events-none">
            <button
              type="button"
              onClick={handlePrev}
              aria-label={prevPhotoLabel}
              className="pointer-events-auto w-7 h-7 rounded-[2px] bg-[#FFFDF9]/90 hover:bg-[#E8A317] text-[#2D1B10] border border-[#E5D4B3] inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft size={16} strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label={nextPhotoLabel}
              className="pointer-events-auto w-7 h-7 rounded-[2px] bg-[#FFFDF9]/90 hover:bg-[#E8A317] text-[#2D1B10] border border-[#E5D4B3] inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* 3-4 Product Thumbnail Strip */}
      <div
        className={`mt-2 grid gap-1.5 ${
          images.length >= 4 ? 'grid-cols-4' : 'grid-cols-3'
        }`}
      >
        {images.map((img, idx) => {
          const isSelected = idx === activeImgIdx;
          return (
            <button
              key={img.src}
              type="button"
              onClick={() => setActiveImgIdx(idx)}
              aria-label={`${product.name} ${idx + 1}`}
              aria-pressed={isSelected}
              className={`aspect-[4/3] rounded-[2px] overflow-hidden border transition-all cursor-pointer ${
                isSelected
                  ? 'border-[#7A2E1D] ring-1 ring-[#7A2E1D]'
                  : 'border-[#E5D4B3] opacity-75 hover:opacity-100'
              }`}
            >
              <img
                src={img.src}
                alt={img.alt}
                loading="eager"
                decoding="sync"
                className="w-full h-full object-cover"
              />
            </button>
          );
        })}
      </div>

      {/* Product Name + Side-by-Side Price & Order Now Row */}
      <div className="mt-3 pt-2.5 border-t border-[#E5D4B3]/70 flex flex-col flex-1 justify-between gap-2.5">
        <div>
          <div className="inline-flex items-center gap-1 text-[14px] font-medium text-[#4F6B3A]">
            <Leaf size={14} strokeWidth={2} className="shrink-0" aria-hidden="true" />
            <span>{pureBadge}</span>
          </div>
          <h3 className="mt-0.5 text-[19px] sm:text-[20px] font-semibold leading-[1.3] text-[#2D1B10]">
            {product.name}
          </h3>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E5D4B3]">
          <div className="flex min-w-0 items-baseline gap-1.5">
            <div className="text-[24px] font-bold leading-none text-[#A51D2D] tabular-nums whitespace-nowrap">
              {product.rateAmountLabel}
            </div>
            <span className="text-[12px] font-semibold text-[#6E4F33] whitespace-nowrap">
              {rateUnitLabel}
            </span>
          </div>
          <Button
            variant="primary"
            leftIcon={<Plus size={14} strokeWidth={2.25} />}
            onClick={() => onOrderClick(product)}
            className="!min-h-[34px] !gap-1.5 !px-2.5 !py-1.5 !text-[12px] !bg-[#A51D2D] !text-white !border-[#A51D2D] hover:!bg-[#7A2E1D] hover:!border-[#7A2E1D] shrink-0"
          >
            {product.ctaLabel}
          </Button>
        </div>
      </div>
    </Card>
  );
}
