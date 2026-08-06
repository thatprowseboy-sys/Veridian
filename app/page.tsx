import { SiteNav } from '@/components/site-nav'
import { LandingHero } from '@/components/landing/landing-hero'
import { RevenueIntelligence } from '@/components/landing/revenue-intelligence'
import { RevenueSimulator } from '@/components/landing/revenue-simulator'
import { OpportunityEngine } from '@/components/landing/opportunity-engine'
import { ValueCalculator } from '@/components/value-calculator'
import { LeakTaxonomy } from '@/components/landing/leak-taxonomy'
import { MethodSection } from '@/components/landing/method-section'
import { LandingFooter } from '@/components/landing/landing-footer'

export default function Page() {
  return (
    <div className="min-h-svh bg-background">
      <SiteNav />
      <main>
        <LandingHero />
        <RevenueIntelligence />
        <RevenueSimulator />
        <OpportunityEngine />
        <ValueCalculator />
        <LeakTaxonomy />
        <MethodSection />
      </main>
      <LandingFooter />
    </div>
  )
}
