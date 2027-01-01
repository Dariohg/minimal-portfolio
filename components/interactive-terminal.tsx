'use client'

import { Doodles } from '@/components/ui/doodles'
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { skillCategories } from '@/data/skills'
import { projects } from '@/data/projects'
import { experiences } from '@/data/experience'
import { useLenis } from '@/components/smooth-scroll'
import { TerminalSnake } from '@/components/easter/terminal-snake'

// ─── Types ─────────────────────────────────────────────────────────────────────
type LineKind = 'input' | 'output' | 'error' | 'success' | 'muted'
interface Line { id: number; kind: LineKind; content: ReactNode }

// ─── Data ──────────────────────────────────────────────────────────────────────
const TOTAL_SKILLS = skillCategories.reduce((acc, cat) => acc + cat.skills.length, 0)

const SECTIONS: Record<string, string> = {
  inicio: 'inicio',
  sobre: 'sobre-mi',
  habilidades: 'habilidades',
  proyectos: 'proyectos',
  experiencia: 'experiencia',
  educacion: 'educacion',
  contacto: 'contacto',
}

const COMMANDS: { name: string; args?: string; desc: string }[] = [
  { name: 'help',        desc: 'muestra esta ayuda' },
  { name: 'sobre',       desc: 'quién soy' },
  { name: 'skills',      args: '[n]', desc: 'tecnologías por categoría' },
  { name: 'proyectos',   desc: 'lista de proyectos' },
  { name: 'abrir',       args: '<n>', desc: 'abre el detalle de un proyecto' },
  { name: 'experiencia', desc: 'trayectoria laboral' },
  { name: 'stats',       desc: 'métricas rápidas' },
  { name: 'cv',          desc: 'descarga mi CV' },
  { name: 'contacto',    desc: 'ir al formulario de contacto' },
  { name: 'ir',          args: '<sección>', desc: 'navega a una sección' },
  { name: 'tema',        desc: 'cambia entre claro y oscuro' },
  { name: 'snake',       desc: 'juega mientras lees mi stack' },
  { name: 'clear',       desc: 'limpia la terminal' },
]

const ALIASES: Record<string, string> = {
  ayuda: 'help', '?': 'help',
  whoami: 'sobre', about: 'sobre',
  habilidades: 'skills',
  projects: 'proyectos', ls: 'proyectos',
  open: 'abrir',
  experience: 'experiencia',
  resume: 'cv',
  contact: 'contacto',
  cd: 'ir', goto: 'ir',
  theme: 'tema',
  limpiar: 'clear', cls: 'clear',
  play: 'snake', jugar: 'snake', juego: 'snake',
}

const QUICK_COMMANDS = ['help', 'skills', 'proyectos', 'cv']

// Quita acentos y mayúsculas para comparar comandos y argumentos
const normalize = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

// ─── Line helpers ──────────────────────────────────────────────────────────────
const Accent = ({ children }: { children: ReactNode }) => (
  <span className="text-secondary font-bold">{children}</span>
)
const Prompt = () => <span className="text-primary/70 select-none">{'>'}</span>

