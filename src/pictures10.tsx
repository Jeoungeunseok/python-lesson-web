import type { ReactNode } from 'react'
import { VarBox } from './parts'
import { Printout } from './pictures02'
import { Train, type Box, type TrainView } from './pictures05'
import { Lockers, Ways, type LockerView, type Way } from './pictures07'
import { Copies, Kitchen, nextCard, type CardView, type Copy } from './pictures08'
import { Notebook, type Page } from './pictures09'
import type { Step } from './operators03'

/* Lecture 10 · 모듈과 클래스 (2026-12-24). Two pictures for the whole lecture.
   Modules: a function is a recipe card (lecture 08), so a module is a box of recipe cards = one
   .py file. The shelf on the right is the folder, the worktop on the left is what the kernel
   remembers, and `import` brings a box (or one card) from the shelf to the worktop.
   Classes: the class is a fish-bread mould, every instance is a fish that comes out of it with its
   own filling (attributes). Carts and expense books are drawn as slips that come out of a mould the
   same way. The kitchen (lecture 08) shows which value goes into `self`. */

const ink = '#152441'

/* ---------------------------------------------------------------- a module: a box of recipe cards */

export type BoxView = {
  name: string
  cards: readonly string[]
  on?: readonly string[]; good?: readonly string[]; bad?: readonly string[]
  /** Name it goes by on the worktop (import … as …). */
  alias?: string
  tag?: string
  missing?: boolean
  /** The box is open: lines of the file. */
  lines?: readonly string[]
  at?: number
  badAt?: number
  /** old = the copy read before the file was changed. */
  state?: 'old' | 'new'
  /** A card that was asked for but is not in the box. */
  lacks?: string
  err?: string
}

export function CardBox({ name, cards, on = [], good = [], bad = [], alias, tag, missing, lines, at, badAt, state, lacks, err }: BoxView) {
  return <div className="c10-box" data-state={missing ? 'missing' : state} role="img"
    aria-label={`모듈 ${name}${alias ? ` 별명 ${alias}` : ''} · ${missing ? '없음' : `함수 ${cards.join(', ') || '없음'}`}${lacks ? ` · ${lacks} 없음` : ''}`}>
    {missing ? <p className="c10-none">✕ 이 이름의 상자가 없음</p> : lines ? <ol className="c10-lines">{lines.map((line, index) => <li key={index} data-state={badAt === index ? 'bad' : at === index ? 'now' : undefined}><code>{line || ' '}</code></li>)}</ol>
      : <ul className="c10-cards">{cards.map(card => <li key={card} data-state={bad.includes(card) ? 'bad' : good.includes(card) ? 'good' : on.includes(card) ? 'on' : undefined}><code>{card}</code></li>)}
        {lacks && <li data-state="lacks"><code>{lacks}</code></li>}</ul>}
    <p className="c10-label"><b>{name}</b>{alias && <em>별명 {alias}</em>}</p>
    {tag && <small className="c10-tag">{tag}</small>}
    {err && <b className="c9-err">{err}</b>}
  </div>
}

/* ---------------------------------------------------------------- an instance: a fish or a slip */

export type ItemView = {
  /** Variable name. */
  tag?: string
  /** The class it came from. */
  of?: string
  /** slip = a cart, an order sheet or an expense book. */
  kind?: 'fish' | 'slip'
  fields: readonly (readonly [string, string])[]
  list?: { name: string; items: readonly string[]; good?: readonly number[] }
  state?: 'on' | 'good' | 'bad' | 'raw'
  /** Highlighted field names. */
  mark?: readonly string[]
  star?: boolean
  /** What a method of this instance gave back. */
  say?: string
  /** An attribute that was asked for but is not there. */
  lacks?: string
  err?: string
}

const fishPath = 'M8 58 C14 26 52 8 98 10 C136 12 160 28 174 46 L208 20 C214 38 214 78 208 96 L174 70 C160 90 134 106 98 106 C52 108 14 90 8 58 Z'

