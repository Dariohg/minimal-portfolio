'use client'

import { motion, type Variants } from 'framer-motion'
import { HeroReveal } from '@/components/HeroReveal'
import { HeroSpray } from '@/components/hero-spray'
import { Sparkles } from 'lucide-react'
import { useSafeReducedMotion } from '@/hooks/use-safe-reduced-motion'
import { useLoaderDone } from '@/components/ui/loading-screen'
import { useCopy } from '@/lib/i18n'

const COPY = {
  es: { hello: 'Hola, soy', role: ['Desarrollador', 'Front-End'] },
  en: { hello: "Hi, I'm", role: ['Front-End', 'Developer'] },
}

const nameContainer: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
}

const nameContainerReduced: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0, delayChildren: 0 } },
}

const wordVariant: Variants = {
  hidden: { opacity: 0, y: 60, rotateX: -20, filter: 'blur(6px)' },
  visible: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
  },
}

const wordVariantReduced: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0 } },
}

export function Hero() {
  const reduce = useSafeReducedMotion()
  // La entrada arranca cuando termina la pantalla de carga (o de inmediato si ya se vio)
  const ready = useLoaderDone()
  const t = useCopy(COPY)
  const play = ready ? 'visible' : 'hidden'
  const revealProfile: 'subtle' | 'balanced' | 'dramatic' = 'balanced'

  const d = (delay: number) => (reduce ? 0 : delay)
  const dur = (duration: number) => (reduce ? 0 : duration)

  const greetingVariants = reduce
    ? { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0 } } }
    : {
        hidden: { opacity: 0, y: 20, filter: 'blur(6px)' },
        visible: {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          transition: {
            duration: 0.6,
            delay: 0,
            ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
          },
        },
      }

  const subtitleVariants = reduce
    ? { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0 } } }
    : {
        hidden: { opacity: 0, y: 20, filter: 'blur(6px)' },
        visible: {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          transition: {
            duration: 0.6,
            delay: d(0.5),
            ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
          },
        },
      }

  const underlineVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: { delay: d(0.6), duration: dur(0.8), ease: 'easeInOut' },
        opacity: { delay: d(0.6), duration: 0.01 },
      },
    },
  }

  return (
    <section
      id="inicio"
      // Empieza justo bajo el header: 80px en móvil (burbujas) y 69px en escritorio (header fijo)
      className="hero-neon relative mt-20 h-[calc(100svh-80px)] w-full overflow-hidden select-none lg:mt-[69px] lg:h-[calc(100svh-69px)]"
    >
      <div className="absolute inset-0 z-0">
          <HeroReveal fullscreen profile={revealProfile} />
      </div>

      <div
        className="hero-overlay absolute inset-0 pointer-events-none z-10"
        style={{
          background:
            'linear-gradient(135deg, oklch(0.06 0.01 280 / 0.72) 0%, oklch(0.06 0.01 280 / 0.35) 50%, oklch(0.06 0.01 280 / 0.55) 100%)',
        }}
        aria-hidden
      />

      <HeroSpray />

      <div className="absolute inset-0 z-20 pointer-events-none">
          <div
            className="absolute top-0 left-0 z-20 p-8 md:p-12 lg:p-16 pointer-events-none"
            style={{ paddingTop: '2rem' }}
          >
            <motion.p
              className="text-lg sm:text-xl md:text-2xl font-medium text-white/70 hero-ink mb-3 font-[family-name:var(--font-caveat)] flex items-center gap-2"
              variants={greetingVariants}
              initial="hidden"
              animate={play}
            >
              <svg
                viewBox="0 0 16 16"
                width="14"
                height="14"
                className="shrink-0 opacity-50"
                style={{ transform: 'rotate(-15deg)' }}
                aria-hidden="true"
              >
                <line x1="0" y1="0" x2="16" y2="16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="16" y1="0" x2="0" y2="16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
              {t.hello}
            </motion.p>

            <div className="relative inline-block">
              <h1
                className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight font-[family-name:var(--font-caveat)] relative z-10 neon-magenta animate-flicker"
                style={{ perspective: '1000px', lineHeight: 1, textShadow: '0 2px 40px oklch(0.72 0.28 320 / 0.5)' }}
              >
                <motion.span
                  className="relative inline-block"
                  variants={reduce ? nameContainerReduced : nameContainer}
                  initial="hidden"
                  animate={play}
                >
                  <motion.span style={{ display: 'inline-block' }} variants={reduce ? wordVariantReduced : wordVariant}>
                    Darío
                  </motion.span>

                  <span style={{ display: 'inline-block', width: '0.25em' }} aria-hidden="true" />

                  <motion.span style={{ display: 'inline-block' }} variants={reduce ? wordVariantReduced : wordVariant}>
                    Hernández
                  </motion.span>

                  <motion.svg
                    className="absolute w-full h-4 -bottom-2 left-0 text-primary pointer-events-none"
                    viewBox="0 0 100 10"
                    preserveAspectRatio="none"
                    initial="hidden"
                    animate={play}
                  >
                    <motion.path
                      d="M0 5 Q 50 10 100 5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4"
                      variants={underlineVariants}
                    />
                  </motion.svg>
                </motion.span>
              </h1>

              <div className="absolute -top-6 -right-8 text-secondary hidden md:block animate-hextech-pulse opacity-70">
                <Sparkles size={32} strokeWidth={1.5} />
              </div>
            </div>
          </div>

          <div className="absolute bottom-0 right-0 z-20 p-8 md:p-12 lg:p-16 pointer-events-none">
            <motion.div variants={subtitleVariants} initial="hidden" animate={play} className="text-right">
              <h2
                className="font-[family-name:var(--font-space-grotesk)] font-bold tracking-tight leading-none subtitle-glow"
                style={{ textShadow: '0 2px 24px oklch(0.65 0.25 195 / 0.6)' }}
              >
                <span className="hero-ink block text-2xl sm:text-3xl md:text-4xl text-white/80">{t.role[0]}</span>
                <span className="block text-3xl sm:text-4xl md:text-5xl neon-cyan">{t.role[1]}</span>
              </h2>
            </motion.div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 graffiti-line z-20" aria-hidden="true" />
      </div>
    </section>
  )
}
