'use client'

import { ReactNode, useEffect, useState, createContext, useContext } from 'react'
import Lenis from 'lenis'

type LenisContextType = { lenis: Lenis | null }

export const LenisContext = createContext<LenisContextType>({ lenis: null })

export function useLenis() {
  return useContext(LenisContext)
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null)

  useEffect(() => {
    // Scroll nativo para quien pide reducir movimiento
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // lerp corto: suaviza la rueda sin la inercia "pesada" de una duración fija larga
    const instance = new Lenis({
      lerp: 0.16,
      orientation: 'vertical',
      smoothWheel: true,
    })
    setLenis(instance)

    let rafId = 0
    function raf(time: number) {
      instance.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(rafId)
      instance.destroy()
      setLenis(null)
    }
  }, [])

  return (
    <LenisContext.Provider value={{ lenis }}>
      {children}
    </LenisContext.Provider>
  )
}
