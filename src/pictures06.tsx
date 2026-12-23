import type { ReactNode } from 'react'
import { VarBox } from './parts'
import { Printout } from './pictures02'
import { PiggyBank } from './illustrations03'
import { Train, type Box, type TrainView } from './pictures05'
import type { Step } from './operators03'

/* Lecture 06 · 반복문 (2026-12-22). Two pictures run through the lecture: the loop road (the lines
   that are run again, with the way back up on the left and the exit underneath) and the lecture 05
   freight train with an inspector walking along it. Everything is drawn from the pressed beat. */

const ink = '#152441'
const good = '#0b5e55'

/* ---------------------------------------------------------------- loop road */

export type Road = {
  /** The line with the question (while / for / if). */
  head: string
  /** Lines of the body; two leading spaces = one step deeper. */
  body: readonly string[]
  /** The first line after the loop. */
  after?: string
  /** if = asked once, no way back up. */
  once?: boolean
  at?: 'head' | 'after' | number
  /** What the question looks like with the values put in, and its answer. */
  ask?: string
  ans?: boolean
  lap?: number
  /** Body lines passed over in this lap. */
  off?: readonly number[]
  jump?: 'break' | 'continue'
  /** The loop never ends. */
  endless?: boolean
  err?: string
  /** Syntax error: no line has run. */
  halt?: boolean
}

/** The road of the next press: the lines stay, the marks of the last press do not. */
export const nextRoad = (road: Road | undefined, change: Road): Road => ({ ...road, off: undefined, jump: undefined, ask: undefined, ans: undefined, err: undefined, ...change })

export function LoopRoad({ head, body, after, once, at, ask, ans, lap, off = [], jump, endless, err, halt }: Road) {
  const keyed = (code: string) => {
    const key = code.match(/^(while|for|if|else|break|continue)\b/)?.[1]
    return key ? <><b data-key={key}>{key}</b>{code.slice(key.length)}</> : code
  }
  const back = !once && (typeof at === 'number' && at === body.length - 1 && !jump || jump === 'continue')
  return <div className="c6-road" data-endless={endless || undefined} data-halt={halt || undefined}
    aria-label={`${once ? '한 번 묻는 조건문' : '반복문'} ${head} · ${endless ? '끝나지 않음' : at === 'after' ? '반복이 끝나고 다음 줄' : lap ? `${lap}바퀴` : '시작 전'}`}>
    {halt && <p className="c4-halt">실행 전 검사에서 멈춤</p>}
    <div className="c6-loop" data-once={once || undefined} data-done={at === 'after' || undefined}>
      {!once && <span className="c6-back" data-on={back || endless || undefined} aria-hidden="true"><i /></span>}
      {!once && <span className="c6-lap" data-on={Boolean(lap) || undefined}>{endless ? '∞ 바퀴' : lap ? `${lap}바퀴` : '0바퀴'}</span>}
      <ol>
        <li className="c6-head" data-state={err && at === 'head' ? 'bad' : at === 'head' ? 'now' : undefined}>
          <code>{keyed(head)}</code>
          {err && at === 'head' ? <b className="c4-err">{err}</b>
            : (ask || ans !== undefined) && <span className="c6-ask">{ask && <small>{ask}</small>}{ans !== undefined && <b className="c4-val" data-value={ans ? 'True' : 'False'}>{ans ? 'True' : 'False'}</b>}</span>}
        </li>
        {body.map((text, index) => {
          const depth = (text.length - text.trimStart().length) / 2
          const code = text.trim()
          const state = err && at === index ? 'bad' : at === index ? 'now' : off.includes(index) ? 'off' : undefined
          return <li key={index} data-state={state} style={{ marginLeft: `${1.3 + depth * 1.1}rem` }}>
            <code>{keyed(code)}</code>
            {err && at === index && <b className="c4-err">{err}</b>}
            {state === 'off' && <small className="c4-skip">건너뜀</small>}
          </li>
        })}
      </ol>
    </div>
    {after !== undefined && <div className="c6-exit" data-jump={jump === 'break' || undefined} data-on={at === 'after' || undefined}>
      <span aria-hidden="true">{jump === 'break' ? '⤓' : '↓'}</span><code>{after}</code>
    </div>}
  </div>
}

