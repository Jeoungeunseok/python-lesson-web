import { Fragment, type ReactNode } from 'react'
import { VarBox } from './parts'
import { Printout } from './pictures02'
import { Train, type Box, type TrainView } from './pictures05'
import { Clipboard, Lockers, type BoardView, type LockerView } from './pictures07'
import type { Step } from './operators03'

/* Lecture 08 · 함수 (2026-12-24). One picture for the whole lecture: a café kitchen seen from the
   counter. The caller says an order on the left, the recipe card in the kitchen is the function
   (title = name, blanks = parameters, numbered lines = body, sticky notes = local variables), and
   what comes out of the window on the right is the return value. Boxes under the kitchen are the
   variables outside. The trains, lockers and clipboards of lectures 05 and 07 are the data. */

/* ---------------------------------------------------------------- the kitchen */

export type Blank = { name: string; value?: string; /** Written in pencil: the default value. */ preset?: string; /** Type hint. */ hint?: string; state?: 'on' | 'good' | 'bad' }
/** Which numbered part of the card is being pointed at (8-1 다섯 칸). */
export type Part = 'def' | 'blank' | 'return' | 'memo' | 'doc'
export type Give = { kind: 'value' | 'none' | 'tray' | 'error'; text: string; items?: readonly string[] }
export type CardView = {
  name: string
  blanks?: readonly Blank[]
  /** *names: the blank is a basket that takes any number of values. */
  basket?: { name: string; items?: readonly string[] }
  doc?: string
  back?: string
  /** Body lines; two leading spaces = one step deeper. */
  body: readonly string[]
  /** none = not written yet, draft = being written, pinned = remembered, sealed = Python's own card. */
  state?: 'none' | 'draft' | 'pinned' | 'sealed'
  at?: number
  off?: readonly number[]
  /** What the caller says. '' = nobody is calling. */
  call?: string
  /** A value that has no blank to go into. */
  extra?: string
  err?: { at: 'call' | 'card' | number; text: string }
  /** print inside the kitchen: heard, but nothing is handed over. */
  shout?: string
  memo?: readonly Box[]
  /** The function has ended: the notes are thrown away. */
  tossed?: boolean
  give?: Give
  /** This function does not use the window (nothing to show there). */
  noWindow?: boolean
  part?: Part
  numbered?: boolean
  note?: string
}

/** The card of the next press: the text stays, the marks of the last press do not. A new call
    starts with empty blanks, no notes and an empty window. */
export const nextCard = (card: CardView | undefined, change: Partial<CardView>): CardView => ({
  ...(card ?? { name: '', body: [] }), at: undefined, off: undefined, extra: undefined, err: undefined, shout: undefined, part: undefined, note: undefined,
  ...(change.call !== undefined && change.call !== card?.call ? { memo: undefined, tossed: undefined, give: undefined, blanks: card?.blanks?.map(blank => ({ ...blank, value: undefined, state: undefined })), basket: card?.basket && { name: card.basket.name } } : {}),
  ...change,
})

const partNo: Record<Part, string> = { def: '①', blank: '②', return: '③', memo: '④', doc: '⑤' }

function Mark({ part, card }: { part: Part; card: CardView }) {
  return card.numbered ? <b className="c8-mark" data-on={card.part === part || undefined}>{partNo[part]}</b> : null
}

const keyed = (code: string) => {
  const key = code.match(/^(for|if|else|elif|return|print)\b/)?.[1]
  return key ? <><b data-key={key}>{key}</b>{code.slice(key.length)}</> : code
}

