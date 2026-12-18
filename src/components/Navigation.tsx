import { useState, useEffect, useCallback, useRef, type MouseEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useLocation } from 'react-router'
import { DomeLogo } from './DomeLogo'
import { ThemeToggle } from './ThemeToggle'
import { isAuthenticated, clearToken } from '../lib/auth'
import { HUB_PATH } from '../lib/routes'
import { LanguageSwitcher } from './LanguageSwitcher'
import { PhoneTools } from './nav/PhoneTools'
import { ToolsPanel } from './nav/ToolsPanel'
import { localizedHref, type RouteId } from '../i18n/routes'
import { useLocale, useMessages } from '../i18n/useLocale'
import type { Messages } from '../i18n/messages/types'

/**
 * The project site's primary navigation: Tools, which opens a list of all seven, then the pages
 * below (DOME_DECISIONS 2026-12-18). The Agents page joins them once it exists.
 */
const NAV_ITEMS = [
  { key: 'about', route: 'about' },
  { key: 'contact', route: 'contact' },
] as const satisfies readonly { key: keyof Messages['nav']; route: RouteId }[]

// Stroke icons for the top-bar auth control (render white on the accent button).
const UserIcon = (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
)
const SignOutIcon = (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
)

/**
 * `overSurface`: the page opens on the hero surface (the 404), so the bar starts transparent over it,
 * as at the top of the home page.
 */
