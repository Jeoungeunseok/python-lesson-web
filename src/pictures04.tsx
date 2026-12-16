import type { ReactNode } from 'react'
import type { Step } from './operators03'
import { Printout } from './pictures02'

/* Lecture 04 · scene pictures (2026-12-16, the lecture 03 rule: the stage shows which lines run;
   the code of the current step is only the one-line caption under the picture). Every picture is
   drawn from `beat`, the number of steps the learner has pressed. */

const py = (value: boolean) => value ? 'True' : 'False'

/* ---------------------------------------------------------------- indented blocks */

/** One line of a program drawn as a block. `say` lines are prints: the tag 출력 and the printed
    words instead of the code. `head` lines (if/elif/else) own the deeper blocks under them. */
export type Block = { code?: string; say?: string; depth?: number; head?: boolean; ghost?: boolean }

/** One press: the line Python is on (`at`), the value a condition gave (`val`), what was printed
    (`out`), the lines that are skipped from now on (`skip`), lines passed without a value (`also`),
    and an error that stops the cell (`err`). `halt` is a syntax error: no line runs at all. */
export type RunBeat = Step & { at: number; val?: string; out?: string; skip?: readonly number[]; also?: readonly number[]; err?: string; halt?: boolean }

export type Run = { label: string; blocks: readonly Block[]; beats: readonly RunBeat[] }

export function runState(beats: readonly RunBeat[], beat: number) {
  const ran = new Map<number, string | true>()
  const skip = new Set<number>()
  const out: string[] = []
  let err: { at: number; name: string } | undefined
  let halt = false
  beats.slice(0, beat).forEach(step => {
    if (!step.halt) ran.set(step.at, step.val ?? true)
    step.also?.forEach(line => ran.set(line, true))
    step.skip?.forEach(line => skip.add(line))
    if (step.out !== undefined) out.push(step.out)
    if (step.err) err = { at: step.at, name: step.err }
    if (step.halt) halt = true
  })
  return { ran, skip, out, err, halt, now: beats[beat - 1]?.at }
}

const word = (code: string) => code.match(/^(if|elif|else)\b/)?.[1]

/** The program as indented blocks: lines that ran are lit, skipped lines fade with 건너뜀,
    the line running now is outlined. The printout sits beside it. */
export function RunBlocks({ blocks, beats, beat, output = true, label, row }: { blocks: readonly Block[]; beats: readonly RunBeat[]; beat: number; output?: boolean; label?: string; row?: boolean }) {
  const { ran, skip, out, err, halt, now } = runState(beats, beat)
  /* Long programs put the printout beside the blocks (height is short); short ones put it below. */
  return <div className="c4-run" data-row={row || undefined}>
    <div className="c4-col">
    {halt && <p className="c4-halt">실행 전 검사에서 멈춤 · 실행한 줄 0개</p>}
    <ol className="c4-blocks" aria-label={label ?? '코드 블록 실행 순서'} data-halt={halt || undefined}>
      {blocks.map((block, index) => {
        const depth = block.depth ?? 0
        const value = ran.get(index)
        const bad = err?.at === index
        const state = bad ? 'bad' : halt ? 'off' : now === index ? 'now' : skip.has(index) ? 'skip' : value !== undefined ? 'ran' : undefined
        const key = block.code && word(block.code)
        return <li key={index} data-state={state} data-head={block.head || undefined} data-ghost={block.ghost || undefined}
          style={{ marginLeft: `${depth * 1.7}rem` }} data-depth={depth}>
          <span className="c4-no" aria-hidden="true">{index + 1}</span>
          {block.say !== undefined
            ? <span className="c4-say"><small>출력</small>{block.say}</span>
            : <code className="c4-code">{key ? <><b className="c4-key" data-key={key}>{key}</b>{block.code!.slice(key.length)}</> : block.code}</code>}
          {typeof value === 'string' && !bad && <b className="c4-val" data-value={value}>{value}</b>}
          {bad && <b className="c4-err">{err!.name}</b>}
          {state === 'skip' && <small className="c4-skip">{err ? '실행 안 됨' : '건너뜀'}</small>}
          {block.ghost && state === undefined && <small className="c4-skip">아직 없음</small>}
        </li>
      })}
    </ol>
    </div>
    {output && <Printout lines={out} />}
  </div>
}

