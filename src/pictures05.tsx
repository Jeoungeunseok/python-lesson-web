import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { VarBox } from './parts'
import { Printout } from './pictures02'
import type { Step } from './operators03'

/* Lecture 05 · 리스트와 튜플 (2026-12-22). One picture for the whole lecture: a freight train.
   The name tag is the engine, every value rides in one numbered car. A list has wheels, a tuple
   has a padlock on every car, a string is a letter written on paper. When a car is added, taken
   out or sorted it really moves to its new place. */

export type Car = { id: string; t: string; num?: boolean; cells?: readonly string[] }
export type TrainView = {
  /** Name tags; two names on one train = the same list. */
  names?: readonly string[]
  kind?: 'list' | 'tuple' | 'str'
  cars: readonly Car[]
  /** Highlighted now / found / wrong / faded cars. */
  on?: readonly number[]; good?: readonly number[]; bad?: readonly number[]; dim?: readonly number[]
  /** A number that has no car, drawn as an empty place behind the train. '?' = not made yet. */
  missing?: string
  /** Negative numbers under the cars. */
  neg?: boolean
  /** Hide the car numbers. */
  plain?: boolean
  /** Knife marks: [start, end]. */
  cut?: readonly [number, number]
  /** Stack the cars from top to bottom (one expense per line). */
  tall?: boolean
  /** One cell inside a car: [car, cell]. */
  cell?: readonly [number, number]
  /** The name now holds None instead of a train. */
  none?: boolean
  /** A short remark beside the train. */
  note?: string
  /** Lecture 06: the inspector stands over this car; the car count means he has walked off the end. */
  walk?: number
}
export type Box = { name: string; value: string; kind?: string; on?: boolean; ghost?: boolean }
export type View = { trains: readonly TrainView[]; boxes?: readonly Box[]; hand?: string; bin?: string }
export type Beat = Step & Partial<View> & { say?: string | readonly string[] }
export type Example = { label: string; start: View; beats: readonly Beat[] }

/** The view after `beat` presses: each press replaces only the parts it names. */
export function viewAt(example: Example, beat: number): View & { out: string[] } {
  const out: string[] = []
  let view = example.start
  example.beats.slice(0, beat).forEach(({ trains, boxes, hand, bin, say }) => {
    view = { trains: trains ?? view.trains, boxes: boxes ?? view.boxes, hand: hand ?? view.hand, bin: bin ?? view.bin }
    if (say !== undefined) out.push(...(typeof say === 'string' ? [say] : say))
  })
  return { ...view, out }
}

const Lock = () => <svg className="c5-lock" viewBox="0 0 14 16" aria-hidden="true">
  <path d="M4 7 V5 a3 3 0 0 1 6 0 V7" fill="none" stroke="#152441" strokeWidth="1.8" />
  <rect x="2" y="7" width="10" height="8" rx="2" fill="#f0c04d" stroke="#152441" strokeWidth="1.5" />
</svg>

/** Lecture 06 · for = an inspector walking along the train, holding what is in the car he opened. */
export const Inspector = ({ done }: { done?: boolean }) => <svg className="c6-walker" data-done={done || undefined} viewBox="0 0 30 34" aria-hidden="true">
  <path d="M7 33 V24 q0 -7 8 -7 q8 0 8 7 V33 z" fill="#4156cc" stroke="#152441" strokeWidth="1.8" strokeLinejoin="round" />
  <circle cx="15" cy="11" r="6" fill="#fbe3cf" stroke="#152441" strokeWidth="1.8" />
  <path d="M8 9 q0 -7 7 -7 q7 0 7 7 h3" fill="#f0c04d" stroke="#152441" strokeWidth="1.8" strokeLinejoin="round" />
</svg>

