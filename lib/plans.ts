export type PlanId = 'starter' | 'standard' | 'advanced' | 'premium'

export type Plan = {
  id: PlanId
  name: string
  min: number
  max: number
  checkins: string
  /** Days of a 90-day block on which a check-in falls. */
  every: number
  count: number
  group: string
  summary: string
  points: string[]
}

export const PLANS: Plan[] = [
  {
    id: 'starter', name: 'Starter', min: 2000, max: 3000, checkins: 'Once a month', every: 30, count: 3,
    group: 'Your coaching team',
    summary: 'A diet and workout plan made for you, with a check-in every month.',
    points: ['Coaching team assigned by Navjot and Amritpal', 'Phone and WhatsApp support', 'Not recommended if you have a medical condition'],
  },
  {
    id: 'standard', name: 'Standard', min: 5000, max: 6000, checkins: 'Every 15 days', every: 15, count: 6,
    group: 'Senior coaching team',
    summary: 'The same plan, with a senior team in your WhatsApp group and a check-in every 15 days.',
    points: ['Dedicated WhatsApp group with your senior coaches', 'Suitable if you have a medical condition', 'Doctor or physio consultation available at extra cost'],
  },
  {
    id: 'advanced', name: 'Advanced', min: 6000, max: 7000, checkins: 'Every week', every: 7, count: 12,
    group: 'Senior coaching team',
    summary: 'A check-in every week, and one doctor or sports-physio consultation included.',
    points: ['One doctor or sports-physio consultation included', 'Freeze your membership once, for up to 2 weeks*', 'Up to 10% off when you renew'],
  },
  {
    id: 'premium', name: 'Premium', min: 7000, max: 8000, checkins: 'Every week', every: 7, count: 12,
    group: 'Navjot, Amritpal and mentors',
    summary: 'Navjot and Amritpal are in your WhatsApp group, and you can message them directly.',
    points: ['Direct access to Navjot and Amritpal', 'Up to 3 doctor or physio consultations included', 'Up to 30% off when you renew'],
  },
]

export const planById = (id?: string | null) => PLANS.find((p) => p.id === id)

export type Offer = { active: boolean; percent: number; endsOn: string | null }

export const off = (n: number, o: Offer) => (o.active ? Math.round((n * (100 - o.percent)) / 100) : n)
export const inr = (n: number) => '₹' + n.toLocaleString('en-IN')
export const range = (p: Plan, o?: Offer) =>
  o ? `${inr(off(p.min, o))}–${off(p.max, o).toLocaleString('en-IN')}` : `${inr(p.min)}–${p.max.toLocaleString('en-IN')}`
export const offerEnds = (o: Offer) =>
  o.endsOn ? new Date(o.endsOn + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long' }) : null

type Cell = boolean | string
export const COMPARE: { group: string; rows: [string, Cell, Cell, Cell, Cell][] }[] = [
  { group: 'Your plan', rows: [
    ['Personalised diet plan (veg or non-veg)', true, true, true, true],
    ['Workout plan for home or gym, with videos', true, true, true, true],
    ['Supplement guidance, if required', true, true, true, true],
    ['Exercise posture corrections', true, true, true, true],
    ['Sleep and stress management', true, true, true, true],
    ['First plan designed by Navjot, Amritpal and the team', true, true, true, true],
  ] },
  { group: 'Support', rows: [
    ['Progress check-ins', 'Monthly', 'Every 15 days', 'Weekly', 'Weekly'],
    ['Phone consultation and WhatsApp support', true, true, true, true],
    ['Daily communication through the programme', true, true, true, true],
    ['Your WhatsApp group', 'Coaching team', 'Senior team', 'Senior team', 'Navjot, Amritpal, mentors'],
    ['Direct access to Navjot and Amritpal', false, false, false, true],
    ['Recommended with a medical condition', false, true, true, true],
    ['Doctor or sports-physio consultation', false, 'Extra cost', '1 included', 'Up to 3 included'],
  ] },
  { group: 'Benefits', rows: [
    ['Renewal benefit', false, 'Up to 5%', 'Up to 10%', 'Up to 30%'],
    ['Referral benefit', 'Up to 5%', 'Up to 5%', 'Up to 10%', 'Up to 10%'],
    ['Membership freeze, on 3 months or more*', false, false, 'Once, 2 weeks', 'Multiple, 4 weeks'],
    ['Split payment*', '3 months or more', '2 months or more', '2 months or more', '2 months or more'],
    ['Trial pack', true, true, true, true],
    ['90-day money-back guarantee*', true, true, true, true],
  ] },
]
