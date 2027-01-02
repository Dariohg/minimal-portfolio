import { MetadataRoute } from 'next'
import { projects } from '@/data/projects'
import { SITE_URL } from '@/lib/site'

// Cada página en español y su versión en inglés (/en), enlazadas entre sí
const page = (path: string, priority: number, changeFrequency: 'weekly' | 'monthly') => {
  const es = `${SITE_URL}${path === '/' ? '' : path}`
  const en = `${SITE_URL}/en${path === '/' ? '' : path}`
  const languages = { es, en }
  return [
    { url: es, lastModified: new Date(), changeFrequency, priority, alternates: { languages } },
    { url: en, lastModified: new Date(), changeFrequency, priority: priority * 0.9, alternates: { languages } },
  ]
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...page('/', 1.0, 'weekly'),
    ...page('/proyectos', 0.9, 'weekly'),
    ...projects.flatMap((p) => page(`/proyectos/${p.id}`, 0.7, 'monthly')),
  ]
}
