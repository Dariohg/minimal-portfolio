'use client'

import { Doodles } from '@/components/ui/doodles'
import { SectionHeading } from '@/components/ui/section-heading'
import { useRef } from 'react'
import {
  motion,
  useScroll,
  useTransform,
} from 'framer-motion'
import { experiences, experiencesByLang } from '@/data/experience'
import { useLang } from '@/lib/i18n'
import { useSafeReducedMotion } from '@/hooks/use-safe-reduced-motion'

// ─── Constants ─────────────────────────────────────────────────────────────────
const EASE = [0.16, 1, 0.3, 1] as const

// ─── Helpers ───────────────────────────────────────────────────────────────────
function formatPeriod(p: string) {
  return '//' + p.replace(' - ', '—').toUpperCase()
}

// ─── Variants ──────────────────────────────────────────────────────────────────
const achievementsContainer = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.08 } },
}
const achievementItem = {
  hidden:  { opacity: 0, x: -15 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.4, ease: EASE } },
}
const checkVariant = {
  rest:  { scale: 1 },
  hover: { scale: 1.2 },
}
const roleArrowVariant = {
  rest:  { x: 0 },
  hover: { x: 6 },
}
const cardHoverVariant = {
  rest:  { y: 0 },
  hover: { y: -4, transition: { type: 'spring' as const, stiffness: 250, damping: 20 } },
}

// ─── Single experience card ─────────────────────────────────────────────────────
function ExperienceCard({
  exp,
  index,
  reduce,
}: {
  exp: typeof experiences[0]
  index: number
  reduce: boolean | null
}) {
  const ref     = useRef<HTMLDivElement>(null)

  const num   = String(index + 1).padStart(2, '0')
  const en    = useLang() === 'en'

  // Subtle scale-in driven by how far the card has scrolled into view
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end end'],
  })
  const stickyScale   = useTransform(scrollYProgress, [0, 1], [0.97, 1])
  const stickyOpacity = useTransform(scrollYProgress, [0, 0.4], [0.6, 1])

  return (
    <div
      ref={ref}
      style={{
        position: reduce ? 'relative' : 'sticky',
        top: reduce ? undefined : `${80 + index * 24}px`,
        marginBottom: '24px',
        zIndex: index + 1,
      }}
    >
      {/* Entry animation */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.5, delay: index * 0.08, ease: EASE }}
      >
        {/* Scroll-driven scale as card enters sticky zone */}
        <motion.div
          style={reduce ? undefined : { scale: stickyScale, opacity: stickyOpacity }}
        >
          {/* Hover lift — propagates rest/hover to children */}
          <motion.div
            variants={cardHoverVariant}
            initial="rest"
            whileHover="hover"
          >
            {/* Card shell */}
            <div className="doodle-card">
              <Doodles variant={index} />
              <div className="p-6 md:p-8">

                {/* ── Header row ── */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <span className="text-xs font-mono text-primary/80 tracking-wider">
                    {en ? 'CONTRACT' : 'CONTRATO'} #{num}
                  </span>
                </div>

                <div className="graffiti-line mb-5" style={{ opacity: 0.4 }} />

                {/* ── Body — two columns on md+ ── */}
                <div className="grid md:grid-cols-[55%_45%] gap-6 md:gap-8">

                  {/* Left: company, role, description, date */}
                  <div>
                    <h3 className="text-2xl md:text-3xl font-semibold tracking-tight neon-cyan leading-tight mb-2">
                      {exp.company}
                    </h3>

                    <div className="flex items-start gap-2 mb-3">
                      <motion.span
                        className="text-primary font-mono text-sm leading-relaxed shrink-0"
                        variants={roleArrowVariant}
                        transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                      >
                        {'>'}
                      </motion.span>
                      <span className="text-sm font-medium leading-relaxed text-foreground/90">{exp.role}</span>
                    </div>

                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {exp.description}
                    </p>

                    <div className="text-xs font-mono text-primary/80 mt-4">
                      {formatPeriod(exp.period)}
                    </div>
                  </div>

                  {/* Right: mission report */}
                  <div>
                    <div className="text-xs uppercase tracking-widest text-secondary font-mono mb-2">
                      {en ? 'MISSION REPORT:' : 'INFORME DE MISIÓN:'}
                    </div>
                    <div className="text-muted-foreground/20 font-mono text-xs mb-3 select-none">
                      {'─'.repeat(28)}
                    </div>

                    <motion.ul
                      className="space-y-1"
                      variants={achievementsContainer}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true, amount: 0.2 }}
                    >
                      {exp.achievements.map((a, i) => (
                        <motion.li key={i} variants={achievementItem}>
                          <motion.div
                            className="flex items-start gap-2 px-2 py-1 rounded-sm hover:bg-primary/5 transition-colors"
                            initial="rest"
                            whileHover="hover"
                          >
                            <motion.span
                              className="text-primary font-mono text-sm shrink-0 mt-0.5"
                              variants={checkVariant}
                              transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                            >
                              ✓
                            </motion.span>
                            <span className="text-sm text-foreground/80 leading-relaxed">{a}</span>
                          </motion.div>
                        </motion.li>
                      ))}
                    </motion.ul>
                  </div>
                </div>


              </div>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  )
}

// ─── Main component ─────────────────────────────────────────────────────────────
export function Experience() {
  const reduce = useSafeReducedMotion()
  const lang = useLang()
  const list = experiencesByLang[lang]
  const n = list.length

  return (
    <section id="experiencia" className="container mx-auto px-4 sm:px-6 pt-16 md:pt-24 pb-8 md:pb-10 overflow-hidden relative">
      <div className="max-w-6xl mx-auto">

        <SectionHeading
          index="04"
          label={lang === 'en' ? 'Experience' : 'Experiencia'}
          title={lang === 'en' ? "Where I've worked" : 'Dónde he trabajado'}
          className="mb-16"
        />

        {/* ── Sticky stack ── */}
        <div style={{ position: 'relative' }}>
          {list.map((exp, i) => (
            <ExperienceCard
              key={i}
              exp={exp}
              index={i}
              reduce={reduce}
            />
          ))}
        </div>

        {/* Spacer so last sticky card clears the section bottom */}
        {!reduce && <div style={{ height: `${(n - 1) * 24}px` }} />}

      </div>
    </section>
  )
}
