/** Same-origin absolute URL. One frontend build works on every host. */
export function deskHref(path: string): string {
  const p = path.startsWith('/') ? path : `/${path}`
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${p}`
  }
  return p
}
