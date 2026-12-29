import { off, planById, type Offer, type PlanId } from './plans'

export type Answers = { stops?: string; checkin?: string; medical?: string; direct?: string; budget?: string }
export type Question = { id: keyof Answers; title: string; note?: string; options: { v: string; label: string }[] }

export const QUESTIONS: Question[] = [
  { id: 'stops', title: 'What usually stops you?', options: [
    { v: 'momentum', label: 'I start strong, then lose momentum after a few weeks' },
    { v: 'discipline', label: 'I know what to do. I can’t make myself do it' },
    { v: 'life', label: 'Every program felt built for someone else’s life' },
    { v: 'plateau', label: 'Main gym jaata hoon regularly, but nothing is changing' },
    { v: 'confused', label: 'I’ve watched 100 videos and they all disagree' },
  ] },
  { id: 'checkin', title: 'How often should a coach check on you?', options: [
    { v: '7', label: 'Every week' }, { v: '15', label: 'Every 15 days' }, { v: '30', label: 'Once a month is enough' }, { v: 'unsure', label: 'I’m not sure' },
  ] },
  { id: 'medical', title: 'Do you have a medical condition we should plan around?', note: 'Your coach sees this answer. It is never part of our site statistics.', options: [
    { v: 'yes', label: 'Yes' }, { v: 'no', label: 'No' }, { v: 'call', label: 'I’d rather say on the call' },
  ] },
  { id: 'direct', title: 'Do you want to message Navjot and Amritpal directly?', options: [
    { v: 'yes', label: 'Yes, I want them in my group' }, { v: 'no', label: 'Their coaching team is fine' },
  ] },
  { id: 'budget', title: 'What can you spend a month?', options: [
    { v: '3000', label: 'Up to ₹3,000' }, { v: '4500', label: 'Up to ₹4,500' }, { v: '6000', label: 'Up to ₹6,000' }, { v: 'any', label: 'Show me the best fit' },
  ] },
]

export type Match = { plan: PlanId | 'counselling'; why: string }

export function matchPlan(a: Answers, offer: Offer): Match {
  const medical = a.medical === 'yes' || a.medical === 'call'
  let want: PlanId
  let why: string
  if (a.direct === 'yes') { want = 'premium'; why = 'It is the only plan with Navjot and Amritpal in your WhatsApp group.' }
  else if (a.checkin === '7') { want = 'advanced'; why = 'It is the lowest-priced plan with a check-in every week.' }
  else if (a.checkin === '15') { want = 'standard'; why = 'You asked for a check-in every 15 days, and that is what it includes.' }
  else if (a.checkin === '30') { want = medical ? 'standard' : 'starter'; why = medical ? 'Starter isn’t recommended with a medical condition, so this is the first plan that suits you.' : 'You asked for one check-in a month, and it costs the least.' }
  else if (a.stops === 'momentum' || a.stops === 'discipline') { want = 'advanced'; why = 'You told us staying with it is the hard part. This plan checks in every week.' }
  else { want = 'standard'; why = 'It gives you a senior team and a check-in every 15 days to adjust the plan.' }

  const budget = a.budget && a.budget !== 'any' ? Number(a.budget) : Infinity
  const order: PlanId[] = ['starter', 'standard', 'advanced', 'premium']
  const fits = (id: PlanId) => off(planById(id)!.min, offer) <= budget && !(medical && id === 'starter')
  if (fits(want)) return { plan: want, why }
  const lower = order.slice(0, order.indexOf(want)).reverse().find(fits)
  if (lower) return { plan: lower, why: `${planById(want)!.name} matches your answers but starts above your budget. This is the closest plan inside it.` }
  return { plan: 'counselling', why: 'No plan that suits you fits that budget, so start with one session. You’ll leave with a clear action plan.' }
}
