'use client'

import { Doodles } from '@/components/ui/doodles'
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { skillCategories, skillCategoriesByLang } from '@/data/skills'
import { projectsByLang } from '@/data/projects'
import { experiencesByLang } from '@/data/experience'
import { useLang, localePath, type Lang } from '@/lib/i18n'
import { useLenis } from '@/components/smooth-scroll'
import { TerminalSnake } from '@/components/easter/terminal-snake'

// ─── Types ─────────────────────────────────────────────────────────────────────
type LineKind = 'input' | 'output' | 'error' | 'success' | 'muted'
interface Line { id: number; kind: LineKind; content: ReactNode }

// ─── Data ──────────────────────────────────────────────────────────────────────
const TOTAL_SKILLS = skillCategories.reduce((acc, cat) => acc + cat.skills.length, 0)

// Nombres de sección aceptados por "ir" (en ambos idiomas) → id de la sección
const SECTIONS: Record<string, string> = {
  inicio: 'inicio', home: 'inicio',
  sobre: 'sobre-mi', about: 'sobre-mi',
  habilidades: 'habilidades', skills: 'habilidades',
  proyectos: 'proyectos', projects: 'proyectos',
  experiencia: 'experiencia', experience: 'experiencia',
  educacion: 'educacion', education: 'educacion',
  contacto: 'contacto', contact: 'contacto',
}
const SECTION_NAMES: Record<Lang, string[]> = {
  es: ['inicio', 'sobre', 'habilidades', 'proyectos', 'experiencia', 'educacion', 'contacto'],
  en: ['home', 'about', 'skills', 'projects', 'experience', 'education', 'contact'],
}

// Cada comando tiene un id interno (el del switch) y el nombre que se muestra en cada idioma
const COMMANDS: { id: string; name: Record<Lang, string>; args?: Record<Lang, string>; desc: Record<Lang, string> }[] = [
  { id: 'help',        name: { es: 'help', en: 'help' }, desc: { es: 'muestra esta ayuda', en: 'show this help' } },
  { id: 'sobre',       name: { es: 'sobre', en: 'about' }, desc: { es: 'quién soy', en: 'who I am' } },
  { id: 'skills',      name: { es: 'skills', en: 'skills' }, args: { es: '[n]', en: '[n]' }, desc: { es: 'tecnologías por categoría', en: 'technologies by category' } },
  { id: 'proyectos',   name: { es: 'proyectos', en: 'projects' }, desc: { es: 'lista de proyectos', en: 'list of projects' } },
  { id: 'abrir',       name: { es: 'abrir', en: 'open' }, args: { es: '<n>', en: '<n>' }, desc: { es: 'abre el detalle de un proyecto', en: 'open a project' } },
  { id: 'experiencia', name: { es: 'experiencia', en: 'experience' }, desc: { es: 'trayectoria laboral', en: 'work history' } },
  { id: 'stats',       name: { es: 'stats', en: 'stats' }, desc: { es: 'métricas rápidas', en: 'quick metrics' } },
  { id: 'cv',          name: { es: 'cv', en: 'cv' }, desc: { es: 'descarga mi CV', en: 'download my CV' } },
  { id: 'contacto',    name: { es: 'contacto', en: 'contact' }, desc: { es: 'ir al formulario de contacto', en: 'go to the contact form' } },
  { id: 'ir',          name: { es: 'ir', en: 'goto' }, args: { es: '<sección>', en: '<section>' }, desc: { es: 'navega a una sección', en: 'jump to a section' } },
  { id: 'tema',        name: { es: 'tema', en: 'theme' }, desc: { es: 'cambia entre claro y oscuro', en: 'toggle light and dark' } },
  { id: 'snake',       name: { es: 'snake', en: 'snake' }, desc: { es: 'juega mientras lees mi stack', en: 'play while you read my stack' } },
  { id: 'clear',       name: { es: 'clear', en: 'clear' }, desc: { es: 'limpia la terminal', en: 'clear the terminal' } },
]

