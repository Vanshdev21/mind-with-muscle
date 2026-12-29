import Link from 'next/link'
import { Nav } from '@/components/Chrome'
export default function NotFound() {
  return <><Nav /><main className="floor grid min-h-[80svh] items-center"><div className="wrap"><h1 className="text-[clamp(80px,15vw,240px)]">Nothing on this bar</h1><p className="mt-6 text-xl">The page you’re after has moved or never existed.</p><Link className="btn btn-red mt-8" href="/">Go to the homepage</Link></div></main></>
}
