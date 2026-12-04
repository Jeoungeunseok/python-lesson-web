import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Icon, type IconName } from './icons'

/* A small isometric scene kit for the lesson stage.
   World units are floor cells (x to the lower right, y to the lower left, z up).
   Data moves along routes with SMIL, so the frame can pause every svg at once. */

export type Tone = 'slate' | 'blue' | 'indigo' | 'teal' | 'amber'
export type NodeState = 'active' | 'idle' | 'ghost' | 'hidden'
export type PacketTone = 'data' | 'result' | 'unknown' | 'error' | 'person'
type Point = readonly [number, number]
type Box = [number, number, number, number]

const U = 24
const C = Math.sqrt(3) / 2
export const GAP = 0.3
export const ARROW = 0.35

export function project(x: number, y: number, z = 0): Point {
  return [(x - y) * C * U, (x + y) * U / 2 - z * U]
}
const fmt = (n: number) => Number(n.toFixed(1))
const pointList = (list: readonly Point[]) => list.map(([a, b]) => fmt(a) + ',' + fmt(b)).join(' ')

type SceneInterval = { cycle: number; start: number; end: number }

export function pulseStyle({ cycle, start, end }: SceneInterval): CSSProperties {
  const hold = fmt((end - start) * 100) + '%'
  return {
    '--pulse-cycle': cycle + 's',
    '--pulse-delay': start * cycle + 's',
    '--pulse-ease': `linear(1 0%, 1 ${hold}, 0 ${hold}, 0 100%)`,
  } as CSSProperties
}

export type BlockSpec = {
  id: string
  x: number
  y: number
  /** Height of the surface the block stands on (keys on a keyboard). */
  z?: number
  w?: number
  d?: number
  h?: number
  kind?: 'box' | 'file' | 'tray' | 'cylinder' | 'pad' | 'post'
  tone: Tone
  label?: string
  sub?: string
  icon?: IconName
  slots?: number
  filled?: number
  state?: NodeState
  pulse?: SceneInterval
}

export type RouteSpec = { id: string; from: string; to: string; via?: 'x' | 'y'; state?: NodeState; warn?: boolean }

export type PacketSpec = {
  route: string
  tone: PacketTone
  cycle: number
  start: number
  end: number
  once?: boolean
  /** Stop at this fraction of the route instead of entering the next block. */
  hold?: number
  /** Custom stops: path fractions and the cycle fractions at which they are reached. */
  keys?: { times: readonly number[]; points: readonly number[] }
  still?: number
}

export type BubbleSpec = {
  id: string
  at: string
  side?: 'top' | 'bottom' | 'left' | 'right'
  text: ReactNode
  tone?: 'plain' | 'warn' | 'good' | 'info'
  state?: NodeState
  width?: number
  blink?: SceneInterval
}

export type SceneSpec = { blocks: readonly BlockSpec[]; routes?: readonly RouteSpec[]; packets?: readonly PacketSpec[]; bubbles?: readonly BubbleSpec[] }

const size = (block: BlockSpec) => {
  const kind = block.kind ?? 'box'
  const defaults = { box: [2.6, 2.6, 1.6], file: [2.6, 1.9, 0.5], tray: [3, 1.8, 0.45], cylinder: [2, 2, 1.4], pad: [1.5, 1.5, 0.4], post: [0.6, 0.6, 1.2] }[kind]
  return { hw: (block.w ?? defaults[0]) / 2, hd: (block.d ?? defaults[1]) / 2, h: block.h ?? defaults[2], kind }
}

function blockBox(block: BlockSpec): Box {
  const { hw, hd, h } = size(block)
  const corners = [project(-hw, -hd, h), project(hw, -hd, 0), project(-hw, hd, 0), project(hw, hd, 0), project(-hw, hd, h), project(hw, -hd, h)]
  const [px, py] = project(block.x, block.y, block.z ?? 0)
  const xs = corners.map(([a]) => a + px)
  const ys = corners.map(([, b]) => b + py)
  const extra = block.sub || block.kind === 'tray' || block.kind === 'file' ? 30 : 0
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys) + extra]
}