/* ---------------------------------------------------------------- roads */

const ink = '#152441'
const hot = '#4156cc'
const good = '#0b5e55'
const stop = '#8c2a19'
const dim = '#b9c5d8'

/** if-else = a fork in the road: the sign asks the question, exactly one road lights up. */
export function ForkRoad({ question, yes, no, result, note }: { question: string; yes: string; no: string; result?: boolean; note?: string }) {
  const road = (lit: boolean | undefined) => ({ stroke: lit === undefined ? '#8fa3c4' : lit ? hot : dim, strokeWidth: lit ? 9 : 7, strokeDasharray: lit === false ? '10 8' : undefined })
  const upper = result === undefined ? undefined : result
  const lower = result === undefined ? undefined : !result
  return <figure className="c4-fork" aria-label={`갈림길 · ${question} 예면 ${yes}, 아니오면 ${no}${result === undefined ? '' : ` · ${result ? '예' : '아니오'} 쪽으로 감`}`}>
    <svg className="illo" viewBox="0 0 320 196" role="img" aria-hidden="true">
      <path d="M14 104 H118" fill="none" strokeLinecap="round" {...road(result === undefined ? undefined : true)} />
      <path d="M118 104 C150 104 150 46 192 46 H232" fill="none" strokeLinecap="round" {...road(upper)} />
      <path d="M118 104 C150 104 150 162 192 162 H232" fill="none" strokeLinecap="round" {...road(lower)} />
      <rect x="236" y="26" width="76" height="40" rx="9" fill={upper ? '#e8edff' : '#fff'} stroke={upper ? hot : ink} strokeWidth={upper ? 3 : 2} opacity={upper === false ? .45 : 1} />
      <text x="274" y="51" textAnchor="middle" fontSize={13} fontWeight={850} fill={ink} opacity={upper === false ? .5 : 1}>{yes}</text>
      <rect x="236" y="142" width="76" height="40" rx="9" fill={lower ? '#e8edff' : '#fff'} stroke={lower ? hot : ink} strokeWidth={lower ? 3 : 2} opacity={lower === false ? .45 : 1} />
      <text x="274" y="167" textAnchor="middle" fontSize={13} fontWeight={850} fill={ink} opacity={lower === false ? .5 : 1}>{no}</text>
      <text x="196" y="32" textAnchor="middle" fontSize={11} fontWeight={800} fill={good}>예 · True</text>
      <text x="196" y="190" textAnchor="middle" fontSize={11} fontWeight={800} fill={stop}>아니오 · False</text>
      {/* the sign post */}
      <path d="M100 104 V24" stroke={ink} strokeWidth={3} />
      <rect x="40" y="12" width="120" height="30" rx="6" fill="#fff1c2" stroke={ink} strokeWidth={2} />
      <text x="100" y="32" textAnchor="middle" fontSize={12.5} fontWeight={850} fill={ink}>{question}</text>
      {result !== undefined && <circle className="c4-walker" cx={222} cy={result ? 46 : 162} r="8" fill={hot} stroke="#fff" strokeWidth={2} />}
    </svg>
    {note && <figcaption>{note}</figcaption>}
  </figure>
}

/** if without else = a road with a detour: the detour runs only when the answer is True,
    and both ways meet again at the door (the line that always runs). */
