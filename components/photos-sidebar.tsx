"use client"

import { cn } from "@/lib/utils"
import type { Album } from "@/lib/types"
import { pathToPhotoUrl } from "@/lib/types"
import {
  ImageIcon,
  Clock,
  Users,
  Share2,
  FolderOpen,
  Heart,
  LayoutGrid,
} from "lucide-react"
import { CachedImage } from "@/components/cached-image"
import { useBatchedVisible } from "@/hooks/use-batched-visible"

const SIDEBAR_ALBUMS_PAGE_SIZE = 8 // 2 pages = 16 albums per batch

function SidebarAlbumsList({
  albums,
  activeView,
  onViewChange,
}: {
  albums: Album[]
  activeView: string
  onViewChange: (view: string) => void
}) {
  const { visibleCount, sentinelRef } = useBatchedVisible(
    albums.length,
    SIDEBAR_ALBUMS_PAGE_SIZE
  )
  const visibleAlbums = albums.slice(0, visibleCount)
  const hasMore = visibleCount < albums.length

  return (
    <>
      {visibleAlbums.map((album) => (
        <button
          key={album.path}
          type="button"
          onClick={() => onViewChange(`album:${album.path}`)}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-1.5 rounded-md text-sm transition-colors",
            activeView === `album:${album.path}`
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-secondary hover:text-foreground"
          )}
        >
          {album.thumbnailPath ? (
            <div className="w-6 h-6 rounded overflow-hidden shrink-0 bg-secondary relative">
              <CachedImage
                url={pathToPhotoUrl(album.thumbnailPath)}
                alt=""
                fill
                className="object-cover w-full h-full"
                objectFit="cover"
              />
            </div>
          ) : (
            <FolderOpen className="w-4 h-4 shrink-0" />
          )}
          <span className="truncate">{album.name}</span>
          {album.photoCount != null && (
            <span className="ml-auto text-xs opacity-50">
              {album.photoCount}
            </span>
          )}
        </button>
      ))}
      {hasMore && (
        <div ref={sentinelRef} className="h-2 w-full" aria-hidden />
      )}
    </>
  )
}

interface PhotosSidebarProps {
  activeView: string
  onViewChange: (view: string) => void
  albums: Album[]
  loading?: boolean
}

const navItems = [
  { id: "library", label: "Library", icon: ImageIcon },
  { id: "albums", label: "Albums", icon: LayoutGrid },
  { id: "memories", label: "Memories", icon: Clock },
  { id: "favorites", label: "Favorites", icon: Heart },
  { id: "people", label: "People", icon: Users },
]

const sharedItems = [{ id: "shared", label: "Shared Albums", icon: Share2 }]

export function PhotosSidebar({
  activeView,
  onViewChange,
  albums,
  loading,
}: PhotosSidebarProps) {
  return (
    <aside className="w-56 shrink-0 h-full bg-[hsl(0_0%_10%/0.75)] backdrop-blur-xl border-r border-border flex flex-col">
      {/* App title area */}
      <div className="h-12 flex items-center px-4 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[#ff5f57]" />
          <div className="w-3 h-3 rounded-full bg-[#febc2e]" />
          <div className="w-3 h-3 rounded-full bg-[#28c840]" />
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-2">
        {/* Main navigation */}
        <div className="mb-6">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onViewChange(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-1.5 rounded-md text-sm transition-colors",
                  activeView === item.id
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </div>

        {/* Shared section */}
        <div className="mb-6">
          <p className="px-3 mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Shared
          </p>
          {sharedItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onViewChange(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-1.5 rounded-md text-sm transition-colors",
                  activeView === item.id
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </div>

        {/* Albums section - from ListDirectories (batched 2 pages at a time) */}
        <div>
          <p className="px-3 mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            My Albums
          </p>
          {loading ? (
            <p className="px-3 py-2 text-sm text-muted-foreground">Loading…</p>
          ) : (
            <SidebarAlbumsList
              albums={albums}
              activeView={activeView}
              onViewChange={onViewChange}
            />
          )}
        </div>
      </nav>
    </aside>
  )
}
