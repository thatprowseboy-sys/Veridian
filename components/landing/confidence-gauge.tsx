'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { useTweenedValue } from '@/components/animated-number'

/**
 * Radial gauge rendered with an SVG stroke arc (data viz, animated on demand).
 * `active` gates the fill so it animates when scrolled into view.
 */
export function ConfidenceGauge({
  value,
  active,
  size = 168,
  className,
}: {
  value: number
  active: boolean
  size?: number
  className?: string
}) {
  const display = useTweenedValue(active ? value : 0, 1200)
  const stroke = 10
  const r = (size - stroke) / 2
  const circumference = 2 * Math.PI * r
  const offset = circumference * (1 - display / 100)

  return (
    <div
      className={cn('relative', className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Diagnostic confidence ${Math.round(value)} percent`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--border)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--primary)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-serif text-4xl font-normal tracking-tight tabular">
          {Math.round(display)}
          <span className="text-xl text-muted-foreground">%</span>
        </span>
      </div>
    </div>
  )
}
