import { describe, expect, it } from 'vitest'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { LOCALES } from '../../i18n/locales'
import { MESSAGES } from '../../i18n/messages'
import { localizedHref } from '../../i18n/routes'
import { ThemeProvider } from '../../lib/ThemeContext'
import { MENU_TOOLS } from '../../lib/toolMenu'
import { Navigation } from '../Navigation'

// The tools menu (DOME_DECISIONS 2026-12-18): a panel on a desktop, a folding list on a phone.

const Where = () => <span data-testid="path">{useLocation().pathname}</span>
const mount = (path = '/about') =>
  render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[path]}>
        <Navigation />
        <main>
          <button>Elsewhere</button>
        </main>
        <Routes>
          <Route path="*" element={<Where />} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>,
  )
const toolsButton = (name = 'Tools') => within(document.querySelector('header')!).getByRole('button', { name })
const panel = () => document.getElementById(toolsButton().getAttribute('aria-controls')!)!
const openPanel = () => {
  fireEvent.click(toolsButton())
  expect(panel()).toBeVisible()
}
const expectClosed = () => {
  expect(toolsButton()).toHaveAttribute('aria-expanded', 'false')
  expect(panel()).not.toBeVisible()
}

describe('the desktop tools panel', () => {
  it('is closed at first and opens and closes from its button', () => {
    mount()
    expectClosed()
    openPanel()
    expect(toolsButton()).toHaveAttribute('aria-expanded', 'true')
    fireEvent.click(toolsButton())
    expectClosed()
  })

  it.each(LOCALES)('lists the seven tools in their three groups, with a line each (%s)', (locale) => {
    mount(localizedHref('about', locale))
    const t = MESSAGES[locale]
    fireEvent.click(toolsButton(t.nav.tools))
    const lists = [t.nav.toolGroups.signIn, t.nav.toolGroups.open, t.nav.toolGroups.demo].map((name) =>
      screen.getByRole('list', { name }),
    )
    expect(lists.map((list) => within(list).getAllByRole('link').length)).toEqual([5, 1, 1])
    const links = lists.flatMap((list) => within(list).getAllByRole('link'))
    expect(links.map((a) => a.getAttribute('href'))).toEqual(MENU_TOOLS.map((tool) => localizedHref(tool, locale)))
    links.forEach((link, i) =>
      expect(link).toHaveAccessibleName(`${t.meta[MENU_TOOLS[i]].name} ${t.nav.toolLines[MENU_TOOLS[i]]}`),
    )
    expect(screen.getByRole('link', { name: t.nav.allTools })).toHaveAttribute('href', localizedHref('dome', locale))
  })

  it('opens the live dashboard from the Open Data card', () => {
    mount()
    openPanel()
    expect(screen.getByRole('link', { name: /See what moved this week/ })).toHaveAttribute('href', 'https://opendata.domelayer.com/')
  })

  it('closes on Escape and hands focus back to the button', () => {
    mount()
    openPanel()
    act(() => within(panel()).getAllByRole('link')[0].focus())
    fireEvent.keyDown(document, { key: 'Escape' })
    expectClosed()
    expect(toolsButton()).toHaveFocus()
  })

  it('closes on a click outside, and stays open for a click on its empty space', () => {
    mount()
    openPanel()
    fireEvent.pointerDown(panel())
    expect(panel()).toBeVisible()
    fireEvent.pointerDown(screen.getByText('Elsewhere'))
    expectClosed()
  })

  it('closes when focus moves on past it, not when focus goes nowhere', () => {
    mount()
    openPanel()
    const last = within(panel()).getAllByRole('link').at(-1)!
    fireEvent.blur(last, { relatedTarget: null })
    expect(panel()).toBeVisible()
    fireEvent.blur(last, { relatedTarget: screen.getByText('Elsewhere') })
    expectClosed()
  })

  it('closes when a tool is chosen', () => {
    mount()
    openPanel()
    fireEvent.click(within(panel()).getByRole('link', { name: /LLM Council/ }))
    expect(screen.getByTestId('path')).toHaveTextContent('/dome/llm-council')
    expectClosed()
  })

  it('turns the transparent bar of the home page solid while it is open', () => {
    mount('/')
    const header = document.querySelector('header')!
    expect(header.dataset.surface).toBe('top')
    openPanel()
    expect(header.dataset.surface).toBe('bar')
  })

  it('marks Tools on the tool pages, and the tool itself in the panel', () => {
    mount('/dome/open-data')
    expect(toolsButton().querySelector('span')).toHaveClass('underline')
    openPanel()
    expect(panel().querySelector('[aria-current="page"]')).toHaveAttribute('href', '/dome/open-data')
  })

  it('does not mark Tools anywhere else', () => {
    mount('/about')
    expect(toolsButton().querySelector('span')).not.toHaveClass('underline')
  })
})

describe('the phone menu', () => {
  const openMenu = () => {
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    return within(screen.getAllByRole('navigation').at(-1)!)
  }

  it('shows every tool at once, and folds them away', () => {
    mount()
    const menu = openMenu()
    // Found by role, so not hidden; the menu itself is still fading in at this point.
    for (const tool of MENU_TOOLS) expect(menu.getByRole('link', { name: MESSAGES.en.meta[tool].name })).toBeInTheDocument()
    expect(menu.getByRole('link', { name: 'See all the tools' })).toHaveAttribute('href', '/dome')
    fireEvent.click(menu.getByRole('button', { name: 'Tools' }))
    expect(menu.queryByRole('link', { name: 'LLM Council' })).toBeNull()
    expect(menu.getByRole('link', { name: 'About' })).toBeInTheDocument()
  })

  it('closes when a tool is chosen', async () => {
    mount()
    fireEvent.click(openMenu().getByRole('link', { name: 'Open Data' }))
    expect(screen.getByTestId('path')).toHaveTextContent('/dome/open-data')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute('aria-expanded', 'false'))
  })

  it('closes on Escape and hands focus back to its button', () => {
    mount()
    openMenu()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveFocus()
  })
})
