import React from 'react';

interface AnysipLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'canvas' | 'olive' | 'lime' | 'blush';
  className?: string;
}

const VARIANT_COLORS: Record<NonNullable<AnysipLogoProps['variant']>, string> = {
  canvas: '#faf3ec',
  olive: '#3a5615',
  lime: '#acc653',
  blush: '#eda6bf',
};

const SIZE_CLASSES: Record<NonNullable<AnysipLogoProps['size']>, string> = {
  sm: 'h-6',
  md: 'h-8',
  lg: 'h-10 md:h-12',
  xl: 'h-16 sm:h-20 md:h-28',
};

export const AnysipLogo: React.FC<AnysipLogoProps> = ({
  size = 'md',
  variant = 'canvas',
  className = '',
}) => {
  const maskUrl = "url('/images/anysip-logo-mask.png')";

  return (
    <span
      role="img"
      aria-label="anysip"
      className={`inline-block aspect-[327/153] shrink-0 select-none ${SIZE_CLASSES[size]} ${className}`}
      style={{
        backgroundColor: VARIANT_COLORS[variant],
        WebkitMaskImage: maskUrl,
        maskImage: maskUrl,
        WebkitMaskSize: 'contain',
        maskSize: 'contain',
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center',
        maskPosition: 'center',
      }}
    />
  );
};
