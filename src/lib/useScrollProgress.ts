import { useEffect, type RefObject } from 'react'
import { useMotionValue, type MotionValue } from 'framer-motion'
import { clamp01 } from '../components/hero/heroMotion'

/**
 * What the progress follows:
 * - `runway`: how far a pinned frame is through the tall element around it. `lead` starts the count
 *   that share of a screen before the frame pins.
 * - `line`: how much of the element has passed a line across the screen, `at` of the way down.
 * - `off`: nothing. The progress is 1, finished.
 */
export type ScrollTrack = { kind: 'runway'; lead?: number } | { kind: 'line'; at: number } | { kind: 'off' }

export function progressAt(track: ScrollTrack, top: number, height: number, screen: number): number {
  if (track.kind === 'off') return 1
  if (track.kind === 'line') return height > 0 ? clamp01((screen * track.at - top) / height) : 1
  const total = height - screen
  const lead = (track.lead ?? 0) * screen
  return total > 0 ? clamp01((lead - top) / (total + lead)) : 1
}

/**
 * Scroll progress through an element, 0 to 1, as a motion value.
 *
 * Computed from the element's own rect rather than with framer-motion's `useScroll` and its
 * `target`/`offset`, which measured as a constant 0 here and left every phase invisible. It starts
 * finished: if anything stops the effect running, the section reads as complete, not as blank.
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>, track: ScrollTrack): MotionValue<number> {
  const progress = useMotionValue(1)
  const { kind } = track
  const lead = track.kind === 'runway' ? track.lead : undefined
  const at = track.kind === 'line' ? track.at : 0
  useEffect(() => {
    const el = ref.current
    if (!el || kind === 'off') {
      progress.set(1)
      return
    }
    const now: ScrollTrack = kind === 'runway' ? { kind, lead } : { kind, at }
    const update = () => {
      const { top, height } = el.getBoundingClientRect()
      progress.set(progressAt(now, top, height, window.innerHeight))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [ref, kind, lead, at, progress])
  return progress
}
