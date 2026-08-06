"use client"

import * as React from "react"
import { ArrowRight, TrendingUp } from "lucide-react"
import { buildComparison, formatCAD, type ComparisonRow } from "@/lib/portal-intel"
import { useTweenedValue } from "@/components/animated-number"
import { useInView } from "@/hooks/use-in-view"

function BarRow({ row, animate }: { row: ComparisonRow; animate: boolean }) {
  // Each row shows a "before" (leaking) bar shrinking to an "after" (recovered) bar.
  const beforePct = Math.round((row.before / row.max) * 100)
  const afterPct = Math.round((row.after / row.max) * 100)
  const shown = animate ? afterPct : beforePct
  const value = useTweenedValue(animate ? row.after : row.before, 900)

  return (
    <div className="flex flex-col gap-2 bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm">{row.label}</span>
        <span className="font-mono text-sm tabular">{formatCAD(Math.round(value))}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className={
            row.positive
              ? "h-full rounded-full bg-recover transition-[width] duration-700 ease-out"
              : "h-full rounded-full bg-leak transition-[width] duration-700 ease-out"
          }
          style={{ width: `${shown}%` }}
        />
      </div>
    </div>
  )
}

export function BeforeAfter({ totalLeak }: { totalLeak: number }) {
  const [ref, inView] = useInView<HTMLDivElement>()
  const [showAfter, setShowAfter] = React.useState(false)
  const data = React.useMemo(() => buildComparison(totalLeak), [totalLeak])

  // Auto-advance to the "after" state once scrolled into view.
  React.useEffect(() => {
    if (!inView) return
    const t = setTimeout(() => setShowAfter(true), 500)
    return () => clearTimeout(t)
  }, [inView])

  return (
    <section
      ref={ref}
      className="flex flex-col gap-5"
      aria-labelledby="before-after-heading"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
            Before vs after
          </span>
          <h2
            id="before-after-heading"
            className="font-serif text-2xl tracking-tight text-balance"
          >
            Where you are now, and where the plan takes you
          </h2>
        </div>
        <div
          className="inline-flex items-center gap-1 rounded-md border border-border bg-card p-0.5"
          role="group"
          aria-label="Toggle between current and projected state"
        >
          <button
            type="button"
            onClick={() => setShowAfter(false)}
            aria-pressed={!showAfter}
            className={
              !showAfter
                ? "rounded-[5px] bg-primary px-3 py-1.5 text-sm text-primary-foreground"
                : "rounded-[5px] px-3 py-1.5 text-sm text-muted-foreground"
            }
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => setShowAfter(true)}
            aria-pressed={showAfter}
            className={
              showAfter
                ? "rounded-[5px] bg-primary px-3 py-1.5 text-sm text-primary-foreground"
                : "rounded-[5px] px-3 py-1.5 text-sm text-muted-foreground"
            }
          >
            After recovery
          </button>
        </div>
      </div>

      <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border">
        {data.rows.map((row) => (
          <BarRow key={row.label} row={row} animate={showAfter} />
        ))}
      </div>

      <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-card p-6 text-center sm:flex-row sm:justify-center sm:gap-6 sm:text-left">
        <div className="flex flex-col gap-0.5">
          <span className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">
            Monthly captured revenue today
          </span>
          <span className="font-serif text-2xl tracking-tight tabular">
            {formatCAD(data.capturedBefore)}
          </span>
        </div>
        <ArrowRight className="hidden size-5 text-muted-foreground sm:block" aria-hidden />
        <div className="flex flex-col gap-0.5">
          <span className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">
            After executing the roadmap
          </span>
          <span className="flex items-center justify-center gap-2 font-serif text-2xl tracking-tight text-recover tabular sm:justify-start">
            <TrendingUp className="size-5" aria-hidden />
            {formatCAD(data.capturedAfter)}
          </span>
        </div>
      </div>
    </section>
  )
}
