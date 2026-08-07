import Link from 'next/link'
import { LogOut } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

export function PortalShell({
  eyebrow,
  title,
  subtitle,
  activeView,
  children,
}: {
  eyebrow: string
  title: string
  subtitle: string
  activeView: 'client' | 'admin' | 'intelligence'
  children: React.ReactNode
}) {
  return (
    <div className="min-h-svh bg-background">
      <header className="sticky top-0 z-50 border-b border-border/80 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex size-7 items-center justify-center rounded-sm bg-primary font-serif text-sm text-primary-foreground">
              V
            </span>
            <span className="hidden font-serif text-base tracking-tight sm:inline">Veridian</span>
          </Link>

          <div className="flex items-center gap-1 rounded-md border border-border bg-secondary/50 p-1">
            <Button
              size="sm"
              variant={activeView === 'client' ? 'secondary' : 'ghost'}
              render={<Link href="/portal/client" />}
              nativeButton={false}
            >
              Client view
            </Button>
            <Button
              size="sm"
              variant={activeView === 'admin' ? 'secondary' : 'ghost'}
              render={<Link href="/portal/admin" />}
              nativeButton={false}
            >
              Advisor view
            </Button>
            <Button
              size="sm"
              variant={activeView === 'intelligence' ? 'secondary' : 'ghost'}
              render={<Link href="/portal/intelligence" />}
              nativeButton={false}
            >
              Intelligence
            </Button>
          </div>

          <Button
            size="sm"
            variant="ghost"
            render={<Link href="/" />}
            nativeButton={false}
            aria-label="Sign out"
          >
            <LogOut data-icon="inline-start" />
            <span className="hidden sm:inline">Sign out</span>
          </Button>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-10">
        <div className="flex flex-col gap-3">
          <Badge variant="outline" className="w-fit font-mono text-[0.7rem] tracking-[0.16em] uppercase">
            {eyebrow}
          </Badge>
          <h1 className="font-serif text-4xl font-normal tracking-tight text-balance sm:text-5xl">
            {title}
          </h1>
          <p className="max-w-2xl text-muted-foreground leading-relaxed text-pretty">{subtitle}</p>
        </div>

        <div className="mt-9 flex flex-col gap-5">{children}</div>
      </div>
    </div>
  )
}
