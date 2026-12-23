import type { ReactNode } from 'react'
import { VarBox } from './parts'
import { Printout } from './pictures02'
import { Inspector, Train, type Box, type TrainView } from './pictures05'
import { LoopRoad, nextRoad, type Road } from './pictures06'
import type { Step } from './operators03'

/* Lecture 07 · 딕셔너리 (2026-12-23). A dictionary is a row of lockers opened by name tag, a list
   of dictionaries is a clipboard of slips with the same printed fields, and a set is an attendance
   book that writes every name once. The lecture 05 train and the lecture 06 loop box and inspector
   are used again, so "number or name tag" can be seen side by side. */

const ink = '#152441'

/* ---------------------------------------------------------------- values */

export type Val = string | number | boolean | null | readonly string[] | { slips: readonly Fields[] }
export type Fields = readonly (readonly [string, Val])[]

function Value({ value, item }: { value: Val; /** Highlighted place inside a list value. */ item?: number }) {
  if (value === null) return <b className="c7-v" data-kind="none">None</b>
  if (typeof value === 'boolean') return <b className="c7-v" data-kind="bool">{value ? 'True' : 'False'}</b>
  if (typeof value === 'number') return <b className="c7-v" data-kind="num">{value}</b>
  if (typeof value === 'string') return <b className="c7-v" data-kind="str">{value}</b>
  if ('slips' in value) return <span className="c7-mini">{value.slips.map((slip, index) => <span key={index} className="c7-mini-slip" data-on={item === index || undefined}><small>{index}</small>{slip.map(([key, text]) => <i key={key}><em>{key}</em>{String(text)}</i>)}</span>)}</span>
  return <span className="c7-list">{value.map((text, index) => <i key={index} data-on={item === index || undefined}><small>{index}</small>{text}</i>)}</span>
}

/* ---------------------------------------------------------------- lockers */

type Marks<T> = { on?: readonly T[]; good?: readonly T[]; bad?: readonly T[]; dim?: readonly T[] }
const stateOf = <T,>(key: T, { on = [], good = [], bad = [], dim = [] }: Marks<T>) => bad.includes(key) ? 'bad' : good.includes(key) ? 'good' : on.includes(key) ? 'on' : dim.includes(key) ? 'dim' : undefined

export type LockerView = Marks<string> & {
  name?: string
  cells: Fields
  /** A name tag that is asked for but has no locker. */
  missing?: string
  /** What is wrong with it, when it is not simply absent. */
  gap?: string
  /** Doors stay shut: only the name tags can be read. */
  closed?: boolean
  /** The value that was in the locker before this press. */
  old?: Readonly<Record<string, string>>
  /** Counts drawn as tally strokes. */
  tally?: boolean
  /** The inspector stands at this locker; the locker count = walked off the end. */
  walk?: number
  /** One place inside a list value: [name tag, index]. */
  item?: readonly [string, number]
  note?: string
}

const Tally = ({ count }: { count: number }) => <svg className="c7-tally" viewBox={`0 0 ${count * 9 + 7} 26`} style={{ width: `${(count * 9 + 7) * .86}px` }} aria-hidden="true">
  {Array.from({ length: count }, (_, index) => <path key={index} d={`M${8 + index * 9} 4 V22`} stroke={ink} strokeWidth={3.4} strokeLinecap="round" />)}
</svg>

