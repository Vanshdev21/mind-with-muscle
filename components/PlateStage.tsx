'use client'
import { useEffect, useRef } from 'react'
import type { Offer } from '@/lib/plans'

const BAR_KG = 20
const PAIR_KG = 50
const PAIRS = 4
const STEP = 0.4 // seconds between plates
const TURN = 1.25 // seconds for the camera to swing to the end of the bar
const FOV = 28

const clamp = (n: number) => Math.min(1, Math.max(0, n))
const outExpo = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t))
const inOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

export function PlateStage({ offer }: { offer: Offer }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const kg = useRef<HTMLSpanElement>(null)
  const left = offer.active ? `${offer.percent}%` : '25'
  const right = offer.active ? 'OFF' : 'KG'

  useEffect(() => {
    const root = document.documentElement
    const el = canvas.current!
    const hero = el.parentElement!
    const slot = hero.querySelector('.plate-slot')!
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let dead = false
    let cleanup = () => {}

    const reveal = () => {
      clearTimeout((window as unknown as { __introCap?: number }).__introCap)
      root.removeAttribute('data-intro')
      try { sessionStorage.setItem('mwm_intro', '1') } catch {}
    }
    // A slow connection should not sit on an empty floor.
    const patience = setTimeout(reveal, 3500)

    const start = async () => {
      const THREE = await import('three')
      const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js')
      const face = getComputedStyle(root).getPropertyValue('--font-bebas').split(',')[0].trim() || 'Impact'
      await document.fonts.load(`200px ${face}`).catch(() => {})
      if (dead) return

      const renderer = new THREE.WebGLRenderer({ canvas: el, alpha: true, antialias: true, powerPreference: 'high-performance' })
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.05
      const scene = new THREE.Scene()
      const pmrem = new THREE.PMREMGenerator(renderer)
      const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
      scene.environment = env
      scene.environmentIntensity = 0.42
      const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200)
      const key = new THREE.DirectionalLight(0xffffff, 2.6); key.position.set(12, 14, 16)
      const rim = new THREE.DirectionalLight(0xffffff, 1.6); rim.position.set(-10, 8, -14)
      const end = new THREE.DirectionalLight(0xffffff, 1.45); end.position.set(22, 9, 7)
      scene.add(key, rim, end)

      const steel = new THREE.MeshStandardMaterial({ color: 0xb9bdc1, metalness: 1, roughness: 0.3 })
      const shaftMat = new THREE.MeshStandardMaterial({ color: 0x9a9ea3, metalness: 1, roughness: 0.52 })
      const black = new THREE.MeshStandardMaterial({ color: 0x161718, roughness: 0.78 })
      const red = new THREE.MeshStandardMaterial({ color: 0x960000, roughness: 0.62, envMapIntensity: 0.6 })

      const bar = new THREE.Group()
      scene.add(bar)
      const cyl = (r: number, len: number, x: number, m: InstanceType<typeof THREE.Material>) => {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 40), m)
        c.rotation.z = Math.PI / 2; c.position.x = x; bar.add(c)
      }
      cyl(0.14, 13.2, 0, shaftMat)
      for (const s of [-1, 1]) { cyl(0.25, 3.55, s * 8.35, steel); cyl(0.4, 0.3, s * 6.6, steel) }

      // Bumper plate, turned on a lathe: steel hub, dished web, raised rim.
      const V = (a: number[][]) => a.map(([x, y]) => new THREE.Vector2(x, y))
      const bodyGeo = new THREE.LatheGeometry(V([[0.6, -0.2], [0.72, -0.15], [1.93, -0.15], [2.02, -0.28], [2.17, -0.28], [2.25, -0.19], [2.25, 0.19], [2.17, 0.28], [2.02, 0.28], [1.93, 0.15], [0.72, 0.15], [0.6, 0.2]]), 128)
      const hubGeo = new THREE.LatheGeometry(V([[0.26, -0.22], [0.5, -0.24], [0.6, -0.2], [0.6, 0.2], [0.5, 0.24], [0.26, 0.22]]), 64)
      const ringGeo = new THREE.RingGeometry(0.72, 1.93, 96)

      const lettering = (l: string, r: string) => {
        const S = 2048, c = document.createElement('canvas'); c.width = c.height = S
        const g = c.getContext('2d')!, u = S / 2 / 1.93
        g.translate(S / 2, S / 2); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'
        const arc = (text: string, radius: number, size: number, mid: number, gap: number) => {
          g.font = `${size * u}px ${face}`
          const w = [...text].map((ch) => g.measureText(ch).width / u + gap)
          let a = mid - w.reduce((x, y) => x + y, 0) / radius / 2
          ;[...text].forEach((ch, i) => {
            a += w[i] / radius / 2
            g.save(); g.rotate(a); g.fillText(ch, 0, -radius * u); g.restore()
            a += w[i] / radius / 2
          })
        }
        arc('MIND WITH MUSCLE', 1.69, 0.34, 0, 0.035)
        arc('MIND WITH MUSCLE', 1.69, 0.34, Math.PI, 0.035)
        arc(l, 1.17, 0.74, -0.98, 0.02)
        arc(r, 1.17, 0.74, 0.98, 0.02)
        const t = new THREE.CanvasTexture(c)
        t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy()
        return new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2 })
      }
      const plainMat = lettering('25', 'KG'), offerMat = lettering(left, right)

      const plates: { g: InstanceType<typeof THREE.Group>; x: number; side: number }[] = []
      for (let i = 0; i < PAIRS; i++) for (const side of [-1, 1]) {
        const last = i === PAIRS - 1
        const g = new THREE.Group()
        const body = new THREE.Mesh(bodyGeo, last ? red : black), hub = new THREE.Mesh(hubGeo, steel)
        body.rotation.z = hub.rotation.z = Math.PI / 2
        g.add(body, hub)
        for (const f of [-1, 1]) {
          const ring = new THREE.Mesh(ringGeo, last ? offerMat : plainMat)
          ring.rotation.y = (f * Math.PI) / 2; ring.position.x = f * 0.156; g.add(ring)
        }
        bar.add(g)
        plates.push({ g, x: side * (7.05 + i * 0.6), side })
      }
      const FACE = 7.05 + (PAIRS - 1) * 0.6 + 0.28

      const floorTex = await new THREE.TextureLoader().loadAsync('/tex/floor.webp').catch(() => null)
      if (dead) return renderer.dispose()
      const floorMat = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 1, envMapIntensity: 0.12, transparent: true })
      if (floorTex) {
        floorTex.colorSpace = THREE.SRGBColorSpace
        floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(34, 34); floorTex.anisotropy = renderer.capabilities.getMaxAnisotropy()
        floorMat.emissiveMap = floorTex; floorMat.emissive = new THREE.Color(0x565656)
      }
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), floorMat)
      floor.rotation.x = -Math.PI / 2; floor.position.y = -2.26
      scene.add(floor)
      scene.fog = new THREE.Fog(0x0d0d0e, 22, 46)

      // Chalk that jumps off the bar with each plate.
      const N = 260, pos = new Float32Array(N * 3), vel = new Float32Array(N * 3)
      const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
      const dc = document.createElement('canvas'); dc.width = dc.height = 64
      const dg = dc.getContext('2d')!, grad = dg.createRadialGradient(32, 32, 0, 32, 32, 32)
      grad.addColorStop(0, 'rgba(255,255,255,.9)'); grad.addColorStop(1, 'rgba(255,255,255,0)'); dg.fillStyle = grad; dg.fillRect(0, 0, 64, 64)
      const dustMat = new THREE.PointsMaterial({ map: new THREE.CanvasTexture(dc), size: 0.24, transparent: true, depthWrite: false, opacity: 0, color: 0xd8dadd })
      const dust = new THREE.Points(dustGeo, dustMat); dust.frustumCulled = false; scene.add(dust)
      const burst = (x: number) => {
        for (let i = 0; i < N; i++) {
          const s = i % 2 ? 1 : -1, a = Math.random() * 6.283, sp = 0.6 + Math.random() * 3.2
          pos.set([s * x, Math.sin(a) * (0.4 + Math.random() * 1.8), Math.cos(a) * (0.4 + Math.random() * 1.8)], i * 3)
          vel.set([s * (Math.random() * 1.6 - 0.2), Math.sin(a) * sp + 0.8, Math.cos(a) * sp], i * 3)
        }
        dustMat.opacity = 0.75
      }

      let W = 1, H = 1, frac = 0.8, ox = 0, oy = 0
      const measure = () => {
        const h = hero.getBoundingClientRect(), s = slot.getBoundingClientRect()
        W = h.width; H = h.height
        frac = s.width / H; ox = (s.left + s.width / 2 - h.left) / W - 0.5; oy = (s.top + s.height / 2 - h.top) / H - 0.5
        renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(W, H, false)
        camera.aspect = W / H; dirty = true
      }

      const tan = Math.tan((FOV * Math.PI) / 360)
      const A = new THREE.Vector3(), B = new THREE.Vector3(), T = new THREE.Vector3(), P = new THREE.Vector3()
      let dirty = true, shake = 0, px = 0, py = 0, tx = 0, ty = 0
      let playing = root.dataset.intro === '1' && !still, landed = 0, begun = 0, prev = 0, spin = 0

      const frame = (now: number) => {
        raf = visible ? requestAnimationFrame(frame) : 0
        const dt = Math.min(0.05, (now - prev) / 1000 || 0.016); prev = now
        if (playing && root.dataset.intro !== '1') playing = false // skipped or timed out
        if (playing && !begun) begun = now
        const t = playing ? (now - begun) / 1000 : 1e3
        const portrait = W / H < 0.8

        plates.forEach(({ g, x, side }, i) => {
          const n = i >> 1, k = clamp((t - 0.15 - n * STEP) / 0.3)
          g.position.x = x + side * (1 - k * k * (2 - k)) * 13
          g.visible = k > 0
          if (k >= 1 && landed === n && side === 1) {
            landed++
            if (playing) { shake = 1; burst(Math.abs(x)); if (kg.current) kg.current.textContent = String(BAR_KG + landed * PAIR_KG) }
          }
        })
        const swing = inOut(clamp((t - 0.15 - PAIRS * STEP - 0.1) / TURN))
        if (playing && swing > 0.72) { playing = false; begun = now - t * 1000; reveal(); finishing = true }
        const e = finishing ? inOut(clamp(((now - begun) / 1000 - 0.15 - PAIRS * STEP - 0.1) / TURN)) : swing
        if (finishing && e >= 1) finishing = false

        shake *= Math.exp(-dt * 11)
        bar.position.y = -Math.abs(Math.sin(now * 0.045)) * 0.12 * shake

        // Front view first, then round to the sleeve so the red plate faces you.
        if (portrait) { A.set(19, 2.6, 15); T.set(7.6, 0.1, 0) } else { A.set(5.5, 1.7, 27); T.set(0.4, -0.1, 0) }
        const d = 4.5 / (2 * tan * frac)
        px += (tx - px) * Math.min(1, dt * 5); py += (ty - py) * Math.min(1, dt * 5)
        B.set(FACE + d, py * 0.9, px * 1.3)
        const a0 = Math.atan2(A.z - T.z, A.x - T.x), a = a0 * (1 - e)
        const rad = Math.hypot(A.x - T.x, A.z - T.z) * (1 - e) + d * e
        P.set(T.x + (FACE - T.x) * e, T.y * (1 - e), 0)
        camera.position.set(P.x + Math.cos(a) * rad, A.y * (1 - e) + B.y * e, Math.sin(a) * rad + B.z * e)
        camera.position.y += (Math.random() - 0.5) * shake * 0.16
        camera.lookAt(P)
        camera.setViewOffset(W, H, -ox * W * e, -oy * H * e, W, H)

        const want = still ? 0 : scrollY * 0.0016
        spin += (want - spin) * Math.min(1, dt * 8)
        bar.rotation.x = -spin
        floorMat.opacity = 1 - outExpo(clamp((e - 0.25) / 0.5)); floor.visible = floorMat.opacity > 0.01

        if (dustMat.opacity > 0.01) {
          for (let i = 0; i < N * 3; i++) { pos[i] += vel[i] * dt; vel[i] *= 1 - 2.6 * dt }
          dustGeo.attributes.position.needsUpdate = true
          dustMat.opacity *= Math.exp(-dt * 2.4); dirty = true
        } else dust.visible = false
        if (landed && dustMat.opacity > 0.01) dust.visible = true

        const moving = playing || finishing || dirty || Math.abs(want - spin) > 1e-4 || Math.abs(tx - px) + Math.abs(ty - py) > 1e-3
        if (moving) { renderer.render(scene, camera); dirty = false }
      }
      let raf = 0, visible = true, finishing = false
      measure()
      const ro = new ResizeObserver(measure); ro.observe(hero)
      const io = new IntersectionObserver(([x]) => { visible = x.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame) }); io.observe(hero)
      const move = (ev: PointerEvent) => { if (ev.pointerType === 'mouse') { tx = (ev.clientX / innerWidth - 0.5) * -2; ty = (ev.clientY / innerHeight - 0.5) * 2 } }
      if (!still) addEventListener('pointermove', move, { passive: true })
      const lost = (ev: Event) => { ev.preventDefault(); root.removeAttribute('data-stage') }
      el.addEventListener('webglcontextlost', lost)
      clearTimeout(patience)
      root.dataset.stage = 'on'
      raf = requestAnimationFrame(frame)

      cleanup = () => {
        cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener('pointermove', move)
        el.removeEventListener('webglcontextlost', lost); root.removeAttribute('data-stage')
        scene.traverse((o) => { const m = o as InstanceType<typeof THREE.Mesh>; m.geometry?.dispose?.() })
        for (const m of [steel, shaftMat, black, red, floorMat, dustMat, plainMat, offerMat]) { (m as { map?: { dispose(): void } }).map?.dispose(); m.dispose() }
        floorTex?.dispose(); env.dispose(); pmrem.dispose(); renderer.dispose()
      }
    }
    start().catch(() => { clearTimeout(patience); reveal() })
    return () => { dead = true; clearTimeout(patience); cleanup() }
  }, [left, right])

  return (
    <>
      <canvas ref={canvas} className="stage-canvas" aria-hidden />
      <div className="loader absolute inset-0 z-50">
        <p className="display absolute bottom-[4svh] left-[clamp(20px,4vw,56px)] text-[clamp(110px,22vw,320px)] tabular-nums" role="status" aria-label="Loading">
          <span ref={kg}>{BAR_KG}</span><span className="ml-[.12em] text-[.4em] text-plate">KG</span>
        </p>
        <button type="button" data-skip className="absolute bottom-[5svh] right-[clamp(20px,4vw,56px)] min-h-12 px-2 link">Skip</button>
      </div>
    </>
  )
}
