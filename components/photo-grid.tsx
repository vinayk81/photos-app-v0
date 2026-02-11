"use client"

import type { Photo } from "@/lib/mock-data"
import Image from "next/image"

interface PhotoGridProps {
  photos: Photo[]
  onPhotoClick: (photo: Photo, index: number) => void
}

export function PhotoGrid({ photos, onPhotoClick }: PhotoGridProps) {
  if (photos.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground text-lg">No photos found</p>
          <p className="text-muted-foreground/60 text-sm mt-1">
            Try a different search or album
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-1">
        {photos.map((photo, index) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => onPhotoClick(photo, index)}
            className="group relative aspect-square overflow-hidden rounded-lg cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Image
              src={photo.url || "/placeholder.svg"}
              alt={photo.filename}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, (max-width: 1280px) 20vw, 16vw"
              className="object-cover transition-transform duration-300 ease-out group-hover:scale-105"
            />
            {/* Hover overlay with filename */}
            <div className="absolute inset-0 bg-[hsl(0_0%_0%/0)] group-hover:bg-[hsl(0_0%_0%/0.3)] transition-colors duration-300 flex items-end">
              <span className="text-[hsl(0_0%_100%)] text-xs font-medium px-2 pb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 truncate w-full">
                {photo.filename}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
