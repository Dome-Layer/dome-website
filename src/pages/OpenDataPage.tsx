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
 * The flagship figures: US real GDP growth for Q1 2008, annualised, from ALFRED (measured
 * 2026-11-17, and recomputed by the dashboard's own story template from the same series). These
 * are 2008 figures, so they do not move with the store; the dashboard shows them live.
 */
const FLAGSHIP = { first: 0.006, run: 15, now: -0.017 } as const

/**
 * A real insight's record, field by field as the collector stores it (the US GDP revision, read
 * from production 2026-12-01). Field names and values are code, shown as they are in every language.
 */
const RECORD = [
  ['insight', 'revision:GDPC1'],
  ['kind', 'revision'],
  ['read', 'fred_alfred GDPC1, vintage 2026-10-29'],
  ['sha256', '36c42c921cec8323…'],
  ['read', 'fred_alfred GDPC1, vintage 2026-11-25'],
  ['sha256', '843bfdfc94862ea6…'],
  ['written_by', 'claude-opus-5-5'],
  ['checked', '9 of 9 figures match'],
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
  const pct = new Intl.NumberFormat(locale, { style: 'percent', minimumFractionDigits: 2, signDisplay: 'always' })
  const stats = [pct.format(FLAGSHIP.first), String(FLAGSHIP.run), pct.format(FLAGSHIP.now)]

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
        <div className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-16 ${TOOL_CONTAINER}`}>
          <div className="flex flex-col gap-5">
            <ToolSectionHeading
              id="flagship-heading"
              eyebrow={text.flagship.eyebrow}
              heading={text.flagship.heading}
              lead={text.flagship.lead}
            />
            <a
              href={ARTICLE_URL}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-text-accent)] underline underline-offset-[3px]"
            >
              {text.flagship.link}
            </a>
          </div>
          <figure className="m-0 flex flex-col gap-3">
            <dl className="m-0 grid grid-cols-3 gap-3">
              {stats.map((value, i) => (
                <div
                  key={text.flagship.stats[i]}
                  className="flex flex-col-reverse justify-end gap-2 rounded-[var(--radius-lg)] border border-[var(--color-border-default)] bg-[var(--color-bg-subtle)] p-4 md:p-5"
                >
                  <dt className="text-[13px] leading-[1.45] text-[var(--color-text-secondary)]">{text.flagship.stats[i]}</dt>
                  <dd className={`m-0 text-[22px] font-bold leading-none tracking-[-0.02em] md:text-[30px] ${i === 1 ? '' : ACCENT}`}>
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            <figcaption className="text-[12px] leading-[1.5] text-[var(--color-text-tertiary)]">{text.flagship.caption}</figcaption>
          </figure>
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
