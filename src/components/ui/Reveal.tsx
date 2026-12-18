import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'

interface RevealProps {
  as?: 'div' | 'li' | 'figure'
  /** Its place in a row, so neighbours rise one after another. Wide screens only. */
  turn?: number
  className?: string
  children: ReactNode
}

/**
 * The site's fade-up: a block rises into place the first time it comes on screen (the motion itself
 * is `data-reveal` in index.css).
 *
 * The block is only held back once this has run in the browser, and only when it is still below the
 * screen. So the prerendered page is complete without a script, nothing already in view flickers,
 * and with reduced motion nothing is ever hidden.
 */
export function Reveal({ as = 'div', turn = 0, className, children }: RevealProps) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    if (el.getBoundingClientRect().top < window.innerHeight) return
    el.dataset.reveal = 'wait'
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        el.dataset.reveal = 'in'
        observer.disconnect()
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
      delete el.dataset.reveal
    }
  }, [])

  // One element type is enough for TypeScript; the three share every prop used here.
  const Tag = as as 'div'
  return (
    <Tag ref={ref as React.RefObject<HTMLDivElement>} className={className} style={{ '--turn': turn } as CSSProperties}>
      {children}
    </Tag>
  )
}
