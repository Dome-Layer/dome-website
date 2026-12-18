import { readFileSync } from 'node:fs'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { AGENT_IDS, JOB_ANCHOR, JOB_STEPS, TOOLS_ANCHOR } from '../content/agents'
import { LOCALES } from '../i18n/locales'
import { MESSAGES } from '../i18n/messages'
import { localizedHref, type RouteId } from '../i18n/routes'
import { ThemeProvider } from '../lib/ThemeContext'
import { HomeAgents } from '../sections/home/HomeAgents'
import AboutPage from './AboutPage'
import AgentFlowPage from './AgentFlowPage'
import AgentsPage from './AgentsPage'

const mount = (id: RouteId, locale: (typeof LOCALES)[number], Page: () => ReactNode) =>
  render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[localizedHref(id, locale)]}>
        <Page />
      </MemoryRouter>
    </ThemeProvider>,
  )

/** jsdom has no matchMedia; this one matches only the queries that contain `matching`. */
const stubMatchMedia = (matching?: string) =>
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: matching !== undefined && query.includes(matching),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))

beforeEach(() => stubMatchMedia())
afterEach(() => vi.unstubAllGlobals())

describe('the Agents page', () => {
  it.each(LOCALES)('names every agent with its job and its limit (%s)', (locale) => {
    mount('agents', locale, AgentsPage)
    const { team } = MESSAGES[locale].pages.agents
    for (const id of AGENT_IDS) {
      const { name, body, limit } = team.members[id]
      const card = screen.getByRole('heading', { level: 3, name }).closest('li')!
      expect(card).toHaveTextContent(body)
      expect(card).toHaveTextContent(limit)
      expect(card.querySelector('[data-character]')).toHaveAttribute('data-character', id)
    }
  })

  it('has one h1, and headings that never skip a level', () => {
    mount('agents', 'en', AgentsPage)
    const levels = within(screen.getByRole('main')).getAllByRole('heading').map((h) => Number(h.tagName[1]))
    expect(levels.filter((l) => l === 1)).toHaveLength(1)
    levels.forEach((level, i) => expect(level - (levels[i - 1] ?? 0)).toBeLessThanOrEqual(1))
  })

  it('keeps the drawings out of the way of screen readers', () => {
    const { container } = mount('agents', 'en', AgentsPage)
    expect(container.querySelector('[data-agent-dome]')).toHaveAttribute('aria-hidden', 'true')
    for (const svg of container.querySelectorAll('svg[data-character]')) expect(svg).toHaveAttribute('aria-hidden', 'true')
  })

  // Decided by Francesco on 2026-12-18: a generic human in the loop, no photograph and no name.
  it.each(LOCALES)('shows no photograph and no name of the person who approves (%s)', (locale) => {
    const { container } = mount('agents', locale, AgentsPage)
    expect(container.querySelector('main img[src*="francesco"]')).toBeNull()
    expect(screen.getByRole('main').textContent).not.toMatch(/Francesco|Prodomo/)
  })

  it.each(LOCALES)('links each tool to its page, and the buttons to sections that exist (%s)', (locale) => {
    const { container } = mount('agents', locale, AgentsPage)
    const { tools, hero } = MESSAGES[locale].pages.agents
    for (const id of ['agentFlow', 'llmCouncil', 'dataIntelligence'] as const) {
      expect(screen.getByRole('link', { name: tools.items[id].link })).toHaveAttribute('href', localizedHref(id, locale))
    }
    expect(screen.getByRole('link', { name: hero.seeJob })).toHaveAttribute('href', `#${JOB_ANCHOR}`)
    expect(screen.getByRole('link', { name: hero.toolsUse })).toHaveAttribute('href', `#${TOOLS_ANCHOR}`)
    expect(container.querySelector(`#${JOB_ANCHOR}`)).not.toBeNull()
    expect(container.querySelector(`#${TOOLS_ANCHOR}`)).not.toBeNull()
  })
})

