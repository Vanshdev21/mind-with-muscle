import type { Metadata } from 'next'
import { Footer, Nav, OfferStrip } from '@/components/Chrome'
import { Finder } from '@/components/Finder'
import { getOffer } from '@/lib/db'
import { planById } from '@/lib/plans'

export const metadata: Metadata = { title: 'Find your coaching plan', description: 'Answer five questions, see the plan that fits, and the Mind With Muscle team will message you on WhatsApp.' }

/** Keeps the old site's links working: ?plan=advanced and ?bd_lead_intent=counselling. */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams
  const plan = typeof q.plan === 'string' ? planById(q.plan)?.id : undefined
  const preset = plan ?? (q.bd_lead_intent === 'counselling' ? ('counselling' as const) : undefined)
  const offer = getOffer()
  return (
    <>
      <OfferStrip offer={offer} /><Nav />
      <main><Finder key={preset ?? 'quiz'} offer={offer} preset={preset} as="h1" /></main>
      <Footer />
    </>
  )
}
