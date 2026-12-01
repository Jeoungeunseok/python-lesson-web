import { useId } from 'react'
import { Icon, type IconName } from './icons'
import { Rich } from './rich'

/* Help that opens in place instead of a popup: each question is one line, and opening it shows
   numbered steps beside the scene the student is following. Only one answer is open at a time.
   Step text uses Rich, so `name` reads as code and ``command`` gets its own line with a copy button. */
export type HelpItem = { q: string; steps: readonly string[] }

export function HelpList({ title, icon = 'alert', items }: { title: string; icon?: IconName; items: readonly HelpItem[] }) {
  const group = useId()
  return <section className="help-list" aria-label={title}>
    <h3><Icon name={icon} size={17} />{title}</h3>
    {items.map(({ q, steps }) => <details key={q} name={group} className="help-item">
      <summary>{q}</summary>
      <ol>{steps.map((step, index) => <li key={step}><span className="help-no" aria-hidden="true">{index + 1}</span><div><Rich text={step} /></div></li>)}</ol>
    </details>)}
  </section>
}
