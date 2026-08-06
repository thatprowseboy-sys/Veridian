'use client'

import * as React from 'react'
import { Bell } from 'lucide-react'
import { AnimatedCurrency } from '@/components/animated-number'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { REVENUE_ALERTS, type AlertSeverity } from '@/lib/portal-intel'
import { cn } from '@/lib/utils'

const SEVERITY: Record<AlertSeverity, { ring: string; text: string; label: string }> = {
  critical: { ring: 'border-leak/40 bg-leak/10', text: 'text-leak', label: 'Critical' },
  warning: { ring: 'border-primary/30 bg-secondary', text: 'text-primary', label: 'Watch' },
  positive: { ring: 'border-recover/40 bg-recover/10', text: 'text-recover', label: 'Gain' },
}

export function AlertCenter() {
  const atRisk = REVENUE_ALERTS.filter((a) => a.impact < 0).reduce((s, a) => s + a.impact, 0)
  const gained = REVENUE_ALERTS.filter((a) => a.impact > 0).reduce((s, a) => s + a.impact, 0)
  const net = atRisk + gained
  const criticalCount = REVENUE_ALERTS.filter((a) => a.severity === 'critical').length

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-2">
            <div className="flex size-9 items-center justify-center rounded-md border border-border bg-secondary">
              <Bell className="size-4 text-primary" />
            </div>
            <CardTitle>AI alert center</CardTitle>
            <CardDescription>
              Changes in your market since last week, each priced by revenue impact.
            </CardDescription>
          </div>
          {criticalCount > 0 ? (
            <Badge variant="outline" className="shrink-0 gap-1.5 border-leak/40 font-mono text-xs text-leak">
              <span className="size-1.5 animate-pulse rounded-full bg-leak" />
              {criticalCount} critical
            </Badge>
          ) : null}
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {/* Net impact strip */}
        <div className="grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-border bg-border">
          <NetStat label="At risk" className="text-leak">
            <AnimatedCurrency value={atRisk} currency="CAD" />
          </NetStat>
          <NetStat label="Gained" className="text-recover">
            {'+'}
            <AnimatedCurrency value={gained} currency="CAD" />
          </NetStat>
          <NetStat label="Net / month" className={net < 0 ? 'text-leak' : 'text-recover'}>
            <AnimatedCurrency value={net} currency="CAD" />
          </NetStat>
        </div>

        <ul className="flex flex-col gap-2">
          {REVENUE_ALERTS.map((alert) => {
            const s = SEVERITY[alert.severity]
            return (
              <li
                key={alert.id}
                className="flex items-start gap-3 rounded-md border border-border bg-card p-3"
              >
                <span
                  className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-md border',
                    s.ring,
                  )}
                >
                  <alert.icon className={cn('size-4', s.text)} />
                </span>
                <div className="flex flex-1 flex-col gap-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium leading-snug text-pretty">
                      {alert.title}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground text-pretty">{alert.detail}</p>
                  <span className="mt-0.5 font-mono text-[0.7rem] tracking-wide text-muted-foreground uppercase">
                    {alert.when}
                  </span>
                </div>
                <span
                  className={cn(
                    'shrink-0 font-mono text-sm font-semibold tabular',
                    alert.impact < 0 ? 'text-leak' : 'text-recover',
                  )}
                >
                  {alert.impact > 0 ? '+' : ''}
                  <AnimatedCurrency value={alert.impact} />
                  <span className="block text-right text-[0.65rem] font-normal tracking-wide text-muted-foreground uppercase">
                    /mo
                  </span>
                </span>
              </li>
            )
          })}
        </ul>
      </CardContent>
    </Card>
  )
}

function NetStat({
  label,
  children,
  className,
}: {
  label: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className="flex flex-col gap-1 bg-card p-3">
      <span className="font-mono text-[0.65rem] tracking-[0.14em] text-muted-foreground uppercase">
        {label}
      </span>
      <span className={cn('font-mono text-base font-semibold tabular', className)}>{children}</span>
    </div>
  )
}
