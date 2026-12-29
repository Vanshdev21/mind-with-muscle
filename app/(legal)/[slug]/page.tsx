import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Footer, Nav } from '@/components/Chrome'
import legal from '@/content/legal.json'

const docs = legal as unknown as Record<string, { title: string; blocks: [string, string][] }>
type P = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export const generateStaticParams = () => Object.keys(docs).map((slug) => ({ slug }))
export async function generateMetadata({ params }: P): Promise<Metadata> { return { title: docs[(await params).slug]?.title } }

export default async function Page({ params }: P) {
  const doc = docs[(await params).slug]
  if (!doc) notFound()
  return (
    <>
      <Nav />
      <main className="on-light bg-chalk py-20 text-rubber">
        <article className="wrap [&>*]:max-w-[68ch]">
          <h1 className="mb-10 text-[clamp(56px,8vw,120px)]">{doc.title}</h1>
          {doc.blocks.map(([t, x], i) => t === 'h2' ? <h2 key={i} className="mt-12 mb-3 text-4xl">{x}</h2> : t === 'h3' || t === 'h4' ? <h3 key={i} className="mt-6 mb-1 font-sans text-xl font-bold leading-snug">{x}</h3> : t === 'li' ? <p key={i} className="ml-1 border-l-3 border-steel py-0.5 pl-4">{x}</p> : <p key={i} className="my-3 whitespace-pre-line">{x}</p>)}
        </article>
      </main>
      <Footer />
    </>
  )
}
