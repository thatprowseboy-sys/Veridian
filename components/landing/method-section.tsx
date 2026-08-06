import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

const STEPS = [
  {
    title: 'Intercept scan',
    body: 'We pull your live search surface — map pack position, competitor ad coverage on your brand terms, and the real click path from query to confirmed appointment.',
  },
  {
    title: 'Dollar assignment',
    body: 'Every gap is converted into a monthly figure using your own treatment values, not industry averages. If we cannot price it, we do not report it.',
  },
  {
    title: 'Recovery sequencing',
    body: 'Findings are ordered by dollars recovered per week of effort. You get the sequence, your existing team or ours executes it.',
  },
  {
    title: 'Portal handoff',
    body: 'Everything lands in your private portal with a plain-English brief. No dashboards that need a translator.',
  },
]

export function MethodSection() {
  return (
    <section id="method" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-3">
          <Badge variant="outline" className="w-fit font-mono text-[0.7rem] tracking-[0.16em] uppercase">
            Method
          </Badge>
          <h2 className="font-serif text-4xl font-normal tracking-tight text-balance sm:text-5xl">
            An audit, not a retainer pitch.
          </h2>
          <p className="text-muted-foreground leading-relaxed text-pretty">
            The engagement is fixed-scope and ends with a document. Whether you hire us to execute
            afterwards is a separate conversation you are free to skip.
          </p>
        </div>

        <ol className="flex flex-col">
          {STEPS.map((step, index) => (
            <li key={step.title}>
              <div className="flex gap-5 py-5">
                <span className="font-mono text-sm text-muted-foreground tabular">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-medium">{step.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{step.body}</p>
                </div>
              </div>
              {index < STEPS.length - 1 ? <Separator /> : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
