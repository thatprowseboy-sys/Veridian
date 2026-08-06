"use client"

import * as React from "react"
import { Check, Circle } from "lucide-react"
import { ROADMAP_TASKS, formatCAD } from "@/lib/portal-intel"
import { Progress } from "@/components/ui/progress"

export function RecoveryRoadmap() {
  // Seed completion from the tasks the engagement already finished.
  const [doneIds, setDoneIds] = React.useState<Set<string>>(
    () => new Set(ROADMAP_TASKS.filter((t) => t.doneByDefault).map((t) => t.id)),
  )

  function toggle(id: string) {
    setDoneIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const completedCount = ROADMAP_TASKS.filter((t) => doneIds.has(t.id)).length
  const pct = Math.round((completedCount / ROADMAP_TASKS.length) * 100)
  const recovered = ROADMAP_TASKS.filter((t) => doneIds.has(t.id)).reduce(
    (sum, t) => sum + t.recovers,
    0,
  )
  const totalRecoverable = ROADMAP_TASKS.reduce((sum, t) => sum + t.recovers, 0)

  // Running week offset so each task shows a realistic target window.
  let weekCursor = 0

  return (
    <section className="flex flex-col gap-5" aria-labelledby="roadmap-heading">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
            Recovery roadmap
          </span>
          <h2 id="roadmap-heading" className="font-serif text-2xl tracking-tight text-balance">
            Your step-by-step path back to full revenue
          </h2>
        </div>
        <div className="flex flex-col items-start gap-1 sm:items-end">
          <span className="text-sm text-muted-foreground">
            {completedCount} of {ROADMAP_TASKS.length} steps complete
          </span>
          <span className="font-mono text-sm text-recover tabular">
            {formatCAD(recovered)} / {formatCAD(totalRecoverable)} recovered
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Progress value={pct} className="h-2" />
        <span className="w-10 shrink-0 text-right font-mono text-sm tabular">{pct}%</span>
      </div>

      <ol className="flex flex-col gap-px overflow-hidden rounded-lg border border-border bg-border">
        {ROADMAP_TASKS.map((task, index) => {
          const checked = doneIds.has(task.id)
          const startWeek = weekCursor + 1
          weekCursor += task.effortWeeks
          const windowLabel =
            task.effortWeeks <= 1
              ? `Week ${startWeek}`
              : `Weeks ${startWeek}–${weekCursor}`

          return (
            <li key={task.id} className="bg-card">
              <button
                type="button"
                onClick={() => toggle(task.id)}
                aria-pressed={checked}
                className="flex w-full items-start gap-4 p-5 text-left transition-colors hover:bg-secondary/40"
              >
                <div className="flex flex-col items-center gap-2">
                  <span
                    className={
                      checked
                        ? "flex size-8 items-center justify-center rounded-full bg-recover text-recover-foreground"
                        : "flex size-8 items-center justify-center rounded-full border border-border bg-muted text-muted-foreground"
                    }
                  >
                    {checked ? (
                      <Check className="size-4" />
                    ) : (
                      <span className="font-mono text-xs tabular">{index + 1}</span>
                    )}
                  </span>
                  {index < ROADMAP_TASKS.length - 1 ? (
                    <span className="h-full min-h-6 w-px flex-1 bg-border" aria-hidden />
                  ) : null}
                </div>

                <div className="flex flex-1 flex-col gap-1">
                  <div className="flex items-center justify-between gap-3">
                    <h3
                      className={
                        checked
                          ? "font-medium tracking-tight text-muted-foreground line-through"
                          : "font-medium tracking-tight"
                      }
                    >
                      {task.label}
                    </h3>
                    <span className="shrink-0 font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">
                      {windowLabel}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
                    {task.detail}
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1.5">
                    <Circle
                      className={checked ? "size-2 fill-recover text-recover" : "size-2 fill-muted-foreground text-muted-foreground"}
                      aria-hidden
                    />
                    <span className="font-mono text-xs text-recover tabular">
                      +{formatCAD(task.recovers)}/mo recovered
                    </span>
                  </span>
                </div>
              </button>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
