import { useState } from 'react'
import { Rich } from './rich'

export type Why = { title: string; items: readonly { head: string; text: string }[] }

/** A question such as 들여쓰기는 왜 문법일까? opened under the stage (lecture 02 슬라이싱 style). */
export function WhyCard({ why }: { why: Why }) {
  const [open, setOpen] = useState(false)
  /* The answer opens over the picture (not below it), so the stage keeps its size. */
  return <div className="c4-why">
    <div className="chapter-switches center"><button type="button" className="quiet" aria-pressed={open} onClick={() => setOpen(value => !value)}>{why.title}</button></div>
    {open && <ol className="why-cut c4-why-card" aria-label={why.title}>{why.items.map(item => <li key={item.head}><b>{item.head}</b><span><Rich text={item.text} /></span></li>)}</ol>}
  </div>
}
