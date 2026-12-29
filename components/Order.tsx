'use client'
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

const ROWS = [
  { first: 'Mindset', then: 'calories', at: 0.12 },
  { first: 'Consistency', then: 'the scale', at: 0.36 },
  { first: 'Habits', then: 'macros', at: 0.6 },
]
/** Each row starts in the order most programs use, then swaps as you scroll. */
export function Order() {
  const ref = useRef<HTMLElement>(null)
  const still = useReducedMotion()
  const [p, setP] = useState(1)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', (v) => { if (!still) setP(v) })
  useEffect(() => { if (!still) setP(scrollYProgress.get()) }, [still, scrollYProgress])
  const spring = { type: 'spring', stiffness: 260, damping: 30 } as const

  return (
    <section ref={ref} className="on-red bg-plate text-white motion-safe:h-[210svh]">
      <div className="top-0 flex min-h-svh flex-col justify-center gap-[6svh] overflow-hidden py-16 motion-safe:sticky">
        <h2 className="sr-only">Mindset before calories, consistency before the scale, habits before macros</h2>
        <div className="wrap grid gap-[2.4svh]" aria-hidden>
          {ROWS.map((r) => {
            const swapped = p >= r.at
            const words = swapped ? [r.first, r.then] : [r.then, r.first]
            return (
              <div key={r.first} className="display flex flex-wrap items-baseline gap-x-[.2em] text-[clamp(58px,min(9.5vw,21svh),138px)] leading-[.86]">
                {words.map((w, i) => [
                  i === 1 && <motion.span layout key="before" transition={spring} className="text-[.42em] text-rubber">before</motion.span>,
                  <motion.span layout key={w} transition={spring} className={w === r.first && swapped ? 'text-white' : 'text-rubber'}>{w}</motion.span>,
                ])}
              </div>
            )
          })}
        </div>
        <div className="wrap">
          <p className="max-w-[56ch] text-xl font-semibold leading-snug">Your diet and workout plan is made for you, veg or non-veg, home or gym. We work on the thinking first, because the plan only helps if you’re still following it next month.</p>
        </div>
      </div>
    </section>
  )
}
