'use client'

import { useEffect, useRef, useState } from 'react'
import { useLang } from '@/lib/i18n'
import { createPortal } from 'react-dom'
import { RotateCcw } from 'lucide-react'
import { useLenis } from '@/components/smooth-scroll'
import type { Playground } from '@/lib/physics-playground'

// Lo que se puede "caer" fuera de las tarjetas: títulos, botones, enlaces e imágenes visibles
const SELECTOR = [
  'header nav a', 'header nav button',
  'main header', 'main h1', 'main h2', 'main h3', 'main p',
  'main figure', 'main a.inline-flex', 'main button', 'main li', 'footer a',
].join(',')
// Las tarjetas se deshacen: sus palabras, símbolos, garabatos y el borde repintado a trazos
const CARD = 'main .doodle-card, main article'
const MAX_PIECES = 380

// Estilos de texto que se pierden al sacar una palabra de su contenedor
const TEXT_STYLE = ['color', 'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'letterSpacing', 'textTransform', 'textShadow'] as const

interface Piece { el: HTMLElement; rect: DOMRect }
interface Hidden { el: HTMLElement; prev: string }

const inView = (r: DOMRect) => r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth
const isShown = (el: Element) => getComputedStyle(el).visibility !== 'hidden'
const hasPaint = (cs: CSSStyleDeclaration) =>
  (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') ||
  cs.backgroundImage !== 'none' || parseFloat(cs.borderTopWidth) > 0

function makeClone(original: Element) {
  const clone = original.cloneNode(true) as HTMLElement
  const cs = getComputedStyle(original)
  for (const prop of TEXT_STYLE) clone.style[prop] = cs[prop]
  clone.removeAttribute('id')
  clone.setAttribute('aria-hidden', 'true')
  clone.querySelectorAll('a, button, input, textarea').forEach((n) => n.setAttribute('tabindex', '-1'))
  // Los enlaces de las piezas no navegan: solo se arrastran
  clone.addEventListener('click', (e) => e.preventDefault(), true)
  return clone
}

// Una palabra suelta con el mismo estilo que tenía en su renglón
function makeWord(text: string, parent: Element, rect: DOMRect) {
  const el = document.createElement('span')
  const cs = getComputedStyle(parent)
  for (const prop of TEXT_STYLE) el.style[prop] = cs[prop]
  Object.assign(el.style, { display: 'block', whiteSpace: 'pre', lineHeight: `${rect.height}px` })
  el.setAttribute('aria-hidden', 'true')
  el.textContent = text
  return el
}

// Recorre un bloque y lo reduce a piezas mínimas: palabras, iconos, barras e imágenes
function decompose(root: Element, out: Piece[]) {
  const walk = (el: Element) => {
    if (out.length >= MAX_PIECES) return
    if (el.matches('.doodles, input, textarea, script, style') || !isShown(el)) return
    const rect = el.getBoundingClientRect()
    if (rect.width < 2 || rect.height < 2 || !inView(rect)) return
    const cs = getComputedStyle(el)
    const text = el.textContent?.trim() ?? ''
    // Pequeño o muy delgado (líneas decorativas): cae como una sola pieza
    const small = (rect.width <= 180 && rect.height <= 180) || rect.height <= 12 || rect.width <= 12
    // Piezas enteras: iconos, imágenes, botones con fondo o borde, grupos de barritas sin texto
    if (el instanceof SVGElement || el.matches('img, video, picture, canvas') ||
        (el.matches('a, button') && hasPaint(cs) && small) || (!text && small && el.children.length > 0)) {
      out.push({ el: makeClone(el), rect })
      return
    }
    if (!text) {
      if (small && hasPaint(cs)) out.push({ el: makeClone(el), rect })
      return
    }
    for (const node of Array.from(el.childNodes)) {
      if (node.nodeType === Node.ELEMENT_NODE) walk(node as Element)
      else if (node.nodeType === Node.TEXT_NODE) {
        const value = node.textContent ?? ''
        for (const m of value.matchAll(/\S+/g)) {
          const range = document.createRange()
          range.setStart(node, m.index!)
          range.setEnd(node, m.index! + m[0].length)
          const r = range.getClientRects()[0]
          if (r && r.width > 0 && inView(r) && out.length < MAX_PIECES) out.push({ el: makeWord(m[0], el, r), rect: r })
        }
      }
    }
  }
  walk(root)
}

// Cada garabato de las esquinas, ya entintado, como pieza suelta
function looseDoodles(card: Element, out: Piece[]) {
  for (const corner of Array.from(card.querySelectorAll(':scope > .doodles > svg'))) {
    const ink = corner.querySelector<SVGPathElement>('path.ink')
    const g = corner.querySelector('g')
    if (!ink || !g || (corner as SVGElement).style.opacity === '0') continue
    const rect = g.getBoundingClientRect()
    if (rect.width < 2 || !inView(rect)) continue
    const box = ink.getBBox()
    const color = getComputedStyle(ink).stroke
    const el = document.createElement('div')
    el.setAttribute('aria-hidden', 'true')
    el.innerHTML = `<svg viewBox="${box.x - 2} ${box.y - 2} ${box.width + 4} ${box.height + 4}" width="100%" height="100%" preserveAspectRatio="none" style="overflow:visible;filter:drop-shadow(0 0 4px ${color})"><path d="${ink.getAttribute('d')}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`
    out.push({ el, rect })
  }
}

// Un trazo de pincel ligeramente tembloroso
function brushStroke(length: number, vertical: boolean, color: string) {
  const T = 8
  const pts: string[] = []
  const steps = Math.max(2, Math.round(length / 36))
  for (let i = 0; i <= steps; i++) {
    const along = (i / steps) * (length - 4) + 2
    const across = T / 2 + (i === 0 || i === steps ? 0 : (Math.random() - 0.5) * 2.4)
    pts.push(vertical ? `${across.toFixed(1)},${along.toFixed(1)}` : `${along.toFixed(1)},${across.toFixed(1)}`)
  }
  const [w, h] = vertical ? [T, length] : [length, T]
  const el = document.createElement('div')
  el.setAttribute('aria-hidden', 'true')
  el.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible;display:block;filter:drop-shadow(0 0 5px ${color})"><polyline points="${pts.join(' ')}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  return el
}

// El borde de la tarjeta repintado en tramos de neón, cada uno una pieza
function brokenBorder(rect: DOMRect, index: number, out: Piece[]) {
  const root = getComputedStyle(document.documentElement)
  const colors = [root.getPropertyValue('--secondary').trim(), root.getPropertyValue('--primary').trim()]
  const T = 8
  const edges: { x: number; y: number; len: number; vertical: boolean }[] = [
    { x: rect.left, y: rect.top, len: rect.width, vertical: false },
    { x: rect.right, y: rect.top, len: rect.height, vertical: true },
    { x: rect.left, y: rect.bottom, len: rect.width, vertical: false },
    { x: rect.left, y: rect.top, len: rect.height, vertical: true },
  ]
  edges.forEach((edge, e) => {
    const parts = Math.max(1, Math.round(edge.len / 190))
    let start = 0
    for (let i = 0; i < parts; i++) {
      const end = i === parts - 1 ? edge.len : start + (edge.len / parts) * (0.75 + Math.random() * 0.5)
      const len = end - start
      if (len > 14) {
        const color = colors[(index + e + i) % 2]
        const r = edge.vertical
          ? new DOMRect(edge.x - T / 2, edge.y + start, T, len)
          : new DOMRect(edge.x + start, edge.y - T / 2, len, T)
        if (inView(r)) out.push({ el: brushStroke(len, edge.vertical, color), rect: r })
      }
      start = end
    }
  })
}

function breakSite(): { pieces: Piece[]; hidden: Hidden[] } {
  const vw = window.innerWidth, vh = window.innerHeight
  const skip = (el: Element) => !!el.closest('[data-physics-layer], [data-crash-ui]')

  // Tarjetas visibles (las más internas, si hay tarjetas dentro de otras)
  const cards = Array.from(document.querySelectorAll<HTMLElement>(CARD)).filter((c) =>
    !skip(c) && isShown(c) && inView(c.getBoundingClientRect()) && !c.querySelector(CARD))

  const pieces: Piece[] = []
  cards.forEach((card, i) => {
    brokenBorder(card.getBoundingClientRect(), i, pieces)
    looseDoodles(card, pieces)
    decompose(card, pieces)
  })

  // Lo demás, fuera de las tarjetas, también palabra por palabra
  const loose: HTMLElement[] = []
  for (const el of Array.from(document.querySelectorAll<HTMLElement>(SELECTOR))) {
    if (skip(el) || cards.some((c) => c.contains(el))) continue
    if (loose.some((c) => c.contains(el) || el.contains(c))) continue
    const r = el.getBoundingClientRect()
    if (!inView(r) || r.width < 24 || r.height < 14 || r.width * r.height > vw * vh * 0.55 || !isShown(el)) continue
    loose.push(el)
    decompose(el, pieces)
  }

  // Se clona todo antes de esconder: los estilos se leen del original visible
  const hidden = [...cards, ...loose].map((el) => ({ el, prev: el.style.visibility }))
  for (const { el } of hidden) el.style.visibility = 'hidden'
  return { pieces: pieces.slice(0, MAX_PIECES), hidden }
}

// Sin scroll mientras el sitio está roto, tampoco arrastrando la barra. El padding
// ocupa el lugar de la barra para que nada se mueva y las piezas regresen a su sitio
function lockScroll() {
  const html = document.documentElement
  const prev = { overflow: html.style.overflow, paddingRight: html.style.paddingRight }
  const bar = window.innerWidth - html.clientWidth
  html.style.overflow = 'hidden'
  if (bar > 0) html.style.paddingRight = `${bar}px`
  return () => { html.style.overflow = prev.overflow; html.style.paddingRight = prev.paddingRight }
}

/** Escucha el evento "easter:crash" (lo lanza la terminal con sudo rm -rf /) */
export function SiteCrash() {
  const { lenis } = useLenis()
  const en = useLang() === 'en'
  const [active, setActive] = useState(false)
  const [rebuilding, setRebuilding] = useState(false)
  const playground = useRef<Playground | null>(null)
  const pieces = useRef<Piece[]>([])
  const hidden = useRef<Hidden[]>([])
  const unlock = useRef<(() => void) | null>(null)

  useEffect(() => {
    const onCrash = () => {
      if (playground.current) return
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      document.documentElement.classList.add('site-glitch')
      // matter-js se descarga aquí, durante el glitch, y no con la página
      const physics = import('@/lib/physics-playground')
      window.setTimeout(async () => {
        document.documentElement.classList.remove('site-glitch')
        if (reduce || playground.current) return // sin animaciones: solo el glitch corto
        const { createPlayground } = await physics
        lenis?.stop()
        unlock.current = lockScroll()
        const pg = createPlayground({ blocking: true })
        playground.current = pg
        const broken = breakSite()
        pieces.current = broken.pieces
        hidden.current = broken.hidden
        for (const piece of broken.pieces) {
          const item = pg.add(piece.el, piece.rect)
          // Un empujón aleatorio para que no caigan todas igual
          pg.spin(item, (Math.random() - 0.5) * 0.12)
        }
        setActive(true)
      }, 650)
    }
    window.addEventListener('easter:crash', onCrash)
    return () => window.removeEventListener('easter:crash', onCrash)
  }, [lenis])

  const rebuild = () => {
    const pg = playground.current
    if (!pg || rebuilding) return
    setRebuilding(true)
    pg.setStatic(true)
    // Cada pieza regresa volando a su lugar original
    for (const { el, rect } of pieces.current) {
      el.style.transition = 'transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)'
      el.style.transform = `translate(${rect.x}px, ${rect.y}px) rotate(0rad)`
    }
    cancelAnimationFrame(pg.raf)
    window.setTimeout(() => {
      for (const { el, prev } of hidden.current) el.style.visibility = prev
      pg.destroy()
      playground.current = null
      pieces.current = []
      hidden.current = []
      unlock.current?.()
      unlock.current = null
      lenis?.start()
      setActive(false)
      setRebuilding(false)
    }, 750)
  }

  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Enter') rebuild() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!active) return null
  return createPortal(
    <div data-crash-ui className="pointer-events-none fixed inset-x-0 bottom-8 z-[99995] flex flex-col items-center gap-3 px-4 text-center">
      <p className="rounded-md bg-background/85 px-3 py-1.5 font-mono text-xs text-muted-foreground backdrop-blur">
        <span className="text-[oklch(0.68_0.2_25)]">rm: </span>{en ? 'everything is gone. Drag and throw the pieces.' : 'se borró todo. Arrastra y lanza las piezas.'}
      </p>
      <button
        type="button"
        onClick={rebuild}
        className="pointer-events-auto inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg transition-transform hover:scale-[1.03]"
      >
        <RotateCcw className="h-4 w-4" />
        {en ? 'Rebuild site' : 'Reconstruir sitio'}
      </button>
    </div>,
    document.body,
  )
}
