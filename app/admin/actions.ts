'use server'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { isAdmin, login, logout } from '@/lib/auth'
import { db, saveOffer } from '@/lib/db'
import { ipOf, limited } from '@/lib/limit'
import { STATUSES } from '@/lib/stats'

async function guard() { if (!(await isAdmin())) redirect('/admin/login') }

export async function signIn(_: string | null, form: FormData): Promise<string | null> {
  if (limited('a' + ipOf(await headers()), 8, 10 * 60_000)) return 'Too many tries. Wait ten minutes.'
  if (!(await login(String(form.get('password') ?? '')))) return 'That password isn’t right.'
  redirect('/admin')
}
export async function signOut() { await logout(); redirect('/admin/login') }

export async function setStatus(id: number, status: string) {
  await guard()
  if (!(STATUSES as readonly string[]).includes(status)) return
  db().prepare('UPDATE leads SET status=? WHERE id=?').run(status, Number(id))
  revalidatePath('/admin')
}
export async function updateOffer(_: string | null, form: FormData): Promise<string | null> {
  await guard()
  const percent = Math.round(Number(form.get('percent'))), endsOn = String(form.get('endsOn') ?? '')
  if (!(percent >= 1 && percent <= 90)) return 'Enter a discount from 1 to 90.'
  if (endsOn && !/^\d{4}-\d{2}-\d{2}$/.test(endsOn)) return 'Enter a valid end date, or leave it empty.'
  saveOffer({ active: form.get('active') === 'on', percent, endsOn: endsOn || null })
  revalidatePath('/', 'layout')
  return 'Saved. The website shows this now.'
}
