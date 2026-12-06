import React from 'react';
import { MessageCircle } from 'lucide-react';

export type ButtonVariant = 'primary' | 'whatsapp' | 'secondary' | 'terracotta';

interface BaseProps {
  variant?: ButtonVariant;
  children: React.ReactNode;
  className?: string;
  fullWidth?: boolean;
  showWhatsappIcon?: boolean;
  leftIcon?: React.ReactNode;
}

type ButtonAsButton = BaseProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: never;
  };

type ButtonAsLink = BaseProps &
  React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#E8A317] text-[#2D1B10] hover:bg-[#7A2E1D] hover:text-[#FFF6E5] border border-[#D4910F] hover:border-[#7A2E1D]',
  whatsapp:
    'bg-[#25D366] text-white hover:bg-[#1FB858] border border-transparent',
  secondary:
    'bg-[#FFF6E5] text-[#7A2E1D] border border-[#8B5A2B]/55 hover:bg-[#7A2E1D] hover:text-[#FFF6E5] hover:border-[#7A2E1D]',
  terracotta:
    'bg-[#7A2E1D] text-[#FFF6E5] border border-[#7A2E1D] hover:bg-[#5C2012]',
};

export function Button({
  variant = 'primary',
  children,
  className = '',
  fullWidth = false,
  showWhatsappIcon = false,
  leftIcon,
  ...rest
}: ButtonProps) {
  const baseClasses =
    'inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-[2px] text-[14px] md:text-[15px] font-semibold leading-none whitespace-nowrap transition-colors duration-200 cursor-pointer select-none';
  const widthClass = fullWidth ? 'w-full' : '';
  const combined = `${baseClasses} ${VARIANT_CLASSES[variant]} ${widthClass} ${className}`.trim();

  const iconEl =
    leftIcon ??
    (variant === 'whatsapp' || showWhatsappIcon ? (
      <MessageCircle size={17} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
    ) : null);

  if ('href' in rest && rest.href !== undefined) {
    const { href, ...anchorProps } = rest as ButtonAsLink;
    return (
      <a href={href} className={combined} {...anchorProps}>
        {iconEl}
        <span>{children}</span>
      </a>
    );
  }

  const buttonProps = rest as React.ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button type={buttonProps.type ?? 'button'} className={combined} {...buttonProps}>
      {iconEl}
      <span>{children}</span>
    </button>
  );
}