export function DetourRoad({ question, detour, end, result, done, rain }: { question: string; detour: string; end: string; result?: boolean; done?: boolean; rain?: boolean }) {
  const taken = result === true
  const missed = result === false
  const walker = done ? [236, 150] : taken ? [204, 124] : missed ? [110, 150] : undefined
  return <figure className="c4-fork c4-detour" aria-label={`${question} 예면 ${detour}를 거쳐 ${end}, 아니오면 바로 ${end}`}>
    <svg className="illo" viewBox="0 0 320 196" role="img" aria-hidden="true">
      {rain !== undefined && <g className="c4-cloud" opacity={rain ? 1 : .35}>
        <path d="M30 40 q0 -18 18 -18 q6 -14 22 -10 q14 -8 26 6 q16 0 16 14 q0 12 -14 12 h-58 q-10 0 -10 -4 z" fill="#e3ebf7" stroke={ink} strokeWidth={2} />
        {rain && [44, 60, 76, 92].map(x => <path key={x} d={`M${x} 58 l-5 12`} stroke="#4c82c9" strokeWidth={2.4} strokeLinecap="round" />)}
        <text x="72" y="84" textAnchor="middle" fontSize={11} fontWeight={800} fill={ink}>{rain ? '비가 옴' : '맑음'}</text>
      </g>}
      <path d="M14 150 H246" fill="none" stroke={result === undefined ? '#8fa3c4' : hot} strokeWidth={8} strokeLinecap="round" />
      <path d="M110 150 C118 100 136 96 160 96 S202 100 210 150" fill="none" strokeLinecap="round"
        stroke={taken ? hot : missed ? dim : '#8fa3c4'} strokeWidth={taken ? 8 : 6} strokeDasharray={missed ? '9 7' : undefined} />
      <rect x="118" y="70" width="84" height="34" rx="8" fill={taken ? '#e8edff' : '#fff'} stroke={taken ? hot : ink} strokeWidth={taken ? 3 : 2} opacity={missed ? .45 : 1} />
      <text x="160" y="92" textAnchor="middle" fontSize={12} fontWeight={850} fill={ink} opacity={missed ? .5 : 1}>{detour}</text>
      {missed && <text x="160" y="124" textAnchor="middle" fontSize={11} fontWeight={800} fill="#6d7d96">건너뜀</text>}
      <rect x="250" y="112" width="58" height="64" rx="5" fill={done ? '#dff4eb' : '#fff'} stroke={done ? good : ink} strokeWidth={done ? 3 : 2} />
      <circle cx="298" cy="146" r="3" fill={ink} />
      <text x="279" y="192" textAnchor="middle" fontSize={11.5} fontWeight={850} fill={ink}>{end}</text>
      <path d="M86 150 V160" stroke={ink} strokeWidth={2.6} />
      <rect x="22" y="160" width="128" height="26" rx="5" fill="#fff1c2" stroke={ink} strokeWidth={1.8} />
      <text x="86" y="178" textAnchor="middle" fontSize={11.5} fontWeight={850} fill={ink}>{question}</text>
      {walker && <circle className="c4-walker" cx={walker[0]} cy={walker[1]} r="8" fill={hot} stroke="#fff" strokeWidth={2} />}
    </svg>
  </figure>
}

/* ---------------------------------------------------------------- sorting rail */

/** if-elif-else = a sorting rail: the parcel meets the doors from the top and leaves at the
    first door that answers yes; doors below it are not asked. `checked` is how many doors have
    answered, `answers` their answers, `error` a door that stops Python when it is asked. */
