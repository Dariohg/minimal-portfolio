'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useLang } from '@/lib/i18n'
import { AnimatePresence, motion, type PanInfo } from 'framer-motion'
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { PhoneMockup } from '@/components/ui/phone-mockup'
import { useSafeReducedMotion } from '@/hooks/use-safe-reduced-motion'
import type { ProjectScreen } from '@/types'

const pad = (n: number) => String(n).padStart(2, '0')

// Posición de cada celular según su distancia al activo
function layout(offset: number) {
  const d = Math.abs(offset)
  return {
    x: `${offset * 58}%`,
    scale: d === 0 ? 1 : d === 1 ? 0.8 : 0.66,
    opacity: d === 0 ? 1 : d === 1 ? 0.5 : d === 2 ? 0.18 : 0,
    zIndex: 10 - d,
  }
}

function ArrowButton({ dir, onClick, className = '' }: { dir: 'prev' | 'next'; onClick: () => void; className?: string }) {
  const Icon = dir === 'prev' ? ChevronLeft : ChevronRight
  const en = useLang() === 'en'
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={en ? (dir === 'prev' ? 'Previous screenshot' : 'Next screenshot') : (dir === 'prev' ? 'Captura anterior' : 'Captura siguiente')}
      className={`flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background/80 text-muted-foreground backdrop-blur transition-colors hover:border-primary/60 hover:text-foreground ${className}`}
    >
      <Icon className="h-5 w-5" />
    </button>
  )
}

