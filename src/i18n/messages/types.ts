import type { AgentId, AgentsPageTool } from '../../content/agents'
import type { DescribedMediaId } from '../../content/media'
import type { MenuToolId, ToolGroupKey } from '../../lib/toolMenu'
import type { Locale } from '../locales'
import type { RouteId } from '../routes'

export interface PageMetaText {
  /** Short page name, used in breadcrumbs and llms.txt. */
  name: string
  title: string
  description: string
  ogDescription?: string
  twitterDescription?: string
  imageAlt: string
  twitterImageAlt?: string
}

/** A heading with its eyebrow and optional standfirst: the shape most sections open with. */
export interface SectionText {
  eyebrow: string
  heading: string
  lead?: string
}

/** A titled item in a list: a card, a step, a row. */
export interface ItemText {
  title: string
  body: string
}

/** A hero: eyebrow, headline, standfirst and two calls to action. */
export interface HeroText {
  eyebrow: string
  heading: string
  lead: string
  primary: string
  secondary: string
}

/** The project pages' closing panel: its buttons are shared words (`common`), so only the question is here. */
export interface ProjectClosingText {
  heading: string
  body: string
}

/** A page hero without buttons (About, Contact). */
export interface PlainHeroText {
  eyebrow: string
  heading: string
  lead: string
}

/**
 * The Open Data tool page (`/dome/open-data`, canvas signed off 2026-11-25; it replaced the ledger
 * page planned 2026-11-17). The insights themselves are not here: the page reads the newest ones
 * from the store, and they are written in English, so a line says so on the other languages' pages.
 * Counts that change with the data (series, currencies) are never written into this copy: the
 * canvas's "one currency of 44" went stale within a week.
 */
export interface OpenDataText {
  /** "Data · Insight", in place of a phase of the method: Open Data sits beside it. */
  phase: string
  /** "Live · free, no sign-in". */
  badge: string
  tagline: string
  lead: string
  open: string
  /** The hero's second button, to the "how an insight is made" section. */
  howLink: string
  shot: { alt: string; caption: string }
  why: SectionText & { paragraphs: readonly string[]; outcomes: readonly ItemText[] }
  found: SectionText & {
    lead: string
    /** "Figures checked against the data: {checked} of {total}". */
    checked: string
    evidence: string
    loading: string
    error: string
    /** Said only where the page language is not English, so absent from the English catalogue. */
    english?: string
  }
  how: SectionText & { lead: string; stages: readonly (ItemText & { who: string })[] }
  flagship: SectionText & {
    lead: string
    link: string
  }
  record: SectionText & { lead: string; caption: string }
  limits: SectionText & { items: readonly ItemText[] }
  closing: ProjectClosingText & { note: string }
}

/**
 * Shape of every message catalogue. Each locale's catalogue is typed with it, so a missing or
 * misspelt key fails `tsc`. Page body copy moves in here when the pages are rebuilt (plan 1c, 1d).
 */
/**
 * The Agents page. "Agent" has one strict meaning on this site: software that gets a goal and
 * chooses its own next step. No DOME tool is called an agent.
 */
export interface AgentsText {
  hero: {
    eyebrow: string
    heading: string
    lead: string
    seeJob: string
    toolsUse: string
    /** How far the pilot has come. Update it when a second job is finished. */
    note: string
    human: string
    humanRole: string
  }
  team: SectionText & { members: Record<AgentId, { phase: string; name: string; body: string; limit: string }> }
  job: SectionText & {
    minutes: string
    /** In the order of `JOB_STEPS`; `who` is the short line under the minutes. */
    steps: readonly (ItemText & { who: string })[]
    outcome: { heading: string; items: readonly { figure: string; text: string }[] }
    /** The Governance Dashboard's home page, in the dashboard's own words. */
    screen: {
      intro: string
      cards: Record<'events' | 'workflow' | 'compliance' | 'export', ItemText>
      built: string
      caption: string
    }
  }
  control: SectionText & {
    gates: readonly ItemText[]
    neverHeading: string
    never: { live: string; database: string; limits: string; money: string }
    plan: {
      label: string
      title: string
      by: string
      decideLabel: string
      decide: string
      touchLabel: string
      touches: readonly string[]
      no: string
      approved: string
      approvedWhen: string
      caption: string
    }
  }
  tools: SectionText & {
    aiLabel: string
    controlLabel: string
    items: Record<AgentsPageTool, { ai: string; control: string; link: string }>
  }
  closing: ProjectClosingText
  ask: string
}

/** One of the three "what it does" points on a tool page: a short figure, a title and a line. */
export interface ToolFeature {
  figure: string
  title: string
  body: string
}

/**
 * A tool's page under /dome (tool pages redesign, canvas signed off 2026-11-03). Tool names and the
 * DOME phase names stay English in every locale; the governance event fields shown under "What it
 * records" are code identifiers and live in `src/content/toolPages.ts`, not here.
 */
