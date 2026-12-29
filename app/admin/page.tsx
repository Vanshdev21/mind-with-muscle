import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Logo } from '@/components/Logo'
import { isAdmin } from '@/lib/auth'
import { getOffer } from '@/lib/db'
import { inr, planById } from '@/lib/plans'
import { QUESTIONS } from '@/lib/quiz'
import { getLeads, getStats, STATUSES } from '@/lib/stats'
import { signOut } from './actions'
import { OfferForm, StatusSelect } from './forms'
import { LineChart } from './LineChart'

type Q = { view?: string; days?: string; data?: string; status?: string }
const pct = (a: number, b: number) => (b ? `${((a / b) * 100).toFixed(a / b < 0.1 ? 1 : 0)}%` : '–')
const cap = (s: string) => (s === 'youtube' ? 'YouTube' : s[0].toUpperCase() + s.slice(1))
const panel = 'min-w-0 rounded-[4px] bg-white p-[clamp(18px,2vw,28px)]'

export default async function Admin({ searchParams }: { searchParams: Promise<Q> }) {
  if (!(await isAdmin())) redirect('/admin/login')
  const q = await searchParams
  const view = ['leads', 'offer'].includes(q.view ?? '') ? q.view! : 'overview'
  const days = [7, 30, 90].includes(Number(q.days)) ? Number(q.days) : 30
  const live = q.data === 'live'
  const href = (o: Q) => '/admin?' + new URLSearchParams(Object.entries({ view, days: String(days), data: live ? 'live' : 'sample', ...o }).filter(([, v]) => v) as [string, string][])
  const seg = (on: boolean) => `grid min-h-11 place-items-center rounded-[3px] px-4 text-base font-bold ${on ? 'bg-rubber text-white' : 'bg-steel/60 hover:bg-steel'}`

  return (
    <>
      <header className="on-red bg-rubber text-white">
        <div className="wrap flex min-h-[72px] flex-wrap items-center gap-x-6 gap-y-1 py-2">
          <Link href="/" aria-label="Open the website"><Logo className="block w-[72px]" /></Link>
          <nav className="order-3 flex w-full gap-1 sm:order-none sm:w-auto" aria-label="Admin">
            {['overview', 'leads', 'offer'].map((v) => <Link key={v} href={href({ view: v, status: undefined })} aria-current={v === view ? 'page' : undefined} className="grid min-h-11 place-items-center rounded-[3px] px-4 font-bold aria-[current=page]:bg-white aria-[current=page]:text-rubber hover:bg-rubber-3">{cap(v)}</Link>)}
          </nav>
          <form action={signOut} className="ml-auto"><button className="min-h-11 px-2 font-semibold underline underline-offset-4">Sign out</button></form>
        </div>
      </header>
      <main className="wrap py-8 pb-20">
        {view !== 'offer' && (
          <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <div className="flex gap-1" role="group" aria-label="Data">
              <Link className={seg(!live)} href={href({ data: 'sample' })} aria-current={!live ? 'true' : undefined}>Sample data</Link>
              <Link className={seg(live)} href={href({ data: 'live' })} aria-current={live ? 'true' : undefined}>Live data</Link>
            </div>
            {view === 'overview' && <div className="flex gap-1" role="group" aria-label="Period">{[7, 30, 90].map((d) => <Link key={d} className={seg(d === days)} href={href({ days: String(d) })} aria-current={d === days ? 'true' : undefined}>{d} days</Link>)}</div>}
            {!live && <p className="font-semibold text-plate-deep">These numbers and names are made up for the demo.</p>}
          </div>
        )}
        {view === 'overview' ? <Overview days={days} live={live} /> : view === 'leads' ? <Leads live={live} status={q.status} href={href} seg={seg} /> : <OfferView />}
      </main>
    </>
  )
}

