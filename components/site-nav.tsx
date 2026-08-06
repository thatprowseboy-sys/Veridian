'use client'

import * as React from 'react'
import Link from 'next/link'
import { ChevronDown, LockKeyhole, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { LoginModal } from '@/components/login-modal'

const LINKS = [
  { href: '#calculator', label: 'Leak Calculator' },
  { href: '#leaks', label: 'The Four Leaks' },
  { href: '#method', label: 'Method' },
]

export function SiteNav() {
  const [loginOpen, setLoginOpen] = React.useState(false)
  const [mode, setMode] = React.useState<'client' | 'admin'>('client')

  function openLogin(next: 'client' | 'admin') {
    setMode(next)
    setLoginOpen(true)
  }

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border/80 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex size-7 items-center justify-center rounded-sm bg-primary font-serif text-sm text-primary-foreground">
              V
            </span>
            <span className="font-serif text-base tracking-tight">
              Veridian<span className="text-muted-foreground"> Revenue Intelligence</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 md:flex" aria-label="Main">
            {LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>
              <Menu data-icon="inline-start" className="md:hidden" />
              <span className="hidden md:inline">Access</span>
              <ChevronDown data-icon="inline-end" className="hidden md:inline" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuGroup className="md:hidden">
                <DropdownMenuLabel>Navigate</DropdownMenuLabel>
                {LINKS.map((link) => (
                  <DropdownMenuItem key={link.href} render={<a href={link.href} />}>
                    {link.label}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
              </DropdownMenuGroup>

              <DropdownMenuGroup>
                <DropdownMenuLabel>Portal</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => openLogin('client')}>
                  <LockKeyhole />
                  Portal Login
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => openLogin('admin')}>
                  Advisor sign in
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <LoginModal open={loginOpen} onOpenChange={setLoginOpen} defaultMode={mode} />
    </>
  )
}
