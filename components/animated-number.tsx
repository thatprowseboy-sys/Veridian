'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

function easeOutQuint(t: number) {
  return 1 - Math.pow(1 - t, 5)
}

/**
 * Tweens between the previous and next value so slider math never snaps.
 */
export function useTweenedValue(target: number, duration = 520) {
  const [display, setDisplay] = React.useState(target)
  const fromRef = React.useRef(target)
  const rafRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    const from = fromRef.current
    if (from === target) return

    const start = performance.now()

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = easeOutQuint(progress)
      const next = from + (target - from) * eased
      setDisplay(next)
      fromRef.current = next

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        fromRef.current = target
        setDisplay(target)
      }
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [target, duration])

  return display
}

export function AnimatedCurrency({
  value,
  className,
  currency = '',
  duration,
}: {
  value: number
  className?: string
  currency?: string
  duration?: number
}) {
  const display = useTweenedValue(value, duration)

  if (currency) {
    return (
      <span className="inline-flex items-baseline gap-2">
        <span className={cn('tabular', className)}>
          {'$'}
          {Math.round(display).toLocaleString('en-CA')}
        </span>
        <span className="font-mono text-xs font-normal tracking-[0.2em] text-muted-foreground">
          {currency}
        </span>
      </span>
    )
  }

  return (
    <span className={cn('tabular', className)}>
      {'$'}
      {Math.round(display).toLocaleString('en-CA')}
    </span>
  )
}

export function AnimatedInteger({
  value,
  className,
  suffix,
  duration,
}: {
  value: number
  className?: string
  suffix?: string
  duration?: number
}) {
  const display = useTweenedValue(value, duration)

  return (
    <span className={cn('tabular', className)}>
      {Math.round(display).toLocaleString('en-CA')}
      {suffix}
    </span>
  )
}
