'use client';

import React from 'react';
import Image from 'next/image';

interface StudioImageProps {
  src: string;
  alt?: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  loading?: 'lazy' | 'eager';
}

export function StudioImage({
  src,
  alt = '',
  className = '',
  priority = false,
  sizes = '(max-width: 768px) 100vw, (max-width: 1280px) 90vw, 1200px',
  loading,
}: StudioImageProps) {
  const isPriority = priority || loading === 'eager';
  const isFixedBox =
    /\b(h-\d+|w-\d+)\b/.test(className) &&
    !className.includes('h-full') &&
    !className.includes('w-full');

  if (isFixedBox) {
    const safeBoxClass = className.replace(/\bw-auto\b/g, 'w-10');
    return (
      <span className={`relative inline-block shrink-0 overflow-hidden ${safeBoxClass}`}>
        <Image
          src={src}
          alt={alt}
          fill
          sizes="320px"
          quality={95}
          priority={isPriority}
          className="object-contain"
        />
      </span>
    );
  }

  return (
    <span className="relative block h-full w-full overflow-hidden">
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        quality={95}
        priority={isPriority}
        className={className}
      />
    </span>
  );
}