/** Slides cars from their old place to the new one (added cars roll in from the right). */
function useCarMoves() {
  const ref = useRef<HTMLOListElement>(null)
  const places = useRef<Map<string, readonly [number, number]>>(undefined)
  useLayoutEffect(() => {
    const list = ref.current
    if (!list) return
    const before = places.current
    const now = new Map<string, readonly [number, number]>()
    const still = list.closest('.fit-ghost, .stage-held') || matchMedia('(prefers-reduced-motion: reduce)').matches
    list.querySelectorAll<HTMLElement>('[data-car]').forEach(car => {
      const id = car.dataset.car!
      const place = [car.offsetLeft, car.offsetTop] as const
      now.set(id, place)
      if (!before || still) return
      const old = before.get(id)
      if (!old) car.animate([{ opacity: 0, transform: 'translateX(46px)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'ease-out' })
      else if (old[0] !== place[0] || old[1] !== place[1])
        car.animate([{ transform: `translate(${old[0] - place[0]}px, ${old[1] - place[1]}px)` }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.3,.6,.4,1)' })
    })
    places.current = now
  })
  return ref
}

export function Train({ names = [], kind = 'list', cars, on = [], good = [], bad = [], dim = [], missing, neg, plain, cut, tall, cell, none, note, walk }: TrainView) {
  const ref = useCarMoves()
  const stateOf = (index: number) => bad.includes(index) ? 'bad' : good.includes(index) ? 'good' : on.includes(index) ? 'on' : dim.includes(index) ? 'dim' : undefined
  const kindName = kind === 'tuple' ? '튜플' : kind === 'str' ? '문자열' : '리스트'
  return <div className="c5-train" data-kind={kind} data-tall={tall || undefined} data-walk={walk !== undefined || undefined} role="img"
    aria-label={`${names.join(', ') || '새 값'} · ${none ? 'None' : `${kindName} ${cars.length}칸: ${cars.map(car => car.cells?.join(' ') ?? car.t).join(', ')}`}`}>
    {names.length > 0 && <span className="c5-names">{names.map(name => <b key={name} className="c5-tag">{name}</b>)}</span>}
    <ol ref={ref} className="c5-cars" data-plain={plain || undefined} data-long={cars.length > 6 || undefined}>
      {none ? <li className="c5-none">None<small>빈손</small></li>
        : cars.length === 0 && missing === undefined ? <li className="c5-empty">빈 {kind === 'str' ? '문자열' : '기차'}<small>0칸</small></li>
        : cars.map((car, index) => <li key={car.id} data-car={car.id} className="c5-car" data-state={stateOf(index)} data-here={walk === index || undefined}
          data-cutl={cut && cut[0] === index && cut[1] > cut[0] ? cut[0] : undefined} data-cutr={cut && cut[1] - 1 === index && cut[1] > cut[0] ? cut[1] : undefined}>
          {walk === index && <Inspector key="walker" />}
          {!plain && <small className="c5-no">{index}</small>}
          <span className="c5-load" data-num={car.num || undefined}>
            {kind === 'tuple' && <Lock />}
            {car.cells ? <span className="c5-cells"><Lock />{car.cells.map((text, at) => <i key={at} data-on={cell?.[0] === index && cell[1] === at || undefined}>{text}</i>)}</span>
              : <span className="c5-t">{car.t}</span>}
          </span>
          {neg && !plain && <small className="c5-no c5-neg">{index - cars.length}</small>}
        </li>)}
      {missing !== undefined && !none && <li className="c5-car c5-missing" data-yet={missing === '?' || undefined}><small className="c5-no">{missing}</small><span className="c5-load">{missing === '?' ? '아직 없음' : '✕ 칸 없음'}</span></li>}
      {walk !== undefined && !none && walk >= cars.length && <li className="c6-walk-end"><Inspector done /><small>칸 없음 · 끝</small></li>}
    </ol>
    {note && <small className="c5-note">{note}</small>}
  </div>
}

/** Trains on top; below them the variable boxes, the hand (pop), the bin (remove) and the printout.
    `keep` says which of these the whole example uses, so their places stay reserved. */
export function Yard({ view, keep }: { view: View & { out?: readonly string[] }; keep?: { boxes?: boolean; hand?: boolean; bin?: boolean; out?: boolean } }) {
  const { trains, boxes, hand, bin, out = [] } = view
  const show = keep ?? { boxes: Boolean(boxes), hand: hand !== undefined, bin: bin !== undefined, out: out.length > 0 }
  return <div className="c5-yard">
    {trains.length > 0 && <div className="c5-tracks">{trains.map((train, index) => <Train key={index} {...train} />)}</div>}
    {(show.boxes || show.hand || show.bin || show.out) && <div className="c4-row c5-row">
      {boxes?.map(box => <VarBox key={box.name} {...box} />)}
      {show.hand && <span className="c5-hand" data-on={Boolean(hand) || undefined}><small>pop · 손에 쥔 값</small><b>{hand || '빈손'}</b></span>}
      {show.bin && <span className="c5-hand c5-bin" data-on={Boolean(bin) || undefined}><small>remove · 떼어서 버림</small><b>{bin || '없음'}</b></span>}
      {show.out && <Printout lines={out} />}
    </div>}
  </div>
}

export function ExamplePicture({ example, beat }: { example: Example; beat: number }) {
  const any = (test: (part: Partial<View> & { say?: unknown }) => boolean) => test(example.start) || example.beats.some(test)
  return <Yard view={viewAt(example, beat)} keep={{ boxes: any(part => Boolean(part.boxes?.length)), hand: any(part => part.hand !== undefined), bin: any(part => part.bin !== undefined), out: any(part => part.say !== undefined) }} />
}

/* ---------------------------------------------------------------- scissors and glue */

/** split = scissors, join = glue: which tool is working between the text and the train. */
export function ToolMark({ tool, on }: { tool: 'split' | 'join'; on: boolean }) {
  return <span className="c5-tool" data-on={on || undefined}><b>{tool === 'split' ? '✂ 가위 · split' : '풀 · join'}</b></span>
}

/* ---------------------------------------------------------------- lecture 05 at a glance */

const stations = [
  { name: '[ ]', pic: '화물 기차', say: '이름 하나에 값 여러 개' },
  { name: '[번호] [시작:끝]', pic: '칸 번호와 칼집', say: '0번부터 · 끝 번호 앞까지' },
  { name: 'append · pop', pic: '칸 붙이고 떼기', say: '원본이 바뀜' },
  { name: 'in · sum · sorted', pic: '묻고 계산하고 정리', say: '빈 목록은 먼저 막기' },
  { name: '( )', pic: '자물쇠 기차', say: '고칠 수 없음 · 풀어 담기' },
  { name: 'expenses', pic: '지출 목록', say: '한 건은 튜플, 여러 건은 리스트' },
] as const

export function ListFlow({ beat }: { beat: number }) {
  const next = beat > stations.length
  return <div className="c4-flow">
    <ol className="c4-flow-steps">{stations.map((station, index) => <li key={station.name} data-on={index < beat || undefined} data-now={index === beat - 1 || undefined}>
      <code>{station.name}</code><b>{station.pic}</b><small>{station.say}</small>
    </li>)}</ol>
    <div className="c4-next" data-on={next || undefined}>
      <small>강의 06 · 반복문</small>
      <span className="c4-list">{['expenses[0]', 'expenses[1]', 'expenses[2]'].map((item, index) => <code key={item} style={{ animationDelay: `${index * 160}ms` }}>{item}{index < 2 ? ' →' : ''}</code>)}</span>
      <b>한 건씩 꺼내 식비만 골라 더합니다</b>
    </div>
  </div>
}

/** Keeps a reused picture and a caption chip together. */
export function Stack({ children }: { children: ReactNode }) {
  return <div className="c4-stack">{children}</div>
}