export function Lockers({ name, cells, missing, gap = '없음', closed, old = {}, tally, walk, item, note, ...marks }: LockerView) {
  return <div className="c7-dict" data-walk={walk !== undefined || undefined} role="img" aria-label={`${name ?? '딕셔너리'} · 사물함 ${cells.length}칸: ${cells.map(([key, value]) => `${key} ${closed ? '닫힘' : typeof value === 'object' && value ? '여러 값' : String(value)}`).join(', ') || '비었음'}`}>
    {name && <b className="c5-tag c7-name">{name}</b>}
    <ol className="c7-lockers">
      {cells.length === 0 && missing === undefined && <li className="c7-empty">빈 사물함<small>{'{ }'}</small></li>}
      {cells.map(([key, value], index) => <li key={key} className="c7-locker" data-state={stateOf(key, marks)} data-here={walk === index || undefined}>
        {walk === index && <Inspector key="walker" />}
        <span className="c7-key">{key}</span>
        <span className="c7-in" data-shut={closed || undefined}>{closed ? <em>닫힘</em> : <>
          {old[key] !== undefined && <s>{old[key]}</s>}
          <span key={JSON.stringify(value)} className="c7-put">{tally && typeof value === 'number' && <Tally count={value} />}<Value value={value} item={item?.[0] === key ? item[1] : undefined} /></span>
        </>}</span>
      </li>)}
      {missing !== undefined && <li className="c7-locker c7-missing"><span className="c7-key">{missing}</span><span className="c7-in">✕ {gap}</span></li>}
      {walk !== undefined && walk >= cells.length && <li className="c6-walk-end c7-end"><Inspector done /><small>끝</small></li>}
    </ol>
    {note && <small className="c5-note c7-note">{note}</small>}
  </div>
}

/* ---------------------------------------------------------------- clipboard of slips */

export type BoardView = Marks<number> & {
  name?: string
  slips: readonly Fields[]
  /** One field of one slip: [slip, name tag]. */
  field?: readonly [number, string]
  walk?: number
  /** Fields left out of the drawing to save room (shown as …). */
  hide?: readonly string[]
  /** A slip number or name that is not there. */
  missing?: string
}

export function Clipboard({ name, slips, field, walk, hide = [], missing, ...marks }: BoardView) {
  return <div className="c7-board" role="img" aria-label={`${name ?? '목록'} · 종이 ${slips.length}장: ${slips.map(slip => slip.map(([key, value]) => `${key} ${String(value)}`).join(' ')).join(' / ') || '비었음'}`}>
    {name && <b className="c5-tag c7-name">{name}</b>}
    <ol className="c7-slips">
      {slips.length === 0 && missing === undefined && <li className="c7-empty">빈 클립보드<small>[ ]</small></li>}
      {slips.map((slip, index) => <li key={index} className="c7-slip" data-state={stateOf(index, marks)} data-here={walk === index || undefined}>
        <small className="c7-no">{index}</small>
        <dl>{slip.filter(([key]) => !hide.includes(key)).map(([key, value]) => <div key={key} data-on={field?.[0] === index && field[1] === key || undefined}><dt>{key}</dt><dd><Value value={value} /></dd></div>)}</dl>
      </li>)}
      {missing !== undefined && <li className="c7-slip c7-missing"><small className="c7-no">{missing}</small><span className="c7-in">✕ 없음</span></li>}
    </ol>
  </div>
}

/* ---------------------------------------------------------------- attendance book */

export type BookView = Marks<string> & { name?: string; items: readonly string[]; /** A name that comes again and is not written twice. */ knock?: string; missing?: string }

export function Book({ name, items, knock, missing, solo, ...marks }: BookView & { /** The only book on the stage: the name tag stands beside it. */ solo?: boolean }) {
  return <div className="c7-book" data-solo={solo || undefined} role="img" aria-label={`${name ?? '집합'} · 출석부 ${items.length}명: ${items.join(', ') || '비었음'}`}>
    {name && <b className="c5-tag c7-name">{name}</b>}
    <div className="c7-pages">
      <small>출석부 · 번호 없음</small>
      <ul>{items.map(item => <li key={item} data-state={stateOf(item, marks)}><i aria-hidden="true">✓</i>{item === '' ? <em>""</em> : item}</li>)}
        {items.length === 0 && missing === undefined && <li className="c7-blank">아직 아무도 없음</li>}
        {missing !== undefined && <li data-state="bad"><i aria-hidden="true">✕</i>{missing}</li>}</ul>
    </div>
    {knock && <span className="c7-knock" key={knock}><b>{knock}</b><small>이미 적혀 있음</small></span>}
  </div>
}

/* ---------------------------------------------------------------- two sets */

export type VennView = { left: string; right: string; a: readonly string[]; b: readonly string[]; op?: '&' | '|' | '-' | 'r' }

