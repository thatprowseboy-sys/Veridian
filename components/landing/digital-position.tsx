'use client'

import { useTweenedValue } from '@/components/animated-number'
import { POSITION, POSITION_GAP } from '@/lib/revenue-intelligence'

export function DigitalPosition({ active }: { active: boolean }) {
  const you = useTweenedValue(active ? POSITION.you : 0, 1100)
  const fill = `${(active ? POSITION.you : 0)}%`

  const markers = [
    { label: 'You', value: POSITION.you, tone: 'text-foreground', bar: 'bg-primary' },
    { label: 'Industry avg', value: POSITION.industryAverage, tone: 'text-muted-foreground', bar: 'bg-muted-foreground/50' },
    { label: 'Top competitor', value: POSITION.topCompetitor, tone: 'text-recover', bar: 'bg-recover' },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-[0.7rem] tracking-[0.16em] text-muted-foreground uppercase">
            Overall digital position
          </span>
          <span className="font-serif text-5xl font-normal tracking-tight tabular">
            {Math.round(you)}
            <span className="text-2xl text-muted-foreground">/100</span>
          </span>
        </div>
        <div className="flex flex-col items-end gap-0.5 text-right">
          <span className="font-mono text-[0.68rem] tracking-[0.12em] text-muted-foreground uppercase">
            Gap to leader
          </span>
          <span className="text-2xl font-semibold text-leak tabular">{POSITION_GAP}</span>
        </div>
      </div>

      {/* benchmark scale */}
      <div className="relative h-2 rounded-full bg-border">
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-1000 ease-out"
          style={{ width: fill }}
        />
        {markers.map((m) => (
          <div
            key={m.label}
            className="absolute top-1/2 -translate-y-1/2"
            style={{ left: `calc(${m.value}% - 1px)` }}
          >
            <span className={`block h-4 w-0.5 -translate-y-1/2 ${m.bar}`} />
          </div>
        ))}
      </div>

      <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-border bg-border">
        {markers.map((m) => (
          <div key={m.label} className="flex flex-col gap-1 bg-card p-3">
            <dt className="font-mono text-[0.62rem] tracking-[0.1em] text-muted-foreground uppercase">
              {m.label}
            </dt>
            <dd className={`text-xl font-semibold tabular ${m.tone}`}>{m.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
