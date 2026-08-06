// Single source of truth for the Advisor Intelligence Workspace (P8).
// Shared by the API route (to build the model instruction) and the UI
// (to render grouped action buttons). Adding an action here wires it end to end.

export type AdvisorActionGroup = "refine" | "rewrite" | "generate"

export type AdvisorAction = {
  id: string
  label: string
  group: AdvisorActionGroup
  /** Short helper shown under the button group / in the output header. */
  hint: string
  /** Whether the result is a new client-facing brief that can replace the draft. */
  appliesToBrief: boolean
  /** The task instruction appended to the shared scan brief for this action. */
  instruction: string
}

export const ADVISOR_ACTIONS: AdvisorAction[] = [
  // --- Pressure-test the current conclusion -------------------------------
  {
    id: "challenge",
    label: "Challenge this conclusion",
    group: "refine",
    hint: "Argue the opposite case so weak reasoning surfaces before the client sees it.",
    appliesToBrief: false,
    instruction: `Act as a skeptical senior partner reviewing the drafted brief. Challenge the conclusion:
- Identify the 2-4 weakest or most assailable claims and explain precisely why a sharp client could push back.
- Flag any figure that depends on an assumption the scan does not actually measure.
- Where the argument overreaches, say so plainly.
End with a one-line verdict: is the brief safe to send as-is, or does it need revision first?
Write as internal advisor notes, not client-facing copy. Do not restate the whole brief.`,
  },
  {
    id: "strengthen",
    label: "Strengthen supporting evidence",
    group: "refine",
    hint: "Tighten the argument with sharper framing of the numbers already measured.",
    appliesToBrief: true,
    instruction: `Rewrite the drafted brief so every claim is better supported. Keep it client-facing and in plain English:
- Anchor each assertion to a specific measured figure from the scan.
- Replace vague phrasing with concrete cause-and-effect ("X because Y, worth $Z/month").
- Do NOT invent new data — only reframe what the scan already contains.
Return the improved brief only.`,
  },

  // --- Rewrite for a specific audience ------------------------------------
  {
    id: "rewrite-ceo",
    label: "Rewrite for CEO",
    group: "rewrite",
    hint: "Outcome-first, decision-oriented, minimal mechanics.",
    appliesToBrief: true,
    instruction: `Rewrite the drafted brief for a time-poor CEO or business owner:
- Lead with the dollar impact and the single most important decision.
- Cut mechanism detail to the minimum; focus on outcome, cost of inaction, and next step.
- Confident, concise, board-room tone. 150 words max.
Return the rewritten brief only.`,
  },
  {
    id: "rewrite-dentist",
    label: "Rewrite for Dentist",
    group: "rewrite",
    hint: "Speaks to a dental-practice owner in their terms.",
    appliesToBrief: true,
    instruction: `Rewrite the drafted brief for an owner-dentist running a clinic:
- Use practice language: new-patient calls, chair time, treatment value, no-shows.
- Connect each leak to patients who wanted this clinic but ended up elsewhere.
- Warm, respectful of their clinical expertise, free of marketing jargon.
Return the rewritten brief only.`,
  },
  {
    id: "rewrite-contractor",
    label: "Rewrite for Contractor",
    group: "rewrite",
    hint: "Speaks to a trades / home-services owner.",
    appliesToBrief: true,
    instruction: `Rewrite the drafted brief for a home-services contractor (roofing, HVAC, plumbing, etc.):
- Translate "treatment value" into average job value and booked jobs per month.
- Frame leaks as quote requests and jobs lost to a competitor who showed up first.
- Direct, no-nonsense, dollars-and-jobs tone.
Return the rewritten brief only.`,
  },

  // --- Generate a full document -------------------------------------------
  {
    id: "gen-exec-summary",
    label: "Generate Executive Summary",
    group: "generate",
    hint: "A fresh, client-ready executive summary from the scan.",
    appliesToBrief: true,
    instruction: `Write a fresh executive summary for the client from the scan data:
- 3 short paragraphs: what we found, what it's costing, what to do first.
- Plain English, no dashboard vocabulary, every number tied to the scan.
Return the summary only.`,
  },
  {
    id: "gen-action-plan",
    label: "Generate Action Plan",
    group: "generate",
    hint: "A sequenced, owner-friendly remediation plan.",
    appliesToBrief: false,
    instruction: `Produce a prioritized action plan from the scan:
- Group into "Do now (0-30 days)", "Next (30-90 days)", "Later (90+ days)".
- For each item: the action, the leak it addresses, and the monthly revenue at stake.
- Order by return on effort, not raw dollar size.
Format with clear headings and bullets.`,
  },
  {
    id: "gen-proposal",
    label: "Generate Proposal",
    group: "generate",
    hint: "A persuasive engagement proposal.",
    appliesToBrief: false,
    instruction: `Draft a concise engagement proposal to win this client:
- Sections: The Situation, What We Found, Our Approach, Expected Recovery, Engagement & Next Step.
- Quantify the opportunity using the scan; keep claims defensible.
- Persuasive but credible — this is advisory, not hype.
Format with clear section headings.`,
  },
  {
    id: "gen-quarterly-review",
    label: "Generate Quarterly Review",
    group: "generate",
    hint: "A quarter-in-review recap deck outline.",
    appliesToBrief: false,
    instruction: `Draft a quarterly review for an existing client based on the scan:
- Sections: Where We Started, What Changed This Quarter, Revenue Recovered vs Remaining, Focus for Next Quarter.
- Assume progress is underway; frame remaining leak as the forward opportunity.
- Professional recap tone suited to a scheduled review call.
Format with clear section headings.`,
  },
  {
    id: "gen-renewal",
    label: "Generate Renewal Presentation",
    group: "generate",
    hint: "A renewal case tying results to continued value.",
    appliesToBrief: false,
    instruction: `Draft a renewal presentation to retain this client:
- Sections: Results To Date, Revenue Still On The Table, Why Momentum Matters, The Renewal Recommendation.
- Make the cost of stopping vivid using the remaining leak figures.
- Confident, forward-looking, tied to concrete numbers.
Format with clear section headings.`,
  },
]

export const ACTION_GROUPS: { id: AdvisorActionGroup; label: string; description: string }[] = [
  { id: "refine", label: "Pressure-test", description: "Stress the current brief before it ships." },
  { id: "rewrite", label: "Rewrite for audience", description: "Retune the brief for who's reading it." },
  { id: "generate", label: "Generate document", description: "Produce a full deliverable from the scan." },
]

export function getAdvisorAction(id: string): AdvisorAction | undefined {
  return ADVISOR_ACTIONS.find((a) => a.id === id)
}
