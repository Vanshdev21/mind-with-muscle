'use client'
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { PLANS, type PlanId } from '@/lib/plans'
import { track } from '@/lib/track'

const DAYS = 90
export function Weeks() {
  const ref = useRef<HTMLElement>(null)
  const still = useReducedMotion()
  const [day, setDay] = useState(DAYS)
  const [id, setId] = useState<PlanId>('advanced')
  const plan = PLANS.find((p) => p.id === id)!
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', (v) => { if (!still) setDay(Math.max(1, Math.min(DAYS, Math.ceil(v * 1.12 * DAYS)))) })
  useEffect(() => { if (!still) setDay(Math.max(1, Math.min(DAYS, Math.ceil(scrollYProgress.get() * 1.12 * DAYS)))) }, [still, scrollYProgress])
  const before = Math.floor(21 / plan.every)

  return (
    <section ref={ref} id="weeks" className="on-light bg-steel text-rubber motion-safe:h-[240svh]">
      <div className="top-0 flex min-h-svh flex-col justify-center pt-8 pb-24 sm:py-14 motion-safe:sticky">
        <div className="wrap grid items-end gap-x-14 gap-y-8 lg:grid-cols-[1fr_1.35fr]">
          <div>
            <h2 className="h-sec">Your coach checks in before you drop off</h2>
            <p className="mt-5 max-w-[46ch]">“I start strong. But after 3 weeks, I stop every single time.” If that’s you, look at how often a coach has spoken to you by day 21.</p>
            <div className="mt-7 grid max-w-[460px] grid-cols-2 gap-2" role="group" aria-label="Choose a plan to see its check-ins">
              {PLANS.map((p) => (
                <button key={p.id} type="button" aria-pressed={p.id === id} onClick={() => { setId(p.id); track('plan_view', p.id) }}
                  className="min-h-12 rounded-[3px] px-4 text-left font-bold transition-colors aria-pressed:bg-rubber aria-pressed:text-white [&:not([aria-pressed=true])]:bg-white/55 hover:[&:not([aria-pressed=true])]:bg-white">
                  {p.name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="flex items-end justify-between gap-6" aria-live="polite">
              <p className="display text-[clamp(84px,12vw,190px)] text-plate">{plan.count}<span className="ml-[.14em] text-[.34em] text-rubber">check-ins in 90 days</span></p>
              <p className="mb-2 hidden text-right font-bold sm:block">{before === 0 ? 'None' : before} by<br />day 21</p>
            </div>
            <div className="mt-5 grid grid-flow-col grid-cols-[repeat(13,minmax(0,1fr))] grid-rows-[repeat(7,auto)] gap-[clamp(3px,.45vw,7px)]" role="img" aria-label={`A 90-day calendar. ${plan.name} has ${plan.count} check-ins, ${before} of them by day 21.`}>
              {Array.from({ length: DAYS }, (_, i) => i + 1).map((d) => {
                const hit = d % plan.every === 0 && d / plan.every <= plan.count
                const past = d <= day
                return (
                  <div key={d} className={`relative grid aspect-square place-items-center rounded-[2px] transition-colors duration-200 ${d === 21 ? 'outline-3 outline-offset-1 outline-rubber' : ''} ${past ? 'bg-rubber' : 'bg-white/45'}`}>
                    {hit && <motion.span key={plan.id} className="absolute inset-0 rounded-[2px] bg-plate" initial={still ? false : { scale: 0 }} animate={{ scale: past || d === 21 ? 1 : 0.42 }} transition={{ duration: 0.28, ease: [0.2, 0.9, 0.25, 1], delay: still ? 0 : Math.min(0.3, d * 0.003) }} />}
                    {d === 21 && <span className={`display relative text-[clamp(13px,1.7vw,26px)] leading-none ${past || hit ? 'text-white' : ''}`}>21</span>}
                  </div>
                )
              })}
            </div>
            <p className="mt-4 text-base font-semibold">One square is a day, one column a week. Red means a check-in.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
