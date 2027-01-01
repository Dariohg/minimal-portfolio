import { Github, Linkedin, FileText, ArrowUp } from 'lucide-react'

function GraffitiX() {
  return (
    <svg viewBox="0 0 16 16" width="10" height="10" aria-hidden
      className="text-primary"
      style={{ opacity: 0.07, transform: 'rotate(-12deg)' }}
    >
      <line x1="0" y1="0" x2="16" y2="16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="16" y1="0" x2="0" y2="16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

const NAV = [
  { href: '#sobre-mi',    label: 'Sobre mí' },
  { href: '#habilidades', label: 'Habilidades' },
  { href: '#proyectos',   label: 'Proyectos' },
  { href: '#experiencia', label: 'Experiencia' },
  { href: '#educacion',   label: 'Educación' },
  { href: '#contacto',    label: 'Contacto' },
]

const PROFILES = [
  { href: 'https://github.com/Dariohg', icon: Github, label: 'GitHub' },
  { href: 'https://www.linkedin.com/in/rubén-dario-hernandez-gonzález-549bbb249/', icon: Linkedin, label: 'LinkedIn' },
]

const linkClass = 'text-muted-foreground hover:text-foreground transition-colors duration-200'

export function Footer() {
  return (
    <footer className="border-t border-border graffiti-bg relative">
      <div className="absolute bottom-3 right-4 pointer-events-none" aria-hidden>
        <GraffitiX />
      </div>

      <div className="container mx-auto px-4 sm:px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 md:flex-row md:items-start md:justify-between">

          {/* Marca */}
          <div className="space-y-2 text-center md:text-left">
            <a href="#inicio" className="font-[family-name:var(--font-caveat)] text-2xl font-bold logo-text">
              &lt;Dariohg/&gt;
            </a>
            <p className="text-sm text-muted-foreground">
              Darío Hernández · Desarrollador Front-End
            </p>
          </div>

          {/* Navegación */}
          <nav aria-label="Secciones" className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm md:max-w-sm md:justify-start">
            {NAV.map((l) => (
              <a key={l.href} href={l.href} className={linkClass}>{l.label}</a>
            ))}
          </nav>

          {/* Perfiles y CV */}
          <div className="flex items-center justify-center gap-4">
            {PROFILES.map(({ href, icon: Icon, label }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" className={linkClass} aria-label={label}>
                <Icon className="h-5 w-5" />
              </a>
            ))}
            <a href="/cv.pdf" download="CV-Ruben-Dario-Hernandez.pdf" className={`${linkClass} inline-flex items-center gap-1.5 text-sm`}>
              <FileText className="h-4 w-4" />
              CV
            </a>
          </div>
        </div>

        <div className="mx-auto mt-8 flex max-w-6xl flex-col items-center justify-between gap-3 border-t border-border/60 pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>
            © {new Date().getFullYear()} Darío Hernández
            <span className="mx-2 text-border" aria-hidden>·</span>
            <span className="font-mono">este sitio esconde algunas sorpresas</span>
          </p>
          <a href="#inicio" className={`${linkClass} inline-flex items-center gap-1`}>
            Volver arriba <ArrowUp className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </footer>
  )
}
