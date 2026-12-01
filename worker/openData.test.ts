import { describe, expect, it, vi } from 'vitest'
import { DASHBOARD_KEY, handleOpenData, LATEST_PATH, type OpenDataEnv } from './openData'

const insight = (id: string, checked = 4, total = 4) => ({
  id,
  tag: 'Outlier',
  headline: `Headline ${id}`,
  body: 'Body text the teaser must not carry.',
  checked,
  total,
  sources: [{ source_id: 'ecb_fx', name: 'ECB euro reference exchange rates', attribution: 'x' }],
  charts: [{ values: [['2026-11-30', 1.0894]] }],
  evidence: { reads: [{ key: 'clean/x', sha256: 'abc' }] },
})

const DASHBOARD = {
  as_of: '2026-11-30T17:24:07Z',
  insights: [insight('a'), insight('b', 3, 4), insight('c'), insight('d'), insight('e')],
  collector: { totals: { series: 34578 } },
}

/** A stand-in for the R2 binding that holds the given keys, like the real bucket's public/ prefix. */
function makeEnv(keys: Record<string, unknown> = { [DASHBOARD_KEY]: DASHBOARD }) {
  const asked: string[] = []
  const env = {
    OPEN_DATA: {
      get: vi.fn(async (key: string, options?: { onlyIf?: { etagDoesNotMatch?: string } }) => {
        asked.push(key)
        if (!(key in keys)) return null
        const etag = '"v1"'
        if (options?.onlyIf?.etagDoesNotMatch === etag) return { httpEtag: etag, uploaded: new Date(0) }
        return { body: 'x', json: async () => keys[key], httpEtag: etag, uploaded: new Date('2026-11-30T17:24:07Z') }
      }),
    },
  } as unknown as OpenDataEnv
  return { env, asked }
}

const get = (env: OpenDataEnv, init: RequestInit = {}) => handleOpenData(new Request(`https://domelayer.com${LATEST_PATH}`, init), env)

describe('the open data teaser endpoint', () => {
  it('serves the first three fully checked insights, and nothing behind them', async () => {
    const response = await get(makeEnv().env)
    expect(response.status).toBe(200)
    expect(response.headers.get('Content-Type')).toBe('application/json; charset=utf-8')
    expect(response.headers.get('Cache-Control')).toContain('max-age=300')
    const body = await response.text()
    const latest = JSON.parse(body)
    expect(latest.as_of).toBe('2026-11-30T17:24:07Z')
    expect(latest.series).toBe(34578)
    expect(latest.insights.map((i: { id: string }) => i.id)).toEqual(['a', 'c', 'd'])
    expect(latest.insights[0].sources).toEqual(['ECB euro reference exchange rates'])
    for (const word of ['Body text', 'values', 'sha256', 'charts', 'evidence']) expect(body).not.toContain(word)
  })

  it('reads only the dashboard object, whatever is asked', async () => {
    const { env, asked } = makeEnv()
    await get(env)
    expect(asked).toEqual([DASHBOARD_KEY])
  })

  it('answers 304 when the visitor already has that version', async () => {
    const response = await get(makeEnv().env, { headers: { 'if-none-match': '"v1"' } })
    expect(response.status).toBe(304)
  })

  it('answers 503 before the first publication and when the store is not bound', async () => {
    expect((await get(makeEnv({}).env)).status).toBe(503)
    expect((await get({} as OpenDataEnv)).status).toBe(503)
  })

  it('refuses anything but GET and HEAD', async () => {
    expect((await get(makeEnv().env, { method: 'POST' })).status).toBe(405)
  })
})