export function SortRail({ item, doors, basket, checked, answers, error, title }: {
  item: string; doors: readonly { q: string; exit: string }[]; basket?: string; checked: number; answers: readonly boolean[]; error?: { door: number; name: string }; title?: string
}) {
  const stopped = error && checked > error.door ? error.door : -1
  const asked = stopped >= 0 ? stopped : checked
  const exitAt = answers.slice(0, asked).findIndex(Boolean)
  const exited = exitAt >= 0
  const done = exited || stopped >= 0
  const fellThrough = !done && checked >= doors.length
  const here = stopped >= 0 ? stopped : exited ? exitAt : Math.min(checked, doors.length)
  const stateOf = (index: number) => index === stopped ? 'bad'
    : exited && index === exitAt ? 'exit'
    : done && index > (exited ? exitAt : stopped) ? 'unasked'
    : index < asked ? 'pass' : undefined
  const slot = (index: number) => <span className="c4-slot">{here === index ? <span className="c4-parcel" key={checked}>{item}</span> : <span className="c4-parcel c4-parcel-ghost" aria-hidden="true">{item}</span>}</span>
  return <figure className="c4-rail" aria-label={title ?? `분류 레일 · ${item}`}>
    {title && <figcaption>{title}</figcaption>}
    <ol>
      {doors.map((door, index) => {
        const state = stateOf(index)
        const answer = state === 'pass' || state === 'exit' ? answers[index] : undefined
        return <li key={index} data-state={state}>
          {slot(index)}
          <span className="c4-door">{door.q}</span>
          <b className="c4-ans" data-value={answer === undefined ? undefined : py(answer)}>{state === 'bad' ? error!.name : state === 'unasked' ? '검사 안 함' : answer === undefined ? '?' : answer ? '예' : '아니오'}</b>
          <span className="c4-chute" data-on={state === 'exit' || undefined}>→ {door.exit}</span>
        </li>
      })}
      {basket !== undefined && <li className="c4-basket" data-state={fellThrough ? 'exit' : done ? 'unasked' : undefined}>
        {slot(doors.length)}
        <span className="c4-door">else</span>
        <b className="c4-ans">{done ? '검사 안 함' : fellThrough ? '여기로' : '?'}</b>
        <span className="c4-chute" data-on={fellThrough || undefined}>→ {basket}</span>
      </li>}
    </ol>
    {basket === undefined && fellThrough && <p className="c4-rail-none">맞는 문이 없음 · 실행한 블록 없음</p>}
  </figure>
}

/* ---------------------------------------------------------------- nested doors */

/** Nested if = a building door and an office door inside it. */
export function NestedDoors({ login, adult, stage }: { login: boolean; adult: boolean; stage: number }) {
  const outer = stage >= 1 ? login : undefined
  const inner = stage >= 2 && login ? adult : undefined
  const where = stage === 0 ? 'out' : !login ? 'out' : stage === 1 ? 'hall' : adult ? 'in' : 'hall'
  const x = where === 'out' ? 26 : where === 'hall' ? 120 : 236
  const verdict = stage < 1 ? '' : !login ? '로그인을 먼저 해 주세요' : stage < 2 ? '' : adult ? '주문 가능합니다' : '성인 인증이 필요합니다'
  return <figure className="c4-doors" aria-label={`건물 출입문(로그인)과 안쪽 사무실 문(19세 이상) · ${verdict || '검사 전'}`}>
    <svg className="illo" viewBox="0 0 320 190" role="img" aria-hidden="true">
      <rect x="56" y="22" width="256" height="150" rx="8" fill="#f4f8fd" stroke={ink} strokeWidth={2.4} />
      <text x="70" y="40" fontSize={11} fontWeight={800} fill="#5b6b82">건물 · if is_login:</text>
      <rect x="168" y="52" width="136" height="112" rx="6" fill="#fff" stroke={stage >= 1 && login ? hot : ink} strokeWidth={2} opacity={outer === false ? .4 : 1} />
      <text x="178" y="70" fontSize={11} fontWeight={800} fill="#5b6b82" opacity={outer === false ? .5 : 1}>사무실 · if age &gt;= 19:</text>
      {/* the building door */}
      <rect x="48" y="104" width="16" height="60" rx="2" fill={outer === undefined ? '#fff' : outer ? '#dff4eb' : '#fdebe4'} stroke={outer === undefined ? ink : outer ? good : stop} strokeWidth={2.6} />
      <text x="56" y="98" textAnchor="middle" fontSize={11} fontWeight={850} fill={outer === undefined ? ink : outer ? good : stop}>{outer === undefined ? '로그인?' : outer ? '통과' : '막힘'}</text>
      {/* the office door */}
      <rect x="160" y="104" width="16" height="60" rx="2" fill={inner === undefined ? '#fff' : inner ? '#dff4eb' : '#fdebe4'} stroke={inner === undefined ? ink : inner ? good : stop} strokeWidth={2.6} opacity={outer === false ? .4 : 1} />
      <text x="168" y="98" textAnchor="middle" fontSize={11} fontWeight={850} fill={inner === undefined ? ink : inner ? good : stop} opacity={outer === false ? .4 : 1}>{inner === undefined ? (outer === false ? '못 감' : '19세?') : inner ? '통과' : '막힘'}</text>
      <g className="c4-person" style={{ transform: `translateX(${x}px)` }}>
        <circle cx="0" cy="128" r="8" fill="#e8edff" stroke={ink} strokeWidth={2} />
        <path d="M-11 162 q0 -24 11 -24 q11 0 11 24 z" fill="#e8edff" stroke={ink} strokeWidth={2} />
      </g>
    </svg>
    <figcaption data-on={Boolean(verdict) || undefined}>{verdict || '바깥 문부터 차례로 확인합니다'}</figcaption>
  </figure>
}

