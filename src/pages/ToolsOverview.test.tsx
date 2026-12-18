import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { LOCALES } from '../i18n/locales'
import { MESSAGES } from '../i18n/messages'
import { localizedHref } from '../i18n/routes'
import { ThemeProvider } from '../lib/ThemeContext'
import { MENU_TOOLS } from '../lib/toolMenu'
import { HomeTools } from '../sections/home/HomeTools'
import DomePage from './DomePage'

// Where a visitor meets all seven tools at once: the home page's list and the tools page
// (DOME_DECISIONS 2026-12-18).

describe('the tools on the home page', () => {
  it.each(LOCALES)('are links to their own pages (%s)', (locale) => {
    render(
      <MemoryRouter initialEntries={[localizedHref('home', locale)]}>
        <HomeTools />
      </MemoryRouter>,
    )
    const links = within(screen.getByRole('list')).getAllByRole('link')
    expect(links.map((a) => [a.textContent, a.getAttribute('href')])).toEqual(
      MENU_TOOLS.map((tool) => [MESSAGES[locale].meta[tool].name, localizedHref(tool, locale)]),
    )
  })
})

describe('the tools page', () => {
  const mount = (path: string) =>
    render(
      <ThemeProvider>
        <MemoryRouter initialEntries={[path]}>
          <DomePage />
        </MemoryRouter>
      </ThemeProvider>,
    )

  it('shows Open Data right after the building blocks, before Agent Flow and the dashboard', () => {
    mount('/dome')
    const t = MESSAGES.en.pages.dome
    const headings = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    const order = [t.blocks, t.openData, t.agentFlow, t.governance].map((section) => headings.indexOf(section.heading))
    expect(order).not.toContain(-1)
    expect(order).toEqual([...order].sort((a, b) => a - b))
    expect(order[1]).toBe(order[0] + 1)
  })

  it.each(LOCALES)('shows the Open Data dashboard itself, in both themes, loaded late (%s)', (locale) => {
    mount(localizedHref('dome', locale))
    const section = screen.getByRole('region', { name: MESSAGES[locale].pages.dome.openData.heading })
    const pictures = within(section).getAllByRole('img', { name: MESSAGES[locale].pages.openData.shot.alt })
    expect(pictures.map((img) => img.getAttribute('src'))).toEqual([
      '/screens/open-data-light-1600.jpg',
      '/screens/open-data-dark-1600.jpg',
    ])
    for (const img of pictures) expect(img).toHaveAttribute('loading', 'lazy')
    expect(within(section).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual([
      'https://opendata.domelayer.com/',
      localizedHref('openData', locale),
    ])
  })
})

describe('how the tools are described', () => {
  it.each(LOCALES)('counts seven on the About page (%s)', (locale) => {
    expect(MESSAGES[locale].pages.about.facts[0].figure).toBe(String(MENU_TOOLS.length))
  })

  it.each(LOCALES)('says Open Data needs no account wherever the groups are named (%s)', (locale) => {
    const { pages, meta, site } = MESSAGES[locale]
    for (const text of [
      site.llmsIntro,
      meta.dome.description,
      pages.home.tools.lead,
      pages.home.closing.body,
      pages.dome.hero.lead,
      pages.about.closing.body,
    ])
      expect(text).toContain('Open Data')
  })

  // "Agent" means software that gets a goal and chooses its own next step; Agent Flow follows set steps.
  it.each(LOCALES)('does not call the invoice workflow an agent (%s)', (locale) => {
    const text = JSON.stringify(MESSAGES[locale].meta).replaceAll('Agent Flow', '')
    expect(text).not.toMatch(/agent(ic|ico|en)?[ -]?workflow|flusso agentico/i)
  })
})
