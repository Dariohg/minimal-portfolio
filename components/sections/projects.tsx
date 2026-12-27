'use client'

import Link from "next/link"
import { featuredProjects } from "@/data/projects"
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

function ProjectSplitCard({ project, index }: { project: Project; index: number }) {
  const accentColors = [
    {
      text: "oklch(0.65 0.25 195)",
      border: "oklch(0.65 0.25 195 / 0.55)",
      glow: "oklch(0.65 0.25 195 / 0.16)",
    },
    {
      text: "oklch(0.72 0.28 320)",
      border: "oklch(0.72 0.28 320 / 0.55)",
      glow: "oklch(0.72 0.28 320 / 0.16)",
    },
  ]
  const a = accentColors[index % accentColors.length]
  const reverse = index % 2 !== 0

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
          className={`grid gap-0 md:grid-cols-2 ${reverse ? "md:[&>*:first-child]:order-2 md:[&>*:last-child]:order-1" : ""}`}
          style={{
            boxShadow: `0 24px 56px oklch(0 0 0 / 0.35), inset 0 0 0 1px ${a.border.replace("0.55)", "0.2)")}`,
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
              className="relative z-10 text-3xl sm:text-4xl xl:text-5xl font-bold leading-[0.95] font-[family-name:var(--font-caveat)]"
              style={{ color: a.text }}
            >
              {project.title}
            </h3>

            <p className="relative z-10 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
              {project.description}
            </p>

            <div className="relative z-10 flex flex-wrap gap-2">
              {project.stack.slice(0, 5).map((tech) => (
                <span
                  key={`${project.id}-${tech}`}
                  className="rounded-[3px] border px-3 py-1 text-xs uppercase tracking-wide text-muted-foreground"
                  style={{ borderColor: a.border.replace("0.55)", "0.24)") }}
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="relative z-10 flex flex-wrap items-center gap-3 pt-2">
              <Link href={`/proyectos/${project.id}`}>
                <Button
                  className="h-11 rounded-md px-6 font-semibold"
                  style={{
                    background: a.text,
                    color: "oklch(0.08 0.02 280)",
                    boxShadow: `0 0 0 1px ${a.border}, 0 0 24px ${a.glow}`,
                    transition: "transform 160ms var(--ease-zaun)",
                  }}
                >
                  Ver Detalles
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>

              {project.links.github && (
                <a href={project.links.github} target="_blank" rel="noopener noreferrer">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-11 w-11 rounded-md"
                    style={{ borderColor: a.border, color: a.text }}
                  >
                    <Github className="w-4 h-4" />
                  </Button>
                </a>
              )}

              {project.links.live && (
                <a href={project.links.live} target="_blank" rel="noopener noreferrer">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-11 w-11 rounded-md"
                    style={{ borderColor: a.border, color: a.text }}
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </a>
              )}
            </div>
          </div>

          <div
            className="relative min-h-[260px] md:min-h-full"
            style={{
              clipPath: reverse
                ? "polygon(0 0, 100% 0, 92% 100%, 0 100%)"
                : "polygon(8% 0, 100% 0, 100% 100%, 0 100%)",
              borderLeft: reverse ? "none" : `1px dashed ${a.border.replace("0.55)", "0.2)")}`,
              borderRight: reverse ? `1px dashed ${a.border.replace("0.55)", "0.2)")}` : "none",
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
            {project.screens?.length ? (
              <div className="relative z-10 flex h-full items-center bg-muted/10 px-4 py-8 md:px-6">
                <PhoneFan project={project} />
              </div>
            ) : (
              <div className="relative z-10 flex h-full flex-col justify-between gap-6 bg-muted/10 p-7 md:p-10">
                <div className="space-y-3">
                  <span
                    className="inline-flex rounded-[3px] border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em]"
                    style={{ color: a.text, borderColor: a.border }}
                  >
                    Resumen Técnico
                  </span>
                  <h4 className="text-2xl font-[family-name:var(--font-caveat)] leading-tight" style={{ color: a.text }}>
                    {project.title}
                  </h4>
                  <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
                    {project.contribution}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {project.stack.map((tech) => (
                      <span
                        key={`${project.id}-split-${tech}`}
                        className="rounded-[3px] border px-2.5 py-1 text-[10px] uppercase tracking-wide text-muted-foreground"
                        style={{ borderColor: a.border.replace("0.55)", "0.2)") }}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </article>
    </motion.div>
  )
}

export function Projects() {
  return (
    <section id="proyectos" className="relative overflow-hidden py-24 md:py-28">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-primary/20" />

      <div className="container mx-auto px-4 sm:px-6">
        <div className="mx-auto mb-12 max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20px" }}
            transition={{ duration: 0.55, ease: [0.23, 1, 0.32, 1] }}
            className="space-y-4"
          >
            <span className="inline-flex rounded-full border border-primary/25 px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.26em] text-primary/80">
              Proyectos
            </span>
            <h2 className="text-balance text-4xl font-bold leading-[0.9] font-[family-name:var(--font-caveat)] text-foreground sm:text-5xl md:text-6xl">
              Construidos para impacto,
              <br />
              no solo para demo.
            </h2>
            <p className="max-w-2xl text-base text-muted-foreground md:text-lg">
              Proyectos personales donde llevo una idea de principio a fin: arquitectura, interfaz y lógica de negocio.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="mx-auto mt-12 flex w-full max-w-7xl flex-col gap-10 px-4 sm:px-6 lg:px-10">
        {featuredProjects.map((project, i) => (
          <ProjectSplitCard key={project.id} project={project} index={i} />
        ))}
      </div>

      <div className="pb-6 pt-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-20px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <Link href="/proyectos">
            <Button size="lg" className="text-lg font-[family-name:var(--font-caveat)]">
              Ver Todos los Proyectos
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  )
}
