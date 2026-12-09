import { Fragment, useId, type CSSProperties } from 'react'

/* Lecture 12 · part 12-3. A small SVG stand-in for a Matplotlib figure, drawn from the same values
   the notebook uses. Sizes follow Matplotlib at 100 dpi (figsize in inches × 100 px), the axes box
   sits where pyplot puts it, line styles and markers follow the pyplot names, and ranges are
   auto-scaled with Matplotlib's 5% margin. It is a picture of the result, not a plotting engine. */

export type LineStyle = '-' | '--' | ':' | '-.'
export type Marker = '' | 'o' | 's' | 'd' | '.'
export type PlotLine = {
  x?: readonly number[]; y: readonly number[]
  ls?: LineStyle; marker?: Marker; lw?: number; c?: string
  ms?: number; mew?: number; mfc?: string; mec?: string; label?: string
}
export type PlotBars = {
  labels: readonly string[]; values: readonly number[]; color?: string
  /** plt.barh: names on the y axis, the first one at the bottom. */
  horizontal?: boolean
  /** plt.text at the end of each bar with its value (a space, then the number). */
  valueText?: boolean
  /** Bars side by side in each category, one colour per group (seaborn's hue, dodged). */
  groups?: readonly { name: string; values: readonly number[]; color?: string }[]
}
export type Axes = {
  lines?: readonly PlotLine[]; bars?: PlotBars
  xlim?: readonly [number, number]; ylim?: readonly [number, number]
  /** Category names on the x axis for lines drawn over labels (plt.plot(ages, values)). */
  xcats?: readonly string[]
  /** Title over the legend entries (seaborn puts the hue column name there). */
  legendTitle?: string
  /** A teaching mark on one point (not part of the real output). */
  highlight?: { x: number; y: number; text: string }
  grid?: boolean | 'y'; title?: string; xlabel?: string; ylabel?: string; legend?: boolean
  /** Highlight this axes box (the slot subplot just picked). */
  mark?: boolean
  /** plt.xticks(rotation=45): category names turn, centred under their tick like pyplot. */
  xrot?: number
}
export type Figure = {
  /** figsize in inches; Matplotlib's default is (6.4, 4.8). */
  size?: readonly [number, number]
  face?: string
  /** subplot(rows, cols, …) grid; axes fill it in order. Missing axes leave the slot empty. */
  grid?: readonly [number, number]
  axes: readonly (Axes | null)[]
  /** Subplot margins as fractions of the figure, for plt.tight_layout() (pyplot: .125, .1, .12, .11). */
  margins?: { l: number; r: number; t: number; b: number }
}

const cycle = ['#1f77b4', '#ff7f0e', '#2ca02c', '#d62728']
const named: Record<string, string> = {
  red: '#ff0000', green: '#008000', blue: '#0000ff', black: '#000000', white: '#ffffff', plum: '#dda0dd',
  violet: '#ee82ee', lightgreen: '#90ee90', orange: '#ffa500', gray: '#808080',
}
const paint = (value: string | undefined, fallback: string) => value ? named[value] ?? value : fallback
const PT = 100 / 72   // one point in pixels at 100 dpi

/** Matplotlib-like tick positions: a 1-2-2.5-5 step giving at most about 7 ticks inside [low, high]. */
export function ticks(low: number, high: number, most = 7) {
  const span = high - low || 1
  const raw = span / most
  const power = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map(f => f * power).find(s => span / s <= most) ?? 10 * power
  const out: number[] = []
  for (let v = Math.ceil(low / step - 1e-9) * step; v <= high + 1e-9; v += step) out.push(Math.round(v * 1e6) / 1e6)
  return out
}

function autoRange(values: readonly number[], sticky?: number): [number, number] {
  let low = Math.min(...values), high = Math.max(...values)
  if (sticky !== undefined) { low = Math.min(low, sticky); high = Math.max(high, sticky) }
  const pad = (high - low || 1) * 0.05
  return [sticky !== undefined && low === sticky ? low : low - pad, sticky !== undefined && high === sticky ? high : high + pad]
}

