"use client"

import { useState, useEffect, useRef } from "react"

const PAGES_PER_BATCH = 2

/**
 * Returns the number of items to show, and a ref to attach to a sentinel element.
 * When the sentinel is visible, more items are revealed (next 2 pages).
 * Resets when totalCount or resetKey changes.
 */
export function useBatchedVisible(
  totalCount: number,
  pageSize: number,
  resetKey?: string | number
): { visibleCount: number; sentinelRef: React.RefObject<HTMLDivElement | null> } {
  const batchSize = pageSize * PAGES_PER_BATCH
  const [visibleCount, setVisibleCount] = useState(() =>
    totalCount > 0 ? Math.min(batchSize, totalCount) : 0
  )
  const sentinelRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    setVisibleCount(totalCount > 0 ? Math.min(batchSize, totalCount) : 0)
  }, [totalCount, resetKey, batchSize])

  useEffect(() => {
    if (totalCount <= batchSize) return
    const sentinel = sentinelRef.current
    if (!sentinel) return

    const observer = new IntersectionObserver(
      (entries) => {
        const [e] = entries
        if (!e?.isIntersecting) return
        setVisibleCount((prev) => {
          const next = Math.min(prev + batchSize, totalCount)
          return next
        })
      },
      { rootMargin: "200px", threshold: 0 }
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [totalCount, batchSize])

  return { visibleCount, sentinelRef }
}
