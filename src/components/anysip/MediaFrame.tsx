import React, { useState } from 'react';
import type { MediaAsset } from '../../types/anysip';

export const BotanicalMotif: React.FC<{ motif: string; className?: string }> = ({
  motif,
  className = 'w-10 h-10',
}) => {
  const stroke = '#3a5615';
  switch (motif) {
    case 'glass-tall':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect x="21" y="10" width="22" height="44" rx="8" stroke={stroke} strokeWidth="1.2" />
          <line x1="21" y1="24" x2="43" y2="24" stroke={stroke} strokeWidth="1" strokeDasharray="2 2" />
          <rect x="25" y="28" width="6" height="6" rx="2" stroke={stroke} strokeWidth="1" />
          <line x1="36" y1="7" x2="31" y2="34" stroke={stroke} strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      );
    case 'glass-coupe':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M14 18H50C50 29 42 36 32 36C22 36 14 29 14 18Z" stroke={stroke} strokeWidth="1.2" />
          <line x1="32" y1="36" x2="32" y2="52" stroke={stroke} strokeWidth="1.2" />
          <line x1="22" y1="52" x2="42" y2="52" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
          <path d="M16 23H48" stroke="#acc653" strokeWidth="1.4" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M14 34C14 21 23 14 35 14C35 26 27 34 14 34Z"
            fill="#acc653"
            fillOpacity="0.3"
            stroke={stroke}
            strokeWidth="1.2"
          />
          <path d="M12 36L28 20" stroke={stroke} strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      );
  }
};

interface MediaFrameProps {
  media: MediaAsset;
  className?: string;
  imgClassName?: string;
  showMarkerTag?: boolean;
  compactMarker?: boolean;
  surface?: 'transparent' | 'lime' | 'blush' | 'dark' | 'canvas';
}

export const MediaFrame: React.FC<MediaFrameProps> = ({
  media,
  className = '',
  imgClassName = '',
  showMarkerTag = true,
  compactMarker = false,
  surface = 'transparent',
}) => {
  const [hasError, setHasError] = useState(false);

  const surfaceClass =
    surface === 'lime'
      ? 'bg-lime'
      : surface === 'blush'
        ? 'bg-blush'
        : surface === 'dark'
          ? 'bg-olive'
          : surface === 'canvas'
            ? 'bg-canvas'
            : 'bg-transparent';

  if (!media.src || hasError) {
    return (
      <div
        role="img"
        aria-label={media.alt}
        className={`relative overflow-hidden bg-canvas flex flex-col items-center justify-center border border-olive/20 ${className}`}
      >
        <div className="relative z-10 flex flex-col items-center justify-center px-2 text-center">
          <BotanicalMotif
            motif={media.motif}
            className={compactMarker ? 'w-7 h-7' : 'w-12 h-12 md:w-14 md:h-14'}
          />
          {showMarkerTag && !compactMarker && (
            <span className="mt-2 font-mono text-[10px] tracking-tight text-olive/70 leading-tight">
              marcador neutro · exemplo
            </span>
          )}
        </div>
      </div>
    );
  }

  const isCutout = media.src.includes('cutout_');

  return (
    <div
      className={`relative ${isCutout ? 'overflow-visible' : 'overflow-hidden rounded-xl'} ${surfaceClass} ${className}`}
    >
      <img
        src={media.src}
        alt={media.alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        style={{
          objectPosition: media.objectPosition ?? 'center',
          transform: media.zoomScale ? `scale(${media.zoomScale})` : undefined,
        }}
        className={`w-full h-full transition-transform duration-300 ease-out ${
          isCutout
            ? 'object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.36)]'
            : media.blendMultiply
              ? 'object-contain p-2 md:p-4 mix-blend-multiply'
              : 'object-cover'
        } ${imgClassName}`}
      />
    </div>
  );
};