function Fish({ fields, state, mark = [], star, lacks }: ItemView) {
  const rows = [...fields.map(([name, value]) => ({ name, value, bad: false })), ...(lacks ? [{ name: lacks, value: '없음', bad: true }] : [])]
  const fill = state === 'raw' ? '#fff' : state === 'bad' ? '#f9d9cd' : state === 'good' ? '#dff4eb' : '#f6cf8a'
  return <svg className="illo c10-fish" viewBox="0 0 220 116" aria-hidden="true">
    <path d={fishPath} fill={fill} stroke={state === 'bad' ? '#ba5a40' : state === 'good' ? '#398877' : ink} strokeWidth={2.6} strokeLinejoin="round" strokeDasharray={state === 'raw' ? '6 5' : undefined} />
    <circle cx="30" cy="46" r="4" fill={ink} /><path d="M180 48 L198 36 M180 58 H200 M180 68 L198 80" stroke={ink} strokeWidth={2} strokeLinecap="round" opacity=".45" />
    {rows.length > 0 && <rect x="40" y={58 - rows.length * 13 - 3} width="132" height={rows.length * 26 + 6} rx="7" fill="#fffdf6" stroke={ink} strokeWidth={1.6} />}
    {rows.map(({ name, value, bad }, index) => <g key={name}>
      {(mark.includes(name) || bad) && <rect x="43" y={58 - rows.length * 13 + index * 26 + 1} width="126" height="24" rx="5" fill={bad ? '#fdebe4' : '#fff1c2'} stroke={bad ? '#ba5a40' : '#e0a92e'} strokeWidth={1.6} />}
      <text x="49" y={58 - rows.length * 13 + index * 26 + 17} fontSize="11.5" fontWeight="800" fill={bad ? '#8c2a19' : '#5b6b82'}>{name}</text>
      <text x="164" y={58 - rows.length * 13 + index * 26 + 18} textAnchor="end" fontSize="13.5" fontWeight="900" fill={bad ? '#8c2a19' : ink}>{value}</text>
    </g>)}
    {star && <path d="M196 4 l4.4 9 9.9 1.4 -7.2 7 1.7 9.8 -8.8 -4.6 -8.8 4.6 1.7 -9.8 -7.2 -7 9.9 -1.4 z" fill="#f0c04d" stroke={ink} strokeWidth={1.8} strokeLinejoin="round" />}
  </svg>
}

function Slip({ fields, list, mark = [], state, lacks }: ItemView) {
  return <div className="c10-slip" data-state={state}>
    {fields.map(([name, value]) => <p key={name} data-on={mark.includes(name) || undefined}><small>{name}</small><b key={value}>{value}</b></p>)}
    {list && <div className="c10-list" data-on={mark.includes(list.name) || undefined}><small>{list.name}</small>
      {list.items.length ? <ol>{list.items.map((item, index) => <li key={index} data-state={list.good?.includes(index) ? 'good' : undefined}>{item}</li>)}</ol> : <em>빈 목록 [ ]</em>}</div>}
    {lacks && <p data-bad><small>{lacks}</small><b>✕ 없음</b></p>}
  </div>
}

export function Item(item: ItemView) {
  const { tag, of, kind = 'fish', say, err, fields, list, lacks } = item
  return <div className="c10-item" data-kind={kind} role="img"
    aria-label={`${tag ?? '새 인스턴스'}${of ? ` · ${of}에서 나옴` : ''} · ${fields.map(field => field.join(' ')).join(', ') || '속성 없음'}${list ? ` · ${list.name} ${list.items.length}개: ${list.items.join(' / ')}` : ''}${lacks ? ` · ${lacks} 없음` : ''}${say ? ` · 결과 ${say}` : ''}`}>
    <p className="c10-name">{tag && <b className="c5-tag">{tag}</b>}{of && <small>{of}</small>}</p>
    {kind === 'fish' ? <Fish {...item} /> : <Slip {...item} />}
    {say && <span className="c10-say" key={say}>{say}</span>}
    {err && <b className="c9-err">{err}</b>}
  </div>
}

/* ---------------------------------------------------------------- a class: the mould */

export type MoldView = {
  name: string
  /** The class it inherits from. */
  from?: string
  slots: readonly string[]
  /** Methods written in this class. */
  can?: readonly string[]
  /** Methods and slots that came from the parent. */
  got?: readonly string[]
  on?: readonly string[]
  bad?: readonly string[]
  star?: boolean
  state?: 'none' | 'on'
}

