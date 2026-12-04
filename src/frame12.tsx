import type { ReactNode } from 'react'

/* pandas tables for lecture 12 part 12-2. A Series is drawn as a one-column frame: the left
   column holds the index (이름표) and the right column the values; a DataFrame adds named
   columns. Row and column keys are plain strings so scenes can highlight them. */

export type FrameValue = string | number | boolean | null

const show = (value: FrameValue) => value === null ? 'NaN' : value === true ? 'True' : value === false ? 'False' : String(value)

export function Frame({ index, rows, columns, indexName, name, showHeader = true, positions = false, valueLabel = 'value', mark = [], hit = [], dim = [], markCols = [], hitCols = [], markIndex = false, markName = false, hitCells = [], colPositions = false, caption, on = false, small = false, tone }: {
  index: readonly (string | number)[]
  /** One array of values per row. A Series has one value per row. */
  rows: readonly (readonly FrameValue[])[]
  /** Column names; leave out for a Series. */
  columns?: readonly string[]
  indexName?: string
  /** Series name (Name: …) shown under the table. */
  name?: string
  /** Hide the illustrative headings when matching pandas' plain Series output. */
  showHeader?: boolean
  /** Shows the hidden position numbers (0, 1, 2 …) left of the index. */
  positions?: boolean
  valueLabel?: string
  /** Row keys (index labels as strings) to mark (yellow), hit (green) or dim. */
  mark?: readonly string[]
  hit?: readonly string[]
  dim?: readonly string[]
  markCols?: readonly string[]
  hitCols?: readonly string[]
  /** Lights the index column (이름표). */
  markIndex?: boolean
  /** Lights the Name line and the index name. */
  markName?: boolean
  /** Single cells to light, as "row|column". */
  hitCells?: readonly string[]
  /** Shows column position numbers above the column names (for iloc). */
  colPositions?: boolean
  caption?: ReactNode
  on?: boolean
  small?: boolean
  tone?: 'warn'
}) {
  const series = !columns
  const heads = columns ?? [valueLabel]
  return <figure className={'frame' + (small ? ' small' : '') + (series ? ' series' : '')} data-on={on} data-tone={tone}>
    {caption && <figcaption className="frame-caption">{caption}</figcaption>}
    <table>
      {showHeader && <thead>
        {colPositions && <tr className="frame-colpos">
          {positions && <th className="frame-pos" />}
          <th className="frame-pos" />
          {heads.map((head, column) => <th key={head} className="frame-pos">{column}</th>)}
        </tr>}
        <tr>
          {positions && <th className="frame-pos" scope="col"><span>위치</span></th>}
          <th className="frame-index-head" scope="col" data-mark={markIndex || (markName && !!indexName)}>{indexName ?? <span className="frame-faint">index</span>}</th>
          {heads.map(head => <th key={head} scope="col" data-mark={markCols.includes(head)} data-hit={hitCols.includes(head)} className={series ? 'frame-faint' : undefined}>{head}</th>)}
        </tr>
      </thead>}
      <tbody>
        {rows.map((values, rowNo) => {
          const key = String(index[rowNo])
          return <tr key={key + rowNo} data-mark={mark.includes(key)} data-hit={hit.includes(key)} data-dim={dim.includes(key)}>
            {positions && <td className="frame-pos">{rowNo}</td>}
            <th scope="row" data-mark={markIndex}>{index[rowNo]}</th>
            {values.map((value, column) => <td key={column} data-nan={value === null} data-bool={typeof value === 'boolean' ? String(value) : undefined}
              data-mark={markCols.includes(heads[column])} data-hit={hitCols.includes(heads[column]) || hitCells.includes(key + '|' + heads[column])}>{show(value)}</td>)}
          </tr>
        })}
      </tbody>
    </table>
    {name !== undefined && <p className="frame-name" data-mark={markName}>Name: {name}</p>}
  </figure>
}

/** A Python dictionary drawn as key: value pairs, to compare with a Series. */
export function DictBox({ pairs, label, on = false }: { pairs: readonly (readonly [string, FrameValue])[]; label?: ReactNode; on?: boolean }) {
  return <figure className="dict-box" data-on={on}>
    {label && <figcaption className="array-label">{label}</figcaption>}
    <div className="dict-pairs">{'{'}{pairs.map(([key, value], index) => <span key={key}><b>"{key}"</b>: {show(value)}{index < pairs.length - 1 ? ', ' : ''}</span>)}{'}'}</div>
  </figure>
}

const ink = '#152441'
const hot = '#4156cc'

/** Series = one column of a chest of drawers: ① the tag on each drawer (index), ② what is inside
    (value), ③ which drawer it is counting from the top (position). `open` pulls one drawer out. */
export function DrawerColumn({ tags, values, on, open = 1 }: { tags: readonly string[]; values: readonly string[]; on: number; open?: number }) {
  const lit = (part: number) => on === part ? hot : ink
  const h = 34
  return <svg className="illo illo-drawers" viewBox={`0 0 252 ${tags.length * h + 21}`} role="img" aria-label="이름표가 붙은 서랍장 한 줄 그림">
    <rect x={44} y={8} width={128} height={tags.length * h + 10} rx={6} fill="#c9925a" stroke={ink} strokeWidth={2.4} />
    {tags.map((tag, row) => {
      const y = 13 + row * h
      const out = row === open ? 26 : 0
      return <g key={tag}>
        <text x={22} y={y + 24} textAnchor="middle" fontSize={15} fontWeight={800} fill={lit(2)}>{row}</text>
        <rect x={50 + out} y={y} width={116} height={h - 6} rx={4} fill="#ecc98c" stroke={ink} strokeWidth={2} />
        {out > 0 && <g stroke={lit(1)} strokeWidth={on === 1 ? 3 : 2}>
          <path d={`M${196} ${y + 17} H${178}`} fill="none" strokeDasharray="3 3" />
          <rect x={198} y={y + 3} width={50} height={h - 12} rx={4} fill="#fff" />
          <text x={223} y={y + 22} textAnchor="middle" fontSize={14} fontWeight={800} fill={lit(1)} stroke="none">{values[row]}</text>
        </g>}
        <rect x={60 + out} y={y + 8} width={58} height={18} rx={3} fill="#fff" stroke={lit(0)} strokeWidth={on === 0 ? 3 : 1.8} />
        <text x={89 + out} y={y + 22} textAnchor="middle" fontSize={14} fontWeight={800} fill={lit(0)}>{tag}</text>
        <circle cx={140 + out} cy={y + 17} r={4} fill={ink} />
      </g>
    })}
  </svg>
}
