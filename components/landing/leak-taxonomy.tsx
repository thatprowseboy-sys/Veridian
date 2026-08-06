import { AlertOctagon, CalendarX2, MapPinOff, MousePointerClick } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const LEAKS = [
  {
    icon: MapPinOff,
    title: 'Maps rank gap',
    severity: 'Highest volume',
    body: 'Three quarters of local intent resolves inside the map pack. Sitting fourth means the decision is made before your name is ever read.',
  },
  {
    icon: AlertOctagon,
    title: 'Brand-name poaching',
    severity: 'Highest intent',
    body: 'Competitors bidding on your clinic name intercept people who already chose you. This is the cheapest leak to close and the most expensive to ignore.',
  },
  {
    icon: CalendarX2,
    title: 'Booking friction',
    severity: 'Highest waste',
    body: 'Each step past the third loses about a fifth of remaining bookers. Most clinic flows carry two to four steps of pure ceremony.',
  },
  {
    icon: MousePointerClick,
    title: 'Untracked intent',
    severity: 'Compounding',
    body: 'Without conversion pixels you cannot tell which channel produced the patient, so budget keeps flowing to whatever was loudest last quarter.',
  },
]

export function LeakTaxonomy() {
  return (
    <section id="leaks" className="scroll-mt-20 border-y border-border bg-surface/40">
      <div className="mx-auto max-w-6xl px-5 py-20">
        <div className="flex flex-col gap-3">
          <Badge variant="outline" className="w-fit font-mono text-[0.7rem] tracking-[0.16em] uppercase">
            Taxonomy
          </Badge>
          <h2 className="max-w-2xl font-serif text-4xl font-normal tracking-tight text-balance sm:text-5xl">
            Four leaks account for nearly every dollar we recover.
          </h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {LEAKS.map((leak) => (
            <Card key={leak.title}>
              <CardHeader>
                <div className="flex size-9 items-center justify-center rounded-md border border-border bg-secondary">
                  <leak.icon className="size-4 text-leak" />
                </div>
                <CardTitle>{leak.title}</CardTitle>
                <CardDescription className="font-mono text-xs tracking-[0.14em] uppercase">
                  {leak.severity}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground leading-relaxed">{leak.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
