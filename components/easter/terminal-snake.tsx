'use client'

import { useEffect, useRef, useState } from 'react'
import { skillCategories } from '@/data/skills'
import { useLang } from '@/lib/i18n'

// Snake dentro de la terminal: la comida son las tecnologías del stack
const COLS = 20
const ROWS = 13
const BEST_KEY = 'dariohg-snake-best'
const FOODS = skillCategories.flatMap((c) => c.skills.map((s) => s.name))

type Point = { x: number; y: number }
const DIRS: Record<string, Point> = {
  ArrowUp: { x: 0, y: -1 }, w: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 }, s: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 }, a: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 }, d: { x: 1, y: 0 },
}

function readBest() {
  try { return Number(localStorage.getItem(BEST_KEY)) || 0 } catch { return 0 }
}
function saveBest(n: number) {
  try { localStorage.setItem(BEST_KEY, String(n)) } catch { /* sin almacenamiento: no pasa nada */ }
}

function randomFood(snake: Point[]): Point {
  while (true) {
    const p = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) }
    if (!snake.some((s) => s.x === p.x && s.y === p.y)) return p
  }
}

export function TerminalSnake({ onExit }: { onExit: (score: number, best: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const en = useLang() === 'en'
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(0)
  const [status, setStatus] = useState<'playing' | 'paused' | 'over'>('playing')
  const [eaten, setEaten] = useState<string | null>(null)
  const state = useRef({
    snake: [{ x: 6, y: 6 }, { x: 5, y: 6 }, { x: 4, y: 6 }] as Point[],
    dir: { x: 1, y: 0 } as Point,
    queue: [] as Point[],
    food: { x: 12, y: 6 } as Point,
    foodName: FOODS[0],
    score: 0,
  })
  const statusRef = useRef(status)
  statusRef.current = status

  useEffect(() => { setBest(readBest()) }, [])

  const reset = () => {
    const s = state.current
    s.snake = [{ x: 6, y: 6 }, { x: 5, y: 6 }, { x: 4, y: 6 }]
    s.dir = { x: 1, y: 0 }
    s.queue = []
    s.food = randomFood(s.snake)
    s.foodName = FOODS[Math.floor(Math.random() * FOODS.length)]
    s.score = 0
    setScore(0)
    setEaten(null)
    setStatus('playing')
    draw()
  }

  const exit = () => {
    const finalBest = Math.max(readBest(), state.current.score)
    onExit(state.current.score, finalBest)
  }

  // Controles: flechas/WASD, espacio pausa, Enter reinicia, Esc sale
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
      if (key in DIRS || key === ' ' || key === 'Escape' || key === 'Enter') e.preventDefault()
      if (key === 'Escape' || key === 'q') return exit()
      if (key === 'Enter' && statusRef.current === 'over') return reset()
      if (key === ' ') return setStatus((st) => (st === 'playing' ? 'paused' : st === 'paused' ? 'playing' : st))
      const d = DIRS[key]
      if (!d) return
      const s = state.current
      const last = s.queue[s.queue.length - 1] ?? s.dir
      if (d.x === -last.x && d.y === -last.y) return // no se puede ir hacia atrás
      if (s.queue.length < 3) s.queue.push(d)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // Deslizar en pantallas táctiles
  const touch = useRef<Point | null>(null)
  const onTouchStart = (e: React.TouchEvent) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY } }
  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touch.current) return
    const dx = e.changedTouches[0].clientX - touch.current.x
    const dy = e.changedTouches[0].clientY - touch.current.y
    touch.current = null
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) {
      if (statusRef.current === 'over') reset()
      return
    }
    const key = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft') : (dy > 0 ? 'ArrowDown' : 'ArrowUp')
    window.dispatchEvent(new KeyboardEvent('keydown', { key }))
  }

  // Bucle del juego: acelera conforme crece la serpiente
  useEffect(() => {
    if (status !== 'playing') return
    const speed = Math.max(70, 150 - state.current.score * 5)
    const id = window.setInterval(() => {
      const s = state.current
      if (s.queue.length) s.dir = s.queue.shift()!
      const head = { x: s.snake[0].x + s.dir.x, y: s.snake[0].y + s.dir.y }
      const hitWall = head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= ROWS
      const hitSelf = s.snake.some((p) => p.x === head.x && p.y === head.y)
      if (hitWall || hitSelf) {
        if (s.score > readBest()) { saveBest(s.score); setBest(s.score) }
        setStatus('over')
        return
      }
      s.snake.unshift(head)
      if (head.x === s.food.x && head.y === s.food.y) {
        s.score += 1
        setScore(s.score)
        setEaten(s.foodName)
        s.food = randomFood(s.snake)
        s.foodName = FOODS[Math.floor(Math.random() * FOODS.length)]
      } else {
        s.snake.pop()
      }
      draw()
    }, speed)
    return () => window.clearInterval(id)
  }, [status, score])

  const draw = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const root = getComputedStyle(document.documentElement)
    const primary = root.getPropertyValue('--primary').trim()
    const secondary = root.getPropertyValue('--secondary').trim()
    const border = root.getPropertyValue('--border').trim()
    const cell = canvas.width / COLS
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    // Cuadrícula tenue
    ctx.strokeStyle = border
    ctx.globalAlpha = 0.35
    for (let x = 0; x <= COLS; x++) { ctx.beginPath(); ctx.moveTo(x * cell, 0); ctx.lineTo(x * cell, canvas.height); ctx.stroke() }
    for (let y = 0; y <= ROWS; y++) { ctx.beginPath(); ctx.moveTo(0, y * cell); ctx.lineTo(canvas.width, y * cell); ctx.stroke() }
    ctx.globalAlpha = 1
    // Borde del tablero: que se vea dónde está la pared
    const edge = Math.max(2, Math.round(cell * 0.12))
    ctx.strokeStyle = secondary
    ctx.lineWidth = edge
    ctx.shadowColor = secondary
    ctx.shadowBlur = 6
    ctx.strokeRect(edge / 2, edge / 2, canvas.width - edge, canvas.height - edge)
    ctx.shadowBlur = 0
    ctx.lineWidth = 1
    const s = state.current
    // Comida: un punto teal con la inicial de la tecnología
    ctx.fillStyle = secondary
    ctx.shadowColor = secondary
    ctx.shadowBlur = 8
    ctx.beginPath()
    ctx.arc((s.food.x + 0.5) * cell, (s.food.y + 0.5) * cell, cell * 0.38, 0, Math.PI * 2)
    ctx.fill()
    ctx.shadowBlur = 0
    // Serpiente: la cabeza más intensa, la cola se desvanece
    s.snake.forEach((p, i) => {
      ctx.globalAlpha = Math.max(0.35, 1 - i / (s.snake.length + 4))
      ctx.fillStyle = primary
      ctx.fillRect(p.x * cell + 1.5, p.y * cell + 1.5, cell - 3, cell - 3)
    })
    ctx.globalAlpha = 1
  }

  // Tamaño nítido: el tablero cabe completo en el ancho y el alto disponibles
  const boardRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current
    const board = boardRef.current
    if (!canvas || !board) return
    const fit = () => {
      const cell = Math.floor(Math.min(board.clientWidth / COLS, board.clientHeight / ROWS))
      if (cell <= 0) return
      const w = cell * COLS, h = cell * ROWS
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      draw()
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(board)
    return () => ro.disconnect()
  }, [])

  return (
    <div className="flex h-full flex-col gap-2" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <div className="flex items-center justify-between text-muted-foreground">
        <span>SNAKE.exe · {en ? 'score' : 'puntos'} <span className="font-bold text-secondary">{score}</span></span>
        <span>{en ? 'best' : 'récord'} <span className="font-bold text-primary">{Math.max(best, score)}</span></span>
      </div>
      <div ref={boardRef} className="relative flex min-h-0 flex-1 items-center justify-center">
        <canvas ref={canvasRef} className="block rounded-sm" aria-label={en ? 'Snake game' : 'Juego Snake'} />
        {status !== 'playing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-sm bg-background/80 text-center backdrop-blur-[2px]">
            {status === 'paused' ? (
              <p className="text-foreground">{en ? 'PAUSED · space to resume' : 'PAUSA · espacio para seguir'}</p>
            ) : (
              <>
                <p className="text-sm font-bold text-primary">GAME OVER</p>
                <p className="text-muted-foreground">{score} {en ? 'technologies eaten' : 'tecnologías comidas'}</p>
                <p className="text-muted-foreground">{en ? 'Enter to retry · Esc to quit' : 'Enter para reintentar · Esc para salir'}</p>
              </>
            )}
          </div>
        )}
      </div>
      <p className="truncate text-muted-foreground">
        {eaten ? <>+1 <span className="text-secondary">{eaten}</span></> : en
          ? <>Arrows or WASD{' '}<span className="hidden sm:inline">· space pauses </span>· Esc quits</>
          : <>Flechas o WASD{' '}<span className="hidden sm:inline">· espacio pausa </span>· Esc sale</>}
      </p>
    </div>
  )
}