function routePoints(route: RouteSpec, blocks: Map<string, BlockSpec>): Point[] {
  const a = blocks.get(route.from)
  const b = blocks.get(route.to)
  if (!a || !b) return []
  const sa = size(a)
  const sb = size(b)
  const world: [number, number][] = [[a.x, a.y]]
  if (a.x !== b.x && a.y !== b.y) world.push(route.via === 'y' ? [a.x, b.y] : [b.x, a.y])
  world.push([b.x, b.y])
  const step = (from: [number, number], to: [number, number]) => [Math.sign(to[0] - from[0]), Math.sign(to[1] - from[1])]
  const [fx, fy] = step(world[0], world[1])
  world[0] = [a.x + fx * (sa.hw + GAP), a.y + fy * (sa.hd + GAP)]
  const last = world.length - 1
  const [lx, ly] = step(world[last - 1], world[last])
  world[last] = [b.x - lx * (sb.hw + GAP + ARROW), b.y - ly * (sb.hd + GAP + ARROW)]
  return world.map(([x, y]) => project(x, y))
}

function pointAt(points: readonly Point[], fraction: number): Point {
  const lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]))
  let left = lengths.reduce((t, l) => t + l, 0) * fraction
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i] || i === lengths.length - 1) {
      const t = lengths[i] ? Math.min(1, left / lengths[i]) : 0
      return [points[i][0] + (points[i + 1][0] - points[i][0]) * t, points[i][1] + (points[i + 1][1] - points[i][1]) * t]
    }
    left -= lengths[i]
  }
  return points[0]
}

function bubbleAnchor(box: Box, side: BubbleSpec['side']): Point {
  const cx = (box[0] + box[2]) / 2
  const cy = (box[1] + box[3]) / 2
  if (side === 'bottom') return [cx, box[3] + 6]
  if (side === 'left') return [box[0] - 6, cy]
  if (side === 'right') return [box[2] + 6, cy]
  return [cx, box[1] - 6]
}

function bubbleBox(anchor: Point, side: BubbleSpec['side'], width: number): Box {
  const [x, y] = anchor
  const height = side === 'left' || side === 'right' ? 44 : 56
  if (side === 'bottom') return [x - width / 2, y, x + width / 2, y + height]
  if (side === 'left') return [x - width, y - height / 2, x, y + height / 2]
  if (side === 'right') return [x, y - height / 2, x + width, y + height / 2]
  return [x - width / 2, y - height, x + width / 2, y]
}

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

function useNarrow(threshold: number) {
  const ref = useRef<HTMLDivElement>(null)
  const [narrow, setNarrow] = useState(false)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setNarrow(entry.contentRect.width < threshold))
    observer.observe(element)
    return () => observer.disconnect()
  }, [threshold])
  return [ref, narrow] as const
}

