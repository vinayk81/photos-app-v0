import type { Photo } from "@/lib/types"
import { recordToPhoto } from "@/lib/types"

export async function searchPhotos(query: string, limit = 50): Promise<Photo[]> {
  const res = await fetch("/api/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, limit }),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error || "Search failed")
  }
  const data = await res.json()
  return (data.results || []).map((r: { id: string; path: string; filename: string }) =>
    recordToPhoto(r)
  )
}

export async function listDirectories(): Promise<string[]> {
  const res = await fetch("/api/directories")
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error || "Failed to list directories")
  }
  const data = await res.json()
  return data.directories || []
}

export async function getImagesByPathPrefix(
  pathPrefix: string,
  limit = 1000
): Promise<Photo[]> {
  const params = new URLSearchParams()
  if (pathPrefix) params.set("path_prefix", pathPrefix)
  params.set("limit", String(limit))
  const res = await fetch(`/api/images?${params}`)
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error || "Failed to get images")
  }
  const data = await res.json()
  const album = pathPrefix || undefined
  return (data.records || []).map((r: { id: string; path: string; filename: string }) =>
    recordToPhoto(r, album)
  )
}

export async function getOneImageInDirectory(pathPrefix: string): Promise<string | undefined> {
  const res = await fetch(
    `/api/images?${new URLSearchParams({ path_prefix: pathPrefix, limit: "1" })}`
  )
  if (!res.ok) return undefined
  const data = await res.json()
  const records = data.records || []
  return records[0]?.path
}
