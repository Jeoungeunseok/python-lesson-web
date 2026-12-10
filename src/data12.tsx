import type { ReactNode } from 'react'
import { Icon } from './icons'

/* Lecture 12 parts shared by its scenes: the six-part map from Notion's preview, a NumPy array
   drawn as an egg tray, a bar chart drawn from the same numbers the notebook prints, a folder tree
   for relative paths, and the toolbox picture for "library". */

const sixParts = [
  { no: '①', name: '도구', like: '공구함 열기', code: 'import … as …', where: '12-1-1' },
  { no: '②', name: '숫자 판', like: '달걀판', code: 'np.array', where: '12-1-2~5' },
  { no: '③', name: '표', like: '서랍장', code: 'pd.DataFrame', where: '12-2-1~2' },
  { no: '④', name: '파일', like: '장부 파일', code: 'to_csv · read_csv', where: '12-2-3' },
  { no: '⑤', name: '묶기', like: '봉투', code: 'groupby().sum()', where: '12-2-4' },
  { no: '⑥', name: '그림', like: '도화지와 붓', code: 'plt.bar', where: '12-3-1~2' },
] as const

export const sixPartData = sixParts

/** The six parts of the preview code. `current` is the part being learned (0-5); 6 means all of them. */
export function SixParts({ current, line, parts = sixParts }: { current: number; line?: string
  /** Another lecture's six parts (lecture 13 uses its own). */
  parts?: readonly { no: string; name: string; where: string; code: string }[] }) {
  return <section className="panel four-parts six-parts" aria-label="미리 보기 여섯 칸">
    <h2>미리 보기 여섯 칸{line && <span className="six-line">미리 보기의 이 줄 <code>{line}</code></span>}</h2>
    <ol>{parts.map(({ no, name, where, code }, index) => {
      const state = current === 6 ? 'now' : index < current ? 'done' : index === current ? 'now' : 'next'
      return <li key={no} data-state={state} aria-current={state === 'now' && current < 6 ? 'step' : undefined}>
        <span className="part-no">{state === 'done' ? <Icon name="check" size={14} /> : no}</span>
        <span><b>{name}</b><small>{where} · <code>{code}</code></small></span>
      </li>
    })}</ol>
  </section>
}

export type Cellish = string | number
export type ArrayData = Cellish | readonly Cellish[] | readonly (readonly Cellish[])[] | readonly (readonly (readonly Cellish[])[])[]

const depth = (data: ArrayData): number => Array.isArray(data) ? 1 + depth((data as readonly ArrayData[])[0]) : 0

/** A NumPy array drawn as an egg tray: one egg per element, rows as tray rows, a 3-D array as trays
    side by side. `mark` lights elements by their index path ("1,2"), `hit` colours them as results,
    `empty` adds slots that stay empty (a reshape that does not fit). */
export function ArrayGrid({ data, mark = [], hit = [], dim = [], label, caption, index = false, empty = 0, small = false, on = false, names }: {
  data: ArrayData
  mark?: readonly string[]
  hit?: readonly string[]
  dim?: readonly string[]
  label?: ReactNode
  caption?: ReactNode
  /** Shows row and column numbers around a 1-D or 2-D tray. */
  index?: boolean
  empty?: number
  small?: boolean
  on?: boolean
  /** Row names shown instead of row numbers. */
  names?: readonly string[]
}) {
  const level = depth(data)
  const egg = (value: Cellish, key: string) => <span key={key} className="egg" data-mark={mark.includes(key)} data-hit={hit.includes(key)} data-dim={dim.includes(key)}>{value}</span>
  const row = (values: readonly Cellish[], prefix: string, rowNo?: number) => <div className="tray-row" key={prefix}>
    {index && rowNo !== undefined && <span className="tray-no">{names?.[rowNo] ?? rowNo}</span>}
    {values.map((value, column) => egg(value, prefix ? prefix + ',' + column : String(column)))}
  </div>
  const tray = (rows: readonly (readonly Cellish[])[], prefix: string, extra = 0) => {
    const width = rows[0]?.length ?? 0
    return <div className="tray">
      {index && <div className="tray-row tray-head" aria-hidden="true"><span className="tray-no" />{rows[0].map((_, column) => <span key={column} className="tray-no">{column}</span>)}</div>}
      {rows.map((values, rowNo) => row(values, (prefix ? prefix + ',' : '') + rowNo, rowNo))}
      {extra > 0 && Array.from({ length: Math.ceil(extra / width) }, (_, k) => <div className="tray-row" key={'e' + k}>
        {index && <span className="tray-no" />}
        {Array.from({ length: Math.min(width, extra - k * width) }, (_, column) => <span key={column} className="egg empty" aria-label="빈 칸" />)}
      </div>)}
    </div>
  }
  let body: ReactNode
  if (level === 0) body = <div className="tray single">{egg(data as Cellish, '')}</div>
  else if (level === 1) body = <div className="tray">
    {index && <div className="tray-row tray-head" aria-hidden="true">{(data as readonly Cellish[]).map((_, column) => <span key={column} className="tray-no">{column}</span>)}</div>}
    {row(data as readonly Cellish[], '')}
    {empty > 0 && <div className="tray-row">{Array.from({ length: empty }, (_, column) => <span key={column} className="egg empty" aria-label="빈 칸" />)}</div>}
  </div>
  else if (level === 2) body = tray(data as readonly (readonly Cellish[])[], '', empty)
  else body = <div className="tray-stack">{(data as readonly (readonly (readonly Cellish[])[])[]).map((plate, plateNo) => <div key={plateNo} className="tray-plate">
    <small>판 {plateNo}</small>{tray(plate, String(plateNo))}
  </div>)}</div>
  return <figure className={'array-grid' + (small ? ' small' : '')} data-on={on} data-level={level}>
    {label && <figcaption className="array-label">{label}</figcaption>}
    {body}
    {caption && <p className="array-caption">{caption}</p>}
  </figure>
}

