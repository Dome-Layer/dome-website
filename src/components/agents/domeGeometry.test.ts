import { describe, expect, it } from 'vitest'
import { AGENT_IDS, AGENT_PLACES } from '../../content/agents'
import { poseFor, shift } from './domeGeometry'

describe('the dome under the pointer', () => {
  it('is at rest with no pointer, and with the pointer in the middle', () => {
    for (const pose of [poseFor(0.9, 0.1, 0), poseFor(0.5, 0.5, 1)]) {
      expect(Math.abs(pose.yaw)).toBe(0)
      expect(Math.abs(pose.pitch)).toBe(0)
      expect(shift(42, 21, pose)).toEqual({ dx: 0, dy: 0 })
    }
  })

  it('turns the other way on the other side, and no further outside the section', () => {
    expect(poseFor(0, 0.5, 1).yaw).toBeCloseTo(-poseFor(1, 0.5, 1).yaw)
    expect(poseFor(3, -2, 1)).toEqual(poseFor(1, 0, 1))
  })

  it('never carries an agent far from its place', () => {
    for (const id of AGENT_IDS) {
      const { lat, az } = AGENT_PLACES[id]
      for (const [nx, ny] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const { dx, dy } = shift(lat, az, poseFor(nx, ny, 1))
        expect(Math.hypot(dx, dy)).toBeLessThan(30)
      }
    }
  })
})
