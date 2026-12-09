import { LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE, isLocale, type Locale } from './locales'

/**
 * Set-Cookie / document.cookie value that carries a language choice to the Dome tools: the same
 * cookie dome-ui's language rule reads and writes (dome-ui v1.7.0 or later, `localeCookieName`).
 * `dome-lang` for every domelayer.com host; `dome-lang-staging` on staging, because a production
 * cookie on `.domelayer.com` also reaches every staging host and would shadow a choice made there.
 * Host-only and without Secure on localhost, where a Domain of `.domelayer.com` would be refused.
 */
export function toolLocaleCookie(locale: Locale, host: string): string {
  const staging = host === 'staging.domelayer.com' || host.endsWith('.staging.domelayer.com')
  const production = !staging && (host === 'domelayer.com' || host.endsWith('.domelayer.com'))
  const name = staging ? 'dome-lang-staging' : 'dome-lang'
  const domain = staging ? '; Domain=.staging.domelayer.com' : production ? '; Domain=.domelayer.com' : ''
  const secure = staging || production ? '; Secure' : ''
  return `${name}=${locale}; Path=/; Max-Age=${LOCALE_COOKIE_MAX_AGE}; SameSite=Lax${domain}${secure}`
}

/** Set-Cookie / document.cookie value that records a language choice. Host-only, all paths. */
export function localeCookie(locale: Locale): string {
  return `${LOCALE_COOKIE}=${locale}; Path=/; Max-Age=${LOCALE_COOKIE_MAX_AGE}; SameSite=Lax; Secure`
}

/** The locale stored in a Cookie header or document.cookie string, if valid. */
export function readLocaleCookie(cookieHeader: string | null | undefined): Locale | undefined {
  if (!cookieHeader) return undefined
  for (const part of cookieHeader.split(';')) {
    const [name, ...rest] = part.trim().split('=')
    if (name === LOCALE_COOKIE) {
      const value = rest.join('=')
      return isLocale(value) ? value : undefined
    }
  }
  return undefined
}
