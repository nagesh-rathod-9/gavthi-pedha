import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { HeroSlide } from '../../content/translations';

export interface HeroSliderProps {
  slides: HeroSlide[];
  prevLabel: string;
  nextLabel: string;
  dotLabel: (index: number) => string;
}

export function HeroSlider({
  slides,
  prevLabel,
  nextLabel,
  dotLabel,
}: HeroSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    setPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = touchStartX.current - endX;
    if (delta > 36) goNext();
    else if (delta < -36) goPrev();
    touchStartX.current = null;
    setPaused(false);
  };

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="relative rounded-[2px] overflow-hidden border border-[#8B5A2B]/35 bg-[#7A2E1D] shadow-[6px_6px_0px_#EFE0C4]">
        <div className="relative w-full aspect-[4/3] overflow-hidden">
          {slides.map((slide, idx) => (
            <img
              key={slide.src}
              src={slide.src}
              alt={slide.alt}
              referrerPolicy="no-referrer"
              aria-hidden={idx !== activeIndex}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-out ${
                idx === activeIndex
                  ? 'opacity-100 animate-studio-pan'
                  : 'opacity-0 pointer-events-none'
              }`}
            />
          ))}
        </div>

        {/* Minimal compact label matching arrow buttons (zero heavy dark banner) */}
        {slides[activeIndex]?.caption && (
          <div className="absolute bottom-3 left-3 max-w-[calc(100%-6.5rem)] rounded-[2px] bg-[#FFF6E5]/92 border border-[#E5D4B3] px-2.5 py-1 text-[14px] font-medium text-[#2D1B10] leading-snug shadow-sm truncate">
            {slides[activeIndex].caption}
          </div>
        )}

        <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={goPrev}
            aria-label={prevLabel}
            className="w-8 h-8 rounded-[2px] bg-[#FFF6E5]/90 hover:bg-[#E8A317] text-[#2D1B10] border border-[#E5D4B3] inline-flex items-center justify-center transition-colors shadow-sm cursor-pointer"
          >
            <ChevronLeft size={18} strokeWidth={2} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label={nextLabel}
            className="w-8 h-8 rounded-[2px] bg-[#FFF6E5]/90 hover:bg-[#E8A317] text-[#2D1B10] border border-[#E5D4B3] inline-flex items-center justify-center transition-colors shadow-sm cursor-pointer"
          >
            <ChevronRight size={18} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Minimal 2px indicator bars */}
      <div className="mt-1.5 flex items-center justify-center gap-2">
        {slides.map((slide, idx) => (
          <button
            key={slide.src}
            type="button"
            onClick={() => setActiveIndex(idx)}
            aria-label={dotLabel(idx + 1)}
            aria-current={idx === activeIndex ? 'true' : undefined}
            className={`h-2 rounded-[2px] transition-all cursor-pointer ${
              idx === activeIndex
                ? 'w-7 bg-[#7A2E1D] ring-1 ring-[#FFF6E5]/80'
                : 'w-3.5 bg-[#FFF6E5]/85 border border-[#8B5A2B]/40 hover:bg-[#E8A317]'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
