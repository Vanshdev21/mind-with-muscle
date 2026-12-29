import type { Metadata, Viewport } from 'next'
import { Barlow, Bebas_Neue } from 'next/font/google'
import './globals.css'
import { PageView } from '@/components/PageView'

const bebas = Bebas_Neue({ weight: '400', subsets: ['latin'], variable: '--font-bebas' })
const barlow = Barlow({ weight: ['500', '600', '700'], subsets: ['latin'], variable: '--font-barlow' })

export const metadata: Metadata = {
  metadataBase: new URL('https://mindwithmuscle.com'),
  title: { default: 'Mind With Muscle: online fitness and mindset coaching', template: '%s | Mind With Muscle' },
  description: 'One-to-one online coaching from Navjot Singh and team. Mindset first, then food and training made for your routine, with check-ins up to once a week.',
  openGraph: { siteName: 'Mind With Muscle', type: 'website', locale: 'en_IN' },
}
export const viewport: Viewport = { themeColor: '#0d0d0e' }

// Runs before first paint, so Skip works even before React has loaded. Play the loader once per visit, on the homepage only, never with reduced motion.
const intro = `try{var d=document.documentElement;if(location.pathname==='/'&&!location.hash&&!sessionStorage.getItem('mwm_intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.dataset.intro='1';var end=function(){d.removeAttribute('data-intro')};window.__introCap=setTimeout(end,7000);document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-skip]')){end();sessionStorage.setItem('mwm_intro','1')}})}}catch(e){}`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${bebas.variable} ${barlow.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: intro }} /></head>
      <body>
        {children}
        <PageView />
      </body>
    </html>
  )
}
