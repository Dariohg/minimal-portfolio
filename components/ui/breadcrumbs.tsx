import Link from "next/link"
import { useLang } from '@/lib/i18n'

interface Crumb {
  label: string
  /** Sin href es la página actual */
  href?: string
}

// Ruta de navegación bajo el header: dice dónde estás y deja volver a cualquier nivel
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label={useLang() === 'en' ? 'Breadcrumb' : 'Ruta de navegación'} className="font-mono text-xs uppercase tracking-[0.15em]">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center gap-2">
            {i > 0 && <span className="text-muted-foreground/60" aria-hidden>/</span>}
            {item.href ? (
              <Link href={item.href} className="text-muted-foreground transition-colors hover:text-secondary">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="max-w-[16rem] truncate text-secondary">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
