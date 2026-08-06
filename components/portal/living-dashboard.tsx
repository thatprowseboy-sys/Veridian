'use client'

import * as React from 'react'
import { Area, AreaChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'
import { ArrowDownRight, ArrowUpRight, Activity } from 'lucide-react'
import { AnimatedCurrency, AnimatedInteger } from '@/components/animated-number'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { buildWeeklyHistory, summarizeTrend } from '@/lib/dashboard-history'
import { cn } from '@/lib/utils'

const scoreConfig = {
  positionScore: { label: 'Digital position', color: 'var(--chart-3)' },
} satisfies ChartConfig

const revenueConfig = {
  recoveredMonthly: { label: 'Recovered', color: 'var(--chart-2)' },
  residualLeak: { label: 'Still leaking', color: 'var(--chart-1)' },
} satisfies ChartConfig

export function LivingDashboard({
  totalLeak,
  currentScore = 72,
}: {
  totalLeak: number
  currentScore?: number
}) {
  const history = React.useMemo(
    () => buildWeeklyHistory(totalLeak, currentScore),
    [totalLeak, currentScore],
  )
  const trend = React.useMemo(() => summarizeTrend(history), [history])

  return (
    <Card>
      <CardHeader>
        <div className="flex size-9 items-center justify-center rounded-md border border-border bg-secondary">
          <Activity className="size-4 text-primary" />
        </div>
        <CardTitle>Living dashboard</CardTitle>
        <CardDescription>
          Your digital position is re-scored every week. This is the last 12 weeks of your recovery.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-6">
        {/* KPI row */}
        <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3">
          <Kpi
            label="Digital position score"
            value={<AnimatedInteger value={trend.latest.positionScore} />}
            delta={trend.scoreDelta}
            deltaLabel="pts vs. week 1"
            positiveIsGood
          />
          <Kpi
            label="Recovered / month"
            value={<AnimatedCurrency value={trend.latest.recoveredMonthly} currency="CAD" />}
            delta={trend.recoveredDelta}
            deltaLabel="vs. week 1"
            positiveIsGood
            currency
          />
          <Kpi
            label="Still leaking / month"
            value={<AnimatedCurrency value={trend.latest.residualLeak} currency="CAD" />}
            delta={trend.latest.residualLeak - trend.first.residualLeak}
            deltaLabel="vs. week 1"
            currency
          />
        </div>

        {/* Position score trend */}
        <div className="flex flex-col gap-2">
          <span className="font-mono text-xs tracking-[0.16em] text-muted-foreground uppercase">
            Digital position score
          </span>
          <ChartContainer config={scoreConfig} className="h-[180px] w-full">
            <LineChart data={history} margin={{ left: 4, right: 8, top: 8, bottom: 0 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={8} fontSize={11} />
              <YAxis
                domain={[30, 100]}
                tickLine={false}
                axisLine={false}
                width={28}
                fontSize={11}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line
                dataKey="positionScore"
                type="monotone"
                stroke="var(--color-positionScore)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ChartContainer>
        </div>

        {/* Recovered vs residual */}
        <div className="flex flex-col gap-2">
          <span className="font-mono text-xs tracking-[0.16em] text-muted-foreground uppercase">
            Recovered vs. residual leak
          </span>
          <ChartContainer config={revenueConfig} className="h-[180px] w-full">
            <AreaChart data={history} margin={{ left: 4, right: 8, top: 8, bottom: 0 }}>
              <defs>
                <linearGradient id="fillRecovered" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-recoveredMonthly)" stopOpacity={0.5} />
                  <stop offset="95%" stopColor="var(--color-recoveredMonthly)" stopOpacity={0.05} />
                </linearGradient>
                <linearGradient id="fillResidual" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-residualLeak)" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="var(--color-residualLeak)" stopOpacity={0.03} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={8} fontSize={11} />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={44}
                fontSize={11}
                tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Area
                dataKey="residualLeak"
                type="monotone"
                stroke="var(--color-residualLeak)"
                fill="url(#fillResidual)"
                strokeWidth={2}
              />
              <Area
                dataKey="recoveredMonthly"
                type="monotone"
                stroke="var(--color-recoveredMonthly)"
                fill="url(#fillRecovered)"
                strokeWidth={2}
              />
            </AreaChart>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  )
}

function Kpi({
  label,
  value,
  delta,
  deltaLabel,
  positiveIsGood = false,
  currency = false,
}: {
  label: string
  value: React.ReactNode
  delta: number
  deltaLabel: string
  positiveIsGood?: boolean
  currency?: boolean
}) {
  const up = delta >= 0
  // "Good" = up when positiveIsGood, down otherwise (e.g. residual leak).
  const good = positiveIsGood ? up : !up
  const Arrow = up ? ArrowUpRight : ArrowDownRight
  const magnitude = Math.abs(delta)

  return (
    <div className="flex flex-col gap-1.5 bg-card p-4">
      <span className="font-mono text-[0.7rem] tracking-[0.14em] text-muted-foreground uppercase">
        {label}
      </span>
      <span className="font-mono text-2xl font-semibold tabular">{value}</span>
      <span
        className={cn(
          'inline-flex items-center gap-1 font-mono text-xs tabular',
          good ? 'text-recover' : 'text-leak',
        )}
      >
        <Arrow className="size-3" />
        {up ? '+' : '−'}
        {currency ? `$${magnitude.toLocaleString('en-CA')}` : magnitude}
        <span className="text-muted-foreground"> {deltaLabel}</span>
      </span>
    </div>
  )
}
