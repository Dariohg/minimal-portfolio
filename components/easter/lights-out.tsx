'use client'

import { useEffect, useRef, useState } from 'react'
import { useLang } from '@/lib/i18n'
import { createPortal } from 'react-dom'
import { Lightbulb } from 'lucide-react'

const RADIUS = 140

// Posición al azar en cualquier parte de la página (no solo en la pantalla actual)
function randomSpot(avoid?: { x: number; y: number }) {
  const w = document.documentElement.clientWidth
  const h = document.documentElement.scrollHeight
  for (let i = 0; i < 30; i++) {
    const p = { x: 90 + Math.random() * (w - 180), y: 140 + Math.random() * (h - 280) }
    // Lejos de donde está la persona ahora y lejos del otro elemento escondido
    const farFromView = Math.abs(p.y - (window.scrollY + window.innerHeight / 2)) > window.innerHeight * 0.6
    const farFromOther = !avoid || Math.hypot(p.x - avoid.x, p.y - avoid.y) > 400
    if (farFromView && farFromOther) return p
  }
  return { x: w * 0.2, y: h * 0.7 }
}

/**
 * "Se fue la luz": se activa al cambiar el tema muchas veces seguidas (evento
 * easter:lights-out). El cursor es una linterna; hay que encontrar el interruptor.
 */
export function LightsOut() {
  const [active, setActive] = useState(false)
  const [restoring, setRestoring] = useState(false)
  const [spots, setSpots] = useState<{ sw: { x: number; y: number }; msg: { x: number; y: number } } | null>(null)
  const darkRef = useRef<HTMLDivElement>(null)
  const en = useLang() === 'en'

  useEffect(() => {
    const on = () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const sw = randomSpot()
      setSpots({ sw, msg: randomSpot(sw) })
      setActive(true)
    }
    window.addEventListener('easter:lights-out', on)
    return () => window.removeEventListener('easter:lights-out', on)
  }, [])

  // La linterna sigue al puntero (mouse o dedo)
  useEffect(() => {
    if (!active) return
    const move = (e: PointerEvent) => {
      darkRef.current?.style.setProperty('--lx', `${e.clientX}px`)
      darkRef.current?.style.setProperty('--ly', `${e.clientY}px`)
    }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') turnOn() }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerdown', move)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', move)
      window.removeEventListener('keydown', key)
    }
  })

  const turnOn = () => {
    if (restoring) return
    setRestoring(true)
    window.setTimeout(() => {
      setActive(false)
      setRestoring(false)
    }, 450)
  }

  if (!active || !spots) return null
  return createPortal(
    <>
      {/* Atrapa los clics para no navegar a oscuras, pero deja hacer scroll (rueda, barra o dedo) */}
      <div className="fixed inset-0 z-[99991] select-none" aria-hidden />

      {/* Lo escondido vive en la página, no en la pantalla: hay que buscarlo haciendo scroll */}
      <div className="pointer-events-none absolute left-0 top-0 z-[99993] w-full" style={{ height: document.documentElement.scrollHeight }}>
        <button
          type="button"
          onClick={turnOn}
          className="pointer-events-auto absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 rounded-lg border-2 border-dashed border-[oklch(0.82_0.16_195)] px-4 py-3 font-mono text-xs text-[oklch(0.82_0.16_195)]"
          style={{ left: spots.sw.x, top: spots.sw.y }}
        >
          <Lightbulb className="h-6 w-6" />
          {en ? 'light switch' : 'interruptor'}
        </button>
        <p
          className="absolute w-64 -translate-x-1/2 -translate-y-1/2 rotate-[-4deg] text-center text-2xl font-bold leading-tight font-[family-name:var(--font-caveat)] text-[oklch(0.78_0.2_330)]"
          style={{ left: spots.msg.x, top: spots.msg.y, textShadow: '0 0 12px oklch(0.72 0.28 320 / 0.7)' }}
        >
          {en ? 'If you search this well in the dark, imagine what we could build with the lights on.' : 'Si buscas así de bien en la oscuridad, imagina lo que hacemos con la luz prendida.'}
          <span className="mt-1 block font-mono text-xs font-normal text-[oklch(0.82_0.16_195)]">rubendarioh99@gmail.com</span>
        </p>
      </div>

      {/* La oscuridad, con un agujero donde está la linterna */}
      <div
        ref={darkRef}
        className={`pointer-events-none fixed inset-0 z-[99994] transition-opacity duration-500 ${restoring ? 'opacity-0' : 'animate-[lights-out_0.9s_steps(1,end)_1]'}`}
        style={{
          background: 'oklch(0.06 0.015 280 / 0.97)',
          maskImage: `radial-gradient(circle ${RADIUS}px at var(--lx, 50%) var(--ly, 50%), transparent 0, transparent 55%, #000 100%)`,
          WebkitMaskImage: `radial-gradient(circle ${RADIUS}px at var(--lx, 50%) var(--ly, 50%), transparent 0, transparent 55%, #000 100%)`,
        }}
      />

      <p className="pointer-events-none fixed inset-x-0 top-6 z-[99995] px-4 text-center font-mono text-xs text-white/70" aria-live="polite">
        {en ? 'The lights went out. The switch could be anywhere on the page' : 'Se fue la luz. El interruptor puede estar en cualquier parte de la página'}
        <span className="hidden sm:inline">{en ? ' · Esc to exit' : ' · Esc para salir'}</span>
      </p>
    </>,
    document.body,
  )
}
