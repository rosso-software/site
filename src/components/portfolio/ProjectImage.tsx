import type { Picture } from 'vite-imagetools'

import { cn } from '@/lib/cn'

type Props = {
  picture: Picture
  alt: string
  /** Rendered width hint for the browser to pick a candidate from `srcset`. */
  sizes: string
  className?: string
}

/** MIME type of each format key emitted by vite-imagetools. */
const MIME: Record<string, string> = {
  avif: 'image/avif',
  webp: 'image/webp',
  png: 'image/png',
  jpeg: 'image/jpeg',
}

/**
 * Responsive `<picture>` for images imported with `?project` (ADR-013):
 * modern formats first, explicit dimensions (no layout shift) and lazy loading.
 */
export function ProjectImage({ picture, alt, sizes, className }: Props) {
  return (
    <picture>
      {Object.entries(picture.sources).map(([format, srcSet]) => (
        <source key={format} type={MIME[format]} srcSet={srcSet} sizes={sizes} />
      ))}
      <img
        src={picture.img.src}
        width={picture.img.w}
        height={picture.img.h}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={cn('h-auto w-full', className)}
      />
    </picture>
  )
}
