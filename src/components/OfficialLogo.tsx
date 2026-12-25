import { useState } from 'react';
import { OFFICIAL_LOGO_URL } from '../types';

interface OfficialLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<OfficialLogoProps['size']>, string> = {
  sm: 'h-9 w-9 rounded-lg',
  md: 'h-11 w-11 rounded-xl',
  lg: 'h-16 w-16 rounded-2xl',
  xl: 'h-24 w-24 rounded-3xl',
};

export function OfficialLogo({ size = 'md', className = '' }: OfficialLogoProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative shrink-0 overflow-hidden bg-[#0B162C] ring-1 ring-white/10 ${SIZE_CLASSES[size]} ${className}`}
      aria-label="Nifty AI Pro Max Official Bull Logo"
    >
      {!failed ? (
        <img
          src={OFFICIAL_LOGO_URL}
          alt="Nifty AI Pro Max Official Bull Logo"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full scale-[1.24] object-cover select-none"
          draggable={false}
        />
      ) : (
        <svg viewBox="0 0 64 64" className="h-full w-full p-2" role="img" aria-label="Bull Logo">
          <rect width="64" height="64" rx="14" fill="#0B162C" />
          <path
            d="M14 26 L18 14 L26 22 L38 22 L46 14 L50 26 L42 36 L38 48 L26 48 L22 36 Z"
            fill="#FFFFFF"
          />
          <rect x="44" y="34" width="3" height="14" fill="#10B981" />
          <rect x="50" y="24" width="3" height="20" fill="#FFFFFF" />
        </svg>
      )}
    </div>
  );
}
