import { SITE } from '@/lib/people'

const QA: [string, string][] = [
  ['Can I train at home?', 'Yes. Your workout plan is written for home or gym, whichever you use, and comes with workout videos.'],
  ['I’m vegetarian. Does that work?', 'Yes. Diet plans are personalised for veg and non-veg, around food your family already eats.'],
  ['Can I join with diabetes, blood pressure or an old injury?', 'Yes, on Standard, Advanced or Premium. Starter isn’t recommended. Get clearance from your doctor before you begin, and tell your coach about the condition.'],
  ['What happens after I apply?', `Someone from the team reads your answers and messages you on WhatsApp. Office hours are ${SITE.hours}. You don’t pay anything on this site.`],
  ['Can I get a refund?', 'There is a 90-day money-back guarantee with terms, and coaching fees are otherwise non-refundable once onboarding starts. Read the refund policy and ask us about the guarantee terms before you pay.'],
  ['Can I pay in parts?', 'Yes, on longer memberships: 3 months or more for Starter, 2 months or more for the other plans.'],
]
export function Faq() {
  return (
    <section className="floor py-[clamp(88px,11vw,160px)]">
      <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.25fr] lg:gap-20">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="h-sec">Train at home or in a gym, on veg or non-veg food</h2>
          <p className="mt-6 max-w-[40ch] text-steel">Something else on your mind? Call <a className="link whitespace-nowrap" href={`tel:${SITE.tel}`}>{SITE.phone}</a>.</p>
        </div>
        <div className="grid content-start gap-2">
          {QA.map(([q, a], i) => (
            <details key={q} name="faq" open={i === 0} className="group rounded-[4px] bg-rubber-3 open:bg-chalk open:text-rubber">
              <summary className="flex min-h-[72px] cursor-pointer list-none items-center justify-between gap-6 px-6 py-4 text-xl font-bold leading-tight [&::-webkit-details-marker]:hidden">
                {q}<span aria-hidden className="display text-4xl text-plate-lit group-open:rotate-45 group-open:text-plate transition-transform">+</span>
              </summary>
              <p className="max-w-[62ch] px-6 pb-7">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
