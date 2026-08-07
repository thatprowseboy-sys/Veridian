'use client'
import { createClient } from '@/lib/supabase/client' // Adjust path if your Supabase client lives in @/lib/supabase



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
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)
  const [showPassword, setShowPassword] = React.useState(false)

  React.useEffect(() => {
    if (open) {
      setMode(defaultMode)
      setErrorMessage(null)

      // focus the email input for the current mode for better UX
      setTimeout(() => {
        const el = document.getElementById(`${defaultMode}-email`) as HTMLInputElement | null
        el?.focus()
      }, 0)
    }
  }, [open, defaultMode])

  React.useEffect(() => {
    // When the active tab changes, focus its email input
    const el = document.getElementById(`${mode}-email`) as HTMLInputElement | null
    el?.focus()
    setShowPassword(false)
  }, [mode])

  async function handleSubmit(event: React.FormEvent, target: Mode) {
    event.preventDefault()
    setPending(target)
    setErrorMessage(null)

    const form = new FormData(event.currentTarget as HTMLFormElement)
    const email = String(form.get(`${target}-email`) ?? '')
    const password = String(form.get(`${target}-password`) ?? '')

    try {
      const supabase = createClient() // expects your client factory to return a configured client
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })

      setPending(null)

      if (error) {
        setErrorMessage(error.message)
        return
      }

      // If successful, close modal and navigate to destination
      onOpenChange(false)
      const destination = target === 'admin' ? '/portal/admin' : '/portal/client'
      router.push(destination)
    } catch (err: any) {
      setPending(null)
      setErrorMessage(err?.message ?? 'Unexpected error')
    }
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
                      name={`${key}-email`}
                      type="email"
                      defaultValue={PRESETS[key].email}
                      autoComplete="email"
                      disabled={pending !== null}
                    />
                  </Field>
                  <Field className="flex items-center gap-2">
                    <div className="flex-1">
                      <FieldLabel htmlFor={`${key}-password`}>Passphrase</FieldLabel>
                      <Input
                        id={`${key}-password`}
                        name={`${key}-password`}
                        type={showPassword ? 'text' : 'password'}
                        defaultValue="prototype-access"
                        autoComplete="current-password"
                        disabled={pending !== null}
                      />
                    </div>
                    <div className="mt-6">
                      <button
                        type="button"
                        className="text-sm text-muted-foreground hover:text-foreground"
                        onClick={() => setShowPassword((s) => !s)}
                        aria-pressed={showPassword}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? 'Hide' : 'Show'}
                      </button>
                    </div>
                  </Field>
                  <Button type="submit" className="w-full" disabled={pending !== null}>
                    {pending === key ? (
                      <>
                        <Loader2 data-icon="inline-start" className="animate-spin mr-2 inline-block" />
                        Signing in…
                      </>
                    ) : (
                      `Enter ${PRESETS[key].label}`
                    )}
                  </Button>
                </FieldGroup>
              </form>
            </TabsContent>
          ))}
        </Tabs>

        <div aria-live="polite" className="mt-2">
          {errorMessage ? (
            <p className="text-sm text-destructive">{errorMessage}</p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Authentication is handled via Supabase. Credentials are not stored by the UI.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
