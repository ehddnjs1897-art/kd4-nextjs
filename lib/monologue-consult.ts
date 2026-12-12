// Same-tab attribution only. Never store search terms, lead IDs or contact details.
const KEY = 'kd4:mono-first:v1'
const TTL = 30 * 60 * 1000
type Route = 'direct' | 'class'
function track(event: 'mono_cta_view' | 'mono_consult_saved', route?: Route) {
  if (typeof window === 'undefined' || process.env.NODE_ENV !== 'production') return
  try {
    window.gtag?.('event', event, { placement: 'list_6', variant: 'audition', ...(route ? { route } : {}) })
  } catch { /* Analytics must never interrupt navigation or form submission. */ }
}

export function observeFirstCard(node: HTMLElement) {
  if (typeof IntersectionObserver === 'undefined') return
  let timer: ReturnType<typeof setTimeout> | undefined
  let visible = false
  let sent = false
  const check = () => {
    clearTimeout(timer)
    if (!sent && visible && !document.hidden) {
      timer = setTimeout(() => {
        if (!node.isConnected || document.hidden || !visible || sent) return
        sent = true
        track('mono_cta_view')
        observer.disconnect()
      }, 1000)
    }
  }
  const observer = new IntersectionObserver(entries => {
    const last = entries[entries.length - 1]
    visible = last.isIntersecting && last.intersectionRatio >= 0.5
    check()
  }, { threshold: 0.5 })
  observer.observe(node)
  document.addEventListener('visibilitychange', check)
  return () => {
    clearTimeout(timer)
    observer.disconnect()
    document.removeEventListener('visibilitychange', check)
  }
}

export function rememberFirstCard(route: Route) {
  try { window.sessionStorage.setItem(KEY, JSON.stringify({ route, at: Date.now() })) }
  catch { /* Storage can be blocked. */ }
}

export function trackFirstCardSave(dbSaved: boolean) {
  if (!dbSaved || typeof window === 'undefined' || window.location.pathname !== '/audition-technique-class') return
  try {
    const value = window.sessionStorage.getItem(KEY)
    if (!value) return
    window.sessionStorage.removeItem(KEY)
    const { route, at } = JSON.parse(value)
    const elapsed = Date.now() - at
    if (typeof at === 'number' && elapsed >= 0 && elapsed < TTL && (route === 'direct' || route === 'class')) {
      track('mono_consult_saved', route)
    }
  } catch { /* Do not affect existing conversion tracking. */ }
}