/* ---------------------------------------------------------------- one example */

export type LoopView = {
  trains?: readonly TrainView[]
  road?: Road
  boxes?: readonly Box[]
  bank?: { value: number; old?: number; lost?: readonly number[] }
  tray?: number
  tickets?: Tickets
}
export type LoopBeat = Step & LoopView & { say?: string | readonly string[]; mute?: boolean }
export type LoopExample = { label: string; start: LoopView; beats: readonly LoopBeat[]; /** Nothing is printed in this example. */ quiet?: boolean }

const lines = (say: LoopBeat['say']) => say === undefined ? [] : typeof say === 'string' ? [say] : [...say]

export function loopAt(example: LoopExample, beat: number): LoopView & { out: string[] } {
  let view = example.start
  const out: string[] = []
  example.beats.slice(0, beat).forEach(({ trains, road, boxes, bank, tray, tickets, say }) => {
    view = { trains: trains ?? view.trains, road: road ? nextRoad(view.road, road) : view.road, boxes: boxes ?? view.boxes, bank: bank ?? view.bank, tray: tray ?? view.tray, tickets: tickets ?? view.tickets }
    out.push(...lines(say))
  })
  return { ...view, out }
}

export function LoopStage({ view, room = 0 }: { view: LoopView & { out?: readonly string[] }; /** Printed lines the whole example needs, so the paper keeps its size. */ room?: number }) {
  const { trains = [], road, boxes, bank, tray, tickets, out = [] } = view
  const flat = trains.filter(train => !train.tall)
  const tall = trains.filter(train => train.tall)
  const paper: ReactNode[] = out.map(line => line === '' ? <em className="c6-blank">(빈 줄)</em> : line)
  while (paper.length < room) paper.push(' ')
  return <div className="c6-stage">
    {flat.length > 0 && <div className="c5-tracks c6-tracks">{flat.map((train, index) => <Train key={index} {...train} />)}</div>}
    {tickets && <Dispenser {...tickets} />}
    {tray !== undefined && <CookieTray count={tray} />}
    {(tall.length > 0 || road || boxes?.length || bank || room > 0) && <div className="c4-row c6-row">
      {tall.map((train, index) => <Train key={index} {...train} />)}
      {road && <LoopRoad {...road} />}
      {bank && <Banks {...bank} />}
      {(boxes?.length || room > 0) && <div className="c6-side" data-wide={!road && !tall.length || undefined}>
        {boxes && boxes.length > 0 && <div className="c6-boxes">{boxes.map(box => <span key={box.name} className="c6-box" style={{ minWidth: `calc(${box.name.length * .5}rem + 2.2rem)` }}><VarBox {...box} /></span>)}</div>}
        {room > 0 && <Printout lines={paper} />}
      </div>}
    </div>}
  </div>
}

export function LoopPicture({ example, beat }: { example: LoopExample; beat: number }) {
  const room = example.quiet ? 0 : example.beats.reduce((sum, item) => sum + lines(item.say).length, 0)
  return <LoopStage view={loopAt(example, beat)} room={room} />
}

/* ---------------------------------------------------------------- small pictures */

