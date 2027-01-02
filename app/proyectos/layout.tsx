import type { Metadata } from 'next'

// Las páginas de proyectos son componentes de cliente: sus metadatos viven en los layouts
export const metadata: Metadata = {
  title: 'Proyectos',
  description: 'Proyectos personales de Darío Hernández llevados de la idea a producción: apps móviles con Flutter, web con Next.js e IA.',
  alternates: { canonical: '/proyectos', languages: { es: '/proyectos', en: '/en/proyectos' } },
}

export default function ProyectosLayout({ children }: { children: React.ReactNode }) {
  return children
}
