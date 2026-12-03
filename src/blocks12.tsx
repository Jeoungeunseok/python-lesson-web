import type { ReactNode } from 'react'
import { IsoScene, Legend, MetricRow, type BlockSpec, type BubbleSpec, type Metric, type PacketSpec, type PacketTone, type RouteSpec, type SceneSpec } from './iso'
import { Cell, Note, useBeat } from './flow'
import type { IconName } from './icons'

/* Block-flow scenes for lecture 12 part 12-2: the lecture 00 isometric blocks show where data
   goes (file → tool → result), with three metric cards above and a short cell below. Used for
   scenes where the flow matters; scenes about rows and columns use the moving tables. */

export type FlowBlock = Omit<BlockSpec, 'state' | 'x' | 'y'> & { x: number; y: number; from?: number }
export type FlowRoute = [from: string, to: string, tone?: PacketTone, via?: 'x' | 'y']

export type BlockFlowSpec = {
  metrics: Metric[]
  blocks: FlowBlock[]
  routes: FlowRoute[]
  bubbles?: BubbleSpec[]
  cell: string[]
  out?: string[]
  /** Cell lines lit at each beat, and the beat each block appears at (`from`). */
  beats?: number
  marks?: number[][]
  outFrom?: number
  note: ReactNode
  tone?: 'warn' | 'info' | 'good'
  legend?: [PacketTone, string][]
}

export const box = (id: string, x: number, y: number, label: string, sub = '', icon?: IconName, tone: BlockSpec['tone'] = 'blue', from = 0): FlowBlock => ({ id, x, y, h: 1.3, tone, icon, label, sub, from })
export const tray = (id: string, x: number, y: number, label: string, sub = '', slots = 4, tone: BlockSpec['tone'] = 'slate', from = 0): FlowBlock => ({ id, kind: 'tray', x, y, slots, filled: slots, tone, label, sub, from })
export const file = (id: string, x: number, y: number, label: string, sub = '', tone: BlockSpec['tone'] = 'slate', from = 0): FlowBlock => ({ id, kind: 'file', x, y, tone, label, sub, from })
export const pad = (id: string, x: number, y: number, label: string, sub = '', tone: BlockSpec['tone'] = 'teal', from = 0): FlowBlock => ({ id, kind: 'pad', x, y, tone, label, sub, from })

type DiagramSpec = Pick<BlockFlowSpec, 'blocks' | 'routes' | 'bubbles' | 'beats'>

function build(spec: DiagramSpec, once: boolean) {
  const firstShown = new Map(spec.blocks.map(block => [block.id, block.from ?? 0]))
  return (_narrow: boolean, step: number): SceneSpec => {
    const shown = new Set(spec.blocks.filter(block => (block.from ?? 0) <= step).map(block => block.id))
    const blocks: BlockSpec[] = spec.blocks.map(({ from = 0, ...block }) => ({ ...block, x: block.x * 1.2, y: block.y * 1.2, state: from <= step ? 'active' : 'hidden' }))
    const live = spec.routes.filter(([from, to]) => shown.has(from) && shown.has(to))
    const routes: RouteSpec[] = live.map(([from, to, , via]) => ({ id: from + '-' + to, from, to, via }))
    const moving = once ? live.filter(([from, to]) => Math.max(1, firstShown.get(from) ?? 0, firstShown.get(to) ?? 0) === step) : live
    const packets: PacketSpec[] = moving.map(([from, to, tone], index) => {
      const start = 0.03 + (index % 6) * 0.11
      return { route: from + '-' + to, tone: tone ?? 'data', cycle: once ? 1.9 : 5, start, end: start + 0.3, once }
    })
    return { blocks, routes, packets, bubbles: spec.bubbles?.filter(bubble => shown.has(bubble.at)) }
  }
}

export function BlockFlowDiagram({ spec, label, step, once = false, rotate = false }: {
  spec: DiagramSpec; label: string; step: number; once?: boolean; rotate?: boolean
}) {
  return <div className="block-iso"><IsoScene build={build(spec, once)} step={step} steps={spec.beats ?? 1}
    frame="all" narrowAt={rotate ? 440 : 300} rotate={rotate} label={label} /></div>
}

export function BlockFlow({ spec, label }: { spec: BlockFlowSpec; label: string }) {
  const steps = spec.beats ?? 1
  const [beat, ref] = useBeat(steps, 2600)
  const mark = spec.marks ? spec.marks[beat] ?? [] : []
  const showOut = spec.out && beat >= (spec.outFrom ?? 0)
  return <div className="block-scene" ref={ref}>
    <MetricRow metrics={spec.metrics} />
    <BlockFlowDiagram spec={spec} step={beat} label={label} />
    <div className="block-side">
      <Cell n={1} lines={spec.cell} mark={mark} out={spec.out ? (showOut ? spec.out : spec.out.map(() => ' ')) : undefined} on />
      <Note tone={spec.tone ?? 'info'}>{spec.note}</Note>
    </div>
    {spec.legend && <Legend items={spec.legend.map(([tone, text]) => ({ tone, label: text }))} />}
  </div>
}
