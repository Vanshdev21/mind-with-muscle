'use client'
import { useEffect, useId, useRef, useState } from 'react'

type Pt = { day: string; n: number }
const H = 200, L = 34, B = 24, T = 10
const label = (d: string) => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })

export function LineChart({ title, unit, data }: { title: string; unit: string; data: Pt[] }) {
  const id = useId()
  // Drawn at its real width, so labels stay 12px on a phone.
  const box = useRef<HTMLElement>(null)
  const [W, setW] = useState(560)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))))
    ro.observe(box.current!)
    return () => ro.disconnect()
  }, [])
  const [hot, setHot] = useState<number | null>(null)
  const max = Math.max(...data.map((d) => d.n), 1)
  const step = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2500, 5000, 10000].find((s) => max / s <= 4) ?? max
  const top = Math.ceil(max / step) * step
  const x = (i: number) => L + (i / Math.max(1, data.length - 1)) * (W - L - 8), y = (n: number) => T + (1 - n / top) * (H - T - B)
  const pts = data.map((d, i) => `${x(i).toFixed(1)},${y(d.n).toFixed(1)}`)
  const at = hot === null ? null : data[hot]
  const move = (cx: number, el: Element) => { const r = el.getBoundingClientRect(); setHot(Math.max(0, Math.min(data.length - 1, Math.round((((cx - r.left) / r.width) * W - L) / (W - L - 8) * (data.length - 1))))) }
  return (
    <figure ref={box} className="min-w-0">
      <figcaption id={id} className="flex items-baseline justify-between gap-4 font-bold">{title}<span className="text-base font-semibold tabular-nums" aria-live="polite">{at ? `${label(at.day)}: ${at.n} ${unit}` : ''}</span></figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 block w-full touch-pan-y outline-offset-4" tabIndex={0} role="img" aria-labelledby={id}
        onPointerMove={(e) => move(e.clientX, e.currentTarget)} onPointerLeave={() => setHot(null)} onBlur={() => setHot(null)}
        onKeyDown={(e) => { const s = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (s) { e.preventDefault(); setHot((h) => Math.max(0, Math.min(data.length - 1, (h ?? data.length - 1) + s))) } }}>
        {Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step).map((v) => <g key={v}><line x1={L} x2={W - 8} y1={y(v)} y2={y(v)} stroke="#d5d8da" /><text x={L - 8} y={y(v) + 4} textAnchor="end" fontSize="12" fontWeight="600" fill="#5d6166">{v}</text></g>)}
        {[0, Math.floor((data.length - 1) / 2), data.length - 1].map((i, k) => <text key={k} x={x(i)} y={H - 5} textAnchor={k === 0 ? 'start' : k === 2 ? 'end' : 'middle'} fontSize="12" fontWeight="600" fill="#5d6166">{k === 2 ? 'Today so far' : label(data[i].day)}</text>)}
        <polyline points={pts.join(' ')} fill="none" stroke="#cc0000" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {hot !== null && <><line x1={x(hot)} x2={x(hot)} y1={T} y2={H - B} stroke="#0d0d0e" /><circle cx={x(hot)} cy={y(data[hot].n)} r="5" fill="#cc0000" stroke="#fff" strokeWidth="2" /></>}
      </svg>
      <details className="mt-1 text-base"><summary className="cursor-pointer py-1 font-semibold text-[#5d6166]">Show as table</summary>
        <div className="max-h-56 overflow-auto"><table className="w-full"><thead><tr className="text-left"><th>Day</th><th className="text-right">{title}</th></tr></thead><tbody>{data.map((d) => <tr key={d.day}><td>{label(d.day)}</td><td className="text-right tabular-nums">{d.n}</td></tr>)}</tbody></table></div>
      </details>
    </figure>
  )
}
