// Photo as used by the UI (path-based; url is derived for display)
export interface Photo {
  id: string
  filename: string
  path: string
  url: string // /api/photo?path=...
  album?: string // directory path when viewing by album
}

// Album from ListDirectories: directory path + optional thumbnail
export interface Album {
  path: string // directory path (used as album id)
  name: string // display name (last segment of path)
  thumbnailPath?: string // path to one image for thumbnail
  photoCount?: number
}

export function pathToPhotoUrl(path: string): string {
  if (!path) return "/placeholder.svg"
  return `/api/photo?path=${encodeURIComponent(path)}`
}

export function recordToPhoto(record: { id: string; path: string; filename: string }, album?: string): Photo {
  return {
    id: record.id,
    filename: record.filename,
    path: record.path,
    url: pathToPhotoUrl(record.path),
    ...(album !== undefined && { album }),
  }
}
