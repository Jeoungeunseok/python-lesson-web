import type { CSSProperties, ReactNode } from 'react'

/* Moving tables for lecture 12 part 12-2. The table is drawn with absolutely placed cells so
   that rows and columns can slide, fold, appear and disappear with CSS transitions. Scenes
   drive it with useBeat: each beat changes one prop (a band, chips, a fold, a new row). */

export type TableValue = string | number | boolean | null

const text = (value: TableValue) => value === null ? 'NaN' : value === true ? 'True' : value === false ? 'False' : String(value)
const width = (values: readonly string[], min: number, compact = false) => Math.max(compact ? 40 : min,
  ...values.map(value => [...value].reduce((sum, ch) => sum + (/[가-힣]/.test(ch) ? 14 : 8.6), 0) + (compact ? 7 : 22)))
const x = (value: number) => `calc(${value} * var(--mt-unit, 1px))`
const y = (value: number) => `calc(${value} * var(--mt-row-unit, 1px))`

export type Band = { from: number; to: number; end?: 'in' | 'out'; note?: string }

export function MovingTable({
  index, columns, values, indexName, series = false, showHeader = true, positions = false, colPositions = false, positionLabel, hitPosition,
  rowBand, colBand, chips, chipLabel = '체', hitRows = [], dimRows = [], hitCells = [], hitCols = [], markCols = [], markIndex = false,
  fold, extraRow, extraCol, removeRow, removeCol, caption, tone, rowHeight = 32, name, order,
  reserveChips = false, selectedRows, measureValues = [], keepSize = false, compact = false,
}: {
  index: readonly (string | number)[]
  columns: readonly string[]
  values: readonly (readonly TableValue[])[]
  indexName?: string
  /** One value column with a faint 'value' head. */
  series?: boolean
  /** Hide illustrative headings for a plain Series result. */
  showHeader?: boolean
  positions?: boolean
  colPositions?: boolean
  positionLabel?: string
  hitPosition?: number
  /** Row range band (blue) and column range band (amber), `to` exclusive in drawing. */
  rowBand?: Band | null
  colBand?: Band | null
  /** One True/False chip per row, shown in an extra column; null hides a chip. */
  chips?: readonly (boolean | null)[] | null
  chipLabel?: string
  hitRows?: readonly number[]
  dimRows?: readonly number[]
  hitCells?: readonly (readonly [number, number])[]
  hitCols?: readonly number[]
  markCols?: readonly number[]
  markIndex?: boolean
  /** Cells slide down into one row ('rows') or right into one column ('cols') and fade. */
  fold?: 'rows' | 'cols' | null
  /** A new last row or column; `on` lets it slide in. */
  extraRow?: { label: string; values: readonly TableValue[]; on: boolean; tone?: 'result' | 'new' } | null
  extraCol?: { label: string; values: readonly TableValue[]; on: boolean } | null
  /** Rows/columns that collapse away (the rest close the gap). */
  removeRow?: number | null
  removeCol?: number | null
  caption?: ReactNode
  tone?: 'warn'
  rowHeight?: number
  /** Series name line under the table. */
  name?: string
  /** Display slot of each row (a sort): rows slide to their slot, the gray positions stay put. */
  order?: readonly number[] | null
  /** Keep the comparison column's space before any chips have been revealed. */
  reserveChips?: boolean
  /** Keep the table footprint and move the selected rows into compact result slots. */
  selectedRows?: readonly number[]
  /** Include alternative result values when measuring the widths of the columns. */
  measureValues?: readonly (readonly TableValue[])[]
  /** Reserve the original width and height when removing a row or column. */
  keepSize?: boolean
  /** Narrower numeric columns for tables comparing several score columns. */
  compact?: boolean
}) {
  const R = rowHeight
  const H = showHeader ? (colPositions ? 44 : 34) : 0
  const P = positions ? (positionLabel ? 45 : 28) : 0
  const IW = width([...(indexName ? [indexName] : []), ...index.map(String), ...(compact && extraRow ? [extraRow.label] : [])], 58, compact)
  const widths = columns.map((column, c) => width([column, ...values.map(row => text(row[c])), ...measureValues.map(row => text(row[c]))], series ? 76 : 70, compact))
  const chipW = chips || reserveChips ? 70 : 0
  const selectionOffset = selectedRows && reserveChips ? 22 : 0
  const extraW = extraCol ? width([extraCol.label, ...extraCol.values.map(text)], 80, compact) : 0
  const lefts = widths.map((_, c) => P + IW + selectionOffset + widths.slice(0, c).reduce((a, b) => a + b, 0) - (removeCol !== null && removeCol !== undefined && c > removeCol ? widths[removeCol] : 0))
  const fullWidth = widths.reduce((a, b) => a + b, 0)
  const bodyW = fullWidth - (removeCol !== null && removeCol !== undefined ? widths[removeCol] : 0)
  const filteredSlots = selectedRows && index.map((_, row) => selectedRows.indexOf(row))
  const tops = index.map((_, r) => {
    const selectedSlot = filteredSlots?.[r] ?? -1
    const slot = selectedSlot >= 0 ? selectedSlot : order?.[r] ?? r
    return H + slot * R - (removeRow !== null && removeRow !== undefined && r > removeRow ? R : 0)
  })
  const rowsShown = index.length - (removeRow !== null && removeRow !== undefined ? 1 : 0)
  const extraTop = H + rowsShown * R + (fold === 'rows' ? 8 : 0)
  const totalW = P + IW + (keepSize ? fullWidth : bodyW) + chipW + (extraCol ? extraW + 8 : 0)
  const totalH = H + (keepSize ? index.length : rowsShown) * R + (extraRow ? R + 8 : 0)
  const foldTarget = (r: number, c: number) => fold === 'rows' ? `translate(0px, ${y(extraTop - tops[r])}) scale(.5)` : fold === 'cols' ? `translate(${x(P + IW + bodyW + 8 - lefts[c])}, 0px) scale(.5)` : 'none'
  const bandTop = (band: Band) => H + band.from * R
  return <figure className="mtable" data-tone={tone} data-compact={compact || undefined} style={{ '--mt-units': totalW } as CSSProperties}>
    {caption && <figcaption className="frame-caption">{caption}</figcaption>}
    <div className="mt-body" style={{ height: y(totalH) }}>
      {/* heads */}
      {showHeader && <>
      {positions && positionLabel && <div className="mt-head mt-position-head" style={{ left: 0, top: 0, width: x(P), height: y(H) }}>{positionLabel}</div>}
      <div className="mt-head mt-index-head" data-mark={markIndex} style={{ left: x(P + selectionOffset), top: 0, width: x(IW), height: y(H) }}>{indexName ?? <span className="frame-faint">index</span>}</div>
      {columns.map((column, c) => <div key={column} className="mt-head" data-mark={markCols.includes(c)} data-hit={hitCols.includes(c)} data-gone={removeCol === c} aria-hidden={removeCol === c || undefined}
        style={{ left: x(lefts[c]), top: 0, width: x(widths[c]), height: y(H) }}>
        {colPositions && <small>{c}</small>}<b className={series ? 'frame-faint' : undefined}>{column}</b>
      </div>)}
      {chips && <div className="mt-head" style={{ left: x(P + IW + bodyW), top: 0, width: x(chipW), height: y(H) }}><b>{chipLabel}</b></div>}
      {extraCol && <div className="mt-head mt-extra" data-on={extraCol.on} aria-hidden={!extraCol.on || undefined} style={{ left: x(P + IW + bodyW + chipW + 8), top: 0, width: x(extraW), height: y(H) }}><b>{extraCol.label}</b></div>}
      </>}
      {/* rows */}
      {index.map((label, r) => {
        const gone = removeRow === r
        const hit = hitRows.includes(r), dim = dimRows.includes(r)
        const filteredOut = filteredSlots?.[r] === -1
        return <div key={String(label) + r} data-filter-out={filteredOut || undefined} aria-hidden={filteredOut || gone || undefined}>
          {positions && !order && <div className="mt-pos" data-gone={gone} style={{ left: 0, top: y(tops[r]), width: x(P), height: y(R) }}>{r}</div>}
          <div className="mt-idx" data-mark={markIndex} data-hit={hit} data-dim={dim} data-gone={gone} style={{ left: x(P + selectionOffset), top: y(tops[r]), width: x(IW), height: y(R) }}>{label}</div>
          {columns.map((_, c) => {
            const cellHit = hit || hitCols.includes(c) || hitCells.some(([hr, hc]) => hr === r && hc === c)
            const value = values[r][c]
            return <div key={c} className="mt-cell" data-hit={cellHit} data-mark={markCols.includes(c)} data-dim={dim} data-nan={value === null} data-gone={gone || removeCol === c} data-fold={!!fold} aria-hidden={removeCol === c || undefined}
              style={{ left: x(lefts[c]), top: y(tops[r]), width: x(widths[c]), height: y(R), transform: foldTarget(r, c), transitionDelay: fold ? `${(fold === 'rows' ? r : c) * 80}ms` : undefined }}>{text(value)}</div>
          })}
          {chips && <div className="mt-chip-cell" style={{ left: x(P + IW + bodyW), top: y(tops[r]), width: x(chipW), height: y(R) }}>
            {chips[r] !== null && <span className="mt-chip" data-value={String(chips[r])} style={{ transitionDelay: `${r * 120}ms` }}>{text(chips[r])}</span>}
          </div>}
          {extraCol && <div className="mt-cell mt-extra" data-on={extraCol.on} aria-hidden={!extraCol.on || undefined} style={{ left: x(P + IW + bodyW + chipW + 8), top: y(tops[r]), width: x(extraW), height: y(R), transitionDelay: `${r * 90 + 300}ms` }}>{text(extraCol.values[r])}</div>}
        </div>
      })}
      {positions && order && index.map((_, slot) => <div key={'pos' + slot} className="mt-pos" data-hit={slot === hitPosition} style={{ left: 0, top: y(H + slot * R), width: x(P), height: y(R) }}>{slot}</div>)}
      {extraRow && <>
        <div className="mt-idx mt-extra" data-tone={extraRow.tone ?? 'result'} data-on={extraRow.on} style={{ left: x(P), top: y(extraTop), width: x(IW), height: y(R) }}>{extraRow.label}</div>
        {columns.map((_, c) => <div key={c} className="mt-cell mt-extra" data-tone={extraRow.tone ?? 'result'} data-on={extraRow.on} data-nan={extraRow.values[c] === null}
          style={{ left: x(lefts[c]), top: y(extraTop), width: x(widths[c]), height: y(R), transitionDelay: `${c * 90 + 300}ms` }}>{text(extraRow.values[c])}</div>)}
      </>}
      {/* range bands */}
      {rowBand && <div className="mt-band row" style={{ left: x(P), top: y(bandTop(rowBand)), width: x(IW + bodyW), height: y((rowBand.to - rowBand.from) * R) }} />}
      {colBand && <div className="mt-band col" style={{ left: x(lefts[colBand.from]), top: y(H - 6), width: x(lefts[colBand.to - 1] + widths[colBand.to - 1] - lefts[colBand.from]), height: y(rowsShown * R + 6) }} />}
      {rowBand?.end && <div className="mt-end" data-kind={rowBand.end} style={{ left: x(P - 4), top: y(H + rowBand.to * R - 1), width: x(IW + bodyW + 8) }} />}
      {colBand?.end && <div className="mt-end v" data-kind={colBand.end} style={{ left: x(lefts[colBand.to - 1] + widths[colBand.to - 1] - 1), top: y(H - 8), height: y(rowsShown * R + 12) }} />}
    </div>
    {/* Notes and the Series name sit under the body in normal flow, so a long line widens the
        figure instead of spilling past it (FitScene measures the figure). */}
    {(rowBand?.note || colBand?.note) && <div className="mt-notes" style={{ paddingLeft: x(P) }}>
      {rowBand?.note && <span data-kind={rowBand.end}>— {rowBand.note}</span>}
      {colBand?.note && <span data-kind={colBand.end}>| {colBand.note}</span>}
    </div>}
    {name && <p className="frame-name mt-name" style={{ paddingLeft: x(P) }}>Name: {name}</p>}
  </figure>
}
