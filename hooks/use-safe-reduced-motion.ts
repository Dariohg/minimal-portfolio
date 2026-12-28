'use client'

import { useEffect, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

/**
 * useReducedMotion() devuelve `null` en el servidor pero el valor real en el primer
 * render del cliente, lo que rompe la hidratación cuando el usuario tiene activado
 * "reducir movimiento". Este hook devuelve `false` hasta montar y luego el valor real.
 */
export function useSafeReducedMotion() {
  const prefersReduced = useReducedMotion()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted ? Boolean(prefersReduced) : false
}
