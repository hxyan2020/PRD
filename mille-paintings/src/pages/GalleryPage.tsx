import { startTransition, useDeferredValue, useMemo, useState } from 'react'
import { CountryFlags } from '../components/CountryFlags'
import { FilterGlyph } from '../components/FilterGlyph'
import { GenreIcon } from '../components/GenreIcon'
import { IconSelect } from '../components/IconSelect'
import { LoadingState } from '../components/LoadingState'
import { PaintingCard } from '../components/PaintingCard'
import { StatsCounter } from '../components/StatsCounter'
import { usePaintingsStore } from '../data/PaintingsProvider'
import { useLocalizedPaintings } from '../hooks/useLocalizedPaintings'
import { useI18n } from '../i18n/I18nContext'
import { rotateByDay } from '../lib/dailyRotation'
import { optionLabel } from '../lib/optionLabels'
import { getCollectedIds, getViewedIds, todayKey } from '../lib/storage'
import type { Painting } from '../types'
import './GalleryPage.css'

const PAGE_SIZE = 48

type CollectionFilter = 'all' | 'uncollected' | 'collected'
type ViewedFilter = 'all' | 'unviewed' | 'viewed'
type PoolFilter = 'all' | 'core' | 'discovered'
type SortKey = 'daily' | 'rank' | 'name' | 'painter' | 'year' | 'museum' | 'sitelinks'

function yearNum(value: string): number {
  const n = parseInt(value, 10)
  return Number.isFinite(n) ? n : Number.POSITIVE_INFINITY
}

function sortPaintings(list: Painting[], sort: SortKey, day = todayKey()): Painting[] {
  const copy = [...list]
  copy.sort((a, b) => {
    switch (sort) {
      case 'name':
        return a.name.localeCompare(b.name) || (a.rank || 9999) - (b.rank || 9999)
      case 'painter':
        return (
          a.painter.localeCompare(b.painter) ||
          a.name.localeCompare(b.name) ||
          (a.rank || 9999) - (b.rank || 9999)
        )
      case 'year':
        return (
          yearNum(a.painterBirthYear) - yearNum(b.painterBirthYear) ||
          a.name.localeCompare(b.name)
        )
      case 'museum':
        return (
          a.collection.localeCompare(b.collection) ||
          a.name.localeCompare(b.name)
        )
      case 'sitelinks':
        return b.sitelinks - a.sitelinks || (a.rank || 9999) - (b.rank || 9999)
      case 'rank':
        return (a.rank || 9999) - (b.rank || 9999) || b.sitelinks - a.sitelinks
      case 'daily':
      default: {
        // Popularity order, then rotate the whole list so the top of the gallery changes daily.
        const byRank =
          (a.rank || 9999) - (b.rank || 9999) || b.sitelinks - a.sitelinks
        return byRank
      }
    }
  })
  if (sort === 'daily') return rotateByDay(copy, day)
  return copy
}