/** while = washing up: is there still a plate in the sink? */
export function Dishes({ left, all = 3 }: { left: number; all?: number }) {
  return <svg className="illo c6-illo" viewBox="0 0 260 150" role="img" aria-label={`싱크대에 그릇 ${left}개, 씻은 그릇 ${all - left}개`}>
    <path d="M10 70 H140 V126 q0 10 -10 10 H20 q-10 0 -10 -10 z" fill="#e3ebf7" stroke={ink} strokeWidth={2.4} strokeLinejoin="round" />
    <path d="M118 70 V34 q0 -12 -14 -12 h-10 v10" fill="none" stroke={ink} strokeWidth={5} strokeLinecap="round" />
    {left > 0 && <path d="M94 38 v28" stroke="#4c82c9" strokeWidth={3} strokeDasharray="5 5" />}
    {Array.from({ length: left }, (_, index) => <g key={index}><ellipse cx="62" cy={122 - index * 15} rx="36" ry="9" fill="#fff" stroke={ink} strokeWidth={2} /><ellipse cx="62" cy={120 - index * 15} rx="18" ry="3.6" fill="#f3d9a4" /></g>)}
    {left === 0 && <text x="62" y="112" textAnchor="middle" fontSize={14} fontWeight={850} fill={good}>비었음</text>}
    <path d="M158 136 H252" stroke={ink} strokeWidth={3} strokeLinecap="round" />
    {Array.from({ length: all - left }, (_, index) => <g key={index} className="c6-pop"><circle cx={178 + index * 27} cy="112" r="20" fill="#dff4eb" stroke={good} strokeWidth={2.2} /><circle cx={178 + index * 27} cy="112" r="11" fill="none" stroke={good} strokeWidth={1.4} /></g>)}
    <text x="75" y="149" textAnchor="middle" fontSize={11.5} fontWeight={800} fill={ink}>싱크대 {left}개</text>
    <text x="205" y="149" textAnchor="middle" fontSize={11.5} fontWeight={800} fill={ink}>씻은 그릇 {all - left}개</text>
  </svg>
}

/** An endless loop = a running wheel that only stops at the stop button. */
export function Wheel({ spinning, stopped }: { spinning: boolean; stopped?: boolean }) {
  return <svg className="illo c6-illo" viewBox="0 0 260 160" role="img" aria-label={stopped ? '멈춤 버튼으로 세운 쳇바퀴' : '계속 도는 쳇바퀴'}>
    <path d="M100 80 L70 152 M100 80 L130 152 M56 152 H144" stroke={ink} strokeWidth={4} strokeLinecap="round" />
    <g className="c6-wheel" data-on={spinning && !stopped || undefined}>
      <circle cx="100" cy="76" r="62" fill="#f4f8fd" stroke={ink} strokeWidth={4} />
      {[0, 45, 90, 135].map(turn => <path key={turn} d="M100 14 V138" stroke="#b9c5d8" strokeWidth={2} transform={`rotate(${turn} 100 76)`} />)}
    </g>
    <g><ellipse cx="100" cy="116" rx="24" ry="14" fill="#f3c98f" stroke={ink} strokeWidth={2.2} /><circle cx="122" cy="106" r="11" fill="#f3c98f" stroke={ink} strokeWidth={2.2} /><circle cx="118" cy="96" r="4" fill="#f3b8c6" stroke={ink} strokeWidth={1.6} /><circle cx="126" cy="104" r="1.8" fill={ink} /><path d="M88 128 l-6 6 M108 129 l7 5" stroke={ink} strokeWidth={2.6} strokeLinecap="round" /></g>
    <g className={stopped ? 'c6-pop' : undefined}><rect x="184" y="52" width="58" height="46" rx="10" fill={stopped ? '#ba5a40' : '#fff'} stroke={stopped ? '#8c2a19' : ink} strokeWidth={2.6} /><rect x="205" y="67" width="16" height="16" rx="2" fill={stopped ? '#fff' : '#ba5a40'} /></g>
    <text x="213" y="116" textAnchor="middle" fontSize={12} fontWeight={850} fill={ink}>Interrupt</text>
  </svg>
}

