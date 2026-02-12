"use client"

import type { Photo } from "@/lib/types"
import { CachedImage } from "@/components/cached-image"
import { useBatchedVisible } from "@/hooks/use-batched-visible"

const PHOTO_PAGE_SIZE = 24 // 2 pages = 48 images per batch

interface PhotoGridProps {
  photos: Photo[]
  onPhotoClick: (photo: Photo, index: number) => void
  loading?: boolean
  emptyMessage?: string
  /** When this changes, visible batch is reset to the first 2 pages */
  resetKey?: string
}

export function PhotoGrid({
  photos,
  onPhotoClick,
  loading,
  emptyMessage = "Try a different search or album",
  resetKey,
}: PhotoGridProps) {
  const { visibleCount, sentinelRef } = useBatchedVisible(
    photos.length,
    PHOTO_PAGE_SIZE,
    resetKey
  )
  const visiblePhotos = photos.slice(0, visibleCount)
  const hasMore = visibleCount < photos.length

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-muted-foreground">Loading photos…</p>
      </div>
    )
  }

  if (photos.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground text-lg">No photos found</p>
          <p className="text-muted-foreground/60 text-sm mt-1">
            {emptyMessage}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-1">
        {visiblePhotos.map((photo, index) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => onPhotoClick(photo, index)}
            className="group relative aspect-square overflow-hidden rounded-lg cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <CachedImage
              url={photo.url || null}
              alt={photo.filename}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, (max-width: 1280px) 20vw, 16vw"
              className="object-cover transition-transform duration-300 ease-out group-hover:scale-105"
              objectFit="cover"
            />
            <div className="absolute inset-0 bg-[hsl(0_0%_0%/0)] group-hover:bg-[hsl(0_0%_0%/0.3)] transition-colors duration-300 flex items-end">
              <span className="text-[hsl(0_0%_100%)] text-xs font-medium px-2 pb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 truncate w-full">
                {photo.filename}
              </span>
            </div>
          </button>
        ))}
      </div>
      {hasMore && (
        <div
          ref={sentinelRef}
          className="h-4 w-full flex items-center justify-center py-4"
          aria-hidden
        />
      )}
    </div>
  )
}
