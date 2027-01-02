'use client'

import { useEffect, useRef, useState } from 'react'
import { useLang } from '@/lib/i18n'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useLenis } from '@/components/smooth-scroll'
import { SiteCrash } from '@/components/easter/site-crash'
import { LightsOut } from '@/components/easter/lights-out'

// ─── Constants ─────────────────────────────────────────────────────────────────
const SECRET_WORDS = ['contratar', 'hire']
const BUFFER_SIZE  = Math.max(...SECRET_WORDS.map(w => w.length))
const POPUP_MS     = 8000
const CONFETTI_COLORS = ['#ff46dc', '#28dceb', '#aa6eff', '#ffffff']

const LOGO_ASCII = String.raw`
   ____             _       _
  |  _ \  __ _ _ __(_) ___ | |__   __ _
  | | | |/ _' | '__| |/ _ \| '_ \ / _' |
  | |_| | (_| | |  | | (_) | | | | (_| |
  |____/ \__,_|_|  |_|\___/|_| |_|\__, |
                                  |___/ `

// ─── Console greeting (para quien abra DevTools) ───────────────────────────────
function printConsoleGreeting() {
  const w = window as Window & { __dariohgGreeted?: boolean }
  if (w.__dariohgGreeted) return // StrictMode monta los efectos dos veces en dev
  w.__dariohgGreeted = true

  const neon  = 'color:#ff46dc;font-weight:bold;font-family:monospace;'
  const cyan  = 'color:#28dceb;font-family:monospace;'
  const muted = 'color:#9a94b0;font-family:monospace;'
  console.log(`%c${LOGO_ASCII}`, neon)
  console.log('%c¿Revisando el código? Eso me gusta. 👀', cyan + 'font-size:14px;')
  console.log(
    '%cSoy Rubén Darío Hernández, desarrollador frontend.\n' +
    'Si buscas a alguien que cuide estos detalles, hablemos:\n\n' +
    '  ✉  rubendarioh99@gmail.com\n' +
    '  ⌥  github.com/Dariohg\n',
    muted,
  )
  console.log('%cPista: la terminal de "Habilidades" acepta comandos. Prueba snake… o algo más peligroso con sudo.', cyan)
}

// ─── Confetti ──────────────────────────────────────────────────────────────────
function launchConfetti() {
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: '99997' })
  document.body.appendChild(canvas)
  const ctx = canvas.getContext('2d')
  if (!ctx) { canvas.remove(); return }

  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const W = window.innerWidth, H = window.innerHeight
  canvas.width = W * dpr; canvas.height = H * dpr
  ctx.scale(dpr, dpr)

  // Dos cañones desde las esquinas inferiores
  const pieces = Array.from({ length: 140 }, (_, i) => {
    const fromLeft = i % 2 === 0
    const angle = (fromLeft ? -60 : -120) * (Math.PI / 180) + (Math.random() - 0.5) * 0.7
    const speed = 9 + Math.random() * 8
    return {
      x: fromLeft ? 0 : W, y: H,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed * 1.4,
      size: 5 + Math.random() * 6, rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    }
  })

  const start = performance.now()
  const frame = (now: number) => {
    const t = now - start
    ctx.clearRect(0, 0, W, H)
    ctx.globalAlpha = Math.max(0, 1 - Math.max(0, t - 1800) / 700)
    for (const p of pieces) {
      p.vy += 0.32; p.vx *= 0.99; p.vy *= 0.99
      p.x += p.vx; p.y += p.vy; p.rot += p.vr
      ctx.save()
      ctx.translate(p.x, p.y); ctx.rotate(p.rot)
      ctx.fillStyle = p.color
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2)
      ctx.restore()
    }
    if (t < 2500) requestAnimationFrame(frame)
    else canvas.remove()
  }
  requestAnimationFrame(frame)
}

// ─── Component ─────────────────────────────────────────────────────────────────
export function EasterEggs() {
  const router    = useRouter()
  const en        = useLang() === 'en'
  const { lenis } = useLenis()
  const [showPopup, setShowPopup] = useState(false)
  const bufferRef = useRef('')
  const timerRef  = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => { printConsoleGreeting() }, [])

  // Detecta palabras secretas tecleadas en cualquier parte (fuera de campos de texto)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (target.closest('input, textarea, select, [contenteditable="true"]')) return
      if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return

      bufferRef.current = (bufferRef.current + e.key.toLowerCase()).slice(-BUFFER_SIZE)
      if (!SECRET_WORDS.some(w => bufferRef.current.endsWith(w))) return

      bufferRef.current = ''
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) launchConfetti()
      setShowPopup(true)
      clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setShowPopup(false), POPUP_MS)
    }
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); clearTimeout(timerRef.current) }
  }, [])

  const goToContact = () => {
    setShowPopup(false)
    const el = document.getElementById('contacto')
    if (!el) { router.push(en ? '/en#contacto' : '/#contacto'); return }
    if (lenis) lenis.scrollTo(el, { offset: -80 })
    else el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      <SiteCrash />
      <LightsOut />
      <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[99996] flex justify-center px-4">
        <AnimatePresence>
          {showPopup && (
            <motion.div
              role="status"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto w-full max-w-[380px]"
            >
              <div className="sketch-border-heavy hextech-glow bg-card p-5 font-mono text-xs shadow-2xl">
                <p className="text-[oklch(0.70_0.20_145)] tracking-wider">{'>'} {en ? 'ACCESS GRANTED' : 'ACCESO CONCEDIDO'}</p>
                <p className="mt-2 text-base font-[family-name:var(--font-caveat)] neon-magenta">
                  {en ? 'Excellent decision!' : '¡Excelente decisión!'}
                </p>
                <p className="mt-1 text-muted-foreground">
                  {en ? "Looks like you're looking for talent. Let's talk about your project." : 'Parece que buscas talento. Hablemos de tu proyecto.'}
                </p>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={goToContact}
                    className="bg-primary px-3 py-1.5 font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
                  >
                    {en ? 'Go to contact →' : 'Ir a contacto →'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPopup(false)}
                    className="px-3 py-1.5 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {en ? 'Close' : 'Cerrar'}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}
