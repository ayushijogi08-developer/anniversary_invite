import { useState, type ImgHTMLAttributes } from 'react';

interface SafeImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  fallbackColor?: string;
  fallbackClassName?: string;
}

/**
 * Renders an image from public/images/ and gracefully falls back
 * to a plain theme color block if the asset is missing or fails to load.
 */
export function SafeImage({
  src,
  alt = '',
  className = '',
  style,
  fallbackColor = '#5A1526',
  fallbackClassName = '',
  ...rest
}: SafeImageProps) {
  const [failed, setFailed] = useState(!src);

  if (failed || !src) {
    return (
      <div
        aria-hidden={alt === ''}
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        className={`${className} ${fallbackClassName}`.trim()}
        style={{ backgroundColor: fallbackColor, ...style }}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={style}
      draggable={false}
      onError={() => setFailed(true)}
      {...rest}
    />
  );
}
