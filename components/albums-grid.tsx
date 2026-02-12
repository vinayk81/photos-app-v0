"use client"

import type { Album } from "@/lib/types"
import { pathToPhotoUrl } from "@/lib/types"
import { CachedImage } from "@/components/cached-image"
import { useBatchedVisible } from "@/hooks/use-batched-visible"

const ALBUMS_PAGE_SIZE = 10 // 2 pages = 20 albums per batch

interface AlbumsGridProps {
  albums: Album[]
  onAlbumClick: (view: string) => void
}

export function AlbumsGrid({ albums, onAlbumClick }: AlbumsGridProps) {
  const { visibleCount, sentinelRef } = useBatchedVisible(
    albums.length,
    ALBUMS_PAGE_SIZE
  )
  const visibleAlbums = albums.slice(0, visibleCount)
  const hasMore = visibleCount < albums.length

  if (albums.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground text-lg">No albums</p>
          <p className="text-muted-foreground/60 text-sm mt-1">
            Index some photos on the server to see directories here
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
        {visibleAlbums.map((album) => {
          const thumbnailUrl = album.thumbnailPath
            ? pathToPhotoUrl(album.thumbnailPath)
            : null
          return (
            <button
              key={album.path}
              type="button"
              onClick={() => onAlbumClick(`album:${album.path}`)}
              className="group text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
            >
              <div className="relative aspect-square overflow-hidden rounded-xl bg-secondary shadow-lg shadow-[hsl(0_0%_0%/0.3)]">
                {thumbnailUrl ? (
                  <CachedImage
                    url={thumbnailUrl}
                    alt={album.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
                    className="object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                    objectFit="cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-secondary">
                    <span className="text-muted-foreground text-sm">
                      No photos
                    </span>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[hsl(0_0%_0%/0.25)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
              <div className="mt-2 px-0.5">
                <p className="text-sm font-medium text-foreground truncate">
                  {album.name}
                </p>
                {album.photoCount != null && (
                  <p className="text-xs text-muted-foreground">
                    {album.photoCount} photos
                  </p>
                )}
              </div>
            </button>
          )
        })}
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