/** Two overlapping books; the part the operator keeps is filled. */
export function Venn({ left, right, a, b, op }: VennView) {
  const both = a.filter(item => b.includes(item)), onlyA = a.filter(item => !b.includes(item)), onlyB = b.filter(item => !a.includes(item))
  const lit = { a: op === '|' || op === '-', both: op === '|' || op === '&', b: op === '|' || op === 'r' }
  const names = (items: readonly string[], x: number, on: boolean) => items.map((item, index) => <text key={item} x={x} y={102 + (index - (items.length - 1) / 2) * 24} textAnchor="middle" dominantBaseline="middle" fontSize={14} fontWeight={on ? 900 : 700} fill={op && !on ? '#8799bb' : ink}>{item}</text>)
  const fill = (on: boolean) => on ? '#bfe8d6' : '#fff'
  const lens = 'M210 20 A94 94 0 0 1 210 184 A94 94 0 0 1 210 20 Z'
  return <svg className="illo c7-venn" viewBox="0 0 420 210" role="img" aria-label={`${left}와 ${right} 비교 · 겹친 것 ${both.join(', ') || '없음'}`}>
    <circle cx="164" cy="102" r="94" fill={fill(lit.a)} /><circle cx="256" cy="102" r="94" fill={fill(lit.b)} />
    <path d={lens} fill={fill(lit.both)} />
    <circle cx="164" cy="102" r="94" fill="none" stroke={ink} strokeWidth={2.4} /><circle cx="256" cy="102" r="94" fill="none" stroke={ink} strokeWidth={2.4} />
    {names(onlyA, 116, lit.a)}{names(both, 210, lit.both)}{names(onlyB, 304, lit.b)}
    <text x="62" y="204" textAnchor="middle" fontSize={13} fontWeight={850} fill="#33465f">{left}</text><text x="358" y="204" textAnchor="middle" fontSize={13} fontWeight={850} fill="#33465f">{right}</text>
  </svg>
}

/* ---------------------------------------------------------------- help desk (get) */

export type DeskView = { ask: string; how: string; got?: string; tone?: 'found' | 'none' | 'error' }

/** get = asking the desk instead of opening the locker yourself. */
export function Desk({ ask, how, got, tone }: DeskView) {
  return <div className="c7-desk" data-tone={tone} role="img" aria-label={`${ask} 요청 · ${how} · ${got ?? '아직 답 없음'}`}>
    <span className="c7-bubble">{ask}</span>
    <svg viewBox="0 0 150 92" aria-hidden="true">
      <path d="M52 66 V52 q0 -16 23 -16 q23 0 23 16 V66 z" fill={tone === 'error' ? '#f6c9ba' : '#4156cc'} stroke={ink} strokeWidth={2.4} strokeLinejoin="round" />
      <circle cx="75" cy="22" r="14" fill="#fbe3cf" stroke={ink} strokeWidth={2.4} />
      <path d="M61 20 q0 -14 14 -14 q14 0 14 14 q-14 -8 -28 0 z" fill={ink} />
      <rect x="8" y="64" width="134" height="24" rx="4" fill="#e3b873" stroke={ink} strokeWidth={2.4} />
    </svg>
    <span className="c7-got" data-on={got !== undefined || undefined}>{got ?? '?'}</span>
    <code>{how}</code>
  </div>
}

/* ---------------------------------------------------------------- reading a path left to right */

export type PathView = { parts: readonly { code: string; kind: string; bad?: boolean }[]; at: number }

export function Path({ parts, at }: PathView) {
  return <ol className="c7-path" aria-label="왼쪽부터 읽기">{parts.map((part, index) => <li key={index} data-on={index < at || undefined} data-now={index === at - 1 || undefined} data-bad={part.bad && index < at || undefined}>
    <code>{part.code}</code><small>{index < at ? part.kind : '?'}</small>
  </li>)}</ol>
}

/* ---------------------------------------------------------------- which one to use */

export type Way = { code: string; pic?: ReactNode; say: string }

/** Cards standing side by side; the picked one lights up. */
export function Ways({ ways, lit, label }: { ways: readonly Way[]; lit?: number; label: string }) {
  return <ol className="c7-ways" aria-label={label} data-n={ways.length}>{ways.map((way, index) => <li key={way.code} data-on={lit === index || undefined} data-off={lit !== undefined && lit !== index || undefined}>
    {way.pic && <span className="c7-way-pic">{way.pic}</span>}<code>{way.code}</code><small>{way.say}</small>
  </li>)}</ol>
}

