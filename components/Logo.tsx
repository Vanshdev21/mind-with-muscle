import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const svg = readFileSync(join(process.cwd(), 'content/logo.svg'), 'utf8')
export function Logo({ className = '' }: { className?: string }) {
  return <span className={className} role="img" aria-label="Mind With Muscle" dangerouslySetInnerHTML={{ __html: svg }} />
}
