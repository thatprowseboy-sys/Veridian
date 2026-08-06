'use client'

import * as React from 'react'
import { computeLeak, type AuditInputs } from '@/lib/leak-model'

// Re-export so existing client imports (`from '@/components/advisory-provider'`) keep working.
export { computeLeak, type AuditInputs }

export type AdvisoryState = {
  clientName: string
  inputs: AuditInputs
  executiveSummary: string
  publishedAt: string | null
  revision: number
}

const DEFAULT_INPUTS: AuditInputs = {
  organicInterceptClicks: 1840,
  brandPoachingAlerts: 27,
  bookingFrictionSteps: 6,
  averageTreatmentValue: 1450,
}

export const DEFAULT_SUMMARY = `Your practice is currently visible, but it is not the default choice. Of the people who searched for a clinic like yours this month, roughly 1,840 clicks landed on a competitor's profile before they ever reached your site — most of them intercepted inside the Google Maps pack, where you sit below the fold on mobile.

Separately, 27 instances were logged of paid competitor ads appearing directly on top of searches for your own clinic name. Those are people who already decided to choose you. Someone else is paying a few dollars to take that decision back.

The third leak is quieter and the most expensive. Your booking flow currently takes six steps to complete. Every step past the third loses roughly a fifth of the people who started, which means a meaningful share of the patients who did everything right — searched, clicked, read, decided — still never made it to a confirmed appointment.

None of this requires a rebuild. In priority order: claim the Maps position, defend your brand name, then flatten the booking path.`

type AdvisoryContextValue = {
  draft: AdvisoryState
  published: AdvisoryState
  setDraftInput: (key: keyof AuditInputs, value: number) => void
  setDraftSummary: (value: string) => void
  resetSummary: () => void
  publish: () => void
  hasUnpublishedChanges: boolean
}

const AdvisoryContext = React.createContext<AdvisoryContextValue | null>(null)

const INITIAL: AdvisoryState = {
  clientName: 'Northline Aesthetic & Dental',
  inputs: DEFAULT_INPUTS,
  executiveSummary: DEFAULT_SUMMARY,
  publishedAt: null,
  revision: 1,
}

export function AdvisoryProvider({ children }: { children: React.ReactNode }) {
  const [draft, setDraft] = React.useState<AdvisoryState>(INITIAL)
  const [published, setPublished] = React.useState<AdvisoryState>(INITIAL)

  const setDraftInput = React.useCallback((key: keyof AuditInputs, value: number) => {
    setDraft((prev) => ({ ...prev, inputs: { ...prev.inputs, [key]: value } }))
  }, [])

  const setDraftSummary = React.useCallback((value: string) => {
    setDraft((prev) => ({ ...prev, executiveSummary: value }))
  }, [])

  const resetSummary = React.useCallback(() => {
    setDraft((prev) => ({ ...prev, executiveSummary: DEFAULT_SUMMARY }))
  }, [])

  const publish = React.useCallback(() => {
    setDraft((prev) => {
      const next: AdvisoryState = {
        ...prev,
        publishedAt: new Date().toISOString(),
        revision: prev.revision + 1,
      }
      setPublished(next)
      return next
    })
  }, [])

  const hasUnpublishedChanges =
    draft.executiveSummary !== published.executiveSummary ||
    JSON.stringify(draft.inputs) !== JSON.stringify(published.inputs)

  const value = React.useMemo(
    () => ({
      draft,
      published,
      setDraftInput,
      setDraftSummary,
      resetSummary,
      publish,
      hasUnpublishedChanges,
    }),
    [draft, published, setDraftInput, setDraftSummary, resetSummary, publish, hasUnpublishedChanges]
  )

  return <AdvisoryContext.Provider value={value}>{children}</AdvisoryContext.Provider>
}

export function useAdvisory() {
  const ctx = React.useContext(AdvisoryContext)
  if (!ctx) throw new Error('useAdvisory must be used inside AdvisoryProvider')
  return ctx
}
