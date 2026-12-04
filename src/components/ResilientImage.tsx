import { useEffect, useState } from 'react';
import { Bot, GraduationCap, Printer, QrCode, Sprout, User } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackIcon?: 'portrait' | 'sprout' | 'bot' | 'qr' | 'graduation' | 'printer';
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  fallbackIcon = 'portrait',
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError) {
    const renderIcon = () => {
      const iconProps = { className: 'w-10 h-10 text-lavender/80', 'aria-hidden': true as const };
      switch (fallbackIcon) {
        case 'sprout':
          return <Sprout {...iconProps} />;
        case 'bot':
          return <Bot {...iconProps} />;
        case 'qr':
          return <QrCode {...iconProps} />;
        case 'graduation':
          return <GraduationCap {...iconProps} />;
        case 'printer':
          return <Printer {...iconProps} />;
        default:
          return <User {...iconProps} />;
      }
    };

    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-surface-container via-surface to-surface-container-low p-6 text-center ${className}`}
      >
        <div className="w-16 h-16 rounded-full bg-surface-container-high/40 flex items-center justify-center">
          {renderIcon()}
        </div>
        {fallbackTitle && (
          <span className="font-headline text-label-lg text-on-surface-variant max-w-xs">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
