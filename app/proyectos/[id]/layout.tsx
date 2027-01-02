import type { Metadata } from 'next'
import { projects } from '@/data/projects'

export function generateStaticParams() {
  return projects.map((p) => ({ id: p.id }))
}

// Título y descripción propios de cada proyecto al compartir el enlace
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const project = projects.find((p) => p.id === id)
  if (!project) return {}
  const title = project.title
  const description = project.description
  return {
    title,
    description,
    alternates: { canonical: `/proyectos/${project.id}`, languages: { es: `/proyectos/${project.id}`, en: `/en/proyectos/${project.id}` } },
    openGraph: { title, description, url: `/proyectos/${project.id}` },
    twitter: { title, description },
  }
}

export default function ProyectoLayout({ children }: { children: React.ReactNode }) {
  return children
}
