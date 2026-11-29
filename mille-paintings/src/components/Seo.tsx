import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { usePaintingsStore } from '../data/PaintingsProvider'
import { useI18n } from '../i18n/I18nContext'

function siteUrl(): string {
  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${base}`
  }
  return `https://hxyan2020.github.io${base.startsWith('/PRD') ? base : '/PRD/mille/'}`
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = content
}

function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null
  if (!el) {
    el = document.createElement('link')
    el.rel = rel
    document.head.appendChild(el)
  }
  el.href = href
}

function upsertJsonLd(id: string, data: Record<string, unknown>) {
  let el = document.getElementById(id) as HTMLScriptElement | null
  if (!el) {
    el = document.createElement('script')
    el.type = 'application/ld+json'
    el.id = id
    document.head.appendChild(el)
  }
  el.textContent = JSON.stringify(data)
}

function pathOf(hashPath: string): string {
  // HashRouter location.pathname is already without the #.
  return hashPath || '/'
}

export function Seo() {
  const { t, lang } = useI18n()
  const location = useLocation()
  const store = usePaintingsStore()
  const path = pathOf(location.pathname)
  const galleryCount = store.status === 'ready' ? store.totalCount : 1000

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  useEffect(() => {
    const paintingMatch = path.match(/^\/painting\/([^/]+)/)
    const painting = paintingMatch
      ? store.findPainting(decodeURIComponent(paintingMatch[1]))
      : undefined

    let title = t('documentTitle', { n: galleryCount })
    let description = t('seoHomeDescription', { n: galleryCount })
    let keywords = t('seoKeywords')

    if (path.startsWith('/gallery')) {
      title = t('seoGalleryTitle', { n: galleryCount })
      description = t('seoGalleryDescription', { n: galleryCount })
    } else if (path.startsWith('/today')) {
      title = t('seoTodayTitle')
      description = t('seoTodayDescription')
    } else if (path.startsWith('/collection')) {
      title = t('seoCollectionTitle')
      description = t('seoCollectionDescription')
    } else if (path.startsWith('/preferences')) {
      title = t('seoPrefsTitle')
      description = t('seoPrefsDescription')
    } else if (path.startsWith('/account')) {
      title = t('seoAccountTitle')
      description = t('seoAccountDescription')
    } else if (painting) {
      title = t('seoPaintingTitle', {
        name: painting.name,
        painter: painting.painter,
      })
      description = (
        painting.intro ||
        t('seoPaintingDescription', {
          name: painting.name,
          painter: painting.painter,
          genre: painting.genre,
        })
      ).slice(0, 280)
      keywords = `${painting.name}, ${painting.painter}, ${painting.genre}, ${keywords}`
    } else if (path === '/') {
      title = t('seoHomeTitle', { n: galleryCount })
      description = t('seoHomeDescription', { n: galleryCount })
    }

    const origin = siteUrl()
    const defaultImage = `${origin}favicon.svg`
    const paintingPath = painting
      ? `${origin.replace(/\/$/, '')}/painting/${encodeURIComponent(painting.id)}`
      : origin
    // HashRouter hosts keep hash deep links for sharing from GitHub Pages.
    const paintingShareUrl = import.meta.env.BASE_URL.includes('/PRD/mille')
      ? `${origin}#/painting/${encodeURIComponent(painting?.id || '')}`
      : paintingPath
    const galleryShareUrl = import.meta.env.BASE_URL.includes('/PRD/mille')
      ? `${origin}#/gallery`
      : `${origin.replace(/\/$/, '')}/gallery`

    document.title = title
    upsertMeta('name', 'description', description)
    upsertMeta('name', 'keywords', keywords)
    upsertMeta('name', 'robots', 'index,follow,max-image-preview:large')
    upsertMeta('property', 'og:type', painting ? 'article' : 'website')
    upsertMeta('property', 'og:site_name', 'Mille')
    upsertMeta('property', 'og:title', title)
    upsertMeta('property', 'og:description', description)
    upsertMeta('property', 'og:url', painting ? paintingShareUrl : origin)
    upsertMeta('property', 'og:image', painting?.image || defaultImage)
    upsertMeta('property', 'og:locale', lang.replace('-', '_'))
    upsertMeta('name', 'twitter:card', 'summary_large_image')
    upsertMeta('name', 'twitter:title', title)
    upsertMeta('name', 'twitter:description', description)
    upsertMeta('name', 'twitter:image', painting?.image || defaultImage)
    upsertLink('canonical', painting ? paintingShareUrl : origin)

    upsertJsonLd('mille-ld-website', {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Mille',
      alternateName: 'One Thousand Paintings',
      url: origin,
      description: t('seoHomeDescription', { n: galleryCount }),
      inLanguage: lang,
      potentialAction: {
        '@type': 'SearchAction',
        target: galleryShareUrl,
        'query-input': 'required name=search_term_string',
      },
    })

    if (painting) {
      upsertJsonLd('mille-ld-painting', {
        '@context': 'https://schema.org',
        '@type': 'VisualArtwork',
        name: painting.name,
        url: paintingShareUrl,
        image: painting.imageFull || painting.image,
        artform: painting.genre,
        creator: {
          '@type': 'Person',
          name: painting.painter,
        },
        locationCreated: painting.placeOfCreation,
        description: description,
        isPartOf: {
          '@type': 'CollectionPage',
          name: 'Mille',
          url: origin,
        },
      })
    } else {
      document.getElementById('mille-ld-painting')?.remove()
      upsertJsonLd('mille-ld-collection', {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: title,
        url: origin,
        description,
        about: {
          '@type': 'Thing',
          name: 'Famous paintings',
        },
        numberOfItems: galleryCount,
      })
    }
  }, [path, galleryCount, t, lang, store.paintings, store.pendingFinds])

  return null
}
