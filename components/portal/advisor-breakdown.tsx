import { FileText } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'

export function AdvisorBreakdown({
  summary,
  publishedAt,
  revision,
}: {
  summary: string
  publishedAt: string | null
  revision: number
}) {
  const paragraphs = summary.split('\n').filter((line) => line.trim().length > 0)

  return (
    <Card>
      <CardContent className="grid gap-8 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] lg:gap-12">
        {/* Meta rail — stays put while the memo scrolls past on desktop. */}
        <div className="flex flex-col gap-3 lg:sticky lg:top-24 lg:self-start">
          <div className="flex size-9 items-center justify-center rounded-md border border-border bg-secondary">
            <FileText className="size-4 text-primary" />
          </div>
          <h2 className="text-lg font-semibold tracking-tight">Advisor Executive Breakdown</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Written by your assigned auditor. Plain English, no dashboard vocabulary.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="font-mono text-xs">
              Revision {revision}
            </Badge>
            <span className="font-mono text-xs text-muted-foreground">
              {publishedAt
                ? `Pushed ${new Date(publishedAt).toLocaleString('en-CA', {
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                  })}`
                : 'Initial audit delivery'}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-5 border-l border-border pl-6">
          {paragraphs.map((paragraph, index) => (
            <p key={index} className="text-[0.9375rem] leading-relaxed text-pretty">
              <span className="text-muted-foreground">{paragraph}</span>
            </p>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