export function Mold({ name, from, slots, can = [], got = [], on = [], bad = [], star, state }: MoldView) {
  const stateOf = (text: string) => bad.includes(text) ? 'bad' : on.includes(text) ? 'on' : undefined
  if (state === 'none') return <div className="c10-mold" data-state="none"><p className="c10-none">아직 만들지 않은 틀</p></div>
  return <div className="c10-mold" data-state={state} role="img" aria-label={`클래스 ${name}${from ? ` · ${from}를 물려받음` : ''} · 속성 ${slots.join(', ') || '없음'} · 메서드 ${[...got, ...can].join(', ') || '없음'}`}>
    <p className="c10-mold-name" data-state={stateOf('title')}><small>class</small><b>{name}</b>{from && <em data-state={stateOf('from')}>({from})</em>}</p>
    <svg viewBox="0 0 220 116" aria-hidden="true"><path d={fishPath} fill="#2a3a5c" stroke="#8799bb" strokeWidth={2.4} strokeLinejoin="round" />
      {slots.map((slot, index) => <g key={slot}><rect x="44" y={58 - slots.length * 13 + index * 26 + 2} width="124" height="22" rx="5" fill={stateOf(slot) === 'on' ? '#fff1c2' : '#435478'} stroke={stateOf(slot) === 'on' ? '#e0a92e' : '#8799bb'} strokeWidth={1.6} strokeDasharray={stateOf(slot) ? undefined : '5 4'} />
        <text x="106" y={58 - slots.length * 13 + index * 26 + 18} textAnchor="middle" fontSize="13" fontWeight="850" fill={stateOf(slot) === 'on' ? ink : '#fff'}>{slot}</text></g>)}
      {star && <path d="M196 4 l4.4 9 9.9 1.4 -7.2 7 1.7 9.8 -8.8 -4.6 -8.8 4.6 1.7 -9.8 -7.2 -7 9.9 -1.4 z" fill="#f0c04d" stroke="#fff" strokeWidth={1.8} strokeLinejoin="round" />}</svg>
    {(got.length > 0 || can.length > 0) && <ul className="c10-can">
      {got.map(item => <li key={'got' + item} data-got data-state={stateOf(item)}><code>{item}</code><small>물려받음</small></li>)}
      {can.map(item => <li key={item} data-state={stateOf(item)}><code>{item}</code></li>)}
    </ul>}
  </div>
}

/* ---------------------------------------------------------------- the worktop, the arrow, the shelf */

export type Bench = {
  boxes?: readonly BoxView[]
  /** Cards taken out of a box (from … import …) and functions written in the notebook. */
  loose?: readonly string[]
  looseOn?: readonly string[]
  /** Class names that are ready. */
  molds?: readonly string[]
  vars?: readonly Box[]
  dict?: LockerView
  items?: readonly ItemView[]
  wiped?: boolean
}
export type Move = { dir: 'in' | 'out' | 'cut' | 'stay'; via: string; say?: string }
export type Shelf = { name?: string; boxes: readonly BoxView[] }

const moveSay: Record<Move['dir'], string> = { in: '작업대로', out: '파일로', cut: '전해지지 않음', stay: '다시 읽지 않음' }

function Carry({ dir, via, say }: Move) {
  return <div className="c9-carry" data-dir={dir === 'stay' ? 'cut' : dir}><code>{via}</code><span aria-hidden="true">{dir === 'out' ? '→' : dir === 'in' ? '←' : '✕'}</span><small>{say ?? moveSay[dir]}</small></div>
}

export function Worktop({ boxes = [], loose = [], looseOn = [], molds = [], vars = [], dict, items = [], wiped }: Bench) {
  const empty = !boxes.length && !loose.length && !molds.length && !vars.length && !dict && !items.length
  return <div className="c10-bench" data-wiped={wiped || undefined}>
    <small>작업대 · 커널의 기억</small>
    {empty ? <p className="c10-empty">{wiped ? 'Restart · 모두 치워짐' : '아직 비어 있음'}</p> : <div className="c10-bench-in">
      {boxes.length > 0 && <div className="c10-row">{boxes.map(box => <CardBox key={box.name + (box.alias ?? '')} {...box} />)}</div>}
      {loose.length > 0 && <ul className="c10-loose">{loose.map(card => <li key={card} data-state={looseOn.includes(card) ? 'on' : undefined}><code>{card}</code></li>)}</ul>}
      {molds.length > 0 && <ul className="c10-loose" data-kind="mold">{molds.map(mold => <li key={mold}><small>틀</small><code>{mold}</code></li>)}</ul>}
      {items.length > 0 && <div className="c10-row">{items.map((item, index) => <Item key={item.tag ?? index} {...item} />)}</div>}
      {dict && <Lockers {...dict} />}
      {vars.length > 0 && <div className="c9-boxes">{vars.map(box => <VarBox key={box.name} {...box} />)}</div>}
    </div>}
  </div>
}

