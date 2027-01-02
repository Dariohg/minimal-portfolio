// Capa de física compartida por los easter eggs (sitio roto y garabatos sueltos).
// Cada pieza es un elemento del DOM que sigue a un cuerpo de matter-js dentro de
// una capa fija que cubre la ventana; se puede arrastrar y lanzar con el puntero.
import Matter from 'matter-js'

const { Engine, Bodies, Body, Composite, Constraint, Runner, Sleeping, Vector } = Matter

export interface PhysicsItem {
  body: Matter.Body
  el: HTMLElement
  width: number
  height: number
  onIdle?: () => void
  lastTouch: number
}

interface Options {
  /** Bloquea la página: la capa atrapa todos los clics (modo "sitio roto") */
  blocking?: boolean
}

const WALL = 200

class Playground {
  // Gravedad alta: con el resto de animaciones de la página la simulación avanza más lento
  // Los cuerpos quietos se duermen: con cientos de piezas la simulación sigue ligera
  engine = Engine.create({ gravity: { x: 0, y: 2.6 }, enableSleeping: true })
  runner = Runner.create()
  layer: HTMLDivElement
  items: PhysicsItem[] = []
  walls: Matter.Body[] = []
  drag: { item: PhysicsItem; constraint: Matter.Constraint } | null = null
  raf = 0
  blocking: boolean

  constructor(blocking: boolean) {
    this.blocking = blocking
    this.layer = document.createElement('div')
    this.layer.setAttribute('data-physics-layer', '')
    Object.assign(this.layer.style, {
      position: 'fixed', inset: '0', zIndex: '99990', overflow: 'hidden',
      pointerEvents: blocking ? 'auto' : 'none', touchAction: blocking ? 'none' : 'auto',
    })
    document.body.appendChild(this.layer)
    this.buildWalls()
    Runner.run(this.runner, this.engine)
    window.addEventListener('resize', this.buildWalls)
    window.addEventListener('pointermove', this.onMove)
    window.addEventListener('pointerup', this.onUp)
    window.addEventListener('pointercancel', this.onUp)
    this.loop()
  }

  buildWalls = () => {
    if (this.walls.length) Composite.remove(this.engine.world, this.walls)
    const w = window.innerWidth, h = window.innerHeight
    const opts = { isStatic: true, friction: 0.6, restitution: 0.2 }
    this.walls = [
      Bodies.rectangle(w / 2, h + WALL / 2, w + WALL * 2, WALL, opts),   // piso
      Bodies.rectangle(-WALL / 2, h / 2, WALL, h * 4, opts),             // izquierda
      Bodies.rectangle(w + WALL / 2, h / 2, WALL, h * 4, opts),          // derecha
      Bodies.rectangle(w / 2, -h - WALL / 2, w + WALL * 2, WALL, opts),  // techo alto: se puede lanzar hacia arriba
    ]
    Composite.add(this.engine.world, this.walls)
  }

  add(el: HTMLElement, rect: { x: number; y: number; width: number; height: number }, onIdle?: () => void) {
    const body = Bodies.rectangle(rect.x + rect.width / 2, rect.y + rect.height / 2, rect.width, rect.height, {
      restitution: 0.25, friction: 0.5, frictionAir: 0.012, chamfer: { radius: 4 },
    })
    Composite.add(this.engine.world, body)
    Object.assign(el.style, {
      position: 'absolute', left: '0', top: '0', margin: '0',
      width: `${rect.width}px`, height: `${rect.height}px`, boxSizing: 'border-box',
      pointerEvents: 'auto', touchAction: 'none', willChange: 'transform', userSelect: 'none',
    })
    // La manita solo en el sitio roto; los garabatos sueltos conservan el cursor del sitio
    if (this.blocking) el.style.cursor = 'grab'
    this.layer.appendChild(el)
    const item: PhysicsItem = { body, el, width: rect.width, height: rect.height, onIdle, lastTouch: performance.now() }
    el.addEventListener('pointerdown', (e) => this.onDown(e, item))
    this.items.push(item)
    this.render(item)
    return item
  }

  remove(item: PhysicsItem) {
    Composite.remove(this.engine.world, item.body)
    item.el.remove()
    this.items = this.items.filter((i) => i !== item)
  }

  onDown = (e: PointerEvent, item: PhysicsItem) => {
    e.preventDefault()
    e.stopPropagation()
    Sleeping.set(item.body, false)
    const point = { x: e.clientX, y: e.clientY }
    const constraint = Constraint.create({
      pointA: point,
      bodyB: item.body,
      pointB: Vector.rotate(Vector.sub(point, item.body.position), -item.body.angle),
      stiffness: 0.2, damping: 0.1, length: 0,
    })
    Composite.add(this.engine.world, constraint)
    this.drag = { item, constraint }
    if (this.blocking) item.el.style.cursor = 'grabbing'
    item.lastTouch = performance.now()
  }

  onMove = (e: PointerEvent) => {
    if (!this.drag) return
    this.drag.constraint.pointA = { x: e.clientX, y: e.clientY }
    this.drag.item.lastTouch = performance.now()
  }

  onUp = () => {
    if (!this.drag) return
    Composite.remove(this.engine.world, this.drag.constraint)
    if (this.blocking) this.drag.item.el.style.cursor = 'grab'
    this.drag.item.lastTouch = performance.now()
    this.drag = null
  }

  render(item: PhysicsItem) {
    const { x, y } = item.body.position
    item.el.style.transform = `translate(${x - item.width / 2}px, ${y - item.height / 2}px) rotate(${item.body.angle}rad)`
  }

  loop = () => {
    const now = performance.now()
    for (const item of [...this.items]) {
      this.render(item)
      // Piezas que llevan un rato quietas y sin tocar avisan (los garabatos se desvanecen)
      if (item.onIdle && now - item.lastTouch > 12000 && item.body.speed < 0.2) item.onIdle()
    }
    this.raf = requestAnimationFrame(this.loop)
  }

  /** Giro inicial, para que las piezas no caigan todas igual */
  spin(item: PhysicsItem, velocity: number) {
    Body.setAngularVelocity(item.body, velocity)
  }

  setStatic(flag: boolean) {
    for (const item of this.items) Body.setStatic(item.body, flag)
  }

  destroy() {
    cancelAnimationFrame(this.raf)
    Runner.stop(this.runner)
    Engine.clear(this.engine)
    window.removeEventListener('resize', this.buildWalls)
    window.removeEventListener('pointermove', this.onMove)
    window.removeEventListener('pointerup', this.onUp)
    window.removeEventListener('pointercancel', this.onUp)
    this.layer.remove()
  }
}

let shared: Playground | null = null

/** Capa compartida y no bloqueante (garabatos sueltos) */
export function getPlayground() {
  if (!shared) shared = new Playground(false)
  return shared
}

/** Capa propia y bloqueante (sitio roto); quien la crea la destruye */
export function createPlayground({ blocking = true }: Options = {}) {
  return new Playground(blocking)
}

export type { Playground }
