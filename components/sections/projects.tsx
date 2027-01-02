'use client'

import { SectionHeading } from "@/components/ui/section-heading"
import Link from "next/link"
import { projectsByLang, type featuredProjects } from "@/data/projects"
import { useCopy, useLocalePath, useLang } from "@/lib/i18n"

const COPY = {
  es: {
    label: "Proyectos", titleA: "Construidos para impacto,", titleB: "no solo para demo.",
    description: "Proyectos personales donde llevo una idea de principio a fin: arquitectura, interfaz y lógica de negocio.",
    contribution: "Mi aporte", details: "Ver Detalles", all: "Ver Todos los Proyectos",
    code: (t: string) => `Código de ${t} en GitHub`, live: (t: string) => `Ver ${t} en vivo`,
  },
  en: {
    label: "Projects", titleA: "Built for impact,", titleB: "not just for demos.",
    description: "Personal projects where I take an idea from start to finish: architecture, interface and business logic.",
    contribution: "My contribution", details: "View Details", all: "View All Projects",
    code: (t: string) => `${t} source code on GitHub`, live: (t: string) => `See ${t} live`,
  },
}
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import { ArrowRight, Github, ExternalLink } from "lucide-react"
import { PhoneMockup } from "@/components/ui/phone-mockup"

type Project = (typeof featuredProjects)[number]

// Tres capturas en abanico; se abren un poco al pasar el mouse por la tarjeta
function PhoneFan({ project }: { project: Project }) {
  const [front, left, right] = project.screens ?? []
  if (!front) return null
  const side = "absolute top-1/2 w-[36%] max-w-[175px] transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]"

  return (
    <div className="relative mx-auto h-[400px] w-full max-w-[480px] sm:h-[470px]">
      {left && (
        <div className={`${side} left-1/2 -translate-x-[110%] -translate-y-[46%] -rotate-[8deg] group-hover:-translate-x-[122%] group-hover:-rotate-[11deg]`}>
          <PhoneMockup src={left.src} alt={`${project.title}: ${left.label}`} statusBar={left.statusBar} sizes="175px" />
        </div>
      )}
      {right && (
        <div className={`${side} left-1/2 translate-x-[10%] -translate-y-[46%] rotate-[8deg] group-hover:translate-x-[22%] group-hover:rotate-[11deg]`}>
          <PhoneMockup src={right.src} alt={`${project.title}: ${right.label}`} statusBar={right.statusBar} sizes="175px" />
        </div>
      )}
      <div className="absolute left-1/2 top-1/2 z-10 w-[42%] max-w-[205px] -translate-x-1/2 -translate-y-1/2 transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-y-[53%]">
        <PhoneMockup src={front.src} alt={`${project.title}: ${front.label}`} statusBar={front.statusBar} sizes="205px" />
      </div>
    </div>
  )
}

