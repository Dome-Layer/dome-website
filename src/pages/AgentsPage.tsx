import { useRef, type CSSProperties } from 'react'
import { motion, useTransform, type MotionValue } from 'framer-motion'
import { PublicPage } from '../layouts/PublicPage'
import { AgentDome } from '../components/agents/AgentDome'
import { Avatar, Character } from '../components/agents/cast'
import { DashboardHome } from '../components/agents/DashboardHome'
import { Icon, type IconName } from '../components/agents/icons'
import { FullBleedSection } from '../components/media/FullBleedSection'
import { ProjectClosing } from '../components/project/ProjectClosing'
import { ScreenPicture } from '../components/tools/ToolParts'
import { ForwardLink } from '../components/ui/Button'
import { Eyebrow } from '../components/ui/Eyebrow'
import { ArrowRight } from '../components/ui/icons'
import { Reveal } from '../components/ui/Reveal'
import { SectionHeading } from '../components/ui/SectionHeading'
import { AGENTS_PAGE_TOOLS, AGENT_IDS, CAST_GROUND, JOB_ANCHOR, JOB_STEPS, TOOLS_ANCHOR } from '../content/agents'
import { TOOL_PAGES } from '../content/toolPages'
import { OPEN_DATA_SCREEN } from '../lib/openData'
import { useTryHref } from '../lib/project'
import { useMediaQuery } from '../lib/useMediaQuery'
import { useScrollProgress } from '../lib/useScrollProgress'
import { localizedHref } from '../i18n/routes'
import { useLocale, useMessages } from '../i18n/useLocale'
import type { AgentsText } from '../i18n/messages/types'
import { routeMeta } from '../lib/seo'

export const meta = routeMeta('agents')

const container = 'mx-auto max-w-[1280px] px-6 md:px-12'
const small = 'text-[15px] leading-[1.6] text-[var(--color-text-secondary)]'
const label = 'text-[12px] font-medium leading-[1.6] text-[var(--color-text-tertiary)]'
const button = 'inline-flex items-center gap-2 rounded-[var(--radius-md)] px-7 py-3.5 text-sm font-semibold transition-colors'

/**
 * The AI agent team that helps build DOME (DOME_DECISIONS 2026-12-18, canvas signed off the same
 * day): who does what, the one job finished so far, what a person has to approve, and why the tools
 * themselves are not agents. The approving person is a generic human in the loop, by decision.
 */
export default function AgentsPage() {
  const locale = useLocale()
  const messages = useMessages()
  const t = messages.pages.agents
  const tryHref = useTryHref()
  return (
    <PublicPage>
      <Opening t={t} />
      <Team t={t} />
      <Job t={t} />
      <Control t={t} />
      <InsideTheTools t={t} />
      <ProjectClosing
        text={t.closing}
        primary={{ label: messages.common.tryTool, to: tryHref }}
        secondary={{ label: t.ask, to: localizedHref('contact', locale) }}
      />
    </PublicPage>
  )
}

function Opening({ t }: { t: AgentsText }) {
  return (
    <section className="relative overflow-hidden pb-14 pt-[calc(6.5rem+var(--dome-banner-h,0px))] md:pb-20 md:pt-[calc(7.5rem+var(--dome-banner-h,0px))]">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_50%_70%_at_76%_46%,rgba(0,112,224,0.12)_0%,transparent_70%)] dark:bg-[radial-gradient(ellipse_50%_70%_at_76%_46%,rgba(0,112,224,0.26)_0%,transparent_70%)]"
      />
      <div className={`relative grid items-center gap-2 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10 ${container}`}>
        <div className="flex flex-col gap-5">
          <Eyebrow>{t.hero.eyebrow}</Eyebrow>
          <h1 className="text-balance text-[40px] font-bold leading-[1.08] tracking-[-0.03em] md:text-[56px]">{t.hero.heading}</h1>
          <p className="max-w-[560px] text-[17px] leading-[1.7] text-[var(--color-text-secondary)] md:text-[18px]">{t.hero.lead}</p>
          <div className="mt-1 flex flex-wrap gap-3">
            <a
              href={`#${JOB_ANCHOR}`}
              className={`${button} bg-[var(--color-accent)] text-[var(--color-text-on-accent)] hover:bg-[var(--color-accent-hover)]`}
            >
              {t.hero.seeJob}
              <ArrowRight />
            </a>
            <a
              href={`#${TOOLS_ANCHOR}`}
              className={`${button} border border-[var(--color-border-strong)] bg-[var(--color-bg-base)] hover:bg-[var(--color-bg-muted)]`}
            >
              {t.hero.toolsUse}
            </a>
          </div>
          <p className="text-[13px] leading-[1.6] text-[var(--color-text-secondary)]">{t.hero.note}</p>
        </div>
        <AgentDome />
      </div>
    </section>
  )
}

