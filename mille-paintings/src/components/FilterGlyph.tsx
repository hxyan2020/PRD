/** Small inline glyphs for gallery filter dropdown rows. */
export function FilterGlyph({
  kind,
}: {
  kind:
    | 'all'
    | 'bookmark'
    | 'bookmark-off'
    | 'eye'
    | 'eye-off'
    | 'layers'
    | 'core'
    | 'spark'
    | 'sort'
    | 'rank'
    | 'az'
    | 'year'
    | 'museum'
    | 'links'
}) {
  return (
    <svg
      className="filter-glyph"
      viewBox="0 0 24 24"
      width="16"
      height="16"
      aria-hidden="true"
      focusable="false"
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {paths(kind)}
      </g>
    </svg>
  )
}

function paths(kind: string) {
  switch (kind) {
    case 'bookmark':
      return <path d="M7 4.5h10v15l-5-3.2L7 19.5z" />
    case 'bookmark-off':
      return (
        <>
          <path d="M7 4.5h10v15l-5-3.2L7 19.5z" />
          <path d="M5 5l14 14" />
        </>
      )
    case 'eye':
      return (
        <>
          <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z" />
          <circle cx="12" cy="12" r="2.4" />
        </>
      )
    case 'eye-off':
      return (
        <>
          <path d="M3 4.5l17.5 15" />
          <path d="M9.2 9.4A3.2 3.2 0 0 0 12 15.2c.7 0 1.3-.2 1.9-.6" />
          <path d="M6.2 7.3C4 8.8 2.5 12 2.5 12s3.5 6 9.5 6c1.7 0 3.2-.5 4.5-1.2" />
          <path d="M14.8 10.1A3.2 3.2 0 0 0 12 8.8c-.3 0-.6 0-.9.1" />
        </>
      )
    case 'layers':
      return (
        <>
          <path d="M12 4.5 3.5 9 12 13.5 20.5 9z" />
          <path d="M3.5 13.5 12 18l8.5-4.5" />
          <path d="M3.5 16.5 12 21l8.5-4.5" />
        </>
      )
    case 'core':
      return (
        <>
          <circle cx="12" cy="12" r="7.2" />
          <circle cx="12" cy="12" r="2.4" />
        </>
      )
    case 'spark':
      return <path d="M12 3.5 13.8 9l5.7.2-4.5 3.6L16.5 18 12 14.8 7.5 18l1.5-5.2L4.5 9.2 10.2 9z" />
    case 'sort':
      return (
        <>
          <path d="M8 5.5v13" />
          <path d="M5.5 8 8 5.5 10.5 8" />
          <path d="M16 18.5v-13" />
          <path d="M13.5 16 16 18.5 18.5 16" />
        </>
      )
    case 'rank':
      return (
        <>
          <path d="M5 18.5h4v-6H5z" />
          <path d="M10 18.5h4V8h-4z" />
          <path d="M15 18.5h4V4.5h-4z" />
        </>
      )
    case 'az':
      return (
        <>
          <path d="M6 16.5 9.5 7h1.2L14 16.5" />
          <path d="M7.2 13.5h5.2" />
          <path d="M16 7v9.5" />
          <path d="M16 16.5h3" />
        </>
      )
    case 'year':
      return (
        <>
          <rect x="4.5" y="5.5" width="15" height="14" rx="1.2" />
          <path d="M4.5 9.5h15" />
          <path d="M9 5.5v4" />
          <path d="M15 5.5v4" />
        </>
      )
    case 'museum':
      return (
        <>
          <path d="M4 19.5h16" />
          <path d="M5.5 19.5V10l6.5-4.5L18.5 10v9.5" />
          <path d="M9 19.5v-5h6v5" />
        </>
      )
    case 'links':
      return (
        <>
          <path d="M9.5 12.5a3.5 3.5 0 0 1 0-5l2.2-2.2a3.5 3.5 0 0 1 5 5L15.5 11.5" />
          <path d="M14.5 11.5a3.5 3.5 0 0 1 0 5l-2.2 2.2a3.5 3.5 0 1 1-5-5L8.5 12.5" />
        </>
      )
    default:
      return (
        <>
          <circle cx="12" cy="12" r="7.2" />
          <path d="M8 12h8" />
        </>
      )
  }
}
