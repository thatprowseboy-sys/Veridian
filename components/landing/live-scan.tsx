'use client'

import * as React from 'react'
import { Check, Loader2, RotateCw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AnimatedCurrency } from '@/components/animated-number'
import { useInView, usePrefersReducedMotion } from '@/hooks/use-in-view'
import {
  ESTIMATED_MONTHLY_LEAK,
  SCAN_FOOTNOTES,
  SCAN_STEPS,
} from '@/lib/revenue-intelligence'

const STEP_MS = 720

export function LiveScan() {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.3 })
  const reduced = usePrefersReducedMotion()

  // progress = number of completed steps. The step at `progress` is running.
  const [progress, setProgress] = React.useState(0)
  const [runId, setRunId] = React.useState(0)
  const complete = progress >= SCAN_STEPS.length

  React.useEffect(() => {
    if (!inView) return
    if (reduced) {
      setProgress(SCAN_STEPS.length)
      return
    }
    setProgress(0)
    const timer = setInterval(() => {
      setProgress((p) => {
        if (p >= SCAN_STEPS.length) {
          clearInterval(timer)
          return p
        }
        return p + 1
      })
    }, STEP_MS)
    return () => clearInterval(timer)
  }, [inView, reduced, runId])

  const pct = Math.round((progress / SCAN_STEPS.length) * 100)

  return (
    <div
      ref={ref}
      className="relative overflow-hidden rounded-lg border border-border bg-card"
    >
      {/* determinate scan progress rail */}
      <div className="absolute inset-x-0 top-0 h-0.5 bg-border">
        <div
          className="h-full bg-primary transition-[width] duration-500 ease-out"
          style={{ width: `${complete ? 100 : pct}%` }}
        />
      </div>

      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5">
        <div className="flex items-center gap-2">
          <span className="relative flex size-1.5">
            <span
              className={cn(
                'absolute inset-0 rounded-full',
                complete ? 'bg-recover' : 'bg-leak animate-leak-flash',
              )}
            />
          </span>
          <span className="font-mono text-[0.7rem] tracking-[0.16em] text-muted-foreground uppercase">
            {complete ? 'Scan complete' : 'Live diagnostic scan'}
          </span>
        </div>
        {complete ? (
          <button
            type="button"
            onClick={() => {
              setProgress(0)
              setRunId((n) => n + 1)
            }}
            className="inline-flex items-center gap-1.5 font-mono text-[0.68rem] tracking-[0.12em] text-muted-foreground uppercase transition-colors hover:text-foreground"
          >
            <RotateCw className="size-3" />
            Run again
          </button>
        ) : (
          <span className="font-mono text-xs tabular text-muted-foreground">{pct}%</span>
        )}
      </div>

      <ul className="flex flex-col divide-y divide-border">
        {SCAN_STEPS.map((step, i) => {
          const done = i < progress
          const running = i === progress && !complete
          const pending = i > progress
          return (
            <li
              key={step}
              className={cn(
                'flex items-center gap-3 px-5 py-2.5 transition-opacity duration-500',
                pending ? 'opacity-35' : 'opacity-100',
              )}
            >
              <span className="flex size-4 items-center justify-center">
                {done ? (
                  <Check className="size-4 text-recover" />
                ) : running ? (
                  <Loader2 className="size-4 animate-spin text-primary" />
                ) : (
                  <span className="size-1.5 rounded-full bg-muted-foreground/40" />
                )}
              </span>
              <span
                className={cn(
                  'text-sm',
                  done ? 'text-foreground' : running ? 'text-foreground' : 'text-muted-foreground',
                )}
              >
                {step}
                {running ? <span className="text-muted-foreground">…</span> : null}
              </span>
            </li>
          )
        })}
      </ul>

      <div
        className={cn(
          'flex flex-col gap-1 border-t border-border bg-surface px-5 py-5 transition-all duration-700',
          complete ? 'opacity-100 translate-y-0' : 'pointer-events-none opacity-0 translate-y-1',
        )}
      >
        <span className="font-mono text-[0.7rem] tracking-[0.16em] text-muted-foreground uppercase">
          Estimated monthly revenue leak
        </span>
        <AnimatedCurrency
          value={complete ? ESTIMATED_MONTHLY_LEAK : 0}
          duration={1100}
          className="font-serif text-4xl font-normal tracking-tight text-leak sm:text-5xl"
        />
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
          {SCAN_FOOTNOTES.map((f) => (
            <span key={f.label} className="text-xs text-muted-foreground">
              <span className="font-semibold text-foreground tabular">{f.label}</span> {f.note}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
