import { createClient } from '@/lib/supabase/client' // Adjust path if your Supabase client lives in @/lib/supabase

'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { KeyRound, ShieldCheck, Building2, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

type Mode = 'client' | 'admin'

const PRESETS: Record<Mode, { email: string; label: string; destination: string }> = {
  client: {
    email: 'director@northlineaesthetic.ca',
    label: 'Client Portal',
    destination: '/portal/client',
  },
  admin: {
    email: 'auditor@meridianleak.com',
    label: 'Advisory Playground',
    destination: '/portal/admin',
  },
}

export function LoginModal({
  open,
  onOpenChange,
  defaultMode = 'client',
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultMode?: Mode
}) {
  const router = useRouter()
  const [mode, setMode] = React.useState<Mode>(defaultMode)
  const [pending, setPending] = React.useState<Mode | null>(null)

  React.useEffect(() => {
    if (open) setMode(defaultMode)
  }, [open, defaultMode])

  async function handleSubmit(event: React.FormEvent, target: Mode) {
    event.preventDefault()
    setPending(target)

    const supabase = createClient()
    
    // Read inputs from form or state
    const { data, error } = await supabase.auth.signInWithPassword({
      email,      // ensure your form's email state/input variable name matches
      password,   // ensure your form's password state/input variable name matches
    })

    setPending(null)

    if (error) {
      alert(error.message) // Show wrong password or invalid account error
      return
    }

    // If successful, close modal and navigate to destination
    onOpenChange(false)
    const destination = target === 'admin' ? '/portal/admin' : '/portal/client'
    router.push(destination)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex size-9 items-center justify-center rounded-md border border-border bg-secondary">
            <KeyRound className="size-4 text-primary" />
          </div>
          <DialogTitle className="font-serif text-2xl font-normal">
            Secure portal access
          </DialogTitle>
          <DialogDescription>
            Credentials are pre-filled for this prototype. Choose an access tier and continue.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)}>
          <TabsList className="w-full">
            <TabsTrigger value="client">
              <Building2 data-icon="inline-start" />
              Client
            </TabsTrigger>
            <TabsTrigger value="admin">
              <ShieldCheck data-icon="inline-start" />
              Admin
            </TabsTrigger>
          </TabsList>

          {(Object.keys(PRESETS) as Mode[]).map((key) => (
            <TabsContent key={key} value={key}>
              <form onSubmit={(e) => handleSubmit(e, key)}>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor={`${key}-email`}>Work email</FieldLabel>
                    <Input
                      id={`${key}-email`}
                      type="email"
                      defaultValue={PRESETS[key].email}
                      autoComplete="email"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor={`${key}-password`}>Passphrase</FieldLabel>
                    <Input
                      id={`${key}-password`}
                      type="password"
                      defaultValue="prototype-access"
                      autoComplete="current-password"
                    />
                  </Field>
                  <Button type="submit" className="w-full" disabled={pending !== null}>
                    {pending === key ? (
                      <Loader2 data-icon="inline-start" className="animate-spin" />
                    ) : null}
                    {pending === key ? 'Verifying…' : `Enter ${PRESETS[key].label}`}
                  </Button>
                </FieldGroup>
              </form>
            </TabsContent>
          ))}
        </Tabs>

        <p className="text-xs text-muted-foreground">
          Simulated authentication. No credentials are transmitted or stored.
        </p>
      </DialogContent>
    </Dialog>
  )
}
