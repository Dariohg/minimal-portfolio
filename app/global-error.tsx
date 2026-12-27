'use client'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-background text-foreground">
        <div className="flex min-h-screen items-center justify-center px-6">
          <div className="w-full max-w-xl rounded-xl border border-border bg-card/80 p-6 text-center">
            <h2 className="text-2xl font-bold">Error crítico</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {error?.message || 'Algo salió mal al renderizar la aplicación.'}
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-5 inline-flex rounded-md border border-primary/30 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/10"
            >
              Reintentar
            </button>
          </div>
        </div>
      </body>
    </html>
  )
}
