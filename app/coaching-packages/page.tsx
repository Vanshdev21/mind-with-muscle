import type { Metadata } from 'next'
import { Footer, Nav, OfferStrip, StickyCta } from '@/components/Chrome'
import { Compare } from '@/components/Compare'
import { Faq } from '@/components/Faq'
import { Finder } from '@/components/Finder'
import { PlanRack } from '@/components/PlanRack'
import { getOffer } from '@/lib/db'

export const revalidate = 300
export const metadata: Metadata = { title: 'Coaching plans and prices', description: 'Four online coaching plans, from a monthly check-in to weekly check-ins with Navjot and Amritpal in your WhatsApp group.' }

export default function Page() {
  const offer = getOffer()
  return (
    <>
      <OfferStrip offer={offer} /><Nav />
      <main><PlanRack offer={offer} compareHref="#compare" page /><Compare /><Faq /><Finder offer={offer} /></main>
      <Footer /><StickyCta offer={offer} />
    </>
  )
}
