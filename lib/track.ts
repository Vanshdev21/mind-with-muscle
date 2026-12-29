export type EventName = 'page_view' | 'plan_view' | 'quiz_start' | 'quiz_answer' | 'quiz_result'

export function session() {
  let sid = sessionStorage.getItem('mwm_sid')
  if (!sid) { sid = crypto.randomUUID(); sessionStorage.setItem('mwm_sid', sid) }
  let source = sessionStorage.getItem('mwm_src')
  if (!source) {
    const utm = new URLSearchParams(location.search).get('utm_source')
    let host = ''
    try { host = document.referrer ? new URL(document.referrer).hostname : '' } catch {}
    const known = ['instagram', 'youtube', 'facebook', 'google'].find((k) => (utm || host).toLowerCase().includes(k))
    source = known ?? (utm ? utm.slice(0, 24).toLowerCase() : host && host !== location.hostname ? 'other' : 'direct')
    sessionStorage.setItem('mwm_src', source)
  }
  return { sid, source }
}
/** Sends an anonymous event. `detail` must never hold a quiz answer, a name or a number. */
export function track(name: EventName, detail?: string) {
  if (typeof window === 'undefined' || navigator.doNotTrack === '1' || location.pathname.startsWith('/admin')) return
  try {
    const body = JSON.stringify({ name, detail, path: location.pathname, ...session() })
    if (!navigator.sendBeacon?.('/api/track', new Blob([body], { type: 'application/json' }))) void fetch('/api/track', { method: 'POST', body, keepalive: true })
  } catch {}
}
