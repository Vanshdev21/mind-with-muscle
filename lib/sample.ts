import type { DatabaseSync } from 'node:sqlite'

/** Fills the admin with made-up rows (sample=1) so the demo has something to show. Real rows are sample=0 and never mix. */
export function seedSample(db: DatabaseSync) {
  db.exec('BEGIN IMMEDIATE')
  try {
    if (db.prepare("SELECT 1 FROM settings WHERE key='sample_seeded'").get()) { db.exec('COMMIT'); return }
    let s = 20261
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647)
    const pick = <T,>(xs: [T, number][]) => { let n = r(); for (const [v, w] of xs) { if ((n -= w) < 0) return v } return xs[xs.length - 1][0] }
    const ev = db.prepare('INSERT INTO events(ts,sid,name,path,source,device,detail,sample) VALUES(?,?,?,?,?,?,?,1)')
    const ld = db.prepare('INSERT INTO leads(ts,name,phone,besttime,plan,answers,source,status,sample) VALUES(?,?,?,?,?,?,?,?,1)')
    const DAY = 864e5, now = Date.now()
    let lead = 0
    for (let d = 89; d >= 0; d--) {
      const visits = Math.round((46 + (89 - d) * 0.35) * (0.75 + r() * 0.5) * ([0, 6].includes(new Date(now - d * DAY).getDay()) ? 1.25 : 1))
      for (let i = 0; i < visits; i++) {
        let t = now - d * DAY - Math.floor(r() * DAY * 0.95)
        const sid = `s${d}-${i}`, src = pick<string>([['instagram', 0.46], ['youtube', 0.27], ['google', 0.13], ['direct', 0.1], ['facebook', 0.04]])
        const dev = r() < 0.84 ? 'mobile' : 'desktop'
        const add = (n: string, p: string, x: string | null = null) => ev.run((t += 4000 + Math.floor(r() * 9000)), sid, n, p, src, dev, x)
        add('page_view', '/')
        if (r() < 0.38) add('plan_view', '/', pick<string>([['starter', 0.24], ['standard', 0.2], ['advanced', 0.36], ['premium', 0.2]]))
        if (r() > 0.31) continue
        add('quiz_start', '/')
        let done = true
        for (const [q, keep] of [['stops', 0.96], ['checkin', 0.92], ['medical', 0.9], ['direct', 0.95], ['budget', 0.82]] as const) {
          if (r() > keep) { done = false; break }
          add('quiz_answer', '/', q)
        }
        if (!done) continue
        const plan = pick<string>([['starter', 0.27], ['standard', 0.22], ['advanced', 0.31], ['premium', 0.12], ['counselling', 0.08]])
        add('quiz_result', '/', plan)
        if (r() > 0.36) continue
        add('lead', '/', plan)
        lead++
        const age = d
        const status = age < 2 ? 'new' : pick<string>(age < 7 ? [['new', 0.3], ['contacted', 0.55], ['joined', 0.15]] : [['contacted', 0.34], ['joined', 0.33], ['lost', 0.33]])
        ld.run(t, `Sample lead ${lead}`, '+91 00000 ' + String(lead).padStart(5, '0'), pick<string>([['Morning', 0.3], ['Afternoon', 0.25], ['Evening', 0.45]]), plan, '{}', src, status)
      }
    }
    db.prepare("INSERT INTO settings(key,value) VALUES('sample_seeded','1')").run()
    db.exec('COMMIT')
  } catch (e) { db.exec('ROLLBACK'); throw e }
}
