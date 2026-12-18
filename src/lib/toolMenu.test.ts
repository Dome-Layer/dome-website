import { describe, expect, it } from 'vitest'
import { TOOL_ROUTE_IDS } from '../i18n/routes'
import { isToolsPath, MENU_TOOLS } from './toolMenu'

describe('the tools in the menu', () => {
  it('are every tool page, once each', () => {
    expect([...MENU_TOOLS].sort()).toEqual([...TOOL_ROUTE_IDS, 'openData'].sort())
  })

  it('make up the Tools section, in any language', () => {
    for (const path of ['/dome', '/it/dome/', '/dome/open-data', '/de/dome/agent-flow']) expect(isToolsPath(path)).toBe(true)
    for (const path of ['/', '/about', '/it/contatti', '/login', '/dome/nothing']) expect(isToolsPath(path)).toBe(false)
  })
})
