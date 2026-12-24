import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from 'react'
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

/** Beats 0..count-1, then starts again unless mode is 'once'. Stops while the frame is paused (.intro-paused);
    replay remounts the scene, which starts it from beat 0. Reduced motion shows the last beat. */
export function useBeat(count: number, ms = 1300, mode: 'loop' | 'once' = 'loop') {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const ghost = useContext(ProbeContext)?.ghost != null
  const [beat, setBeat] = useState(0)
  useEffect(() => {
    if (reduced || ghost || count < 2) return
    let played = 0
    const timer = setInterval(() => {
      if (ref.current?.closest('.intro-paused')) return
      setBeat(value => mode === 'loop' ? (value + 1) % count : Math.min(value + 1, count - 1))
      if (mode === 'once' && ++played === count - 1) clearInterval(timer)
    }, ms)
    return () => clearInterval(timer)
  }, [count, ms, mode, reduced, ghost])
  return [reduced || ghost ? count - 1 : beat, ref] as const
}

/** Measuring copies for FitScene's probe mode. A scene drawn inside a ghost copy shows its last
    beat, and its switches (Choice) start on option `ghost` (the last option when there are fewer),
    so the hidden copies together take the room of the biggest state the scene can reach. */
export const ProbeContext = createContext<{ ghost: number | null; report: (options: number) => void } | null>(null)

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

const keywords = /^(if|in|for|def|return|import|from|print|True|False|None|else|elif|and|or|not)$/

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

/** An editor window: file name, line numbers, highlighted lines. `bad` marks lines in the error colour,
    `tags` puts a short badge after a line (①, '멈춤'), `start` is the number of the first line shown. */
export function CodeWindow({ file, lines, mark = [], bad = [], tags, start = 1, on = false, compact = false, onPick }: {
  file?: string; lines: readonly string[]; mark?: readonly number[]; bad?: readonly number[]; tags?: readonly ReactNode[]; start?: number; on?: boolean; compact?: boolean
  /** Makes each line a button, for scenes where the student picks a line. */
  onPick?: (index: number) => void
}) {
  return <div className="code-window" data-on={on} data-compact={compact}>
    <div className="code-window-bar" aria-hidden="true"><i /><i /><i />{file && <span>{file}</span>}</div>
    <pre><code>{lines.map((line, index) => {
      const body = <><span className="code-no" aria-hidden="true">{index + start}</span><span className="code-text"><Indented code={line} /></span>{tags?.[index] && <span className="code-tag">{tags[index]}</span>}</>
      return onPick && line
        ? <button type="button" key={index} className="code-row code-pick" data-mark={mark.includes(index)} data-bad={bad.includes(index)} aria-pressed={mark.includes(index)} onClick={() => onPick(index)}>{body}</button>
        : <span key={index} className="code-row" data-mark={mark.includes(index)} data-bad={bad.includes(index)}>{body}</span>
    })}</code></pre>
  </div>
}

