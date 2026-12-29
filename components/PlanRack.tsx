'use client'
import { AnimatePresence, motion } from 'motion/react'
import Link from 'next/link'
import { useState } from 'react'
import { inr, off, PLANS, range, type Offer, type PlanId } from '@/lib/plans'
import { track } from '@/lib/track'

export function PlanRack({ offer, compareHref, page = false }: { offer: Offer; compareHref: string; page?: boolean }) {
  const [open, setOpen] = useState<PlanId>('advanced')
  const step = off(PLANS[2].min, offer) - off(PLANS[1].min, offer)
  return (
    <section id="plans" className="floor py-[clamp(88px,11vw,160px)]">
      <div className="wrap">
        <div className="grid items-end gap-6 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
          {page ? <h1 className="h-sec">Pick the plan that fits your life</h1> : <h2 className="h-sec">{inr(step)} more a month doubles your check-ins</h2>}
          <p className="max-w-[46ch] text-steel">{page ? `Advanced costs ${inr(step)} a month more than Standard and doubles your check-ins.` : 'That’s the step from Standard to Advanced.'} All four plans include a diet and workout plan made for you, plus phone and WhatsApp support.</p>
        </div>
        <ul className="mt-12 grid gap-2">
          {PLANS.map((p) => {
            const on = open === p.id
            return (
              <li key={p.id} className={`on-red rounded-[4px] transition-colors duration-200 ${on ? 'bg-plate' : 'bg-rubber-3 hover:bg-[#33363a]'}`}>
                <h3 className="!leading-none">
                  <button type="button" aria-expanded={on} aria-controls={`plan-${p.id}`} onClick={() => { setOpen(p.id); track('plan_view', p.id) }}
                    className="grid w-full grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 px-[clamp(18px,2.6vw,40px)] py-6 text-left md:grid-cols-[1.1fr_1fr_auto]">
                    <span className="text-[clamp(40px,5vw,76px)]">{p.name}</span>
                    <span className="order-3 col-span-2 font-sans text-lg font-semibold leading-snug md:order-none md:col-span-1">{p.checkins === 'Every week' ? 'Check-in every week' : p.checkins === 'Once a month' ? 'Check-in once a month' : 'Check-in every 15 days'}</span>
                    <span className="text-right">
                      {offer.active && <s className={`mb-1 block font-sans text-base font-semibold ${on ? 'text-white' : 'text-steel-mid'}`}><span className="sr-only">Usual price </span>{range(p)}</s>}
                      <span className="block whitespace-nowrap text-[clamp(28px,3.4vw,52px)]">{range(p, offer)}</span>
                      <span className="mt-1 block font-sans text-base font-semibold">a month</span>
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div id={`plan-${p.id}`} className="overflow-hidden" initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.32, ease: [0.2, 0.9, 0.25, 1] }}>
                      <div className="grid gap-8 px-[clamp(18px,2.6vw,40px)] pb-8 pt-2 md:grid-cols-[1.1fr_1fr_auto] md:items-end">
                        <p className="max-w-[34ch] text-xl font-semibold leading-snug">{p.summary}</p>
                        <ul className="grid gap-2">{p.points.map((x) => <li key={x} className="border-l-3 border-white pl-3 leading-snug">{x}</li>)}</ul>
                        <Link href={`/the-mwm-method?plan=${p.id}`} className="btn btn-chalk">Apply for {p.name}</Link>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            )
          })}
        </ul>
        <div className="mt-8 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-4">
          <p className="max-w-[62ch] text-steel">Every plan carries a 90-day money-back guarantee: if you don’t see measurable results in 12 weeks, you get your money back.* <Link className="link" href="/refund-cancellation-policy">Read the terms</Link></p>
          <Link className="link py-2" href={compareHref}>Compare every feature</Link>
        </div>
      </div>
    </section>
  )
}