describe('the recorded job', () => {
  const minutes = (human: boolean) =>
    JOB_STEPS.filter((s) => (s.who === 'human') === human).reduce((sum, s) => sum + s.minutes, 0)

  it('runs without a gap, step to step', () => {
    const at = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))
    JOB_STEPS.slice(1).forEach((step, i) => expect(at(step.start)).toBe(at(JOB_STEPS[i].start) + JOB_STEPS[i].minutes))
  })

  it.each(LOCALES)('is told with the same numbers in every language (%s)', (locale) => {
    const { job } = MESSAGES[locale].pages.agents
    expect(job.steps).toHaveLength(JOB_STEPS.length)
    expect(job.heading).toContain(String(minutes(false) + minutes(true)))
    expect(job.lead).toContain(String(minutes(false)))
    expect(job.lead).toContain(String(minutes(true)))
    JOB_STEPS.forEach((step, i) => {
      if (step.who === 'human') expect(job.steps[i].who).toBe('HITL')
      else expect(job.steps[i].who).toContain(String(step.who.length))
    })
  })
})

describe('ways to the Agents page', () => {
  it.each(LOCALES)('lead there from the home page and from About (%s)', (locale) => {
    const { pages } = MESSAGES[locale]
    const href = localizedHref('agents', locale)
    const home = mount('home', locale, HomeAgents)
    expect(screen.getByRole('link', { name: pages.home.agents.cta })).toHaveAttribute('href', href)
    home.unmount()
    mount('about', locale, AboutPage)
    expect(within(screen.getByRole('main')).getByRole('link', { name: pages.about.builder.team.link })).toHaveAttribute('href', href)
  })

  it.each(LOCALES)('lead there from Agent Flow, which says it is not an agent (%s)', (locale) => {
    mount('agentFlow', locale, AgentFlowPage)
    const { notAgent } = MESSAGES[locale].pages.tools.agentFlow
    expect(screen.getByText(notAgent.text)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: notAgent.link })).toHaveAttribute(
      'href',
      `${localizedHref('agents', locale)}#${TOOLS_ANCHOR}`,
    )
  })

  it.each(LOCALES)('are in the top bar and the footer (%s)', (locale) => {
    mount('agents', locale, AgentsPage)
    const links = screen.getAllByRole('link', { name: MESSAGES[locale].nav.agents })
    expect(links.map((a) => a.getAttribute('href'))).toEqual([localizedHref('agents', locale), localizedHref('agents', locale)])
    expect(links[0]).toHaveAttribute('aria-current', 'page')
  })
})

describe('motion on the Agents page', () => {
  const steps = (root: ParentNode) => [...root.querySelectorAll<HTMLElement>(`#${JOB_ANCHOR} [data-drawn]`)]

  it('is complete in the prerendered page, before any script', () => {
    const html = document.createElement('div')
    html.innerHTML = renderToString(
      <ThemeProvider>
        <MemoryRouter initialEntries={['/agents']}>
          <AgentsPage />
        </MemoryRouter>
      </ThemeProvider>,
    )
    expect(steps(html)).toHaveLength(JOB_STEPS.length * 2)
    for (const el of steps(html)) {
      expect(el.style.opacity || '1').toBe('1')
      expect(el.style.clipPath || 'none').toBe('none')
    }
    expect(html.querySelector('[data-reveal], canvas')).toBeNull()
  })

  it('stands still with reduced motion: no canvas, nothing held back', () => {
    stubMatchMedia('(prefers-reduced-motion: reduce)')
    const { container } = mount('agents', 'en', AgentsPage)
    expect(container.querySelector('[data-reveal], [data-agent-dome] canvas')).toBeNull()
    for (const el of steps(container)) expect(el.style.opacity || '1').toBe('1')
  })

  it('pins the timeline under the same conditions in the script and in the styles', () => {
    const page = readFileSync('src/pages/AgentsPage.tsx', 'utf8')
    const css = readFileSync('src/index.css', 'utf8')
    const script = /const PINNED = '([^']+)'/.exec(page)?.[1]
    expect(script).toBeTruthy()
    expect(css).toContain(`@custom-variant pinned (@media ${script});`)
  })
})
