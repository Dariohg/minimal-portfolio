'use client'

import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { useSafeReducedMotion } from '@/hooks/use-safe-reduced-motion'

const EASE = [0.16, 1, 0.3, 1] as const
const VP   = { once: true, margin: '-20px' as const }

interface SectionHeadingProps {
  /** Número de la sección en el recorrido de la página: "01", "02"… (opcional) */
  index?: string
  /** Nombre corto de la sección, va en la etiqueta superior */
  label: string
  title: ReactNode
  description?: ReactNode
  align?: 'left' | 'center'
  /** h1 en páginas propias (/proyectos, detalle); h2 dentro de la página principal */
  as?: 'h1' | 'h2'
  className?: string
}

// Encabezado común a todas las secciones: etiqueta mono, título manuscrito en
// neón, línea de grafiti y descripción opcional
export function SectionHeading({
  index,
  label,
  title,
  description,
  align = 'left',
  as: Heading = 'h2',
  className = '',
}: SectionHeadingProps) {
  const reduce   = useSafeReducedMotion()
  const centered = align === 'center'

  return (
    <motion.header
      className={`${centered ? 'text-center' : ''} ${className}`}
      initial={reduce ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VP}
      transition={{ duration: 0.5, ease: EASE }}
    >
      <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-secondary">
        <span aria-hidden>{'// '}</span>
        {index && (
          <>
            {index}
            <span className="mx-2 text-secondary/50" aria-hidden>·</span>
          </>
        )}
        {label}
      </p>

      <Heading className="text-balance text-4xl font-bold leading-[1.05] font-[family-name:var(--font-caveat)] neon-magenta sm:text-5xl md:text-6xl">
        {title}
      </Heading>

      <motion.div
        className={`graffiti-line mt-4 max-w-[240px] ${centered ? 'mx-auto' : ''}`}
        initial={reduce ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={VP}
        transition={{ duration: 0.6, delay: 0.25, ease: EASE }}
        style={{ transformOrigin: centered ? 'center' : 'left' }}
      />

      {description && (
        <p className={`mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg ${centered ? 'mx-auto' : ''}`}>
          {description}
        </p>
      )}
    </motion.header>
  )
}
