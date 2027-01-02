'use client'

import { useEffect, useRef, useState } from 'react'
import { useLang } from '@/lib/i18n'
import { SprayCan, PenLine, Eraser, Droplets, Undo2, Trash2, Download, X } from 'lucide-react'

// ─── Easter egg: estudio de grafiti sobre el hero ──────────────────────────────
// Mantener presionado el mouse pinta. Tras el primer trazo aparece una barra con
// colores, grosores, spray/marcador/borrador, goteo, deshacer, limpiar y descarga.

const COLORS = [
  { name: 'Magenta', en: 'Magenta', value: '#ff46dc' },
  { name: 'Cian', en: 'Cyan', value: '#28dceb' },
  { name: 'Violeta', en: 'Violet', value: '#aa6eff' },
  { name: 'Amarillo', en: 'Yellow', value: '#ffd23f' },
  { name: 'Blanco', en: 'White', value: '#f4f1ea' },
  { name: 'Negro', en: 'Black', value: '#15121c' },
]
const SIZES = [
  { name: 'Fino', en: 'Thin', value: 12 },
  { name: 'Medio', en: 'Medium', value: 22 },
  { name: 'Grueso', en: 'Thick', value: 38 },
]
type Tool = 'spray' | 'marker' | 'eraser'
const STEP = 3           // px entre pasos al interpolar el trazo
const MAX_UNDO = 20

function hexToRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`
}

// Fondo de la descarga: pared pintada a brochazos secos, como los fondos de Arcane,
// con los colores del retrato (índigo y turquesa de noche, crema, lila y menta de día)
const WALL = {
  dark: { base: '#0b0913', strokes: ['#15112a', '#1b1636', '#231a40', '#142a31', '#1b3f47', '#2b1f4a', '#0e0c19', '#24545c'], glow: ['rgba(40,220,235,0.10)', 'rgba(255,70,220,0.07)'] },
  light: { base: '#ebe3d4', strokes: ['#f2ebdd', '#ddd1e8', '#cfe2da', '#e4d8c4', '#cbbfdc', '#f6f1e6', '#bfd8cf'], glow: ['rgba(120,200,190,0.18)', 'rgba(190,140,220,0.14)'] },
}

function brush(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, len: number, width: number, color: string) {
  const cos = Math.cos(angle), sin = Math.sin(angle)
  const bristles = Math.max(5, Math.round(width / 3.5))
  const bend = (Math.random() - 0.5) * len * 0.12
  ctx.strokeStyle = color
  ctx.lineCap = 'round'
  for (let b = 0; b < bristles; b++) {
    const off = (b / (bristles - 1) - 0.5) * width + (Math.random() - 0.5) * 3
    // Cada cerda empieza y se seca en un punto distinto: el borde queda rasgado
    const s0 = Math.random() * len * 0.18, s1 = len * (0.7 + Math.random() * 0.3)
    const px = x - sin * off, py = y + cos * off
    ctx.globalAlpha = 0.08 + Math.random() * 0.26
    ctx.lineWidth = (width / bristles) * (1.4 + Math.random() * 1.6)
    ctx.beginPath()
    ctx.moveTo(px + cos * s0, py + sin * s0)
    const mid = (s0 + s1) / 2
    ctx.quadraticCurveTo(px + cos * mid - sin * bend, py + sin * mid + cos * bend, px + cos * s1, py + sin * s1)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
}

function paintArcaneWall(ctx: CanvasRenderingContext2D, w: number, h: number, isDark: boolean) {
  const pal = isDark ? WALL.dark : WALL.light
  const k = Math.max(w, h) / 1400
  const pick = () => pal.strokes[Math.floor(Math.random() * pal.strokes.length)]
  // Dirección dominante en diagonal, con brochazos cruzados de vez en cuando
  const angle = () => (Math.random() < 0.75 ? -0.7 : 0.9) + (Math.random() - 0.5) * 0.7
  ctx.fillStyle = pal.base
  ctx.fillRect(0, 0, w, h)
  // Manchas grandes de color debajo: la pared nunca es de un solo tono
  for (let i = 0; i < 16; i++) {
    const gx = Math.random() * w, gy = Math.random() * h, r = Math.max(w, h) * (0.15 + Math.random() * 0.3)
    const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, r)
    const c = pick()
    // Se desvanece hacia el mismo color transparente: hacia negro ensuciaría el modo claro
    g.addColorStop(0, c)
    g.addColorStop(1, `${c}00`)
    ctx.globalAlpha = 0.55
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  }
  ctx.globalAlpha = 1
  const layers = [
    { n: (w * h) / (55000 * k * k), len: [260, 620], width: [90, 220] },
    { n: (w * h) / (16000 * k * k), len: [110, 320], width: [30, 80] },
    { n: (w * h) / (11000 * k * k), len: [30, 90], width: [8, 20] },
  ]
  for (const layer of layers) {
    for (let i = 0; i < layer.n; i++) {
      const len = (layer.len[0] + Math.random() * (layer.len[1] - layer.len[0])) * k
      const width = (layer.width[0] + Math.random() * (layer.width[1] - layer.width[0])) * k
      brush(ctx, Math.random() * w * 1.2 - w * 0.1, Math.random() * h * 1.2 - h * 0.1, angle(), len, width, pick())
    }
  }
  // Luz ambiental: un halo turquesa y otro magenta, como las lámparas de Zaun
  const halos: [number, number, string][] = [[w * 0.15, h * 0.2, pal.glow[0]], [w * 0.85, h * 0.85, pal.glow[1]]]
  for (const [gx, gy, color] of halos) {
    const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, Math.max(w, h) * 0.55)
    g.addColorStop(0, color)
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  }
}

export function HeroSpray() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const en = useLang() === 'en'
  const [tool, setTool] = useState<Tool>('spray')
  const [color, setColor] = useState(COLORS[0].value)
  const [size, setSize] = useState(SIZES[1].value)
  const [drips, setDrips] = useState(true)
  const [showBar, setShowBar] = useState(false)
  const [canUndo, setCanUndo] = useState(false)
  // Lo que usa el dibujo vive en un ref para no reenganchar los listeners
  const brush = useRef({ tool, color, size, drips })
  brush.current = { tool, color, size, drips }
  const undoStack = useRef<ImageData[]>([])

  useEffect(() => {
    const canvas  = canvasRef.current
    const section = canvas?.parentElement
    if (!canvas || !section) return
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return

    let dpr = 1
    const resize = () => {
      // Conserva lo pintado al cambiar el tamaño
      const prev = canvas.width && canvas.height ? ctx.getImageData(0, 0, canvas.width, canvas.height) : null
      const rect = section.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width  = Math.round(rect.width  * dpr)
      canvas.height = Math.round(rect.height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (prev) ctx.putImageData(prev, 0, 0)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(section)

    let painting = false
    let last: { x: number; y: number } | null = null
    let still = 0          // pasos seguidos casi en el mismo punto (para el goteo)

    const sprayDot = (x: number, y: number, rgb: string, r: number) => {
      const density = Math.round(r * 1.6)
      for (let i = 0; i < density; i++) {
        // Distribución concentrada en el centro, como una lata real
        const angle = Math.random() * Math.PI * 2
        const dist  = Math.pow(Math.random(), 1.8) * r
        const dot   = Math.random() * 2 + 0.6
        ctx.fillStyle = `rgba(${rgb}, ${0.25 + Math.random() * 0.55})`
        ctx.fillRect(x + Math.cos(angle) * dist, y + Math.sin(angle) * dist, dot, dot)
      }
      const core = ctx.createRadialGradient(x, y, 0, x, y, r * 0.55)
      core.addColorStop(0, `rgba(${rgb}, 0.22)`)
      core.addColorStop(1, `rgba(${rgb}, 0)`)
      ctx.fillStyle = core
      ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, Math.PI * 2); ctx.fill()
    }

    // Gota que escurre: una línea que baja animada
    const drip = (x: number, y: number, rgb: string, width: number) => {
      const length = 30 + Math.random() * 80
      const w = Math.max(1.5, width * (0.12 + Math.random() * 0.1))
      let grown = 0
      const grow = () => {
        const stepLen = Math.min(3, length - grown)
        ctx.globalCompositeOperation = 'source-over'
        ctx.fillStyle = `rgba(${rgb}, 0.85)`
        ctx.fillRect(x - w / 2, y + grown, w, stepLen + 1)
        grown += stepLen
        if (grown < length) requestAnimationFrame(grow)
        else { ctx.beginPath(); ctx.arc(x, y + grown, w * 0.9, 0, Math.PI * 2); ctx.fill() }
      }
      requestAnimationFrame(grow)
    }

    const paintAt = (from: { x: number; y: number }, to: { x: number; y: number }) => {
      const { tool, color, size, drips } = brush.current
      const rgb = hexToRgb(color)
      if (tool === 'marker') {
        ctx.globalCompositeOperation = 'source-over'
        ctx.strokeStyle = color
        ctx.lineWidth = size * 0.45
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        ctx.shadowColor = color
        ctx.shadowBlur = 6
        ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y); ctx.stroke()
        ctx.shadowBlur = 0
      } else {
        ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over'
        const dx = to.x - from.x, dy = to.y - from.y
        const steps = Math.max(1, Math.floor(Math.hypot(dx, dy) / STEP))
        for (let i = 1; i <= steps; i++) {
          const x = from.x + (dx * i) / steps, y = from.y + (dy * i) / steps
          if (tool === 'eraser') {
            ctx.fillStyle = '#000'
            ctx.beginPath(); ctx.arc(x, y, size * 0.6, 0, Math.PI * 2); ctx.fill()
          } else {
            sprayDot(x, y, rgb, size)
          }
        }
      }
      // Quedarse quieto con el spray acumula pintura y escurre
      const moved = Math.hypot(to.x - from.x, to.y - from.y)
      still = moved < 2 ? still + 1 : 0
      if (drips && tool !== 'eraser' && still === 18) drip(to.x + (Math.random() - 0.5) * size * 0.4, to.y, rgb, size)
    }

    const local = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect()
      return { x: e.clientX - rect.left, y: e.clientY - rect.top }
    }

    let holdTimer = 0
    const onDown = (e: PointerEvent) => {
      // Solo mouse/lápiz: en pantallas táctiles arrastrar es hacer scroll
      if (e.pointerType === 'touch' || e.button !== 0) return
      if ((e.target as HTMLElement).closest('a, button, [data-spray-ui]')) return
      e.preventDefault()
      undoStack.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height))
      if (undoStack.current.length > MAX_UNDO) undoStack.current.shift()
      setCanUndo(true)
      painting = true
      still = 0
      last = local(e)
      paintAt(last, last)
      // Mantener el botón sin mover sigue rociando (y puede escurrir)
      const hold = () => { if (painting && last) { paintAt(last, last); holdTimer = requestAnimationFrame(hold) } }
      holdTimer = requestAnimationFrame(hold)
      setShowBar(true)
    }
    const onMove = (e: PointerEvent) => {
      if (!painting || !last) return
      const p = local(e)
      paintAt(last, p)
      last = p
    }
    const onUp = () => { painting = false; last = null; cancelAnimationFrame(holdTimer) }

    section.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('blur', onUp)
    return () => {
      ro.disconnect()
      cancelAnimationFrame(holdTimer)
      section.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('blur', onUp)
    }
  }, [])

  const undo = () => {
    const canvas = canvasRef.current
    const prev = undoStack.current.pop()
    if (canvas && prev) canvas.getContext('2d')?.putImageData(prev, 0, 0)
    setCanUndo(undoStack.current.length > 0)
  }

  const clear = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    undoStack.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height))
    setCanUndo(true)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
  }

  // Descarga: el grafiti sobre una pared de ladrillo (sin el retrato), recortado a lo pintado y con firma
  const download = () => {
    const canvas = canvasRef.current
    const src = canvas?.getContext('2d')
    if (!canvas || !src) return
    const isDark = document.documentElement.classList.contains('dark')

    // Recorte: la caja de lo pintado con aire alrededor, nunca menor a la mitad del lienzo
    const { data, width, height } = src.getImageData(0, 0, canvas.width, canvas.height)
    let minX = width, minY = height, maxX = -1, maxY = -1
    for (let y = 0; y < height; y += 4) {
      for (let x = 0; x < width; x += 4) {
        if (data[(y * width + x) * 4 + 3] > 20) {
          if (x < minX) minX = x
          if (x > maxX) maxX = x
          if (y < minY) minY = y
          if (y > maxY) maxY = y
        }
      }
    }
    if (maxX < 0) return
    const pad = Math.round(Math.max(maxX - minX, maxY - minY) * 0.18) + 40
    let w = Math.max(maxX - minX + pad * 2, width * 0.5)
    let h = Math.max(maxY - minY + pad * 2, height * 0.5)
    w = Math.min(w, width); h = Math.min(h, height)
    const cx = Math.min(Math.max((minX + maxX) / 2, w / 2), width - w / 2)
    const cy = Math.min(Math.max((minY + maxY) / 2, h / 2), height - h / 2)
    const sx = Math.round(cx - w / 2), sy = Math.round(cy - h / 2)

    const out = document.createElement('canvas')
    out.width = Math.round(w)
    out.height = Math.round(h)
    const ctx = out.getContext('2d')
    if (!ctx) return

    paintArcaneWall(ctx, out.width, out.height, isDark)
    const grain = ctx.getImageData(0, 0, out.width, out.height)
    for (let i = 0; i < grain.data.length; i += 4) {
      const n = (Math.random() - 0.5) * 18
      grain.data[i] += n; grain.data[i + 1] += n; grain.data[i + 2] += n
    }
    ctx.putImageData(grain, 0, 0)
    const vignette = ctx.createRadialGradient(out.width / 2, out.height / 2, Math.min(out.width, out.height) * 0.3, out.width / 2, out.height / 2, Math.max(out.width, out.height) * 0.75)
    vignette.addColorStop(0, 'rgba(0,0,0,0)')
    vignette.addColorStop(1, isDark ? 'rgba(0,0,0,0.6)' : 'rgba(70,50,80,0.22)')
    ctx.fillStyle = vignette
    ctx.fillRect(0, 0, out.width, out.height)

    ctx.drawImage(canvas, sx, sy, out.width, out.height, 0, 0, out.width, out.height)

    const caveat = getComputedStyle(document.body).getPropertyValue('--font-caveat').trim() || 'cursive'
    const fontSize = Math.max(22, Math.round(out.width * 0.035))
    ctx.font = `700 ${fontSize}px ${caveat}`
    ctx.textAlign = 'right'
    ctx.fillStyle = isDark ? '#f4d4f0' : '#7a2a72'
    ctx.fillText('<Dariohg/>', out.width - fontSize * 0.8, out.height - fontSize * 0.7)
    const a = document.createElement('a')
    a.href = out.toDataURL('image/png')
    a.download = 'grafiti-dariohg.png'
    a.click()
  }

  const btn = (active: boolean) =>
    `flex h-8 w-8 items-center justify-center rounded-md transition-colors ${active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`

  return (
    <>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 z-[15] pointer-events-none h-full w-full"
        aria-hidden
      />

      {/* Pista discreta (solo con mouse) hasta el primer trazo */}
      {!showBar && !canUndo && (
        <p className="pointer-events-none absolute bottom-7 left-8 z-20 hidden font-mono text-[11px] tracking-wider text-white/55 [@media(pointer:fine)]:lg:block [html:not(.dark)_&]:text-foreground/55">
          <SprayCan className="mr-1.5 inline h-3.5 w-3.5 -translate-y-px" />
          {en ? 'hold down to paint' : 'mantén presionado para pintar'}
        </p>
      )}

      {showBar && (
        <div
          data-spray-ui
          className="absolute bottom-6 left-1/2 z-30 flex -translate-x-1/2 flex-wrap items-center justify-center gap-1.5 rounded-xl border border-border bg-card/90 p-1.5 shadow-lg backdrop-blur-md lg:left-8 lg:translate-x-0"
          role="toolbar"
          aria-label={en ? 'Graffiti tools' : 'Herramientas de grafiti'}
        >
          <button type="button" className={btn(tool === 'spray')} onClick={() => setTool('spray')} title="Spray" aria-label="Spray"><SprayCan className="h-4 w-4" /></button>
          <button type="button" className={btn(tool === 'marker')} onClick={() => setTool('marker')} title={en ? 'Marker' : 'Marcador'} aria-label={en ? 'Marker' : 'Marcador'}><PenLine className="h-4 w-4" /></button>
          <button type="button" className={btn(tool === 'eraser')} onClick={() => setTool('eraser')} title={en ? 'Eraser' : 'Borrador'} aria-label={en ? 'Eraser' : 'Borrador'}><Eraser className="h-4 w-4" /></button>
          <span className="mx-0.5 h-6 w-px bg-border" aria-hidden />
          {COLORS.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => { setColor(c.value); if (tool === 'eraser') setTool('spray') }}
              title={en ? c.en : c.name}
              aria-label={`Color ${en ? c.en : c.name}`}
              aria-pressed={color === c.value}
              className={`h-6 w-6 rounded-full border border-black/20 transition-transform ${color === c.value ? 'scale-110 ring-2 ring-foreground ring-offset-2 ring-offset-card' : 'hover:scale-110'}`}
              style={{ background: c.value }}
            />
          ))}
          <span className="mx-0.5 h-6 w-px bg-border" aria-hidden />
          {SIZES.map((s) => (
            <button key={s.value} type="button" className={btn(size === s.value)} onClick={() => setSize(s.value)} title={en ? s.en : s.name} aria-label={en ? `${s.en} stroke` : `Grosor ${s.name}`}>
              <span className="rounded-full bg-current" style={{ width: s.value / 3.2, height: s.value / 3.2 }} />
            </button>
          ))}
          <button type="button" className={btn(drips)} onClick={() => setDrips((d) => !d)} title={en ? 'Drips (hold still to let it run)' : 'Goteo (quédate quieto para que escurra)'} aria-label={en ? 'Drips' : 'Goteo'} aria-pressed={drips}><Droplets className="h-4 w-4" /></button>
          <span className="mx-0.5 h-6 w-px bg-border" aria-hidden />
          <button type="button" className={btn(false)} onClick={undo} disabled={!canUndo} title={en ? 'Undo' : 'Deshacer'} aria-label={en ? 'Undo' : 'Deshacer'}><Undo2 className={`h-4 w-4 ${canUndo ? '' : 'opacity-40'}`} /></button>
          <button type="button" className={btn(false)} onClick={clear} title={en ? 'Clear' : 'Limpiar'} aria-label={en ? 'Clear' : 'Limpiar'}><Trash2 className="h-4 w-4" /></button>
          <button type="button" className={btn(false)} onClick={download} title={en ? 'Download your graffiti' : 'Descargar tu grafiti'} aria-label={en ? 'Download your graffiti' : 'Descargar tu grafiti'}><Download className="h-4 w-4" /></button>
          <button type="button" className={btn(false)} onClick={() => setShowBar(false)} title={en ? 'Hide tools' : 'Ocultar herramientas'} aria-label={en ? 'Hide tools' : 'Ocultar herramientas'}><X className="h-4 w-4" /></button>
        </div>
      )}
    </>
  )
}