function Block({ block }: { block: BlockSpec }) {
  const { hw, hd, h, kind } = size(block)
  const [px, py] = project(block.x, block.y, block.z ?? 0)
  const state = block.state ?? 'idle'
  const glow = [project(-hw - 0.45, -hd - 0.45), project(hw + 0.45, -hd - 0.45), project(hw + 0.45, hd + 0.45), project(-hw - 0.45, hd + 0.45)]
  const top = [project(-hw, -hd, h), project(hw, -hd, h), project(hw, hd, h), project(-hw, hd, h)]
  const left = [project(-hw, hd, 0), project(hw, hd, 0), project(hw, hd, h), project(-hw, hd, h)]
  const right = [project(hw, -hd, 0), project(hw, hd, 0), project(hw, hd, h), project(hw, -hd, h)]
  const [tx, ty] = project(0, 0, h)
  const slots = block.slots ?? 0
  const tall = kind === 'box' || kind === 'cylinder'
  const flat = kind === 'tray' || kind === 'file'
  const front = project(0, hd, 0)[1] + hw * U / 2
  const labelY = flat ? front + 16 : ty + (block.icon && tall ? 11 : 5)
  const subY = flat ? labelY + 14 : front + 15
  let body: ReactNode
  if (kind === 'cylinder') {
    const rx = hw * U * Math.sqrt(1.5)
    const ry = hw * U * Math.SQRT1_2
    body = <>
      <path className="face left" d={`M${fmt(-rx)} ${fmt(-h * U)} L${fmt(-rx)} 0 A${fmt(rx)} ${fmt(ry)} 0 0 0 ${fmt(rx)} 0 L${fmt(rx)} ${fmt(-h * U)} Z`} />
      <ellipse className="face top" cx="0" cy={fmt(-h * U)} rx={fmt(rx)} ry={fmt(ry)} />
    </>
  } else {
    body = <>
      <polygon className="face left" points={pointList(left)} />
      <polygon className="face right" points={pointList(right)} />
      <polygon className="face top" points={pointList(top)} />
    </>
  }
  return <g className="iso-node" data-state={state} data-tone={block.tone} data-pulse={block.pulse ? '' : undefined}
    style={{ transform: `translate(${fmt(px)}px, ${fmt(py)}px)`, ...(block.pulse && pulseStyle(block.pulse)) }}>
    <polygon className="iso-glow" points={pointList(glow)} />
    <g className="iso-body">
      {body}
      {kind === 'file' && !block.icon && [-0.35, 0, 0.35].map(offset => <polyline key={offset} className="file-line" points={pointList([project(-hw + 0.35, offset, h), project(hw - 0.5, offset, h)])} />)}
      {kind === 'tray' && Array.from({ length: slots }, (_, index) => {
        const cx = -hw + (2 * hw) * (index + 0.5) / slots
        const sw = Math.min(0.42, hw / slots - 0.12)
        const sd = hd - 0.3
        return <polygon key={index} className="slot" data-filled={index < (block.filled ?? 0)}
          points={pointList([project(cx - sw, -sd, h), project(cx + sw, -sd, h), project(cx + sw, sd, h), project(cx - sw, sd, h)])} />
      })}
      {block.icon && tall && <svg x={tx - 10} y={ty - 24} width="20" height="20" viewBox="0 0 24 24" className="iso-icon"><Icon name={block.icon} size={24} /></svg>}
      {block.icon && kind === 'file' && <svg x={tx - 10} y={ty - 10} width="20" height="20" viewBox="0 0 24 24" className="iso-icon"><Icon name={block.icon} size={24} /></svg>}
      {block.label && <text className="iso-label" data-flat={flat || kind === 'post'} x={fmt(tx)} y={fmt(labelY)} textAnchor="middle">{block.label}</text>}
      {block.sub && <text className="iso-sub" x={fmt(tx)} y={fmt(subY)} textAnchor="middle">{block.sub}</text>}
    </g>
  </g>
}

function blinkAttrs(cycle: number, start: number, end: number) {
  const s = Math.min(Math.max(start, 0.001), 0.99)
  const e = Math.min(Math.max(end, s + 0.01), 0.999)
  return { attributeName: 'opacity', dur: cycle + 's', repeatCount: 'indefinite', values: '0;0;1;1;0;0', keyTimes: [0, s, s + 0.004, e - 0.004, e, 1].map(n => fmt(n * 1000) / 1000).join(';') }
}

function Packet({ packet, points, reduced }: { packet: PacketSpec; points: readonly Point[]; reduced: boolean }) {
  const motion = useRef<SVGAnimationElement>(null)
  const fade = useRef<SVGAnimationElement>(null)
  useEffect(() => {
    if (!packet.once || reduced) return
    motion.current?.beginElement()
    fade.current?.beginElement()
  }, [packet.once, reduced])
  const d = 'M' + points.map(([a, b]) => fmt(a) + ' ' + fmt(b)).join(' L')
  const shape = <>
    <circle r="5.2" />
    {packet.tone === 'error' && <path d="M-2.4 -2.4 L2.4 2.4 M2.4 -2.4 L-2.4 2.4" className="packet-x" />}
  </>
  if (reduced) {
    const [x, y] = pointAt(points, packet.still ?? packet.hold ?? 0.5)
    return <g className="iso-packet" data-tone={packet.tone} transform={`translate(${fmt(x)} ${fmt(y)})`}>{shape}</g>
  }
  const s = Math.min(Math.max(packet.start, 0.001), 0.98)
  const e = Math.min(Math.max(packet.end, s + 0.01), 0.995)
  const to = packet.hold ?? 1
  const times = packet.keys ? packet.keys.times : [0, s, e, 1]
  const keyPoints = packet.keys ? packet.keys.points : [0, 0, to, to]
  const opacity = packet.hold !== undefined || packet.keys
    ? { values: '0;0;1;1', keyTimes: [0, s, s + 0.004, 1] }
    : { values: '0;0;1;1;0;0', keyTimes: [0, s, s + 0.004, e - 0.004, e, 1] }
  const timing = { dur: packet.cycle + 's', repeatCount: packet.once ? '1' : 'indefinite', begin: packet.once ? 'indefinite' : undefined }
  return <g className="iso-packet" data-tone={packet.tone} opacity="0">
    {shape}
    <animateMotion ref={motion} {...timing} calcMode="linear" path={d}
      keyTimes={times.map(n => fmt(n * 1000) / 1000).join(';')} keyPoints={keyPoints.map(n => fmt(n * 1000) / 1000).join(';')} />
    <animate ref={fade} {...timing} attributeName="opacity" values={opacity.values} keyTimes={opacity.keyTimes.map(n => fmt(n * 1000) / 1000).join(';')} />
  </g>
}