const TinyTrain = ({ lock }: { lock?: boolean }) => <svg viewBox="0 0 96 40" aria-hidden="true">{[0, 1, 2].map(index => <g key={index}>
  <rect x={4 + index * 31} y="6" width="26" height="20" rx="3" fill={lock ? '#fff8e3' : '#fff'} stroke={ink} strokeWidth={2} /><circle cx={11 + index * 31} cy="31" r="4" fill="#c8d3e3" stroke={ink} strokeWidth={1.6} /><circle cx={23 + index * 31} cy="31" r="4" fill="#c8d3e3" stroke={ink} strokeWidth={1.6} />
  {lock ? <rect x={12 + index * 31} y="13" width="10" height="8" rx="2" fill="#f0c04d" stroke={ink} strokeWidth={1.5} /> : <text x={17 + index * 31} y="20" textAnchor="middle" fontSize="11" fontWeight="800" fill={ink}>{index}</text>}
</g>)}</svg>
const TinyLockers = () => <svg viewBox="0 0 96 40" aria-hidden="true">{[0, 1, 2].map(index => <g key={index}><rect x={6 + index * 29} y="3" width="25" height="34" rx="3" fill="#dce9fa" stroke={ink} strokeWidth={2} /><rect x={10 + index * 29} y="8" width="17" height="8" rx="2" fill="#fff1c2" stroke={ink} strokeWidth={1.5} /><circle cx={26 + index * 29} cy="26" r="1.8" fill={ink} /></g>)}</svg>
const TinyBook = () => <svg viewBox="0 0 96 40" aria-hidden="true"><rect x="24" y="2" width="48" height="36" rx="3" fill="#fffdf6" stroke={ink} strokeWidth={2} />{[11, 20, 29].map(y => <path key={y} d={`M31 ${y} l3 3 l5 -6 M44 ${y} H65`} fill="none" stroke={ink} strokeWidth={2} strokeLinecap="round" />)}</svg>

export const bagWays: readonly Way[] = [
  { code: '리스트 [ ]', pic: <TinyTrain />, say: '순서대로 · 같은 값도 여러 번' },
  { code: '튜플 ( )', pic: <TinyTrain lock />, say: '고치지 않을 한 묶음' },
  { code: '딕셔너리 { : }', pic: <TinyLockers />, say: '이름표로 찾기' },
  { code: '집합 { }', pic: <TinyBook />, say: '같은 것은 한 번만' },
]
export const openWays: readonly Way[] = [
  { code: 'menu[이름표]', say: '없으면 KeyError로 멈춤' },
  { code: 'if 이름표 in menu:', say: '없으면 다른 안내' },
  { code: 'menu.get(이름표, 0)', say: '없으면 정해 둔 값' },
]

/* ---------------------------------------------------------------- one example */

export type DictView = {
  lockers?: readonly LockerView[]
  trains?: readonly TrainView[]
  /** Lists made from the picture above them. */
  made?: readonly TrainView[]
  /** The clipboard stands above the lockers (it is what the lockers are filled from). */
  boardsFirst?: boolean
  boards?: readonly BoardView[]
  books?: readonly BookView[]
  venn?: VennView
  desk?: DeskView
  path?: PathView
  json?: string
  road?: Road
  boxes?: readonly Box[]
}
export type DictBeat = Step & DictView & { say?: string | readonly string[] }
export type DictExample = { label: string; start: DictView; beats: readonly DictBeat[] }

const lines = (say: DictBeat['say']) => say === undefined ? [] : typeof say === 'string' ? [say] : [...say]
const parts = ['lockers', 'trains', 'made', 'boards', 'books', 'venn', 'desk', 'path', 'json', 'boxes'] as const

/** The view after `beat` presses: each press replaces only the parts it names. */
export function dictAt(example: DictExample, beat: number): DictView & { out: string[] } {
  const view: DictView = { ...example.start }
  const out: string[] = []
  example.beats.slice(0, beat).forEach(item => {
    parts.forEach(part => { if (item[part] !== undefined) (view as Record<string, unknown>)[part] = item[part] })
    if (item.road) view.road = nextRoad(view.road, item.road)
    out.push(...lines(item.say))
  })
  return { ...view, out }
}

