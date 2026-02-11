"use client"

import { useState, useMemo, useCallback } from "react"
import { PhotosSidebar } from "@/components/photos-sidebar"
import { GalleryHeader } from "@/components/gallery-header"
import { PhotoGrid } from "@/components/photo-grid"
import { AlbumsGrid } from "@/components/albums-grid"
import { Lightbox } from "@/components/lightbox"
import { albums, getAllPhotos } from "@/lib/mock-data"
import type { Photo } from "@/lib/mock-data"

export default function PhotosApp() {
  const [activeView, setActiveView] = useState("library")
  const [searchQuery, setSearchQuery] = useState("")
  const [lightboxState, setLightboxState] = useState<{
    isOpen: boolean
    index: number
  }>({ isOpen: false, index: 0 })

  // Determine which photos to show based on the active view
  const currentPhotos = useMemo(() => {
    if (activeView.startsWith("album:")) {
      const albumName = activeView.replace("album:", "")
      const album = albums.find((a) => a.name === albumName)
      return album?.photos ?? []
    }
    return getAllPhotos()
  }, [activeView])

  // Filter photos by search query
  const filteredPhotos = useMemo(() => {
    if (!searchQuery.trim()) return currentPhotos
    const query = searchQuery.toLowerCase()
    return currentPhotos.filter(
      (photo) =>
        photo.filename.toLowerCase().includes(query) ||
        photo.album.toLowerCase().includes(query)
    )
  }, [currentPhotos, searchQuery])

  // Determine the title based on the active view
  const title = useMemo(() => {
    if (activeView.startsWith("album:")) {
      return activeView.replace("album:", "")
    }
    const viewLabels: Record<string, string> = {
      library: "Library",
      albums: "Albums",
      memories: "Memories",
      favorites: "Favorites",
      people: "People",
      shared: "Shared Albums",
    }
    return viewLabels[activeView] ?? "Library"
  }, [activeView])

  const handlePhotoClick = useCallback((_photo: Photo, index: number) => {
    setLightboxState({ isOpen: true, index })
  }, [])

  const handleLightboxClose = useCallback(() => {
    setLightboxState({ isOpen: false, index: 0 })
  }, [])

  const handleLightboxNavigate = useCallback((index: number) => {
    setLightboxState({ isOpen: true, index })
  }, [])

  const handleViewChange = useCallback((view: string) => {
    setActiveView(view)
    setSearchQuery("")
  }, [])

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      <PhotosSidebar activeView={activeView} onViewChange={handleViewChange} />

      <main className="flex-1 flex flex-col min-w-0">
        <GalleryHeader
          title={title}
          photoCount={filteredPhotos.length}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        {activeView === "albums" ? (
          <AlbumsGrid albums={albums} onAlbumClick={handleViewChange} />
        ) : (
          <PhotoGrid photos={filteredPhotos} onPhotoClick={handlePhotoClick} />
        )}
      </main>

      {lightboxState.isOpen && (
        <Lightbox
          photos={filteredPhotos}
          currentIndex={lightboxState.index}
          onClose={handleLightboxClose}
          onNavigate={handleLightboxNavigate}
        />
      )}
    </div>
  )
}