export function ProjectSplitCard({ project, index }: { project: Project; index: number }) {
  // Colores del tema: en oscuro son neón, en claro tinta (ver globals.css)
  const accent = (c: string) => ({
    text: `var(${c})`,
    border: `color-mix(in oklch, var(${c}) 55%, transparent)`,
    soft: `color-mix(in oklch, var(${c}) 22%, transparent)`,
    glow: `color-mix(in oklch, var(${c}) 16%, transparent)`,
    on: `var(${c}-foreground)`,
  })
  const accentColors = [accent("--secondary"), accent("--primary")]
  const a = accentColors[index % accentColors.length]
  const t = useCopy(COPY)
  const href = useLocalePath()
  const reverse = index % 2 !== 0
  // Sin capturas, la tarjeta va a una sola columna (sin panel lateral repetido)
  const hasScreens = Boolean(project.screens?.length)

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-20px" }}
      transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
      className="relative"
    >
      <article
        className="group relative isolate overflow-hidden rounded-[1.6rem] border bg-card/85 backdrop-blur-sm"
        style={{ borderColor: a.border }}
      >
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full blur-3xl"
          style={{ background: a.glow }}
          aria-hidden
        />
        <div
          className={`grid gap-0 ${hasScreens ? "md:grid-cols-2" : ""} ${hasScreens && reverse ? "md:[&>*:first-child]:order-2 md:[&>*:last-child]:order-1" : ""}`}
          style={{
            boxShadow: `var(--project-card-shadow), inset 0 0 0 1px ${a.soft}`,
          }}
        >
          <div className="relative flex flex-col justify-between gap-6 p-7 md:p-10 lg:p-12">
            <span
              className="pointer-events-none absolute bottom-0 right-4 text-[28vw] md:text-[11rem] font-bold leading-none font-[family-name:var(--font-caveat)]"
              style={{ color: a.glow }}
              aria-hidden
            >
              {String(index + 1).padStart(2, "0")}
            </span>

            <div className="relative z-10 flex items-center gap-3">
              <div className="h-px w-8 shrink-0" style={{ background: a.text }} />
              <span
                className="text-xs font-mono uppercase tracking-widest"
                style={{
                  color: a.text,
                  border: `1px solid ${a.border}`,
                  padding: "2px 9px",
                  borderRadius: "2px",
                }}
              >
                {project.category}
              </span>
            </div>

            <h3
              className="relative z-10 text-2xl sm:text-3xl xl:text-4xl font-semibold tracking-tight leading-tight"
              style={{ color: a.text }}
            >
              {project.title}
            </h3>

            <p className="relative z-10 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
              {project.description}
            </p>

            {!hasScreens && project.contribution && (
              <div className="relative z-10 max-w-3xl border-l-2 pl-4" style={{ borderColor: a.border }}>
                <p className="mb-1 font-mono text-xs uppercase tracking-widest" style={{ color: a.text }}>
                  {t.contribution}
                </p>
                <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
                  {project.contribution}
                </p>
              </div>
            )}

            <div className="relative z-10 flex flex-wrap gap-2">
              {project.stack.slice(0, 5).map((tech) => (
                <span
                  key={`${project.id}-${tech}`}
                  className="rounded-[3px] border px-3 py-1 text-xs uppercase tracking-wide text-muted-foreground"
                  style={{ borderColor: a.soft }}
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="relative z-10 flex flex-wrap items-center gap-3 pt-2">
              {/* Enlaces con estilo de botón (asChild): sin botones anidados dentro de enlaces */}
              <Button
                asChild
                className="h-11 rounded-md px-6 font-semibold"
                style={{
                  background: a.text,
                  color: a.on,
                  boxShadow: `0 0 0 1px ${a.border}, 0 0 24px ${a.glow}`,
                  transition: "transform 160ms var(--ease-zaun)",
                }}
              >
                <Link href={href(`/proyectos/${project.id}`)}>
                  {t.details}
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>

              {project.links.github && (
                <Button asChild variant="outline" size="icon" className="h-11 w-11 rounded-md" style={{ borderColor: a.border, color: a.text }}>
                  <a href={project.links.github} target="_blank" rel="noopener noreferrer" aria-label={t.code(project.title)}>
                    <Github className="w-4 h-4" />
                  </a>
                </Button>
              )}

              {project.links.live && (
                <Button asChild variant="outline" size="icon" className="h-11 w-11 rounded-md" style={{ borderColor: a.border, color: a.text }}>
                  <a href={project.links.live} target="_blank" rel="noopener noreferrer" aria-label={t.live(project.title)}>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </Button>
              )}
            </div>
          </div>

          {hasScreens && (
            <div
              className="relative min-h-[260px] md:min-h-full"
              style={{
                clipPath: reverse
                  ? "polygon(0 0, 100% 0, 92% 100%, 0 100%)"
                  : "polygon(8% 0, 100% 0, 100% 100%, 0 100%)",
                borderLeft: reverse ? "none" : `1px dashed ${a.soft}`,
                borderRight: reverse ? `1px dashed ${a.soft}` : "none",
              }}
            >
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: reverse
                    ? `linear-gradient(110deg, ${a.glow} 0%, transparent 58%)`
                    : `linear-gradient(250deg, ${a.glow} 0%, transparent 58%)`,
                }}
              />
              <div className="relative z-10 flex h-full items-center bg-muted/10 px-4 py-8 md:px-6">
                <PhoneFan project={project} />
              </div>
            </div>
          )}
        </div>
      </article>
    </motion.div>
  )
}

export function Projects() {
  const t = useCopy(COPY)
  const href = useLocalePath()
  const featured = projectsByLang[useLang()].filter((p) => p.featured)
  return (
    <section id="proyectos" className="relative overflow-hidden py-16 md:py-24">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-primary/20" />

      <div className="container mx-auto px-4 sm:px-6">
        <div className="mx-auto mb-12 max-w-6xl">
          <SectionHeading
            index="03"
            label={t.label}
            title={<>{t.titleA}<br />{t.titleB}</>}
            description={t.description}
          />
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6">
        <div className="mx-auto mt-12 flex max-w-6xl flex-col gap-10">
          {featured.map((project, i) => (
            <ProjectSplitCard key={project.id} project={project} index={i} />
          ))}
        </div>
      </div>

      <div className="pt-12 md:pt-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-20px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <Button asChild size="lg" className="text-base">
            <Link href={href("/proyectos")}>{t.all}</Link>
          </Button>
        </motion.div>
      </div>
    </section>
  )
}