/** A Python list drawn as the box of values it is, commas and all. */
export function ListBox({ values, label, on = false, tone }: { values: readonly Cellish[]; label?: ReactNode; on?: boolean; tone?: 'warn' }) {
  return <figure className="list-box" data-on={on} data-tone={tone}>
    {label && <figcaption className="array-label">{label}</figcaption>}
    <code>[{values.map((value, index) => <span key={index}>{index > 0 && ', '}<span className="list-item">{value}</span></span>)}]</code>
  </figure>
}

/** A row of True/False chips: the sieve made by a comparison. */
export function Mask({ values, label }: { values: readonly boolean[]; label?: ReactNode }) {
  return <figure className="mask-row">
    {label && <figcaption className="array-label">{label}</figcaption>}
    <div>{values.map((value, index) => <span key={index} className="mask-chip" data-true={value}>{value ? 'True' : 'False'}</span>)}</div>
  </figure>
}

export type Bar = { label: string; value: number; on?: boolean; note?: string }

/** A bar chart drawn from the values the notebook prints. Bars start at 0; `line` draws a reference
    line such as an average. Values are labelled, so the colour is never the only cue. */
export function BarChart({ bars, title, unit, line, max, format = (value: number) => value.toLocaleString('ko-KR'), height = 170, compact = false }: {
  bars: readonly Bar[]; title?: string; unit?: string; line?: { value: number; label: string }; max?: number
  format?: (value: number) => string; height?: number; compact?: boolean
}) {
  const top = max ?? Math.max(...bars.map(bar => bar.value), line?.value ?? 0) * 1.12
  const slot = compact ? 30 : Math.max(64, Math.max(...bars.map(bar => bar.label.length)) * 11 + 12)
  const left = 46, bottom = compact ? 40 : 26, upper = line ? 30 : 22
  const width = left + bars.length * slot + 8
  const total = height + upper + bottom
  const y = (value: number) => upper + height - (value / top) * height
  const ticks = [0, top / 2, top].map(value => Math.round(value))
  return <figure className="bar-chart">
    {title && <figcaption>{title}</figcaption>}
    <svg viewBox={`0 0 ${width} ${total}`} role="img" aria-label={(title ?? '막대그래프') + ': ' + bars.map(bar => bar.label + ' ' + format(bar.value)).join(', ')}>
      {ticks.map(tick => <g key={tick}>
        <line x1={left} x2={width - 4} y1={y(tick)} y2={y(tick)} stroke="#dbe6f2" />
        <text x={left - 6} y={y(tick) + 4} textAnchor="end" className="bar-tick">{format(tick)}</text>
      </g>)}
      {bars.map((bar, index) => {
        const x = left + index * slot + slot * 0.18
        const w = slot * 0.64
        return <g key={bar.label} className="bar" data-on={bar.on}>
          <rect x={x} y={y(bar.value)} width={w} height={Math.max(0, y(0) - y(bar.value))} rx={3} />
          {!compact && <text x={x + w / 2} y={y(bar.value) - 5} textAnchor="middle" className="bar-value">{format(bar.value)}</text>}
          <text x={x + w / 2} y={y(0) + 15} textAnchor={compact ? 'end' : 'middle'} className="bar-label" transform={compact ? `rotate(-50 ${x + w / 2} ${y(0) + 15})` : undefined}>{bar.label}</text>
        </g>
      })}
      {line && <g className="bar-line">
        <line x1={left} x2={width - 4} y1={y(line.value)} y2={y(line.value)} />
        <rect x={left + 4} y={upper - 18} width={line.label.length * 7 + 12} height={15} rx={3} fill="#fff" stroke="#d4553f" />
        <line x1={left + 10} x2={left + 22} y1={upper - 10.5} y2={upper - 10.5} />
        <text x={left + 26} y={upper - 6.5} textAnchor="start">{line.label}</text>
      </g>}
      <line x1={left} x2={left} y1={upper - 4} y2={y(0)} stroke="#152441" strokeWidth={1.5} />
      <line x1={left} x2={width - 4} y1={y(0)} y2={y(0)} stroke="#152441" strokeWidth={1.5} />
      {unit && <text x={left - 6} y={12} textAnchor="end" className="bar-tick">{unit}</text>}
    </svg>
  </figure>
}