/* ---------------------------------------------------------------- tables and guests (math.ceil) */

export type Tables = { people: number; size: number; tables?: number }

/** Guests sit down in groups; whoever has no table stands at the end. */
export function Seats({ people, size, tables = 0 }: Tables) {
  const seated = Math.min(people, tables * size)
  const standing = people - seated
  const spots = size === 4 ? [[14, 10], [50, 10], [14, 54], [50, 54]] : [[8, 10], [32, 10], [56, 10], [8, 54], [32, 54], [56, 54]]
  return <div className="c10-seats" role="img" aria-label={`손님 ${people}명 · ${size}인 테이블 ${tables}개 · 앉은 손님 ${seated}명 · 서 있는 손님 ${standing}명`}>
    {Array.from({ length: tables }, (_, table) => <svg key={table} viewBox="0 0 64 64" aria-hidden="true">
      <rect x="4" y="18" width="56" height="28" rx="6" fill="#e3b873" stroke={ink} strokeWidth={2} />
      {spots.map(([x, y], seat) => <circle key={seat} cx={x} cy={y} r="7" fill={table * size + seat < seated ? '#4156cc' : '#fff'} stroke={ink} strokeWidth={1.8} strokeDasharray={table * size + seat < seated ? undefined : '3 2.5'} />)}
    </svg>)}
    {standing > 0 && <div className="c10-standing" data-bad={tables > 0 || undefined}><span>{Array.from({ length: standing }, (_, index) => <i key={index} />)}</span><small>{tables ? '서 있는 손님' : '기다리는 손님'} {standing}명</small></div>}
  </div>
}

/* ---------------------------------------------------------------- one example */

export type ModView = {
  slips?: readonly Copy[]
  trains?: readonly TrainView[]
  seats?: Tables | null
  ways?: { list: readonly Way[]; lit?: number; label: string } | null
  bench?: Bench | null
  move?: Move | null
  shelf?: Shelf | null
  pages?: readonly Page[]
  dicts?: readonly LockerView[]
  molds?: readonly MoldView[]
  /** Instances that came out of the moulds. */
  items?: readonly ItemView[]
  card?: Partial<CardView> | null
  boxes?: readonly Box[]
}
export type ModBeat = Step & ModView & { say?: string | readonly string[] }
export type ModExample = { label: string; start: ModView; beats: readonly ModBeat[] }

const lines = (say: ModBeat['say']) => say === undefined ? [] : typeof say === 'string' ? [say] : [...say]
const keys = ['slips', 'trains', 'seats', 'ways', 'bench', 'shelf', 'pages', 'dicts', 'molds', 'items', 'boxes'] as const

/** The view after `beat` presses: each press replaces only the parts it names; the arrow belongs to one press. */
export function modAt(example: ModExample, beat: number): ModView & { out: string[] } {
  const view: ModView = { ...example.start }
  const out: string[] = []
  example.beats.slice(0, beat).forEach(item => {
    keys.forEach(key => { if (item[key] !== undefined) (view as Record<string, unknown>)[key] = item[key] })
    if (item.card) view.card = nextCard(view.card as CardView | undefined, item.card)
    view.move = item.move
    out.push(...lines(item.say))
  })
  return { ...view, out }
}

