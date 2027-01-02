'use client'

import { Doodles } from '@/components/ui/doodles'
import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { skillCategories, skillCategoriesByLang } from '@/data/skills'
import { useLang } from '@/lib/i18n'
import { InteractiveTerminal } from '@/components/interactive-terminal'
import { SectionHeading } from '@/components/ui/section-heading'
import { useSafeReducedMotion } from '@/hooks/use-safe-reduced-motion'

// ─── Constants ─────────────────────────────────────────────────────────────────
const EASE = [0.16, 1, 0.3, 1] as const
const VP   = { once: true, margin: '-20px' as const }

type Skill = typeof skillCategories[0]['skills'][0]

// ─── Variants ──────────────────────────────────────────────────────────────────
const skillsContainer = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.06 } },
}
const skillItemVariant = {
  hidden:  { opacity: 0, x: -10 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.4, ease: EASE } },
}
const skillArrowVariant = {
  rest:  { x: 0 },
  hover: { x: 6 },
}
// Card hover: y lift + module number scale via variant propagation
const cardHoverVariant = {
  rest:  { y: 0 },
  hover: { y: -6, transition: { type: 'spring' as const, stiffness: 250, damping: 18 } },
}
const moduleNumVariant = {
  rest:  { scale: 1,    opacity: 0.4 },
  hover: { scale: 1.15, opacity: 1,   transition: { duration: 0.2, ease: EASE } },
}

// ─── Skill row ─────────────────────────────────────────────────────────────────
function SkillItem({ skill }: { skill: Skill }) {
  const Icon = skill.icon

  return (
    <motion.div variants={skillItemVariant}>
      <motion.div
        className="flex items-center gap-2 px-2 py-1.5 rounded-sm hover:bg-primary/5 transition-colors"
        initial="rest"
        whileHover="hover"
      >
        <motion.span
          className="text-primary font-mono text-xs shrink-0 leading-none"
          variants={skillArrowVariant}
          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
        >
          {'>'}
        </motion.span>

        <Icon className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />

        <span className="text-sm font-medium text-foreground flex-1 truncate">
          {skill.name}
        </span>

      </motion.div>
    </motion.div>
  )
}

// ─── Category card ─────────────────────────────────────────────────────────────
function CategoryCard({
  category, index, delay, reduce,
}: {
  category: typeof skillCategories[0]
  index: number
  delay: number
  reduce: boolean | null
}) {
  const moduleNum = String(index + 1).padStart(2, '0')

  return (
    <motion.div
      className="h-full"
      initial={reduce ? false : { opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VP}
      transition={{ duration: 0.7, delay: reduce ? 0 : delay, ease: EASE }}
    >
      {/* Hover wrapper — propagates rest/hover variants */}
      <motion.div
        className="h-full"
        variants={cardHoverVariant}
        initial="rest"
        whileHover="hover"
      >
        <div className={`doodle-card p-5 h-full ${index % 2 ? 'doodle-card-alt' : ''}`}>
          <Doodles variant={index} />
          {/* Card header */}
          <div className="flex items-baseline gap-3 mb-5">
            <motion.span
              className="text-xs font-mono text-primary"
              variants={moduleNumVariant}
            >
              // {moduleNum}
            </motion.span>
            <h3 className="text-base font-semibold tracking-tight neon-cyan">
              {category.category}
            </h3>
          </div>

          {/* Skills list */}
          <motion.div
            variants={skillsContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-40px' }}
          >
            {category.skills.map((skill) => (
              <SkillItem key={skill.name} skill={skill} />
            ))}
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ─── Terminal card ─────────────────────────────────────────────────────────────
function TerminalCard({ delay, reduce }: { delay: number; reduce: boolean | null }) {
  return (
    <motion.div
      className="h-full"
      initial={reduce ? false : { opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VP}
      transition={{ duration: 0.7, delay: reduce ? 0 : delay, ease: EASE }}
    >
      <InteractiveTerminal />
    </motion.div>
  )
}

// ─── Main component ────────────────────────────────────────────────────────────
export function Skills() {
  const reduce     = useSafeReducedMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const inView     = useInView(sectionRef, { once: true, margin: '-100px' })
  const lang       = useLang()
  const categories = skillCategoriesByLang[lang]


  return (
    <section
      ref={sectionRef}
      id="habilidades"
      className="container mx-auto px-4 sm:px-6 py-16 md:py-24 overflow-hidden relative"
    >

      {/* ── Scan line — one-time vertical sweep ── */}
      {!reduce && (
        <motion.div
          className="absolute left-0 right-0 h-[2px] pointer-events-none z-10"
          style={{ background: 'color-mix(in oklch, var(--secondary) 30%, transparent)' }}
          initial={{ y: 0, opacity: 0.6 }}
          animate={inView ? { y: 1600, opacity: 0 } : {}}
          transition={{ duration: 1.2, ease: 'linear' }}
        />
      )}

      <div className="max-w-6xl mx-auto">

        <SectionHeading
          index="02"
          label={lang === 'en' ? 'Skills' : 'Habilidades'}
          title={lang === 'en' ? 'What I build with' : 'Con qué construyo'}
          description={lang === 'en'
            ? 'The tools and technologies I use every day to take a product from idea to production.'
            : 'Las herramientas y tecnologías que uso a diario para llevar un producto de la idea a producción.'}
          className="mb-16"
        />

        {/* ── Row 1: Frontend + Backend ── */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {categories.slice(0, 2).map((cat, i) => (
            <CategoryCard
              key={cat.category}
              category={cat}
              index={i}
              delay={i * 0.12}
              reduce={reduce}
            />
          ))}
        </div>

        {/* ── Row 2: Calidad + Herramientas + Terminal ── */}
        <div className="grid md:grid-cols-3 gap-6">
          {categories.slice(2, 4).map((cat, i) => (
            <CategoryCard
              key={cat.category}
              category={cat}
              index={i + 2}
              delay={(i + 2) * 0.12}
              reduce={reduce}
            />
          ))}
          <TerminalCard delay={4 * 0.12} reduce={reduce} />
        </div>

      </div>
    </section>
  )
}
