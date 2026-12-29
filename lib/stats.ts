import 'server-only'
import { db } from './db'
import { off, PLANS, planById, type Offer } from './plans'
import { QUESTIONS } from './quiz'

const DAY = 864e5
export const STATUSES = ['new', 'contacted', 'joined', 'lost'] as const
export type Status = (typeof STATUSES)[number]
export type Lead = { id: number; ts: number; name: string; phone: string; besttime: string; plan: string; answers: string; source: string; status: Status; sample: number }

export function getStats(days: number, sample: 0 | 1, offer: Offer) {
  const now = Date.now(), from = now - days * DAY, d = db()
  const uniq = (name: string, a: number, b: number) => (d.prepare('SELECT COUNT(DISTINCT sid) n FROM events WHERE sample=? AND name=? AND ts>? AND ts<=?').get(sample, name, a, b) as { n: number }).n
  const leadsIn = (a: number, b: number) => (d.prepare('SELECT COUNT(*) n FROM leads WHERE sample=? AND ts>? AND ts<=?').get(sample, a, b) as { n: number }).n
  const by = (sql: string) => d.prepare(sql).all(sample, from) as { k: string; n: number }[]
  const map = (rows: { k: string; n: number }[]) => Object.fromEntries(rows.map((r) => [r.k, r.n])) as Record<string, number>

  const visitors = uniq('page_view', from, now), leads = leadsIn(from, now)
  const first = (d.prepare('SELECT MIN(ts) t FROM events WHERE sample=?').get(sample) as { t: number | null }).t
  const hasPrev = first !== null && first <= from - days * DAY + DAY
  const prev = hasPrev ? { visitors: uniq('page_view', from - days * DAY, from), leads: leadsIn(from - days * DAY, from) } : null

  const key = (ts: number) => new Date(ts).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
  const series = Array.from({ length: days }, (_, i) => ({ day: key(now - (days - 1 - i) * DAY), visitors: 0, leads: 0 }))
  const at = Object.fromEntries(series.map((s) => [s.day, s]))
  const seen = new Set<string>()
  for (const r of d.prepare("SELECT ts,sid FROM events WHERE sample=? AND name='page_view' AND ts>?").all(sample, from) as { ts: number; sid: string }[]) {
    const k = key(r.ts); if (at[k] && !seen.has(k + r.sid)) { seen.add(k + r.sid); at[k].visitors++ }
  }
  for (const r of d.prepare('SELECT ts FROM leads WHERE sample=? AND ts>?').all(sample, from) as { ts: number }[]) { const k = key(r.ts); if (at[k]) at[k].leads++ }

  const asked = map(by("SELECT detail k, COUNT(DISTINCT sid) n FROM events WHERE sample=? AND ts>? AND name='quiz_answer' GROUP BY detail"))
  const planLeads = map(by('SELECT plan k, COUNT(*) n FROM leads WHERE sample=? AND ts>? GROUP BY plan'))
  const planOpen = map(by("SELECT detail k, COUNT(DISTINCT sid) n FROM events WHERE sample=? AND ts>? AND name='plan_view' GROUP BY detail"))
  const planRec = map(by("SELECT detail k, COUNT(DISTINCT sid) n FROM events WHERE sample=? AND ts>? AND name='quiz_result' GROUP BY detail"))
  const srcV = by("SELECT source k, COUNT(DISTINCT sid) n FROM events WHERE sample=? AND ts>? AND name='page_view' GROUP BY source ORDER BY n DESC")
  const srcL = map(by('SELECT source k, COUNT(*) n FROM leads WHERE sample=? AND ts>? GROUP BY source'))
  const joined = map(by("SELECT plan k, COUNT(*) n FROM leads WHERE sample=? AND ts>? AND status='joined' GROUP BY plan"))
  const joinedCount = Object.values(joined).reduce((a, b) => a + b, 0)
  const joinedValue = Object.entries(joined).reduce((a, [k, n]) => a + (planById(k) ? off(planById(k)!.min, offer) * n : 0), 0)

  return {
    visitors, leads, prev, series, joinedCount, joinedValue,
    funnel: [
      { label: 'Visited the site', n: visitors },
      { label: 'Started the plan finder', n: uniq('quiz_start', from, now) },
      { label: 'Finished all five questions', n: uniq('quiz_result', from, now) },
      { label: 'Applied', n: leads },
    ],
    questions: QUESTIONS.map((q) => ({ label: q.title, n: asked[q.id] ?? 0 })),
    plans: [...PLANS.map((p) => ({ id: p.id as string, name: p.name })), { id: 'counselling', name: 'Counselling session' }].map((p) => ({ name: p.name, opened: p.id === 'counselling' ? null : planOpen[p.id] ?? 0, matched: planRec[p.id] ?? 0, applied: planLeads[p.id] ?? 0 })),
    sources: srcV.map((s) => ({ name: s.k ?? 'direct', visitors: s.n, applied: srcL[s.k] ?? 0 })),
  }
}
export function getLeads(sample: 0 | 1, status?: string) {
  const ok = STATUSES.includes(status as Status)
  const rows = db().prepare(`SELECT * FROM leads WHERE sample=? ${ok ? 'AND status=?' : ''} ORDER BY ts DESC LIMIT 200`).all(...(ok ? [sample, status!] : [sample]))
  return rows.map((r) => ({ ...r })) as unknown as Lead[]
}