export function Navigation({ overSurface = false }: { overSurface?: boolean } = {}) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [toolsOpen, setToolsOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const location = useLocation()
  const t = useMessages().nav
  const locale = useLocale()
  const homeHref = localizedHref('home', locale)
  const navItems = NAV_ITEMS.map((item) => ({
    label: t[item.key],
    to: localizedHref(item.route, locale),
  }))

  // Auth state for the top-bar Sign in / Sign out control. Read after mount from the
  // cross-subdomain cookie: pages are prerendered signed-out, so reading it during render
  // would mismatch on hydration. The page reloads on sign-in (via /login) and on sign-out,
  // so this stays fresh.
  const [authed, setAuthed] = useState(false)
  // Prerendered HTML has no query string, so the redirect only includes it after mount (a
  // UTM-tagged landing URL would otherwise mismatch on hydration and keep the query-less href).
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAuthed(isAuthenticated())
    setMounted(true)
  }, [])

  const loginHref = `/login?redirect=${encodeURIComponent(
    location.pathname + (mounted ? location.search : '')
  )}`

  const handleSignOut = useCallback(() => {
    clearToken()
    window.location.href = '/'
  }, [])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    // The page can open part way down (a reload, Back, or ScrollRestoration putting a same-URL load
    // back where it was) before this listener exists, so read the position once now as well.
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // The bar sits on the primary on every page (DESIGN_SYSTEM v2.5), so its content uses the
  // re-pointed tokens of `.on-hero-surface`: white wordmark, links and icons, the inverse Sign in.
  // At the top of the home page it is transparent and the hero's surface shows through; everywhere
  // else, and once the page scrolls, it is solid. With the phone menu or the tools panel open it is
  // solid over the page-colour menu. The first render is derived from the path alone, so the
  // prerendered home page already has the transparent bar and hydration does not flash a solid one.
  const homePath = location.pathname.length > 1 ? location.pathname.replace(/\/+$/, '') : location.pathname
  const onHome = homePath === homeHref
  const surface = (onHome || overSurface) && !scrolled && !mobileOpen && !toolsOpen ? 'top' : 'bar'

  // The logo is a client-side link, so another page opens home at the top. On home itself it scrolls
  // back to the hero instead: a same-URL load would put the page back where it was.
  const goHome = (event: MouseEvent<HTMLAnchorElement>) => {
    setMobileOpen(false)
    if (!onHome) return
    event.preventDefault()
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' })
  }

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  // Escape closes the phone menu too, and hands focus back to its button.
  useEffect(() => {
    if (!mobileOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setMobileOpen(false)
      menuButton.current?.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [mobileOpen])

  return (
    <>
      <header
        data-surface={surface}
        className={`on-hero-surface fixed top-[var(--dome-banner-h,0px)] left-0 right-0 z-50 h-16 border-b border-transparent transition-[box-shadow,background-color] duration-300 ${
          surface === 'top'
            ? 'bg-transparent'
            : `bg-[var(--color-bar)] ${scrolled ? 'shadow-[0_1px_3px_rgba(0,0,0,0.12)]' : ''}`
        }`}
      >
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 sm:px-8 lg:px-12 h-16">
          <Link to={homeHref} onClick={goHome} className="relative z-10 flex-shrink-0" aria-label={t.homeLabel}>
            <DomeLogo size="md" color="currentColor" className="text-[var(--color-logo)] transition-colors duration-300" />
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-4">
            <ul className="flex items-center gap-1" role="list">
              <li>
                <ToolsPanel open={toolsOpen} onOpenChange={setToolsOpen} />
              </li>
              {navItems.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    aria-current={location.pathname === item.to ? 'page' : undefined}
                    // Tighter between 1024 and 1279px so the longest labels (German) fit on one line.
                    className={`relative whitespace-nowrap px-2 xl:px-3 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 ${
                      // On blue the current page cannot be marked in accent text, so it is underlined.
                      location.pathname === item.to
                        ? 'text-[var(--color-text-primary)] underline decoration-2 underline-offset-8'
                        : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-muted)]'
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            {authed ? (
              <>
                <a
                  href={HUB_PATH}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-[13px] font-semibold bg-[var(--color-accent)] text-[var(--color-text-on-accent)] rounded-lg hover:bg-[var(--color-accent-hover)] active:bg-[var(--color-accent-active)] transition-colors duration-150"
                >
                  {UserIcon}
                  {t.yourTools}
                </a>
                <button
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-semibold text-[var(--color-text-secondary)] border border-[var(--color-border-default)] rounded-lg hover:text-[var(--color-text-primary)] hover:border-[var(--color-border-strong)] hover:bg-[var(--color-bg-muted)] transition-colors duration-150"
                >
                  {SignOutIcon}
                  {t.signOut}
                </button>
              </>
            ) : (
              <a
                href={loginHref}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-[13px] font-semibold bg-[var(--color-accent)] text-[var(--color-text-on-accent)] rounded-lg hover:bg-[var(--color-accent-hover)] active:bg-[var(--color-accent-active)] transition-colors duration-150"
              >
                {UserIcon}
                {t.signIn}
              </a>
            )}
            <div className="flex items-center gap-1">
              <LanguageSwitcher />
              <ThemeToggle />
            </div>
          </div>

          {/* Mobile: language, theme toggle + hamburger */}
          <div className="lg:hidden flex items-center gap-1">
            <LanguageSwitcher />
            <ThemeToggle />
            <button
              ref={menuButton}
              className="relative z-10 flex flex-col justify-center items-center w-10 h-10 gap-[5px]"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? t.closeMenu : t.openMenu}
              aria-expanded={mobileOpen}
            >
              <span
                className={`block h-[1.5px] w-5 bg-[var(--color-text-primary)] transition-all duration-300 ${
                  mobileOpen ? 'translate-y-[3px] rotate-45' : ''
                }`}
              />
              <span
                className={`block h-[1.5px] w-5 bg-[var(--color-text-primary)] transition-all duration-300 ${
                  mobileOpen ? '-translate-y-[3px] -rotate-45' : ''
                }`}
              />
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 overflow-y-auto bg-[var(--color-bg-base)] pt-[calc(4rem+var(--dome-banner-h,0px))] lg:hidden"
          >
            <nav className="px-6 pb-10 pt-4 sm:px-8">
              <ul className="flex flex-col" role="list">
                <motion.li
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  <PhoneTools onNavigate={() => setMobileOpen(false)} />
                </motion.li>
                {navItems.map((item, i) => (
                  <motion.li
                    key={item.label}
                    className="border-t border-[var(--color-border-default)]"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.35,
                      delay: (i + 1) * 0.05,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    <Link
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      aria-current={location.pathname === item.to ? 'page' : undefined}
                      className="flex min-h-[60px] items-center text-2xl font-semibold tracking-tight text-[var(--color-text-primary)] transition-colors hover:text-[var(--color-text-accent)] aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8"
                    >
                      {item.label}
                    </Link>
                  </motion.li>
                ))}
                <motion.li
                  className="border-t border-[var(--color-border-default)] pt-5"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.35,
                    delay: (navItems.length + 1) * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  {authed ? (
                    <div className="flex flex-col gap-3">
                      <a
                        href={HUB_PATH}
                        onClick={() => setMobileOpen(false)}
                        className="flex w-full items-center justify-center gap-2 px-8 py-3.5 text-[13px] font-semibold bg-[var(--color-accent)] text-[var(--color-text-on-accent)] rounded-lg hover:bg-[var(--color-accent-hover)] active:bg-[var(--color-accent-active)]"
                      >
                        {UserIcon}
                        {t.yourTools}
                      </a>
                      <button
                        onClick={() => {
                          setMobileOpen(false)
                          handleSignOut()
                        }}
                        className="flex w-full items-center justify-center gap-2 px-8 py-3 text-[13px] font-semibold text-[var(--color-text-secondary)] border border-[var(--color-border-default)] rounded-lg hover:text-[var(--color-text-primary)] hover:border-[var(--color-border-strong)] transition-colors duration-150"
                      >
                        {SignOutIcon}
                        {t.signOut}
                      </button>
                    </div>
                  ) : (
                    <a
                      href={loginHref}
                      onClick={() => setMobileOpen(false)}
                      className="flex w-full items-center justify-center gap-2 px-8 py-3.5 text-[13px] font-semibold bg-[var(--color-accent)] text-[var(--color-text-on-accent)] rounded-lg hover:bg-[var(--color-accent-hover)] active:bg-[var(--color-accent-active)]"
                    >
                      {UserIcon}
                      {t.signIn}
                    </a>
                  )}
                </motion.li>
              </ul>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
