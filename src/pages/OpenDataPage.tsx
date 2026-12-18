import { useEffect, useState } from 'react'
import { PublicPage } from '../layouts/PublicPage'
import { ProjectClosing } from '../components/project/ProjectClosing'
import {
  ExternalButton,
  RecordCard,
  StepsTimeline,
  TOOL_CONTAINER,
  ToolHero,
  ToolPhoto,
  ToolScreen,
  ToolSectionHeading,
} from '../components/tools/ToolParts'
import { useToolHref } from '../lib/tools'
import { LATEST_PATH, type Latest } from '../lib/openData'
import { localizedHref } from '../i18n/routes'
import { useLocale, useMessages } from '../i18n/useLocale'
import { routeMeta } from '../lib/seo'

export const meta = routeMeta('openData')

const HOST = 'opendata.domelayer.com'
const SCREEN = { slug: 'open-data', width: 1600, height: 956 } as const
const ACCENT = 'text-[var(--color-text-accent)]'
const ARTICLE_URL = 'https://francescoprodomo.com/insights/what-your-model-actually-saw'

/**
 * A real insight's record, field by field as the collector stores it (the energy and ECB rate
 * pattern, read from production 2026-12-18). Field names and values are code, shown as they are in
 * every language.
 */
const RECORD = [
  ['insight', 'lead_lag:energy_then_ecb'],
  ['detector', 'lead_lag'],
  ['read', 'ecb_policy_rates, vintage 2026-10-21'],
  ['sha256', '8d3ba9319cd6de01…'],
  ['read', 'worldbank_pinksheet, vintage 2026-12-02'],
  ['sha256', 'ecc4ac19218de6fc…'],
  ['written_by', 'claude-opus-5-5'],
  ['checked', '18 of 18 figures match'],
  ['published', 'yes'],
] as const

type Load = { state: 'loading' } | { state: 'ready'; latest: Latest } | { state: 'error' }

/** The first three insights, read from the store on load: they change with every collection. */
function useLatest(): Load {
  const [load, setLoad] = useState<Load>({ state: 'loading' })
  useEffect(() => {
    let live = true
    fetch(LATEST_PATH, { headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? (r.json() as Promise<Latest>) : Promise.reject(new Error(String(r.status)))))
      .then((latest) => {
        if (live) setLoad(latest.insights.length ? { state: 'ready', latest } : { state: 'error' })
      })
      .catch(() => {
        if (live) setLoad({ state: 'error' })
      })
    return () => {
      live = false
    }
  }, [])
  return load
}

function Found({ dashboardHref }: { dashboardHref: string }) {
  const t = useMessages().pages.openData.found
  const load = useLatest()

  if (load.state !== 'ready') {
    return (
      <p
        role="status"
        className="rounded-[var(--radius-lg)] border border-[var(--color-border-default)] bg-[var(--color-bg-subtle)] p-6 text-[15px] text-[var(--color-text-secondary)]"
      >
        {load.state === 'loading' ? t.loading : t.error}
      </p>
    )
  }
  return (
    <ul className="grid gap-5 md:grid-cols-3">
      {load.latest.insights.map((insight) => (
        <li key={insight.id}>
          <article className="flex h-full flex-col gap-3 rounded-[var(--radius-lg)] border border-[var(--color-border-default)] bg-[var(--color-bg-subtle)] p-6">
            <p lang="en" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px]">
              <span className="rounded-full border border-[var(--color-border-accent)] px-2.5 py-[2px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-accent)]">
                {insight.tag}
              </span>
              <span className="text-[var(--color-text-tertiary)]">{insight.sources.join(', ')}</span>
            </p>
            <h3 lang="en" className="grow text-[18px] font-semibold leading-[1.4]">
              {insight.headline}
            </h3>
            <p className="text-[13px] text-[var(--color-text-secondary)]">
              {t.checked.replace('{checked}', String(insight.checked)).replace('{total}', String(insight.total))}
            </p>
            <a
              href={dashboardHref}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-text-accent)] underline-offset-[3px] hover:underline"
            >
              {t.evidence}
              <span className="sr-only" lang="en">
                : {insight.headline}
              </span>
            </a>
          </article>
        </li>
      ))}
    </ul>
  )
}

/**
 * Open Data: the tool page for the public dashboard at opendata.domelayer.com (canvas signed off
 * 2026-11-25, Phase 2A step 5). It replaced the ledger page (2026-11-24), which published the
 * store's log; the dashboard now shows what the store found, and the log lives on as its run strip.
 */
