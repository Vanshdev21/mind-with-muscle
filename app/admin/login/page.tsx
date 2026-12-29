import { redirect } from 'next/navigation'
import { Logo } from '@/components/Logo'
import { adminEnabled, isAdmin } from '@/lib/auth'
import { LoginForm } from '../forms'

export default async function Page() {
  if (await isAdmin()) redirect('/admin')
  return (
    <main className="grid min-h-svh place-items-center p-6">
      <div className="w-full max-w-[400px]">
        <Logo className="block w-[110px] [--logo-with:#5d6166]" />
        <h1 className="mt-10 text-6xl">Admin</h1>
        {adminEnabled() ? <LoginForm /> : <p className="mt-4 font-semibold">Login is off. Set ADMIN_PASSWORD in .env.local and restart the site.</p>}
      </div>
    </main>
  )
}
