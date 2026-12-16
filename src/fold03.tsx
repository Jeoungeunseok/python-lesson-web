import type { Step } from './operators03'

/* Lecture 03 · the expression fold, as the caption under the scene picture (2026-12-16; was the
   centre of the stage from 2026-12-05). Each press boxes the part Python computes now and shows
   it folded into its value. Text marks: ⟦part⟧ is boxed in `from` and becomes a value chip in
   `to`; ⟦!Name⟧ is an error that stops the cell. */

const pieces = (text: string) => text.split(/⟦|⟧/).map((piece, index) => ({ piece, marked: index % 2 === 1 }))

function Expr({ text, kind }: { text: string; kind: 'box' | 'chip' | 'plain' }) {
  return <code className="fold-expr">{pieces(text).map(({ piece, marked }, index) => {
    if (!marked || kind === 'plain') return <span key={index}>{piece.replace(/^!/, '')}</span>
    if (kind === 'box') return <span key={index} className="fold-box">{piece}</span>
    const error = piece.startsWith('!')
    return <span key={index} className={'fold-chip' + (error ? ' fold-error' : '')}>{error ? piece.slice(1) : piece}</span>
  })}</code>
}

/** One line under the picture: the expression before this press (part boxed) → after (value chip). */
export function FoldLine({ steps, beat }: { steps: readonly Step[]; beat: number }) {
  const step = steps[beat - 1]
  if (!step) return <div className="fold-caption" data-state="ready" aria-live="polite">
    <span className="fold-prompt" aria-hidden="true">&gt;&gt;&gt;</span><Expr text={steps[0].from} kind="plain" />
    <small>버튼을 누르기 전에 결과를 예상해 보세요</small>
  </div>
  return <div className="fold-caption" key={beat} aria-live="polite">
    <span className="fold-prompt" aria-hidden="true">&gt;&gt;&gt;</span>
    <Expr text={step.from} kind="box" /><span className="fold-arrow" aria-hidden="true">→</span><Expr text={step.to} kind="chip" />
    {step.note && <small>{step.note}</small>}
  </div>
}
