import { useEffect, useId, useRef, type FocusEvent, type MouseEvent } from 'react'
import { Link, useLocation } from 'react-router'
import { Chevron } from './Chevron'
import { ToolIcon } from './ToolIcon'
import { ForwardLink } from '../ui/Button'
import { localizedHref } from '../../i18n/routes'
import { useLocale, useMessages } from '../../i18n/useLocale'
import { OPEN_DATA_HOST } from '../../lib/openData'
import { RUN_ANCHOR } from '../../lib/project'
import { useToolHref } from '../../lib/tools'
import { isToolsPath, TOOL_GROUPS, type MenuToolId, type ToolGroupKey } from '../../lib/toolMenu'

interface ToolsPanelProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * "Tools" in the desktop top bar: a button that opens a panel with all seven tools across the width
 * of the page (DOME_DECISIONS 2026-12-18). A disclosure, like the language menu: Escape closes it
 * and hands focus back, and so does a click outside, following a link or tabbing past the end.
 *
 * The header is the panel's containing block, so nothing between the two may be positioned. The
 * links are always in the document, so the prerendered page carries them. It opens with a quick fade
 * while its content slides down into place, and fades out (`panel-fade`, `panel-slide` in index.css).
 */
export function ToolsPanel({ open, onOpenChange }: ToolsPanelProps) {
  const { pathname } = useLocation()
  const locale = useLocale()
  const messages = useMessages()
  const t = messages.nav
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const panelId = useId()
  const openDataHref = useToolHref(OPEN_DATA_HOST)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      onOpenChange(false)
      button.current?.focus()
    }
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) onOpenChange(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open, onOpenChange])

  // Only a move of focus to something else closes the panel. A click on its empty space, and any
  // click on a link in Safari, moves focus to nothing: closing then would swallow that click.
  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null
    if (next && !root.current?.contains(next)) onOpenChange(false)
  }

  const closeOnLink = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as Element).closest('a')) onOpenChange(false)
  }

  const here = isToolsPath(pathname)

  const group = (key: ToolGroupKey, listClass = '') => {
    const tools: readonly MenuToolId[] = TOOL_GROUPS.find((g) => g.key === key)!.tools
    const headingId = `${panelId}-${key}`
    return (
      <div>
        <p id={headingId} className="px-3 pb-2 text-[13px] font-semibold text-[var(--color-text-secondary)]">
          {t.toolGroups[key]}
        </p>
        <ul role="list" aria-labelledby={headingId} className={`grid gap-1 ${listClass}`}>
          {tools.map((tool) => {
            const to = localizedHref(tool, locale)
            return (
              <li key={tool}>
                <Link
                  to={to}
                  aria-current={pathname === to ? 'page' : undefined}
                  className="flex items-start gap-3.5 rounded-lg p-3 transition-colors duration-150 hover:bg-[var(--color-bg-muted)] aria-[current=page]:bg-[var(--color-bg-muted)]"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[var(--color-bg-accent)] text-[var(--color-text-accent)]">
                    <ToolIcon tool={tool} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[15px] font-semibold leading-[1.35]">{messages.meta[tool].name}</span>{' '}
                    <span className="mt-0.5 block text-[13px] leading-[1.45] text-[var(--color-text-secondary)]">
                      {t.toolLines[tool]}
                    </span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    )
  }

  return (
    <div ref={root} onBlur={onBlur}>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => onOpenChange(!open)}
        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-2 text-[13px] font-medium transition-colors duration-150 xl:px-3 ${
          open
            ? 'bg-[var(--color-bg-muted)] text-[var(--color-text-primary)]'
            : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text-primary)]'
        }`}
      >
        {/* The section the page belongs to is underlined, like the current page's own link. */}
        <span className={here ? 'text-[var(--color-text-primary)] underline decoration-2 underline-offset-8' : undefined}>
          {t.tools}
        </span>
        <Chevron open={open} />
      </button>

      {/* Dims the page behind the panel; a click on it closes. */}
      <div
        hidden={!open}
        aria-hidden="true"
        onClick={() => onOpenChange(false)}
        className="panel-fade absolute inset-x-0 top-full h-dvh bg-black/50"
      />

      {/* On the page colour, not the bar's blue: .on-page-surface restores the page tokens here. */}
      <div
        id={panelId}
        hidden={!open}
        onClick={closeOnLink}
        className="panel-fade on-page-surface absolute inset-x-0 top-full max-h-[calc(100dvh-4rem-var(--dome-banner-h,0px))] overflow-y-auto border-b border-[var(--color-border-default)] bg-[var(--color-bg-base)] shadow-[0_24px_48px_rgba(0,0,0,0.28)]"
      >
        <div className="panel-slide mx-auto grid max-w-7xl grid-cols-[minmax(0,5fr)_minmax(0,3fr)_minmax(0,4fr)] gap-6 px-6 pb-8 pt-9 sm:px-8 lg:px-12 xl:gap-10">
          <div className="-ml-3">{group('signIn', 'grid-cols-2')}</div>
          <div className="flex flex-col gap-5">
            {group('open')}
            {group('demo')}
          </div>
          <a
            href={openDataHref}
            className="group flex flex-col self-start overflow-hidden rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-subtle)] transition-colors duration-150 hover:border-[var(--color-border-strong)]"
          >
            <span className="block border-b border-[var(--color-border-default)]">
              <PanelScreen theme="light" className="block dark:hidden" />
              <PanelScreen theme="dark" className="hidden dark:block" />
            </span>
            <span className="block px-[18px] pb-[18px] pt-4">
              <span className="block text-[15px] font-semibold leading-[1.35] group-hover:underline">{t.featured.title}</span>{' '}
              <span className="mt-1 block text-[13px] leading-[1.55] text-[var(--color-text-secondary)]">{t.featured.body}</span>
            </span>
          </a>
        </div>
        <div className="border-t border-[var(--color-border-default)]">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4 sm:px-8 lg:px-12">
            <ForwardLink to={localizedHref('dome', locale)}>{t.allTools}</ForwardLink>
            <ForwardLink to={`${localizedHref('dome', locale)}#${RUN_ANCHOR}`}>{t.toolsTogether}</ForwardLink>
          </div>
        </div>
      </div>
    </div>
  )
}

/** The Open Data dashboard, cropped to its top left corner. Decorative: the link's text names it. */
function PanelScreen({ theme, className }: { theme: 'light' | 'dark'; className: string }) {
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={`/screens/open-data-${theme}-960.avif`} />
      <img
        src={`/screens/open-data-${theme}-960.jpg`}
        width={960}
        height={574}
        alt=""
        loading="lazy"
        className="h-[200px] w-full object-cover object-left-top"
      />
    </picture>
  )
}
