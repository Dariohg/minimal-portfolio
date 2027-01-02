'use client'

import { useEffect } from 'react'
import { useLang } from '@/lib/i18n'

// El <html lang> del layout raíz es "es"; en /en se corrige al cargar y al navegar
export function HtmlLang() {
  const lang = useLang()
  useEffect(() => { document.documentElement.lang = lang }, [lang])
  return null
}
