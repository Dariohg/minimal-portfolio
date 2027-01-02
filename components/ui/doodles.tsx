'use client'

import { useRef } from 'react'

// matter-js pesa ~80 KB: solo se descarga cuando alguien empieza a despegar un garabato
const loadPhysics = () => import('@/lib/physics-playground')

// Garabatos a mano en las esquinas de una .doodle-card: siempre visibles en
// tenue y, al pasar el mouse, se vuelven a trazar encima en color

type Corner = 'tl' | 'tr' | 'bl' | 'br'

const SETS: Record<Corner, string>[] = [
  // X · estrella · flecha ondulada · zigzag
  {
    tl: 'M-14 -10 l12 12 M-2 -10 l-12 12',
    tr: 'M-6 -16 l5 10 l10 1 l-8 6 l3 10 l-9 -6 l-9 6 l3 -10 l-8 -6 l10 -1 z',
    bl: 'M-18 16 q 10 -14 22 -6 q 10 7 22 -4 M36 2 l 6 4 l -7 3',
    br: 'M-40 14 l 6 -6 l 6 6 l 6 -6 l 6 6 l 6 -6 l 6 6',
  },
  // espiral · corazón · "!!" · ondas
  {
    tl: 'M-8 -8 a3 3 0 1 1 3 3 a6 6 0 1 1 -6 -6 a9 9 0 1 1 9 9',
    tr: 'M-14 -4 c -6 -8, -16 0, -8 8 l 8 8 l 8 -8 c 8 -8, -2 -16, -8 -8',
    bl: 'M-14 8 l 0 10 M-14 24 l 0 1 M-6 8 l 0 10 M-6 24 l 0 1',
    br: 'M-34 10 c 0 -8, 10 -8, 10 0 c 0 -8, 10 -8, 10 0 c 0 -8, 10 -8, 10 0',
  },
  // nube · rayo · carita · flecha
  {
    tl: 'M-22 -2 c -6 0, -6 -8, 0 -8 c 0 -6, 10 -6, 10 0 c 4 -4, 10 0, 6 4 c 4 2, 2 8, -4 6 l -12 0 c -4 0, -4 -2, 0 -2',
    tr: 'M-12 -18 l -6 12 l 7 0 l -5 12',
    bl: 'M-10 6 a 9 9 0 1 0 18 0 a 9 9 0 1 0 -18 0 M-5 4 l 0 1 M3 4 l 0 1 M-5 9 q 4 4 8 0',
    br: 'M-38 12 l 30 -6 M-16 0 l 8 6 l -9 5',
  },
]

// Caja de cada trazo [x, y, ancho, alto], medida en el navegador
const BOXES: Record<Corner, [number, number, number, number]>[] = [
  { tl: [-14, -10, 12, 12], tr: [-19, -16, 28, 27], bl: [-18, 2, 60, 14], br: [-40, 8, 36, 6] },
  { tl: [-17, -20, 24, 21], tr: [-25, -7.3, 22, 19.3], bl: [-14, 8, 8, 17], br: [-34, 4, 30, 6] },
  { tl: [-26.5, -14.5, 22.6, 14.9], tr: [-18, -18, 7, 24], bl: [-10, -3, 18, 18], br: [-38, 0, 30, 12] },
]

const CORNERS: { c: Corner; x: string; y: string; ink: string }[] = [
  { c: 'tl', x: '0',    y: '0',    ink: 'c1' },
  { c: 'tr', x: '100%', y: '0',    ink: 'c2' },
  { c: 'bl', x: '0',    y: '100%', ink: 'c1' },
  { c: 'br', x: '100%', y: '100%', ink: 'c2' },
]

// Escala cada garabato a 11px de alto y lo pega a 4px de su esquina: cabe en
// el margen interior de cualquier tarjeta (p-4 o más), nunca encima del texto
function fit(box: [number, number, number, number], corner: Corner) {
  const [x, y, w, h] = box
  const k = Math.min(1, 11 / h, 44 / w)
  const tx = corner.endsWith('l') ? 4 - x * k : -4 - (x + w) * k
  const ty = corner.startsWith('t') ? 4 - y * k : -4 - (y + h) * k
  return `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${k.toFixed(2)})`
}

