"use client"

import { Search, X } from "lucide-react"
import { useState, useRef, useEffect } from "react"

interface GalleryHeaderProps {
  title: string
  photoCount: number
  searchQuery: string
  onSearchChange: (query: string) => void
  searchLoading?: boolean
}

export function GalleryHeader({
  title,
  photoCount,
  searchQuery,
  onSearchChange,
  searchLoading,
}: GalleryHeaderProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isSearchOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isSearchOpen])

  return (
    <header className="h-12 shrink-0 flex items-center justify-between px-6 border-b border-border bg-[hsl(0_0%_10%/0.75)] backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <h1 className="text-lg font-semibold text-foreground tracking-tight">
          {title}
        </h1>
        <span className="text-sm text-muted-foreground">
          {photoCount} {photoCount === 1 ? "Photo" : "Photos"}
        </span>
      </div>

      <div className="flex items-center">
        {isSearchOpen ? (
          <div className="flex items-center gap-2 bg-secondary rounded-lg px-3 py-1.5 transition-all">
            <Search className="w-4 h-4 text-muted-foreground shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search photos..."
              className="bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none w-48"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  onSearchChange("")
                  inputRef.current?.focus()
                }}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setIsSearchOpen(false)
                onSearchChange("")
              }}
              className="text-xs text-muted-foreground hover:text-foreground ml-1 transition-colors"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors rounded-lg px-3 py-1.5 hover:bg-secondary"
          >
            <Search className="w-4 h-4" />
            <span className="text-sm">Search</span>
          </button>
        )}
      </div>
    </header>
  )
}