export interface ToolPageText {
  /** The DOME phase the tool belongs to. */
  phase: string
  /** The line under the tool name. */
  tagline: string
  lead: string
  /** Launch button, e.g. "Open Process Analyzer". */
  open: string
  /** The screenshot of the tool: what it shows, and the caption saying the data is made up. */
  shot: { alt: string; caption: string }
  features: { heading: string; items: readonly [ToolFeature, ToolFeature, ToolFeature] }
  howItWorks: { heading: string; steps: readonly ItemText[] }
  record: { heading: string; lead: string }
  method: { heading: string; body: string }
  closing: ProjectClosingText
}

/**
 * One block of a legal document. Strings may use the inline markup rendered by
 * `LegalDocument`: **bold**, `code`, [label](target) where target is a route id such as
 * `privacy`, or a `mailto:` address, and a newline for a line break.
 */
export type LegalBlock =
  | { p: string }
  | { h3: string }
  /** A bold lead-in paragraph naming the data item that follows. */
  | { label: string }
  /** The legal basis line under a data item, set in small italics. */
  | { basis: string }
  | { list: readonly string[] }
  /** A highlighted notice box. */
  | { warning: string }
  | { table: { head: readonly string[]; rows: readonly (readonly string[])[] } }

export interface LegalDocumentText {
  back: string
  updated: string
  title: string
  appliesTo: string
  /**
   * Says that the English version is the binding one, under the title, followed by a link to it.
   * Set on the Dutch and German documents; unset in English, which is that version, and in Italian.
   */
  binding?: { note: string; link: string }
  sections: readonly { heading: string; blocks: readonly LegalBlock[] }[]
  /** Link to the sibling document at the foot of the page. */
  sibling: string
}

export interface Messages {
  site: {
    /** One-paragraph description of DOME, for structured data and llms.txt. */
    description: string
    /** Longer llms.txt introduction. */
    llmsIntro: string
    llmsSections: { pages: string; tools: string; legal: string }
    /** What DOME does, named one by one for the Organization's `knowsAbout` in the structured data. */
    knowsAbout: readonly string[]
  }
  nav: {
    homeLabel: string
    /** Names the tools menu in the top bar, and the tools column of the footer. */
    tools: string
    /** What a visitor needs to open each group of tools in the menu. */
    toolGroups: Record<ToolGroupKey, string>
    /** One short line under each tool's name in the desktop panel (the names come from `meta`). */
    toolLines: Record<MenuToolId, string>
    /** Link from the menu to the tools page (/dome). */
    allTools: string
    /** Link from the menu to the Agent Flow section of the tools page. */
    toolsTogether: string
    /** The card in the desktop panel that opens the live Open Data dashboard. */
    featured: { title: string; body: string }
    dome: string
    agents: string
    about: string
    contact: string
    signIn: string
    signOut: string
    yourTools: string
    openMenu: string
    closeMenu: string
    switchToLight: string
    switchToDark: string
  }
  switcher: {
    /** "Language": names the language menu (three or more published languages) and its list. */
    language: string
    /**
     * Description of the two-language toggle, by the language it leads to ("Read this page in
     * Italian"), in the current page's language. The entry for the page's own language is unused.
     */
    readIn: Record<Locale, string>
  }
  footer: {
    tagline: string
    /** Accessible name of the footer navigation. */
    navLabel: string
    /** Heading of the column of this site's pages. */
    project: string
    /** Heading of the column of links off the site. */
    elsewhere: string
    /** Link to francescoprodomo.com, the consulting site. */
    workWith: string
    github: string
    /** Footer link to Francesco's LinkedIn profile (DOME has no LinkedIn page). */
    linkedin: string
    /** Label before the certified email (PEC) address in the footer's legal line. */
    pec: string
    privacy: string
    terms: string
    cookies: string
    rights: string
  }
  /**
   * The cookie notice shown at the foot of public pages until dismissed. Hardcoded English on every
   * locale until 2026-10-01. It must never say less than the cookie page does.
   */
  cookieNotice: {
    lead: string
    body: string
    link: string
    dismiss: string
  }
  /** The contact form, which moved out of the footer onto its own page (plan phase 1c). */
  contactForm: {
    heading: string
    intro: string
    nameLabel: string
    namePlaceholder: string
    emailLabel: string
    emailPlaceholder: string
    topicLabel: string
    messageLabel: string
    messagePlaceholder: string
    privacyNote: string
    privacyLink: string
    send: string
    sending: string
    successTitle: string
    successBody: string
    sendAnother: string
    rateLimited: string
    genericError: string
  }
  errors: {
    notFoundTitle: string
    notFoundBody: string
    errorTitle: string
    errorBody: string
    homeLink: string
  }
  breadcrumbHome: string
  /** Metadata for every public page. */
  meta: Record<RouteId, PageMetaText>
  /**
   * Alt text for every non-decorative asset in `src/content/media.ts`, keyed by media id. The
   * decorative assets are absent on purpose: they render `aria-hidden`.
   */
  media: Record<DescribedMediaId, string> & {
    /** The tablet product shot, which is not a manifest asset yet. */
    tabletMockup: string
  }
  /** Visible label on AI-generated imagery, which the legal notice commits us to showing. */
  aiGeneratedLabel: string

