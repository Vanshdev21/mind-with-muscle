'use client'
import { useActionState, useTransition } from 'react'
import type { Offer } from '@/lib/plans'
import { setStatus, signIn, updateOffer } from './actions'

const field = 'mt-1.5 block h-12 w-full rounded-[3px] border-2 border-steel-mid bg-white px-3 font-semibold'

export function LoginForm() {
  const [msg, act, busy] = useActionState(signIn, null)
  return (
    <form action={act} className="mt-6">
      <label className="block font-bold">Password<input name="password" type="password" autoComplete="current-password" required className={field} /></label>
      <p role="alert" className="mt-3 font-bold text-plate-deep empty:hidden">{msg}</p>
      <button className="btn btn-red mt-4 w-full" disabled={busy}>Sign in</button>
    </form>
  )
}
export function OfferForm({ offer }: { offer: Offer }) {
  const [msg, act, busy] = useActionState(updateOffer, null)
  return (
    <form action={act} className="mt-5 grid max-w-[520px] gap-5">
      <label className="flex cursor-pointer items-center gap-3 font-bold"><input type="checkbox" name="active" defaultChecked={offer.active} className="size-6 accent-plate" />Show the offer on the website</label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block font-bold">Discount, %<input name="percent" type="number" min={1} max={90} defaultValue={offer.percent} required className={field} /></label>
        <label className="block font-bold">Last day (optional)<input name="endsOn" type="date" defaultValue={offer.endsOn ?? ''} className={field} /></label>
      </div>
      <div className="flex flex-wrap items-center gap-4"><button className="btn btn-red" disabled={busy}>Save offer</button><p role="status" className="font-bold">{msg}</p></div>
    </form>
  )
}
export function StatusSelect({ id, status, name }: { id: number; status: string; name: string }) {
  const [busy, go] = useTransition()
  return (
    <select aria-label={`Status of ${name}`} defaultValue={status} disabled={busy} onChange={(e) => { const v = e.target.value; go(() => setStatus(id, v)) }} className="h-11 rounded-[3px] border-2 border-steel bg-white px-2 text-base font-bold">
      <option value="new">New</option><option value="contacted">Contacted</option><option value="joined">Joined</option><option value="lost">Lost</option>
    </select>
  )
}