/** Eight cards: the character, its job, and the limit of what it may change. */
function Team({ t }: { t: AgentsText }) {
  return (
    <section className="border-y border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)] py-20 md:py-24">
      <div className={`flex flex-col gap-10 md:gap-12 ${container}`}>
        <SectionHeading {...t.team} />
        <ul role="list" className="grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {AGENT_IDS.map((id, index) => {
            const member = t.team.members[id]
            return (
              <Reveal
                as="li"
                key={id}
                turn={index % 4}
                className="cast-card grid grid-cols-[116px_minmax(0,1fr)] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border-default)] bg-[var(--color-bg-base)] sm:flex sm:flex-col"
              >
                <div
                  className="flex items-end justify-center bg-[radial-gradient(rgba(138,210,255,0.28)_1px,transparent_1.5px)] bg-[length:14px_14px] sm:h-[164px]"
                  style={{ backgroundColor: CAST_GROUND }}
                >
                  <Character who={id} className="h-[116px] w-[116px] sm:h-[152px] sm:w-[152px]" />
                </div>
                <div className="flex grow flex-col gap-1.5 p-4 sm:gap-2 sm:p-6">
                  <p className={label}>{member.phase}</p>
                  <h3 className="text-[18px] font-semibold leading-[1.35] tracking-[-0.01em]">{member.name}</h3>
                  <p className={`grow ${small}`}>{member.body}</p>
                  <p className="mt-1 flex items-center gap-2 text-[13px] font-medium sm:mt-2 sm:border-t sm:border-[var(--color-border-default)] sm:pt-3.5">
                    <span className="text-[var(--color-text-tertiary)]">
                      <Icon name="lock" size={14} />
                    </span>
                    {member.limit}
                  </p>
                </div>
              </Reveal>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

/** Where the job holds still while it plays. The same query as the `pinned:` variant in index.css. */
const PINNED = '(min-width: 1024px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)'
const PHONE = '(max-width: 1023px) and (prefers-reduced-motion: no-preference)'
/**
 * The share of the scroll the four steps take; the rest lets the finished line rest a moment. The
 * scroll is 2.2 screens (the 270vh runway less the one on screen, plus half a screen of lead), and
 * each step takes half a screen, so the first is complete exactly when the frame pins.
 */
const STEPS_SHARE = (JOB_STEPS.length * 0.5) / 2.2

/**
 * The recorded job: four steps, each as wide as the minutes it took, and what came out of it.
 *
 * On a desktop the timeline holds still while you scroll, like "Four phases" on the home page: the
 * line of minutes draws across and each step's words arrive with it. The first step draws on the way
 * in, so a link to the job never lands on an empty line. Below `lg` the line draws down, step by step.
 *
 * The runway is plain CSS (`pinned:`), not set by a script, so the page has its final height from
 * the start and a link to a section further down lands where it should.
 */
function Job({ t }: { t: AgentsText }) {
  const pinned = useMediaQuery(PINNED)
  const phone = useMediaQuery(PHONE)
  const runway = useRef<HTMLDivElement>(null)
  const along = useScrollProgress(runway, pinned ? { kind: 'runway', lead: 0.5 } : { kind: 'off' })
  return (
    <section id={JOB_ANCHOR} className="scroll-mt-16 bg-[var(--color-bg-base)] pb-20 pt-20 md:pb-24 md:pt-24 pinned:scroll-mt-0 pinned:pt-0">
      <div ref={runway} className="pinned:h-[270vh]">
        <div className={`flex flex-col gap-12 pinned:sticky pinned:top-0 pinned:h-screen pinned:justify-center pinned:pt-[calc(4rem+var(--dome-banner-h,0px))] ${container}`}>
          <SectionHeading {...t.job} />
          <ol
            className="grid lg:gap-1 lg:[grid-template-columns:var(--job-columns)]"
            style={{ '--job-columns': JOB_STEPS.map((step) => `${step.minutes}fr`).join(' ') } as CSSProperties}
          >
            {JOB_STEPS.map((step, index) => (
              <Step key={step.start} t={t} index={index} along={along} phone={phone} />
            ))}
          </ol>
        </div>
      </div>
      <div className={`mt-12 grid items-center gap-9 lg:mt-20 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-14 pinned:mt-0 ${container}`}>
        <Reveal className="flex flex-col gap-7">
          <h3 className="text-[28px] font-bold leading-[1.15] tracking-[-0.025em]">{t.job.outcome.heading}</h3>
          <ul role="list" className="flex flex-col gap-5">
            {t.job.outcome.items.map((item) => (
              <li key={item.text} className="grid grid-cols-[48px_minmax(0,1fr)] gap-3">
                <span className="text-[40px] font-bold leading-none tracking-[-0.03em] text-[var(--color-text-accent)]">{item.figure}</span>
                <span className={`pt-1.5 ${small}`}>{item.text}</span>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal turn={1} className="min-w-0">
          <DashboardHome />
        </Reveal>
      </div>
    </section>
  )
}

/** The line has round ends: left and right on a desktop, top and bottom on a phone. */
const corners =
  'group-first:rounded-t-[var(--radius-lg)] group-last:rounded-b-[var(--radius-lg)] lg:group-first:rounded-l-[var(--radius-lg)] lg:group-first:rounded-tr-none lg:group-last:rounded-r-[var(--radius-lg)] lg:group-last:rounded-bl-none'

function Step({ t, index, along, phone }: { t: AgentsText; index: number; along: MotionValue<number>; phone: boolean }) {
  const step = JOB_STEPS[index]
  const text = t.job.steps[index]
  const human = step.who === 'human'
  const avatar = 'h-[34px] w-[34px] xl:h-[42px] xl:w-[42px]'

  // On a desktop each step has its own slice of the runway; on a phone, its own way past the line.
  const row = useRef<HTMLLIElement>(null)
  const slice = STEPS_SHARE / JOB_STEPS.length
  const across = useTransform(along, [index * slice, (index + 1) * slice], [0, 1])
  const down = useScrollProgress(row, phone ? { kind: 'line', at: 0.75 } : { kind: 'off' })
  const drawn = phone ? down : across
  const line = useTransform(drawn, (v) => {
    if (v >= 1) return 'none'
    const rest = `${((1 - v) * 100).toFixed(2)}%`
    return phone ? `inset(0 0 ${rest} 0)` : `inset(0 ${rest} 0 0)`
  })
  const opacity = useTransform(drawn, [0.1, 0.45], [0, 1])
  const y = useTransform(drawn, [0.1, 0.45], [16, 0])

  return (
    <li ref={row} className="group grid grid-cols-[100px_minmax(0,1fr)] gap-x-[18px] lg:flex lg:flex-col">
      {/* A faint track under the line shows where it is going. */}
      <div className={`bg-[var(--color-bg-muted)] ${corners}`}>
        <motion.div
          // Remounted when the direction changes, so no half-drawn value is left behind.
          key={phone ? 'down' : 'across'}
          data-drawn
          style={{ clipPath: line }}
          className={`flex h-full flex-col items-center justify-center gap-2 py-4 text-center lg:h-[132px] lg:items-start lg:px-4 lg:py-0 lg:text-left xl:h-[104px] xl:flex-row xl:items-center xl:justify-start xl:gap-3 ${corners} ${
            human
              ? 'border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-bg-base)] max-lg:border-t-0'
              : 'bg-[var(--color-accent)] text-[var(--color-text-on-accent)]'
          }`}
        >
          {step.who === 'human' ? (
            <Avatar who="human" className={avatar} />
          ) : (
            <span className="flex max-w-[76px] flex-wrap justify-center gap-1 lg:max-w-none lg:flex-nowrap lg:gap-0 lg:[&>*+*]:-ml-[10px] xl:[&>*+*]:-ml-[15px]">
              {step.who.map((id) => (
                <Avatar key={id} who={id} className={`${avatar} ring-2 ring-[var(--color-accent)]`} />
              ))}
            </span>
          )}
          <p className="whitespace-nowrap text-[24px] font-bold leading-none tracking-[-0.02em] lg:text-[26px]">
            {step.minutes} {t.job.minutes}
            <span
              className={`mt-1.5 block text-[12px] font-medium tracking-normal lg:text-[13px] ${human ? 'text-[var(--color-text-secondary)]' : ''}`}
            >
              {text.who}
            </span>
          </p>
        </motion.div>
      </div>
      <motion.div data-drawn style={{ opacity, y }} className="flex flex-col gap-1.5 py-5 lg:pb-0 lg:pr-5 lg:pt-[18px]">
        <p className="text-[13px] tabular-nums text-[var(--color-text-tertiary)]">{step.start}</p>
        <h3 className="text-[18px] font-semibold leading-[1.35] tracking-[-0.01em]">{text.title}</h3>
        <p className={small}>{text.body}</p>
      </motion.div>
    </li>
  )
}

const NEVER = [
  { key: 'live', icon: 'rocket' },
  { key: 'database', icon: 'database' },
  { key: 'limits', icon: 'shield' },
  { key: 'money', icon: 'wallet' },
] as const satisfies readonly { key: keyof AgentsText['control']['never']; icon: IconName }[]

/** The plan a person approved, shortened, beside the two approvals and the standing limits. */
function Control({ t }: { t: AgentsText }) {
  const { plan } = t.control
  const part = 'flex flex-col gap-2 border-b border-[var(--color-border-default)] px-6 py-5'
  return (
    <FullBleedSection media="textureNetwork" className="border-y border-[var(--color-border-subtle)]">
      <div className="grid items-center gap-12 py-20 md:py-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <Reveal as="figure" className="m-0 max-lg:order-last">
          <div className="overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border-strong)] bg-[var(--color-bg-base)]">
            <div className={part}>
              <p className={label}>{plan.label}</p>
              <p className="text-[20px] font-semibold leading-[1.35] tracking-[-0.01em]">{plan.title}</p>
              <p className="text-[13px] leading-[1.55] text-[var(--color-text-secondary)]">{plan.by}</p>
            </div>
            <div className={part}>
              <p className={label}>{plan.decideLabel}</p>
              <p className="text-[15px] leading-[1.6]">{plan.decide}</p>
            </div>
            <div className={part}>
              <p className={label}>{plan.touchLabel}</p>
              <ul role="list" className="flex flex-col gap-2">
                {plan.touches.map((item) => (
                  <li key={item} className="flex justify-between gap-4 text-[14px] leading-[1.5] text-[var(--color-text-secondary)]">
                    {item}
                    <span className="font-semibold text-[var(--color-text-primary)]">{plan.no}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="reveal-last flex items-center gap-3.5 bg-[var(--color-accent)] px-6 py-5 text-[var(--color-text-on-accent)]">
              <Avatar who="human" ground="#0B4F96" className="h-12 w-12" />
              <p className="text-[13px] leading-[1.45]">
                <span className="block text-[16px] font-semibold">{plan.approved}</span>
                {plan.approvedWhen}
              </p>
              <span className="ml-auto">
                <Icon name="userCheck" size={26} />
              </span>
            </div>
          </div>
          <figcaption className="mt-2.5 text-[12px] leading-[1.5] text-[var(--color-text-secondary)]">{plan.caption}</figcaption>
        </Reveal>
        <div className="flex flex-col gap-9">
          <SectionHeading eyebrow={t.control.eyebrow} heading={t.control.heading} />
          <ol className="grid gap-7 sm:grid-cols-2">
            {t.control.gates.map((gate) => (
              <li key={gate.title} className="flex flex-col gap-1.5 border-t-2 border-[var(--color-accent)] pt-[18px]">
                <h3 className="text-[18px] font-semibold leading-[1.35] tracking-[-0.01em]">{gate.title}</h3>
                <p className={small}>{gate.body}</p>
              </li>
            ))}
          </ol>
          <div className="flex flex-col gap-4">
            <h3 className="text-[16px] font-semibold leading-[1.35]">{t.control.neverHeading}</h3>
            <ul role="list" className="grid gap-x-7 gap-y-3 sm:grid-cols-2">
              {NEVER.map(({ key, icon }) => (
                <li key={key} className="flex items-center gap-3 text-[15px] font-medium leading-[1.4]">
                  <span className="text-[var(--color-text-secondary)]">
                    <Icon name={icon} />
                  </span>
                  {t.control.never[key]}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </FullBleedSection>
  )
}

/** What "agent" does not mean here: in each tool AI does one part, and something else keeps control. */
function InsideTheTools({ t }: { t: AgentsText }) {
  const locale = useLocale()
  const messages = useMessages()
  const tools = messages.pages.tools
  const shots = {
    agentFlow: { screen: TOOL_PAGES.agentFlow.screen, alt: tools.agentFlow.shot.alt },
    llmCouncil: { screen: TOOL_PAGES.llmCouncil.screen, alt: tools.llmCouncil.shot.alt },
    openData: { screen: OPEN_DATA_SCREEN, alt: messages.pages.openData.shot.alt },
  }
  return (
    <section id={TOOLS_ANCHOR} className="scroll-mt-16 bg-[var(--color-bg-base)] py-20 md:py-24">
      <div className={`flex flex-col gap-12 ${container}`}>
        <SectionHeading {...t.tools} />
        <ul role="list" className="grid gap-6 lg:grid-cols-3">
          {AGENTS_PAGE_TOOLS.map((id, index) => {
            const item = t.tools.items[id]
            return (
              <Reveal
                as="li"
                key={id}
                turn={index}
                className="flex flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border-default)] bg-[var(--color-bg-base)]"
              >
                <div className="aspect-[16/9.4] overflow-hidden border-b border-[var(--color-border-default)]">
                  {/* The council's page has wide margins, so its card shows the middle of it larger. */}
                  <div className={id === 'llmCouncil' ? 'origin-[50%_14%] scale-[1.75]' : undefined}>
                    <ScreenPicture {...shots[id]} lazy sizes="(min-width: 1024px) 400px, 100vw" />
                  </div>
                </div>
                <div className="flex grow flex-col gap-4 p-6">
                  <h3 className="text-[22px] font-semibold leading-[1.35] tracking-[-0.01em]">{messages.meta[id].name}</h3>
                  <dl className="flex grow flex-col gap-3 text-[15px] leading-[1.55]">
                    <div>
                      <dt className="text-[12px] font-semibold leading-[1.5] text-[var(--color-text-tertiary)]">{t.tools.aiLabel}</dt>
                      <dd>{item.ai}</dd>
                    </div>
                    <div>
                      <dt className="text-[12px] font-semibold leading-[1.5] text-[var(--color-text-tertiary)]">{t.tools.controlLabel}</dt>
                      <dd>{item.control}</dd>
                    </div>
                  </dl>
                  <ForwardLink to={localizedHref(id, locale)}>{item.link}</ForwardLink>
                </div>
              </Reveal>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