/** A notebook cell with its run number and what appears under it. */
export function Cell({ n, lines, out, error, on = false, mark = [], kernel, errorMark, focus }: {
  n?: number | string; lines: readonly string[]; out?: readonly string[]; error?: readonly string[]; on?: boolean; mark?: readonly number[]; kernel?: string; errorMark?: number
  focus?: 'input' | 'kernel' | 'output' | 'error'
}) {
  return <div className="nb-cell" data-on={on} data-focus={focus}>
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
  title?: string; rows: readonly { prompt?: string; text: string; tone?: 'out' | 'error'; mark?: boolean }[]; on?: boolean
}) {
  return <div className="term" data-on={on}>
    <div className="term-bar" aria-hidden="true"><Icon name="terminal" size={14} />{title}</div>
    <pre>{rows.map((row, index) => <span key={index} className={'term-row' + (row.tone ? ' term-' + row.tone : '')} data-mark={row.mark}>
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

export function ReceiptPaper({ lines, on = false, shown, mark = [] }: { lines: readonly string[]; on?: boolean; shown?: number; mark?: readonly number[] }) {
  return <div className="receipt-paper" data-on={on}>
    <pre>{lines.map((line, index) => <span key={index} className="receipt-line" data-mark={mark.includes(index)}
      data-shown={shown === undefined || index < shown}>{line}{'\n'}</span>)}</pre>
  </div>
}

/** A short caption under a part of the scene. */
export function Note({ children, tone }: { children: ReactNode; tone?: 'good' | 'warn' | 'info' }) {
  return <p className="flow-note" data-tone={tone}>{children}</p>
}

/* The largest zoom a screen allows. Phones keep the natural size and scroll instead. */
function zoomCeiling(box: HTMLElement, fitWidth: boolean) {
  const w = innerWidth, h = innerHeight
  if (w >= 961 && h >= 600 && box.closest('[data-presenting]')) {
    if (fitWidth) return h >= 820 ? 1.65 : 1.4
    return h >= 820 ? 2 : 1.7
  }
  if (w >= 1700 && h >= 950) return 1.6
  if (w >= 1400 && h >= 820) return fitWidth ? 1.25 : 1.45
  if (w >= 1180 && h >= 700) return fitWidth ? 1.1 : 1.3
  if (w >= 961 && h >= 600) return fitWidth ? 1.05 : 1.2
  return 1
}

/** Draws a card scene as large as the stage allows. It tries zoom levels and keeps the largest one
    at which nothing is taller than the stage, wider than the stage, or cut off inside a code box.
    The zoom is fitted again when the stage is resized; while the scene plays it may only shrink,
    so beats never make the picture jump. Scenes reserve space for results that appear later. */
export function FitScene({ children, min, probe = false, fitWidth = false }: {
  children: ReactNode
  /** Smallest zoom allowed; defaults to 0.75 on desktop and 0.85 on phones. */
  min?: number
  /** Also draw hidden copies of the scene at its last beat, one per switch option, so the zoom and
      the switch row stay put whichever button is pressed (lecture 12). */
  probe?: boolean
  /** Fit the stage width and let vertically dense content scroll. */
  fitWidth?: boolean
}) {
  const outer = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [ghosts, setGhosts] = useState(1)
  const [live] = useState(() => ({ ghost: null, report: (options: number) => setGhosts(count => Math.max(count, options)) }))
  useLayoutEffect(() => {
    const box = outer.current
    const content = inner.current
    if (!box || !content) return
    let zoom = 1
    const fits = (value: number) => {
      content.style.zoom = String(value)
      content.style.setProperty('--fit-scale', String(value))
      const frame = box.getBoundingClientRect()
      const rect = content.getBoundingClientRect()
      if ((!fitWidth && rect.height > frame.height + 1) || rect.width > frame.width + 1) return false
      if (fitWidth) {
        // Scrollable figures and code panes already manage their own contents. Fit their outer layout.
        const layers = probe ? Array.from(content.querySelectorAll('.fit-layer')) : [content]
        return layers.every(layer => layer.scrollWidth <= layer.clientWidth + 2)
      }
      for (const pre of content.querySelectorAll('pre')) if (pre.scrollWidth > pre.clientWidth + 1) return false
      // Lecture 13 tables in a scroll box: zoom out before the box needs a sideways scroll bar.
      for (const box of content.querySelectorAll('.c13-scroll')) if (box.scrollWidth > box.clientWidth + 1) return false
      // Lecture 13 blocks: a block whose own box is wider than the frame would scroll sideways in fullscreen.
      // Box widths only, so small decorations that stick out on purpose (stamps, labels) do not count.
      for (const block of content.querySelectorAll('.c13-scene > *, .c13-swap-item, .c13-swap-item > *')) if (block.getBoundingClientRect().width > frame.width + 1) return false
      for (const row of content.querySelectorAll('.flow, .compare-rows, .c4-beside, .c4-run, .c4-rail-row, .c4-row, .c7-dict, .c7-lockers, .c7-board, .c7-slips, .c7-ways li, .c8-kitchen, .c8-card, .c8-window, .c8-caller, .c8-copies li, .c8-crew li, .c9-desk, .c9-wall, .c9-page, .c9-lines, .c9-lines li, .c9-wait, .c9-wall-in, .c9-lab, .c9-lab li, .c9-open, .c9-open li, .c9-folder, .c10-desk, .c10-bench, .c10-shelf, .c10-box, .c10-lines, .c10-label, .c10-row, .c10-forge, .c10-mold, .c10-item, .c10-slip, .c10-list li, .c10-cardrow, .c10-stage .c8-body, .c10-stage .c8-work')) if (row.scrollWidth > row.clientWidth + 1) return false
      // Lecture 05 trains stay on one track: zoom out before the last car leaves its row.
      for (const train of content.querySelectorAll('.c5-train')) if (train.lastElementChild!.getBoundingClientRect().right > train.getBoundingClientRect().right + 1) return false
      for (const card of content.querySelectorAll('.flow-card')) if (card.scrollWidth > card.clientWidth + 1) return false
      for (const words of content.querySelectorAll<HTMLElement>('.flow-bubble p')) if (words.clientHeight > parseFloat(getComputedStyle(words).lineHeight) * 4.6) return false
      for (const part of content.querySelectorAll('.flow-card, .code-window, .nb-cell, .term, .receipt-paper, .file-doc, .flow-bubble, .timeline, .chapter-switches')) {
        const r = part.getBoundingClientRect()
        if (r.left < frame.left - 1 || r.right > frame.right + 1) return false
      }
      return true
    }
    const fit = (upTo: number) => {
      const least = Math.min(min ?? (upTo > 1 ? 0.75 : 0.85), upTo)
      let low = least, high = upTo
      if (fits(high)) low = high
      else for (let i = 0; i < 7; i++) {
        const middle = (low + high) / 2
        if (fits(middle)) low = middle
        else high = middle
      }
      zoom = Math.floor(low * 100) / 100
      // A line can wrap again at a slightly smaller zoom, so the rounded value is checked too.
      for (let i = 0; i < 8 && zoom - 0.01 >= least && !fits(zoom); i++) zoom = Math.round((zoom - 0.01) * 100) / 100
      content.style.zoom = String(zoom)
      /* Still too big at the smallest zoom (a narrow window): scroll inside the scene instead of
         running over the step bar below it. */
      if (fits(zoom)) box.removeAttribute('data-overflow')
      else box.setAttribute('data-overflow', '')
    }
    fit(zoomCeiling(box, fitWidth))
    let size = box.getBoundingClientRect()
    const resize = new ResizeObserver(() => {
      const next = box.getBoundingClientRect()
      if (Math.abs(next.width - size.width) < 1 && Math.abs(next.height - size.height) < 1) return
      size = next
      fit(zoomCeiling(box, fitWidth))
      size = box.getBoundingClientRect()
    })
    resize.observe(box)
    /* New text (a result, an error) can only make the picture smaller, never bigger. In probe mode
       the hidden copies already hold every state, so only their own changes (while they settle on
       mount, or when a scene reports more states and copies are added) can resize the scene; a
       button press or a beat in the live copy never does. */
    const change = new MutationObserver(records => {
      if (probe && !records.some(record => (record.target instanceof Element ? record.target : record.target.parentElement)?.closest('.fit-ghost, .fit-probes'))) return
      if (!fits(zoom)) fit(zoom)
    })
    change.observe(content, { childList: true, subtree: true, characterData: true })
    return () => { resize.disconnect(); change.disconnect() }
  }, [fitWidth, min, probe])
  return <div className="fit-scene" data-probe={probe || undefined} data-fit-width={fitWidth || undefined} ref={outer}><div className="fit-inner" ref={inner}>
    {probe ? <div className="fit-layers">
      <ProbeContext.Provider value={live}><div className="fit-layer">{children}</div></ProbeContext.Provider>
      <div className="fit-probes">
        {Array.from({ length: ghosts }, (_, ghost) => <ProbeContext.Provider key={ghost} value={{ ghost, report: ignore }}>
          <div className="fit-layer fit-ghost" aria-hidden="true" inert>{children}</div>
        </ProbeContext.Provider>)}
      </div>
    </div> : children}
  </div></div>
}

const ignore = () => {}
