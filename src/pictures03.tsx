import type { ReactNode } from 'react'
import { CupToBottle } from './illustrations'
import { Gatekeepers, PiggyBank } from './illustrations03'
import { won } from './course'

/* Lecture 03 · scene pictures (2026-12-16, after lecture 13's rule: the stage shows the values
   changing; the expression of the current step is only a caption under the picture).
   Every picture is drawn from `beat`, the number of steps the learner has pressed. */

const py = (value: boolean) => value ? 'True' : 'False'

/* ---------------------------------------------------------------- calculation tree */

export type Leaf = { t: string; sub?: string; bad?: boolean }
export type Branch = { op: string; l: Tree; r: Tree; v: string; bad?: boolean }
export type Tree = Leaf | Branch
const isBranch = (tree: Tree): tree is Branch => 'op' in tree

type Placed = { tree: Tree; x: number; y: number; order: number; parent?: Placed; kids: Placed[] }

/** Leaves sit side by side; an operator sits above the middle of its two values. Operators are
    numbered in the order Python finishes them (children first). */
function place(tree: Tree, depth: number, next: { leaf: number; order: number }, parent?: Placed): Placed {
  const node: Placed = { tree, x: 0, y: depth, order: -1, parent, kids: [] }
  if (isBranch(tree)) {
    node.kids = [place(tree.l, depth + 1, next, node), place(tree.r, depth + 1, next, node)]
    node.x = (node.kids[0].x + node.kids[1].x) / 2
    node.order = next.order++
  } else node.x = next.leaf++
  return node
}

const all = (node: Placed): Placed[] => [node, ...node.kids.flatMap(all)]
const textWidth = (text: string) => Math.max(40, text.length * 8.6 + 18)

/** A calculation drawn as a tree. Each press folds the next operator into its value; the values
    it used fade. `error` marks the press that stops Python (a red chip replaces the whole tree). */
export function CalcTree({ trees, folded, error, label }: { trees: readonly Tree[]; folded: number; error?: string; label: string }) {
  const next = { leaf: 0, order: 0 }
  const roots = trees.map(tree => { const root = place(tree, 0, next); next.leaf += 0.6; return root })
  const nodes = roots.flatMap(all)
  const depth = Math.max(...nodes.map(node => node.y))
  const W = 86, H = 58, top = 26
  const width = next.leaf * W - 0.6 * W + 20
  const height = top + depth * H + 44
  const X = (node: Placed) => 10 + node.x * W + W / 2
  const Y = (node: Placed) => top + node.y * H
  const gone = (node: Placed): boolean => Boolean(node.parent && ((node.parent.order >= 0 && node.parent.order < folded) || gone(node.parent)))
  const stopped = Boolean(error) && folded > 0
  return <figure className="calc-tree" aria-label={label}>
    <svg viewBox={`0 0 ${width} ${height}`} width={width * 1.12} height={height * 1.12} role="img" aria-label={label}>
      {nodes.filter(node => node.kids.length).map(node => node.kids.map((kid, k) => <line key={`${node.order}-${k}`}
        x1={X(node)} y1={Y(node)} x2={X(kid)} y2={Y(kid)} className="calc-edge" data-gone={gone(kid) || undefined} />))}
      {nodes.map((node, index) => {
        const tree = node.tree
        const faded = gone(node)
        if (isBranch(tree)) {
          const done = node.order < folded && !stopped
          const now = node.order === folded - 1 && !stopped
          const upcoming = node.order === folded && !stopped
          if (done) {
            const w = textWidth(tree.v)
            return <g key={index} className="calc-value" data-now={now || undefined} data-gone={faded || undefined}>
              <rect x={X(node) - w / 2} y={Y(node) - 15} width={w} height={30} rx={8} />
              <text x={X(node)} y={Y(node) + 5.5}>{tree.v}</text>
            </g>
          }
          return <g key={index} className="calc-op" data-next={upcoming || undefined} data-bad={(stopped && tree.bad) || undefined} data-gone={faded || undefined}>
            <circle cx={X(node)} cy={Y(node)} r={19} />
            <text x={X(node)} y={Y(node) + 5}>{tree.op}</text>
          </g>
        }
        const w = textWidth(tree.t)
        return <g key={index} className="calc-leaf" data-gone={faded || undefined} data-bad={(stopped && tree.bad) || undefined}>
          <rect x={X(node) - w / 2} y={Y(node) - 15} width={w} height={30} rx={6} />
          <text x={X(node)} y={Y(node) + 5}>{tree.t}</text>
          {tree.sub && <text className="calc-sub" x={X(node)} y={Y(node) + 29}>{tree.sub}</text>}
        </g>
      })}
    </svg>
    {stopped && <span className="calc-stop">{error}</span>}
  </figure>
}