  /** Copy shared by more than one page. */
  common: {
    /**
     * Topics offered on the contact form: feedback, demo access (preselected by `?topic=demo`),
     * something else. Sent with the message as written, so the inbox shows the visitor's language.
     */
    topics: readonly [string, string, string]
    /** Sign in, then the /app hub (DOME_DECISIONS 2026-11-02). */
    tryTool: string
    watchRun: string
    askDemo: string
    /** The recorded Agent Flow run. Until the recording exists (roadmap row 7) it is this diagram and the steps. */
    run: {
      badge: string
      /** Accessible name of the diagram, which reads the stages in order. */
      diagramLabel: string
      stages: readonly [string, string, string, string, string]
      steps: readonly ItemText[]
    }
  }

  /**
   * Page body copy. It lived hardcoded in the components until phase 1d, which meant an Italian
   * page rendered Italian metadata around English headings. Keyed by page, then by section.
   */
  pages: {
    home: {
      /** `scrollCue` is the small label under the home hero's scene; it is decorative, never read out. */
      hero: { eyebrow: string; heading: string; lead: string; note: string; scrollCue: string }
      /** The DOME method: four phases, the tools under each, and the governance strip. */
      method: SectionText & {
        phaseLabel: string
        phases: readonly ItemText[]
        governance: string
        openDashboard: string
      }
      tools: SectionText & { all: string }
      run: SectionText & { lead: string; cta: string }
      /** The band that leads to the Agents page. */
      agents: SectionText & { cta: string }
      closing: ProjectClosingText
      /** The quiet hire line under the closing panel; the link to francescoprodomo.com follows it. */
      hire: string
    }
    dome: {
      hero: HeroText & { note: string }
      blocks: SectionText & {
        openTool: string
        details: string
        items: readonly (ItemText & { phase: string })[]
      }
      agentFlow: SectionText & { lead: string; cta: string }
      governance: SectionText & { openDashboard: string; details: string }
      /** Open Data beside the building blocks: a public dashboard, not a phase of the method. */
      openData: SectionText & { lead: string; open: string; details: string }
      standards: SectionText & { items: readonly ItemText[] }
      closing: ProjectClosingText
      hire: string
    }
    about: {
      hero: PlainHeroText
      why: SectionText & { paragraphs: readonly string[] }
      facts: readonly { figure: string; label: string }[]
      builder: SectionText & {
        name: string
        bio: string
        workWith: string
        github: string
        linkedin: string
        /** The AI agents that help, with a link to their page. */
        team: { text: string; link: string }
      }
      closing: ProjectClosingText
    }
    contact: {
      hero: PlainHeroText
      details: {
        heading: string
        email: string
        pec: string
        location: string
        locationValue: string
        /** Label of the GitHub link. */
        code: string
        legal: string
      }
      hire: { heading: string; text: string }
    }
    /** The DOME tool pages. Their copy was hardcoded in English until 2026-09-28. */
    tools: {
      /** Back link to the tools page. */
      back: string
      whatItDoes: string
      howItWorks: string
      whatItRecords: string
      /** Eyebrow of the method strip. */
      inMethod: string
      /** Marks the current tool in the method strip. */
      thisPage: string
      allTools: string
      processAnalyzer: ToolPageText
      llmCouncil: ToolPageText
      documentIntelligence: ToolPageText
      dataIntelligence: ToolPageText
      governanceDashboard: ToolPageText
      /** Agent Flow's page, with the governed invoice case merged in (site split, 2026-11-01). */
      agentFlow: {
        phase: string
        tagline: string
        lead: string
        shot: { alt: string; caption: string }
        /** Launch button, used only once Agent Flow is self-serve (AGENT_FLOW_LIVE). */
        openQueue: string
        askDemo: string
        demoNote: string
        /** Why a workflow called Agent Flow is not an agent, with a link to the Agents page. */
        notAgent: { text: string; link: string }
        why: { eyebrow: string; heading: string; paragraphs: readonly string[]; outcomes: readonly ItemText[] }
        run: {
          eyebrow: string
          heading: string
          lead: string
          stages: readonly (ItemText & { tool: string })[]
          /** The recorded run (roadmap row 2, 2026-11-25): one screen per stage. */
          recorded: string
          tablist: string
          shots: readonly { alt: string; caption: string }[]
        }
        record: { heading: string; lead: string; cta: string; events: readonly { what: string; review: string }[] }
        method: { heading: string; body: string }
        closing: ProjectClosingText
      }
    }
    /** The Agents page (canvas signed off 2026-12-18). */
    agents: AgentsText
    /** The Open Data tool page (canvas signed off 2026-11-25). */
    openData: OpenDataText
    privacy: LegalDocumentText
    terms: LegalDocumentText
    /** The cookie policy (Sprint C item 2): every cookie and browser storage entry, and why. */
    cookies: LegalDocumentText
  }
}