const ALIASES: Record<string, string> = {
  ayuda: 'help', '?': 'help',
  whoami: 'sobre', about: 'sobre',
  habilidades: 'skills',
  projects: 'proyectos', ls: 'proyectos',
  open: 'abrir',
  experience: 'experiencia',
  resume: 'cv', stats: 'stats',
  contact: 'contacto',
  cd: 'ir', goto: 'ir',
  theme: 'tema',
  limpiar: 'clear', cls: 'clear',
  play: 'snake', jugar: 'snake', juego: 'snake',
}

const QUICK_COMMANDS: Record<Lang, string[]> = {
  es: ['help', 'skills', 'proyectos', 'cv'],
  en: ['help', 'skills', 'projects', 'cv'],
}

// Quita acentos y mayúsculas para comparar comandos y argumentos
const normalize = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

// ─── Line helpers ──────────────────────────────────────────────────────────────
const Accent = ({ children }: { children: ReactNode }) => (
  <span className="text-secondary font-bold">{children}</span>
)
const Prompt = () => <span className="text-primary/70 select-none">{'>'}</span>

const bootLines = (lang: Lang): Omit<Line, 'id'>[] => lang === 'en'
  ? [
      { kind: 'muted',  content: '// OPERATING_SYSTEM.exe' },
      { kind: 'output', content: <>SUBJECT: <Accent>DARIOHG</Accent></> },
      { kind: 'output', content: <>SKILLS_DETECTED: <Accent>{TOTAL_SKILLS}</Accent></> },
      { kind: 'output', content: <>ARTEMIS_COMMITS: <Accent>560+</Accent></> },
      { kind: 'output', content: <>E2E_TESTS: <Accent>1,000+</Accent></> },
      { kind: 'success', content: 'STATUS: OPERATIONAL' },
      { kind: 'muted',  content: <>Type <Accent>help</Accent> or tap a command.</> },
    ]
  : [
      { kind: 'muted',  content: '// SISTEMA_OPERATIVO.exe' },
      { kind: 'output', content: <>SUJETO: <Accent>DARIOHG</Accent></> },
      { kind: 'output', content: <>SKILLS_DETECTADOS: <Accent>{TOTAL_SKILLS}</Accent></> },
      { kind: 'output', content: <>COMMITS_ARTEMIS: <Accent>560+</Accent></> },
      { kind: 'output', content: <>PRUEBAS_E2E: <Accent>1,000+</Accent></> },
      { kind: 'success', content: 'STATUS: OPERACIONAL' },
      { kind: 'muted',  content: <>Escribe <Accent>help</Accent> o toca un comando.</> },
    ]

