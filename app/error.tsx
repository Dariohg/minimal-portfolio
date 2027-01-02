'use client'

import { useEffect } from 'react'
import { useLang } from '@/lib/i18n'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const en = useLang() === 'en'
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-6">
      <div className="w-full max-w-xl rounded-xl border border-border bg-card/80 p-6 text-center">
        <h2 className="text-2xl font-bold">{en ? 'Something went wrong' : 'Ocurrió un error'}</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {en ? 'Try reloading this section.' : 'Intenta recargar esta sección.'}
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-5 inline-flex rounded-md border border-primary/30 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/10"
        >
          {en ? 'Try again' : 'Reintentar'}
        </button>
      </div>
    </div>
  )
}
