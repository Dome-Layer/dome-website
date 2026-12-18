import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { Reveal } from './Reveal'

let arrive: () => void = () => {}

/** jsdom has neither of these. The block starts `top` px down a 768px screen. */
function stub({ reduced = false, top = 2000 } = {}) {
  vi.stubGlobal('matchMedia', () => ({ matches: reduced }))
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(seen: (entries: { isIntersecting: boolean }[]) => void) {
        arrive = () => seen([{ isIntersecting: true }])
      }
      observe() {}
      disconnect() {}
    },
  )
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ top } as DOMRect)
}

beforeEach(() => stub())
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const block = () => screen.getByText('Words').closest('[style]') as HTMLElement

describe('Reveal', () => {
  it('waits below the screen and rises when it arrives', () => {
    render(<Reveal>Words</Reveal>)
    expect(block()).toHaveAttribute('data-reveal', 'wait')
    act(() => arrive())
    expect(block()).toHaveAttribute('data-reveal', 'in')
  })

  it('leaves alone what is already on screen', () => {
    stub({ top: 100 })
    render(<Reveal>Words</Reveal>)
    expect(block()).not.toHaveAttribute('data-reveal')
  })

  it('hides nothing with reduced motion', () => {
    stub({ reduced: true })
    render(<Reveal>Words</Reveal>)
    expect(block()).not.toHaveAttribute('data-reveal')
  })

  it('is visible in the prerendered page, before any script', () => {
    expect(renderToString(<Reveal as="li">Words</Reveal>)).not.toContain('data-reveal')
  })
})
