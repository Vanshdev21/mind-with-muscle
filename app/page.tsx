import Image from 'next/image'
import Link from 'next/link'
import { Footer, Nav, StickyCta } from '@/components/Chrome'
import { Faq } from '@/components/Faq'
import { Finder } from '@/components/Finder'
import { Lineup } from '@/components/Lineup'
import { Order } from '@/components/Order'
import { PlanRack } from '@/components/PlanRack'
import { PlateStage } from '@/components/PlateStage'
import { Weeks } from '@/components/Weeks'
import { getOffer } from '@/lib/db'
import { inr, off, offerEnds, PLANS } from '@/lib/plans'

export const revalidate = 300

export default function Home() {
  const offer = getOffer()
  const ends = offerEnds(offer)
  return (
    <>
      <main>
        <div className="hero bg-rubber">
          <Nav overlay />
          <div className="plate-slot">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={offer.active && offer.percent === 25 ? '/plate.webp' : '/plate-blank.webp'} alt="" width={900} height={900} /></div>
          <PlateStage offer={offer} />
          <Image className="hero-man" src="/people/navjot.webp" alt="Navjot Singh, founder of Mind With Muscle, standing with his arms crossed" width={1040} height={1500} priority sizes="(max-width:900px) 80vw, 45vw" />
          <div className="hero-copy">
            <div className="wrap">
              <h1 aria-label="Get past week three"><span><span>Get past</span></span><span><span>week</span></span><span><span>three</span></span></h1>
              <div className="wait mt-6 hidden max-w-[520px] min-[901px]:block"><HeroText offer={offer} ends={ends} /></div>
            </div>
          </div>
        </div>
        <div className="wait bg-rubber py-10 min-[901px]:hidden"><div className="wrap"><HeroText offer={offer} ends={ends} /></div></div>
        <Weeks />
        <Order />
        <PlanRack offer={offer} compareHref="/coaching-packages#compare" />
        <Lineup title="A cardiologist, a gynaecologist, a psychologist and a physio back your coach" />
        <Faq />
        <Finder offer={offer} />
      </main>
      <Footer />
      <StickyCta offer={offer} />
    </>
  )
}

function HeroText({ offer, ends }: { offer: ReturnType<typeof getOffer>; ends: string | null }) {
  return (
    <>
      <p className="text-xl font-semibold leading-snug">Online coaching from Navjot Singh and his team. Mindset first, then food and training made for your routine.</p>
      <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3">
        <a href="#start" className="btn btn-red">Find my plan</a>
        <Link href="#plans" className="link py-3">From {inr(off(PLANS[0].min, offer))} a month{offer.active ? `, with ${offer.percent}% off` : ''}</Link>
      </div>
      {ends && <p className="mt-3 text-base text-steel">Offer ends {ends}.</p>}
    </>
  )
}