function Overview({ days, live }: { days: number; live: boolean }) {
  const s = getStats(days, live ? 0 : 1, getOffer())
  const delta = (a: number, b?: number) => (b ? `${a >= b ? 'Up' : 'Down'} ${Math.abs(Math.round(((a - b) / b) * 100))}% on the ${days} days before` : null)
  const kpis = [
    ['Visitors', s.visitors.toLocaleString('en-IN'), delta(s.visitors, s.prev?.visitors)],
    ['Applications', String(s.leads), delta(s.leads, s.prev?.leads)],
    ['Visitors who apply', pct(s.leads, s.visitors), s.prev ? `${pct(s.prev.leads, s.prev.visitors)} in the ${days} days before` : null],
    ['Joined clients, a month', inr(s.joinedValue), `${s.joinedCount} joined, at each plan’s lowest price today`],
  ]
  const qMax = Math.max(...s.questions.map((x) => x.n), 1), pMax = Math.max(...s.plans.map((p) => p.applied), 1)
  if (live && !s.visitors) return <div className={panel}><h1 className="text-5xl">No live visits yet</h1><p className="mt-3 max-w-[56ch]">Open the website in another tab and answer the five questions. The visit shows up here when you refresh.</p></div>
  return (
    <div className="grid gap-4">
      <h1 className="sr-only">Overview</h1>
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map(([k, v, n]) => <div key={k} className={panel}><dt className="text-base font-bold leading-tight">{k}</dt><dd className="display mt-3 text-[clamp(40px,4.6vw,68px)]">{v}</dd>{n && <dd className="mt-1.5 text-base leading-snug text-[#5d6166]">{n}</dd>}</div>)}
      </dl>
      <div className={`${panel} grid gap-8 lg:grid-cols-2`}>
        <LineChart title="Visitors a day" unit="visitors" data={s.series.map((d) => ({ day: d.day, n: d.visitors }))} />
        <LineChart title="Applications a day" unit="applications" data={s.series.map((d) => ({ day: d.day, n: d.leads }))} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className={panel}><h2 className="text-4xl">From visit to application</h2><Bars rows={s.funnel} max={Math.max(s.visitors, 1)} note={(n) => pct(n, s.visitors)} /></section>
        <section className={panel}><h2 className="text-4xl">Where people leave the plan finder</h2><Bars rows={s.questions} max={qMax} note={(n) => pct(n, qMax)} /></section>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className={panel}><h2 className="text-4xl">Plans</h2>
          <table className="mt-4 w-full text-left"><thead><tr className="text-base text-[#5d6166]"><th className="pb-2 font-semibold">Plan</th><th className="pb-2 text-right font-semibold">Opened</th><th className="pb-2 text-right font-semibold">Matched</th><th className="w-[34%] pb-2 pl-5 font-semibold">Applied</th></tr></thead>
            <tbody>{s.plans.map((p) => <tr key={p.name} className="border-t border-steel"><th scope="row" className="py-2.5 font-bold leading-tight">{p.name}</th><td className="text-right tabular-nums">{p.opened ?? '–'}</td><td className="text-right tabular-nums">{p.matched}</td><td className="pl-5"><span className="flex items-center gap-2"><span className="h-4 rounded-r-[4px] bg-plate" style={{ width: `${(p.applied / pMax) * 75}%` }} /><span className="font-bold tabular-nums">{p.applied}</span></span></td></tr>)}</tbody></table>
        </section>
        <section className={panel}><h2 className="text-4xl">Where visitors come from</h2>
          <table className="mt-4 w-full text-left"><thead><tr className="text-base text-[#5d6166]"><th className="pb-2 font-semibold">Source</th><th className="pb-2 text-right font-semibold">Visitors</th><th className="pb-2 text-right font-semibold">Applied</th><th className="pb-2 text-right font-semibold">Rate</th></tr></thead>
            <tbody>{s.sources.map((x) => <tr key={x.name} className="border-t border-steel"><th scope="row" className="py-2.5 font-bold">{cap(x.name)}</th><td className="text-right tabular-nums">{x.visitors.toLocaleString('en-IN')}</td><td className="text-right tabular-nums">{x.applied}</td><td className="text-right font-bold tabular-nums">{pct(x.applied, x.visitors)}</td></tr>)}</tbody></table>
        </section>
      </div>
      <section className="rounded-[4px] border-2 border-dashed border-steel-mid p-[clamp(18px,2vw,28px)]"><h2 className="text-4xl">Planned for later</h2>
        <div className="mt-3 grid gap-x-10 gap-y-3 md:grid-cols-2"><p><b>AI sales suggestions.</b> Reads the numbers above and proposes what to change next. Not connected yet.</p><p><b>Razorpay.</b> Lets an approved applicant pay for a plan online. Not connected yet, so nobody can pay on the site today.</p></div>
      </section>
    </div>
  )
}

