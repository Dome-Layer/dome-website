import { Avatar } from '../../components/agents/cast'
import { ForwardLink } from '../../components/ui/Button'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { AGENT_IDS } from '../../content/agents'
import { localizedHref } from '../../i18n/routes'
import { useLocale, useMessages } from '../../i18n/useLocale'

/** The band that leads to the Agents page: the human in the loop, then the team they direct. */
export function HomeAgents() {
  const locale = useLocale()
  const t = useMessages().pages.home.agents
  return (
    <section className="bg-[var(--color-bg-base)] py-20 md:py-24">
      <div className="mx-auto grid max-w-[1280px] items-center gap-10 px-6 md:px-12 lg:grid-cols-2 lg:gap-16">
        <SectionHeading eyebrow={t.eyebrow} heading={t.heading} lead={t.lead}>
          <ForwardLink to={localizedHref('agents', locale)}>{t.cta}</ForwardLink>
        </SectionHeading>
        <div aria-hidden="true" className="flex flex-col items-center gap-5 md:gap-6">
          <Avatar
            who="human"
            className="h-24 w-24 shadow-[0_0_0_6px_var(--color-bg-base),0_0_0_8px_var(--color-text-accent)] md:h-28 md:w-28"
          />
          <div className="grid grid-cols-4 gap-4 md:gap-5">
            {AGENT_IDS.map((id) => (
              <Avatar key={id} who={id} className="h-16 w-16 md:h-[88px] md:w-[88px]" />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
