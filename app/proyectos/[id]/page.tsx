'use client'

import Image from "next/image"
import Link from "next/link"
import { notFound, useParams } from "next/navigation"
import { motion } from "framer-motion"
import { ArrowLeft, ArrowRight, ExternalLink, Github } from "lucide-react"
import { projectsByLang } from "@/data/projects"
import { useCopy, useLang, useLocalePath } from "@/lib/i18n"

const COPY = {
  es: {
    home: "Inicio", projects: "Proyectos", live: "Ver sitio en vivo", demo: "Ver demo", code: "Ver código",
    about: "De qué trata", stack: "Tecnologías", contribution: "Mi contribución",
    others: "Otros proyectos", prev: "Anterior", next: "Siguiente",
  },
  en: {
    home: "Home", projects: "Projects", live: "View live site", demo: "View demo", code: "View code",
    about: "What it is", stack: "Technologies", contribution: "My contribution",
    others: "Other projects", prev: "Previous", next: "Next",
  },
}
import { Button } from "@/components/ui/button"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Doodles } from "@/components/ui/doodles"
import { ProjectGallery } from "@/components/ui/project-gallery"
import { SectionHeading } from "@/components/ui/section-heading"

const EASE = [0.16, 1, 0.3, 1] as const

// Aparición al entrar en pantalla, igual que en la página principal
function Reveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

function InfoCard({ title, variant, children }: { title: string; variant: number; children: React.ReactNode }) {
  return (
    <div className={`doodle-card p-6 md:p-8 ${variant % 2 ? 'doodle-card-alt' : ''}`}>
      <Doodles variant={variant} />
      <h2 className="mb-4 text-lg font-semibold tracking-tight sm:text-xl">{title}</h2>
      {children}
    </div>
  )
}

export default function ProyectoDetallePage() {
  const { id } = useParams<{ id: string }>()
  const t = useCopy(COPY)
  const href = useLocalePath()
  const projects = projectsByLang[useLang()]
  const index = projects.findIndex((p) => p.id === id)
  if (index === -1) notFound()

  const project = projects[index]
  const prev = projects[(index - 1 + projects.length) % projects.length]
  const next = projects[(index + 1) % projects.length]
  const liveUrl = project.links.live || project.links.demo

  return (
    <div className="min-h-screen bg-background graffiti-bg">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="mx-auto max-w-4xl">

          <div className="pt-28 lg:pt-32">
            <Breadcrumbs
              items={[
                { label: t.home, href: href('/') },
                { label: t.projects, href: href('/proyectos') },
                { label: project.title.split(':')[0] },
              ]}
            />
          </div>

          <SectionHeading
            as="h1"
            label={project.category}
            title={project.title}
            description={project.description}
            className="pb-10 pt-10"
          />

          {/* Capturas de la app */}
          {project.screens?.length ? (
            <Reveal>
              <ProjectGallery screens={project.screens} title={project.title} />
            </Reveal>
          ) : project.image && typeof project.image === 'string' ? (
            <Reveal>
              <div className="doodle-card overflow-hidden">
                <Image src={project.image} alt={project.title} width={1200} height={675} className="h-auto w-full" priority />
              </div>
            </Reveal>
          ) : null}

          {/* Enlaces */}
          {(liveUrl || project.links.github) && (
            <Reveal>
              <div className="mt-10 flex flex-wrap gap-3">
                {liveUrl && (
                  <Button asChild className="h-11 px-6 font-semibold">
                    <a href={liveUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="mr-2 h-4 w-4" />
                      {project.links.live ? t.live : t.demo}
                    </a>
                  </Button>
                )}
                {project.links.github && (
                  <Button asChild variant="outline" className="h-11 border-border bg-transparent px-6 hover:border-secondary hover:bg-transparent hover:text-secondary dark:border-border dark:bg-transparent">
                    <a href={project.links.github} target="_blank" rel="noopener noreferrer">
                      <Github className="mr-2 h-4 w-4" />
                      {t.code}
                    </a>
                  </Button>
                )}
              </div>
            </Reveal>
          )}

          {/* Detalle */}
          <div className="mt-12 flex flex-col gap-6">
            <Reveal>
              <InfoCard title={t.about} variant={0}>
                <p className="leading-relaxed text-muted-foreground">{project.longDescription}</p>
              </InfoCard>
            </Reveal>

            <Reveal delay={0.05}>
              <InfoCard title={t.stack} variant={1}>
                <ul className="flex flex-wrap gap-2">
                  {project.stack.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-[3px] border border-border px-3 py-1 font-mono text-xs uppercase tracking-wide text-muted-foreground"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </InfoCard>
            </Reveal>

            {project.contribution && (
              <Reveal delay={0.1}>
                <InfoCard title={t.contribution} variant={2}>
                  <p className="leading-relaxed text-muted-foreground">{project.contribution}</p>
                </InfoCard>
              </Reveal>
            )}
          </div>

          {/* Navegación entre proyectos */}
          {projects.length > 1 && (
            <nav aria-label={t.others} className="mt-16 grid gap-4 border-t border-border pb-24 pt-10 sm:grid-cols-2">
              <Link href={href(`/proyectos/${prev.id}`)} className="group rounded-md p-3 transition-colors hover:bg-card">
                <span className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-secondary">
                  <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" /> {t.prev}
                </span>
                <span className="mt-1 block font-semibold tracking-tight text-foreground group-hover:text-primary">{prev.title}</span>
              </Link>
              <Link href={href(`/proyectos/${next.id}`)} className="group rounded-md p-3 text-right transition-colors hover:bg-card">
                <span className="flex items-center justify-end gap-1.5 font-mono text-xs uppercase tracking-widest text-secondary">
                  {t.next} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="mt-1 block font-semibold tracking-tight text-foreground group-hover:text-primary">{next.title}</span>
              </Link>
            </nav>
          )}
        </div>
      </div>
    </div>
  )
}
