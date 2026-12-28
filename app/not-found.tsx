import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-6">
      <div className="w-full max-w-xl rounded-xl border border-border bg-card/80 p-6 text-center">
        <h1 className="text-2xl font-bold">Página no encontrada</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          La ruta que intentas abrir no existe.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex rounded-md border border-primary/30 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/10"
        >
          Volver al inicio
        </Link>
      </div>
    </div>
  )
}
