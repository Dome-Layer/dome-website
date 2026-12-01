/**
 * The Open Data teaser: one object out of the private R2 bucket, cut down and served read-only.
 *
 * The collector (`dome-open-data`) writes `public/dashboard.json` after every collection; the
 * dashboard at opendata.domelayer.com reads all of it from its own Worker. The tool page at
 * /dome/open-data shows only the first three insights, so this handler reads that one object and
 * hands over the headlines and their check counts (`latestFrom`), nothing else.
 *
 * The bucket stays private: this is the only path out of it on this site, it is GET-only, and it
 * can reach exactly one key. Nothing under `raw/`, `clean/` or `catalog/` is addressable here.
 * It replaces the ledger route (`/api/open-data/ledger`, 2026-11-24), which the ledger page used
 * before the dashboard took its place (DOME_DECISIONS 2026-11-25).
 */

import { LATEST_PATH, latestFrom } from '../src/lib/openData'

export { LATEST_PATH }

/** The only key this handler will ever read. */
export const DASHBOARD_KEY = 'public/dashboard.json'

/**
 * Five minutes. The object changes at most once per collection run (daily at the fastest), so a
 * short shared cache costs nothing in freshness and keeps the Worker off the free plan's budget.
 */
const CACHE_CONTROL = 'public, max-age=300, stale-while-revalidate=3600'

export interface OpenDataEnv {
  /** Read-only binding to the open data bucket. Absent in local dev, which answers 503. */
  OPEN_DATA?: R2Bucket
}

function problem(status: number, detail: string): Response {
  return new Response(JSON.stringify({ error: detail }, null, 1), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  })
}

function hasBody(object: R2Object | R2ObjectBody): object is R2ObjectBody {
  return 'body' in object && object.body !== null
}

export async function handleOpenData(request: Request, env: OpenDataEnv): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return problem(405, 'This endpoint is read-only.')
  }
  if (!env.OPEN_DATA) {
    return problem(503, 'The open data store is not bound in this environment.')
  }

  // The teaser is cut from the object deterministically, so the object's ETag stands for it too.
  const etag = request.headers.get('if-none-match')
  const object = etag
    ? await env.OPEN_DATA.get(DASHBOARD_KEY, { onlyIf: { etagDoesNotMatch: etag } })
    : await env.OPEN_DATA.get(DASHBOARD_KEY)

  if (!object) {
    return problem(503, 'Nothing has been published yet.')
  }
  if (!hasBody(object)) {
    return new Response(null, { status: 304, headers: { ETag: object.httpEtag, 'Cache-Control': CACHE_CONTROL } })
  }

  let latest
  try {
    latest = latestFrom(await object.json())
  } catch {
    return problem(502, 'The published object could not be read.')
  }
  return new Response(request.method === 'HEAD' ? null : JSON.stringify(latest), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': CACHE_CONTROL,
      ETag: object.httpEtag,
      'Last-Modified': object.uploaded.toUTCString(),
    },
  })
}
