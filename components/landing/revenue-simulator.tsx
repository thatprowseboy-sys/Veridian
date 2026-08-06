'use client'

import * as React from 'react'
import { ArrowRight, RotateCcw, TrendingUp } from 'lucide-react'
import { AnimatedCurrency, useTweenedValue } from '@/components/animated-number'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Separator } from '@/components/ui/separator'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { buildOpportunities, buildScenario, type LeakInput, type LeakKey } from '@/lib/recovery-model'
import { cn } from '@/lib/utils'

// Same benchmark leak set the intelligence section reports, so the whole
// landing page tells one coherent story.
const LEAKS: LeakInput[] = [
  { key: 'maps', label: 'Google Maps rank gap', monthlyLoss: 23532 },
  { key: 'brand', label: 'Brand-name poaching', monthlyLoss: 9218 },
  { key: 'booking', label: 'Booking friction drop-off', monthlyLoss: 9581 },
  { key: 'pixel', label: 'Untracked intent (no pixel)', monthlyLoss: 4093 },
]

export function RevenueSimulator() {
  const opportunities = React.useMemo(() => buildOpportunities(LEAKS), [])

  const [selected, setSelected] = React.useState<LeakKey[]>(['booking', 'brand', 'pixel'])
  const [execution, setExecution] = React.useState(80)

  const scenario = React.useMemo(
    () => buildScenario(opportunities, selected, execution / 100),
    [opportunities, selected, execution],
  )

  function toggle(key: LeakKey) {
    setSelected((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]))
  }

  function reset() {
    setSelected(['booking', 'brand', 'pixel'])
    setExecution(80)
  }

  const recovered = useTweenedValue(scenario.recoveredMonthly)
  const recoveryPct = useTweenedValue(scenario.recoveryRate * 100)

  return (
    <section id="simulator" className="border-t border-border bg-surface/40 scroll-mt-20">
      <div className="mx-auto max-w-6xl px-5 py-20">
        <div className="flex flex-col gap-3">
          <Badge
            variant="outline"
            className="w-fit font-mono text-[0.7rem] tracking-[0.16em] uppercase"
          >
            Revenue simulator
          </Badge>
          <h2 className="max-w-2xl font-serif text-4xl font-normal tracking-tight text-balance sm:text-5xl">
            See what happens when you fix them.
          </h2>
          <p className="max-w-xl leading-relaxed text-muted-foreground">
            Toggle the fixes and set how well they&apos;re executed. The model recomputes recovered
            revenue, payback and the residual leak in real time.
          </p>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
          <Card>
            <CardHeader>
              <CardTitle>Choose your fixes</CardTitle>
              <CardDescription>Each recovers a modeled share of its leak.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-1">
              {opportunities.map((o) => {
                const on = selected.includes(o.key)
                return (
                  <label
                    key={o.key}
                    htmlFor={`fix-${o.key}`}
                    className={cn(
                      'flex cursor-pointer items-center gap-4 rounded-md border border-transparent px-3 py-3 transition-colors',
                      on ? 'bg-secondary/60' : 'hover:bg-secondary/30',
                    )}
                  >
                    <Switch id={`fix-${o.key}`} checked={on} onCheckedChange={() => toggle(o.key)} />
                    <div className="flex flex-1 flex-col gap-0.5">
                      <span className="text-sm font-medium">{o.label}</span>
                      <span className="text-xs text-muted-foreground text-pretty">{o.fix}</span>
                    </div>
                    <div className="flex flex-col items-end gap-0.5">
                      <span className="font-mono text-sm text-recover tabular">
                        {'+'}
                        <AnimatedCurrency value={o.recoverableMonthly} />
                      </span>
                      <span className="font-mono text-[0.7rem] tracking-wide text-muted-foreground uppercase">
                        {o.rampWeeks}w ramp
                      </span>
                    </div>
                  </label>
                )
              })}

              <Separator className="my-3" />

              <Field>
                <FieldLabel htmlFor="execution">
                  Execution quality
                  <span className="ml-auto font-mono text-sm text-foreground tabular">
                    {execution}%
                  </span>
                </FieldLabel>
                <Slider
                  id="execution"
                  value={execution}
                  onValueChange={(v) => setExecution(v as number)}
                  min={40}
                  max={100}
                  step={5}
                />
                <FieldDescription>
                  How completely the fixes are implemented and maintained.
                </FieldDescription>
              </Field>

              <Button variant="ghost" size="sm" className="mt-1 w-fit" onClick={reset}>
                <RotateCcw data-icon="inline-start" />
                Reset scenario
              </Button>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden">
            <CardHeader>
              <CardDescription className="font-mono text-xs tracking-[0.18em] uppercase">
                Projected monthly recovery
              </CardDescription>
              <CardTitle className="font-serif text-5xl font-normal tracking-tight text-recover sm:text-[3.5rem]">
                <AnimatedCurrency value={scenario.recoveredMonthly} currency="CAD" />
              </CardTitle>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="gap-1.5 border-recover/40 font-mono text-xs text-recover">
                  <TrendingUp className="size-3" />
                  {Math.round(recoveryPct)}
                  {'% of leak recovered'}
                </Badge>
                {scenario.paybackMonths > 0 ? (
                  <span className="font-mono text-xs text-muted-foreground tabular">
                    {scenario.paybackMonths}
                    {'-mo payback'}
                  </span>
                ) : null}
              </div>
            </CardHeader>

            <CardContent className="flex flex-col gap-5">
              {/* Recovery vs residual bar */}
              <div>
                <div className="flex h-3 w-full overflow-hidden rounded-full bg-leak/25">
                  <div
                    className="h-full bg-recover transition-[width] duration-500 ease-out"
                    style={{ width: `${Math.min(100, Math.round(recovered / (scenario.totalMonthlyLoss || 1) * 100))}%` }}
                  />
                </div>
                <div className="mt-2 flex justify-between font-mono text-[0.7rem] tracking-wide text-muted-foreground uppercase">
                  <span className="text-recover">Recovered</span>
                  <span className="text-leak">Still leaking</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border">
                <Stat label="Annual recovery" className="text-recover">
                  <AnimatedCurrency value={scenario.recoveredAnnual} currency="CAD" />
                </Stat>
                <Stat label="Residual monthly leak" className="text-leak">
                  <AnimatedCurrency value={scenario.residualMonthly} currency="CAD" />
                </Stat>
                <Stat label="Blended ramp">
                  {scenario.blendedRampWeeks > 0
                    ? `${Math.round(scenario.blendedRampWeeks)} weeks`
                    : '—'}
                </Stat>
                <Stat label="Setup investment">
                  {scenario.totalSetupCost > 0 ? (
                    <AnimatedCurrency value={scenario.totalSetupCost} currency="CAD" />
                  ) : (
                    '—'
                  )}
                </Stat>
              </div>

              <Button className="w-full">
                Build my recovery roadmap
                <ArrowRight data-icon="inline-end" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}

function Stat({
  label,
  children,
  className,
}: {
  label: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className="flex flex-col gap-1 bg-card p-4">
      <span className="font-mono text-[0.7rem] tracking-[0.14em] text-muted-foreground uppercase">
        {label}
      </span>
      <span className={cn('font-mono text-lg font-semibold tabular', className)}>{children}</span>
    </div>
  )
}