/* ---------------------------------------------------------------- boxes for truth values */

/** A string or number in a box; the lid shows how Python judges it once `judged`. */
export function ValueBox({ shown, value, judged, label }: { shown: string; value: boolean; judged: boolean; label?: string }) {
  const empty = shown === '""' || shown === '0' || shown === '0.0'
  return <div className="c4-box" data-judged={judged || undefined} data-value={judged ? py(value) : undefined}>
    <b className="c4-lid">{judged ? py(value) : '?'}</b>
    <span className="c4-inside" data-empty={empty || undefined}>{shown}</span>
    {label && <small>{label}</small>}
  </div>
}

export const truthValues = [
  { shown: '""', value: false, note: '빈 문자열' },
  { shown: '"누리"', value: true, note: '글자가 있음' },
  { shown: '0', value: false, note: '숫자 0' },
  { shown: '25', value: true, note: '0이 아닌 수' },
  { shown: '"0"', value: true, note: '글자 0' },
  { shown: '" "', value: true, note: '공백 한 칸' },
] as const

export function TruthShelf({ beat, items = truthValues }: { beat: number; items?: readonly { shown: string; value: boolean; note: string }[] }) {
  return <div className="c4-shelf" aria-label="값마다 True·False 판정">
    {items.map((item, index) => <ValueBox key={item.shown} shown={item.shown} value={item.value} judged={index < beat} label={item.note} />)}
  </div>
}

/* ---------------------------------------------------------------- ticket gate */

/** Input check = the ticket gate at the entrance: only values that pass go inside. */
export function TicketGate({ text, beat, guarded = true }: { text: string; beat: number; guarded?: boolean }) {
  const ok = /^[0-9]+$/.test(text)
  const checked = beat >= 1
  const inside = guarded ? checked && ok : checked
  const age = ok ? Number(text) : NaN
  return <div className="c4-gate" data-pass={guarded && checked ? ok : undefined}>
    <span className="c4-ticket" data-state={checked ? (guarded ? (ok ? 'in' : 'stop') : 'in') : undefined}>"{text}"</span>
    <div className="c4-gate-post">
      <b>{guarded ? '입구 · isdecimal()?' : '검사 없음'}</b>
      <span data-value={guarded && checked ? py(ok) : undefined}>{guarded ? (checked ? py(ok) : '?') : '바로 들어감'}</span>
    </div>
    <div className="c4-park" data-on={inside || undefined}>
      <small>안쪽 · int() 변환과 나이 판단</small>
      {!guarded && checked ? <b className="c4-crash">ValueError · int("{text}")</b>
        : inside ? <b className="c4-in">age = {age}{beat >= 2 ? ` → ${age >= 19 ? '성인입니다' : '미성년자입니다'}` : ''}</b>
          : guarded && checked ? <b className="c4-out">숫자만 입력해 주세요 · 안으로 가지 않음</b> : <b className="c4-wait">?</b>}
    </div>
  </div>
}

