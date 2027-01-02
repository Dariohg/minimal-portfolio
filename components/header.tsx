"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Moon, Sun } from "lucide-react"
import { Magnetic } from "@/components/ui/magnetic"
import { useThemeTransition } from "@/components/ui/theme-transition"
import BubbleMenu from "@/components/ui/bubble-menu"
import type { BubbleMenuItem } from "@/components/ui/bubble-menu"
import { useLang, localePath, switchLangPath } from "@/lib/i18n"

const SECTIONS = ["inicio", "sobre-mi", "habilidades", "proyectos", "experiencia", "educacion", "contacto"] as const

const COPY = {
  es: {
    labels: ["Inicio", "Sobre mí", "Habilidades", "Proyectos", "Experiencia", "Educación", "Contacto"],
    toLight: "Cambiar a modo claro", toDark: "Cambiar a modo oscuro",
    switchLabel: "Read in English", switchText: "EN", menu: "Abrir menú",
  },
  en: {
    labels: ["Home", "About", "Skills", "Projects", "Experience", "Education", "Contact"],
    toLight: "Switch to light mode", toDark: "Switch to dark mode",
    switchLabel: "Ver en español", switchText: "ES", menu: "Toggle navigation",
  },
}

const BUBBLE_STYLES = [
  { rotation: -3, hoverStyles: { bgColor: 'oklch(0.42 0.18 195 / 0.15)', textColor: 'oklch(0.72 0.28 195)' } },
  { rotation:  2, hoverStyles: { bgColor: 'oklch(0.48 0.22 320 / 0.15)', textColor: 'oklch(0.72 0.28 320)' } },
  { rotation: -2, hoverStyles: { bgColor: 'oklch(0.40 0.16 285 / 0.15)', textColor: 'oklch(0.65 0.25 285)' } },
  { rotation:  3, hoverStyles: { bgColor: 'oklch(0.42 0.18 195 / 0.15)', textColor: 'oklch(0.72 0.28 195)' } },
  { rotation: -2, hoverStyles: { bgColor: 'oklch(0.48 0.22 320 / 0.15)', textColor: 'oklch(0.72 0.28 320)' } },
  { rotation:  2, hoverStyles: { bgColor: 'oklch(0.40 0.16 285 / 0.15)', textColor: 'oklch(0.65 0.25 285)' } },
  { rotation: -3, hoverStyles: { bgColor: 'oklch(0.48 0.22 320 / 0.15)', textColor: 'oklch(0.72 0.28 320)' } },
]

