/**
 * The data behind the Agents page (DOME_DECISIONS 2026-12-18). The words live in the catalogues;
 * this is what is the same in every language: who is on the team, where each agent stands on the
 * dome, and the recorded facts of the one job finished so far.
 *
 * Source of the job: Dome-Layer/dome-governance-dashboard, issue 38 and pull request 39, merged on
 * 2026-12-15 at 10:06 (Italian time). When a second job is finished, the hero note in every
 * catalogue ("one job finished so far") has to change with it.
 */

/** The team in the order it works: plan, build, check, record. */
export const AGENT_IDS = [
  'productManager',
  'architect',
  'designer',
  'developer',
  'tester',
  'reviewer',
  'security',
  'docsWriter',
] as const
export type AgentId = (typeof AGENT_IDS)[number]

/** The blue the characters stand on, in both themes. */
export const CAST_GROUND = '#16497F'

/** Where each agent stands on the dome, in degrees: height from the base, then left to right. */
export const AGENT_PLACES: Record<AgentId, { lat: number; az: number }> = {
  productManager: { lat: 42, az: -62 },
  architect: { lat: 42, az: -21 },
  designer: { lat: 42, az: 21 },
  developer: { lat: 42, az: 62 },
  tester: { lat: 3, az: -62 },
  reviewer: { lat: 3, az: -21 },
  security: { lat: 3, az: 21 },
  docsWriter: { lat: 3, az: 62 },
}

export interface JobStep {
  /** When the step began, Italian time. */
  start: string
  minutes: number
  /** The agents at work, or the human in the loop. */
  who: readonly AgentId[] | 'human'
}

export const JOB_STEPS = [
  { start: '09:45', minutes: 4, who: ['productManager', 'architect', 'designer'] },
  { start: '09:49', minutes: 5, who: 'human' },
  { start: '09:54', minutes: 5, who: ['developer', 'tester', 'reviewer', 'security'] },
  { start: '09:59', minutes: 7, who: 'human' },
] as const satisfies readonly JobStep[]

/**
 * The tools the page uses to show what "agent" does not mean here. Open Data cannot be one of them:
 * since 2026-12-18 code writes its insights, without an AI model.
 */
export const AGENTS_PAGE_TOOLS = ['agentFlow', 'llmCouncil', 'dataIntelligence'] as const
export type AgentsPageTool = (typeof AGENTS_PAGE_TOOLS)[number]

/** Sections other pages and the hero link to. Not translated: they are addresses, not words. */
export const JOB_ANCHOR = 'job'
export const TOOLS_ANCHOR = 'tools'