/** break and continue = looking for a key in a chest of drawers. */
export function Drawers({ items, open, stop, skip = [] }: { items: readonly string[]; /** Drawers opened so far. */ open: number; stop?: number; skip?: readonly number[] }) {
  return <ol className="c6-drawers" aria-label="서랍을 위에서부터 여는 그림">{items.map((item, index) => {
    const state = index >= open ? (stop !== undefined && open > stop ? 'never' : undefined) : index === stop ? 'found' : skip.includes(index) ? 'skip' : 'open'
    return <li key={index} data-state={state} data-now={index === open - 1 || undefined}>
      <small>{index + 1}번 서랍</small><b>{index < open ? item || '비었음' : ''}</b>
      <span>{state === 'found' ? '찾음 · 여기서 끝' : state === 'never' ? '열지 않음' : state === 'skip' ? '비었으니 다음으로' : state === 'open' ? '확인함' : '닫힘'}</span>
    </li>
  })}</ol>
}

/** Cookies left on the tray. */
export function CookieTray({ count, all = 3 }: { count: number; all?: number }) {
  return <svg className="illo c6-tray" viewBox="0 0 190 96" role="img" aria-label={`쿠키 ${count}개가 남은 쟁반`}>
    <path d="M8 66 H182 L170 84 H20 z" fill="#e3ebf7" stroke={ink} strokeWidth={2.4} strokeLinejoin="round" />
    {Array.from({ length: all }, (_, index) => {
      const x = 42 + index * 53
      return index < count ? <g key={index}><circle cx={x} cy="44" r="21" fill="#e3b873" stroke={ink} strokeWidth={2.2} />{[[-7, -6], [6, -8], [2, 5], [-9, 7], [10, 4]].map(([dx, dy]) => <circle key={dx} cx={x + dx} cy={44 + dy} r="2.8" fill="#6d4526" />)}</g>
        : <circle key={index} cx={x} cy="44" r="21" fill="none" stroke="#9fb0ca" strokeWidth={2} strokeDasharray="5 5" />
    })}
    <text x="95" y="80" textAnchor="middle" fontSize={11.5} fontWeight={850} fill={ink}>{count ? `남은 쿠키 ${count}개` : '품절'}</text>
  </svg>
}

export type Tickets = { call: string; made: readonly number[]; shown: number; /** The number that is written but never comes out. */ end?: number; err?: string }

/** range = a ticket machine: numbers come out one by one, the end number never does. */
export function Dispenser({ call, made, shown, end, err }: Tickets) {
  return <div className="c6-machine" aria-label={`번호표 발급기 ${call} · ${made.slice(0, shown).join(', ') || '아직 없음'}`}>
    <span className="c6-machine-box"><small>번호표 발급기</small><code>{call}</code><i /></span>
    <ol>{err ? <li className="c6-ticket" data-bad>{err}</li> : <>
      {made.map((value, index) => <li key={index} className="c6-ticket" data-on={index < shown || undefined} data-now={index === shown - 1 || undefined}>{value}</li>)}
      {end !== undefined && <li className="c6-ticket c6-ticket-end" data-on={shown >= made.length || undefined}>{end}<small>안 나옴</small></li>}
    </>}</ol>
  </div>
}

/** Accumulating = the lecture 03 piggy bank; `lost` are the banks thrown away by a reset inside the loop. */
export function Banks({ value, old, lost }: { value: number; old?: number; lost?: readonly number[] }) {
  if (!lost) return <span className="c6-bank"><PiggyBank on={old === undefined ? 0 : 1} value={value} old={old} drop={old === undefined ? undefined : 'in'} key={value} /></span>
  return <div className="c6-banks">
    {lost.map((amount, index) => <span key={index} className="c6-bank" data-lost><PiggyBank on={-1} value={amount} /><small>버려진 저금통</small></span>)}
    <span className="c6-bank"><PiggyBank on={0} value={value} /><small>지금 저금통</small></span>
  </div>
}

