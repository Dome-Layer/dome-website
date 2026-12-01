import siteConfig from '../site.config.json';
import { localeCookie } from '../src/i18n/cookie';
import { localeRedirectTarget } from '../src/i18n/detect';
import { publishedLocales, publishFlags } from '../src/i18n/locales';
import { NOT_FOUND_PATHS, notFoundPath } from '../src/i18n/routes';
import { handleContact, type ContactEnv } from './contact';
import { handleOpenData, LATEST_PATH, type OpenDataEnv } from './openData';
import {
  findRedirect,
  findRewrite,
  headersFor,
  type HeaderRule,
  type RedirectRule,
  type RewriteRule,
} from './routing';

/**
 * Cloudflare Worker for domelayer.com (Sprint H phase 1). It runs only for page routes and the API
 * (see run_worker_first in wrangler.jsonc); /assets/* and /media/* are served straight from the
 * static assets, which do not count against the free plan's daily request limit.
 *
 * Order: redirects, then the contact function, then the first-visit locale redirect, then rewrites
 * and the static page, with site.config.json's header rules on every response.
 */

export interface Env extends ContactEnv, OpenDataEnv {
  ASSETS: Fetcher;
  /** "true" or "false" per locale; must match the build's flags (see isLocalePublished). */
  DOME_PUBLISH_IT?: string;
  DOME_PUBLISH_NL?: string;
  DOME_PUBLISH_DE?: string;
  /** "true" on staging: every response gets X-Robots-Tag: noindex. */
  DOME_NOINDEX?: string;
}

const redirects = siteConfig.redirects as RedirectRule[];
const rewrites = siteConfig.rewrites as RewriteRule[];
const headerRules = siteConfig.headers as HeaderRule[];

function withSiteHeaders(response: Response, url: URL, env: Env): Response {
  const result = new Response(response.body, response);
  for (const [key, value] of Object.entries(headersFor(headerRules, url))) {
    result.headers.set(key, value);
  }
  // An error must never be cached. The rule for /assets/* marks responses immutable for a year, and
  // a file that 404s for a few seconds while a deploy propagates would otherwise stay broken in every
  // browser that asked for it then (2026-12-01: the home page lost its scripts and styles that way).
  if (result.status >= 400) {
    result.headers.set('Cache-Control', 'no-store');
  }
  // site.config.json's noindex rule names the staging host; these cover the other Cloudflare hosts.
  if (env.DOME_NOINDEX === 'true' || url.host.endsWith('.workers.dev')) {
    result.headers.set('X-Robots-Tag', 'noindex');
  }
  return result;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    const redirect = findRedirect(redirects, url);
    if (redirect) {
      return withSiteHeaders(
        new Response(null, { status: redirect.status, headers: { Location: redirect.location } }),
        url,
        env,
      );
    }

    // Without this a trailing slash reaches the assets' html_handling, which answers 307 (temporary);
    // search engines should see a permanent move to the one canonical URL (SEO audit 2026-10-12, L4).
    if (url.pathname.length > 1 && url.pathname.endsWith('/')) {
      const location = url.pathname.replace(/\/+$/, '') + url.search;
      return withSiteHeaders(new Response(null, { status: 308, headers: { Location: location } }), url, env);
    }

    if (url.pathname === '/api/contact') {
      return withSiteHeaders(await handleContact(request, env), url, env);
    }

    // The Open Data teaser, read straight from R2: the page at /dome/open-data asks for it on load.
    // Before the locale redirect, because it is data and has no language.
    if (url.pathname === LATEST_PATH) {
      return withSiteHeaders(await handleOpenData(request, env), url, env);
    }

    // Only the flags: an unset flag must read the same here as in the build.
    const published = publishedLocales(publishFlags(env));
    const target = localeRedirectTarget({
      method: request.method,
      pathname: url.pathname,
      cookie: request.headers.get('cookie'),
      acceptLanguage: request.headers.get('accept-language'),
      userAgent: request.headers.get('user-agent'),
      published,
    });
    if (target) {
      return withSiteHeaders(
        new Response(null, {
          status: 307,
          headers: {
            // Keep the query string: campaign links carry UTM tags.
            Location: target.path + url.search,
            // Set with the redirect so it happens once; the switcher overwrites it on a manual choice.
            'Set-Cookie': localeCookie(target.locale),
            'Cache-Control': 'private, no-store',
            Vary: 'Accept-Language, Cookie',
          },
        }),
        url,
        env,
      );
    }

    // html_handling serves foo.html at /foo and redirects /foo.html there, so an internal rewrite
    // to an .html file must ask for the extensionless path or the visitor gets that redirect.
    const rewrite = findRewrite(rewrites, url)?.replace(/\.html$/, '');
    const assetRequest = rewrite ? new Request(new URL(rewrite, url), request) : request;
    const asset = await env.ASSETS.fetch(assetRequest);

    // An address the site does not have gets the prerendered 404 page (in the language of a published
    // locale prefix, such as /it/...) with the 404 status, rather than an empty response. The 404 pages
    // themselves answer 404 too.
    const isNotFoundPage = NOT_FOUND_PATHS.includes(url.pathname);
    if (asset.status === 404 || isNotFoundPage) {
      const page = isNotFoundPage
        ? asset
        : await env.ASSETS.fetch(new Request(new URL(notFoundPath(url.pathname, published), url), request));
      if (page.ok) {
        return withSiteHeaders(new Response(page.body, { status: 404, headers: page.headers }), url, env);
      }
    }
    return withSiteHeaders(asset, url, env);
  },
} satisfies ExportedHandler<Env>;