export type TreeRow = { name: string; level: number; kind: 'folder' | 'file' | 'notebook'; key: string; note?: string }

/** A folder tree. `here` is the current working folder; `path` lights the rows a path walks through. */
export function FolderTree({ rows, here, path = [], target }: { rows: readonly TreeRow[]; here: string; path?: readonly string[]; target?: string }) {
  return <ul className="folder-tree" aria-label="폴더 구조">
    {rows.map(row => <li key={row.key} style={{ paddingLeft: 10 + row.level * 20 }} data-here={row.key === here} data-path={path.includes(row.key)} data-target={row.key === target}>
      <Icon name={row.kind === 'folder' ? 'folder' : row.kind === 'notebook' ? 'notebook' : 'file'} size={16} />
      <span className="tree-name">{row.name}</span>
      {row.key === here && <span className="tree-here">현재 작업 폴더</span>}
      {row.note && <small>{row.note}</small>}
    </li>)}
  </ul>
}

const ink = '#152441'
const hot = '#4156cc'

function Marker({ x, y, n, on }: { x: number; y: number; n: number; on: boolean }) {
  return <g className="illo-marker" data-on={on}>
    <circle cx={x} cy={y} r={11} fill={on ? hot : '#fff'} stroke={on ? hot : ink} strokeWidth={2} />
    <text x={x} y={y + 4.5} textAnchor="middle" fontSize={13} fontWeight={800} fill={on ? '#fff' : ink}>{n}</text>
  </g>
}

/** 라이브러리 = a toolbox, drawn as four beats: ① it arrives (install), ② the lid opens (import),
    ③ a short name tag goes on (as np), ④ one tool comes out to be used (np.array). Each beat keeps
    what the earlier beats did, and the scene's beat clock (useBeat) moves it on. */
export function Toolbox({ on }: { on: number }) {
  const lit = (part: number) => on === part ? hot : ink
  const width = (part: number) => on === part ? 3.4 : 2.4
  const open = on >= 1
  const tagged = on >= 2
  const out = on >= 3
  return <svg className="illo illo-toolbox" viewBox="0 0 300 240" role="img" aria-label={['공구함이 배달되는 그림', '공구함 뚜껑이 열리는 그림', '공구함에 np 이름표를 붙이는 그림', '공구함에서 공구 하나를 꺼내는 그림'][on] ?? '공구함 그림'}>
    {/* ① arrival: the whole box slides in along the dashed path */}
    <path d="M8 214 H70" stroke={lit(0)} strokeWidth={width(0)} strokeDasharray="6 5" fill="none" />
    <path d="M62 205 L74 214 L62 223" stroke={lit(0)} strokeWidth={width(0)} fill="none" strokeLinejoin="round" />
    <g className="tb-box" data-arrive={on === 0}>
      {/* ④ the tool: drawn before the front so it sits inside until it rises */}
      <g className="tb-tool" data-out={out}>
        <rect x="162" y="134" width="10" height="70" rx="3" fill="#e0a21b" stroke={lit(3)} strokeWidth={width(3)} />
        <path d="M152 126 h30 v16 h-30 z" fill="#7d8fab" stroke={lit(3)} strokeWidth={width(3)} strokeLinejoin="round" />
      </g>
      <rect x="112" y="127" width="8" height="40" rx="3" fill="#17a58f" stroke={ink} strokeWidth={2} />
      <rect x="200" y="126" width="9" height="44" rx="3" fill="#d4553f" stroke={ink} strokeWidth={2} />
      {/* box front */}
      <rect x="84" y="132" width="160" height="84" rx="8" fill="#4f67e0" stroke={ink} strokeWidth={2.4} />
      <path d="M84 152 H244" stroke={ink} strokeWidth={2} opacity={0.45} />
      {/* ② lid, hinged at the back edge */}
      <g className="tb-lid" data-open={open}>
        <rect x="80" y="122" width="168" height="14" rx="5" fill="#9fb4e8" stroke={lit(1)} strokeWidth={width(1)} />
        <path d="M146 122 q18 -18 36 0" fill="none" stroke={ink} strokeWidth={3} />
      </g>
      {/* ③ name tag */}
      <g className="tb-tag" data-on={tagged}>
        <rect x="126" y="166" width="76" height="32" rx="7" fill="#fff" stroke={lit(2)} strokeWidth={width(2)} />
        <text x="164" y="188" textAnchor="middle" fontSize={18} fontWeight={800} fill={ink} fontFamily="ui-monospace, monospace">np</text>
      </g>
    </g>
    <text className="tb-say" data-on={out} x="206" y="18" textAnchor="middle" fontSize={13} fontWeight={800} fill={hot} fontFamily="ui-monospace, monospace">np.array(…)</text>
    <Marker x={30} y={192} n={1} on={on === 0} />
    <Marker x={56} y={104} n={2} on={on === 1} />
    <Marker x={220} y={168} n={3} on={on === 2} />
    <Marker x={268} y={56} n={4} on={on === 3} />
  </svg>
}
