"use client"

import { useCachedImage } from "@/hooks/use-cached-image"
import { cn } from "@/lib/utils"

interface CachedImageProps {
  url: string | null
  alt: string
  fill?: boolean
  sizes?: string
  className?: string
  priority?: boolean
  objectFit?: "cover" | "contain"
  /** For fill layout, parent must have position relative and aspect ratio */
  style?: React.CSSProperties
}

/**
 * Renders an image using the local 1GB cache (thumbnails + recently viewed).
 * Falls back to the original URL if cache fails. Uses <img> to support blob URLs.
 */
export function CachedImage({
  url,
  alt,
  fill,
  sizes,
  className,
  priority,
  objectFit = "cover",
  style,
}: CachedImageProps) {
  const { src, loading, error } = useCachedImage(url)
  const displaySrc = src ?? (error ? url : null) ?? "/placeholder.svg"

  if (loading && !displaySrc) {
    return (
      <div
        className={cn("bg-secondary animate-pulse", className)}
        style={fill ? { position: "absolute", inset: 0 } : style}
      />
    )
  }

  return (
    <img
      src={displaySrc}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      sizes={sizes}
      className={className}
      style={
        fill
          ? { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit, ...style }
          : style
      }
      {...(fill && { "data-fill": true })}
    />
  )
}
