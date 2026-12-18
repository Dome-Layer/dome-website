import { useEffect, useRef, type CSSProperties } from 'react'
import { AGENT_IDS, AGENT_PLACES } from '../../content/agents'
import { useMessages } from '../../i18n/useLocale'
import { useMediaQuery } from '../../lib/useMediaQuery'
import { AgentField } from './agentField'
import { Avatar } from './cast'
import { AGENT_DOME, BOX, place, shift } from './domeGeometry'

const dots = { fill: 'none', stroke: 'var(--color-text-accent)', strokeLinecap: 'round' as const }

/**
 * The opening of the Agents page: the DOME mark from the home hero carrying the eight agents, with
 * the human in the loop at the top. A picture of the team, so it is hidden from screen readers: the
 * copy beside it and the cards below say the same in words. On a phone the names are left to the cards.
 *
 * The agents appear one after another and blink, in CSS so it starts with the first paint and needs
 * no script. With a mouse, the dome follows the pointer (DESIGN_SYSTEM v2.10, section 8). Neither
 * happens with reduced motion.
 */
export function AgentDome() {
  const t = useMessages().pages.agents
  const answers = useMediaQuery('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
  const scene = useRef<HTMLDivElement>(null)
  const drawn = useRef<SVGSVGElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const section = scene.current?.closest('section')
    if (!answers || !section || !scene.current || !drawn.current || !canvas.current) return
    const field = AgentField.create(canvas.current)
    if (!field) return
    const still = drawn.current
    const live = canvas.current
    const standing = [...scene.current.querySelectorAll<HTMLElement>('[data-lat]')].map((el) => ({
      el,
      lat: Number(el.dataset.lat),
      az: Number(el.dataset.az),
    }))
    field.onFrame = (pose, on, scale) => {
      still.style.opacity = String(1 - on)
      live.style.opacity = String(on)
      for (const { el, lat, az } of standing) {
        const { dx, dy } = shift(lat, az, pose)
        el.style.transform = on ? `translate(${(dx * scale).toFixed(2)}px, ${(dy * scale).toFixed(2)}px)` : ''
      }
    }
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') field.pointerMove(event.clientX, event.clientY, section.getBoundingClientRect())
    }
    const onLeave = () => field.pointerLeave()
    section.addEventListener('pointermove', onMove, { passive: true })
    section.addEventListener('pointerleave', onLeave)
    return () => {
      field.stop()
      section.removeEventListener('pointermove', onMove)
      section.removeEventListener('pointerleave', onLeave)
      still.style.opacity = ''
      live.style.opacity = '0'
      for (const { el } of standing) el.style.transform = ''
    }
  }, [answers])

  return (
    <div
      ref={scene}
      aria-hidden="true"
      data-agent-dome
      className="relative mx-1 mb-6 mt-24 aspect-[660/470] lg:-mx-3 lg:mb-0 lg:mt-20"
    >
      <svg ref={drawn} viewBox={`${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`} className="absolute inset-0 h-full w-full overflow-visible">
        <path d={AGENT_DOME.back} {...dots} strokeWidth={1.6} strokeDasharray="0 9" opacity={0.35} />
        <path d={AGENT_DOME.front} {...dots} strokeWidth={2.4} strokeDasharray="0 8" opacity={0.85} />
      </svg>

      {answers && (
        <canvas ref={canvas} className="pointer-events-none absolute inset-0 h-full w-full text-[var(--color-text-accent)] opacity-0" />
      )}

      {AGENT_IDS.map((id, index) => (
        <div
          key={id}
          data-lat={AGENT_PLACES[id].lat}
          data-az={AGENT_PLACES[id].az}
          style={{ ...place(AGENT_PLACES[id].lat, AGENT_PLACES[id].az), '--turn': index } as CSSProperties}
          className="agent-enter absolute flex w-[54px] -translate-x-1/2 -translate-y-[27px] flex-col items-center gap-2 text-center md:w-[132px] md:-translate-y-[42px]"
        >
          <Avatar
            who={id}
            className="h-[54px] w-[54px] shadow-[0_0_0_1.5px_var(--color-text-accent),0_0_0_5px_var(--color-bg-base)] md:h-[84px] md:w-[84px] md:shadow-[0_0_0_2px_var(--color-text-accent),0_0_0_8px_var(--color-bg-base)]"
          />
          <span className="hidden rounded bg-[var(--color-bg-base)] px-1.5 lg:max-xl:min-w-min lg:max-xl:max-w-[104px] py-px text-[13px] font-semibold leading-[1.25] md:block">
            {t.team.members[id].name}
          </span>
        </div>
      ))}

      <div data-lat={90} data-az={0} style={place(90, 0)} className="absolute -translate-x-1/2 -translate-y-1/2">
        <div className="relative h-[100px] w-[100px] rounded-full bg-[var(--color-bg-base)] p-3 md:h-[136px] md:w-[136px] md:p-4">
          {/* The loop itself: two arrows around the person. */}
          <svg viewBox="0 0 160 160" className="absolute inset-0 h-full w-full" {...dots} strokeWidth={4} strokeLinejoin="round">
            <path d="M14.4 94A67 67 0 0 1 118 24.8M113.2 11.8l4.8 13h-14M145.6 66A67 67 0 0 1 42 135.2M46.8 148.2l-4.8-13h14" />
          </svg>
          <Avatar who="human" className="relative h-full w-full" />
        </div>
        <p className="absolute bottom-full left-1/2 -translate-x-1/2 whitespace-nowrap pb-1 text-[15px] font-semibold leading-[1.4] md:bottom-auto md:left-full md:top-1/2 md:ml-2 md:w-[184px] md:-translate-y-1/2 md:translate-x-0 md:whitespace-normal md:rounded-lg md:bg-[var(--color-bg-base)] md:px-2.5 md:py-1.5">
          {t.hero.human}
          <span className="hidden text-[13px] font-normal text-[var(--color-text-secondary)] md:block">{t.hero.humanRole}</span>
        </p>
      </div>
    </div>
  )
}
