import { Flame, Milk, ShieldCheck, Truck } from 'lucide-react';
import type { FeatureTranslation } from '../../content/translations';
import { Card } from './Card';

export interface FeatureCardProps {
  feature: FeatureTranslation;
}

const FEATURE_ICONS = {
  milk: Milk,
  khawa: Flame,
  purity: ShieldCheck,
  delivery: Truck,
} as const;

export function FeatureCard({ feature }: FeatureCardProps) {
  const Icon = FEATURE_ICONS[feature.id];
  const isFreshTouch = feature.id === 'milk' || feature.id === 'purity';

  return (
    <Card as="article" className="flex flex-col gap-2.5 sm:gap-3.5 h-full p-3.5 sm:p-5">
      <div
        className={`w-10 h-10 sm:w-11 sm:h-11 rounded-[2px] flex items-center justify-center ${
          isFreshTouch
            ? 'bg-[#4F6B3A]/10 ring-1 ring-[#4F6B3A]/30'
            : 'bg-[#E8A317]/15 ring-1 ring-[#E8A317]/35'
        }`}
      >
        <Icon
          size={22}
          strokeWidth={1.75}
          className={isFreshTouch ? 'text-[#4F6B3A]' : 'text-[#8B5A2B]'}
          aria-hidden="true"
        />
      </div>
      <h3 className="text-[17px] sm:text-[20px] font-semibold leading-[1.35] text-[#2D1B10]">
        {feature.title}
      </h3>
      <p className="text-[14px] sm:text-[15px] text-[#6E4F33] leading-relaxed">
        {feature.description}
      </p>
    </Card>
  );
}
