"use client"

import { useState, useEffect, useRef } from "react"
import { cacheGetOrFetch } from "@/lib/image-cache"

export function useCachedImage(url: string | null): {
  src: string | null
  loading: boolean
  error: boolean
} {
  const [src, setSrc] = useState<string | null>(null)
  const [loading, setLoading] = useState(!!url)
  const [error, setError] = useState(false)
  const revokedRef = useRef<string | null>(null)

  useEffect(() => {
    if (revokedRef.current) {
      URL.revokeObjectURL(revokedRef.current)
      revokedRef.current = null
    }

    if (!url || url.startsWith("data:") || url.startsWith("blob:")) {
      setSrc(url)
      setLoading(false)
      setError(false)
      return
    }

    let cancelled = false
    setLoading(true)
    setError(false)

    cacheGetOrFetch(url)
      .then((blob) => {
        if (cancelled) return
        const blobUrl = URL.createObjectURL(blob)
        if (revokedRef.current) {
          URL.revokeObjectURL(revokedRef.current)
          revokedRef.current = null
        }
        revokedRef.current = blobUrl
        setSrc(blobUrl)
      })
      .catch(() => {
        if (!cancelled) {
          setError(true)
          setSrc(url)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [url])

  useEffect(() => {
    return () => {
      if (revokedRef.current) {
        URL.revokeObjectURL(revokedRef.current)
        revokedRef.current = null
      }
    }
  }, [])

  return { src, loading, error }
}
