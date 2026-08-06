'use client'

import * as React from 'react'
import { toast } from 'sonner'
import {
  AlertOctagon,
  CalendarX2,
  CircleDollarSign,
  MapPinOff,
  RotateCcw,
  Send,
  Sparkles,
  TrendingDown,
} from 'lucide-react'
import { computeLeak, DEFAULT_SUMMARY, useAdvisory, type AuditInputs } from '@/components/advisory-provider'
import { AnimatedCurrency } from '@/components/animated-number'
import { AdvisorAssistant } from '@/components/portal/advisor-assistant'
import { AdvisorIntelligence } from '@/components/portal/advisor-intelligence'
import { PortalShell } from '@/components/portal-shell'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'

const FIELDS: {
  key: keyof AuditInputs
  label: string
  description: string
  icon: typeof MapPinOff
  min: number
  max: number
  step: number
}[] = [
  {
    key: 'organicInterceptClicks',
    label: 'Organic Intercept Clicks',
    description: 'Monthly clicks captured by a competitor before reaching the client.',
    icon: MapPinOff,
    min: 0,
    max: 100000,
    step: 10,
  },
  {
    key: 'brandPoachingAlerts',
    label: 'Brand Poaching Alerts',
    description: 'Logged instances of paid ads on the client’s own brand terms.',
    icon: AlertOctagon,
    min: 0,
    max: 500,
    step: 1,
  },
  {
    key: 'bookingFrictionSteps',
    label: 'Booking Friction Steps',
    description: 'Steps from first intent to confirmed appointment. Three is the target.',
    icon: CalendarX2,
    min: 1,
    max: 12,
    step: 1,
  },
  {
    key: 'averageTreatmentValue',
    label: 'Average Treatment Value (CAD)',
    description: 'Drives every downstream dollar figure in the client portal.',
    icon: CircleDollarSign,
    min: 0,
    max: 50000,
    step: 10,
  },
]

export function AdminPlaygroundView() {
  const { draft, published, setDraftInput, setDraftSummary, resetSummary, publish, hasUnpublishedChanges } =
    useAdvisory()

  const draftLeak = computeLeak(draft.inputs)
  const publishedLeak = computeLeak(published.inputs)
  const delta = draftLeak.total - publishedLeak.total

  function handlePublish() {
    publish()
    toast.success('Pushed to client portal', {
      description: `${draft.clientName} now sees $${draftLeak.total.toLocaleString('en-CA')} CAD and revision ${draft.revision + 1}.`,
    })
  }

  return (
    <PortalShell
      activeView="admin"
      eyebrow="Advisory admin playground"
      title="Auditor workspace"
      subtitle="Adjust the measured inputs, write the executive brief, then push the revision. Nothing reaches the client until you publish."
    >
      {hasUnpublishedChanges ? (
        <Alert>
          <Sparkles />
          <AlertTitle>Unpublished changes</AlertTitle>
          <AlertDescription>
            The client is still seeing revision {published.revision}. Push to sync.
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.68fr)]">
        <Card>
          <CardHeader>
            <div className="flex size-9 items-center justify-center rounded-md border border-border bg-secondary">
              <CircleDollarSign className="size-4 text-primary" />
            </div>
            <CardTitle>Measured inputs</CardTitle>
            <CardDescription>
              Values pulled from the intercept scan. Override manually where you have better data.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              {FIELDS.map((field) => (
                <Field key={field.key}>
                  <FieldLabel htmlFor={field.key}>
                    <field.icon className="size-4 text-muted-foreground" />
                    {field.label}
                  </FieldLabel>
                  <Input
                    id={field.key}
                    type="number"
                    inputMode="numeric"
                    min={field.min}
                    max={field.max}
                    step={field.step}
                    value={draft.inputs[field.key]}
                    onChange={(e) =>
                      setDraftInput(field.key, Number.parseFloat(e.target.value) || 0)
                    }
                  />
                  <FieldDescription>{field.description}</FieldDescription>
                </Field>
              ))}
            </FieldGroup>
          </CardContent>
        </Card>

        <Card className="lg:sticky lg:top-24 lg:self-start">
          <CardHeader>
            <div className="flex size-9 items-center justify-center rounded-md border border-border bg-secondary">
              <TrendingDown className="size-4 text-leak" />
            </div>
            <CardDescription className="font-mono text-xs tracking-[0.18em] uppercase">
              Draft total monthly leak
            </CardDescription>
            <CardTitle className="font-serif text-4xl font-normal tracking-tight text-leak">
              <AnimatedCurrency value={draftLeak.total} currency="CAD" />
            </CardTitle>
            {delta !== 0 ? (
              <Badge
                variant="outline"
                className="w-fit font-mono text-xs"
                data-direction={delta > 0 ? 'up' : 'down'}
              >
                {delta > 0 ? '+' : '−'}${Math.abs(delta).toLocaleString('en-CA')} vs published
              </Badge>
            ) : (
              <Badge variant="outline" className="w-fit font-mono text-xs">
                In sync with client portal
              </Badge>
            )}
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              {[
                { label: 'Maps rank gap', value: draftLeak.mapsLeak },
                { label: 'Brand poaching', value: draftLeak.brandLeak },
                { label: 'Booking friction', value: draftLeak.bookingLeak },
              ].map((line) => (
                <div key={line.label} className="flex items-center justify-between gap-4">
                  <span className="text-sm text-muted-foreground">{line.label}</span>
                  <span className="font-mono text-sm tabular">
                    <AnimatedCurrency value={line.value} />
                  </span>
                </div>
              ))}
            </div>

            <Separator className="my-5" />

            <Button className="w-full" size="lg" onClick={handlePublish}>
              <Send data-icon="inline-start" />
              PUSH TO CLIENT PORTAL
            </Button>
            <p className="mt-3 text-xs text-muted-foreground leading-relaxed">
              Publishing increments the revision number and timestamps the brief in the client view.
            </p>
          </CardContent>
        </Card>
      </div>

      <AdvisorAssistant />

      <AdvisorIntelligence />

      <Card>
        <CardHeader>
          <div className="flex size-9 items-center justify-center rounded-md border border-border bg-secondary">
            <Sparkles className="size-4 text-primary" />
          </div>
          <CardTitle>AI Report Copilot</CardTitle>
          <CardDescription>
            Pre-populated plain-English draft. Edit freely — what you type here is exactly what the
            client reads.
          </CardDescription>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="font-mono text-xs">
              {draft.executiveSummary.trim().split(/\s+/).filter(Boolean).length} words
            </Badge>
            {draft.executiveSummary !== DEFAULT_SUMMARY ? (
              <Badge variant="outline" className="font-mono text-xs">
                Manually edited
              </Badge>
            ) : null}
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3">
            <Textarea
              aria-label="Executive summary draft"
              value={draft.executiveSummary}
              onChange={(e) => setDraftSummary(e.target.value)}
              className="min-h-72 font-mono text-sm leading-relaxed"
            />
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  resetSummary()
                  toast.info('Copilot draft restored')
                }}
              >
                <RotateCcw data-icon="inline-start" />
                Regenerate baseline draft
              </Button>
              <span className="text-xs text-muted-foreground">
                Avoid jargon. If a sentence needs a dashboard to understand, rewrite it.
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </PortalShell>
  )
}
