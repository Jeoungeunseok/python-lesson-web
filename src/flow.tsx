import { useEffect, useRef, useState, type ReactNode, type Ref } from 'react'
import { Icon, type IconName } from './icons'

/* Lecture 01 scene parts. Code appears as a code window, a notebook cell or a terminal,
   the way students meet it on screen, and the parts are joined by arrows whose dot
   moves while that step is running. A scene advances one beat at a time with useBeat. */

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    if (typeof matchMedia !== 'function') return
    const query = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return reduced
}

/** Beats 0..count-1, then starts again. Stops while the frame is paused (.intro-paused);
    replay remounts the scene, which starts it from beat 0. Reduced motion shows the last beat. */
export function useBeat(count: number, ms = 1300) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [beat, setBeat] = useState(0)
  useEffect(() => {
    if (reduced || count < 2) return
    const timer = setInterval(() => {
      if (ref.current?.closest('.intro-paused')) return
      setBeat(value => (value + 1) % count)
    }, ms)
    return () => clearInterval(timer)
  }, [count, ms, reduced])
  return [reduced ? count - 1 : beat, ref] as const
}

export function Flow({ children, beatRef, wrap = false, row = false, label }: { children: ReactNode; beatRef?: Ref<HTMLDivElement>; wrap?: boolean; row?: boolean; label: string }) {
  return <div className={'flow' + (wrap ? ' flow-wrap' : '') + (row ? ' flow-row' : '')} ref={beatRef} role="group" aria-label={label}>{children}</div>
}

export type DotTone = 'data' | 'result' | 'error' | 'person'

export function Arrow({ on, tone = 'data', label }: { on: boolean; tone?: DotTone; label?: string }) {
  return <div className="flow-arrow" data-on={on} aria-hidden="true">
    {label && <span className="flow-arrow-label">{label}</span>}
    <span className="flow-line">{on && <span className="flow-dot" data-tone={tone} />}</span>
  </div>
}

type Tone = 'slate' | 'blue' | 'indigo' | 'teal' | 'amber' | 'red'

/** A titled card. `on` marks the part that is working in this beat. */
export function Card({ title, sub, icon, tone = 'slate', on = false, dim = false, children, className = '', logo }: {
  title?: ReactNode; sub?: ReactNode; icon?: IconName; tone?: Tone; on?: boolean; dim?: boolean; children?: ReactNode; className?: string; logo?: string
}) {
  return <div className={'flow-card ' + className} data-tone={tone} data-on={on} data-dim={dim}>
    {(title || icon) && <div className="flow-card-head">
      {(icon || logo) && <span className="flow-card-icon"><Brand logo={logo} icon={icon} /></span>}
      <span className="flow-card-title">{title}{sub && <small>{sub}</small>}</span>
    </div>}
    {children}
  </div>
}

/* Product logos supplied by the course owner live in public/brand/<name>.png
   (python, vscode, anaconda, colab, jupyter). If a file is missing the card keeps its drawn icon. */
export const brandUrl = (logo: string) => import.meta.env.BASE_URL + 'brand/' + logo + '.png'

function Brand({ logo, icon }: { logo?: string; icon?: IconName }) {
  const [missing, setMissing] = useState(false)
  if (logo && !missing) return <img src={brandUrl(logo)} alt="" onError={() => setMissing(true)} />
  return icon ? <Icon name={icon} size={20} /> : null
}

const keywords = /^(if|in|for|def|return|import|from|print|True|False|None|else|elif)$/

