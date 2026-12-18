import { DomeLogo } from '../DomeLogo'
import { useMessages } from '../../i18n/useLocale'
import { Icon, type IconName } from './icons'

/** The dashboard's own order and icons (dome-governance-dashboard, lib/sections.ts). */
const CARDS = [
  { key: 'events', icon: 'grid' },
  { key: 'workflow', icon: 'workflow' },
  { key: 'compliance', icon: 'shieldCheck' },
  { key: 'export', icon: 'download' },
] as const satisfies readonly { key: string; icon: IconName }[]

/**
 * What the recorded job produced: the Governance Dashboard's home page, redrawn with the dashboard's
 * own words in each language, and the new card marked. The caption says it is a drawing.
 */
export function DashboardHome() {
  const t = useMessages().pages.agents.job.screen
  return (
    <figure className="m-0">
      <div className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border-strong)] bg-[var(--color-bg-base)]">
        <div className="on-hero-surface flex h-12 items-center gap-4 bg-[var(--color-bar)] px-5 text-white md:px-7">
          <DomeLogo size="sm" color="currentColor" />
          <span className="text-[12px] font-medium">Governance Dashboard</span>
        </div>
        <div className="flex flex-col gap-5 px-4 py-6 md:px-7 md:py-8">
          <div>
            <p className="text-[20px] font-semibold leading-[1.3]">Governance Dashboard</p>
            <p className="mt-1 text-[13px] leading-[1.55] text-[var(--color-text-secondary)]">{t.intro}</p>
          </div>
          <ul role="list" className="grid gap-4 sm:grid-cols-2">
            {CARDS.map(({ key, icon }) => {
              const added = key === 'workflow'
              return (
                <li
                  key={key}
                  className={`relative flex flex-col gap-2 rounded-[var(--radius-lg)] border p-[18px] text-[13px] leading-[1.55] text-[var(--color-text-secondary)] ${
                    added
                      ? 'border-[var(--color-accent)] bg-[var(--color-accent-subtle)] ring-1 ring-[var(--color-accent)]'
                      : 'border-[var(--color-border-default)]'
                  }`}
                >
                  <p className="flex items-center gap-2 text-[14px] font-semibold text-[var(--color-text-primary)]">
                    <span className="text-[var(--color-text-accent)]">
                      <Icon name={icon} size={16} />
                    </span>
                    {t.cards[key].title}
                  </p>
                  <p>{t.cards[key].body}</p>
                  {added && (
                    <p className="absolute -top-[11px] right-3.5 rounded-full bg-[var(--color-accent)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-text-on-accent)]">
                      {t.built}
                    </p>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      </div>
      <figcaption className="mt-2.5 text-[12px] leading-[1.5] text-[var(--color-text-tertiary)]">{t.caption}</figcaption>
    </figure>
  )
}
