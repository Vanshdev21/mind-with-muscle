import { db } from '@/lib/db'
import { ipOf, limited } from '@/lib/limit'
import { planById } from '@/lib/plans'
import { QUESTIONS } from '@/lib/quiz'

const TIMES = ['Morning', 'Afternoon', 'Evening']

export async function POST(req: Request) {
  if (limited('l' + ipOf(req.headers), 20, 10 * 60_000)) return Response.json({ error: 'Too many tries. Please wait ten minutes, or call us.' }, { status: 429 })
  const b = await req.json().catch(() => null)
  if (!b || b.website) return Response.json({ error: 'Something went wrong. Please try again.' }, { status: 400 })
  const name = String(b.name ?? '').trim().slice(0, 80)
  const digits = String(b.phone ?? '').replace(/\D/g, '')
  const phone = digits.length === 10 ? '+91' + digits : '+' + digits
  if (name.length < 2) return Response.json({ field: 'name', error: 'Tell us your name.' }, { status: 422 })
  if (digits.length < 10 || digits.length > 15) return Response.json({ field: 'phone', error: 'Enter a 10-digit WhatsApp number.' }, { status: 422 })
  if (b.consent !== true) return Response.json({ field: 'consent', error: 'Tick the box so we can message you.' }, { status: 422 })
  const plan = b.plan === 'counselling' ? 'counselling' : planById(b.plan)?.id
  if (!plan) return Response.json({ error: 'Pick a plan first.' }, { status: 422 })
  const answers: Record<string, string> = {}
  for (const q of QUESTIONS) if (q.options.some((o) => o.v === b.answers?.[q.id])) answers[q.id] = b.answers[q.id]
  const source = typeof b.source === 'string' ? b.source.slice(0, 24) : 'direct'
  const now = Date.now()
  db().prepare('INSERT INTO leads(ts,name,phone,besttime,plan,answers,source) VALUES(?,?,?,?,?,?,?)')
    .run(now, name, phone, TIMES.includes(b.time) ? b.time : 'Any time', plan, JSON.stringify(answers), source)
  if (typeof b.sid === 'string') db().prepare("INSERT INTO events(ts,sid,name,path,source,device,detail) VALUES(?,?,'lead',?,?,?,?)")
    .run(now, b.sid.slice(0, 40), '/', source, /Mobi|Android/i.test(req.headers.get('user-agent') ?? '') ? 'mobile' : 'desktop', plan)
  return Response.json({ ok: true })
}
