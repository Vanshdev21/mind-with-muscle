'use client'
import { useEffect, useState } from 'react'

/** Phone action bar. It steps aside while the plan finder itself is on screen. */
export function StickyBar({ children }: { children: React.ReactNode }) {
  const [hide, setHide] = useState(false)
  useEffect(() => {
    const el = document.getElementById('start')
    if (!el) return
    const io = new IntersectionObserver(([e]) => setHide(e.isIntersecting), { rootMargin: '0px 0px -25% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return <div inert={hide} className={`wait fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 bg-rubber-2 px-5 py-2.5 pb-[max(10px,env(safe-area-inset-bottom))] sm:hidden ${hide ? 'translate-y-full' : ''}`}>{children}</div>
}
