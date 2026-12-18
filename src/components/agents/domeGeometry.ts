import { DOME_PITCH, domePaths, projectDome } from '../hero/heroGeometry'

/** The dome is drawn around the centre of its base; the box leaves room for the lowest agents. */
const R = 300
export const BOX = { x: -330, y: -320, w: 660, h: 470 }
export const AGENT_DOME = domePaths(R)

/** A place on the dome as percentages of the box, seen straight on so the team stands level. */
export function place(lat: number, az: number): { left: string; top: string } {
  const a = (lat * Math.PI) / 180
  const t = (az * Math.PI) / 180
  const { sx, sy } = projectDome(R * Math.cos(a) * Math.sin(t), R * Math.sin(a), -R * Math.cos(a) * Math.cos(t), R, 0, DOME_PITCH)
  return { left: `${(((sx - BOX.x) / BOX.w) * 100).toFixed(2)}%`, top: `${(((sy - BOX.y) / BOX.h) * 100).toFixed(2)}%` }
}
