'use client'

import { usePathname } from 'next/navigation'

// Dos idiomas con rutas propias: español en la raíz y la versión en inglés bajo /en.
// El idioma se deduce de la URL, así que cualquier componente lo conoce sin un provider
export type Lang = 'es' | 'en'

export function langFromPath(pathname: string | null): Lang {
  return pathname === '/en' || pathname?.startsWith('/en/') ? 'en' : 'es'
}

export function useLang(): Lang {
  return langFromPath(usePathname())
}

/** Ruta en el idioma indicado: "/proyectos" → "/en/proyectos" */
export function localePath(path: string, lang: Lang) {
  if (lang === 'es') return path
  return path === '/' ? '/en' : `/en${path}`
}

/** La misma página en el otro idioma (para el selector ES/EN) */
export function switchLangPath(pathname: string, to: Lang) {
  const base = pathname.replace(/^\/en(?=\/|$)/, '') || '/'
  return localePath(base, to)
}

/** Enlaces internos en el idioma actual */
export function useLocalePath() {
  const lang = useLang()
  return (path: string) => localePath(path, lang)
}

/** Elige el texto del idioma actual: const t = useCopy(COPY) */
export function useCopy<T>(copy: Record<Lang, T>): T {
  return copy[useLang()]
}
