'use client'

import * as React from 'react'
import {
  AlertOctagon,
  ArrowRight,
  CalendarX2,
  MapPinOff,
  MousePointerClick,
  TriangleAlert,
} from 'lucide-react'
import { AnimatedCurrency, useTweenedValue } from '@/components/animated-number'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/utils'

type Industry = {
  value: string
  label: string
  /** Share of arriving traffic that would have booked in a frictionless world. */
  baselineConversion: number
  /** How aggressively competitors intercept in this vertical. */
  interceptFactor: number
  defaultTicket: number
}

const INDUSTRIES: Industry[] = [
  { value: 'dental', label: 'Dental & Implants', baselineConversion: 0.031, interceptFactor: 0.44, defaultTicket: 2400 },
  { value: 'aesthetics', label: 'Medical Aesthetics', baselineConversion: 0.027, interceptFactor: 0.52, defaultTicket: 1450 },
  { value: 'ortho', label: 'Orthodontics', baselineConversion: 0.024, interceptFactor: 0.41, defaultTicket: 5200 },
  { value: 'derm', label: 'Dermatology', baselineConversion: 0.029, interceptFactor: 0.38, defaultTicket: 890 },
  { value: 'vision', label: 'Vision & LASIK', baselineConversion: 0.022, interceptFactor: 0.47, defaultTicket: 3800 },
  { value: 'legal', label: 'Local Professional Services', baselineConversion: 0.019, interceptFactor: 0.49, defaultTicket: 1900 },
]

const INDUSTRY_ITEMS = INDUSTRIES.map((item) => ({ value: item.value, label: item.label }))

function useLeakModel(industry: Industry, traffic: number, ticket: number) {
  return React.useMemo(() => {
    const capturable = traffic * industry.baselineConversion
    const intercepted = capturable * industry.interceptFactor

    const mapsGap = intercepted * 0.46 * ticket
    const brandPoaching = intercepted * 0.19 * ticket
    const bookingFriction = capturable * 0.22 * ticket * 0.55
    const attribution = capturable * 0.08 * ticket * 0.4

    const total = mapsGap + brandPoaching + bookingFriction + attribution

    return {
      lines: [
        { key: 'maps', label: 'Google Maps rank gap', value: mapsGap, icon: MapPinOff },
        { key: 'brand', label: 'Brand-name poaching', value: brandPoaching, icon: AlertOctagon },
        { key: 'booking', label: 'Booking friction drop-off', value: bookingFriction, icon: CalendarX2 },
        { key: 'pixel', label: 'Untracked intent (no pixel)', value: attribution, icon: MousePointerClick },
      ],
      total,
      lostAppointments: intercepted + capturable * 0.22,
    }
  }, [industry, traffic, ticket])
}