/* ---------------------------------------------------------------- sharing out */

function Person({ empty }: { empty?: boolean }) {
  return <svg className="share-person" viewBox="0 0 40 44" aria-hidden="true" data-empty={empty || undefined}>
    <circle cx="20" cy="12" r="9" /><path d="M4 42 q0 -18 16 -18 q16 0 16 18 z" />
  </svg>
}

/** An amount shared among people: each gets the quotient, the remainder stays aside.
    With 0 people there is nobody to give to, and Python stops. */
export function ShareOut({ amount, people, shared, each, left, op = '÷', error, showLeft = shared }: {
  amount: string; people: number; shared: boolean; each?: string; left?: string; op?: string; error?: string; showLeft?: boolean
}) {
  return <div className="share" data-shared={shared || undefined}>
    <div className="share-top"><span className="share-pile">{amount}</span><span className="share-op">{op} {people}명</span></div>
    {people > 0
      ? <div className="share-row">
        {Array.from({ length: people }, (_, i) => <div key={i} className="share-cell"><Person /><b data-on={shared || undefined} style={{ animationDelay: `${i * 160}ms` }}>{each}</b></div>)}
        <div className="share-cell share-left"><span className="share-left-tag">남는 돈</span><b data-on={showLeft || undefined} style={{ animationDelay: shared && showLeft ? '520ms' : '0ms' }}>{left}</b></div>
      </div>
      : <div className="share-row share-empty">
        <div className="share-cell"><Person empty /><small>사람이 없음</small></div>
        {shared && <span className="share-stop">{error ?? 'ZeroDivisionError'}</span>}
      </div>}
  </div>
}

/* ---------------------------------------------------------------- power */

/** `2 ** 3` as dots that double, `10 ** 6` as zeros that line up behind the 1. */
export function PowerPicture({ beat }: { beat: number }) {
  const dots = beat >= 1 ? 8 : 2
  return <div className="power">
    <div className="power-card" data-on={beat === 1 || undefined}>
      <code>2 ** 3</code>
      <span className="power-chain">{['2', '× 2', '× 2'].map((part, i) => <b key={i} data-on={beat >= 1 || i === 0 || undefined}>{part}</b>)}</span>
      <span className="power-dots">{Array.from({ length: 8 }, (_, i) => <i key={i} data-on={i < dots || undefined} style={{ animationDelay: `${i * 70}ms` }} />)}</span>
      <b className="power-result" data-on={beat >= 1 || undefined}>{beat >= 1 ? '8' : '?'}</b>
    </div>
    <div className="power-card" data-on={beat === 2 || undefined}>
      <code>10 ** 6</code>
      <span className="power-digits"><b>1</b>{Array.from({ length: 6 }, (_, i) => <b key={i} data-on={beat >= 2 || undefined} style={{ animationDelay: `${i * 110}ms` }}>0</b>)}</span>
      <small>{beat >= 2 ? '0이 6개 · 백만' : '10을 6번 곱하면 0이 몇 개?'}</small>
    </div>
  </div>
}

/* ---------------------------------------------------------------- letters */

