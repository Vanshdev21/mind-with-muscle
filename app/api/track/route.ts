import { db } from '@/lib/db'
import { ipOf, limited } from '@/lib/limit'

const NAMES = new Set(['page_view', 'plan_view', 'quiz_start', 'quiz_answer', 'quiz_result'])
const str = (v: unknown, n: number) => (typeof v === 'string' ? v.slice(0, n) : null)

export async function POST(req: Request) {
  if (limited('t' + ipOf(req.headers), 240, 60_000)) return new Response(null, { status: 429 })
  const b = await req.json().catch(() => null)
  const sid = str(b?.sid, 40)
  if (!b || !NAMES.has(b.name) || !sid) return new Response(null, { status: 400 })
  const device = /Mobi|Android/i.test(req.headers.get('user-agent') ?? '') ? 'mobile' : 'desktop'
  db().prepare('INSERT INTO events(ts,sid,name,path,source,device,detail) VALUES(?,?,?,?,?,?,?)')
    .run(Date.now(), sid, b.name, str(b.path, 80), str(b.source, 24), device, str(b.detail, 24))
  return new Response(null, { status: 204 })
}
