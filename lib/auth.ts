import 'server-only'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'

const COOKIE = 'mwm_admin'
const WEEK = 7 * 24 * 3600
const secret = () => process.env.ADMIN_PASSWORD || null
const sign = (v: string, key: string) => createHmac('sha256', key).update(v).digest('hex')
const same = (a: string, b: string) => {
  const x = Buffer.from(sign(a, 'cmp')), y = Buffer.from(sign(b, 'cmp'))
  return timingSafeEqual(x, y)
}

export const adminEnabled = () => !!secret()

export async function isAdmin() {
  const key = secret(), raw = (await cookies()).get(COOKIE)?.value
  if (!key || !raw) return false
  const [exp, sig] = raw.split('.')
  return !!sig && Number(exp) > Date.now() && same(sig, sign(exp, key))
}
export async function login(password: string) {
  const key = secret()
  if (!key || !same(password, key)) return false
  const exp = String(Date.now() + WEEK * 1000)
  ;(await cookies()).set(COOKIE, `${exp}.${sign(exp, key)}`, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' && process.env.INSECURE_COOKIE !== '1', path: '/', maxAge: WEEK })
  return true
}
export async function logout() { (await cookies()).delete(COOKIE) }
