'use client'

import * as React from 'react'
import { CalendarCheck2, Crosshair, MapPin, TrendingUp } from 'lucide-react'
import { AnimatedCurrency, useTweenedValue } from '@/components/animated-number'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Slider } from '@/components/ui/slider'

type Lever = {
  key: 'maps' | 'booking' | 'pixels'
  label: string
  icon: typeof MapPin
  /** Dollars recoverable per month at 100% completion. */
  ceiling: number
  note: string
}

export function RestorationSimulator({
  levers,
  values,
  onChange,
}: {
  levers: Lever[]
  values: Record<Lever['key'], number>
  onChange: (key: Lever['key'], value: number) => void
}) {
  const projected = levers.reduce(
    (sum, lever) => sum + (lever.ceiling * values[lever.key]) / 100,
    0
  )
  const annual = useTweenedValue(projected * 12)
  const averageCompletion = Math.round(
    levers.reduce((sum, lever) => sum + values[lever.key], 0) / levers.length
  )

  return (
    <Card>
      <CardHeader>
        <div className="flex size-9 items-center justify-center rounded-md border border-border bg-secondary">
          <TrendingUp className="size-4 text-primary" />
        </div>
        <CardTitle>Revenue Restoration Simulator</CardTitle>
        <CardDescription>
          Drag each lever to the level of fix you are willing to commit to. Projection updates live.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.62fr)]">
          <div className="flex flex-col gap-6">
            {levers.map((lever) => {
              const value = values[lever.key]
              const contribution = (lever.ceiling * value) / 100
              return (
                <div key={lever.key} className="flex flex-col gap-2.5">
                  <div className="flex items-start gap-3">
                    <lever.icon className="mt-0.5 size-4 shrink-0 text-primary" />
                    <div className="flex flex-1 flex-col gap-0.5">
                      <label
                        htmlFor={`lever-${lever.key}`}
                        className="text-sm font-medium leading-6"
                      >
                        {lever.label}
                      </label>
                      <span className="text-xs text-muted-foreground">{lever.note}</span>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="font-mono text-sm text-primary tabular">
                        <AnimatedCurrency value={contribution} />
                      </span>
                      <span className="font-mono text-xs text-muted-foreground tabular">
                        {value}%
                      </span>
                    </div>
                  </div>
                  <Slider
                    id={`lever-${lever.key}`}
                    value={value}
                    onValueChange={(v) => onChange(lever.key, v as number)}
                    min={0}
                    max={100}
                    step={5}
                  />
                </div>
              )
            })}
          </div>

          <div className="flex flex-col justify-between gap-5 rounded-md border border-border bg-surface p-5">
            <div className="flex flex-col gap-2">
              <span className="font-mono text-xs tracking-[0.16em] text-muted-foreground uppercase">
                Projected monthly revenue recovery
              </span>
              <output
                aria-live="polite"
                className="font-serif text-4xl font-normal tracking-tight text-primary"
              >
                <AnimatedCurrency value={projected} currency="CAD" />
              </output>
              <Badge variant="outline" className="w-fit font-mono text-xs">
                {averageCompletion}% of plan committed
              </Badge>
            </div>

            <Separator />

            <div className="flex flex-col gap-1">
              <span className="font-mono text-xs tracking-[0.16em] text-muted-foreground uppercase">
                Twelve-month recovery
              </span>
              <span className="font-mono text-2xl font-semibold tabular">
                {'$'}
                {Math.round(annual).toLocaleString('en-CA')}
              </span>
              <span className="text-xs text-muted-foreground leading-relaxed">
                Assumes each fix holds once implemented. Maps position requires ongoing review
                quarterly.
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export const DEFAULT_LEVERS: Lever[] = [
  {
    key: 'maps',
    label: 'Fix Google Maps Rank Gap',
    icon: MapPin,
    ceiling: 19400,
    note: 'Category correction, review velocity, service-area pages',
  },
  {
    key: 'booking',
    label: 'Streamline Booking Layout',
    icon: CalendarCheck2,
    ceiling: 11800,
    note: 'Collapse six steps to three, remove pre-registration wall',
  },
  {
    key: 'pixels',
    label: 'Install Meta Pixels',
    icon: Crosshair,
    ceiling: 7000,
    note: 'Conversion events, retargeting pool, spend reallocation',
  },
]

export type { Lever }
