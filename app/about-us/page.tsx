import type { Metadata } from 'next'
import Image from 'next/image'
import { Footer, Nav, StickyCta } from '@/components/Chrome'
import { Finder } from '@/components/Finder'
import { Lineup } from '@/components/Lineup'
import { getOffer } from '@/lib/db'

export const revalidate = 300
export const metadata: Metadata = { title: 'Navjot Singh and the team', description: 'Navjot Singh learned training, food and consistency with no mentor and no gym background. Meet him, his coaches and the medical team behind them.' }

const STORY: [string, string][] = [
  ['He started with no mentor and no gym background', 'Navjot worked out training, food and consistency the hard way. There were months of training hard with nothing to show for it. One question kept him going: why do some people change, while others keep trying and never get there?'],
  ['Then he saw what a mindset can do', 'He watched a change in mindset improve how a cancer patient handled treatment. It wasn’t a supplement or a program. From then on he built his coaching on one idea: the body follows the mind.'],
  ['He shared it in plain words', 'Since 2018 he has explained fitness without jargon, supplement pushing or Western diet plans that ignore how Indian families eat. Over 1 million people follow on Instagram and 1.47 million on YouTube.'],
  ['The coaching is for the person he used to be', 'Someone who goes to the gym, watches the videos and still isn’t seeing results. The team has now coached more than 150 clients over 5 years.'],
]
const CERTS = [['Certified Personal Trainer', 'NASM'], ['Nutrition Coaching', 'Precision Nutrition'], ['Strength and Conditioning', 'NSCA'], ['Sports Psychology', 'AASP'], ['Functional Training', 'FMS'], ['Online Coaching Specialist', 'OPEX']]

export default function Page() {
  const offer = getOffer()
  return (
    <>
      <Nav />
      <main>
        <section className="on-red overflow-hidden bg-plate text-white">
          <div className="wrap grid items-end gap-x-10 md:grid-cols-[1.25fr_1fr]">
            <div className="self-center py-16 md:py-24">
              <h1 className="text-[clamp(72px,10.6vw,176px)]">A common man with an uncommon mindset</h1>
              <p className="mt-7 max-w-[44ch] text-xl font-semibold leading-snug">Navjot Singh had to figure it all out the hard way. He decided to make it simple for everyone else.</p>
            </div>
            <Image src="/people/navjot.webp" alt="Navjot Singh" width={1040} height={1500} priority sizes="(max-width:768px) 80vw, 40vw" className="mx-auto h-auto w-[78%] md:w-full" />
          </div>
        </section>
        <section className="floor py-[clamp(88px,11vw,160px)]">
          <ol className="wrap grid gap-[clamp(56px,7vw,110px)]">
            {STORY.map(([h, p], i) => (
              <li key={h} className={`grid gap-5 lg:grid-cols-2 lg:gap-16 ${i % 2 ? 'lg:pl-[12%]' : 'lg:pr-[12%]'}`}>
                <h2 className="text-[clamp(42px,5vw,80px)]">{h}</h2><p className="max-w-[52ch] text-xl leading-normal text-steel lg:pt-2">{p}</p>
              </li>
            ))}
          </ol>
        </section>
        <Lineup title="Three coaches, and four specialists behind them" />
        <section className="floor py-[clamp(88px,11vw,160px)]">
          <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
            <h2 className="h-sec">Trained in the body and the mind</h2>
            <dl>{CERTS.map(([k, v]) => <div key={k} className="flex flex-wrap items-baseline justify-between gap-x-8 border-t-2 border-rubber-3 py-4"><dt className="display text-[clamp(30px,3.4vw,50px)]">{k}</dt><dd className="font-semibold text-steel">{v}</dd></div>)}</dl>
          </div>
        </section>
        <Finder offer={offer} />
      </main>
      <Footer /><StickyCta offer={offer} />
    </>
  )
}
