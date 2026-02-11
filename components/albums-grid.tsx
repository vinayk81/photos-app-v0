"use client"

import type { Album } from "@/lib/mock-data"
import Image from "next/image"

interface AlbumsGridProps {
  albums: Album[]
  onAlbumClick: (albumName: string) => void
}

export function AlbumsGrid({ albums, onAlbumClick }: AlbumsGridProps) {
  if (albums.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground text-lg">No albums</p>
          <p className="text-muted-foreground/60 text-sm mt-1">
            Create an album to get started
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
        {albums.map((album) => {
          const coverPhoto = album.photos[0]
          return (
            <button
              key={album.name}
              type="button"
              onClick={() => onAlbumClick(`album:${album.name}`)}
              className="group text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
            >
              <div className="relative aspect-square overflow-hidden rounded-xl bg-secondary shadow-lg shadow-[hsl(0_0%_0%/0.3)]">
                {coverPhoto ? (
                  <Image
                    src={coverPhoto.url || "/placeholder.svg"}
                    alt={album.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
                    className="object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-secondary">
                    <span className="text-muted-foreground text-sm">
                      No photos
                    </span>
                  </div>
                )}
                {/* Subtle bottom gradient for polish */}
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[hsl(0_0%_0%/0.25)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
              <div className="mt-2 px-0.5">
                <p className="text-sm font-medium text-foreground truncate">
                  {album.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {album.photos.length}
                </p>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
