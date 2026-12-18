/**
 * What the Open Data tool page reads from the store: the first three published insights, cut down
 * from `public/dashboard.json` by this site's Worker at LATEST_PATH.
 *
 * `dashboard.json` is written by `dome-open-data` after each collection and is the same object the
 * dashboard at opendata.domelayer.com reads. The tool page needs only a teaser of it, so the Worker
 * hands over the headlines and their check counts, never the charts or the values behind them.
 *
 * The path and the trim live here rather than in the Worker so the page, the Worker and their tests
 * cannot drift apart.
 */

/** The dashboard's own host. */
export const OPEN_DATA_HOST = 'opendata.domelayer.com'

/** The dashboard's screenshot in public/screens, as `ToolScreen` takes it. */
export const OPEN_DATA_SCREEN = { slug: 'open-data', width: 1600, height: 956 } as const

export const LATEST_PATH = '/api/open-data/latest'

/** How many insights the tool page shows ("what it found this week", canvas signed off 2026-11-25). */
export const LATEST_COUNT = 3

export interface LatestInsight {
  id: string
  /** Milestone, Outlier, Revision, Pattern: the collector's own word, shown as it is. */
  tag: string
  headline: string
  checked: number
  total: number
  /** Publisher names, in the registry's own wording. */
  sources: string[]
}

export interface Latest {
  as_of: string
  series: number
  insights: LatestInsight[]
}

interface DashboardInsight {
  id?: unknown
  tag?: unknown
  headline?: unknown
  checked?: unknown
  total?: unknown
  sources?: { name?: unknown }[]
}

interface DashboardObject {
  as_of?: unknown
  insights?: DashboardInsight[]
  collector?: { totals?: { series?: unknown } }
}

const text = (value: unknown) => (typeof value === 'string' ? value : '')
const count = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? value : 0)

/**
 * The teaser, out of the full dashboard object. Only insights that passed every check are kept
 * (the collector publishes nothing else, so this is a second lock, not the first), and only the
 * fields listed in LatestInsight leave: no chart, no value, no evidence record.
 */
export function latestFrom(dashboard: unknown): Latest {
  const d = (dashboard ?? {}) as DashboardObject
  const insights = (Array.isArray(d.insights) ? d.insights : [])
    .map((i) => ({
      id: text(i.id),
      tag: text(i.tag),
      headline: text(i.headline),
      checked: count(i.checked),
      total: count(i.total),
      sources: (Array.isArray(i.sources) ? i.sources : []).map((s) => text(s?.name)).filter(Boolean),
    }))
    .filter((i) => i.id && i.headline && i.total > 0 && i.checked === i.total)
    .slice(0, LATEST_COUNT)
  return { as_of: text(d.as_of), series: count(d.collector?.totals?.series), insights }
}
