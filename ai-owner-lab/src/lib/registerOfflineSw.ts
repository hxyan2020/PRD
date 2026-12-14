/** Register the offline service worker (production builds only). */
export function registerOfflineSw(): void {
  if (typeof window === 'undefined') return
  if (!('serviceWorker' in navigator)) return
  // Dev server should not claim navigations with a stale precache list.
  if (import.meta.env.DEV) return

  const base = import.meta.env.BASE_URL || '/'
  const swUrl = `${base}sw.js`.replace(/\/{2,}/g, '/').replace(':/', '://')

  window.addEventListener('load', () => {
    void navigator.serviceWorker.register(swUrl).catch(() => {
      /* private mode / blocked SW — app still works online */
    })
  })
}
