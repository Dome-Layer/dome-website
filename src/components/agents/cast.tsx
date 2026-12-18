import type { ReactNode } from 'react'
import { CAST_GROUND, type AgentId } from '../../content/agents'

/**
 * The cast of the Agents page: eight AI agents and the human in the loop, drawn in one style
 * (DOME_DECISIONS 2026-12-18, canvas signed off the same day). Each is a bust on a 120 by 120 board,
 * cropped at the bottom edge, and always sits on `CAST_GROUND` or the accent, in both themes. That
 * is why the illustration keeps its own fixed palette instead of theme tokens.
 *
 * The drawings are decoration: the agent's name is always written beside them, so they are hidden
 * from screen readers.
 */

const NAVY = '#062445'
const GLOW = '#8AD2FF'
const BLUE = '#0070E0'
const DEEP = '#0B5FB8'
const PAPER = '#F4F9FF'
const SHADE = '#BDD8F4'
const WHITE = '#FFFFFF'

interface Palette {
  skin: string
  shade: string
  /** The light on the chest and the antenna. */
  light: string
}

const PALE: Palette = { skin: PAPER, shade: SHADE, light: BLUE }
const STRONG: Palette = { skin: '#3A97F5', shade: DEEP, light: '#D6EBFF' }
const SOFT: Palette = { skin: '#A9D3FF', shade: '#69A9E8', light: '#0B4F96' }

const stroke = (color: string, width: number) =>
  ({ fill: 'none', stroke: color, strokeWidth: width, strokeLinecap: 'round', strokeLinejoin: 'round' }) as const

function Body({ p, light = true }: { p: Palette; light?: boolean }) {
  return (
    <>
      <rect x="51" y="78" width="18" height="16" rx="4" fill={p.shade} />
      <path d="M18 122c0-22 16-33 42-33s42 11 42 33z" fill={p.skin} />
      <path d="M70 89.6c20 2 32 13 32 32.4H84c0-16-4-26-14-32.4z" fill={p.shade} />
      {light && <circle cx="44" cy="106" r="3.5" fill={p.light} />}
    </>
  )
}

function Ears({ p }: { p: Palette }) {
  return (
    <>
      <rect x="20" y="48" width="10" height="22" rx="5" fill={p.shade} />
      <rect x="90" y="48" width="10" height="22" rx="5" fill={p.shade} />
    </>
  )
}

function Antenna({ p, x = 60, top = 10, base = 24 }: { p: Palette; x?: number; top?: number; base?: number }) {
  return (
    <>
      <path d={`M${x} ${base}V${top + 4}`} {...stroke(p.shade, 3)} />
      <circle cx={x} cy={top} r="5" fill={p.light} />
    </>
  )
}

function Head({ p, square = false }: { p: Palette; square?: boolean }) {
  return square ? (
    <>
      <path d="M30 40a14 14 0 0 1 14-14h32a14 14 0 0 1 14 14v28a14 14 0 0 1-14 14H44a14 14 0 0 1-14-14z" fill={p.skin} />
      <path d="M72 26h4a14 14 0 0 1 14 14v28a14 14 0 0 1-14 14h-8c8-6 10-14 10-28s-1-21-6-28z" fill={p.shade} opacity=".65" />
    </>
  ) : (
    <>
      <path d="M28 54a32 32 0 0 1 64 0v14a14 14 0 0 1-14 14H42a14 14 0 0 1-14-14z" fill={p.skin} />
      <path d="M60 22a32 32 0 0 1 32 32v14a14 14 0 0 1-14 14H66c10-6 14-16 14-30 0-13-7-25-20-30z" fill={p.shade} opacity=".65" />
    </>
  )
}

function Visor({ y = 44, height = 26 }: { y?: number; height?: number }) {
  return <rect x="36" y={y} width="48" height={height} rx={height / 2} fill={NAVY} />
}

function Hand({ x, y, p }: { x: number; y: number; p: Palette }) {
  return (
    <>
      <circle cx={x} cy={y} r="6.5" fill={p.skin} />
      <path d={`M${x - 3} ${y + 4.5}a6.5 6.5 0 0 0 8-1`} {...stroke(p.shade, 2)} />
    </>
  )
}