// ─── Component ─────────────────────────────────────────────────────────────────
export function InteractiveTerminal() {
  const router    = useRouter()
  const { lenis } = useLenis()
  const lang      = useLang()
  const en        = lang === 'en'
  const projects  = projectsByLang[lang]
  const categories = skillCategoriesByLang[lang]
  const experiences = experiencesByLang[lang]
  const nextId    = useRef(bootLines(lang).length)
  const [lines, setLines]     = useState<Line[]>(() => bootLines(lang).map((l, id) => ({ ...l, id })))
  const [value, setValue]     = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [historyIdx, setHistoryIdx] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)
  const inputRef  = useRef<HTMLInputElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Mantiene visible la última línea sin mover la página
  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines])

  const print = (...items: [LineKind, ReactNode][]) =>
    setLines(prev => [...prev, ...items.map(([kind, content]) => ({ id: nextId.current++, kind, content }))])

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id)
    if (!el) return false
    if (lenis) lenis.scrollTo(el, { offset: -80 })
    else el.scrollIntoView({ behavior: 'smooth' })
    return true
  }

  const run = (raw: string) => {
    const trimmed = raw.trim()
    print(['input', trimmed])
    if (!trimmed) return

    const [first, ...rest] = trimmed.split(/\s+/)
    const cmd = ALIASES[normalize(first)] ?? normalize(first)
    const arg = normalize(rest.join(' '))

    switch (cmd) {
      case 'help':
        print(
          ['muted', en ? 'Available commands:' : 'Comandos disponibles:'],
          ...COMMANDS.map(c => ['output', (
            <><Accent>{c.name[lang]}</Accent>{c.args && <span className="text-muted-foreground"> {c.args[lang]}</span>}<span className="text-muted-foreground"> — {c.desc[lang]}</span></>
          )] as [LineKind, ReactNode]),
          ['muted', en ? 'Tip: press Tab to autocomplete and ↑/↓ for history.' : 'Tip: usa Tab para autocompletar y ↑/↓ para el historial.'],
        )
        break

      case 'sobre':
        print(
          ['output', <>Rubén Darío Hernández — <Accent>{en ? 'Frontend Developer' : 'Desarrollador Frontend'}</Accent></>],
          ['output', en ? 'Software Engineer · Tuxtla Gutiérrez, Chiapas, Mexico.' : 'Ingeniero en Software · Tuxtla Gutiérrez, Chiapas.'],
          ['output', en ? 'React, Next.js and TypeScript; mobile with Flutter.' : 'React, Next.js y TypeScript; móvil con Flutter.'],
        )
        break

      case 'skills': {
        if (arg) {
          const byIndex = Number(arg)
          const cat = Number.isInteger(byIndex) && byIndex >= 1
            ? categories[byIndex - 1]
            : categories.find(c => normalize(c.category).includes(arg))
          if (!cat) {
            print(['error', en ? `Category not found: ${rest.join(' ')}. Try "skills" to see the list.` : `Categoría no encontrada: ${rest.join(' ')}. Prueba "skills" para ver la lista.`])
            break
          }
          print(['muted', `// ${cat.category}`], ['output', cat.skills.map(s => s.name).join(' · ')])
          break
        }
        print(
          ...categories.map((c, i) => ['output', (
            <><span className="text-primary/80">[{i + 1}]</span> <Accent>{c.category}</Accent><span className="text-muted-foreground"> — {c.skills.length} {en ? 'technologies' : 'tecnologías'}</span></>
          )] as [LineKind, ReactNode]),
          ['muted', en ? 'Type "skills 1" to see a category.' : 'Escribe "skills 1" para ver una categoría.'],
        )
        break
      }

      case 'proyectos':
        print(
          ...projects.map((p, i) => ['output', (
            <><span className="text-primary/80">[{i + 1}]</span> <Accent>{p.title}</Accent><span className="text-muted-foreground"> — {p.stack.slice(0, 3).join(', ')}</span></>
          )] as [LineKind, ReactNode]),
          ['muted', en ? 'Type "open 1" to see the details.' : 'Escribe "abrir 1" para ver el detalle.'],
        )
        break

      case 'abrir': {
        const n = Number(arg)
        const project = Number.isInteger(n) && n >= 1
          ? projects[n - 1]
          : projects.find(p => normalize(p.title).includes(arg) || p.id === arg)
        if (!arg || !project) {
          print(['error', en ? 'Enter a valid project, for example "open 1".' : 'Indica un proyecto válido, por ejemplo "abrir 1".'])
          break
        }
        print(['success', `${en ? 'Opening' : 'Abriendo'} ${project.title}...`])
        router.push(localePath(`/proyectos/${project.id}`, lang))
        break
      }

      case 'experiencia':
        print(...experiences.flatMap(e => [
          ['output', <><Accent>{e.company}</Accent><span className="text-muted-foreground"> · {e.period}</span></>],
          ['muted', e.role],
        ] as [LineKind, ReactNode][]))
        break

      case 'stats':
        print(
          ['output', <>{en ? 'SKILLS_DETECTED' : 'SKILLS_DETECTADOS'}: <Accent>{TOTAL_SKILLS}</Accent></>],
          ['output', <>{en ? 'ARTEMIS_COMMITS' : 'COMMITS_ARTEMIS'}: <Accent>560+</Accent></>],
          ['output', <>{en ? 'E2E_TESTS' : 'PRUEBAS_E2E'}: <Accent>1,000+</Accent></>],
          ['output', <>{en ? 'PROJECTS' : 'PROYECTOS'}: <Accent>{projects.length}</Accent></>],
        )
        break

      case 'cv': {
        const a = document.createElement('a')
        a.href = '/cv.pdf'
        a.download = 'cv_ruben_hernandez.pdf'
        a.click()
        print(['success', `${en ? 'Downloading' : 'Descargando'} cv_ruben_hernandez.pdf...`])
        break
      }

      case 'contacto':
        scrollToSection('contacto')
        print(['success', en ? 'Opening communication channel...' : 'Abriendo canal de comunicación...'])
        break

      case 'ir': {
        const target = SECTIONS[arg] ?? Object.entries(SECTIONS).find(([k]) => k.startsWith(arg))?.[1]
        if (!arg || !target || !scrollToSection(target)) {
          print(['error', `${en ? 'Section not found. Options' : 'Sección no encontrada. Opciones'}: ${SECTION_NAMES[lang].join(', ')}.`])
          break
        }
        print(['success', `${en ? 'Going to' : 'Navegando a'} ${target}...`])
        break
      }

      case 'tema': {
        // Reutiliza el botón del header para que su icono y la transición queden sincronizados
        const toggle = document.querySelector<HTMLButtonElement>('button.sketch-circle')
        if (!toggle) { print(['error', en ? 'Could not change the theme.' : 'No se pudo cambiar el tema.']); break }
        const toDark = !document.documentElement.classList.contains('dark')
        toggle.click()
        print(['success', en ? `${toDark ? 'Dark' : 'Light'} theme on.` : `Tema ${toDark ? 'oscuro' : 'claro'} activado.`])
        break
      }

      case 'clear':
        setLines([])
        break

      case 'snake':
        print(['success', en ? 'Loading SNAKE.exe... eat as many technologies as you can.' : 'Cargando SNAKE.exe... come todas las tecnologías que puedas.'])
        inputRef.current?.blur()
        setPlaying(true)
        break

      case 'rm':
        print(
          ['error', en ? 'rm: permission denied.' : 'rm: permiso denegado.'],
          ['muted', en ? 'Forgot something at the start of the command?' : '¿Olvidaste algo al inicio del comando?'],
        )
        break

      case 'sudo':
        if (/^rm\s+-(rf|fr)\b/.test(arg)) {
          print(
            ['error', en ? 'Removing / ...' : 'Eliminando / ...'],
            ['error', en ? 'rm: deleting header, projects, experience...' : 'rm: borrando header, proyectos, experiencia...'],
          )
          inputRef.current?.blur()
          window.dispatchEvent(new Event('easter:crash'))
        } else if (arg.startsWith('contratar') || arg.startsWith('hire')) {
          print(['success', en ? 'Access granted. Excellent decision.' : 'Acceso concedido. Excelente decisión.'])
          scrollToSection('contacto')
        } else {
          print(
            ['error', en ? 'Permission denied: this incident will be reported.' : 'Permiso denegado: este incidente será reportado.'],
            ['muted', en ? 'Hint: try "sudo hire".' : 'Pista: prueba "sudo contratar".'],
          )
        }
        break

      default:
        print(['error', en ? `Command not found: ${first}. Type "help".` : `Comando no encontrado: ${first}. Escribe "help".`])
    }
  }

  const submit = (command: string) => {
    run(command)
    if (command.trim()) setHistory(prev => [...prev, command.trim()])
    setHistoryIdx(null)
    setValue('')
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      submit(value)
    } else if (e.key === 'ArrowUp') {
      if (!history.length) return
      e.preventDefault()
      const idx = historyIdx === null ? history.length - 1 : Math.max(0, historyIdx - 1)
      setHistoryIdx(idx)
      setValue(history[idx])
    } else if (e.key === 'ArrowDown') {
      if (historyIdx === null) return
      e.preventDefault()
      const idx = historyIdx + 1
      if (idx >= history.length) { setHistoryIdx(null); setValue(''); return }
      setHistoryIdx(idx)
      setValue(history[idx])
    } else if (e.key === 'Tab') {
      const partial = normalize(value)
      if (!partial || partial.includes(' ')) return
      e.preventDefault()
      const matches = COMMANDS.map(c => c.name[lang]).filter(n => n.startsWith(partial))
      if (matches.length === 1) setValue(matches[0] + ' ')
      else if (matches.length > 1) print(['muted', matches.join('  ')])
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault()
      setLines([])
    }
  }

  const lineClass: Record<LineKind, string> = {
    input:   'text-foreground',
    output:  'text-muted-foreground',
    error:   'text-[oklch(0.68_0.2_25)]',
    success: 'text-[oklch(0.70_0.20_145)]',
    muted:   'text-muted-foreground',
  }

  return (
    <div
      className="doodle-card doodle-card-alt p-5 h-full font-mono text-xs flex flex-col cursor-text"
      onClick={() => {
        // No robar el foco si el usuario está seleccionando texto
        if (!playing && !window.getSelection()?.toString()) inputRef.current?.focus({ preventScroll: true })
      }}
    >
      <Doodles variant={1} />
      <div className="flex items-center justify-between mb-2">
        <span className="text-secondary/80 tracking-wider">// TERMINAL</span>
        <span className="flex gap-1.5" aria-hidden>
          <span className="w-2 h-2 rounded-full bg-primary/50" />
          <span className="w-2 h-2 rounded-full bg-secondary/50" />
          <span className="w-2 h-2 rounded-full bg-[oklch(0.70_0.20_145)]/50" />
        </span>
      </div>
      <div className="text-border/40 mb-2 select-none">{'─'.repeat(22)}</div>

      {/* El historial tiene altura fija: los comandos largos no estiran la fila del grid */}
      <div className="relative flex-1 min-h-[180px]">
        {playing && (
          <div className="absolute inset-0 overflow-hidden">
            <TerminalSnake
              onExit={(score, best) => {
                setPlaying(false)
                print(
                  ['output', <>{en ? 'SNAKE.exe finished · score' : 'SNAKE.exe terminado · puntos'} <Accent>{score}</Accent> · {en ? 'best' : 'récord'} <Accent>{best}</Accent></>],
                  ['muted', en
                    ? (score >= 10 ? 'Learn a new stack that fast? Let\'s talk: type "contact".' : 'Type "snake" for another round.')
                    : (score >= 10 ? '¿Así de rápido aprendes un stack nuevo? Hablemos: escribe "contacto".' : 'Escribe "snake" para otra partida.')],
                )
                inputRef.current?.focus({ preventScroll: true })
              }}
            />
          </div>
        )}
        <div
          ref={scrollRef}
          className={`absolute inset-0 overflow-y-auto pr-1 space-y-1 [scrollbar-width:thin] ${playing ? 'invisible' : ''}`}
          data-lenis-prevent
          role="log"
          aria-live="polite"
          aria-label={en ? 'Terminal output' : 'Salida de la terminal'}
        >
          {lines.map(line => (
            <div key={line.id} className={`leading-relaxed break-words ${lineClass[line.kind]}`}>
              {line.kind === 'input' && <><Prompt />{' '}</>}
              {line.content}
            </div>
          ))}
        </div>
      </div>

      <form
        className="mt-2 flex items-center gap-2 border-t border-border/40 pt-2"
        onSubmit={e => { e.preventDefault(); submit(value) }}
      >
        <Prompt />
        <input
          ref={inputRef}
          value={value}
          onChange={e => { setValue(e.target.value); setHistoryIdx(null) }}
          onKeyDown={onKeyDown}
          // 16px en móvil: iOS hace zoom al enfocar inputs con texto más pequeño
          className="flex-1 min-w-0 bg-transparent outline-none text-base md:text-xs text-foreground placeholder:text-muted-foreground/70 caret-secondary"
          placeholder={en ? 'type a command...' : 'escribe un comando...'}
          aria-label={en ? 'Terminal command' : 'Comando de la terminal'}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="send"
          disabled={playing}
        />
      </form>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {QUICK_COMMANDS[lang].map(c => (
          <button
            key={c}
            type="button"
            onClick={e => { e.stopPropagation(); submit(c) }}
            className="px-2 py-0.5 border border-secondary/30 text-secondary/80 hover:bg-secondary/10 hover:text-secondary focus-visible:outline focus-visible:outline-1 focus-visible:outline-secondary transition-colors"
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  )
}