const dash = (ls: LineStyle | undefined, lw: number) => ls === '--' ? `${3.7 * lw} ${1.6 * lw}` : ls === ':' ? `${lw} ${1.65 * lw}` : ls === '-.' ? `${6.4 * lw} ${1.6 * lw} ${lw} ${1.6 * lw}` : undefined
const label = (value: number) => Number.isInteger(value) ? String(value) : String(Math.round(value * 100) / 100)
const decimals = (value: number) => { const text = String(Math.round(value * 1000) / 1000); return text.includes('.') ? text.split('.')[1].length : 0 }

function MarkerShape({ kind, x, y, size, face, edge, width }: { kind: Marker; x: number; y: number; size: number; face: string; edge: string; width: number }) {
  if (!kind) return null
  const r = (kind === '.' ? size * 0.5 : size) / 2
  if (kind === 's') return <rect x={x - r} y={y - r} width={r * 2} height={r * 2} fill={face} stroke={edge} strokeWidth={width} />
  if (kind === 'd') return <path d={`M${x} ${y - r}L${x + r * 0.6} ${y}L${x} ${y + r}L${x - r * 0.6} ${y}Z`} fill={face} stroke={edge} strokeWidth={width} />
  return <circle cx={x} cy={y} r={r} fill={face} stroke={edge} strokeWidth={width} />
}

const font = 17   // tick labels; the figure is shown at 72 px per inch, so about 12 px on screen

