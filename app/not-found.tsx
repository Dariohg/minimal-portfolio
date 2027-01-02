'use client'

import Link from 'next/link'
import { useLang, localePath } from '@/lib/i18n'

export default function NotFound() {
  const lang = useLang()
  const en = lang === 'en'
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-6">
      <div className="w-full max-w-xl rounded-xl border border-border bg-card/80 p-6 text-center">
        <h1 className="text-2xl font-bold">{en ? 'Page not found' : 'Página no encontrada'}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {en ? "The page you're trying to open doesn't exist." : 'La ruta que intentas abrir no existe.'}
        </p>
        <Link
          href={localePath('/', lang)}
          className="mt-5 inline-flex rounded-md border border-primary/30 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/10"
        >
          {en ? 'Back to home' : 'Volver al inicio'}
        </Link>
      </div>
    </div>
  )
}
