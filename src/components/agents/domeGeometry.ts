import { DOME_PITCH, domePaths, projectDome } from '../hero/heroGeometry'

/** The dome is drawn around the centre of its base; the box leaves room for the lowest agents. */
export const R = 300
export const BOX = { x: -330, y: -320, w: 660, h: 470 }
export const AGENT_DOME = domePaths(R)

/** How far the dome has turned from rest, in radians. */
export interface Pose {
  yaw: number
  pitch: number
}

/** The most the dome turns and tips, with the pointer at an edge: a few pixels, never a spin. */
const TURN = 0.06
const TIP = 0.035

/** The pose for a pointer at `nx`, `ny` (0 to 1 across the section), eased in by `on` (0 to 1). */
export function poseFor(nx: number, ny: number, on: number): Pose {
  const part = (v: number) => Math.min(1, Math.max(0, v)) * 2 - 1
  return { yaw: part(nx) * TURN * on, pitch: part(ny) * TIP * on }
}

/** A place on the dome in the box's own units, seen straight on so the team stands level at rest. */
function project(lat: number, az: number, pose: Pose) {
  const a = (lat * Math.PI) / 180
  const t = (az * Math.PI) / 180
  return projectDome(R * Math.cos(a) * Math.sin(t), R * Math.sin(a), -R * Math.cos(a) * Math.cos(t), R, pose.yaw, DOME_PITCH + pose.pitch)
}

const REST: Pose = { yaw: 0, pitch: 0 }

/** A place on the resting dome as percentages of the box. */
export function place(lat: number, az: number): { left: string; top: string } {
  const { sx, sy } = project(lat, az, REST)
  return { left: `${(((sx - BOX.x) / BOX.w) * 100).toFixed(2)}%`, top: `${(((sy - BOX.y) / BOX.h) * 100).toFixed(2)}%` }
}

/** How far that place moves when the dome takes a pose, in the box's own units. */
export function shift(lat: number, az: number, pose: Pose): { dx: number; dy: number } {
  const from = project(lat, az, REST)
  const to = project(lat, az, pose)
  return { dx: to.sx - from.sx, dy: to.sy - from.sy }
}
