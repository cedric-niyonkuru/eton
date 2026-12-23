import React, { useState } from 'react';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackSubtitle?: string;
  initials?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
  fallbackSubtitle,
  initials,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EBE8E0] text-[#143227] p-6 select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        {initials ? (
          <span className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#143227]">
            {initials}
          </span>
        ) : (
          <div className="text-center max-w-[220px]">
            <p className="font-display text-lg font-medium leading-snug text-[#143227]">
              {fallbackTitle || alt}
            </p>
            {fallbackSubtitle && (
              <p className="mt-1.5 text-xs text-[#525E58]">{fallbackSubtitle}</p>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
