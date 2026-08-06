'use client'

import * as React from 'react'
import { ArrowDownRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { LoginModal } from '@/components/login-modal'
import { LiveScan } from '@/components/landing/live-scan'

export function LandingHero() {
  const [loginOpen, setLoginOpen] = React.useState(false)

  return (
    <section className="relative overflow-hidden border-b border-border">
      <div aria-hidden className="pointer-events-none absolute inset-0 grid-etch opacity-40" />

      <div className="relative mx-auto max-w-6xl px-5 py-20 sm:py-28">
        <Badge variant="outline" className="gap-2 font-mono text-[0.7rem] tracking-[0.16em] uppercase">
          <span className="relative flex size-1.5">
            <span className="absolute inset-0 rounded-full bg-leak animate-leak-flash" />
          </span>
          Digital revenue leak advisory
        </Badge>

        <h1 className="mt-8 max-w-4xl font-serif text-5xl font-normal leading-[1.05] tracking-tight text-balance sm:text-[4.25rem]">
          The revenue you lose to competitors,{' '}
          <span className="italic text-leak">measured in dollars per month.</span>
        </h1>

        <p className="mt-7 max-w-xl text-lg text-muted-foreground leading-relaxed text-pretty">
          We do not build websites and we do not sell ads. We find the exact points where
          high-intent patients leave your funnel and land on someone else&apos;s, then price each
          one in dollars per month.
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Button size="lg" onClick={() => setLoginOpen(true)}>
            Scan my presence
            <ArrowDownRight data-icon="inline-end" />
          </Button>
          <Button size="lg" variant="ghost" render={<a href="#calculator" />} nativeButton={false}>
            Estimate the leak first
          </Button>
        </div>

        <div className="mt-14 max-w-2xl">
          <LiveScan />
        </div>
      </div>

      <LoginModal open={loginOpen} onOpenChange={setLoginOpen} />
    </section>
  )
}