function Bars({ rows, max, note }: { rows: { label: string; n: number }[]; max: number; note: (n: number) => string }) {
  return <ul className="mt-4 grid gap-3.5">{rows.map((r) => <li key={r.label} title={`${r.label}: ${r.n} (${note(r.n)})`}><p className="flex justify-between gap-4 leading-snug"><span className="font-semibold">{r.label}</span><span className="shrink-0 tabular-nums"><b>{r.n.toLocaleString('en-IN')}</b> <span className="text-[#5d6166]">{note(r.n)}</span></span></p><div className="mt-1 h-4 rounded-r-[4px] bg-chalk"><div className="h-full min-w-0.5 rounded-r-[4px] bg-plate" style={{ width: `${(r.n / max) * 100}%` }} /></div></li>)}</ul>
}

function Leads({ live, status, href, seg }: { live: boolean; status?: string; href: (o: Q) => string; seg: (on: boolean) => string }) {
  const leads = getLeads(live ? 0 : 1, status)
  const read = (json: string) => { const a = JSON.parse(json || '{}') as Record<string, string>; return QUESTIONS.filter((x) => a[x.id]).map((x) => [x.title, x.options.find((o) => o.v === a[x.id])?.label ?? '']) }
  return (
    <section className={panel}>
      <div className="flex flex-wrap items-center justify-between gap-4"><h1 className="text-5xl">Applications</h1>
        <div className="flex flex-wrap gap-1" role="group" aria-label="Status">{[undefined, ...STATUSES].map((x) => <Link key={x ?? 'all'} className={seg(status === x)} href={href({ status: x })}>{cap(x ?? 'all')}</Link>)}</div></div>
      {leads.length === 0 ? <p className="mt-8 max-w-[52ch] text-lg">{live ? 'No live applications here yet. Apply on the website and it will appear.' : 'No applications with this status.'}</p> : (
        <ul className="mt-6">{leads.map((l) => { const a = read(l.answers); return (
          <li key={l.id} className="grid items-center gap-x-6 gap-y-2 border-t border-steel py-3.5 sm:grid-cols-[1.3fr_1fr_1.1fr_auto]">
            <div><p className="font-bold leading-tight">{l.name}</p><p className="text-base text-[#5d6166]">{new Date(l.ts).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' })}, from {cap(l.source)}</p></div>
            <p className="font-bold">{planById(l.plan)?.name ?? 'Counselling session'}<span className="block text-base font-medium text-[#5d6166]">{l.besttime}</span></p>
            <p className="tabular-nums">{l.phone}{!l.sample && <a className="link ml-3" href={`https://wa.me/${l.phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">WhatsApp</a>}</p>
            <StatusSelect key={l.id + l.status} id={l.id} status={l.status} name={l.name} />
            {a.length > 0 && <details className="sm:col-span-4"><summary className="cursor-pointer text-base font-semibold">Their answers</summary><dl className="mt-2 grid gap-x-8 gap-y-2 rounded-[3px] bg-chalk p-4 text-base md:grid-cols-2">{a.map(([t, v]) => <div key={t}><dt className="text-[#5d6166]">{t}</dt><dd className="font-bold">{v}</dd></div>)}</dl></details>}
          </li>) })}</ul>)}
    </section>
  )
}

function OfferView() {
  return <section className={panel}><h1 className="text-5xl">Offer</h1><p className="mt-3 max-w-[60ch]">This sets the discount on every price, the red plate on the homepage and the strip at the top of the other pages.</p><OfferForm offer={getOffer()} /></section>
}
