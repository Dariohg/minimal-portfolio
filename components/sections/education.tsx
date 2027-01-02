'use client'

import { Doodles } from '@/components/ui/doodles'
import { SectionHeading } from '@/components/ui/section-heading'
import { educationByLang } from '@/data/education'
import { useCopy, useLang } from '@/lib/i18n'

const COPY = {
  es: {
    label: 'Educación', title: 'Formación y credenciales',
    description: 'Mi formación académica, las certificaciones que respaldan lo que hago y los cursos con los que sigo aprendiendo.',
    formal: 'Educación Formal', certs: 'Cursos y credenciales', certsTag: '// INSIGNIAS DE MISIÓN COMPLETADA',
    view: 'Ver credencial', courses: 'Cursos Especializados', coursesTag: '// MÓDULOS DE ENTRENAMIENTO ADICIONAL',
  },
  en: {
    label: 'Education', title: 'Education and credentials',
    description: 'My academic background, the certifications that back what I do, and the courses I keep learning from.',
    formal: 'Formal Education', certs: 'Courses and credentials', certsTag: '// MISSION COMPLETE BADGES',
    view: 'View credential', courses: 'Specialized Courses', coursesTag: '// ADDITIONAL TRAINING MODULES',
  },
}
import { GraduationCap, Award, BookOpen, ExternalLink } from 'lucide-react'
import { CredlyBadgeModal } from '@/components/CredlyBadgeModal'

// ─── Helpers ───────────────────────────────────────────────────────────────────

function fmtPeriod(p: string) {
  // "2022 - 2025" → "//2022-2025"
  return '//' + p.replace(/\s*-\s*/g, '-')
}

// ─── Decorative X ──────────────────────────────────────────────────────────────
function GraffitiX() {
  return (
    <svg viewBox="0 0 16 16" width="20" height="20" aria-hidden
      className="text-primary"
      style={{ opacity: 0.07, transform: 'rotate(-12deg)' }}
    >
      <line x1="0" y1="0" x2="16" y2="16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="16" y1="0" x2="0" y2="16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

// ─── Component ─────────────────────────────────────────────────────────────────
export function Education() {
  const t = useCopy(COPY)
  const education = educationByLang[useLang()]
  const degrees        = education.filter((e) => e.type === 'degree')
  const certifications = education.filter((e) => e.type === 'certification')
  const courses        = education.filter((e) => e.type === 'course')

  return (
    <section
      id="educacion"
      className="container mx-auto px-4 sm:px-6 pt-16 md:pt-24 pb-10 md:pb-14 relative"
    >
      {/* Corner decoration */}
      <div className="absolute top-10 right-8 pointer-events-none" aria-hidden>
        <GraffitiX />
      </div>

      <div className="max-w-6xl mx-auto">

        <SectionHeading
          index="05"
          label={t.label}
          title={t.title}
          description={t.description}
          className="mb-16"
        />

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-16 relative">

          {/* ── LEFT COLUMN — sticky ── */}
          <div className="lg:w-1/3">
            <div className="sticky top-24 space-y-8">

              {/* Formación Base */}
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-1">
                  <GraduationCap className="w-4 h-4 text-secondary" />
                  <h3 className="font-bold uppercase tracking-wider text-sm text-primary/80">
                    {t.formal}
                  </h3>
                </div>

                {degrees.map((item, idx) => (
                  <div
                    key={idx}
                    className="doodle-card doodle-card-alt"
                  >
                    <Doodles variant={2} />
                    <div className="p-6">
                      <h4 className="font-semibold tracking-tight text-xl mb-1 neon-cyan">
                        {item.degree}
                      </h4>
                      <p className="text-sm font-medium text-foreground/80">{item.institution}</p>
                      <p className="text-xs font-mono text-primary/80 mt-2">
                        {fmtPeriod(item.period)}
                      </p>
                      {item.description && (
                        <p className="text-sm text-muted-foreground mt-3 leading-relaxed">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </div>

          {/* ── RIGHT COLUMN — scrollable ── */}
          <div className="lg:w-2/3 space-y-12">

            {/* Certificaciones */}
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Award className="w-4 h-4 text-secondary" />
                <h3 className="font-bold uppercase tracking-wider text-sm text-primary/80">
                  {t.certs}
                </h3>
              </div>
              <p className="text-xs font-mono text-primary/80 uppercase tracking-wider mb-5">
                {t.certsTag}
              </p>

              {/* graffiti-line after label */}
              <div className="graffiti-line mb-6" style={{ opacity: 0.3 }} />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {certifications.map((item, idx) => (
                  <div key={idx} className={`doodle-card flex flex-col gap-3 p-4 ${idx % 2 ? 'doodle-card-alt' : ''}`}>
                    <Doodles variant={idx} />
                    <div>
                      <h4 className="font-semibold text-base leading-snug tracking-tight text-foreground">
                        {item.degree}
                      </h4>
                      {item.description && (
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground line-clamp-2">
                          {item.description}
                        </p>
                      )}
                    </div>

                    {/* Emisor · año · enlace en una sola línea */}
                    <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2">
                      <span className="sketch-border text-xs text-secondary font-mono px-2 py-0.5">
                        {item.institution}
                      </span>
                      <span className="text-xs font-mono text-muted-foreground">
                        {item.period}
                      </span>
                      <span className="ml-auto">
                        {item.badgeId ? (
                          <CredlyBadgeModal
                            badgeId={item.badgeId}
                            degree={item.degree}
                            description={item.description}
                          />
                        ) : item.url ? (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                          >
                            {t.view} <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        ) : null}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cursos */}
            {courses.length > 0 && (
              <div>
                {/* graffiti-line separator before courses */}
                <div className="graffiti-line mb-8" style={{ opacity: 0.3 }} />

                <div className="flex items-center gap-2 mb-1">
                  <BookOpen className="w-4 h-4 text-accent" />
                  <h3 className="font-bold uppercase tracking-wider text-sm text-primary/80">
                    {t.courses}
                  </h3>
                </div>
                <p className="text-xs font-mono text-primary/80 uppercase tracking-wider mb-5">
                  {t.coursesTag}
                </p>

                <div className="grid grid-cols-1 gap-3">
                  {courses.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-4 bg-card/50 hover:bg-accent/5 transition-colors group"
                      style={{ border: '1px solid var(--border)' }}
                    >
                      <div className="flex items-start gap-2">
                        <span className="text-accent font-mono text-sm shrink-0 mt-0.5 group-hover:translate-x-1 transition-transform duration-200">
                          {'>'}
                        </span>
                        <div>
                          <h4 className="font-medium text-sm text-foreground">{item.degree}</h4>
                          <p className="text-xs text-muted-foreground">{item.institution}</p>
                        </div>
                      </div>
                      <span className="text-xs font-mono text-primary/80 bg-muted/50 px-2 py-0.5 shrink-0 ml-4">
                        {fmtPeriod(item.period)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </section>
  )
}
