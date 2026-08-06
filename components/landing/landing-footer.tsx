import Link from 'next/link'
import { Separator } from '@/components/ui/separator'

export function LandingFooter() {
  return (
    <footer className="border-t border-border bg-surface/40">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-12">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <span className="flex size-7 items-center justify-center rounded-sm bg-primary font-serif text-sm text-primary-foreground">
              V
            </span>
            <span className="font-serif text-base tracking-tight">Veridian Revenue Intelligence</span>
          </div>
          <nav className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
            <Link href="/portal/client" className="transition-colors hover:text-foreground">
              Client portal
            </Link>
            <Link href="/portal/admin" className="transition-colors hover:text-foreground">
              Advisor playground
            </Link>
            <a href="#calculator" className="transition-colors hover:text-foreground">
              Leak calculator
            </a>
          </nav>
        </div>
        <Separator />
        <p className="text-xs text-muted-foreground">
          Prototype interface. All figures are simulated benchmark estimates and are not a
          guarantee of recovered revenue.
        </p>
      </div>
    </footer>
  )
}
