import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Personal projects by Darío Hernández taken from idea to production: mobile apps with Flutter, web with Next.js, and AI.',
  alternates: { canonical: '/en/proyectos', languages: { es: '/proyectos', en: '/en/proyectos' } },
}

export default function ProjectsLayout({ children }: { children: React.ReactNode }) {
  return children
}