/* On narrow stages a left-to-right pipeline is turned into a top-to-bottom one:
   the floor is rotated a quarter turn and bubbles move beside their blocks. */
function rotateScene(spec: SceneSpec): SceneSpec {
  const blocks = spec.blocks.map(block => {
    const { hw, hd } = size(block)
    return { ...block, x: -block.y, y: block.x, w: hd * 2, d: hw * 2 }
  })
  const xs = blocks.map(block => project(block.x, block.y)[0])
  const middle = (Math.min(...xs) + Math.max(...xs)) / 2
  const sideOf = new Map(blocks.map(block => [block.id, project(block.x, block.y)[0] >= middle ? 'right' as const : 'left' as const]))
  return {
    blocks,
    routes: spec.routes?.map(route => ({ ...route, via: route.via === 'x' ? 'y' : route.via === 'y' ? 'x' : undefined })),
    packets: spec.packets,
    bubbles: spec.bubbles?.map(bubble => ({ ...bubble, side: sideOf.get(bubble.at) ?? bubble.side })),
  }
}

export function IsoScene({ build: source, step, steps, label, narrowAt = 520, frame = 'all', rotate = false }: {
  build: (narrow: boolean, step: number) => SceneSpec
  step: number
  steps: number
  label: string
  narrowAt?: number
  /** 'all' keeps one frame for every scene; 'step' fits the frame to the current scene. */
  frame?: 'all' | 'step'
  rotate?: boolean | ((step: number) => boolean)
}) {
  const [wrapper, narrow] = useNarrow(narrowAt)
  const turns = (index: number) => typeof rotate === 'function' ? rotate(index) : rotate
  const build = (isNarrow: boolean, index: number) => isNarrow && turns(index) ? rotateScene(source(isNarrow, index)) : source(isNarrow, index)
  const reduced = useReducedMotion()
  const marker = useId().replace(/:/g, '')
  const scene = build(narrow, step)

  const viewBox = useMemo(() => {
    const boxes: Box[] = []
    for (let s = 0; s < steps; s++) {
      if (frame === 'step' && s !== step) continue
      const spec = build(narrow, s)
      const map = new Map(spec.blocks.map(block => [block.id, block]))
      for (const block of spec.blocks) if (frame === 'all' || block.state !== 'hidden') boxes.push(blockBox(block))
      /* Bent routes can turn outside every block, so their corners count toward the frame too. */
      for (const route of spec.routes ?? []) {
        if (frame === 'step' && route.state === 'hidden') continue
        for (const [px, py] of routePoints(route, map)) boxes.push([px - 7, py - 7, px + 7, py + 7])
      }
      for (const bubble of narrow ? [] : spec.bubbles ?? []) {
        if (frame === 'step' && bubble.state === 'hidden') continue
        const block = map.get(bubble.at)
        if (block) boxes.push(bubbleBox(bubbleAnchor(blockBox(block), bubble.side), bubble.side, bubble.width ?? 130))
      }
    }
    const pad = 10
    const minX = Math.min(...boxes.map(b => b[0])) - pad
    const minY = Math.min(...boxes.map(b => b[1])) - pad
    const maxX = Math.max(...boxes.map(b => b[2])) + pad
    const maxY = Math.max(...boxes.map(b => b[3])) + pad
    return [fmt(minX), fmt(minY), fmt(maxX - minX), fmt(maxY - minY)]
  }, [source, rotate, narrow, steps, frame, step])

  const blockMap = new Map(scene.blocks.map(block => [block.id, block]))
  const routes = (scene.routes ?? []).map(route => ({ route, points: routePoints(route, blockMap) }))
  const routeMap = new Map(routes.map(({ route, points }) => [route.id, { route, points }]))
  const ordered = [...scene.blocks].sort((a, b) => ((a.z ?? 0) * 100 + a.x + a.y) - ((b.z ?? 0) * 100 + b.x + b.y))

  return <div className="iso-wrap" ref={wrapper}>
    <svg className="iso-svg" viewBox={viewBox.join(' ')} role="img" aria-label={label} style={{ aspectRatio: viewBox[2] + ' / ' + viewBox[3], width: `min(100%, ${Math.round(viewBox[2] * 1.5)}px)` }}>
      <defs>
        <marker id={marker} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" className="iso-arrow" />
        </marker>
      </defs>
      {routes.map(({ route, points }) => <polyline key={route.id} className="iso-route" data-state={route.state ?? 'idle'} data-warn={route.warn}
        points={pointList(points)} markerEnd={`url(#${marker})`} />)}
      {(scene.packets ?? []).map((packet, index) => {
        const target = routeMap.get(packet.route)
        if (!target || target.points.length < 2) return null
        const state = target.route.state ?? 'idle'
        if (state === 'ghost' || state === 'hidden') return null
        return <Packet key={packet.route + index + packet.tone + packet.start} packet={packet} points={target.points} reduced={reduced} />
      })}
      {ordered.map(block => <Block key={block.id} block={block} />)}
      {!narrow && (scene.bubbles ?? []).map(bubble => {
        const block = blockMap.get(bubble.at)
        if (!block || (bubble.blink && reduced)) return null
        const [ax, ay] = bubbleAnchor(blockBox(block), bubble.side)
        return <g key={bubble.id} className="iso-bubble-layer" data-state={bubble.state ?? 'active'}
          data-pulse={block.pulse ? '' : undefined} style={block.pulse && pulseStyle(block.pulse)}>
          {bubble.blink && !reduced && (bubble.state ?? 'active') === 'active' && <animate {...blinkAttrs(bubble.blink.cycle, bubble.blink.start, bubble.blink.end)} />}
          <foreignObject x={fmt(ax - 150)} y={fmt(ay - 110)} width="300" height="220">
            <div className="iso-bubble-box">
              <div className="iso-bubble-anchor" data-side={bubble.side ?? 'top'}>
                <span className="iso-bubble" data-tone={bubble.tone ?? 'plain'} style={{ maxWidth: (bubble.width ?? 130) + 'px' }}>{bubble.text}</span>
              </div>
            </div>
          </foreignObject>
        </g>
      })}
    </svg>
    {narrow && <ul className="iso-notes">
      {(scene.bubbles ?? []).filter(bubble => (bubble.state ?? 'active') === 'active').map(bubble => {
        const block = blockMap.get(bubble.at)
        return <li key={bubble.id} data-tone={bubble.tone ?? 'plain'}
          data-pulse={block?.pulse ? '' : undefined} style={block?.pulse && pulseStyle(block.pulse)}>
          {block?.label && <span className="note-at">{block.label}</span>}{bubble.text}
        </li>
      })}
    </ul>}
  </div>
}

export type Metric = { label: string; value: string; icon?: IconName; tone?: 'good' | 'warn' | 'info' }

export function MetricRow({ metrics }: { metrics: readonly Metric[] }) {
  return <dl className="metric-row">
    {metrics.map(({ label, value, icon, tone }) => <div className="metric-card" data-tone={tone} key={label + value}>
      <dt>{icon && <Icon name={icon} size={13} />}{label}</dt>
      <dd>{value}</dd>
    </div>)}
  </dl>
}

export type LegendItem = { tone: PacketTone; label: string }

export function Legend({ items }: { items: readonly LegendItem[] }) {
  return <ul className="iso-legend" aria-label="움직이는 점의 뜻">
    {items.map(({ tone, label }) => <li key={tone + label}><span className="legend-dot" data-tone={tone} aria-hidden="true" />{label}</li>)}
  </ul>
}