export function ModStage({ view, room = 0, moves }: { view: ModView & { out?: readonly string[] }; /** Printed lines the whole example needs, so the paper keeps its size. */ room?: number; /** Some press uses the arrow: keep its place. */ moves?: boolean }) {
  const { slips = [], trains = [], seats, ways, bench, move, shelf, pages = [], dicts = [], molds = [], items = [], card, boxes = [], out = [] } = view
  const paper: ReactNode[] = [...out]
  while (paper.length < room) paper.push(' ')
  const right = Boolean(shelf) || pages.length > 0
  /** __init__ fills one instance: the card and the fish stand side by side. */
  const beside = Boolean(card?.noWindow) && items.length > 0 && !molds.length
  return <div className="c6-stage c7-stage c8-stage c9-stage c10-stage">
    {ways && <Ways ways={ways.list} lit={ways.lit} label={ways.label} />}
    {trains.length > 0 && <div className="c5-tracks c6-tracks">{trains.map((train, index) => <Train key={index} {...train} />)}</div>}
    {seats && <Seats {...seats} />}
    {slips.length > 0 && <Copies slips={slips} />}
    {dicts.length > 0 && <div className="c8-pair">{dicts.map((item, index) => <Lockers key={index} {...item} />)}</div>}
    {(bench || right) && <div className="c10-desk" data-two={Boolean(bench) && right || undefined}>
      {bench && <Worktop {...bench} />}
      {bench && right && (move ? <Carry {...move} /> : <div className="c9-carry" data-rest={moves || undefined} aria-hidden="true"><span>·</span></div>)}
      {right && <div className="c10-side">
        {shelf && <div className="c10-shelf"><small>{shelf.name ?? '현재 작업 폴더 · 파일'}</small><div className="c10-row">{shelf.boxes.length ? shelf.boxes.map(box => <CardBox key={box.name} {...box} />) : <p className="c10-empty">아직 파일이 없음</p>}</div></div>}
        {pages.map(page => <Notebook key={page.name} {...page} />)}
      </div>}
    </div>}
    {beside ? <div className="c10-cardrow"><Kitchen {...(card as CardView)} /><span className="c10-out" aria-hidden="true">→</span>{items.map((item, index) => <Item key={item.tag ?? index} {...item} />)}</div>
      : (molds.length > 0 || items.length > 0) && <div className="c10-forge" data-two={molds.length > 0 && items.length > 0 || undefined}>
      {molds.length > 0 && <div className="c10-row">{molds.map(mold => <Mold key={mold.name} {...mold} />)}</div>}
      {molds.length > 0 && items.length > 0 && <span className="c10-out" aria-hidden="true">→</span>}
      {items.length > 0 && <div className="c10-row">{items.map((item, index) => <Item key={item.tag ?? index} {...item} />)}</div>}
    </div>}
    {card && !beside && <Kitchen {...(card as CardView)} />}
    {(boxes.length > 0 || room > 0) && <div className="c8-outside">
      {boxes.length > 0 && <div className="c9-boxes">{boxes.map(box => <VarBox key={box.name} {...box} />)}</div>}
      {room > 0 && <Printout lines={paper} />}
    </div>}
  </div>
}

export function ModPicture({ example, beat }: { example: ModExample; beat: number }) {
  return <ModStage view={modAt(example, beat)} moves={example.beats.some(item => item.move)} room={example.beats.reduce((sum, item) => sum + lines(item.say).length, 0)} />
}

/* ---------------------------------------------------------------- lecture 10 at a glance */

const stations = [
  { name: 'import', pic: '카드 상자 가져오기', say: '상자째 · 한 장만 · 별명' },
  { name: '내 .py 파일', pic: '내 카드 상자', say: '필요한 값은 건네기' },
  { name: 'class', pic: '붕어빵 틀', say: '속은 저마다 따로' },
  { name: '메서드', pic: '붕어빵이 하는 일', say: '점 앞이 self' },
  { name: 'class 자식(부모)', pic: '별 도장 단 틀', say: '있는 기능에 하나 더' },
  { name: 'ExpenseBook', pic: '사람별 장부', say: '24,500원 · 식비 23,000원' },
] as const

export function ModFlow({ beat }: { beat: number }) {
  const next = beat > stations.length
  return <div className="c4-flow">
    <ol className="c4-flow-steps">{stations.map((station, index) => <li key={station.name} data-on={index < beat || undefined} data-now={index === beat - 1 || undefined}>
      <code>{station.name}</code><b>{station.pic}</b><small>{station.say}</small>
    </li>)}</ol>
    <div className="c4-next" data-on={next || undefined}>
      <small>강의 11 · 예외 처리</small>
      <span className="c4-list">{['에러가 나면 멈춤', 'try · except', '알리고 이어 가기'].map((item, index) => <code key={item} style={{ animationDelay: `${index * 160}ms` }}>{item}{index < 2 ? ' →' : ''}</code>)}</span>
      <b>깨진 파일을 만나도 멈추지 않고 알려 줍니다</b>
    </div>
  </div>
}
