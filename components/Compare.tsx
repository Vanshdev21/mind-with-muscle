'use client'
import { useState } from 'react'
import Link from 'next/link'
import { COMPARE, PLANS } from '@/lib/plans'

const show = (v: boolean | string) => (v === true ? <span>Yes</span> : v === false ? <span className="font-medium text-[#3d4145]">No</span> : v)

export function Compare() {
  const [sel, setSel] = useState(2)
  return (
    <section id="compare" className="on-light bg-steel py-[clamp(80px,9vw,140px)] text-rubber">
      <div className="wrap">
        <h2 className="h-sec">What each plan includes</h2>
        <div className="sticky top-0 z-10 -mx-1 mt-8 grid grid-cols-4 gap-1 bg-steel p-1 py-2 md:hidden" role="group" aria-label="Plan to show">
          {PLANS.map((p, i) => <button key={p.id} type="button" aria-pressed={i === sel} onClick={() => setSel(i)} className="min-h-12 rounded-[3px] bg-white/55 text-base font-bold aria-pressed:bg-rubber aria-pressed:text-white">{p.name}</button>)}
        </div>
        <table className="mt-6 w-full border-collapse text-left">
          <thead className="sticky top-0 z-10 hidden bg-steel md:table-header-group">
            <tr><td className="w-[34%]" />{PLANS.map((p) => <th key={p.id} scope="col" className="display py-4 pr-4 text-[clamp(28px,2.6vw,40px)]">{p.name}</th>)}</tr>
          </thead>
          {COMPARE.map((g) => (
            <tbody key={g.group}>
              <tr><th scope="rowgroup" colSpan={5} className="display pb-3 pt-10 text-[34px]">{g.group}</th></tr>
              {g.rows.map(([label, ...cells]) => (
                <tr key={label} className="border-t-2 border-rubber/15">
                  <th scope="row" className="py-3.5 pr-6 font-semibold leading-snug">{label}</th>
                  {cells.map((c, i) => <td key={i} className={`py-3.5 pr-4 font-bold leading-snug md:table-cell ${i === sel ? 'w-[38%] md:w-auto' : 'hidden'}`}>{show(c)}</td>)}
                </tr>
              ))}
            </tbody>
          ))}
          <tfoot><tr className="border-t-2 border-rubber/15"><td />{PLANS.map((p, i) => <td key={p.id} className={`pr-3 pt-5 md:table-cell ${i === sel ? '' : 'hidden'}`}><Link className="btn btn-red w-full !px-3 !text-base" href={`/the-mwm-method?plan=${p.id}`}>Apply<span className="sr-only"> for {p.name}</span></Link></td>)}</tr></tfoot>
        </table>
        <p className="mt-8 text-base font-semibold">*Terms apply. All fees are in INR. <Link className="link" href="/refund-cancellation-policy">Refund policy</Link></p>
      </div>
    </section>
  )
}
