import { DOME_PITCH, DOME_YAW, SEED, domeLattice, projectDome, seeded } from '../hero/heroGeometry'
import { BOX, R, poseFor, type Pose } from './domeGeometry'

/** How close a dot has to be to the pointer to answer it, in the box's own units. */
const REACH = 130

/**
 * The dots of the Agents opening while a mouse is over it (DESIGN_SYSTEM v2.10, section 8). At rest
 * the drawn SVG shows and nothing runs. When the pointer comes in, this canvas fades over it, the
 * dome turns a little with it, and the dots near it gather and brighten. The loop stops
 * by itself as soon as everything has settled, including under a mouse that lies still.
 */
export class AgentField {
  /** Called after each frame with the pose, how far the canvas has taken over, and px per unit. */
  onFrame: ((pose: Pose, on: number, scale: number) => void) | null = null

  private readonly canvas: HTMLCanvasElement
  private readonly ctx: CanvasRenderingContext2D
  private readonly points = domeLattice(R, 8.6, 0, seeded(SEED))
  private raf = 0
  private size = { w: 0, h: 0, scale: 0 }
  private colour = ''
  /** The pointer across the section (0 to 1) and in the box's units, then the same, eased. */
  private to = { nx: 0.5, ny: 0.5, x: 0, y: 0 }
  private at = { nx: 0.5, ny: 0.5, x: 0, y: 0 }
  private on = 0
  private target = 0

  /** Null where Canvas 2D is unavailable; the drawn dome then simply stays. */
  static create(canvas: HTMLCanvasElement): AgentField | null {
    const ctx = canvas.getContext('2d')
    return ctx ? new AgentField(canvas, ctx) : null
  }

  private constructor(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
    this.canvas = canvas
    this.ctx = ctx
  }

  pointerMove(clientX: number, clientY: number, section: DOMRect): void {
    const box = this.canvas.getBoundingClientRect()
    if (!box.width || !section.width) return
    const scale = box.width / BOX.w
    this.to = {
      nx: (clientX - section.left) / section.width,
      ny: (clientY - section.top) / section.height,
      x: (clientX - box.left) / scale + BOX.x,
      y: (clientY - box.top) / scale + BOX.y,
    }
    // A pointer that has just come in starts where it is, rather than sweeping across the dome.
    if (this.on < 0.02) this.at = { ...this.to }
    this.target = 1
    if (!this.raf) this.start(box, scale)
  }

  pointerLeave(): void {
    this.target = 0
    if (!this.raf && this.on > 0) this.raf = requestAnimationFrame(this.frame)
  }

  stop(): void {
    cancelAnimationFrame(this.raf)
    this.raf = 0
  }

  private start(box: DOMRect, scale: number): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.round(box.width * dpr)
    const h = Math.round(box.height * dpr)
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w
      this.canvas.height = h
    }
    this.size = { w: box.width, h: box.height, scale }
    this.ctx.setTransform(dpr * scale, 0, 0, dpr * scale, -BOX.x * dpr * scale, -BOX.y * dpr * scale)
    // The canvas carries the accent text colour, so the dots follow the theme.
    this.colour = getComputedStyle(this.canvas).color
    this.raf = requestAnimationFrame(this.frame)
  }

  private readonly frame = (): void => {
    const { at, to } = this
    for (const key of ['nx', 'ny', 'x', 'y'] as const) at[key] += (to[key] - at[key]) * 0.16
    this.on += (this.target - this.on) * 0.1
    const settled = Math.abs(this.target - this.on) < 0.004 && Math.hypot(to.x - at.x, to.y - at.y) < 0.3
    if (settled) this.on = this.target
    const pose = poseFor(at.nx, at.ny, this.on)
    this.draw(pose)
    this.onFrame?.(pose, this.on, this.size.scale)
    this.raf = settled ? 0 : requestAnimationFrame(this.frame)
  }

  private draw(pose: Pose): void {
    const { ctx, at, on } = this
    ctx.clearRect(BOX.x, BOX.y, BOX.w, BOX.h)
    if (on === 0) return
    ctx.fillStyle = this.colour
    for (const p of this.points) {
      const { sx, sy, depth } = projectDome(p.x, p.y, p.z, R, DOME_YAW + pose.yaw, DOME_PITCH + pose.pitch)
      const front = depth < 0.5
      const dx = at.x - sx
      const dy = at.y - sy
      const near = Math.max(0, 1 - Math.hypot(dx, dy) / REACH) ** 2 * on
      ctx.globalAlpha = Math.min(1, (front ? 0.85 : 0.35) + near * 0.5)
      ctx.beginPath()
      ctx.arc(sx + dx * near * 0.16, sy + dy * near * 0.16, (front ? 1.2 : 0.8) * (1 + near * 1.3), 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }
}