/** One string drawn as letter cars (강의 02 기차). `mark` colours cars: hit, miss, gone, new. */
export function Letters({ text, mark, label, quote = true }: {
  text: string; mark?: (index: number) => 'hit' | 'miss' | 'gone' | 'new' | 'look' | undefined; label?: ReactNode; quote?: boolean
}) {
  return <div className="letters">
    {label && <span className="letters-label">{label}</span>}
    <span className="letters-row">{quote && <i className="letters-quote">"</i>}{Array.from(text, (char, index) =>
      <span key={index} className="letter" data-mark={mark?.(index)} style={{ animationDelay: `${index * 40}ms` }}>{char === ' ' ? '␣' : char}</span>)}{quote && <i className="letters-quote">"</i>}</span>
  </div>
}

/** 3-2 · stock boxes and a greeting that grows. */
export function StockPicture({ pick, beat }: { pick: number; beat: number }) {
  if (pick === 0) return <div className="stock">
    <span className="stock-label"><code>stock</code> {beat >= 1 ? 9 : 10}개</span>
    <div className="stock-shelf">{Array.from({ length: 10 }, (_, i) => <span key={i} className="stock-box" data-out={(beat >= 1 && i === 9) || undefined} />)}</div>
    <small>{beat >= 1 ? '지금 값 10에서 1을 빼고, 9를 다시 담음' : '재고 10개'}</small>
  </div>
  return <div className="stock">
    <Letters text={beat >= 1 ? '안녕하세요' : '안녕'} label={<code>message</code>} mark={index => index >= 2 ? 'new' : undefined} />
    <small>{beat >= 1 ? '문자열 += 문자열 → 뒤에 이어 붙여 다시 담음' : '지금 값 "안녕"'}</small>
  </div>
}

/** 3-3 · a string of digits next to an integer. */
export function TypesPicture({ pick, beat }: { pick: number; beat: number }) {
  const converted = pick === 2 && beat >= 1
  const failed = (pick === 1 || pick === 3) && beat >= 1
  const text = pick === 3 ? '금액 미입력' : '15000'
  const sign = ['==', '>=', '==', 'int()'][pick]
  const answer = pick === 0 && beat >= 1 ? 'False' : pick === 2 && beat >= 2 ? 'True' : undefined
  return <div className="types" data-failed={failed || undefined}>
    <div className="types-side">
      {converted
        ? <span className="types-int types-new">15000</span>
        : <Letters text={text} mark={() => failed && pick === 3 ? 'miss' : undefined} />}
      <small>{converted ? 'int · 정수' : 'str · 글자 줄'}</small>
    </div>
    <span className="types-sign">{sign}</span>
    <div className="types-side">
      {pick === 3
        ? <span className="types-int types-ghost">정수?</span>
        : <span className="types-int">15000</span>}
      <small>{pick === 3 ? '정수로 바꿀 수 없음' : 'int · 정수'}</small>
    </div>
    {answer && <b className="types-answer" data-value={answer}>{answer}</b>}
    {failed && <b className="types-answer" data-value="error">{pick === 1 ? '크기를 비교할 수 없음' : '숫자가 아닌 글자'}</b>}
  </div>
}

/** 3-3 · two strings compared car by car. Different letters turn red. */
export function CompareLetters({ left, right, compared, label }: { left: string; right: string; compared: boolean; label?: string }) {
  const same = (index: number) => left[index] === right[index]
  return <div className="compare-letters" data-compared={compared || undefined}>
    {label && <span className="letters-label">{label}</span>}
    <Letters text={left} mark={index => compared ? (same(index) ? 'hit' : 'miss') : undefined} />
    <Letters text={right} mark={index => compared ? (same(index) ? 'hit' : 'miss') : undefined} />
  </div>
}

/** 3-5 · a search window over the letters: found, not found, or a number that does not fit. */
export function ScanLetters({ text, find, beat, kind }: { text: string; find: string; beat: number; kind: 'miss' | 'type' | 'hit' }) {
  const hitAt = text.indexOf(find)
  return <div className="scan">
    <span className="scan-find" data-kind={kind === 'type' ? 'number' : 'text'}>{kind === 'type' ? find : `"${find}"`}</span>
    <Letters text={text} mark={index => beat === 0 ? undefined : kind === 'hit' && index === hitAt ? 'hit' : kind === 'miss' ? 'look' : undefined} />
    <small className="scan-answer" data-kind={beat >= 1 ? kind : undefined}>{beat === 0 ? '찾을 값과 찾을 곳'
      : kind === 'hit' ? `${hitAt}번 칸에서 찾음 → True` : kind === 'miss' ? '소문자 a는 없음 · A는 다른 글자 → False' : '숫자는 글자 칸에 맞지 않음 → TypeError'}</small>
  </div>
}

