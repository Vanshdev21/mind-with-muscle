import 'server-only'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import type { Offer } from './plans'
import { seedSample } from './sample'

const DEFAULT_OFFER: Offer = { active: true, percent: 25, endsOn: null }

function open() {
  const dir = process.env.DATA_DIR ?? join(process.cwd(), 'data')
  mkdirSync(dir, { recursive: true })
  const db = new DatabaseSync(join(dir, 'mwm.db'))
  db.exec(`PRAGMA busy_timeout=8000; PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY, ts INTEGER NOT NULL, sid TEXT NOT NULL, name TEXT NOT NULL, path TEXT, source TEXT, device TEXT, detail TEXT, sample INTEGER NOT NULL DEFAULT 0);
    CREATE INDEX IF NOT EXISTS events_ts ON events(sample, ts);
    CREATE TABLE IF NOT EXISTS leads(id INTEGER PRIMARY KEY, ts INTEGER NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL, besttime TEXT, plan TEXT NOT NULL, answers TEXT, source TEXT, status TEXT NOT NULL DEFAULT 'new', sample INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT NOT NULL);`)
  seedSample(db)
  return db
}

const g = globalThis as unknown as { __mwm?: DatabaseSync }
export const db = () => (g.__mwm ??= open())

export function getOffer(): Offer {
  const row = db().prepare('SELECT value FROM settings WHERE key=?').get('offer') as { value: string } | undefined
  const offer: Offer = row ? JSON.parse(row.value) : DEFAULT_OFFER
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
  return offer.endsOn && offer.endsOn < today ? { ...offer, active: false } : offer
}
export function saveOffer(o: Offer) {
  db().prepare('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run('offer', JSON.stringify(o))
}
