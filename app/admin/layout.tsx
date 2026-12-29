import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } }
export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className="on-light min-h-svh bg-chalk text-rubber">{children}</div>
}
