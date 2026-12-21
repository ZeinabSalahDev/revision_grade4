import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  fallbackClassName?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  fallbackClassName = '',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-sky-100 via-blue-50 to-teal-100 text-slate-600 p-4 text-center ${fallbackClassName} ${className}`}
      >
        <ImageIcon className="w-8 h-8 text-sky-600" aria-hidden="true" />
        {fallbackLabel && (
          <span className="font-display text-sm font-semibold text-slate-700">{fallbackLabel}</span>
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
}
