"use client"

import { cn } from "@/lib/utils"
import { albums } from "@/lib/mock-data"
import {
  ImageIcon,
  Clock,
  Users,
  Share2,
  FolderOpen,
  Heart,
  LayoutGrid,
} from "lucide-react"

interface PhotosSidebarProps {
  activeView: string
  onViewChange: (view: string) => void
}

const navItems = [
  { id: "library", label: "Library", icon: ImageIcon },
  { id: "albums", label: "Albums", icon: LayoutGrid },
  { id: "memories", label: "Memories", icon: Clock },
  { id: "favorites", label: "Favorites", icon: Heart },
  { id: "people", label: "People", icon: Users },
]

const sharedItems = [{ id: "shared", label: "Shared Albums", icon: Share2 }]

export function PhotosSidebar({ activeView, onViewChange }: PhotosSidebarProps) {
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

        {/* Albums section */}
        <div>
          <p className="px-3 mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            My Albums
          </p>
          {albums.map((album) => (
            <button
              key={album.name}
              type="button"
              onClick={() => onViewChange(`album:${album.name}`)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-1.5 rounded-md text-sm transition-colors",
                activeView === `album:${album.name}`
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              <FolderOpen className="w-4 h-4" />
              <span>{album.name}</span>
              <span className="ml-auto text-xs opacity-50">
                {album.photos.length}
              </span>
            </button>
          ))}
        </div>
      </nav>
    </aside>
  )
}
