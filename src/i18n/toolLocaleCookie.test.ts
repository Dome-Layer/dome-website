import { describe, expect, it } from 'vitest'
import { toolLocaleCookie } from './cookie'

describe('toolLocaleCookie (the language the Dome tools read)', () => {
  it('is shared with every domelayer.com host in production', () => {
    expect(toolLocaleCookie('de', 'domelayer.com')).toBe(
      'dome-lang=de; Path=/; Max-Age=31536000; SameSite=Lax; Domain=.domelayer.com; Secure',
    )
  })

  it('has its own name on staging, so a production choice cannot shadow it', () => {
    expect(toolLocaleCookie('it', 'staging.domelayer.com')).toBe(
      'dome-lang-staging=it; Path=/; Max-Age=31536000; SameSite=Lax; Domain=.staging.domelayer.com; Secure',
    )
  })

  it('stays host-only on localhost', () => {
    expect(toolLocaleCookie('nl', 'localhost')).toBe('dome-lang=nl; Path=/; Max-Age=31536000; SameSite=Lax')
  })
})
