import { Link } from 'react-router'
import { MediaSplit } from '../../components/media/MediaSplit'
import { ForwardLink } from '../../components/ui/Button'
import { Eyebrow } from '../../components/ui/Eyebrow'
import { localizedHref } from '../../i18n/routes'
import { useLocale, useMessages } from '../../i18n/useLocale'
import { MENU_TOOLS } from '../../lib/toolMenu'

/** The tools at a glance, each a link to its page, beside the tablet picture; then on to the tools page. */
export function HomeTools() {
  const locale = useLocale()
  const messages = useMessages()
  const t = messages.pages.home.tools
  return (
    <MediaSplit
      media={
        <img
          src="/DOME%20iPad%20Mockup.png"
          alt={messages.media.tabletMockup}
          width={760}
          height={570}
          loading="lazy"
          className="-mr-20 w-[640px] max-w-none [mask-image:linear-gradient(90deg,transparent_0%,#000_30%)] [-webkit-mask-image:linear-gradient(90deg,transparent_0%,#000_30%)]"
        />
      }
    >
      <div className="flex max-w-[520px] flex-col gap-5">
        <Eyebrow>{t.eyebrow}</Eyebrow>
        <h2 className="text-[32px] font-bold leading-[1.15] tracking-[-0.025em] md:text-[40px]">{t.heading}</h2>
        <p className="text-[17px] leading-[1.7] text-[var(--color-text-secondary)]">{t.lead}</p>
        <ul className="flex flex-wrap gap-2">
          {MENU_TOOLS.map((id) => (
            <li key={id}>
              <Link
                to={localizedHref(id, locale)}
                className="inline-flex min-h-9 items-center rounded-full border border-[var(--color-border-strong)] bg-[var(--color-bg-base)] px-3.5 text-[13px] font-medium transition-colors duration-150 hover:border-[var(--color-accent)] hover:text-[var(--color-text-accent)]"
              >
                {messages.meta[id].name}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-2">
          <ForwardLink to={localizedHref('dome', locale)}>{t.all}</ForwardLink>
        </div>
      </div>
    </MediaSplit>
  )
}
