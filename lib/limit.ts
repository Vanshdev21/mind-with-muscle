const hits = new Map<string, number[]>()
/** Small in-memory limiter: true when the caller is over the limit. */
export function limited(key: string, max: number, windowMs: number) {
  const now = Date.now()
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs)
  list.push(now)
  hits.set(key, list)
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > windowMs) hits.delete(k)
  return list.length > max
}
export const ipOf = (h: Headers) => h.get('x-forwarded-for')?.split(',')[0].trim() || 'local'
