import { useEffect, useState } from 'react'
import type { PublicWorkResponse, WorkReadingResponse } from '@altarverse/contracts'
import { getPublicWork, getWorkReading } from '../services/works'

export function usePublicWork(workId: string | undefined) {
  const [work, setWork] = useState<PublicWorkResponse | null>(null)
  const [loading, setLoading] = useState(Boolean(workId))
  const [error, setError] = useState<unknown>(
    workId ? null : new Error('O identificador da obra é inválido.'),
  )

  useEffect(() => {
    if (!workId) return

    let active = true
    void getPublicWork(workId)
      .then((nextWork) => {
        if (active) setWork(nextWork)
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
  }, [workId])

  return { work, loading, error }
}

export function useWorkReading(workId: string | undefined) {
  const [reading, setReading] = useState<WorkReadingResponse | null>(null)
  const [loading, setLoading] = useState(Boolean(workId))
  const [error, setError] = useState<unknown>(
    workId ? null : new Error('O identificador da obra é inválido.'),
  )

  useEffect(() => {
    if (!workId) return

    let active = true
    void getWorkReading(workId)
      .then((nextReading) => {
        if (active) setReading(nextReading)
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
  }, [workId])

  return { reading, loading, error }
}