/** Small Python highlighter: comments, strings (also unclosed ones), keywords, numbers. */
export function PyLine({ code }: { code: string }) {
  const parts: ReactNode[] = []
  const pattern = /(#.*$)|("[^"]*"?|'[^']*'?)|([A-Za-z_]\w*)|(\d+)/g
  let last = 0
  let match: RegExpExecArray | null
  while ((match = pattern.exec(code))) {
    if (match.index > last) parts.push(code.slice(last, match.index))
    const [text, comment, string, word, number] = match
    const kind = comment ? 'cm' : string ? 'st' : word ? (keywords.test(word) ? 'kw' : undefined) : number ? 'nu' : undefined
    parts.push(kind ? <span key={match.index} className={'py-' + kind}>{text}</span> : text)
    last = match.index + text.length
  }
  if (last < code.length) parts.push(code.slice(last))
  return <>{parts}</>
}

/* Leading spaces are drawn as a dotted guide, because in Python they are grammar. */
function Indented({ code }: { code: string }) {
  const indent = /^ +/.exec(code)?.[0] ?? ''
  return <>{indent && <span className="code-indent" title={indent.length + '칸 들여쓰기'}>{indent}</span>}<PyLine code={code.slice(indent.length)} />{code === '' ? ' ' : ''}</>
}

/** An editor window: file name, line numbers, highlighted lines. */
export function CodeWindow({ file, lines, mark = [], on = false, compact = false }: {
  file?: string; lines: readonly string[]; mark?: readonly number[]; on?: boolean; compact?: boolean
}) {
  return <div className="code-window" data-on={on} data-compact={compact}>
    <div className="code-window-bar" aria-hidden="true"><i /><i /><i />{file && <span>{file}</span>}</div>
    <pre><code>{lines.map((line, index) => <span key={index} className="code-row" data-mark={mark.includes(index)}>
      <span className="code-no" aria-hidden="true">{index + 1}</span><span className="code-text"><Indented code={line} /></span>
    </span>)}</code></pre>
  </div>
}

/** A notebook cell with its run number and what appears under it. */
export function Cell({ n, lines, out, error, on = false, mark = [], kernel, errorMark }: {
  n?: number | string; lines: readonly string[]; out?: readonly string[]; error?: readonly string[]; on?: boolean; mark?: readonly number[]; kernel?: string; errorMark?: number
}) {
  return <div className="nb-cell" data-on={on}>
    {kernel && <div className="nb-kernel"><img src={brandUrl('python')} alt="" />{kernel}</div>}
    <div className="nb-in">
      <span className="nb-count">[{n ?? ' '}]:</span>
      <pre><code>{lines.map((line, index) => <span key={index} className="code-row" data-mark={mark.includes(index)}><span className="code-text"><Indented code={line} /></span></span>)}</code></pre>
    </div>
    {out && out.length > 0 && <pre className="nb-out">{out.join('\n')}</pre>}
    {error && error.length > 0 && <pre className="nb-error">{error.map((line, index) => <span key={index} className="err-row" data-mark={errorMark === index}>{line}{'\n'}</span>)}</pre>}
  </div>
}

/** A terminal: prompt lines typed by the student and what the computer answers. */
export function Terminal({ title = '터미널', rows, on = false }: {
  title?: string; rows: readonly { prompt?: string; text: string; tone?: 'out' | 'error' }[]; on?: boolean
}) {
  return <div className="term" data-on={on}>
    <div className="term-bar" aria-hidden="true"><Icon name="terminal" size={14} />{title}</div>
    <pre>{rows.map((row, index) => <span key={index} className={'term-row' + (row.tone ? ' term-' + row.tone : '')}>
      {row.prompt && <span className="term-prompt">{row.prompt} </span>}{row.text}{'\n'}
    </span>)}</pre>
  </div>
}

export function Bubble({ who, text, on = false, icon = 'user' }: { who: string; text: ReactNode; on?: boolean; icon?: IconName }) {
  return <div className="flow-bubble" data-on={on}>
    <span className="flow-avatar"><Icon name={icon} size={20} /></span>
    <div><small>{who}</small><p>{text}</p></div>
  </div>
}

/** A file on disk, such as a translated program. */
export function FileDoc({ name, sub, children, on = false, ghost = false }: { name: string; sub?: string; children?: ReactNode; on?: boolean; ghost?: boolean }) {
  return <div className="file-doc" data-on={on} data-ghost={ghost}>
    <div className="file-doc-page">{children}</div>
    <strong>{name}</strong>{sub && <small>{sub}</small>}
  </div>
}

export function Binary({ rows }: { rows: readonly string[] }) {
  return <pre className="binary" aria-label="0과 1로 된 기계어">{rows.join('\n')}</pre>
}

export function ReceiptPaper({ lines, on = false, shown }: { lines: readonly string[]; on?: boolean; shown?: number }) {
  return <div className="receipt-paper" data-on={on}>
    <pre>{lines.map((line, index) => <span key={index} className="receipt-line" data-shown={shown === undefined || index < shown}>{line}{'\n'}</span>)}</pre>
  </div>
}

/** A short caption under a part of the scene. */
export function Note({ children, tone }: { children: ReactNode; tone?: 'good' | 'warn' | 'info' }) {
  return <p className="flow-note" data-tone={tone}>{children}</p>
}