export function ValueCalculator() {
  const [industryValue, setIndustryValue] = React.useState<string>('aesthetics')
  const [traffic, setTraffic] = React.useState(4200)
  const [ticketInput, setTicketInput] = React.useState('1450')

  const industry = INDUSTRIES.find((i) => i.value === industryValue) ?? INDUSTRIES[1]
  const ticket = Number.parseFloat(ticketInput) || 0

  // Swap in a sensible default ticket when the vertical changes.
  function handleIndustryChange(next: string) {
    setIndustryValue(next)
    const match = INDUSTRIES.find((i) => i.value === next)
    if (match) setTicketInput(String(match.defaultTicket))
  }

  const model = useLeakModel(industry, traffic, ticket)
  const severity = model.total > 40000 ? 'critical' : model.total > 15000 ? 'elevated' : 'monitored'

  // Drive the flash pulse whenever the number materially moves.
  const [flashing, setFlashing] = React.useState(false)
  const previousTotal = React.useRef(model.total)
  React.useEffect(() => {
    if (Math.abs(model.total - previousTotal.current) < 1) return
    previousTotal.current = model.total
    setFlashing(true)
    const timer = window.setTimeout(() => setFlashing(false), 700)
    return () => window.clearTimeout(timer)
  }, [model.total])

  const annual = useTweenedValue(model.total * 12)
  const appointments = useTweenedValue(model.lostAppointments)

  return (
    <section id="calculator" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20">
      <div className="flex flex-col gap-3">
        <Badge variant="outline" className="w-fit font-mono text-[0.7rem] tracking-[0.16em] uppercase">
          Live estimate
        </Badge>
        <h2 className="max-w-2xl font-serif text-4xl font-normal tracking-tight text-balance sm:text-5xl">
          Model your leak before you talk to anyone.
        </h2>
        <p className="max-w-xl text-muted-foreground leading-relaxed">
          Three inputs. The math below is the same model our auditors start from — it just uses
          benchmark assumptions instead of your live search data.
        </p>
      </div>

      <div className="mt-10 grid gap-5 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Practice profile</CardTitle>
            <CardDescription>Benchmarks adjust per vertical.</CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="industry">Industry</FieldLabel>
                <Select
                  items={INDUSTRY_ITEMS}
                  value={industryValue}
                  onValueChange={(v) => handleIndustryChange(v as string)}
                >
                  <SelectTrigger id="industry" className="w-full">
                    <SelectValue placeholder="Choose a vertical" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {INDUSTRIES.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel htmlFor="traffic">
                  Estimated monthly web traffic
                  <span className="ml-auto font-mono text-sm text-foreground tabular">
                    {traffic.toLocaleString('en-CA')}
                  </span>
                </FieldLabel>
                <Slider
                  id="traffic"
                  value={traffic}
                  onValueChange={(v) => setTraffic(v as number)}
                  min={200}
                  max={40000}
                  step={100}
                />
                <FieldDescription>Sessions across search, social and direct.</FieldDescription>
              </Field>

              <Field>
                <FieldLabel htmlFor="ticket">Average treatment value (CAD)</FieldLabel>
                <Input
                  id="ticket"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  value={ticketInput}
                  onChange={(e) => setTicketInput(e.target.value)}
                />
                <FieldDescription>
                  Use lifetime value if patients typically return for a series.
                </FieldDescription>
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>

        <Card
          className={cn(
            'relative overflow-hidden transition-colors duration-500',
            flashing && 'border-leak/60'
          )}
        >
          <div
            aria-hidden
            className={cn(
              'pointer-events-none absolute inset-0 bg-leak/8 opacity-0 transition-opacity duration-300',
              flashing && 'opacity-100'
            )}
          />
          <CardHeader className="relative">
            <CardDescription className="font-mono text-xs tracking-[0.18em] uppercase">
              Estimated monthly revenue loss
            </CardDescription>
            <CardTitle className="font-serif text-5xl font-normal tracking-tight text-leak sm:text-[3.5rem]">
              <AnimatedCurrency value={model.total} currency="CAD" />
            </CardTitle>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className={cn(
                  'gap-1.5 font-mono text-xs',
                  severity === 'critical' && 'border-leak/50 text-leak',
                  severity === 'elevated' && 'border-leak/30 text-leak/85'
                )}
              >
                <TriangleAlert
                  className={cn('size-3', severity === 'critical' && flashing && 'animate-leak-flash')}
                />
                {severity === 'critical'
                  ? 'CRITICAL LEAK'
                  : severity === 'elevated'
                    ? 'ELEVATED LEAK'
                    : 'MONITORED'}
              </Badge>
              <span className="font-mono text-xs text-muted-foreground tabular">
                {'≈ '}
                {Math.round(appointments)} appointments/mo
              </span>
            </div>
          </CardHeader>

          <CardContent className="relative">
            <div className="flex flex-col gap-3">
              {model.lines.map((line) => {
                const share = model.total > 0 ? (line.value / model.total) * 100 : 0
                return (
                  <div key={line.key} className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-3">
                      <line.icon className="size-4 shrink-0 text-muted-foreground" />
                      <span className="text-sm">{line.label}</span>
                      <span className="ml-auto font-mono text-sm text-foreground tabular">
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

            <Separator className="my-5" />

            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-xs tracking-[0.18em] text-muted-foreground uppercase">
                  Twelve-month exposure
                </span>
                <span className="font-mono text-2xl font-semibold text-leak tabular">
                  {'$'}
                  {Math.round(annual).toLocaleString('en-CA')}
                </span>
              </div>
              <Button variant="outline">
                Request a verified audit
                <ArrowRight data-icon="inline-end" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}
