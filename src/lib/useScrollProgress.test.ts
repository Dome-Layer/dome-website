import { describe, expect, it } from 'vitest'
import { progressAt } from './useScrollProgress'

const SCREEN = 800

describe('progress through a runway', () => {
  it('runs from 0 when the frame pins to 1 when it lets go', () => {
    const at = (top: number) => progressAt({ kind: 'runway' }, top, 2400, SCREEN)
    expect(at(300)).toBe(0)
    expect(at(0)).toBe(0)
    expect(at(-800)).toBe(0.5)
    expect(at(-1600)).toBe(1)
    expect(at(-5000)).toBe(1)
  })

  it('can start before the frame pins', () => {
    const at = (top: number) => progressAt({ kind: 'runway', lead: 0.5 }, top, 2400, SCREEN)
    expect(at(400)).toBe(0)
    expect(at(0)).toBeCloseTo(0.2)
    expect(at(-1600)).toBe(1)
  })

  it('is finished when there is nothing to scroll through', () => {
    expect(progressAt({ kind: 'runway' }, 0, 600, SCREEN)).toBe(1)
  })
})

describe('progress past a line', () => {
  it('counts how much of the element has gone over it', () => {
    const at = (top: number) => progressAt({ kind: 'line', at: 0.75 }, top, 200, SCREEN)
    expect(at(700)).toBe(0)
    expect(at(500)).toBe(0.5)
    expect(at(400)).toBe(1)
  })
})

it('is finished when nothing is tracked', () => {
  expect(progressAt({ kind: 'off' }, 900, 200, SCREEN)).toBe(1)
})
