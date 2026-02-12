"use client"

import { useState, useMemo, useCallback, useEffect } from "react"
import { PhotosSidebar } from "@/components/photos-sidebar"
import { GalleryHeader } from "@/components/gallery-header"
import { PhotoGrid } from "@/components/photo-grid"
import { AlbumsGrid } from "@/components/albums-grid"
import { Lightbox } from "@/components/lightbox"
import type { Photo, Album } from "@/lib/types"
import {
  listDirectories,
  getImagesByPathPrefix,
  getOneImageInDirectory,
  searchPhotos,
} from "@/lib/photos-api"

function lastSegment(p: string): string {
  const parts = p.replace(/\/+$/, "").split("/")
  return parts[parts.length - 1] || p
}

export default function PhotosApp() {
  const [activeView, setActiveView] = useState("albums")
  const [searchQuery, setSearchQuery] = useState("")
  const [lightboxState, setLightboxState] = useState<{
    isOpen: boolean
    index: number
  }>({ isOpen: false, index: 0 })

  const [albums, setAlbums] = useState<Album[]>([])
  const [libraryPhotos, setLibraryPhotos] = useState<Photo[]>([])
  const [albumPhotosMap, setAlbumPhotosMap] = useState<Record<string, Photo[]>>({})
  const [searchResults, setSearchResults] = useState<Photo[]>([])
  const [loadingDirs, setLoadingDirs] = useState(true)
  const [loadingPhotos, setLoadingPhotos] = useState(false)
  const [loadingSearch, setLoadingSearch] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Load directories and build albums with thumbnails
  useEffect(() => {
    let cancelled = false
    setLoadingDirs(true)
    setError(null)
    listDirectories()
      .then(async (dirs) => {
        if (cancelled) return
        const albumList: Album[] = await Promise.all(
          dirs.map(async (path) => {
            const thumbnailPath = await getOneImageInDirectory(path)
            return { path, name: lastSegment(path), thumbnailPath }
          })
        )
        setAlbums(albumList)
      })
      .catch((e) => {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Failed to load directories")
          setAlbums([])
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingDirs(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  // Load library photos when viewing library
  useEffect(() => {
    if (activeView !== "library") return
    let cancelled = false
    setLoadingPhotos(true)
    getImagesByPathPrefix("", 2000)
      .then((photos) => {
        if (!cancelled) setLibraryPhotos(photos)
      })
      .catch((e) => {
        if (!cancelled) setLibraryPhotos([])
      })
      .finally(() => {
        if (!cancelled) setLoadingPhotos(false)
      })
    return () => {
      cancelled = true
    }
  }, [activeView])

  // Load album photos when viewing an album
  useEffect(() => {
    if (!activeView.startsWith("album:")) return
    const path = activeView.replace("album:", "")
    if (albumPhotosMap[path]) return // already loaded
    let cancelled = false
    setLoadingPhotos(true)
    getImagesByPathPrefix(path, 1000)
      .then((photos) => {
        if (!cancelled) setAlbumPhotosMap((prev) => ({ ...prev, [path]: photos }))
      })
      .catch(() => {
        if (!cancelled) setAlbumPhotosMap((prev) => ({ ...prev, [path]: [] }))
      })
      .finally(() => {
        if (!cancelled) setLoadingPhotos(false)
      })
    return () => {
      cancelled = true
    }
  }, [activeView, albumPhotosMap])

  // Debounced text search
  useEffect(() => {
    const q = searchQuery.trim()
    if (!q) {
      setSearchResults([])
      setLoadingSearch(false)
      return
    }
    setLoadingSearch(true)
    const t = setTimeout(() => {
      searchPhotos(q, 50)
        .then(setSearchResults)
        .catch(() => setSearchResults([]))
        .finally(() => setLoadingSearch(false))
    }, 300)
    return () => clearTimeout(t)
  }, [searchQuery])

  const currentPhotos = useMemo(() => {
    if (activeView.startsWith("album:")) {
      const path = activeView.replace("album:", "")
      return albumPhotosMap[path] ?? []
    }
    return libraryPhotos
  }, [activeView, albumPhotosMap, libraryPhotos])

  const filteredPhotos = useMemo(() => {
    if (searchQuery.trim()) return searchResults
    return currentPhotos
  }, [searchQuery, searchResults, currentPhotos])

  const title = useMemo(() => {
    if (activeView.startsWith("album:")) {
      const path = activeView.replace("album:", "")
      return albums.find((a) => a.path === path)?.name ?? lastSegment(path)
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
  }, [activeView, albums])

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

  const loading = loadingPhotos || loadingSearch
  const showSearchResults = searchQuery.trim().length > 0

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      <PhotosSidebar
        activeView={activeView}
        onViewChange={handleViewChange}
        albums={albums}
        loading={loadingDirs}
      />

      <main className="flex-1 flex flex-col min-w-0">
        <GalleryHeader
          title={title}
          photoCount={filteredPhotos.length}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchLoading={loadingSearch}
        />

        {error && (
          <div className="px-6 py-3 bg-destructive/10 text-destructive text-sm">
            {error}
          </div>
        )}

        {activeView === "albums" ? (
          <AlbumsGrid albums={albums} onAlbumClick={handleViewChange} />
        ) : (
          <PhotoGrid
            photos={filteredPhotos}
            onPhotoClick={handlePhotoClick}
            loading={loading && !showSearchResults}
            emptyMessage={
              showSearchResults
                ? "No results for this search"
                : undefined
            }
            resetKey={`${activeView}|${searchQuery ?? ""}`}
          />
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