function AxesBox({ axes, box, draw }: { axes: Axes; box: { x: number; y: number; w: number; h: number }; draw: string }) {
  const clip = useId()
  const lines = axes.lines ?? []
  const bars = axes.bars
  const xs = lines.flatMap(line => line.x ?? line.y.map((_, i) => i))
  const ys = lines.flatMap(line => line.y)
  const across = Boolean(bars?.horizontal)   // barh: categories on y, values on x
  const categorical = (Boolean(bars) && !across) || Boolean(axes.xcats)
  const names = bars?.labels ?? axes.xcats ?? []
  const barValues = bars ? (bars.groups ? bars.groups.flatMap(group => group.values) : bars.values) : []
  const slots: [number, number] = [-0.6, names.length - 0.4]
  const xRange: [number, number] = axes.xlim ? [...axes.xlim] : across ? autoRange(barValues, 0) : bars ? slots : xs.length ? autoRange(xs) : [0, 1]
  const yRange: [number, number] = axes.ylim ? [...axes.ylim] : across ? slots : bars ? autoRange(barValues, 0) : ys.length ? autoRange(ys) : [0, 1]
  const px = (v: number) => box.x + (v - xRange[0]) / (xRange[1] - xRange[0]) * box.w
  const py = (v: number) => box.y + box.h - (v - yRange[0]) / (yRange[1] - yRange[0]) * box.h
  const xTicks = categorical ? names.map((_, i) => i) : ticks(xRange[0], xRange[1], Math.max(3, Math.round(box.w / (font * 4.2))))
  const yTicks = across ? names.map((_, i) => i) : ticks(yRange[0], yRange[1], Math.max(3, Math.round(box.h / (font * 2.6))))
  /* Matplotlib writes 1e7 above the axis when tick values reach a million, and the ticks as 0.2, 0.4 … */
  const biggest = across ? 0 : Math.max(...yTicks.map(Math.abs))
  const power = biggest >= 1e6 ? Math.floor(Math.log10(biggest)) : 0
  const yLabel = (t: number) => across ? names[t] : power ? (t / 10 ** power).toFixed(Math.max(0, ...yTicks.map(v => decimals(v / 10 ** power)))) : label(t)
  const textWidth = (text: string) => [...text].reduce((w, ch) => w + (/[가-힣]/.test(ch) ? 1 : 0.6), 0) * font
  const slot = categorical ? box.w / (xRange[1] - xRange[0]) : Infinity
  /* Long category names (관람등급) would shrink to an unreadable size in one line, so they break
     before 관람 (or in the middle) into two lines. Real Matplotlib would let them overlap instead. */
  const longest = Math.max(...names.map(name => name.length), 1)
  const wrap = categorical && !axes.xrot && slot * 0.95 / longest < font * 0.8
  const nameLines = names.map(name => {
    if (!wrap || name.length < 4) return [name]
    const at = name.indexOf('관람') > 0 ? name.indexOf('관람') : Math.ceil(name.length / 2)
    return [name.slice(0, at), name.slice(at)]
  })
  const catFont = categorical && !axes.xrot ? Math.min(font, slot * 0.95 / Math.max(...nameLines.flat().map(part => part.length), 1)) : font
  const turn = (axes.xrot ?? 0) * Math.PI / 180
  const turned = (name: string) => [...name].reduce((w, ch) => w + (/[가-힣]/.test(ch) ? 1 : 0.6), 0) * font * Math.sin(turn) + font * Math.cos(turn)
  const xLabelDrop = wrap ? catFont * 1.1 : axes.xrot ? Math.max(0, ...names.map(turned)) - font : 0
  const yLabelX = box.x - 7 - Math.max(font * 0.6, ...yTicks.map(t => textWidth(yLabel(t)))) - font * 0.95
  return <g className="plot-axes" data-mark={axes.mark || undefined}>
    <rect x={box.x} y={box.y} width={box.w} height={box.h} fill="#fff" />
    <clipPath id={clip}><rect x={box.x} y={box.y} width={box.w} height={box.h} /></clipPath>
    {axes.grid && <g className="plot-grid">
      {axes.grid === true && xTicks.map(t => <line key={'gx' + t} x1={px(t)} x2={px(t)} y1={box.y} y2={box.y + box.h} />)}
      {yTicks.map(t => <line key={'gy' + t} x1={box.x} x2={box.x + box.w} y1={py(t)} y2={py(t)} data-soft={axes.grid === 'y' || undefined} />)}
    </g>}
    {bars && across && <g clipPath={`url(#${clip})`}>{bars.values.map((value, i) => {
      const zero = px(0), end = px(value), top = py(i + 0.4), bottom = py(i - 0.4)
      return <rect key={bars.labels[i]} className="plot-bar" data-dir="across" x={Math.min(zero, end)} width={Math.abs(end - zero)} y={top} height={bottom - top}
        fill={paint(bars.color, cycle[0])} style={{ transformOrigin: `${zero}px ${(top + bottom) / 2}px`, animationDelay: `${i * 90}ms` }} data-draw={draw} />
    })}</g>}
    {bars && !across && <g clipPath={`url(#${clip})`}>{(bars.groups ?? [{ name: '', values: bars.values, color: bars.color }]).flatMap((group, g, all) => group.values.map((value, i) => {
      const width = 0.8 / all.length
      const left = px(i - 0.4 + g * width), right = px(i - 0.4 + (g + 1) * width), zero = py(0), top = py(value)
      return <rect key={group.name + bars.labels[i]} className="plot-bar" x={left} width={right - left} y={Math.min(zero, top)} height={Math.abs(zero - top)}
        fill={paint(group.color, cycle[all.length > 1 ? g : 0])} style={{ transformOrigin: `${(left + right) / 2}px ${zero}px`, animationDelay: `${(i * all.length + g) * 90}ms` }} data-draw={draw} />
    }))}</g>}
    <g clipPath={`url(#${clip})`}>{lines.map((line, index) => {
      const lw = (line.lw ?? 1.5) * PT
      const color = paint(line.c, cycle[index % cycle.length])
      const xValues = line.x ?? line.y.map((_, i) => i)
      const points = line.y.map((y, i) => [px(xValues[i]), py(y)] as const)
      const ms = (line.ms ?? 6) * PT
      return <g key={index} className="plot-line" data-draw={draw} style={{ animationDelay: `${index * 160}ms` }}>
        {<polyline points={points.map(p => p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={lw}
          strokeDasharray={dash(line.ls, lw)} strokeLinecap={line.ls === ':' ? 'round' : 'butt'} strokeLinejoin="round" />}
        {line.marker && points.map(([x, y], i) => <MarkerShape key={i} kind={line.marker!} x={x} y={y} size={ms}
          face={paint(line.mfc, color)} edge={paint(line.mec, color)} width={(line.mew ?? 1) * PT} />)}
      </g>
    })}</g>
    <rect x={box.x} y={box.y} width={box.w} height={box.h} fill="none" stroke="#000" strokeWidth={1} className="plot-frame" />
    <g className="plot-ticks" fontSize={font}>
      {xTicks.map(t => px(t) >= box.x - 0.5 && px(t) <= box.x + box.w + 0.5 && <g key={'x' + t}>
        <line x1={px(t)} x2={px(t)} y1={box.y + box.h} y2={box.y + box.h + 4} stroke="#000" />
        {axes.xrot && categorical ? (() => {
          const cy = box.y + box.h + 7 + turned(names[t]) / 2
          return <text x={px(t)} y={cy} textAnchor="middle" dominantBaseline="central" transform={`rotate(${-axes.xrot} ${px(t)} ${cy})`}>{names[t]}</text>
        })() : <text x={px(t)} y={box.y + box.h + 6 + font} textAnchor="middle" fontSize={categorical ? catFont : undefined}>{categorical
          ? nameLines[t].map((part, i) => <tspan key={i} x={px(t)} dy={i ? catFont * 1.1 : 0}>{part}</tspan>)
          : label(t)}</text>}
      </g>)}
      {yTicks.map(t => <g key={'y' + t}>
        <line x1={box.x - 4} x2={box.x} y1={py(t)} y2={py(t)} stroke="#000" />
        <text x={box.x - 7} y={py(t) + font * 0.35} textAnchor="end">{yLabel(t)}</text>
      </g>)}
    </g>
    {bars?.valueText && <g className="plot-bar-text" fontSize={font} data-draw={draw}>{bars.values.map((value, i) => across
      ? <text key={i} x={px(value)} y={py(i)} dx={font * 0.3} dominantBaseline="central" style={{ animationDelay: `${i * 90 + 300}ms` }}>{label(value)}</text>
      : <text key={i} x={px(i)} y={py(value)} dy={-font * 0.3} textAnchor="middle" style={{ animationDelay: `${i * 90 + 300}ms` }}>{label(value)}</text>)}</g>}
    {power > 0 && <text className="plot-offset" x={box.x} y={box.y - 5} fontSize={font} textAnchor="start">1e{power}</text>}
    {axes.highlight && <g className="plot-highlight">
      <circle cx={px(axes.highlight.x)} cy={py(axes.highlight.y)} r={9} />
      <text x={px(axes.highlight.x) + 13} y={py(axes.highlight.y) + 5} fontSize={font}>{axes.highlight.text}</text>
    </g>}
    {axes.title && <text className="plot-title" x={box.x + box.w / 2} y={box.y - 10} textAnchor="middle" fontSize={font * 1.18}>{axes.title}</text>}
    {axes.xlabel && <text className="plot-label" x={box.x + box.w / 2} y={box.y + box.h + 10 + font * 2.25 + xLabelDrop} textAnchor="middle" fontSize={font * 1.06}>{axes.xlabel}</text>}
    {axes.ylabel && <text className="plot-label" x={yLabelX} y={box.y + box.h / 2} textAnchor="middle" fontSize={font * 1.06}
      transform={`rotate(-90 ${yLabelX} ${box.y + box.h / 2})`}>{axes.ylabel}</text>}
    {axes.legend && bars?.groups && <g className="plot-legend">
      <rect x={box.x + box.w - font * 5.6} y={box.y + 8} width={font * 5.2} height={(bars.groups.length + (axes.legendTitle ? 1 : 0)) * font * 1.35 + 10} rx={3} fill="#fff" fillOpacity={0.85} stroke="#ccc" />
      {axes.legendTitle && <text x={box.x + box.w - font * 3} y={box.y + 13 + font * 0.8} fontSize={font} textAnchor="middle">{axes.legendTitle}</text>}
      {bars.groups.map((group, g) => <g key={group.name} transform={`translate(${box.x + box.w - font * 5} ${box.y + 13 + font * 0.68 + (g + (axes.legendTitle ? 1 : 0)) * font * 1.35})`}>
        <rect x={0} y={-font * 0.4} width={font * 1.2} height={font * 0.8} fill={paint(group.color, cycle[g])} />
        <text x={font * 1.6} y={font * 0.35} fontSize={font}>{group.name}</text>
      </g>)}
    </g>}
    {axes.legend && lines.some(line => line.label) && <g className="plot-legend">
      <rect x={box.x + 8} y={box.y + 8} width={font * 4.6} height={lines.length * font * 1.35 + 10} rx={3} fill="#fff" fillOpacity={0.85} stroke="#ccc" />
      {lines.map((line, index) => line.label && <g key={line.label} transform={`translate(${box.x + 16} ${box.y + 13 + font * 0.68 + index * font * 1.35})`}>
        <line x1={0} x2={24} y1={0} y2={0} stroke={paint(line.c, cycle[index % cycle.length])} strokeWidth={(line.lw ?? 1.5) * PT} strokeDasharray={dash(line.ls, (line.lw ?? 1.5) * PT)} />
        {line.marker && <MarkerShape kind={line.marker} x={12} y={0} size={Math.min((line.ms ?? 6) * PT, 10)} face={paint(line.mfc, paint(line.c, cycle[index % cycle.length]))} edge={paint(line.mec, paint(line.c, cycle[index % cycle.length]))} width={1} />}
        <text x={30} y={font * 0.35} fontSize={font}>{line.label}</text>
      </g>)}
    </g>}
  </g>
}

/** One pyplot figure: the canvas (figsize, facecolor) and its axes in a subplot grid. */
export function PlotFigure({ figure, caption, draw = 'on', empty = false, className = '' }: {
  figure: Figure; caption?: string
  /** 'on' draws lines and bars with a short reveal; 'still' shows them at once; 'off' hides them. */
  draw?: 'on' | 'still' | 'off'
  /** A blank canvas: the figure exists but nothing is on it yet (or it was already closed). */
  empty?: boolean
  className?: string
}) {
  const [w, h] = (figure.size ?? [6.4, 4.8]).map(v => v * 100)
  const [rows, cols] = figure.grid ?? [1, 1]
  /* pyplot's default subplot parameters: left .125, right .9, bottom .11, top .88, wspace/hspace .2 */
  const m = figure.margins ?? { l: 0.125, r: 0.1, t: 0.12, b: 0.11 }
  const left = m.l * w, right = (1 - m.r) * w, bottom = (1 - m.b) * h, top = m.t * h
  const cellW = (right - left) / (cols + 0.2 * (cols - 1)), cellH = (bottom - top) / (rows + 0.2 * (rows - 1))
  const boxes = Array.from({ length: rows * cols }, (_, i) => ({
    x: left + (i % cols) * cellW * 1.2, y: top + Math.floor(i / cols) * cellH * 1.2, w: cellW, h: cellH,
  }))
  /* Room for tick labels and axis names outside the axes, so small figures still show them.
     Figures with tight_layout margins already keep that room inside the canvas. */
  const pad = figure.margins ? { l: 6, r: 6, t: 6, b: 6 } : { l: 90, r: 16, t: 34, b: 74 }
  const view = `${-pad.l} ${-pad.t} ${w + pad.l + pad.r} ${h + pad.t + pad.b}`
  return <figure className={'plot-figure ' + className} data-empty={empty || undefined} style={{ '--plot-w': `${(w + pad.l + pad.r) * 0.72}px` } as CSSProperties}>
    <svg viewBox={view} role="img" aria-label={caption ?? 'Matplotlib 그래프'} style={{ aspectRatio: `${w + pad.l + pad.r} / ${h + pad.t + pad.b}` }}>
      <rect className="plot-canvas" x={-pad.l} y={-pad.t} width={w + pad.l + pad.r} height={h + pad.t + pad.b} fill={paint(figure.face, '#ffffff')} />
      {!empty && boxes.map((box, i) => {
        const axes = figure.axes[i]
        return <Fragment key={i}>{axes
          ? <AxesBox axes={axes} box={box} draw={draw} />
          : figure.grid && <rect className="plot-slot" x={box.x} y={box.y} width={box.w} height={box.h} />}</Fragment>
      })}
    </svg>
    {caption && <figcaption>{caption}</figcaption>}
  </figure>
}
