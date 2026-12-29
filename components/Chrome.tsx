import Link from 'next/link'
import { inr, off, offerEnds, PLANS, type Offer } from '@/lib/plans'
import { SITE } from '@/lib/people'
import { Logo } from './Logo'
import { StickyBar } from './StickyBar'

export function OfferStrip({ offer }: { offer: Offer }) {
  if (!offer.active) return null
  const ends = offerEnds(offer)
  return (
    <p className="on-red bg-plate px-5 py-2.5 text-center text-base font-semibold text-white">
      {offer.percent}% off every coaching plan{ends ? ` until ${ends}` : ''}. Prices below already include it.
    </p>
  )
}

export function Nav({ overlay = false }: { overlay?: boolean }) {
  return (
    <header className={overlay ? 'wait absolute inset-x-0 top-0 z-30' : 'bg-rubber'}>
      <nav className="wrap flex h-[76px] items-center gap-8" aria-label="Main">
        <Link href="/" className="mr-auto"><Logo className="block w-[82px] text-white" /></Link>
        <Link href="/coaching-packages" className="hidden py-3 font-semibold hover:underline underline-offset-8 decoration-2 decoration-plate sm:block">Plans and prices</Link>
        <Link href="/about-us" className="hidden py-3 font-semibold hover:underline underline-offset-8 decoration-2 decoration-plate sm:block">The team</Link>
        <Link href="/the-mwm-method" className="btn btn-chalk !min-h-12 !px-5 !text-base">Find my plan</Link>
      </nav>
    </header>
  )
}

export function StickyCta({ offer }: { offer: Offer }) {
  return (
    <StickyBar>
      <p className="mr-auto text-base font-semibold leading-tight">From {inr(off(PLANS[0].min, offer))} a month{offer.active && <><br /><span className="text-steel-mid">{offer.percent}% off included</span></>}</p>
      <Link href="/the-mwm-method" className="btn btn-red !min-h-12 !px-5">Find my plan</Link>
    </StickyBar>
  )
}

export function Footer() {
  const a = 'inline-block py-1.5 font-semibold hover:underline underline-offset-4 decoration-2 decoration-plate'
  return (
    <footer className="floor overflow-hidden pt-20 pb-24 sm:pb-0">
      <div className="wrap grid gap-12 md:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <p className="display text-[clamp(38px,4.4vw,64px)]"><a className="hover:text-plate-lit" href={`tel:${SITE.tel}`}>{SITE.phone}</a></p>
          <p className="mt-3 text-steel">{SITE.hours} (IST)<br /><a className="link" href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
        </div>
        <ul>
          <li><Link className={a} href="/coaching-packages">Plans and prices</Link></li>
          <li><Link className={a} href="/about-us">The team</Link></li>
          <li><a className={a} href={SITE.instagram}>Instagram</a></li>
          <li><a className={a} href={SITE.youtube}>YouTube</a></li>
          <li><a className={a} href={SITE.facebook}>Facebook</a></li>
        </ul>
        <ul>
          <li><Link className={a} href="/refund-cancellation-policy">Refunds and cancellation</Link></li>
          <li><Link className={a} href="/terms-conditions">Terms and conditions</Link></li>
          <li><Link className={a} href="/privacy-policy">Privacy policy</Link></li>
          <li className="py-1.5 text-steel-mid">© 2026 Mind With Muscle</li>
        </ul>
      </div>
      <p className="display mt-16 -mb-[.13em] whitespace-nowrap text-center text-[16.4vw] text-white" aria-hidden>Mind with <span className="text-plate">muscle</span></p>
    </footer>
  )
}
