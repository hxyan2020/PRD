import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Painting, PaintingsPayload } from '../types'
import {
  addExtraPaintings,
  getExtraPaintings,
  getStats,
  markViewed,
  setExtraPaintings,
  toggleCollected,
  isCollected,
} from '../lib/storage'
import { hasDisplayableImageUrl } from '../lib/images'
import { repairExtraPaintings } from '../lib/discover'
import { useAuth } from './AuthProvider'

type Ctx = {
  status: 'loading' | 'error' | 'ready'
  message?: string
  paintings: Painting[]
  /** Search hits not yet added to the personal gallery. */
  pendingFinds: Painting[]
  coreCount: number
  /** Core catalogue + personal discoveries (deduped). */
  totalCount: number
  extraCount: number
  source?: string
  stats: { viewed: number; collected: number; extras: number }
  refreshStats: () => void
  trackView: (id: string) => void
  toggleCollect: (id: string) => boolean
  collected: (id: string) => boolean
  inGallery: (id: string) => boolean
  findPainting: (id: string) => Painting | undefined
  setPendingFinds: (items: Painting[]) => void
  addToGallery: (items: Painting[]) => void
  mergeExtras: (items: Painting[]) => void
}

const PaintingsContext = createContext<Ctx | null>(null)

export function PaintingsProvider({ children }: { children: ReactNode }) {
  const { user, ready: authReady, persistLibrary } = useAuth()
  const [status, setStatus] = useState<'loading' | 'error' | 'ready'>('loading')
  const [message, setMessage] = useState<string>()
  const [core, setCore] = useState<Painting[]>([])
  const [extras, setExtras] = useState<Painting[]>([])
  const [pendingFinds, setPendingFindsState] = useState<Painting[]>([])
  const [source, setSource] = useState<string>()
  const [stats, setStats] = useState(() => getStats())

  // Load core catalog once.
  useEffect(() => {
    let cancelled = false
    fetch(`${import.meta.env.BASE_URL}data/paintings.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`Failed to load paintings (${r.status})`)
        return r.json() as Promise<PaintingsPayload>
      })
      .then((data) => {
        if (cancelled) return
        setCore(data.paintings)
        setSource(data.source)
        setStatus('ready')
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setStatus('error')
          setMessage(err instanceof Error ? err.message : 'Failed to load')
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  // Reload per-user extras/stats when auth session changes.
  const reloadUserLibrary = useCallback(() => {
    const raw = getExtraPaintings().map((p) => ({ ...p, discovered: true }))
    // Drop empties immediately; repair blocked hosts asynchronously.
    const quick = raw.filter((p) => hasDisplayableImageUrl(p) || p.image || p.imageFull)
    setExtras(quick.filter((p) => hasDisplayableImageUrl(p)))
    setStats(getStats())

    const needsRepair = raw.some(
      (p) => !hasDisplayableImageUrl(p) && (Boolean(p.image) || Boolean(p.imageFull) || Boolean(p.name)),
    )
    if (!needsRepair && quick.length === raw.length) return

    void repairExtraPaintings(raw).then((fixed) => {
      setExtraPaintings(fixed)
      setExtras(fixed.map((p) => ({ ...p, discovered: true })))
      setStats(getStats())
    })
  }, [])

  useEffect(() => {
    if (!authReady) return
    reloadUserLibrary()
  }, [authReady, user?.id, reloadUserLibrary])

  useEffect(() => {
    const onAuth = () => reloadUserLibrary()
    window.addEventListener('mille:auth-changed', onAuth)
    window.addEventListener('mille:library-restored', onAuth)
    return () => {
      window.removeEventListener('mille:auth-changed', onAuth)
      window.removeEventListener('mille:library-restored', onAuth)
    }
  }, [reloadUserLibrary])

  const galleryIds = useMemo(() => {
    const ids = new Set<string>()
    for (const p of core) ids.add(p.id)
    for (const p of extras) ids.add(p.id)
    return ids
  }, [core, extras])

  const paintings = useMemo(() => {
    const byId = new Map<string, Painting>()
    for (const p of core) byId.set(p.id, { ...p, discovered: false })
    for (const p of extras) {
      if (!byId.has(p.id)) byId.set(p.id, { ...p, discovered: true })
    }
    return [...byId.values()].sort((a, b) => b.sitelinks - a.sitelinks)
  }, [core, extras])

  const mergeExtras = useCallback(
    (items: Painting[]) => {
      const tagged = items
        .map((p) => ({ ...p, discovered: true }))
        .filter((p) => hasDisplayableImageUrl(p))
      if (!tagged.length) return
      const next = addExtraPaintings(tagged)
        .map((p) => ({ ...p, discovered: true }))
        .filter((p) => hasDisplayableImageUrl(p))
      setExtras(next)
      setStats(getStats())
      const added = new Set(tagged.map((p) => p.id))
      setPendingFindsState((prev) => prev.filter((p) => !added.has(p.id)))
      void persistLibrary()
    },
    [persistLibrary],
  )

  const setPendingFinds = useCallback((items: Painting[]) => {
    const cleaned = items
      .map((p) => ({ ...p, discovered: true }))
      .filter((p) => hasDisplayableImageUrl(p))
    setPendingFindsState(cleaned)
  }, [])

  const inGallery = useCallback((id: string) => galleryIds.has(id), [galleryIds])

  const findPainting = useCallback(
    (id: string) =>
      paintings.find((p) => p.id === id) || pendingFinds.find((p) => p.id === id),
    [paintings, pendingFinds],
  )

  const value: Ctx = {
    status,
    message,
    paintings,
    pendingFinds,
    coreCount: core.length,
    totalCount: paintings.length,
    extraCount: extras.length,
    source,
    stats,
    refreshStats: () => setStats(getStats()),
    trackView: (id) => {
      markViewed(id)
      setStats(getStats())
      void persistLibrary()
    },
    toggleCollect: (id) => {
      const wasCollected = isCollected(id)
      // Collecting also admits the work into the personal gallery.
      if (!wasCollected) {
        const painting = findPainting(id)
        if (painting && !galleryIds.has(id)) mergeExtras([painting])
      }
      toggleCollected(id)
      setStats(getStats())
      void persistLibrary()
      return isCollected(id)
    },
    collected: (id) => isCollected(id),
    inGallery,
    findPainting,
    setPendingFinds,
    addToGallery: mergeExtras,
    mergeExtras,
  }

  return <PaintingsContext.Provider value={value}>{children}</PaintingsContext.Provider>
}

export function usePaintingsStore() {
  const ctx = useContext(PaintingsContext)
  if (!ctx) throw new Error('usePaintingsStore requires PaintingsProvider')
  return ctx
}
