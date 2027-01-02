import type { Metadata } from 'next'
import { projectsEn } from '@/data/projects'

export function generateStaticParams() {
  return projectsEn.map((p) => ({ id: p.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const project = projectsEn.find((p) => p.id === id)
  if (!project) return {}
  const { title, description } = project
  return {
    title,
    description,
    alternates: { canonical: `/en/proyectos/${id}`, languages: { es: `/proyectos/${id}`, en: `/en/proyectos/${id}` } },
    openGraph: { title, description, url: `/en/proyectos/${id}`, locale: 'en_US' },
    twitter: { title, description },
  }
}

export default function ProjectLayout({ children }: { children: React.ReactNode }) {
  return children
}