export function Header() {
  const [isDark, setIsDark] = useState(true)
  const [isScrolled, setIsScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState('')
  const { triggerTransition } = useThemeTransition()
  const pathname = usePathname()
  const router   = useRouter()
  const lang     = useLang()
  const t        = COPY[lang]
  const home     = localePath('/', lang)
  const isHome   = pathname === home
  // Fuera de la página principal, los enlaces llevan a "/#seccion" (o "/en#seccion")
  const toSection = (hash: string) => (isHome ? hash : `${home}${hash}`)
  const otherLang = lang === 'es' ? 'en' : 'es'

  const navLinks = SECTIONS.map((id, i) => ({ href: `#${id}`, label: t.labels[i] }))
  const bubbleItems: BubbleMenuItem[] = SECTIONS.map((id, i) => ({ href: `#${id}`, label: t.labels[i], ...BUBBLE_STYLES[i] }))

  useEffect(() => {
    const isDarkMode = document.documentElement.classList.contains("dark")
    setIsDark(isDarkMode)

    const handleScroll = () => setIsScrolled(window.scrollY > 50)
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    // En /proyectos y en el detalle de un proyecto, la sección activa es Proyectos
    if (!isHome) {
      setActiveSection(pathname.startsWith(localePath('/proyectos', lang)) ? 'proyectos' : '')
      return
    }
    const sections = navLinks.map(l => l.href.replace('#', ''))
    const observers = sections.map(id => {
      const el = document.getElementById(id)
      if (!el) return null
      const obs = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActiveSection(id) },
        { threshold: 0.3 }
      )
      obs.observe(el)
      return obs
    })
    return () => observers.forEach(o => o?.disconnect())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHome, pathname])

  // Easter egg: muchos cambios de tema seguidos "funden" la luz
  const themeClicks = useRef<number[]>([])

  const toggleTheme = () => {
    const now = Date.now()
    themeClicks.current = [...themeClicks.current.filter((t) => now - t < 2500), now]
    if (themeClicks.current.length >= 6) {
      themeClicks.current = []
      window.dispatchEvent(new Event('easter:lights-out'))
    }
    const next = !isDark
    triggerTransition(next, () => {
      document.documentElement.classList.toggle("dark")
      try { localStorage.setItem('theme', next ? 'dark' : 'light') } catch {}
      setIsDark(next)
    })
  }

  const handleBubbleItemClick = (item: BubbleMenuItem) => {
    const id = item.href.replace('#', '')
    const el = isHome ? document.getElementById(id) : null
    if (el) el.scrollIntoView({ behavior: 'smooth' })
    else router.push(`${home}${item.href}`)
  }

  return (
    <>
      {/* ── Desktop header ── */}
      <header
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-300 hidden lg:block"
        style={{ willChange: 'transform' }}
      >
        <div
          className={`transition-all duration-300 ${
            isScrolled
              ? 'bg-background/95 backdrop-blur-md'
              : 'bg-background'
          }`}
          style={{
            borderBottom: `1px solid ${isScrolled
              ? isDark ? 'oklch(0.72 0.28 320 / 0.25)' : 'oklch(0.48 0.22 320 / 0.18)'
              : 'var(--border)'}`,
            boxShadow: isScrolled
              ? isDark
                ? '0 1px 0 0 oklch(0.72 0.28 320 / 0.1), 0 4px 12px 0 oklch(0.08 0.02 280 / 0.8)'
                : '0 2px 20px 0 oklch(0.48 0.22 320 / 0.07)'
              : 'none',
            transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
          }}
        >
          <nav className="container mx-auto px-4 sm:px-6 py-4">
            <div className="flex items-center justify-between">
              {/* Logo */}
              <Link
                href={isHome ? '#inicio' : home}
                className="text-xl sm:text-2xl font-bold tracking-tight font-[family-name:var(--font-caveat)] hover:scale-110 transition-all duration-300 logo-text"
              >
                {"<Dariohg/>"}
              </Link>

              {/* Desktop nav links + theme toggle */}
              <div className="flex items-center gap-6">
                {navLinks.map((link) => {
                  const sectionId = link.href.replace('#', '')
                  const isActive = activeSection === sectionId
                  return (
                    <Magnetic key={link.href}>
                      <Link
                        href={toSection(link.href)}
                        className={`text-sm transition-all duration-300 relative group hover:scale-110 ${
                          isActive
                            ? 'text-secondary'
                            : 'text-muted-foreground hover:text-secondary'
                        }`}
                      >
                        {link.label}
                        <span
                          className={`absolute -bottom-1 left-0 h-0.5 bg-secondary transition-all duration-300 ${
                            isActive ? 'w-full' : 'w-0 group-hover:w-full'
                          }`}
                        />
                      </Link>
                    </Magnetic>
                  )
                })}

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleTheme}
                  className="ml-2 sketch-circle hextech-glow hover:rotate-180 transition-all duration-500"
                  aria-label={isDark ? t.toLight : t.toDark}
                >
                  {isDark
                    ? <Sun className="h-4 w-4 text-secondary" />
                    : <Moon className="h-4 w-4 text-primary" />
                  }
                </Button>
                <Link
                  href={switchLangPath(pathname, otherLang)}
                  hrefLang={otherLang}
                  aria-label={t.switchLabel}
                  className="-ml-2 font-mono text-xs tracking-widest text-muted-foreground transition-colors hover:text-secondary"
                >
                  {t.switchText}
                </Link>
              </div>
            </div>
          </nav>
        </div>
      </header>

      {/* ── Mobile BubbleMenu ── */}
      <div className="block lg:hidden">
        <BubbleMenu
          logo={
            <div className="flex items-center gap-3">
              <span className="text-lg font-bold font-[family-name:var(--font-caveat)] logo-text">
                {"<Dariohg/>"}
              </span>
              <button
                type="button"
                onClick={toggleTheme}
                className="flex items-center justify-center w-8 h-8 rounded-full transition-all duration-300 hover:rotate-180"
                style={{ background: 'color-mix(in oklch, var(--primary) 10%, transparent)' }}
                aria-label={isDark ? t.toLight : t.toDark}
              >
                {isDark
                  ? <Sun className="h-3.5 w-3.5 text-secondary" />
                  : <Moon className="h-3.5 w-3.5 text-primary" />
                }
              </button>
              <Link
                href={switchLangPath(pathname, otherLang)}
                hrefLang={otherLang}
                aria-label={t.switchLabel}
                className="font-mono text-xs tracking-widest text-muted-foreground"
              >
                {t.switchText}
              </Link>
            </div>
          }
          items={bubbleItems}
          menuAriaLabel={t.menu}
          menuBg="var(--card)"
          menuContentColor="var(--foreground)"
          useFixedPosition={true}
          activeHref={activeSection ? `#${activeSection}` : undefined}
          onItemClick={handleBubbleItemClick}
        />
      </div>
    </>
  )
}
