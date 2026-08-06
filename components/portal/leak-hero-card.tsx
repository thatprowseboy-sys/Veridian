'use client'

import * as React from 'react'
import { Activity, TrendingDown, TriangleAlert } from 'lucide-react'
import { AnimatedCurrency } from '@/components/animated-number'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/utils'

export function LeakHeroCard({
  totalLeak,
  recoveredPercent,
  onRecoveredPercentChange,
  breakdown,
}: {
  totalLeak: number
  recoveredPercent: number
  onRecoveredPercentChange: (value: number) => void
  breakdown: { label: string; value: number }[]
}) {
  const recoveredDollars = (totalLeak * recoveredPercent) / 100
  const remaining = totalLeak - recoveredDollars
  const status =
    recoveredPercent >= 75
      ? { label: 'STABILISED', tone: 'recover' as const }
      : recoveredPercent >= 35
        ? { label: 'IN RECOVERY', tone: 'neutral' as const }
        : { label: 'ACTIVE LEAK', tone: 'leak' as const }

  return (
    <Card className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 grid-etch opacity-50" />
      <CardHeader className="relative">
        <div className="flex size-9 items-center justify-center rounded-md border border-border bg-secondary">
          <TrendingDown className="size-4 text-leak" />
        </div>
        <CardDescription className="font-mono text-xs tracking-[0.18em] uppercase">
          Total monthly revenue leak
        </CardDescription>
        <CardTitle className="font-serif text-5xl font-normal tracking-tight text-leak sm:text-6xl">
          <AnimatedCurrency value={totalLeak} currency="CAD" />
        </CardTitle>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <Badge
            variant="outline"
            className={cn(
              'gap-1.5 font-mono text-xs',
              status.tone === 'leak' && 'border-leak/50 text-leak',
              status.tone === 'recover' && 'border-primary/50 text-primary'
            )}
          >
            {status.tone === 'leak' ? (
              <TriangleAlert className="size-3 animate-leak-flash" />
            ) : (
              <Activity className="size-3" />
            )}
            {status.label}
          </Badge>
          <span className="font-mono text-xs text-muted-foreground">
            Verified audit · revision live
          </span>
        </div>
      </CardHeader>

      <CardContent className="relative">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label
              htmlFor="recovered"
              className="font-mono text-xs tracking-[0.18em] text-muted-foreground uppercase"
            >
              Percentage recovered
            </label>
            <span className="font-mono text-2xl font-semibold text-primary tabular">
              {recoveredPercent}%
            </span>
          </div>

          {/* Single draggable track: filled = recovered, unfilled = still leaking. */}
          <Slider
            id="recovered"
            value={recoveredPercent}
            onValueChange={(v) => onRecoveredPercentChange(v as number)}
            min={0}
            max={100}
            step={1}
            className="[&_[data-slot=slider-thumb]]:size-4 [&_[data-slot=slider-track]]:bg-leak/30 [&_[data-slot=slider-track]]:data-horizontal:h-2.5"
          />

          <div className="grid gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-2">
            <div className="flex flex-col gap-1 bg-card p-4">
              <span className="font-mono text-xs tracking-[0.14em] text-muted-foreground uppercase">
                Recovered / month
              </span>
              <span className="text-xl font-semibold text-primary">
                <AnimatedCurrency value={recoveredDollars} />
              </span>
            </div>
            <div className="flex flex-col gap-1 bg-card p-4">
              <span className="font-mono text-xs tracking-[0.14em] text-muted-foreground uppercase">
                Still leaking / month
              </span>
              <span className="text-xl font-semibold text-leak">
                <AnimatedCurrency value={remaining} />
              </span>
            </div>
          </div>
        </div>

        <Separator className="my-5" />

        <div className="flex flex-col gap-3">
          {breakdown.map((line) => {
            const share = totalLeak > 0 ? (line.value / totalLeak) * 100 : 0
            return (
              <div key={line.label} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm text-muted-foreground">{line.label}</span>
                  <span className="font-mono text-sm tabular">
                    <AnimatedCurrency value={line.value} />
                  </span>
                </div>
                <div className="h-px w-full overflow-hidden bg-border">
                  <div
                    className="h-full bg-leak/70 transition-[width] duration-500 ease-out"
                    style={{ width: `${share}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
