'use client'
import { AnimatePresence, motion } from 'motion/react'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { PEOPLE } from '@/lib/people'

export function Lineup({ title, as: H = 'h2' }: { title: string; as?: 'h1' | 'h2' }) {
  const [id, setId] = useState('navjot')
  const row = useRef<HTMLDivElement>(null)
  const who = PEOPLE.find((p) => p.id === id)!
  useEffect(() => { // start the phone row on Navjot, not at its left edge
    const r = row.current, b = r?.querySelector<HTMLElement>('[data-id=navjot]')
    if (r && b) r.scrollLeft = b.offsetLeft - (r.clientWidth - b.clientWidth) / 2
  }, [])
  return (
    <section id="team" className="on-light overflow-hidden bg-steel pt-[clamp(80px,9vw,140px)] text-rubber">
      <div className="wrap"><H className="h-sec max-w-[17ch] sm:max-w-[24ch]">{title}</H></div>
      <div ref={row} className="relative mt-2 overflow-x-auto pt-12 [scrollbar-width:none]">
        <div className="mx-auto flex w-max items-end justify-center px-6 lg:w-full lg:max-w-[1500px]" role="group" aria-label="Choose someone to read about them">
          {PEOPLE.map((p) => {
            const on = p.id === id, coach = p.kind === 'coach'
            const vw = p.id === 'navjot' ? 22 : coach ? 18.5 : p.id === 'harmanbir' ? 15.5 : 12.8
            return (
              <button key={p.id} data-id={p.id} type="button" aria-pressed={on} aria-label={`${p.name}, ${p.role}`} onClick={() => setId(p.id)} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setId(p.id) }}
                style={{ width: `clamp(${vw * 11}px, ${vw}vw, ${vw * 15}px)`, zIndex: on ? 5 : p.id === 'navjot' ? 4 : coach ? 3 : 1 }}
                className="relative -mx-[1.1vw] shrink-0 focus-visible:outline-offset-[-6px]">
                <Image src={`/people/${p.id}.webp`} alt="" width={p.w} height={p.h} sizes="(max-width:900px) 240px, 25vw"
                  className={`block h-auto w-full origin-bottom transition-[transform,filter] duration-300 ease-(--ease-clank) ${on ? 'scale-[1.06]' : 'brightness-[.72] saturate-50'}`} />
              </button>
            )
          })}
        </div>
      </div>
      <div className="on-red relative z-10 bg-plate text-white">
        <div className="wrap grid min-h-[230px] content-center py-9" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={who.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="grid items-center gap-x-14 gap-y-4 md:grid-cols-[1fr_1.2fr]">
              <p className="display text-[clamp(44px,5.6vw,88px)]">{who.name}<span className="mt-2 block font-sans text-xl font-semibold leading-snug">{who.role}</span></p>
              <p className="max-w-[60ch] text-lg leading-snug">{who.bio}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
