'use client'

import Link from "next/link"
import { Mail } from "lucide-react"
import { projects } from "@/data/projects"
import { Button } from "@/components/ui/button"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { SectionHeading } from "@/components/ui/section-heading"
import { ProjectSplitCard } from "@/components/sections/projects"

export default function ProyectosPage() {
  return (
    <div className="min-h-screen bg-background graffiti-bg">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="mx-auto max-w-6xl">

          <div className="pt-28 lg:pt-32">
            <Breadcrumbs items={[{ label: 'Inicio', href: '/' }, { label: 'Proyectos' }]} />
          </div>

          <SectionHeading
            as="h1"
            label="Archivo de proyectos"
            title="Todo lo que he construido"
            description="Cada proyecto completo, con su stack y capturas de la app funcionando. Entra al detalle para ver qué problema resuelve y qué hice en él."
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
              label="Contacto"
              title="¿Tienes un proyecto en mente?"
              description="Cuéntame qué quieres construir y vemos cómo hacerlo realidad."
              align="center"
              className="mb-8"
            />
            <Button asChild size="lg" className="sketch-border-heavy hextech-glow bg-primary font-semibold text-primary-foreground">
              <Link href="/#contacto">
                <Mail className="mr-2 h-4 w-4" />
                Hablemos
              </Link>
            </Button>
          </section>
        </div>
      </div>
    </div>
  )
}