/** Carrusel de capturas: el celular activo al centro y ampliable a pantalla completa */
export function ProjectGallery({ screens, title }: { screens: ProjectScreen[]; title: string }) {
  const en = useLang() === 'en'
  const reduce = useSafeReducedMotion()
  const [active, setActive] = useState(0)
  const [zoom, setZoom] = useState(false)
  const dragged = useRef(false) // un arrastre no debe contar como clic en un celular
  const count = screens.length

  const go = useCallback((i: number) => setActive((i + count) % count), [count])
  const prev = useCallback(() => go(active - 1), [go, active])
  const next = useCallback(() => go(active + 1), [go, active])

  // Flechas del teclado también dentro de la vista ampliada
  useEffect(() => {
    if (!zoom) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [zoom, prev, next])

  const onDragEnd = (_: unknown, info: PanInfo) => {
    setTimeout(() => { dragged.current = false }, 0)
    if (info.offset.x < -50 || info.velocity.x < -400) next()
    else if (info.offset.x > 50 || info.velocity.x > 400) prev()
  }

  const screen = screens[active]

  return (
    <div
      className="select-none overflow-x-clip rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-4 focus-visible:ring-offset-background"
      role="region"
      aria-roledescription="carrusel"
      aria-label={en ? `${title} screenshots` : `Capturas de ${title}`}
      tabIndex={0}
      onKeyDown={(e) => {
        // Con la vista ampliada abierta, sus flechas ya las maneja el listener de window
        if (zoom) return
        if (e.key === 'ArrowLeft') { e.preventDefault(); prev() }
        if (e.key === 'ArrowRight') { e.preventDefault(); next() }
      }}
    >
      {/* Escenario: alto = alto del celular activo (proporción 1206×2622 + marco) */}
      <motion.div
        className="relative mx-auto touch-pan-y [--pw:min(56vw,250px)]"
        style={{ height: 'calc(var(--pw) * 2.174 + 14px)' }}
        drag={count > 1 ? 'x' : false}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.15}
        onDragStart={() => { dragged.current = true }}
        onDragEnd={onDragEnd}
      >
        {screens.map((s, i) => {
          // Distancia circular para que el carrusel dé la vuelta
          let offset = i - active
          if (offset > count / 2) offset -= count
          if (offset < -count / 2) offset += count
          const isActive = offset === 0
          const pos = layout(offset)
          return (
            <motion.button
              key={s.src}
              type="button"
              className="absolute left-1/2 top-0 w-[var(--pw)] -ml-[calc(var(--pw)/2)] cursor-pointer outline-none"
              style={{ zIndex: pos.zIndex, pointerEvents: pos.opacity === 0 ? 'none' : 'auto' }}
              initial={false}
              animate={{ x: pos.x, scale: pos.scale, opacity: pos.opacity }}
              transition={reduce ? { duration: 0 } : { duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => {
                if (dragged.current) return
                if (isActive) setZoom(true)
                else go(i)
              }}
              aria-label={en ? (isActive ? `Enlarge: ${s.label}` : `View screenshot: ${s.label}`) : (isActive ? `Ampliar: ${s.label}` : `Ver captura: ${s.label}`)}
              aria-current={isActive}
              tabIndex={isActive ? 0 : -1}
            >
              <PhoneMockup
                src={s.src}
                alt="" // el botón ya la nombra ("Ampliar: …"); un alt distinto confunde a los lectores de pantalla
                statusBar={s.statusBar}
                sizes="(min-width: 640px) 250px, 56vw"
                priority={Math.abs(offset) <= 1}
              />
              {isActive && (
                <span className="pointer-events-none absolute bottom-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white opacity-0 backdrop-blur transition-opacity duration-300 [button:hover>&]:opacity-100">
                  <Maximize2 className="h-4 w-4" />
                </span>
              )}
            </motion.button>
          )
        })}

        {count > 1 && (
          <>
            <ArrowButton dir="prev" onClick={prev} className="absolute left-[4%] top-1/2 z-20 -translate-y-1/2 max-sm:hidden" />
            <ArrowButton dir="next" onClick={next} className="absolute right-[4%] top-1/2 z-20 -translate-y-1/2 max-sm:hidden" />
          </>
        )}
      </motion.div>

      {/* Pie: contador como etiqueta de sección y descripción escrita a mano */}
      <div className="mt-8 text-center" aria-live="polite">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-secondary">
          <span aria-hidden>{'// '}</span>
          {pad(active + 1)}
          <span className="mx-2 text-secondary/50" aria-hidden>·</span>
          <span className="text-muted-foreground">{pad(count)}</span>
        </p>
        <div className="mt-2 inline-flex max-w-full items-start justify-center gap-1.5 px-2">
          {/* Flechita a mano apuntando al celular */}
          <svg
            className="pointer-events-none -mt-3 h-7 w-7 shrink-0 text-primary max-sm:hidden"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden
          >
            <path
              d="M24 22 C 16 22, 8 18, 6 6 M2 11 L 6 5 L 11 9"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ filter: 'url(#pencil-filter)' }}
            />
          </svg>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={screen.src}
              className="text-balance text-2xl font-bold leading-tight font-[family-name:var(--font-caveat)] neon-cyan sm:text-3xl"
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
            >
              {screen.label}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {count > 1 && (
        <div className="mt-3 flex justify-center">
          {screens.map((s, i) => (
            <button
              key={s.src}
              type="button"
              onClick={() => go(i)}
              aria-label={en ? `Go to screenshot ${i + 1}: ${s.label}` : `Ir a la captura ${i + 1}: ${s.label}`}
              // Punto pequeño, pero con área de toque de 24 px
              className="group/dot flex h-6 min-w-6 items-center justify-center"
            >
              <span className={`h-1.5 rounded-full transition-all duration-300 ${i === active ? 'w-6 bg-primary' : 'w-1.5 bg-muted-foreground/40 group-hover/dot:bg-muted-foreground'}`} />
            </button>
          ))}
        </div>
      )}


      {/* Vista ampliada */}
      <Dialog open={zoom} onOpenChange={setZoom}>
        <DialogContent className="flex max-w-none flex-col items-center gap-5 border-none bg-transparent p-0 shadow-none sm:max-w-none">
          <DialogTitle className="sr-only">{title}: {screen.label}</DialogTitle>
          <DialogDescription className="sr-only">{en ? 'Use the arrows to switch screenshots.' : 'Usa las flechas para cambiar de captura.'}</DialogDescription>
          <div className="flex items-center gap-3 sm:gap-6">
            {count > 1 && <ArrowButton dir="prev" onClick={prev} />}
            <div className="w-[min(78vw,calc((100dvh-9rem)/2.174))]">
              <PhoneMockup
                key={screen.src}
                src={screen.src}
                alt={`${title}: ${screen.label}`}
                statusBar={screen.statusBar}
                sizes="(min-height: 1000px) 420px, 40vh"
                priority
              />
            </div>
            {count > 1 && <ArrowButton dir="next" onClick={next} />}
          </div>
          <div className="text-center">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-secondary">
              {'// '}{pad(active + 1)}<span className="mx-2 text-secondary/50">·</span><span className="text-white/60">{pad(count)}</span>
            </p>
            <p className="mt-1 text-2xl font-bold font-[family-name:var(--font-caveat)] neon-cyan">{screen.label}</p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