export function DictStage({ view, room = 0 }: { view: DictView & { out?: readonly string[] }; /** Printed lines the whole example needs, so the paper keeps its size. */ room?: number }) {
  const { lockers = [], trains = [], made = [], boardsFirst, boards = [], books = [], venn, desk, path, json, road, boxes, out = [] } = view
  const tall = trains.filter(train => train.tall), flat = trains.filter(train => !train.tall)
  const paper: ReactNode[] = [...out]
  while (paper.length < room) paper.push(' ')
  const clip = boards.map((board, index) => <Clipboard key={index} {...board} />)
  return <div className="c6-stage c7-stage">
    {json && <pre className="c7-json">{json}</pre>}
    {flat.length > 0 && <div className="c5-tracks c6-tracks">{flat.map((train, index) => <Train key={index} {...train} />)}</div>}
    {boardsFirst && clip}
    {(lockers.length > 0 || tall.length > 0) && <div className="c7-group">{tall.map((train, index) => <Train key={index} {...train} />)}{lockers.map((item, index) => <Lockers key={index} {...item} />)}</div>}
    {!boardsFirst && clip}
    {books.length > 0 && <div className="c7-books">{books.map((book, index) => <Book key={index} {...book} solo={books.length === 1} />)}</div>}
    {made.length > 0 && <div className="c5-tracks c6-tracks">{made.map((train, index) => <Train key={index} {...train} />)}</div>}
    {venn && <Venn {...venn} />}
    {path && <Path {...path} />}
    {(desk || road || boxes?.length || room > 0) && <div className="c4-row c6-row">
      {desk && <Desk {...desk} />}
      {road && <LoopRoad {...road} />}
      {(boxes?.length || room > 0) && <div className="c6-side" data-wide={!road && !desk || undefined}>
        {boxes && boxes.length > 0 && <div className="c6-boxes">{boxes.map(box => <span key={box.name} className="c6-box" style={{ minWidth: `calc(${box.name.length * .5}rem + 2.2rem)` }}><VarBox {...box} /></span>)}</div>}
        {room > 0 && <Printout lines={paper} />}
      </div>}
    </div>}
  </div>
}

export function DictPicture({ example, beat }: { example: DictExample; beat: number }) {
  return <DictStage view={dictAt(example, beat)} room={example.beats.reduce((sum, item) => sum + lines(item.say).length, 0)} />
}

/* ---------------------------------------------------------------- lecture 07 at a glance */

const stations = [
  { name: '{키: 값}', pic: '이름표 사물함', say: '없는 이름표는 KeyError' },
  { name: '[키] = 값 · get', pic: '안내 데스크', say: '없으면 추가 · 있으면 수정' },
  { name: 'items() · 세기', pic: '검수원 · 개표', say: '이름표와 값을 짝으로' },
  { name: '[{ }, { }]', pic: '주문서 클립보드', say: '번호로 한 장 → 이름표로 한 칸' },
  { name: 'set · & | -', pic: '출석부', say: '같은 것은 한 번만' },
  { name: 'counts · totals', pic: '분류별 집계', say: '식비 2건 · 23,000원' },
] as const

export function DictFlow({ beat }: { beat: number }) {
  const next = beat > stations.length
  return <div className="c4-flow">
    <ol className="c4-flow-steps">{stations.map((station, index) => <li key={station.name} data-on={index < beat || undefined} data-now={index === beat - 1 || undefined}>
      <code>{station.name}</code><b>{station.pic}</b><small>{station.say}</small>
    </li>)}</ol>
    <div className="c4-next" data-on={next || undefined}>
      <small>강의 08 · 함수</small>
      <span className="c4-list">{['9월 집계', '10월 집계', '11월 집계'].map((item, index) => <code key={item} style={{ animationDelay: `${index * 160}ms` }}>{item}{index < 2 ? ' ·' : ''}</code>)}</span>
      <b>같은 집계를 한 번만 만들어 다시 부릅니다</b>
    </div>
  </div>
}
