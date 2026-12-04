import { useContext, useLayoutEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Icon } from './icons'
import { ProbeContext } from './flow'

/* Lecture 02 parts shared by several scenes: the four-part map from Notion's preview,
   a variable drawn as a box with a name tag, the VS Code input box that input() opens,
   a row of choice buttons, and strings with their spaces made visible. */

const fourParts = [
  { no: '①', name: '변수', where: '2-1', code: '이름 = 값' },
  { no: '②', name: '자료형', where: '2-2', code: 'type()' },
  { no: '③', name: '문자열 다루기', where: '2-3', code: '[5:7] · f"…" · .strip()' },
  { no: '④', name: '형변환', where: '2-4', code: 'int()' },
] as const

/** The four parts of the receipt code. `current` is the part being learned (0-3); 4 means all done. */
export function FourParts({ current }: { current: number }) {
  return <section className="panel four-parts" aria-label="미리 보기 네 칸">
    <h2>미리 보기 네 칸</h2>
    <ol>{fourParts.map(({ no, name, where, code }, index) => {
      const state = index < current ? 'done' : index === current ? 'now' : 'next'
      return <li key={no} data-state={state} aria-current={state === 'now' ? 'step' : undefined}>
        <span className="part-no">{state === 'done' ? <Icon name="check" size={14} /> : no}</span>
        <span><b>{name}</b><small>{where} · <code>{code}</code></small></span>
      </li>
    })}</ol>
  </section>
}

export const partNames = fourParts.map(part => part.no + ' ' + part.name)

/** A variable: a box with a name tag, its value inside and its type underneath. */
export function VarBox({ name, value, kind, on = false, ghost = false, old }: {
  name: string; value: ReactNode; kind?: string; on?: boolean; ghost?: boolean; old?: ReactNode
}) {
  return <div className="var-box" data-on={on} data-ghost={ghost}>
    <span className="var-tag">{name}</span>
    <span className="var-value">{old !== undefined && <s className="var-old">{old}</s>}{value}</span>
    {kind && <small className="var-kind">{kind}</small>}
  </div>
}

/** A string shown with its quotes, spaces drawn as ␣ so they can be seen. */
export function Str({ text, quote = true }: { text: string; quote?: boolean }) {
  return <span className="str-value">{quote && '"'}{text.split(' ').map((part, index) => <span key={index}>{index > 0 && <span className="str-space" aria-label="공백">␣</span>}{part}</span>)}{quote && '"'}</span>
}

/** The box VS Code opens at the top of the window while input() waits. */
export function InputPrompt({ prompt, onSubmit, waiting = true, placeholder = '' }: {
  prompt: string; onSubmit: (value: string) => void; waiting?: boolean; placeholder?: string
}) {
  const [value, setValue] = useState('')
  function submit(event: FormEvent) {
    event.preventDefault()
    onSubmit(value)
  }
  return <form className="vs-input" data-waiting={waiting} onSubmit={submit}>
    <label>
      <span className="vs-input-title">{prompt}</span>
      <span className="vs-input-row">
        <input value={value} onChange={event => setValue(event.target.value)} placeholder={placeholder} maxLength={12} aria-label={prompt} />
        <button type="submit" className="primary">Enter</button>
      </span>
    </label>
    <small>VS Code 창 맨 위 가운데 입력 칸 · 값을 넣고 Enter</small>
  </form>
}

/** A row of buttons where one option is chosen. */
export function Choice<T extends string | number>({ label, options, value, onChange, center = false }: {
  label: string; options: readonly { value: T; label: ReactNode }[]; value: T; onChange: (value: T) => void; center?: boolean
}) {
  const probe = useContext(ProbeContext)
  useLayoutEffect(() => {
    if (!probe) return
    if (probe.ghost === null) probe.report(options.length)
    else {
      const pick = options[Math.min(probe.ghost, options.length - 1)]
      if (pick && pick.value !== value) onChange(pick.value)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return <div className={'chapter-switches' + (center ? ' center' : '')} role="group" aria-label={label}>
    {options.map(option => <button type="button" className="quiet" key={String(option.value)} aria-pressed={option.value === value} onClick={() => onChange(option.value)}>{option.label}</button>)}
  </div>
}

/** Each action advances one example state. Only FitScene's invisible measuring copy shows the end immediately. */
export function useExampleSteps(actions: readonly string[]) {
  const probe = useContext(ProbeContext)
  const [progress, setProgress] = useState(0)
  const beat = probe?.ghost != null ? actions.length : progress
  const controls = <div className="chapter-switches center example-steps" role="group" aria-label="예시 동작">
    <button type="button" className="quiet" aria-label="이전 동작" disabled={beat === 0}
      onClick={() => setProgress(current => Math.max(0, current - 1))}>◀</button>
    <button type="button" className="primary" disabled={beat === actions.length}
      onClick={() => setProgress(current => Math.min(actions.length, current + 1))}>{actions[beat] ?? '완료'}</button>
  </div>
  return { beat, controls, reset: () => setProgress(0) }
}

/** Error output on its own, the way a notebook prints it under the cell. */
export function ErrorOut({ lines, mark }: { lines: readonly string[]; mark?: number }) {
  return <div className="nb-cell error-only"><pre className="nb-error">{lines.map((line, index) => <span key={index} className="err-row" data-mark={mark === index}>{line}{'\n'}</span>)}</pre></div>
}

/** A small table: what each name held at a line, and its type. */
export function TraceTable({ rows, caption }: { rows: readonly { line: number | string; name: string; value: ReactNode; kind: string; bad?: boolean }[]; caption?: string }) {
  return <table className="trace-table">
    {caption && <caption>{caption}</caption>}
    <thead><tr><th scope="col">줄</th><th scope="col">이름</th><th scope="col">값</th><th scope="col">자료형</th></tr></thead>
    <tbody>{rows.map(row => <tr key={String(row.line) + row.name} data-bad={row.bad}>
      <td>{row.line}</td><td><code>{row.name}</code></td><td><code>{row.value}</code></td><td>{row.kind}</td>
    </tr>)}</tbody>
  </table>
}
