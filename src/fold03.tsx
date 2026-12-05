import { useState, type ReactNode } from 'react'
import type { Step } from './operators03'

/* Lecture 03 · the expression fold (2026-12-05 candidate B). Each press boxes the part Python
   computes now and folds it into its value on the line below, so the expression gets shorter
   one step at a time. Text marks: ⟦part⟧ is boxed in `from` and becomes a value chip in `to`;
   ⟦!Name⟧ is an error that stops the cell. */

const pieces = (text: string) => text.split(/⟦|⟧/).map((piece, index) => ({ piece, marked: index % 2 === 1 }))
const marked = (text: string) => pieces(text).find(part => part.marked)?.piece ?? text
const plain = (text: string) => text.replace(/⟦!?|⟧/g, '')

function Line({ text, kind }: { text: string; kind: 'box' | 'chip' | 'plain' }) {
  return <p className={'fold-line' + (plain(text).length > 30 ? ' fold-long' : '')}>{pieces(text).map(({ piece, marked }, index) => {
    if (!marked || kind === 'plain') return <span key={index}>{piece.replace(/^!/, '')}</span>
    if (kind === 'box') return <span key={index} className="fold-box">{piece}</span>
    const error = piece.startsWith('!')
    return <span key={index} className={'fold-chip' + (error ? ' fold-error' : '')}>{error ? piece.slice(1) : piece}</span>
  })}</p>
}

/** Where the expression stands after `beat` presses. Before the first press it waits, unboxed. */
export function FoldCard({ steps, beat }: { steps: readonly Step[]; beat: number }) {
  const step = steps[beat - 1]
  const past = steps.slice(Math.max(0, beat - 4), Math.max(0, beat - 1))
  if (!step) return <div className="fold-card" data-state="ready" aria-live="polite">
    <Line text={steps[0].from} kind="plain" />
    <p className="fold-hint">버튼을 누르기 전에 결과를 예상해 보세요</p>
  </div>
  const value = marked(step.to)
  const error = value.startsWith('!')
  return <div className="fold-card" data-error={error} aria-live="polite" key={beat}>
    {past.length > 0 && <ol className="fold-history" aria-label="앞에서 계산한 것">
      {past.map((item, index) => {
        const part = marked(item.from), value = plain(marked(item.to))
        return <li key={index}><code>{part === value || part.length > 22 ? plain(item.to) : `${part} → ${value}`}</code></li>
      })}
    </ol>}
    <Line text={step.from} kind="box" />
    <p className="fold-note"><span aria-hidden="true">⤵</span>{marked(step.from).length <= 22
      ? <><code>{marked(step.from)}</code> → <code>{error ? value.slice(1) : value}</code></>
      : <code>{error ? value.slice(1) : value}</code>}{step.note && <small>{step.note}</small>}</p>
    <Line text={step.to} kind="chip" />
  </div>
}

/** The fold on the stage, with the notebook cell one tab away instead of always on screen. */
export function FoldArea({ steps, beat, cell, lines }: { steps: readonly Step[]; beat: number; cell: ReactNode; lines: number }) {
  const [code, setCode] = useState(false)
  return <div className="fold-area">
    <div className="fold-tabs" role="group" aria-label="보기 선택">
      <button type="button" aria-pressed={!code} onClick={() => setCode(false)}>계산 과정</button>
      <button type="button" aria-pressed={code} onClick={() => setCode(true)}>노트북 코드 · {lines}줄</button>
    </div>
    {code ? <div className="fold-code">{cell}</div> : <FoldCard steps={steps} beat={beat} />}
  </div>
}
