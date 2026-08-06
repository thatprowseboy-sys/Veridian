'use client'

import * as React from 'react'
import { AlertOctagon, CalendarX2, MapPinOff, MousePointerClick } from 'lucide-react'
import { computeLeak, useAdvisory } from '@/components/advisory-provider'
import { AnimatedInteger } from '@/components/animated-number'
import { PortalShell } from '@/components/portal-shell'
import { AdvisorBreakdown } from '@/components/portal/advisor-breakdown'
import { LeakHeroCard } from '@/components/portal/leak-hero-card'
import { LivingDashboard } from '@/components/portal/living-dashboard'
import { AlertCenter } from '@/components/portal/alert-center'
import { RecoveryRoadmap } from '@/components/portal/recovery-roadmap'
import { BeforeAfter } from '@/components/portal/before-after'
import {
  DEFAULT_LEVERS,
  RestorationSimulator,
  type Lever,
} from '@/components/portal/restoration-simulator'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const SIGNAL_CARDS = [
  {
    key: 'organicInterceptClicks' as const,
    label: 'Organic intercept clicks',
    icon: MapPinOff,
    note: 'Searches resolved on a competitor first',
  },
  {
    key: 'brandPoachingAlerts' as const,
    label: 'Brand poaching alerts',
    icon: AlertOctagon,
    note: 'Competitor ads served on your clinic name',
  },
  {
    key: 'bookingFrictionSteps' as const,
    label: 'Booking friction steps',
    icon: CalendarX2,
    note: 'Steps from intent to confirmed appointment',
  },
]

export function ClientPortalView() {
  const { published } = useAdvisory()
  const leak = computeLeak(published.inputs)

  const [recoveredPercent, setRecoveredPercent] = React.useState(28)
  const [leverValues, setLeverValues] = React.useState<Record<Lever['key'], number>>({
    maps: 40,
    booking: 25,
    pixels: 15,
  })

  const handleLeverChange = React.useCallback((key: Lever['key'], value: number) => {
    setLeverValues((prev) => ({ ...prev, [key]: value }))
  }, [])

  return (
    <PortalShell
      activeView="client"
      eyebrow="Secure client portal"
      title={published.clientName}
      subtitle="Your private diagnostic. Figures refresh whenever your advisor pushes a new revision, and every simulator below is yours to explore."
    >
      <LeakHeroCard
        totalLeak={leak.total}
        recoveredPercent={recoveredPercent}
        onRecoveredPercentChange={setRecoveredPercent}
        breakdown={[
          { label: 'Google Maps rank gap', value: leak.mapsLeak },
          { label: 'Brand-name poaching', value: leak.brandLeak },
          { label: 'Booking friction drop-off', value: leak.bookingLeak },
        ]}
      />

      <AlertCenter />

      <LivingDashboard totalLeak={leak.total} />

      <div className="grid gap-5 sm:grid-cols-3">
        {SIGNAL_CARDS.map((card) => (
          <Card key={card.key}>
            <CardHeader>
              <div className="flex size-9 items-center justify-center rounded-md border border-border bg-secondary">
                <card.icon className="size-4 text-leak" />
              </div>
              <CardDescription className="font-mono text-xs tracking-[0.14em] uppercase">
                {card.label}
              </CardDescription>
              <CardTitle className="text-3xl font-semibold tracking-tight">
                <AnimatedInteger value={published.inputs[card.key]} />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">{card.note}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <RestorationSimulator
        levers={DEFAULT_LEVERS}
        values={leverValues}
        onChange={handleLeverChange}
      />

      <BeforeAfter totalLeak={leak.total} />

      <RecoveryRoadmap />

      <AdvisorBreakdown
        summary={published.executiveSummary}
        publishedAt={published.publishedAt}
        revision={published.revision}
      />

      <Card>
        <CardHeader>
          <div className="flex size-9 items-center justify-center rounded-md border border-border bg-secondary">
            <MousePointerClick className="size-4 text-primary" />
          </div>
          <CardTitle>Average treatment value on file</CardTitle>
          <CardDescription>
            Every dollar figure in this portal is derived from this number, not an industry average.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <span className="font-mono text-3xl font-semibold tabular">
            {'$'}
            {published.inputs.averageTreatmentValue.toLocaleString('en-CA')}
            <span className="ml-2 text-sm tracking-[0.2em] text-muted-foreground">CAD</span>
          </span>
        </CardContent>
      </Card>
    </PortalShell>
  )
}