/** Filtering = a sieve over an empty basket. */
export function Sieve({ items, pass, shown }: { items: readonly string[]; pass: (item: string) => boolean; shown: number }) {
  return <div className="c6-sieve" aria-label="체로 거르는 그림">
    <ol className="c6-sieve-in">{items.map((item, index) => <li key={item} data-state={index < shown ? (pass(item) ? 'gone' : 'stay') : undefined}>{item}</li>)}</ol>
    <span className="c6-mesh"><b>"라테"가 들어 있나?</b></span>
    <ol className="c6-basket" aria-label="빈 바구니에 담긴 값">{items.map((item, index) => ({ item, index })).filter(({ item, index }) => index < shown && pass(item)).map(({ item }) => <li key={item}>{item}</li>)}
      {!items.slice(0, shown).some(pass) && <li className="c6-basket-empty">빈 바구니</li>}</ol>
  </div>
}

/** Mapping = the same treatment for every value, one new value each. */
export function Treat({ rows, shown, by }: { rows: readonly (readonly [string, string])[]; shown: number; by: string }) {
  const spaced = (text: string) => text.replaceAll(' ', '␣')
  return <ol className="c6-treat" aria-label={`칸마다 ${by}`}>{rows.map(([from, to], index) => <li key={from} data-on={index < shown || undefined} data-now={index === shown - 1 || undefined}>
    <code>{spaced(from)}</code><span aria-hidden="true"><small>{by}</small>→</span><code>{index < shown ? to : '?'}</code>
  </li>)}</ol>
}

/** A comprehension and the loop it stands for, part by part. */
export function OneLine({ beat }: { beat: number }) {
  const parts = ['name', 'for name in menu', 'if "라테" in name']
  const order = [1, 2, 0]
  const lit = beat >= 1 && beat <= 3 ? order[beat - 1] : -1
  const seen = (part: number) => beat > order.indexOf(part)
  return <div className="c6-oneline">
    <p className="c6-comp"><span>[</span>{parts.map((part, index) => <code key={part} data-part={index} data-on={lit === index || undefined} data-seen={seen(index) || undefined}>{part}</code>)}<span>]</span></p>
    <ol className="c6-comp-long">
      <li data-seen={beat >= 4 || undefined}><code>latte = []</code></li>
      {[[1, 'for name in menu:', 0], [2, 'if "라테" in name:', 1], [0, 'latte.append(name)', 2]].map(([part, code, depth]) => <li key={part} data-part={part} data-on={lit === part || undefined} data-seen={seen(part as number) || undefined} style={{ marginLeft: `${Number(depth) * 1.3}rem` }}>
        <code>{code}</code><small>{part === 1 ? '어디서 꺼내나' : part === 2 ? '어떤 것만' : '무엇을 담나'}</small></li>)}
    </ol>
  </div>
}

/* ---------------------------------------------------------------- lecture 06 at a glance */

const stations = [
  { name: 'while 조건', pic: '설거지', say: '참인 동안 다시 묻기' },
  { name: 'break · continue', pic: '서랍 찾기', say: '끝내기 · 다음으로' },
  { name: 'for · range', pic: '검수원 · 번호표', say: '칸마다 한 번씩' },
  { name: '세 가지 패턴', pic: '저금통 · 체', say: '모으기 · 거르기 · 바꾸기' },
  { name: '지출 정리', pic: '식비 23,000원', say: '한 건씩 풀고 골라 더하기' },
] as const

export function LoopFlow({ beat }: { beat: number }) {
  const next = beat > stations.length
  return <div className="c4-flow">
    <ol className="c4-flow-steps">{stations.map((station, index) => <li key={station.name} data-on={index < beat || undefined} data-now={index === beat - 1 || undefined}>
      <code>{station.name}</code><b>{station.pic}</b><small>{station.say}</small>
    </li>)}</ol>
    <div className="c4-next" data-on={next || undefined}>
      <small>강의 07 · 딕셔너리</small>
      <span className="c4-list"><code>expense[2]</code><code>→</code><code>expense["금액"]</code></span>
      <b>번호 대신 이름표로 값을 찾습니다</b>
    </div>
  </div>
}
