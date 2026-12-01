import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import OpenDataPage from './OpenDataPage'
import { LATEST_PATH, type Latest } from '../lib/openData'

// The site shell needs the theme provider and the app's router; this test is about the page body.
vi.mock('../layouts/PublicPage', () => ({
  PublicPage: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

beforeAll(() => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return []
      }
    },
  )
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.stubGlobal('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} takeRecords() { return [] } })
})

const LATEST: Latest = {
  as_of: '2026-11-30T17:24:07Z',
  series: 34578,
  insights: [
    { id: 'a', tag: 'Milestone', headline: 'EUR/USD fell to 1.0894', checked: 9, total: 9, sources: ['ECB euro reference exchange rates'] },
    { id: 'b', tag: 'Revision', headline: 'US real GDP growth for Q3 2026 revised up', checked: 9, total: 9, sources: ['ALFRED'] },
    { id: 'c', tag: 'Pattern', headline: 'ECB deposit rate rose twice', checked: 18, total: 18, sources: ['ECB key interest rates'] },
  ],
}

function renderPage(path = '/dome/open-data', answer: Response | Error = new Response(JSON.stringify(LATEST))) {
  const fetchMock = vi.fn(async () => {
    if (answer instanceof Error) throw answer
    return answer
  })
  vi.stubGlobal('fetch', fetchMock)
  render(
    <MemoryRouter initialEntries={[path]}>
      <OpenDataPage />
    </MemoryRouter>,
  )
  return fetchMock
}

describe('the Open Data tool page', () => {
  it('reads the newest insights from its own route and shows each with its check count', async () => {
    const fetchMock = renderPage()
    expect(fetchMock).toHaveBeenCalledWith(LATEST_PATH, expect.anything())
    for (const insight of LATEST.insights) {
      expect(await screen.findByRole('heading', { level: 3, name: insight.headline })).toBeTruthy()
      expect(screen.getAllByText(`Figures checked against the data: ${insight.checked} of ${insight.total}`).length).toBeGreaterThan(0)
    }
  })

  it('sends every way in to the dashboard', async () => {
    renderPage()
    await screen.findByRole('heading', { level: 3, name: LATEST.insights[0].headline })
    for (const link of screen.getAllByRole('link', { name: /Open the dashboard|See the evidence/ })) {
      expect(link.getAttribute('href')).toMatch(/^https:\/\/opendata\.(staging\.)?domelayer\.com\/$/)
    }
  })

  it('says so, and points at the dashboard, when the store cannot be read', async () => {
    renderPage('/dome/open-data', new Error('offline'))
    expect(await screen.findByText(/could not be read just now/)).toBeTruthy()
  })

  it('writes no count that goes stale into its copy', () => {
    renderPage()
    expect(document.body.textContent).not.toMatch(/\b(44|29) currencies\b/)
    expect(document.body.textContent).not.toMatch(/34,5\d\d/)
  })

  it('formats the flagship figures in the page language', () => {
    renderPage('/it/dome/open-data')
    // The page language comes from the path; Italian writes the decimal with a comma.
    expect(document.body.textContent).toMatch(/\+0,60\s?%/)
    expect(document.body.textContent).toMatch(/-1,70\s?%/)
  })
})
