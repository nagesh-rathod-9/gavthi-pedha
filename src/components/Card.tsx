import React from 'react';

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  as?: 'div' | 'article';
}

export function Card({ children, className = '', as = 'div' }: CardProps) {
  const Component = as;
  return (
    <Component
      className={`bg-[#FFFDF9] rounded-[2px] border border-[#E5D4B3] shadow-[0_4px_14px_rgba(122,46,29,0.06)] p-4 sm:p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#7A2E1D]/45 hover:shadow-[0_10px_24px_rgba(122,46,29,0.12)] ${className}`.trim()}
    >
      {children}
    </Component>
  );
}