/* ---------------------------------------------------------------- one-line signpost */

/** A if 조건 else B = a one-line signpost: read the middle first, then take one side. */
export function Signpost({ yes, cond, no, answer, beat, into, broken }: { yes: string; cond: string; no?: string; answer: boolean; beat: number; into?: string; broken?: boolean }) {
  const judged = beat >= 1 && !broken
  const picked = beat >= 2 && !broken
  const side = (mine: boolean) => picked ? (mine ? 'pick' : 'drop') : undefined
  return <div className="c4-sign">
    <div className="c4-sign-row" aria-label={`${yes} if ${cond} else ${no ?? '(없음)'}`}>
      <span className="c4-sign-val" data-state={side(answer)}><small>True면</small>{yes}</span>
      <span className="c4-sign-cond" data-value={judged ? py(answer) : undefined}><small>① 가운데부터</small><code>if {cond}</code><b>{judged ? py(answer) : '?'}</b></span>
      {no !== undefined
        ? <span className="c4-sign-val" data-state={side(!answer)}><small>else · False면</small>{no}</span>
        : <span className="c4-sign-val" data-state={beat >= 1 ? 'bad' : 'missing'}><small>else</small>?</span>}
    </div>
    {broken && <b className="c4-err c4-sign-err" data-on={beat >= 1 || undefined}>{beat >= 1 ? "SyntaxError: expected 'else' after 'if' expression" : 'else 쪽 값이 없습니다'}</b>}
    {!broken && into && <div className="c4-sign-into" data-on={picked || undefined}>
      <small>② 고른 값</small><span>{into}</span><b>{picked ? (answer ? yes : no) : '?'}</b>
    </div>}
  </div>
}

/* ---------------------------------------------------------------- small pictures */

/** Book contents next to the code: indented lines belong to the line above. */
export function TocPicture({ lit, dimmed }: { lit: readonly number[]; dimmed: readonly number[] }) {
  const rows = [
    { toc: '1장. 준비', code: 'if age >= 19:', depth: 0 },
    { toc: '1-1. 설치', code: '성인입니다', depth: 1 },
    { toc: '1-2. 실행', code: '주류 주문 가능', depth: 1 },
    { toc: '2장. 변수', code: '메뉴를 보여줍니다', depth: 0 },
  ]
  return <figure className="c4-toc" aria-label="책 목차와 들여쓰기 비교">
    <figcaption>책 목차</figcaption>
    <ol>{rows.map((row, index) => <li key={row.toc} data-depth={row.depth} data-on={lit.includes(index) || undefined} data-dim={dimmed.includes(index) || undefined}
      style={{ paddingLeft: `${0.6 + row.depth * 1.5}rem` }}>{row.toc}<small>{row.code}</small></li>)}</ol>
  </figure>
}

/** Posts on pages of ten: full pages first, then one more page when posts are left over. */
export function PagesPicture({ posts, beat, extra }: { posts: number; beat: number; extra: boolean }) {
  const full = Math.floor(posts / 10)
  const left = posts % 10
  const pages = beat >= 1 ? full + (extra && beat >= 3 ? 1 : 0) : 0
  return <div className="c4-pages" aria-label={`글 ${posts}개 · ${pages}페이지`}>
    {Array.from({ length: full + (left ? 1 : 0) }, (_, page) => {
      const count = page < full ? 10 : left
      const on = page < full ? beat >= 1 : beat >= 3 && extra
      const asked = page >= full && beat >= 2
      return <div key={page} className="c4-page" data-on={on || undefined} data-asked={(asked && !on) || undefined}>
        <span className="c4-dots">{Array.from({ length: 10 }, (_, i) => <i key={i} data-on={i < count || undefined} />)}</span>
        <small>{page + 1}쪽{page >= full ? ' · 남은 글' : ''}</small>
      </div>
    })}
    <b className="c4-pages-count">pages: {beat >= 1 ? pages : '?'}</b>
  </div>
}