/** 3-5 · an email checked one rule at a time. */
export function EmailLetters({ value, beat, withLength }: { value: string; beat: number; withLength: boolean }) {
  const clean = value.trim().toLowerCase()
  const trimmed = beat >= 1
  const text = trimmed ? clean : value
  const at = clean.indexOf('@')
  const checks = [
    { name: '@ 있음', ok: clean.includes('@'), from: 2 },
    { name: '공백 없음', ok: !clean.includes(' '), from: 3 },
    ...(withLength ? [{ name: '6글자 이상', ok: clean.length >= 6, from: 4 }] : []),
  ]
  const done = beat >= checks.length + 2
  const mark = (index: number) => {
    if (!trimmed) return value[index] === ' ' ? 'miss' as const : /[A-Z]/.test(value[index]) ? 'look' as const : undefined
    if (beat === 2) return index === at ? 'hit' as const : undefined
    if (beat === 3) return clean[index] === ' ' ? 'miss' as const : undefined
    if (withLength && beat === 4) return 'look' as const
    return undefined
  }
  return <div className="email">
    <Letters text={text} mark={mark} label={trimmed ? <><code>clean_email</code>{withLength && beat >= 4 && <b className="email-len">{clean.length}글자</b>}</> : <code>email</code>} />
    <ul className="email-checks">{checks.map(check => <li key={check.name} data-state={beat >= check.from ? (check.ok ? 'ok' : 'no') : undefined}>{check.name}</li>)}</ul>
    <b className="email-result" data-value={done ? py(checks.every(check => check.ok)) : undefined}>{done ? `passes_rule: ${py(checks.every(check => check.ok))}` : 'passes_rule: ?'}</b>
  </div>
}

/* ---------------------------------------------------------------- receipt flow */

export const receiptStages = ['입력', '합계', '판단', '나누기'] as const

/** The four parts of the receipt program; `active` is the part working now. */
export function Pipeline({ active, done }: { active: number; done: number }) {
  return <ol className="pipeline" aria-label="영수증 코드의 네 부분">{receiptStages.map((name, index) => <li key={name}
    data-state={index === active ? 'now' : index < done ? 'done' : undefined}><span>{index + 1}</span>{name}</li>)}</ol>
}

/** input() gives a string; int() pours it into a number bottle, or stops when it cannot. */
export function InputPour({ text, beat }: { text: string; beat: number }) {
  const fails = Number.isNaN(Number(text))
  return <div className="pour" data-failed={(fails && beat >= 1) || undefined}>
    <CupToBottle text={text} step={beat >= 1 ? 1 : 0} failed={fails} names={['입력값', '수량']} />
    {fails && beat >= 1 && <span className="pour-stop">ValueError · 정수 병에 담을 수 없음</span>}
  </div>
}

/* 3-6 · the receipt program in four parts; the picture of the part chosen works under the strip. */
export function PartPicture({ part, beat, lastBeat, total = 14000, cups = 2 }: { part: number; beat: number; lastBeat?: boolean; total?: number; cups?: number }) {
  if (part === 0) return <CupToBottle text={String(cups)} step={beat >= 1 ? 1 : 0} names={['입력값', '수량']} />
  if (part === 1) return <PiggyBank key={beat} on={-1} value={beat >= 1 ? total : 0} drop={beat >= 1 && !lastBeat ? 'in' : undefined} />
  if (part === 2) return <Gatekeepers kind="and" on={-1} first={beat >= 1 ? true : undefined} second={beat >= 2 ? total >= 15000 : undefined}
    result={beat >= 3 ? total >= 15000 : undefined} />
  return <ShareOut amount={won(total)} people={3} shared={beat >= 1} each={won(Math.floor(total / 3))} left={won(total % 3)} />
}