/** The eyes, which blink once when the character arrives (`cast-eyes` in index.css). */
const Eyes = ({ children }: { children: ReactNode }) => <g className="cast-eyes">{children}</g>

/** What the character holds, hands included: it lifts a little when its card is pointed at. */
const Held = ({ children }: { children: ReactNode }) => <g className="cast-held">{children}</g>

const CAST: Record<AgentId | 'human', ReactNode> = {
  // A clipboard with the goals ticked off.
  productManager: (
    <>
      <Antenna p={PALE} />
      <Ears p={PALE} />
      <Body p={PALE} />
      <Head p={PALE} />
      <Visor />
      <Eyes>
        <path d="M45 59a5 5 0 0 1 10 0M65 59a5 5 0 0 1 10 0" {...stroke(GLOW, 3.6)} />
      </Eyes>
      <Held>
        <g transform="rotate(6 88 98)">
          <rect x="71" y="78" width="34" height="42" rx="4" fill={BLUE} />
          <rect x="81" y="74" width="14" height="8" rx="3" fill={NAVY} />
          <path d="M77 92l2.5 2.5 4-4.5M77 103l2.5 2.5 4-4.5M89 93h10M89 104h10" {...stroke(WHITE, 2.6)} />
        </g>
        <Hand x={72} y={108} p={PALE} />
      </Held>
    </>
  ),
  // A set square.
  architect: (
    <>
      <rect x="50" y="14" width="20" height="14" rx="5" fill={PALE.shade} />
      <rect x="44" y="20" width="32" height="8" rx="4" fill={PALE.light} />
      <Ears p={PALE} />
      <Body p={PALE} />
      <Head p={PALE} square />
      <rect x="36" y="45" width="48" height="24" rx="7" fill={NAVY} />
      <Eyes>
        <rect x="45" y="52" width="10" height="10" rx="2.5" fill={GLOW} />
        <rect x="65" y="52" width="10" height="10" rx="2.5" fill={GLOW} />
      </Eyes>
      <Held>
        <path d="M68 118V72l46 46z" fill={BLUE} />
        <path d="M78 109V95l14 14z" fill={PALE.skin} />
        <path d="M71 84h4M71 92h3M71 100h4M71 108h3" {...stroke(WHITE, 1.8)} />
        <Hand x={70} y={112} p={PALE} />
      </Held>
    </>
  ),
  // A beret, a brush and a palette.
  designer: (
    <>
      <g transform="rotate(24 24 84)">
        <rect x="21" y="74" width="6" height="46" rx="3" fill={PAPER} />
        <rect x="20" y="68" width="8" height="9" rx="2" fill={SHADE} />
        <path d="M19 68c0-8 3-10 5-16 2 6 5 8 5 16z" fill={GLOW} />
      </g>
      <Ears p={STRONG} />
      <Body p={STRONG} light={false} />
      <Head p={STRONG} />
      <path d="M31 40c-4-14 14-26 34-24 18 2 30 12 25 21-2 4-8 3-14 2-16-3-28-2-45 1z" fill={NAVY} />
      <path d="M66 16l3-7" {...stroke(NAVY, 4)} />
      <Visor y={47} height={24} />
      <Eyes>
        <circle cx="50" cy="59" r="4.8" fill={GLOW} />
        <circle cx="70" cy="59" r="4.8" fill={GLOW} />
        <circle cx="51.6" cy="57.4" r="1.5" fill={WHITE} />
        <circle cx="71.6" cy="57.4" r="1.5" fill={WHITE} />
      </Eyes>
      <Held>
        <path d="M88 78c16 0 27 9 27 20 0 8-6 11-12 11-5 0-6 3-4 6 2 4-2 7-9 7-16 0-27-9-27-22s11-22 25-22z" fill={PAPER} />
        <circle cx="80" cy="89" r="4" fill={BLUE} />
        <circle cx="92" cy="86" r="4" fill="#69A9E8" />
        <circle cx="103" cy="93" r="4" fill={NAVY} />
        <circle cx="74" cy="100" r="4" fill={GLOW} />
        <Hand x={66} y={110} p={STRONG} />
      </Held>
    </>
  ),
  // Headphones and a laptop.
  developer: (
    <>
      <Body p={STRONG} light={false} />
      <Head p={STRONG} />
      <path d="M25 58V52a35 35 0 0 1 70 0v6" {...stroke(NAVY, 6)} />
      <rect x="16" y="48" width="14" height="26" rx="7" fill={PAPER} />
      <rect x="90" y="48" width="14" height="26" rx="7" fill={SHADE} />
      <Visor />
      <Eyes>
        <path d="M53 52l-6 5 6 5M67 52l6 5-6 5" {...stroke(GLOW, 3.8)} />
      </Eyes>
      <Held>
        <rect x="30" y="88" width="60" height="36" rx="5" fill={PAPER} />
        <path d="M53 99l-6 6 6 6M67 99l6 6-6 6M62 97l-4 16" {...stroke(BLUE, 3.2)} />
        <Hand x={30} y={108} p={STRONG} />
        <Hand x={90} y={108} p={STRONG} />
      </Held>
    </>
  ),
  // Goggles and a flask.
  tester: (
    <>
      <Antenna p={SOFT} />
      <Ears p={SOFT} />
      <Body p={SOFT} />
      <Head p={SOFT} />
      <rect x="26" y="51" width="68" height="10" rx="3" fill={NAVY} />
      <circle cx="46" cy="56" r="15" fill={NAVY} />
      <circle cx="74" cy="56" r="15" fill={NAVY} />
      <circle cx="46" cy="56" r="10.5" fill={DEEP} />
      <circle cx="74" cy="56" r="10.5" fill={DEEP} />
      <Eyes>
        <circle cx="46" cy="56" r="5" fill={GLOW} />
        <circle cx="74" cy="56" r="5" fill={GLOW} />
        <circle cx="42" cy="51" r="2.2" fill={WHITE} />
        <circle cx="70" cy="51" r="2.2" fill={WHITE} />
      </Eyes>
      <Held>
        <path d="M84 76h14v13l13 24c2 5-1 9-6 9H77c-5 0-8-4-6-9l13-24z" fill={PAPER} />
        <path d="M79 101h24l7 12c2 5-1 8-5 8H77c-4 0-7-3-5-8z" fill={BLUE} />
        <rect x="81" y="72" width="20" height="6" rx="3" fill={NAVY} />
        <circle cx="87" cy="110" r="3" fill={GLOW} />
        <circle cx="96" cy="106" r="2.2" fill={WHITE} />
        <circle cx="90" cy="64" r="3" fill={GLOW} />
        <circle cx="99" cy="58" r="2.2" fill={GLOW} />
        <Hand x={76} y={108} p={SOFT} />
      </Held>
    </>
  ),
  // A magnifying glass over one eye.
  reviewer: (
    <>
      <Antenna p={SOFT} x={46} top={12} base={26} />
      <Ears p={SOFT} />
      <Body p={SOFT} />
      <Head p={SOFT} />
      <Visor />
      <Eyes>
        <circle cx="49" cy="57" r="4.5" fill={GLOW} />
      </Eyes>
      <Held>
        <path d="M86 72l17 25" {...stroke(NAVY, 8)} />
        <circle cx="76" cy="57" r="20" fill={PAPER} />
        <circle cx="76" cy="57" r="15.5" fill={NAVY} />
        <circle cx="76" cy="57" r="8.5" fill={GLOW} />
        <circle cx="79" cy="54" r="2.6" fill={WHITE} />
        <Hand x={101} y={96} p={SOFT} />
      </Held>
    </>
  ),
  // A helmet and a shield.
  security: (
    <>
      <Ears p={SOFT} />
      <Body p={SOFT} light={false} />
      <Head p={SOFT} />
      <path d="M54 12h12a3 3 0 0 1 3 3v22H51V15a3 3 0 0 1 3-3z" fill={NAVY} />
      <path d="M32 50a5 5 0 0 1 5-5h46a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H70l-3 9H53l-3-9H37a5 5 0 0 1-5-5z" fill={NAVY} />
      <Eyes>
        <rect x="42" y="51" width="13" height="5" rx="2.5" fill={GLOW} />
        <rect x="65" y="51" width="13" height="5" rx="2.5" fill={GLOW} />
      </Eyes>
      <Held>
        <path d="M60 84l27 9v12c0 11-10 18-27 25-17-7-27-14-27-25V93z" fill={PAPER} />
        <path d="M60 84l27 9v12c0 11-10 18-27 25z" fill={SHADE} />
        <path d="M49 106l8 8 15-16" {...stroke(BLUE, 5)} />
      </Held>
    </>
  ),
  // An open book and a pencil.
  docsWriter: (
    <>
      <Antenna p={PALE} />
      <Ears p={PALE} />
      <Body p={PALE} light={false} />
      <Head p={PALE} />
      <Visor />
      <Eyes>
        <path d="M45 56a5 5 0 0 0 10 0M65 56a5 5 0 0 0 10 0" {...stroke(GLOW, 3.6)} />
      </Eyes>
      <g transform="rotate(-28 97 46)">
        <rect x="93" y="26" width="8" height="34" rx="2" fill={BLUE} />
        <path d="M93 60h8l-4 9z" fill={PAPER} />
        <rect x="93" y="22" width="8" height="6" rx="2" fill={NAVY} />
      </g>
      <Held>
        <path d="M60 98c-9-7-21-9-34-7v31h34z" fill={BLUE} />
        <path d="M60 98c9-7 21-9 34-7v31H60z" fill={DEEP} />
        <path d="M34 101c7 0 13 1 18 4M34 110c7 0 13 1 18 4M86 101c-7 0-13 1-18 4M86 110c-7 0-13 1-18 4" {...stroke(WHITE, 2.4)} />
        <Hand x={27} y={108} p={PALE} />
        <Hand x={93} y={108} p={PALE} />
      </Held>
    </>
  ),
  // A person, on purpose without a face, a name or a likeness.
  human: (
    <>
      <path d="M14 122c0-21 18-32 46-32s46 11 46 32z" fill="#8AC4FF" />
      <path d="M74 91c20 3 32 13 32 31H88c0-15-4-25-14-31z" fill="#69A9E8" />
      <path d="M50 72h20v18c0 6-4 10-10 10s-10-4-10-10z" fill={SHADE} />
      <path d="M46 88l14 16-11 8-9-21zM74 88l-14 16 11 8 9-21z" fill={WHITE} />
      <path d="M40 50c0-13 8-21 20-21s20 8 20 21c0 17-9 29-20 29S40 67 40 50z" fill={PAPER} />
      <path d="M62 79c10-2 18-13 18-29 0-9-4-16-10-19 4 18 2 36-8 48z" fill={SHADE} opacity=".6" />
      <path d="M34 62c-5-26 6-42 26-42s31 16 26 42c-1 4-5 4-6 0-1-9-4-16-10-20-9 5-19 6-28 4-1 5-2 10-2 16-1 4-5 4-6 0z" fill={NAVY} />
    </>
  ),
}

/** One character, as large as its box. */
export function Character({ who, className = 'h-full w-full' }: { who: AgentId | 'human'; className?: string }) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" data-character={who} className={`block ${className}`}>
      {CAST[who]}
    </svg>
  )
}

/** A character in a circle: the human in the loop on the accent, the agents on their own blue. */
export function Avatar({ who, className = '', ground }: { who: AgentId | 'human'; className?: string; ground?: string }) {
  return (
    <span
      className={`block shrink-0 overflow-hidden rounded-full ${className}`}
      style={{ background: ground ?? (who === 'human' ? 'var(--color-accent)' : CAST_GROUND) }}
    >
      <Character who={who} />
    </span>
  )
}