const HOLD_MS = 380
const HIT = { w: 44, h: 16 } // zona para agarrar cada garabato: dentro del margen de la tarjeta

// Easter egg: mantener presionado un garabato lo despega; cae con física, se puede
// lanzar y, tras un rato quieto, se desvanece y vuelve a dibujarse en su esquina
async function detach(cornerSvg: SVGSVGElement, d: string, box: [number, number, number, number], ink: string) {
  const g = cornerSvg.querySelector('g')
  if (!g) return
  const rect = g.getBoundingClientRect()
  const [x, y, w, h] = box
  const height = 46
  const width = Math.min(130, Math.max(26, (w / h) * height))
  const color = getComputedStyle(document.documentElement).getPropertyValue(ink === 'c1' ? '--primary' : '--secondary').trim()
  const el = document.createElement('div')
  el.setAttribute('aria-hidden', 'true')
  el.innerHTML = `<svg viewBox="${x - 3} ${y - 3} ${w + 6} ${h + 6}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" style="overflow:visible;filter:drop-shadow(0 0 6px ${color})"><path d="${d}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`
  const { getPlayground } = await loadPhysics()
  cornerSvg.style.opacity = '0'
  const pg = getPlayground()
  const item = pg.add(el, { x: rect.left + rect.width / 2 - width / 2, y: rect.top + rect.height / 2 - height / 2, width, height }, () => {
    pg.remove(item)
    cornerSvg.style.transition = 'opacity 0.6s'
    cornerSvg.style.opacity = '1'
  })
  // Sale disparado un poco hacia arriba, como si lo arrancaras
  item.body.force = { x: (Math.random() - 0.5) * 0.02, y: -0.03 }
}

/** `variant` elige el juego de garabatos; usar el índice de la tarjeta para que no se repitan */
export function Doodles({ variant = 0 }: { variant?: number }) {
  const set = variant % SETS.length
  const hold = useRef<{ timer: number; x: number; y: number } | null>(null)

  const cancel = () => {
    if (hold.current) window.clearTimeout(hold.current.timer)
    hold.current = null
  }

  return (
    <svg className="doodles" aria-hidden focusable="false">
      {CORNERS.map(({ c, x, y, ink }, i) => (
        <svg key={c} x={x} y={y} overflow="visible">
          <g transform={fit(BOXES[set][c], c)}>
            <path className="ghost" d={SETS[set][c]} vectorEffect="non-scaling-stroke" />
            <path className={`ink ${ink} d${i + 1}`} d={SETS[set][c]} pathLength={1} vectorEffect="non-scaling-stroke" />
          </g>
          <rect
            className="doodle-grab"
            x={c.endsWith('l') ? 0 : -HIT.w}
            y={c.startsWith('t') ? 0 : -HIT.h}
            width={HIT.w}
            height={HIT.h}
            onPointerDown={(e) => {
              const corner = e.currentTarget.parentNode as SVGSVGElement
              if (corner.style.opacity === '0') return
              void loadPhysics() // se adelanta la descarga mientras se mantiene presionado
              corner.classList.add('is-holding')
              const timer = window.setTimeout(() => {
                corner.classList.remove('is-holding')
                hold.current = null
                void detach(corner, SETS[set][c], BOXES[set][c], ink)
              }, HOLD_MS)
              hold.current = { timer, x: e.clientX, y: e.clientY }
            }}
            onPointerMove={(e) => {
              if (hold.current && Math.hypot(e.clientX - hold.current.x, e.clientY - hold.current.y) > 8) {
                ;(e.currentTarget.parentNode as SVGSVGElement).classList.remove('is-holding')
                cancel()
              }
            }}
            onPointerUp={(e) => { (e.currentTarget.parentNode as SVGSVGElement).classList.remove('is-holding'); cancel() }}
            onPointerLeave={(e) => { (e.currentTarget.parentNode as SVGSVGElement).classList.remove('is-holding'); cancel() }}
          />
        </svg>
      ))}
    </svg>
  )
}
