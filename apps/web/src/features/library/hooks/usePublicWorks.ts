import { useCallback, useEffect, useState } from 'react'
import type { PublicWorkResponse } from '@altarverse/contracts'
import { listPublicWorks } from '../services/works'

export function usePublicWorks(limit = 20) {
  const [works, setWorks] = useState<PublicWorkResponse[]>([])
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const [retryKey, setRetryKey] = useState(0)

  useEffect(() => {
    let active = true
    void listPublicWorks({ limit })
      .then((page) => {
        if (!active) return
        setWorks(page.items)
        setNextCursor(page.pagination.nextCursor)
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [limit, retryKey])

  const loadMore = useCallback(async () => {
    if (!nextCursor || loadingMore) return

    setLoadingMore(true)
    setError(null)
    try {
      const page = await listPublicWorks({ limit, cursor: nextCursor })
      setWorks((current) => [...current, ...page.items])
      setNextCursor(page.pagination.nextCursor)
    } catch (requestError) {
      setError(requestError)
    } finally {
      setLoadingMore(false)
    }
  }, [limit, loadingMore, nextCursor])

  const retry = useCallback(() => {
    if (works.length > 0 && nextCursor) {
      void loadMore()
      return
    }
    setRetryKey((current) => current + 1)
  }, [loadMore, nextCursor, works.length])

  return {
    works,
    loading,
    loadingMore,
    error,
    hasMore: nextCursor !== null,
    loadMore,
    retry,
  }
}