const BOOT_LINES: Omit<Line, 'id'>[] = [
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
  const nextId    = useRef(BOOT_LINES.length)
  const [lines, setLines]     = useState<Line[]>(() => BOOT_LINES.map((l, id) => ({ ...l, id })))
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
          ['muted', 'Comandos disponibles:'],
          ...COMMANDS.map(c => ['output', (
            <><Accent>{c.name}</Accent>{c.args && <span className="text-muted-foreground"> {c.args}</span>}<span className="text-muted-foreground"> — {c.desc}</span></>
          )] as [LineKind, ReactNode]),
          ['muted', 'Tip: usa Tab para autocompletar y ↑/↓ para el historial.'],
        )
        break

      case 'sobre':
        print(
          ['output', <>Rubén Darío Hernández — <Accent>Desarrollador Frontend</Accent></>],
          ['output', 'Ingeniero en Software · Tuxtla Gutiérrez, Chiapas.'],
          ['output', 'React, Next.js y TypeScript; móvil con Flutter.'],
        )
        break

      case 'skills': {
        if (arg) {
          const byIndex = Number(arg)
          const cat = Number.isInteger(byIndex) && byIndex >= 1
            ? skillCategories[byIndex - 1]
            : skillCategories.find(c => normalize(c.category).includes(arg))
          if (!cat) {
            print(['error', `Categoría no encontrada: ${rest.join(' ')}. Prueba "skills" para ver la lista.`])
            break
          }
          print(['muted', `// ${cat.category}`], ['output', cat.skills.map(s => s.name).join(' · ')])
          break
        }
        print(
          ...skillCategories.map((c, i) => ['output', (
            <><span className="text-primary/80">[{i + 1}]</span> <Accent>{c.category}</Accent><span className="text-muted-foreground"> — {c.skills.length} tecnologías</span></>
          )] as [LineKind, ReactNode]),
          ['muted', 'Escribe "skills 1" para ver una categoría.'],
        )
        break
      }

      case 'proyectos':
        print(
          ...projects.map((p, i) => ['output', (
            <><span className="text-primary/80">[{i + 1}]</span> <Accent>{p.title}</Accent><span className="text-muted-foreground"> — {p.stack.slice(0, 3).join(', ')}</span></>
          )] as [LineKind, ReactNode]),
          ['muted', 'Escribe "abrir 1" para ver el detalle.'],
        )
        break

      case 'abrir': {
        const n = Number(arg)
        const project = Number.isInteger(n) && n >= 1
          ? projects[n - 1]
          : projects.find(p => normalize(p.title).includes(arg) || p.id === arg)
        if (!arg || !project) {
          print(['error', 'Indica un proyecto válido, por ejemplo "abrir 1".'])
          break
        }
        print(['success', `Abriendo ${project.title}...`])
        router.push(`/proyectos/${project.id}`)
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
          ['output', <>SKILLS_DETECTADOS: <Accent>{TOTAL_SKILLS}</Accent></>],
          ['output', <>COMMITS_ARTEMIS: <Accent>560+</Accent></>],
          ['output', <>PRUEBAS_E2E: <Accent>1,000+</Accent></>],
          ['output', <>PROYECTOS: <Accent>{projects.length}</Accent></>],
        )
        break

      case 'cv': {
        const a = document.createElement('a')
        a.href = '/cv.pdf'
        a.download = 'cv_ruben_hernandez.pdf'
        a.click()
        print(['success', 'Descargando cv_ruben_hernandez.pdf...'])
        break
      }

      case 'contacto':
        scrollToSection('contacto')
        print(['success', 'Abriendo canal de comunicación...'])
        break

      case 'ir': {
        const target = SECTIONS[arg] ?? Object.entries(SECTIONS).find(([k]) => k.startsWith(arg))?.[1]
        if (!arg || !target || !scrollToSection(target)) {
          print(['error', `Sección no encontrada. Opciones: ${Object.keys(SECTIONS).join(', ')}.`])
          break
        }
        print(['success', `Navegando a ${target}...`])
        break
      }

      case 'tema': {
        // Reutiliza el botón del header para que su icono y la transición queden sincronizados
        const toggle = document.querySelector<HTMLButtonElement>('button.sketch-circle')
        if (!toggle) { print(['error', 'No se pudo cambiar el tema.']); break }
        const toDark = !document.documentElement.classList.contains('dark')
        toggle.click()
        print(['success', `Tema ${toDark ? 'oscuro' : 'claro'} activado.`])
        break
      }

      case 'clear':
        setLines([])
        break

      case 'snake':
        print(['success', 'Cargando SNAKE.exe... come todas las tecnologías que puedas.'])
        inputRef.current?.blur()
        setPlaying(true)
        break

      case 'rm':
        print(
          ['error', 'rm: permiso denegado.'],
          ['muted', '¿Olvidaste algo al inicio del comando?'],
        )
        break

      case 'sudo':
        if (/^rm\s+-(rf|fr)\b/.test(arg)) {
          print(
            ['error', 'Eliminando / ...'],
            ['error', 'rm: borrando header, proyectos, experiencia...'],
          )
          inputRef.current?.blur()
          window.dispatchEvent(new Event('easter:crash'))
        } else if (arg.startsWith('contratar') || arg.startsWith('hire')) {
          print(['success', 'Acceso concedido. Excelente decisión.'])
          scrollToSection('contacto')
        } else {
          print(
            ['error', 'Permiso denegado: este incidente será reportado.'],
            ['muted', 'Pista: prueba "sudo contratar".'],
          )
        }
        break

      default:
        print(['error', `Comando no encontrado: ${first}. Escribe "help".`])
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
      const matches = COMMANDS.map(c => c.name).filter(n => n.startsWith(partial))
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
                  ['output', <>SNAKE.exe terminado · puntos <Accent>{score}</Accent> · récord <Accent>{best}</Accent></>],
                  ['muted', score >= 10 ? '¿Así de rápido aprendes un stack nuevo? Hablemos: escribe "contacto".' : 'Escribe "snake" para otra partida.'],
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
          aria-label="Salida de la terminal"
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
          placeholder="escribe un comando..."
          aria-label="Comando de la terminal"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="send"
          disabled={playing}
        />
      </form>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {QUICK_COMMANDS.map(c => (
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
