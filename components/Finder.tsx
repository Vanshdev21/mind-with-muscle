'use client'
import { AnimatePresence, motion } from 'motion/react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { inr, off, planById, range, type Offer, type PlanId } from '@/lib/plans'
import { matchPlan, QUESTIONS, type Answers, type Match } from '@/lib/quiz'
import { SITE } from '@/lib/people'
import { session, track } from '@/lib/track'

const ease = [0.2, 0.9, 0.25, 1] as const

export function Finder({ offer, preset, as: H = 'h2' }: { offer: Offer; preset?: PlanId | 'counselling'; as?: 'h1' | 'h2' }) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const [choice, setChoice] = useState<Match | null>(preset ? { plan: preset, why: '' } : null)
  const [sent, setSent] = useState<string | null>(null)
  const head = useRef<HTMLHeadingElement>(null)
  const touched = useRef(false)
  useEffect(() => {
    if (!touched.current) return
    // The old panel slides out first, then the new heading exists to focus and bring into view.
    const t = setTimeout(() => {
      const h = head.current
      if (!h) return
      h.focus({ preventScroll: true })
      const { top } = h.getBoundingClientRect()
      if (top < 0 || top > innerHeight * 0.6) h.closest('section')?.scrollIntoView({ block: 'start' })
    }, 300)
    return () => clearTimeout(t)
  }, [step, choice, sent])

  const answer = (v: string) => {
    const q = QUESTIONS[step]
    if (!touched.current) track('quiz_start')
    touched.current = true
    track('quiz_answer', q.id) // which question, never what was answered
    const next = { ...answers, [q.id]: v }
    setAnswers(next)
    if (step + 1 < QUESTIONS.length) return setStep(step + 1)
    const m = matchPlan(next, offer)
    track('quiz_result', m.plan)
    setChoice(m)
  }
  const back = () => { touched.current = true; if (choice) { setChoice(null); if (preset) setStep(0) } else setStep(Math.max(0, step - 1)) }

  const key = sent ? 'sent' : choice ? 'form' : step
  const q = QUESTIONS[step]
  return (
    <section id="start" className="on-red overflow-hidden bg-plate py-[clamp(72px,8vw,120px)] text-white">
      <div className="wrap min-h-[600px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={key} initial={{ x: 70, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -70, opacity: 0 }} transition={{ duration: 0.24, ease }}>
            {sent ? (
              <div className="max-w-[900px]" role="status">
                <H ref={head} tabIndex={-1} className="h-sec outline-none">Got it, {sent}. We’ll message you on WhatsApp.</H>
                <p className="mt-6 max-w-[52ch] text-xl font-semibold leading-snug">Someone from the team will read your answers first. Office hours are {SITE.hours}. If you’d rather talk now, call us.</p>
                <a className="btn btn-black mt-8" href={`tel:${SITE.tel}`}>Call {SITE.phone}</a>
              </div>
            ) : choice ? (
              <Result {...{ choice, offer, answers, back, head, H, preset: !!preset, onSent: (n: string) => { touched.current = true; setSent(n) }, talk: () => setChoice({ plan: 'counselling', why: '' }) }} />
            ) : (
              <>
                <div className="flex min-h-12 items-center gap-5">
                  <div className="flex gap-1.5" role="img" aria-label={`Question ${step + 1} of ${QUESTIONS.length}`}>
                    {QUESTIONS.map((x, i) => <span key={x.id} className={`h-9 w-3 rounded-[2px] ${i <= step ? 'bg-white' : 'bg-rubber/45'}`} />)}
                  </div>
                  <p className="font-semibold">{step === 0 ? 'Five questions to find your plan' : `${QUESTIONS.length - step} to go`}</p>
                  {step > 0 && <button type="button" onClick={back} className="ml-auto min-h-12 px-2 font-bold underline underline-offset-4">Back</button>}
                </div>
                <H ref={head} tabIndex={-1} className="mt-7 max-w-[16ch] text-[clamp(54px,8.4vw,138px)] outline-none">{q.title}</H>
                {q.note && <p className="mt-4 max-w-[52ch] font-semibold">{q.note}</p>}
                <div className="mt-9 grid gap-2 md:grid-cols-2">
                  {q.options.map((o) => (
                    <button key={o.v} type="button" onClick={() => answer(o.v)} aria-pressed={answers[q.id] === o.v}
                      className="min-h-[72px] rounded-[4px] bg-rubber px-6 py-4 text-left text-lg font-bold leading-snug transition-colors hover:bg-white hover:text-rubber active:translate-y-0.5 aria-pressed:bg-white aria-pressed:text-rubber">{o.label}</button>
                  ))}
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}

function Result({ choice, offer, answers, back, head, H, preset, onSent, talk }: {
  choice: Match; offer: Offer; answers: Answers; back: () => void; head: React.RefObject<HTMLHeadingElement | null>; H: 'h1' | 'h2'; preset: boolean; onSent: (n: string) => void; talk: () => void
}) {
  const plan = choice.plan === 'counselling' ? null : planById(choice.plan)!
  const [err, setErr] = useState<{ field?: string; error: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget, f = new FormData(form)
    setBusy(true); setErr(null)
    try {
      const res = await fetch('/api/lead', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: f.get('name'), phone: f.get('phone'), time: f.get('time'), website: f.get('website'), consent: f.get('consent') === 'on', plan: choice.plan, answers, ...session() }) })
      const data = await res.json()
      if (res.ok) return onSent(String(f.get('name')).trim().split(' ')[0])
      setErr(data)
      if (data.field) form.querySelector<HTMLInputElement>(`[name=${data.field}]`)?.focus()
    } catch { setErr({ error: 'That didn’t send. Check your connection and try again.' }) }
    setBusy(false)
  }
  const field = 'mt-1.5 block h-14 w-full rounded-[3px] border-2 border-steel-mid bg-white px-4 text-lg font-semibold text-rubber focus:border-rubber aria-invalid:border-plate'
  return (
    <div className="grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
      <div>
        <button type="button" onClick={back} className="min-h-12 font-bold underline underline-offset-4">{preset ? 'Answer five questions instead' : 'Back to the questions'}</button>
        <H ref={head} tabIndex={-1} className="mt-4 text-[clamp(84px,12vw,196px)] outline-none">{plan ? plan.name : 'Talk first'}</H>
        <p className="mt-4 max-w-[44ch] text-xl font-semibold leading-snug">{choice.why || (plan ? plan.summary : 'One counselling session about your fitness, food, routine and mindset. You leave with a clear action plan, and an honest view on whether coaching suits you.')}</p>
        {plan ? (
          <>
            <p className="display mt-9 text-[clamp(44px,5vw,76px)]">{range(plan, offer)}<span className="ml-3 font-sans text-xl font-semibold">a month</span></p>
            {offer.active && <p className="mt-2 font-semibold"><s>{range(plan)}</s> before {offer.percent}% off</p>}
            <ul className="mt-7 grid max-w-[52ch] gap-2">{[`${plan.count} check-ins in 90 days`, ...plan.points].map((x) => <li key={x} className="border-l-3 border-white pl-3 font-semibold leading-snug">{x}</li>)}</ul>
            <button type="button" onClick={talk} className="mt-7 min-h-12 text-left font-bold underline underline-offset-4">Not ready to pick? Ask for a counselling session</button>
          </>
        ) : <p className="mt-6 max-w-[44ch] font-semibold">The team will confirm the session fee on WhatsApp before you book. Coaching plans start from {inr(off(2000, offer))} a month.</p>}
      </div>
      <form onSubmit={submit} noValidate className="on-light self-start rounded-[4px] bg-chalk p-[clamp(22px,3vw,40px)] text-rubber">
        <p className="display text-[clamp(34px,3.4vw,48px)]">Where should we message you?</p>
        <label className="mt-6 block font-bold">Your name<input name="name" autoComplete="name" className={field} aria-invalid={err?.field === 'name'} aria-describedby="lead-err" /></label>
        <label className="mt-4 block font-bold">WhatsApp number<input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="10-digit number" className={field + ' placeholder:text-[#6b6f74]'} aria-invalid={err?.field === 'phone'} aria-describedby="lead-err" /></label>
        <fieldset className="mt-5"><legend className="font-bold">Best time to reach you</legend>
          <div className="mt-1.5 grid grid-cols-3 gap-2">
            {['Morning', 'Afternoon', 'Evening'].map((t, i) => (
              <label key={t} className="grid min-h-12 cursor-pointer place-items-center rounded-[3px] bg-steel font-bold has-checked:bg-rubber has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-rubber">
                <input type="radio" name="time" value={t} defaultChecked={i === 2} className="sr-only" />{t}
              </label>
            ))}
          </div>
        </fieldset>
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px]" />
        <label className="mt-5 flex cursor-pointer gap-3 text-base leading-snug"><input type="checkbox" name="consent" className="mt-0.5 size-6 shrink-0 accent-plate" aria-invalid={err?.field === 'consent'} />
          <span>Mind With Muscle can message me on WhatsApp about coaching, and use my answers to prepare. <Link href="/privacy-policy" className="link">Privacy policy</Link></span></label>
        <p id="lead-err" role="alert" className="mt-4 font-bold text-plate-deep empty:hidden">{err?.error}</p>
        <button className="btn btn-red mt-5 w-full" disabled={busy}>{busy ? 'Sending' : plan ? `Apply for ${plan.name}` : 'Ask for a session'}</button>
        <p className="mt-3 text-base">You don’t pay anything now.</p>
      </form>
    </div>
  )
}