/** A call may break after a bracket or a comma, never inside a value. */
const Breaks = ({ text }: { text: string }) => <>{text.trim().split(/(?<=\(|, )/).map((piece, index) => <Fragment key={index}>{index > 0 && <wbr />}<span className="c8-piece">{piece}</span></Fragment>)}</>

export function Kitchen(card: CardView) {
  const { name, blanks = [], basket, doc, body, state = 'pinned', at, off = [], call, extra, err, shout, memo = [], tossed, give, noWindow, part, note } = card
  const out = give ?? undefined
  const says = [state === 'none' ? '아직 만들지 않은 함수' : `함수 ${name}`, call ? `호출 ${call}` : '호출 전', ...blanks.filter(blank => blank.value).map(blank => `${blank.name}에 ${blank.value}`), out ? `돌려준 값 ${out.text}` : '', err?.text ?? ''].filter(Boolean).join(' · ')
  return <div className="c8-kitchen" data-window={!noWindow || undefined} role="img" aria-label={says}>
    <div className="c8-caller">
      <small>부른 곳</small>
      <span className="c8-bubble" data-on={Boolean(call) || undefined} data-bad={err?.at === 'call' || undefined}>{call ? <code><Breaks text={call} /></code> : <em>아직 부르지 않음</em>}{extra && <i className="c8-extra">{extra}<small>칸 없음</small></i>}</span>
      {err?.at === 'call' && <b className="c8-err">{err.text}</b>}
    </div>
    <span className="c8-go" data-on={Boolean(call) && err?.at !== 'call' || undefined} aria-hidden="true">→</span>
    <div className="c8-card" data-state={state} data-bad={err?.at === 'card' || undefined}>
      {state === 'none' ? <p className="c8-nocard">이 이름의 카드가 없음</p> : <>
        <header data-part={part === 'def' || undefined}>
          <Mark part="def" card={card} />
          <code className="c8-title">{state !== 'sealed' && <><b data-key="def">def</b> </>}{name}</code>
          <span className="c8-blanks" data-part={part === 'blank' || undefined}>
            <Mark part="blank" card={card} />
            {basket ? <span className="c8-basket"><small>*{basket.name}</small><span>{(basket.items ?? []).map((item, index) => <i key={index}>{item}</i>)}{!basket.items?.length && <em>{basket.items ? '빈 바구니' : '바구니'}</em>}</span></span>
              : blanks.length ? blanks.map(blank => <span key={blank.name} className="c8-blank" data-state={blank.state} data-full={blank.value !== undefined || undefined}>
                <small>{blank.name}{blank.hint && <em>: {blank.hint}</em>}</small>
                <b data-pencil={blank.value === undefined && blank.preset !== undefined || undefined}>{blank.value ?? blank.preset ?? ' '}</b>
              </span>) : <span className="c8-noblank">( ) 빈칸 없음</span>}
          </span>
          {card.back && <code className="c8-hint" data-part={part === 'return' || undefined}>→ {card.back}</code>}
        </header>
        {doc && <p className="c8-doc" data-part={part === 'doc' || undefined}><Mark part="doc" card={card} />"""{doc}"""</p>}
        <div className="c8-work">
        <ol className="c8-body">{state === 'sealed' ? <li className="c8-sealed">파이썬이 미리 적어 둔 순서</li> : body.map((text, index) => {
          const depth = (text.length - text.trimStart().length) / 2
          const code = text.trim()
          const bad = err?.at === index
          const mine = part === 'return' && code.startsWith('return') || part === 'memo' && code.startsWith('total =')
          return <li key={index} style={{ marginLeft: `${depth * 1.1}rem` }} data-state={bad ? 'bad' : at === index ? 'now' : off.includes(index) ? 'off' : undefined} data-part={mine || undefined}>
            {code.startsWith('return') && <Mark part="return" card={card} />}{code.startsWith('total =') && <Mark part="memo" card={card} />}
            <code>{keyed(code)}</code>
            {off.includes(index) && <small>실행 안 함</small>}
          </li>
        })}</ol>
        {memo.length > 0 && <div className="c8-memos" data-tossed={tossed || undefined}><small>{tossed ? '버린 메모지' : '주방 메모지'}</small>{memo.map(item => <span key={item.name} className="c8-memo" data-on={item.on || undefined}><small>{item.name}</small><b key={item.value}>{item.value}</b></span>)}</div>}
        </div>
        {shout && <p className="c8-shout"><small>주방의 혼잣말</small>{shout}</p>}
        {typeof err?.at === 'number' || err?.at === 'card' ? <b className="c8-err">{err.text}</b> : null}
      </>}
      {state === 'draft' && <small className="c8-pin">적는 중</small>}
      {note && <small className="c8-note">{note}</small>}
    </div>
    {!noWindow && <>
      <span className="c8-go" data-on={Boolean(out) && out?.kind !== 'error' || undefined} aria-hidden="true">→</span>
      <div className="c8-window" data-kind={out?.kind}>
        <small>창구 · return</small>
        {out?.kind === 'tray' ? <span className="c8-tray">{out.items?.map((item, index) => <b key={index}>{item}</b>)}<small>쟁반 · 튜플</small></span>
          : <b className="c8-out" key={out?.text}>{out?.text ?? '?'}</b>}
      </div>
    </>}
  </div>
}

/* ---------------------------------------------------------------- copied code */

export type Copy = { title: string; lines: readonly string[]; out?: string; state?: 'good' | 'bad' | 'on'; mark?: number; tag?: string }

/** The same lines written again and again on separate slips. */
export function Copies({ slips }: { slips: readonly Copy[] }) {
  return <ol className="c8-copies" data-n={slips.length}>{slips.map(slip => <li key={slip.title} data-state={slip.state}>
    <b>{slip.title}</b>
    {slip.lines.map((line, index) => <code key={index} data-mark={slip.mark === index || undefined}>{line}</code>)}
    {slip.out !== undefined && <span>{slip.out || ' '}</span>}
    {slip.tag && <small>{slip.tag}</small>}
  </li>)}</ol>
}

/* ---------------------------------------------------------------- several cards working together */

export type Crew = { boss: string; out?: string; cards: readonly { name: string; give?: string; on?: boolean; done?: boolean }[] }

/** A function that calls other functions: the helpers stand under it and hand their results up. */
export function CrewCards({ boss, cards }: Crew) {
  return <div className="c8-crew">
    <p className="c8-boss"><small>부르는 함수</small><code>{boss}</code></p>
    <ol>{cards.map(card => <li key={card.name} data-on={card.on || undefined} data-done={card.done || undefined}>
      <code>{card.name}</code><b>{card.give ?? '?'}</b>
    </li>)}</ol>
  </div>
}

/* ---------------------------------------------------------------- one example */

export type FnView = {
  copies?: readonly Copy[]
  trains?: readonly TrainView[]
  boards?: readonly BoardView[]
  lockers?: readonly LockerView[]
  card?: Partial<CardView>
  crew?: Crew | null
  /** Variables outside the function. */
  boxes?: readonly Box[]
  /** Records and lists that came back. */
  got?: readonly BoardView[]
}
export type FnBeat = Step & FnView & { say?: string | readonly string[] }
export type FnExample = { label: string; start: FnView; beats: readonly FnBeat[] }

const lines = (say: FnBeat['say']) => say === undefined ? [] : typeof say === 'string' ? [say] : [...say]
const parts = ['copies', 'trains', 'boards', 'lockers', 'crew', 'boxes', 'got'] as const

/** The view after `beat` presses: each press replaces only the parts it names. */
export function fnAt(example: FnExample, beat: number): FnView & { out: string[] } {
  const view: FnView = { ...example.start }
  const out: string[] = []
  example.beats.slice(0, beat).forEach(item => {
    parts.forEach(part => { if (item[part] !== undefined) (view as Record<string, unknown>)[part] = item[part] })
    if (item.card) view.card = nextCard(view.card as CardView | undefined, item.card)
    out.push(...lines(item.say))
  })
  return { ...view, out }
}

export function FnStage({ view, room = 0 }: { view: FnView & { out?: readonly string[] }; /** Printed lines the whole example needs, so the paper keeps its size. */ room?: number }) {
  const { copies = [], trains = [], boards = [], lockers = [], card, crew, boxes = [], got = [], out = [] } = view
  const paper: ReactNode[] = [...out]
  while (paper.length < room) paper.push(' ')
  return <div className="c6-stage c7-stage c8-stage">
    {trains.length > 0 && <div className="c5-tracks c6-tracks">{trains.map((train, index) => <Train key={index} {...train} />)}</div>}
    {boards.map((board, index) => <Clipboard key={index} {...board} />)}
    {copies.length > 0 && <Copies slips={copies} />}
    {card && <Kitchen {...(card as CardView)} />}
    {crew && <CrewCards {...crew} />}
    {got.map((board, index) => <Clipboard key={index} {...board} />)}
    {lockers.length > 0 && <div className="c8-pair">{lockers.map((item, index) => <Lockers key={index} {...item} />)}</div>}
    {(boxes.length > 0 || room > 0) && <div className="c8-outside">
      {boxes.length > 0 && <div className="c6-boxes"><small className="c8-outname">함수 밖</small>{boxes.map(box => <span key={box.name} className="c6-box" style={{ minWidth: `calc(${box.name.length * .5}rem + 2.2rem)` }}><VarBox {...box} /></span>)}</div>}
      {room > 0 && <Printout lines={paper} />}
    </div>}
  </div>
}

export function FnPicture({ example, beat }: { example: FnExample; beat: number }) {
  return <FnStage view={fnAt(example, beat)} room={example.beats.reduce((sum, item) => sum + lines(item.say).length, 0)} />
}

/* ---------------------------------------------------------------- lecture 08 at a glance */

const stations = [
  { name: 'def · 이름()', pic: '레시피 카드', say: '한 번 만들고 여러 번 부름' },
  { name: '(items, qty=1)', pic: '주문서의 빈칸', say: '순서로 · 이름으로 · 기본값' },
  { name: 'return', pic: '창구로 건네기', say: '만나면 끝 · 없으면 None' },
  { name: '안과 밖', pic: '주방 메모지', say: '끝나면 사라짐' },
  { name: '"""설명""" · *', pic: '카드 설명 · 바구니', say: '쓰는 사람을 위한 안내' },
  { name: '함수 네 개', pic: '지출 보고서', say: '24,500원 · 식비 23,000원' },
] as const

export function FnFlow({ beat }: { beat: number }) {
  const next = beat > stations.length
  return <div className="c4-flow">
    <ol className="c4-flow-steps">{stations.map((station, index) => <li key={station.name} data-on={index < beat || undefined} data-now={index === beat - 1 || undefined}>
      <code>{station.name}</code><b>{station.pic}</b><small>{station.say}</small>
    </li>)}</ol>
    <div className="c4-next" data-on={next || undefined}>
      <small>강의 09 · 파일</small>
      <span className="c4-list">{['커널 다시 시작', '변수는 사라짐', '파일은 남음'].map((item, index) => <code key={item} style={{ animationDelay: `${index * 160}ms` }}>{item}{index < 2 ? ' →' : ''}</code>)}</span>
      <b>지출 기록을 파일에 저장하고 다시 읽습니다</b>
    </div>
  </div>
}
