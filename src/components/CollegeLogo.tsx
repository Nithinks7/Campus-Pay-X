import React, { useState } from 'react';

interface CollegeLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'hero';
  className?: string;
  showBorder?: boolean;
}

export const RIT_LOGO_URL = '/assets/rit-logo.png';

export const CollegeLogo: React.FC<CollegeLogoProps> = ({
  size = 'md',
  className = '',
  showBorder = true,
}) => {
  const [imgError, setImgError] = useState(false);

  const sizeClasses: Record<NonNullable<CollegeLogoProps['size']>, string> = {
    sm: 'w-8 h-8 rounded-lg',
    md: 'w-12 h-12 rounded-xl',
    lg: 'w-16 h-16 rounded-2xl',
    xl: 'w-24 h-24 rounded-2xl',
    '2xl': 'w-32 h-32 rounded-3xl',
    hero: 'w-40 h-40 sm:w-48 sm:h-48 rounded-3xl',
  };

  const imageSizeClasses: Record<NonNullable<CollegeLogoProps['size']>, string> = {
    sm: 'w-7 h-7',
    md: 'w-11 h-11',
    lg: 'w-14 h-14',
    xl: 'w-22 h-22',
    '2xl': 'w-28 h-28',
    hero: 'w-36 h-36 sm:w-44 sm:h-44',
  };

  return (
    <div
      className={`relative inline-flex items-center justify-center bg-white overflow-hidden transition-transform duration-200 hover:scale-[1.03] shrink-0 ${
        showBorder ? 'p-1 shadow-lg shadow-blue-950/15 ring-2 ring-amber-400/90 border border-slate-900/90' : ''
      } ${sizeClasses[size]} ${className}`}
      title="Rajeev Institute of Technology Official Seal"
    >
      {!imgError ? (
        <img
          src={RIT_LOGO_URL}
          alt="Rajeev Institute of Technology (RIT) Official Logo"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className={`object-contain rounded-lg ${imageSizeClasses[size]}`}
          loading="eager"
        />
      ) : (
        <span className="font-extrabold text-blue-900 tracking-tight text-xl">RIT</span>
      )}
    </div>
  );
};
