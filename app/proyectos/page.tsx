'use client'

import Link from "next/link"
import { Mail } from "lucide-react"
import { projectsByLang } from "@/data/projects"
import { useCopy, useLang, useLocalePath } from "@/lib/i18n"

const COPY = {
  es: {
    home: "Inicio", crumb: "Proyectos", label: "Archivo de proyectos", title: "Todo lo que he construido",
    description: "Cada proyecto completo, con su stack y capturas de la app funcionando. Entra al detalle para ver qué problema resuelve y qué hice en él.",
    contactLabel: "Contacto", contactTitle: "¿Tienes un proyecto en mente?",
    contactDescription: "Cuéntame qué quieres construir y vemos cómo hacerlo realidad.", cta: "Hablemos",
  },
  en: {
    home: "Home", crumb: "Projects", label: "Project archive", title: "Everything I have built",
    description: "Every project in full, with its stack and screenshots of the working app. Open one to see the problem it solves and what I did.",
    contactLabel: "Contact", contactTitle: "Have a project in mind?",
    contactDescription: "Tell me what you want to build and let's make it happen.", cta: "Let's talk",
  },
}
import { Button } from "@/components/ui/button"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { SectionHeading } from "@/components/ui/section-heading"
import { ProjectSplitCard } from "@/components/sections/projects"

export default function ProyectosPage() {
  const t = useCopy(COPY)
  const href = useLocalePath()
  const projects = projectsByLang[useLang()]
  return (
    <div className="min-h-screen bg-background graffiti-bg">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="mx-auto max-w-6xl">

          <div className="pt-28 lg:pt-32">
            <Breadcrumbs items={[{ label: t.home, href: href('/') }, { label: t.crumb }]} />
          </div>

          <SectionHeading
            as="h1"
            label={t.label}
            title={t.title}
            description={t.description}
            className="pb-12 pt-10"
          />

          <div className="flex flex-col gap-10">
            {projects.map((project, i) => (
              <ProjectSplitCard key={project.id} project={project} index={i} />
            ))}
          </div>

          {/* Cierre: invitación a contactar */}
          <section className="py-24 text-center md:py-32">
            <SectionHeading
              label={t.contactLabel}
              title={t.contactTitle}
              description={t.contactDescription}
              align="center"
              className="mb-8"
            />
            <Button asChild size="lg" className="sketch-border-heavy hextech-glow bg-primary font-semibold text-primary-foreground">
              <Link href={`${href('/')}#contacto`}>
                <Mail className="mr-2 h-4 w-4" />
                {t.cta}
              </Link>
            </Button>
          </section>
        </div>
      </div>
    </div>
  )
}
