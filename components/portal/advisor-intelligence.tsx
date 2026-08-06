"use client"

import * as React from "react"
import { toast } from "sonner"
import { Check, Copy, Sparkles, Square, WandSparkles } from "lucide-react"
import {
  ACTION_GROUPS,
  ADVISOR_ACTIONS,
  getAdvisorAction,
  type AdvisorAction,
} from "@/lib/advisor-actions"
import { useAdvisory } from "@/components/advisory-provider"
import type { ScanContext } from "@/lib/scan-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export function AdvisorIntelligence() {
  const { draft, setDraftSummary } = useAdvisory()

  const [activeId, setActiveId] = React.useState<string | null>(null)
  const [output, setOutput] = React.useState("")
  const [streaming, setStreaming] = React.useState(false)
  const [copied, setCopied] = React.useState(false)
  const abortRef = React.useRef<AbortController | null>(null)

  const activeAction = activeId ? getAdvisorAction(activeId) : undefined

  async function runAction(action: AdvisorAction) {
    // Cancel any in-flight run before starting a new one.
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setActiveId(action.id)
    setOutput("")
    setStreaming(true)

    const scan: ScanContext = {
      clientName: draft.clientName,
      revision: draft.revision,
      publishedAt: draft.publishedAt,
      inputs: draft.inputs,
      executiveSummary: draft.executiveSummary,
    }

    try {
      const res = await fetch("/api/advisor-intelligence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: action.id, scan }),
        signal: controller.signal,
      })

      if (!res.ok || !res.body) {
        const detail = await res.text().catch(() => "")
        throw new Error(detail || `Request failed (${res.status})`)
      }

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        setOutput((prev) => prev + decoder.decode(value, { stream: true }))
      }
    } catch (err) {
      if ((err as Error).name === "AbortError") return
      const message = err instanceof Error ? err.message : "Unknown error"
      setOutput(`Could not complete this action.\n\n${message}`)
      toast.error("Action failed", { description: message })
    } finally {
      if (abortRef.current === controller) {
        setStreaming(false)
        abortRef.current = null
      }
    }
  }

  function stop() {
    abortRef.current?.abort()
    setStreaming(false)
  }

  async function copyOutput() {
    await navigator.clipboard.writeText(output)
    setCopied(true)
    toast.success("Copied to clipboard")
    setTimeout(() => setCopied(false), 1500)
  }

  function applyToBrief() {
    setDraftSummary(output.trim())
    toast.success("Applied to the client brief", {
      description: "Review it in the Report Copilot below, then publish when ready.",
    })
  }

  React.useEffect(() => {
    return () => abortRef.current?.abort()
  }, [])

  return (
    <Card>
      <CardHeader>
        <div className="flex size-9 items-center justify-center rounded-md border border-border bg-secondary">
          <WandSparkles className="size-4 text-primary" />
        </div>
        <CardTitle>Advisor Intelligence Workspace</CardTitle>
        <CardDescription>
          One-click AI actions grounded in the current scan. Pressure-test the brief, retune it for
          the reader, or generate a full deliverable.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-5">
          {ACTION_GROUPS.map((group) => {
            const actions = ADVISOR_ACTIONS.filter((a) => a.group === group.id)
            return (
              <div key={group.id} className="flex flex-col gap-2">
                <div className="flex flex-col gap-0.5">
                  <span className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
                    {group.label}
                  </span>
                  <span className="text-xs text-muted-foreground">{group.description}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {actions.map((action) => {
                    const isActive = activeId === action.id
                    return (
                      <Button
                        key={action.id}
                        type="button"
                        variant={isActive ? "default" : "outline"}
                        size="sm"
                        disabled={streaming}
                        onClick={() => runAction(action)}
                      >
                        <Sparkles data-icon="inline-start" />
                        {action.label}
                      </Button>
                    )
                  })}
                </div>
              </div>
            )
          })}

          {activeAction ? (
            <div className="flex flex-col gap-3 rounded-lg border border-border bg-background p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium">{activeAction.label}</span>
                  <span className="text-xs text-muted-foreground">{activeAction.hint}</span>
                </div>
                <div className="flex items-center gap-2">
                  {streaming ? (
                    <Button type="button" variant="outline" size="sm" onClick={stop}>
                      <Square data-icon="inline-start" />
                      Stop
                    </Button>
                  ) : (
                    <>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={copyOutput}
                        disabled={!output}
                      >
                        {copied ? <Check data-icon="inline-start" /> : <Copy data-icon="inline-start" />}
                        {copied ? "Copied" : "Copy"}
                      </Button>
                      {activeAction.appliesToBrief ? (
                        <Button
                          type="button"
                          size="sm"
                          onClick={applyToBrief}
                          disabled={!output}
                        >
                          Apply to brief
                        </Button>
                      ) : null}
                    </>
                  )}
                </div>
              </div>

              <div
                className="max-h-96 overflow-y-auto whitespace-pre-wrap font-mono text-sm leading-relaxed text-foreground"
                aria-live="polite"
                aria-busy={streaming}
              >
                {output ? (
                  output
                ) : streaming ? (
                  <span className="inline-flex items-center gap-2 text-muted-foreground">
                    <Sparkles className="size-4 animate-pulse" />
                    Analyzing the scan…
                  </span>
                ) : null}
                {streaming && output ? (
                  <span className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 animate-pulse bg-primary" aria-hidden />
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}
