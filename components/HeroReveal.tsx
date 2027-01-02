'use client'

import { HERO_BASE_IMAGE } from '@/lib/hero-images'
import { useEffect, useRef, useState } from 'react'
import type { HeroRevealProfile } from '@/components/hero-reveal-scene'

type HeroRevealProps = {
  fullscreen?: boolean
  profile?: HeroRevealProfile
}

export function HeroReveal({ fullscreen = false, profile = 'dramatic' }: HeroRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  // Sin WebGL (aceleración desactivada, equipos antiguos) se queda la imagen estática
  const [webglFailed, setWebglFailed] = useState(false)

  useEffect(() => {
    const container = containerRef.current
    if (!container || webglFailed) return
    let cleanup: (() => void) | undefined
    let cancelled = false
    import('@/components/hero-reveal-scene')
      .then(({ mountHeroReveal }) => {
        if (cancelled) return
        cleanup = mountHeroReveal(container, profile, () => setWebglFailed(true), () => {
          const canvas = container.querySelector('canvas')
          if (canvas) canvas.style.opacity = '1'
        })
      })
      .catch(() => setWebglFailed(true))
    return () => {
      cancelled = true
      cleanup?.()
    }
  }, [profile, webglFailed])

  return (
    <div
      ref={containerRef}
      className={fullscreen ? 'absolute inset-0 overflow-hidden select-none' : 'relative aspect-[4/5] w-full max-w-md overflow-hidden rounded-2xl'}
      style={{ touchAction: 'none' }}
      aria-hidden
    >
      {/* La pintura estática se ve de inmediato; el efecto WebGL se monta encima al cargar.
          La clara es lazy: oculta (modo oscuro, el predeterminado) no se descarga */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={HERO_BASE_IMAGE.dark} alt="" fetchPriority="high" className="absolute inset-0 hidden h-full w-full object-cover dark:block" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={HERO_BASE_IMAGE.light} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover dark:hidden" />
    </div>
  )
}