/** The shipping policy table with the row that applies. */
export function PolicyTable({ amount, beat }: { amount: number; beat: number }) {
  const rows = [
    { rule: '50,000원 이상', fee: '무료', hit: amount >= 50000 },
    { rule: '30,000원 이상', fee: '1,500원', hit: amount >= 30000 && amount < 50000 },
    { rule: '그 밖', fee: '3,000원', hit: amount < 30000 },
  ]
  const asked = Math.min(beat, 3)
  const hitIndex = rows.findIndex(row => row.hit)
  return <table className="c4-policy">
    <caption>배송비 표 · 주문 {amount.toLocaleString('ko-KR')}원</caption>
    <thead><tr><th scope="col">주문 금액</th><th scope="col">배송비</th></tr></thead>
    <tbody>{rows.map((row, index) => <tr key={row.rule} data-state={index < asked ? (index === hitIndex ? 'hit' : index < hitIndex ? 'pass' : 'unasked') : index > hitIndex && asked > hitIndex ? 'unasked' : undefined}>
      <td>{row.rule}</td><td>{row.fee}</td>
    </tr>)}</tbody>
  </table>
}

/** Stations of a run; `active` is working now. */
export function Stations({ names, active, done, skipped = [] }: { names: readonly string[]; active: number; done: number; skipped?: readonly number[] }) {
  return <ol className="pipeline c4-stations" aria-label="실행 단계">{names.map((name, index) => <li key={name}
    data-state={skipped.includes(index) ? 'skip' : index === active ? 'now' : index < done ? 'done' : undefined}><span>{index + 1}</span>{name}{skipped.includes(index) && <small>건너뜀</small>}</li>)}</ol>
}

/** Lecture 04 at a glance, then the three expenses that lecture 05 puts in one list. */
export const flowStations = [
  { name: 'if', pic: '우산', say: 'True일 때만' },
  { name: 'if-else', pic: '갈림길', say: '둘 중 하나' },
  { name: 'if-elif-else', pic: '분류 레일', say: '처음 맞는 하나' },
  { name: '실무 모양', pic: '문 안의 문 · 빈 상자 · 입구', say: '중첩 · 빈 값 · 먼저 막기' },
  { name: '종합', pic: '영수증', say: '안내와 입력 검사' },
] as const

export function ChapterFlow({ beat }: { beat: number }) {
  const next = beat > flowStations.length
  return <div className="c4-flow">
    <ol className="c4-flow-steps">{flowStations.map((station, index) => <li key={station.name} data-on={index < beat || undefined} data-now={index === beat - 1 || undefined}>
      <code>{station.name}</code><b>{station.pic}</b><small>{station.say}</small>
    </li>)}</ol>
    <div className="c4-next" data-on={next || undefined}>
      <small>강의 05 · 리스트와 튜플</small>
      <span className="c4-list">[{['("식비", "누리 카페", 14000)', '("교통비", "버스", 1500)', '("식비", "점심", 9000)'].map((item, index) =>
        <code key={item} style={{ animationDelay: `${index * 120}ms` }}>{item}{index < 2 ? ',' : ''}</code>)}]</span>
      <b>지출 여러 건을 한데 묶습니다</b>
    </div>
  </div>
}

/** A picture with an optional comparison picture beside it. */
export function Beside({ side, children }: { side?: ReactNode; children: ReactNode }) {
  return <div className="c4-beside" data-side={Boolean(side) || undefined}>{side && <div className="c4-side">{side}</div>}{children}</div>
}
