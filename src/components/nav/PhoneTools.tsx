import { useId, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { Chevron } from './Chevron'
import { localizedHref } from '../../i18n/routes'
import { useLocale, useMessages } from '../../i18n/useLocale'
import { TOOL_GROUPS } from '../../lib/toolMenu'

const row = 'flex min-h-11 items-center text-base font-medium hover:text-[var(--color-text-accent)] aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-4'

/**
 * "Tools" in the phone menu: the same groups as the desktop panel, names only. It starts open, so a
 * visitor sees every tool with one tap on the menu, and folds away for a shorter list.
 */
export function PhoneTools({ onNavigate }: { onNavigate: () => void }) {
  const [open, setOpen] = useState(true)
  const { pathname } = useLocation()
  const locale = useLocale()
  const messages = useMessages()
  const t = messages.nav
  const listId = useId()
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-[60px] w-full items-center justify-between text-2xl font-semibold tracking-tight text-[var(--color-text-primary)]"
      >
        {t.tools}
        <Chevron open={open} size={20} />
      </button>
      <div id={listId} hidden={!open} className="pb-5">
        {TOOL_GROUPS.map((group) => (
          <div key={group.key} className="mb-2">
            <p id={`${listId}-${group.key}`} className="pt-1 text-[13px] font-semibold text-[var(--color-text-accent)]">
              {t.toolGroups[group.key]}
            </p>
            <ul role="list" aria-labelledby={`${listId}-${group.key}`}>
              {group.tools.map((tool) => {
                const to = localizedHref(tool, locale)
                return (
                  <li key={tool}>
                    <Link to={to} onClick={onNavigate} aria-current={pathname === to ? 'page' : undefined} className={row}>
                      {messages.meta[tool].name}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
        <Link
          to={localizedHref('dome', locale)}
          onClick={onNavigate}
          aria-current={pathname === localizedHref('dome', locale) ? 'page' : undefined}
          className={`${row} text-[var(--color-text-accent)]`}
        >
          {t.allTools}
        </Link>
      </div>
    </>
  )
}