export default function OpenDataPage() {
  const locale = useLocale()
  const messages = useMessages()
  const text = messages.pages.openData
  const name = messages.meta.openData.name
  const href = useToolHref(HOST)

  return (
    <PublicPage>
      <ToolHero
        name={name}
        labelledBy="tool-heading"
        phaseLabel={<p className={`text-[11px] font-semibold uppercase tracking-[0.18em] ${ACCENT}`}>{text.phase}</p>}
        badge={
          <span className="rounded-full border border-[var(--color-border-accent)] px-2.5 py-[3px] text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-text-accent)]">
            {text.badge}
          </span>
        }
        tagline={text.tagline}
        lead={text.lead}
        actions={
          <>
            <ExternalButton href={href}>{text.open}</ExternalButton>
            <a
              href="#how"
              className="inline-flex items-center rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-7 py-3.5 text-sm font-semibold hover:bg-[var(--color-bg-muted)]"
            >
              {text.howLink}
            </a>
          </>
        }
        screen={<ToolScreen screen={SCREEN} alt={text.shot.alt} caption={text.shot.caption} label={HOST} />}
      />

      <section aria-labelledby="why-heading" className="border-t border-[var(--color-border-subtle)] py-20 md:py-24">
        <div className={`flex flex-col gap-12 ${TOOL_CONTAINER}`}>
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
            <ToolSectionHeading id="why-heading" eyebrow={text.why.eyebrow} heading={text.why.heading} />
            <div className="flex flex-col gap-4">
              {text.why.paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-[17px] leading-[1.75] text-[var(--color-text-secondary)]">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
          <ul className="grid gap-5 md:grid-cols-3">
            {text.why.outcomes.map((outcome) => (
              <li
                key={outcome.title}
                className="flex flex-col gap-2 rounded-[var(--radius-lg)] border border-[var(--color-border-default)] bg-[var(--color-bg-subtle)] p-6"
              >
                <h3 className="text-[17px] font-semibold leading-[1.35]">{outcome.title}</h3>
                <p className="text-[15px] leading-[1.6] text-[var(--color-text-secondary)]">{outcome.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="found-heading" className="border-t border-[var(--color-border-subtle)] py-20 md:py-24">
        <div className={`flex flex-col gap-10 ${TOOL_CONTAINER}`}>
          <ToolSectionHeading id="found-heading" eyebrow={text.found.eyebrow} heading={text.found.heading} lead={text.found.lead} />
          <Found dashboardHref={href} />
          {text.found.english && <p className="text-[13px] text-[var(--color-text-secondary)]">{text.found.english}</p>}
        </div>
      </section>

      <section
        id="how"
        aria-labelledby="how-heading"
        className="scroll-mt-20 border-y border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)] py-20 md:py-24"
      >
        <div className={`flex flex-col gap-12 ${TOOL_CONTAINER}`}>
          <ToolSectionHeading id="how-heading" eyebrow={text.how.eyebrow} heading={text.how.heading} lead={text.how.lead} />
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
            <StepsTimeline
              steps={text.how.stages}
              accent={ACCENT}
              kicker={(index) => `${String(index + 1).padStart(2, '0')} · ${text.how.stages[index].who}`}
            />
            <ToolPhoto id="textureNetwork" />
          </div>
        </div>
      </section>

      <section aria-labelledby="flagship-heading" className="py-20 md:py-24">
        <div className={`grid gap-8 lg:grid-cols-2 lg:gap-16 ${TOOL_CONTAINER}`}>
          <ToolSectionHeading id="flagship-heading" eyebrow={text.flagship.eyebrow} heading={text.flagship.heading} />
          <div className="flex flex-col items-start gap-5">
            <p className="text-[17px] leading-[1.75] text-[var(--color-text-secondary)]">{text.flagship.lead}</p>
            <a
              href={ARTICLE_URL}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-text-accent)] underline underline-offset-[3px]"
            >
              {text.flagship.link}
            </a>
          </div>
        </div>
      </section>

      <section aria-labelledby="record-heading" className="border-t border-[var(--color-border-subtle)] py-20 md:py-24">
        <div className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-16 ${TOOL_CONTAINER}`}>
          <ToolSectionHeading id="record-heading" eyebrow={text.record.eyebrow} heading={text.record.heading} lead={text.record.lead} />
          <figure className="m-0 flex flex-col gap-2.5">
            <RecordCard rows={RECORD} />
            <figcaption className="text-[12px] text-[var(--color-text-tertiary)]">{text.record.caption}</figcaption>
          </figure>
        </div>
      </section>

      <section aria-labelledby="limits-heading" className="border-t border-[var(--color-border-subtle)] py-20 md:py-24">
        <div className={`flex flex-col gap-10 ${TOOL_CONTAINER}`}>
          <ToolSectionHeading id="limits-heading" eyebrow={text.limits.eyebrow} heading={text.limits.heading} />
          <ul className="grid gap-6 md:grid-cols-3">
            {text.limits.items.map((item) => (
              <li key={item.title} className="flex flex-col gap-3 border-t border-[var(--color-border-strong)] pt-6">
                <h3 className="text-lg font-semibold leading-[1.3]">{item.title}</h3>
                <p className="text-[15px] leading-[1.65] text-[var(--color-text-secondary)]">{item.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ProjectClosing
        text={{ heading: text.closing.heading, body: `${text.closing.body} ${text.closing.note}` }}
        primary={{ label: text.open, to: href }}
        secondary={{ label: messages.pages.tools.allTools, to: localizedHref('dome', locale) }}
      />
    </PublicPage>
  )
}
