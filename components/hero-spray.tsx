'use client'

import { useEffect, useRef } from 'react'

// ─── Easter egg: mantener presionado el mouse sobre el hero pinta spray neón ───
const COLORS     = ['255, 70, 220', '40, 220, 235', '170, 110, 255'] // magenta / cian / violeta
const RADIUS     = 24   // radio de la boquilla (px)
const DENSITY    = 40   // gotas por paso
const STEP       = 4    // px entre pasos al interpolar el trazo
const FADE_ALPHA = 0.02 // cuánto se borra por frame (~2.5 s en desaparecer)
const IDLE_MS    = 3500 // tras dejar de pintar, se limpia y se detiene el loop

export function HeroSpray() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas  = canvasRef.current
    const section = canvas?.parentElement
    if (!canvas || !section) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let dpr = 1
    const resize = () => {
      const rect = section.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width  = Math.round(rect.width  * dpr)
      canvas.height = Math.round(rect.height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    let painting = false
    let last: { x: number; y: number } | null = null
    let color = COLORS[0]
    let strokes = 0
    let raf = 0
    let lastPaint = 0

    const spray = (x: number, y: number) => {
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < DENSITY; i++) {
        // Distribución concentrada en el centro, como una lata real
        const angle = Math.random() * Math.PI * 2
        const dist  = Math.pow(Math.random(), 1.8) * RADIUS
        const size  = Math.random() * 2.2 + 0.6
        ctx.fillStyle = `rgba(${color}, ${0.35 + Math.random() * 0.5})`
        ctx.fillRect(x + Math.cos(angle) * dist, y + Math.sin(angle) * dist, size, size)
      }
      // Núcleo brillante del trazo
      const core = ctx.createRadialGradient(x, y, 0, x, y, RADIUS * 0.6)
      core.addColorStop(0, `rgba(${color}, 0.3)`)
      core.addColorStop(1, `rgba(${color}, 0)`)
      ctx.fillStyle = core
      ctx.beginPath(); ctx.arc(x, y, RADIUS * 0.6, 0, Math.PI * 2); ctx.fill()
    }

    const fade = (now: number) => {
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = `rgba(0, 0, 0, ${FADE_ALPHA})`
      ctx.fillRect(0, 0, canvas.width / dpr, canvas.height / dpr)
      if (!painting && now - lastPaint > IDLE_MS) {
        ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr)
        raf = 0
        return
      }
      raf = requestAnimationFrame(fade)
    }

    const local = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect()
      return { x: e.clientX - rect.left, y: e.clientY - rect.top }
    }

    const onDown = (e: PointerEvent) => {
      // Solo mouse/lápiz: en pantallas táctiles arrastrar es hacer scroll
      if (e.pointerType === 'touch' || e.button !== 0) return
      if ((e.target as HTMLElement).closest('a, button')) return
      e.preventDefault()
      painting = true
      color = COLORS[strokes++ % COLORS.length]
      last = local(e)
      spray(last.x, last.y)
      lastPaint = performance.now()
      if (!raf) raf = requestAnimationFrame(fade)
    }

    const onMove = (e: PointerEvent) => {
      if (!painting || !last) return
      const p = local(e)
      const dx = p.x - last.x, dy = p.y - last.y
      const steps = Math.max(1, Math.floor(Math.hypot(dx, dy) / STEP))
      for (let i = 1; i <= steps; i++) spray(last.x + (dx * i) / steps, last.y + (dy * i) / steps)
      last = p
      lastPaint = performance.now()
    }

    const onUp = () => { painting = false; last = null }

    section.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('blur', onUp)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      section.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('blur', onUp)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 z-[15] pointer-events-none h-full w-full"
      aria-hidden
    />
  )
}
