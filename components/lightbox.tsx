"use client"

import type { Photo } from "@/lib/types"
import { X, ChevronLeft, ChevronRight } from "lucide-react"
import { CachedImage } from "@/components/cached-image"
import { useEffect, useCallback } from "react"

interface LightboxProps {
  photos: Photo[]
  currentIndex: number
  onClose: () => void
  onNavigate: (index: number) => void
}

export function Lightbox({
  photos,
  currentIndex,
  onClose,
  onNavigate,
}: LightboxProps) {
  const photo = photos[currentIndex]

  const goNext = useCallback(() => {
    if (currentIndex < photos.length - 1) {
      onNavigate(currentIndex + 1)
    }
  }, [currentIndex, photos.length, onNavigate])

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      onNavigate(currentIndex - 1)
    }
  }, [currentIndex, onNavigate])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "Escape":
          onClose()
          break
        case "ArrowRight":
          goNext()
          break
        case "ArrowLeft":
          goPrev()
          break
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [onClose, goNext, goPrev])

  if (!photo) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Blurred backdrop */}
      <div
        className="absolute inset-0 bg-[hsl(0_0%_0%/0.85)] backdrop-blur-2xl"
        onClick={onClose}
        onKeyDown={(e) => e.key === "Enter" && onClose()}
        role="button"
        tabIndex={0}
        aria-label="Close lightbox"
      />

      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 h-14 flex items-center justify-between px-6 z-10">
        <div className="text-sm text-[hsl(0_0%_70%)]">
          {currentIndex + 1} of {photos.length}
        </div>
        <div className="text-sm font-medium text-[hsl(0_0%_100%)]">
          {photo.filename}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-8 h-8 rounded-full bg-[hsl(0_0%_100%/0.1)] hover:bg-[hsl(0_0%_100%/0.2)] flex items-center justify-center transition-colors"
          aria-label="Close"
        >
          <X className="w-4 h-4 text-[hsl(0_0%_100%)]" />
        </button>
      </div>

      {/* Navigation arrows */}
      {currentIndex > 0 && (
        <button
          type="button"
          onClick={goPrev}
          className="absolute left-4 z-10 w-10 h-10 rounded-full bg-[hsl(0_0%_100%/0.1)] hover:bg-[hsl(0_0%_100%/0.2)] flex items-center justify-center transition-colors"
          aria-label="Previous photo"
        >
          <ChevronLeft className="w-5 h-5 text-[hsl(0_0%_100%)]" />
        </button>
      )}

      {currentIndex < photos.length - 1 && (
        <button
          type="button"
          onClick={goNext}
          className="absolute right-4 z-10 w-10 h-10 rounded-full bg-[hsl(0_0%_100%/0.1)] hover:bg-[hsl(0_0%_100%/0.2)] flex items-center justify-center transition-colors"
          aria-label="Next photo"
        >
          <ChevronRight className="w-5 h-5 text-[hsl(0_0%_100%)]" />
        </button>
      )}

      {/* Main image */}
      <div className="relative w-full h-full max-w-[85vw] max-h-[85vh] my-14">
        <CachedImage
          url={photo.url || null}
          alt={photo.filename}
          fill
          sizes="85vw"
          className="object-contain"
          priority
          objectFit="contain"
        />
      </div>
    </div>
  )
}