export function GalleryPage() {
  const { t, lang } = useI18n()
  const store = usePaintingsStore()
  const [query, setQuery] = useState('')
  const [genre, setGenre] = useState('all')
  const [country, setCountry] = useState('all')
  const [collectionFilter, setCollectionFilter] = useState<CollectionFilter>('all')
  const [viewedFilter, setViewedFilter] = useState<ViewedFilter>('all')
  const [poolFilter, setPoolFilter] = useState<PoolFilter>('all')
  const [sort, setSort] = useState<SortKey>('daily')
  const [lostOnly, setLostOnly] = useState(false)
  const [visible, setVisible] = useState(PAGE_SIZE)
  const deferredQuery = useDeferredValue(query)
  const day = todayKey()

  // Recompute when collect/view stats change.
  const collectedIds = useMemo(
    () => new Set(getCollectedIds()),
    [store.stats.collected],
  )
  const viewedIds = useMemo(() => new Set(getViewedIds()), [store.stats.viewed])

  const genres = useMemo(() => {
    const set = new Set<string>()
    for (const p of store.paintings) {
      for (const g of p.genre.split(',').map((x) => x.trim())) if (g) set.add(g)
    }
    return [...set].sort((a, b) => a.localeCompare(b))
  }, [store.paintings])

  const countries = useMemo(() => {
    const set = new Set(store.paintings.map((p) => p.painterCountry).filter(Boolean))
    return [...set].sort((a, b) => a.localeCompare(b))
  }, [store.paintings])

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase()
    const list = store.paintings.filter((p) => {
      if (lostOnly && !p.lostOrDestroyed) return false
      if (genre !== 'all' && !p.genre.toLowerCase().includes(genre.toLowerCase())) return false
      if (country !== 'all' && p.painterCountry !== country) return false
      if (poolFilter === 'core' && p.discovered) return false
      if (poolFilter === 'discovered' && !p.discovered) return false

      const isCollected = collectedIds.has(p.id)
      if (collectionFilter === 'collected' && !isCollected) return false
      if (collectionFilter === 'uncollected' && isCollected) return false

      const isViewed = viewedIds.has(p.id)
      if (viewedFilter === 'viewed' && !isViewed) return false
      if (viewedFilter === 'unviewed' && isViewed) return false

      if (!q) return true
      return (
        p.name.toLowerCase().includes(q) ||
        p.painter.toLowerCase().includes(q) ||
        p.collection.toLowerCase().includes(q) ||
        p.placeOfCreation.toLowerCase().includes(q) ||
        p.genre.toLowerCase().includes(q)
      )
    })
    return sortPaintings(list, sort, day)
  }, [
    store.paintings,
    day,
    deferredQuery,
    genre,
    country,
    lostOnly,
    poolFilter,
    collectionFilter,
    viewedFilter,
    sort,
    collectedIds,
    viewedIds,
  ])

  const shown = filtered.slice(0, visible)
  const { paintings: localizedShown, loading: localizing } = useLocalizedPaintings(shown)

  const resetVisible = () => setVisible(PAGE_SIZE)

  return (
    <main className="gallery-page">
      <header className="gallery-hero">
        <p className="eyebrow">{t('theCollection')}</p>
        <h1>{t('browseThousand')}</h1>
        <p>{t('galleryIntro')}</p>
        <div className="stats">
          <StatsCounter />
        </div>
      </header>

      <div className="filters">
        <label className="search">
          <span>{t('search')}</span>
          <input
            value={query}
            onChange={(e) => {
              const value = e.target.value
              startTransition(() => {
                setQuery(value)
                resetVisible()
              })
            }}
            placeholder={t('searchPlaceholder')}
          />
        </label>
        <IconSelect
          label={t('genre')}
          value={genre}
          onChange={(v) => {
            setGenre(v)
            resetVisible()
          }}
          options={[
            { value: 'all', label: t('allGenres'), icon: <FilterGlyph kind="all" /> },
            ...genres.map((g) => ({
              value: g,
              label: optionLabel(lang, g),
              icon: <GenreIcon genre={g} />,
            })),
          ]}
        />
        <IconSelect
          label={t('painterCountry')}
          value={country}
          onChange={(v) => {
            setCountry(v)
            resetVisible()
          }}
          options={[
            { value: 'all', label: t('allCountries'), icon: <FilterGlyph kind="all" /> },
            ...countries.map((c) => ({
              value: c,
              label: optionLabel(lang, c),
              icon: <CountryFlags country={c} size="sm" />,
            })),
          ]}
        />
        <IconSelect
          label={t('filterCollection')}
          value={collectionFilter}
          onChange={(v) => {
            setCollectionFilter(v as CollectionFilter)
            resetVisible()
          }}
          options={[
            { value: 'all', label: t('filterCollectionAll'), icon: <FilterGlyph kind="all" /> },
            {
              value: 'uncollected',
              label: t('filterCollectionUncollected'),
              icon: <FilterGlyph kind="bookmark-off" />,
            },
            {
              value: 'collected',
              label: t('filterCollectionCollected'),
              icon: <FilterGlyph kind="bookmark" />,
            },
          ]}
        />
        <IconSelect
          label={t('filterViewed')}
          value={viewedFilter}
          onChange={(v) => {
            setViewedFilter(v as ViewedFilter)
            resetVisible()
          }}
          options={[
            { value: 'all', label: t('filterViewedAll'), icon: <FilterGlyph kind="all" /> },
            {
              value: 'unviewed',
              label: t('filterViewedUnviewed'),
              icon: <FilterGlyph kind="eye-off" />,
            },
            { value: 'viewed', label: t('filterViewedViewed'), icon: <FilterGlyph kind="eye" /> },
          ]}
        />
        <IconSelect
          label={t('filterPool')}
          value={poolFilter}
          onChange={(v) => {
            setPoolFilter(v as PoolFilter)
            resetVisible()
          }}
          options={[
            { value: 'all', label: t('filterPoolAll'), icon: <FilterGlyph kind="layers" /> },
            { value: 'core', label: t('filterPoolCore'), icon: <FilterGlyph kind="core" /> },
            {
              value: 'discovered',
              label: t('filterPoolDiscovered'),
              icon: <FilterGlyph kind="spark" />,
            },
          ]}
        />
        <IconSelect
          label={t('sortBy')}
          value={sort}
          onChange={(v) => {
            setSort(v as SortKey)
            resetVisible()
          }}
          options={[
            { value: 'daily', label: t('sortDaily'), icon: <FilterGlyph kind="sort" /> },
            { value: 'rank', label: t('sortRank'), icon: <FilterGlyph kind="rank" /> },
            { value: 'sitelinks', label: t('sortSitelinks'), icon: <FilterGlyph kind="links" /> },
            { value: 'name', label: t('sortName'), icon: <FilterGlyph kind="az" /> },
            { value: 'painter', label: t('sortPainter'), icon: <FilterGlyph kind="az" /> },
            { value: 'year', label: t('sortYear'), icon: <FilterGlyph kind="year" /> },
            { value: 'museum', label: t('sortMuseum'), icon: <FilterGlyph kind="museum" /> },
          ]}
        />
        <label className="check">
          <input
            type="checkbox"
            checked={lostOnly}
            onChange={(e) => {
              setLostOnly(e.target.checked)
              resetVisible()
            }}
          />
          <span>{t('lostOnly')}</span>
        </label>
      </div>

      {store.status === 'loading' ? <LoadingState label={t('opening')} /> : null}
      {store.status === 'error' ? <p className="error">{store.message}</p> : null}

      {store.status === 'ready' ? (
        <>
          <p className="result-count">
            {t('showing', { shown: shown.length, total: filtered.length })}
            {localizing ? ` · ${t('loadingTranslation')}` : ''}
          </p>
          <div className="gallery-masonry">
            {localizedShown.map((painting) => (
              <PaintingCard
                key={painting.id}
                painting={painting}
                collected={collectedIds.has(painting.id)}
              />
            ))}
          </div>
          {visible < filtered.length ? (
            <div className="load-more">
              <button type="button" className="btn primary" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                {t('loadMore')}
              </button>
            </div>
          ) : null}
          {filtered.length === 0 ? <p className="empty">{t('noMatch')}</p> : null}
        </>
      ) : null}
    </main>
  )
}
