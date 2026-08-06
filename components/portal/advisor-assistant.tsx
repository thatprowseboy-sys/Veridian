'use client'

import * as React from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { ArrowUp, Bot, CircleAlert, Sparkles, Square } from 'lucide-react'
import { computeLeak, useAdvisory } from '@/components/advisory-provider'
import type { ScanContext } from '@/lib/scan-context'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '@/components/ui/input-group'
import {
  Message,
  MessageAvatar,
  MessageContent,
} from '@/components/ui/message'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '@/components/ui/message-scroller'

const SUGGESTIONS = [
  'Explain the biggest leak in plain English for the client.',
  'Where does the Maps rank gap number come from?',
  'The client thinks the total looks high — how do I defend it?',
  'Which leak should we fix first and why?',
]

function messageText(parts: { type: string; text?: string }[]) {
  return parts
    .filter((p) => p.type === 'text')
    .map((p) => p.text ?? '')
    .join('')
}

export function AdvisorAssistant() {
  const { draft } = useAdvisory()

  // Keep the latest scan in a ref so the transport body always sends fresh data,
  // even mid-conversation after the advisor edits an input.
  const scanRef = React.useRef<ScanContext>(null)
  scanRef.current = {
    clientName: draft.clientName,
    revision: draft.revision,
    publishedAt: draft.publishedAt,
    inputs: draft.inputs,
    executiveSummary: draft.executiveSummary,
  }

  const [transport] = React.useState(
    () =>
      new DefaultChatTransport({
        api: '/api/advisor-assistant',
        body: () => ({ scan: scanRef.current }),
      })
  )

  const { messages, sendMessage, status, stop, error, regenerate } = useChat({ transport })
  const [input, setInput] = React.useState('')

  const leak = computeLeak(draft.inputs)
  const busy = status === 'submitted' || status === 'streaming'
  const isEmpty = messages.length === 0

  function submit(text: string) {
    const trimmed = text.trim()
    if (!trimmed || busy) return
    sendMessage({ text: trimmed })
    setInput('')
  }

  return (
    <Card className="flex flex-col overflow-hidden">
      <CardHeader className="border-b border-border">
        <div className="flex size-9 items-center justify-center rounded-md border border-border bg-secondary">
          <Bot className="size-4 text-primary" />
        </div>
        <CardTitle>Scan Analyst</CardTitle>
        <CardDescription>
          Ask about any figure in this scan or request a client-ready explanation. Answers are
          grounded in {draft.clientName}&apos;s current draft — {' '}
          <span className="font-mono text-foreground">
            ${leak.total.toLocaleString('en-CA')} CAD
          </span>{' '}
          across three leaks.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex min-h-0 flex-col p-0">
        <MessageScrollerProvider autoScroll>
          <MessageScroller className="relative">
            <MessageScrollerViewport className="h-[26rem] px-5 py-5">
              <MessageScrollerContent className="flex flex-col gap-5">
                {isEmpty ? (
                  <div className="flex flex-col gap-4 py-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Sparkles className="size-4 text-primary" />
                      Grounded in the live scan. Try one of these:
                    </div>
                    <div className="flex flex-col gap-2">
                      {SUGGESTIONS.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => submit(s)}
                          className="rounded-md border border-border bg-secondary/50 px-3 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-accent"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  messages.map((message) => {
                    const isUser = message.role === 'user'
                    const text = messageText(message.parts)
                    return (
                      <MessageScrollerItem
                        key={message.id}
                        messageId={message.id}
                        scrollAnchor={isUser}
                      >
                        <Message align={isUser ? 'end' : 'start'}>
                          {!isUser ? (
                            <MessageAvatar>
                              <span className="flex size-full items-center justify-center rounded-full bg-primary text-primary-foreground">
                                <Bot className="size-4" />
                              </span>
                            </MessageAvatar>
                          ) : null}
                          <MessageContent>
                            <Bubble
                              variant={isUser ? 'default' : 'muted'}
                              align={isUser ? 'end' : 'start'}
                            >
                              <BubbleContent className="whitespace-pre-wrap leading-relaxed">
                                {text ||
                                  (busy ? (
                                    <span className="shimmer">Analyzing the scan…</span>
                                  ) : (
                                    ''
                                  ))}
                              </BubbleContent>
                            </Bubble>
                          </MessageContent>
                        </Message>
                      </MessageScrollerItem>
                    )
                  })
                )}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
          </MessageScroller>
        </MessageScrollerProvider>

        <div className="border-t border-border p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              submit(input)
            }}
          >
            <InputGroup>
              <InputGroupTextarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about a figure, or request a client-ready explanation…"
                aria-label="Message the Scan Analyst"
                onKeyDown={(e) => {
                  if (
                    e.key === 'Enter' &&
                    !e.shiftKey &&
                    !e.nativeEvent.isComposing &&
                    e.keyCode !== 229
                  ) {
                    e.preventDefault()
                    submit(input)
                  }
                }}
              />
              <InputGroupAddon align="block-end">
                <span className="text-xs text-muted-foreground">
                  Internal use — grounded in scan revision {draft.revision}
                </span>
                {busy ? (
                  <InputGroupButton
                    type="button"
                    variant="outline"
                    size="icon-xs"
                    onClick={() => stop()}
                    aria-label="Stop generating"
                  >
                    <Square />
                  </InputGroupButton>
                ) : (
                  <InputGroupButton
                    type="submit"
                    size="icon-xs"
                    disabled={!input.trim()}
                    aria-label="Send message"
                  >
                    <ArrowUp />
                  </InputGroupButton>
                )}
              </InputGroupAddon>
            </InputGroup>
          </form>
          {status === 'error' ? (
            <Alert variant="destructive" className="mt-3">
              <CircleAlert />
              <AlertTitle>Couldn&apos;t generate a response</AlertTitle>
              <AlertDescription>
                <span>{error?.message || 'The assistant could not reach the model.'}</span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-1 w-fit"
                  onClick={() => regenerate()}
                >
                  Try again
                </Button>
              </AlertDescription>
            </Alert>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}
