'use client'

import * as React from 'react'
import { Clock, Gauge, Sparkles, Target } from 'lucide-react'
import { AnimatedCurrency } from '@/components/animated-number'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { useInView } from '@/hooks/use-in-view'
import { buildOpportunities, type LeakInput, type Opportunity } from '@/lib/recovery-model'
import { cn } from '@/lib/utils'

const LEAKS: LeakInput[] = [
  { key: 'maps', label: 'Google Maps rank gap', monthlyLoss: 23532 },
  { key: 'brand', label: 'Brand-name poaching', monthlyLoss: 9218 },
  { key: 'booking', label: 'Booking friction drop-off', monthlyLoss: 9581 },
  { key: 'pixel', label: 'Untracked intent (no pixel)', monthlyLoss: 4093 },
]

const TIER_COPY: Record<Opportunity['tier'], { label: string; className: string }> = {
  now: { label: 'Act now', className: 'border-recover/45 text-recover' },
  next: { label: 'Up next', className: 'border-primary/35 text-primary' },
  later: { label: 'Later', className: 'border-border text-muted-foreground' },
}

const EFFORT_LABEL = ['', 'Very low', 'Low', 'Moderate', 'High', 'Very high']

export function OpportunityEngine() {
  const opportunities = React.useMemo(() => buildOpportunities(LEAKS), [])
  const [ref, inView] = useInView<HTMLDivElement>()

  return (
    <section id="opportunities" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20">
      <div className="flex flex-col gap-3">
        <Badge variant="outline" className="w-fit gap-1.5 font-mono text-[0.7rem] tracking-[0.16em] uppercase">
          <Sparkles className="size-3" />
          AI Opportunity Engine
        </Badge>
        <h2 className="max-w-2xl font-serif text-4xl font-normal tracking-tight text-balance sm:text-5xl">
          Every fix, scored and ranked by return.
        </h2>
        <p className="max-w-xl leading-relaxed text-muted-foreground">
          The engine weighs recoverable revenue against effort, ramp time and model confidence, then
          orders the work so the fastest ROI comes first — not just the biggest number.
        </p>
      </div>

      <div ref={ref} className="mt-10 flex flex-col gap-3">
        {opportunities.map((o, i) => {
          const tier = TIER_COPY[o.tier]
          return (
            <Card
              key={o.key}
              className={cn(
                'overflow-hidden transition-all duration-500 ease-out',
                inView ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0',
              )}
              style={{ transitionDelay: `${i * 90}ms` }}
            >
              <CardContent className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center">
                {/* Score dial */}
                <div className="flex items-center gap-4">
                  <ScoreDial score={o.score} active={inView} />
                  <div className="flex flex-col gap-1 sm:hidden">
                    <span className="text-sm font-medium">{o.label}</span>
                    <Badge variant="outline" className={cn('w-fit font-mono text-[0.7rem]', tier.className)}>
                      {tier.label}
                    </Badge>
                  </div>
                </div>

                <div className="flex flex-1 flex-col gap-2">
                  <div className="hidden items-center gap-2 sm:flex">
                    <span className="text-base font-medium">{o.label}</span>
                    <Badge variant="outline" className={cn('font-mono text-[0.7rem]', tier.className)}>
                      {tier.label}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground text-pretty">{o.fix}</p>
                  <div className="flex flex-wrap gap-x-5 gap-y-1.5 font-mono text-[0.7rem] tracking-wide text-muted-foreground uppercase">
                    <span className="inline-flex items-center gap-1.5">
                      <Target className="size-3" />
                      {EFFORT_LABEL[o.effort]} effort
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="size-3" />
                      {o.rampWeeks}w to full effect
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Gauge className="size-3" />
                      {Math.round(o.confidence * 100)}% confidence
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-start gap-0.5 border-t border-border pt-3 sm:items-end sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5">
                  <span className="font-mono text-lg font-semibold text-recover tabular">
                    {'+'}
                    <AnimatedCurrency value={o.recoverableMonthly} currency="CAD" />
                  </span>
                  <span className="font-mono text-[0.7rem] tracking-wide text-muted-foreground uppercase">
                    /mo · {o.paybackMonths}-mo payback
                  </span>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </section>
  )
}

function ScoreDial({ score, active }: { score: number; active: boolean }) {
  const r = 20
  const circumference = 2 * Math.PI * r
  const offset = active ? circumference * (1 - score / 100) : circumference
  const tone = score >= 70 ? 'var(--recover)' : score >= 40 ? 'var(--primary)' : 'var(--muted-foreground)'

  return (
    <div className="relative size-14 shrink-0">
      <svg viewBox="0 0 48 48" className="size-full -rotate-90">
        <circle cx="24" cy="24" r={r} fill="none" stroke="var(--border)" strokeWidth="4" />
        <circle
          cx="24"
          cy="24"
          r={r}
          fill="none"
          stroke={tone}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 900ms cubic-bezier(0.22,1,0.36,1)' }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-mono text-sm font-semibold tabular">
        {score}
      </span>
    </div>
  )
}
