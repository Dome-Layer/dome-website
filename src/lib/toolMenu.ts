import { routeIdFromPath, type RouteId } from '../i18n/routes'

/**
 * The seven tools as the menu and the footer list them, grouped by what a visitor needs to open
 * one (DOME_DECISIONS 2026-12-18): an account, nothing at all, or an invitation.
 */
export const TOOL_GROUPS = [
  {
    key: 'signIn',
    tools: ['processAnalyzer', 'llmCouncil', 'documentIntelligence', 'dataIntelligence', 'governanceDashboard'],
  },
  { key: 'open', tools: ['openData'] },
  { key: 'demo', tools: ['agentFlow'] },
] as const satisfies readonly { key: string; tools: readonly RouteId[] }[]

export type ToolGroupKey = (typeof TOOL_GROUPS)[number]['key']
export type MenuToolId = (typeof TOOL_GROUPS)[number]['tools'][number]

export const MENU_TOOLS: readonly MenuToolId[] = TOOL_GROUPS.flatMap((group) => [...group.tools])

/** Whether a path is the tools page or one of the tool pages, in any language. */
export function isToolsPath(pathname: string): boolean {
  const id = routeIdFromPath(pathname)
  return id === 'dome' || MENU_TOOLS.some((tool) => tool === id)
}
