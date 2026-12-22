import { useState, type ReactNode } from 'react'
import { FoldLine } from './fold03'
import type { Step } from './operators03'
import { Choice, useExampleSteps, VarBox } from './parts'
import { Letters } from './pictures03'
import { CupToBottle, TypePicture } from './illustrations'

/* Lecture 02 · pictures for the example scenes (2026-12-16 picture-first rework, same rule as
   lecture 03 and 13): the stage shows what happens to the values, and the code is one line under
   the picture (the fold caption from lecture 03). Pressing the step button moves one beat. */

/* ---------------------------------------------------------------- stage frame */

/** The live part on top of hidden copies of every beat: the biggest one sets the size. */
function Hold({ count, now, at }: { count: number; now: ReactNode; at: (beat: number) => ReactNode }) {
  return <div className="stage-hold">
    <div>{now}</div>
    {Array.from({ length: count + 1 }, (_, beat) => <div key={beat} className="stage-held" aria-hidden="true" inert>{at(beat)}</div>)}
  </div>
}

/** Step buttons, the picture for this beat, and the one-line caption under it. */
export function StepStage({ steps, picture, after, hold = false }: {
  steps: readonly Step[]; picture: (beat: number) => ReactNode; after?: (beat: number) => ReactNode
  /** Keep the room of every beat, so the picture and the caption never move while pressing (lecture 05). */
  hold?: boolean
}) {
  const { beat, controls } = useExampleSteps(steps.map(step => step.act))
  return <div className="operator-wide">
    {controls}
    <div className="op-picture">{hold ? <Hold count={steps.length} now={picture(beat)} at={picture} /> : picture(beat)}</div>
    <div className="op-caption">{hold ? <Hold count={steps.length} now={<FoldLine steps={steps} beat={beat} />} at={item => <FoldLine steps={steps} beat={item} />} /> : <FoldLine steps={steps} beat={beat} />}</div>
    {after?.(beat)}
  </div>
}

/** Choices above the stage; each choice starts its own steps from the beginning. */
export function PickStage<T extends string | number>({ label, options, initial, steps, picture, after, hold }: {
  label: string; options: readonly { value: T; label: ReactNode }[]; initial: T
  steps: (pick: T) => readonly Step[]; picture: (pick: T, beat: number) => ReactNode; after?: (pick: T, beat: number) => ReactNode; hold?: boolean
}) {
  const [pick, setPick] = useState<T>(initial)
  return <>
    <Choice label={label} center value={pick} onChange={setPick} options={options} />
    <StepStage key={String(pick)} steps={steps(pick)} picture={beat => picture(pick, beat)} after={after && (beat => after(pick, beat))} hold={hold} />
  </>
}

const s = (act: string, from: string, to: string, note?: string): Step => ({ act, from, to, note })
export { s as step }

/* ---------------------------------------------------------------- small pieces */

/** An integer drawn as a solid block; a float as a block with a scale mark; a bool as a switch. */
export function Num({ value, kind = 'int', state }: { value: string; kind?: 'int' | 'float'; state?: 'new' | 'ghost' | 'bad' }) {
  return <span className="v2-num" data-kind={kind} data-state={state}>{value}</span>
}

export function Bool({ value }: { value: boolean }) {
  return <span className="v2-bool" data-value={value}><i />{value ? 'True' : 'False'}</span>
}

/** What the notebook prints, as a strip of paper. */
export function Printout({ lines, label = '출력' }: { lines: readonly ReactNode[]; label?: string }) {
  return <div className="v2-print" aria-label={label}>
    <small>{label}</small>
    {lines.length ? lines.map((line, index) => <span key={index}>{line}</span>) : <span className="v2-print-empty">(아직 없음)</span>}
  </div>
}

export function Clash({ children }: { children?: ReactNode }) {
  return <b className="v2-clash">{children ?? 'TypeError'}</b>
}

/** A row of parts joined by small arrows. */
export function Row({ children, gap }: { children: ReactNode; gap?: 'wide' }) {
  return <div className="v2-row" data-gap={gap}>{children}</div>
}
export function To({ label }: { label?: string }) {
  return <span className="v2-to" aria-hidden="true">{label && <small>{label}</small>}→</span>
}

/* ---------------------------------------------------------------- 2-1 */

/** Two receipts: the quantity written in two places, and the quantity kept in one box. */
export function ReceiptPair({ beat }: { beat: number }) {
  const printed = beat >= 1 ? 3 : 2
  const cups = beat >= 2 ? 3 : 2
  const qty = beat >= 3 ? 3 : 2
  const wrong = printed !== cups
  return <div className="v2-pair">
    <figure className="v2-slip" data-state={wrong ? 'warn' : beat >= 2 ? 'ok' : undefined}>
      <figcaption>숫자를 두 곳에 적은 코드</figcaption>
      <p>아메리카노 <b className="v2-slot" data-on={beat === 1}>{printed}</b>잔</p>
      <p>카페라테 1잔</p>
      <p>합계 4500 × <b className="v2-slot" data-on={beat === 2}>{cups}</b> + 5000</p>
      <p className="v2-slip-total">= {4500 * cups + 5000}원</p>
      <small>{wrong ? '3잔인데 2잔 값 · 에러 없음' : beat >= 2 ? '두 곳을 모두 고침' : '고칠 곳 2군데'}</small>
    </figure>
    <figure className="v2-slip" data-state={beat >= 3 ? 'ok' : undefined}>
      <figcaption>수량을 상자 하나에 담은 코드</figcaption>
      <VarBox name="americano_qty" value={String(qty)} on={beat === 3} />
      <div className="v2-fan" aria-hidden="true"><span>↙</span><span>↘</span></div>
      <p>아메리카노 <b className="v2-slot" data-on={beat === 3}>{qty}</b>잔 · 합계 <b className="v2-slot" data-on={beat === 3}>{4500 * qty + 5000}</b>원</p>
      <small>{beat >= 3 ? '한 곳만 바꿔도 둘 다 바뀜' : '고칠 곳 1군데'}</small>
    </figure>
  </div>
}

export const pairSteps = [
  s('문구만 3잔으로', 'print("아메리카노 ⟦2⟧잔")', 'print("아메리카노 ⟦3⟧잔")', '합계 줄은 그대로 14000 · 에러가 나지 않음'),
  s('계산식도 3으로', '4500 * ⟦2⟧ + 5000', '4500 * ⟦3⟧ + 5000', '두 곳을 모두 고쳐야 18500'),
  s('상자에 3 담기', 'americano_qty = ⟦2⟧', 'americano_qty = ⟦3⟧', '문구와 계산이 같은 이름을 불러 함께 바뀜'),
] as const

/** The four parts of the receipt code, one station at a time, ending with the receipt. */
export const previewParts = [
  { no: '①', name: '변수', where: '2-1' },
  { no: '②', name: '자료형', where: '2-2' },
  { no: '④', name: '형변환', where: '2-4' },
  { no: '③', name: '문자열 다루기', where: '2-3' },
] as const

export function PreviewPicture({ beat, qty }: { beat: number; qty: number }) {
  const parts = <ol className="v2-parts" aria-label="코드 순서대로 본 네 칸">{previewParts.map((part, index) =>
    <li key={part.no} data-state={index + 1 === beat ? 'now' : index + 1 < beat ? 'done' : undefined}><span>{part.no}</span>{part.name}<small>{part.where}</small></li>)}</ol>
  let body: ReactNode
  if (beat === 0) body = <p className="v2-hint">버튼을 누르면 코드 순서대로 네 칸이 일합니다</p>
  else if (beat === 1) body = <Row><VarBox name="shop_name" value='"누리 카페"' on /><VarBox name="today" value='"2026-09-25"' on /></Row>
  else if (beat === 2) body = <Row><Letters text={String(qty)} label={<><code>qty_text</code> · input()이 준 글자</>} /><small className="v2-tag">str</small></Row>
  else if (beat === 3) body = <CupToBottle text={String(qty)} step={1} names={['qty_text', 'qty']} />
  else if (beat === 4) body = <Row><Letters text="2026-09-25" mark={index => index === 5 || index === 6 ? 'hit' : index === 8 || index === 9 ? 'hit' : undefined} label="날짜에서 월·일 자르기" /><To /><Letters text="09월 25일" quote={false} /></Row>
  else body = <div className="v2-receipt"><b>=== 누리 카페 영수증 ===</b><span>09월 25일</span><span>아메리카노 {qty}잔 = {4500 * qty}원</span></div>
  return <div className="v2-stack">{parts}{body}</div>
}

export const previewSteps = (qty: number) => [
  s('① 변수에 담기', 'shop_name = ⟦"누리 카페"⟧', 'shop_name: ⟦"누리 카페"⟧', '이름표 상자에 가게 이름과 날짜를 담음'),
  s('② 입력 받기', 'qty_text = ⟦input("몇 잔인가요? ")⟧', `qty_text = ⟦"${qty}"⟧`, '입력은 숫자처럼 보여도 글자(str)'),
  s('④ 숫자로 바꾸기', `qty = ⟦int("${qty}")⟧`, `qty = ⟦${qty}⟧`, '계산하려면 정수(int)로 바꿈'),
  s('③ 문구 만들기', 'f"{⟦today[5:7]⟧}월 {⟦today[8:10]⟧}일"', '"⟦09⟧월 ⟦25⟧일"', '날짜를 잘라 문장 빈칸에 끼움'),
  s('출력', `f"아메리카노 {qty}잔 = {⟦4500 * ${qty}⟧}원"`, `"아메리카노 ${qty}잔 = ⟦${4500 * qty}⟧원"`, '네 칸이 모여 영수증이 됨'),
]

/** Put a value in the box, then call the name (or the quoted text). */
export function BoxCall({ beat, quoted }: { beat: number; quoted: boolean }) {
  return <Row gap="wide">
    <VarBox name="shop_name" value={beat >= 1 ? '"누리 카페"' : '(비어 있음)'} kind={beat >= 1 ? '내용물이 담김' : '아직 담기 전'} on={beat === 1} ghost={beat === 0} />
    <To label={quoted ? '글자 그대로' : '이름으로 꺼냄'} />
    <Printout lines={beat >= 2 ? [quoted ? 'shop_name' : '누리 카페'] : []} />
  </Row>
}

/** count = count + 1: take the value out, add one, put the result back. */
export function CountBox({ beat }: { beat: number }) {
  // beats: 0 count = 0 · 1 take 0 · 2 add → 1 · 3 put 1 · 4 take 1 · 5 add → 2 · 6 put 2 · 7 print
  const value = beat >= 6 ? 2 : beat >= 3 ? 1 : 0
  const old = beat === 3 ? 0 : beat === 6 ? 1 : undefined
  const taken = beat === 1 || beat === 2 ? 0 : beat === 4 || beat === 5 ? 1 : undefined
  const added = beat === 2 ? 1 : beat === 5 ? 2 : undefined
  return <Row gap="wide">
    <VarBox name="count" value={String(value)} old={old} kind="int" on={beat === 3 || beat === 6} />
    <div className="v2-hand" data-on={taken !== undefined}>
      <small>① 꺼낸 값</small><Num value={taken === undefined ? ' ' : String(taken)} state={taken === undefined ? 'ghost' : undefined} />
    </div>
    <div className="v2-hand" data-on={added !== undefined}>
      <small>② 1을 더함</small><Num value={added === undefined ? ' ' : String(added)} state={added === undefined ? 'ghost' : 'new'} />
    </div>
    <div className="v2-hand" data-on={beat === 3 || beat === 6}>
      <small>③ 다시 담기</small><span className="v2-back" aria-hidden="true">↩</span>
    </div>
    {beat >= 7 && <Printout lines={['2']} />}
  </Row>
}

export const countSteps = [
  s('0 담기', 'count = ⟦0⟧', 'count: ⟦0⟧', '상자에 0을 담음'),
  s('① 꺼내기', 'count = ⟦count⟧ + 1', 'count = ⟦0⟧ + 1', '오른쪽부터 · 지금 든 값을 꺼냄'),
  s('② 1 더하기', 'count = ⟦0 + 1⟧', 'count = ⟦1⟧'),
  s('③ 다시 담기', 'count = ⟦1⟧', 'count: ⟦1⟧', '이전 값 0은 사라짐 · 재할당'),
  s('① 꺼내기', 'count = ⟦count⟧ + 1', 'count = ⟦1⟧ + 1'),
  s('② 1 더하기', 'count = ⟦1 + 1⟧', 'count = ⟦2⟧'),
  s('③ 다시 담기', 'count = ⟦2⟧', 'count: ⟦2⟧'),
  s('print 실행', 'print(⟦count⟧)', 'print(⟦2⟧)', '상자에 남은 값은 2'),
] as const

/** The name tag chosen for a box: fine, an error, or a promise broken. */
export function NamedBox({ name, value, kind }: { name?: string; value?: string; kind?: 'ok' | 'error' | 'avoid' }) {
  if (!name) return <p className="v2-hint">위에서 이름을 고르면 상자에 이름표가 붙습니다</p>
  return <div className="v2-named" data-kind={kind}>
    <VarBox name={name} value={kind === 'error' ? '✕' : value ?? ''} ghost={kind === 'error'} kind={kind === 'error' ? '상자가 만들어지지 않음' : kind === 'avoid' ? '실행은 되지만 뜻이 안 보임' : '이름표가 붙음'} on={kind !== 'error'} />
  </div>
}

/** What the kernel remembers: the boxes made by cells that ran. A call looks for its tag. */
export function KernelShelf({ boxes, call, found, beat }: { boxes: readonly { name: string; value: string }[]; call: string; found?: boolean; beat: number }) {
  return <div className="v2-kernel">
    <figure className="v2-shelf">
      <figcaption>커널의 기억 · 실행한 셀만</figcaption>
      <div>{boxes.length ? boxes.map(box => <VarBox key={box.name} name={box.name} value={box.value} kind="str" on={found && box.name === call} />)
        : <p className="memory-empty">(비어 있음)</p>}</div>
    </figure>
    <div className="v2-call" data-found={beat >= 1 ? String(!!found) : undefined}>
      <small>부르는 이름</small><code>{call}</code>
      <b>{beat === 0 ? '?' : found ? '찾음 → 은석' : 'NameError · 없는 이름'}</b>
    </div>
  </div>
}

/* ---------------------------------------------------------------- 2-2 */

/** A number block and a string of letter cars side by side; + joins them by their type. */
export function KindsPicture({ beat }: { beat: number }) {
  return <div className="v2-kinds">
    <div className="v2-kind" data-on={beat === 1 || beat === 3}>
      <small>따옴표 없음</small>
      {beat >= 3 ? <Row><Num value="4500" /><span className="v2-op">+</span><Num value="5000" /><To /><Num value="9500" state="new" /></Row> : <Num value="4500" />}
      <b>{beat >= 1 ? 'int · 더해서 새 숫자' : ' '}</b>
    </div>
    <div className="v2-kind" data-on={beat === 2 || beat === 4}>
      <small>따옴표 있음</small>
      {beat >= 4 ? <Row><Letters text="4500" /><span className="v2-op">+</span><Letters text="5000" /><To /><Letters text="45005000" mark={index => index >= 4 ? 'new' : undefined} /></Row> : <Letters text="4500" />}
      <b>{beat >= 2 ? 'str · 이어 붙여 긴 글자' : ' '}</b>
    </div>
  </div>
}

export const kindsSteps = [
  s('4500의 종류', 'type(⟦4500⟧)', '⟦<class \'int\'>⟧', '따옴표가 없으면 숫자'),
  s('"4500"의 종류', 'type(⟦"4500"⟧)', '⟦<class \'str\'>⟧', '따옴표가 있으면 글자'),
  s('숫자 더하기', '⟦4500 + 5000⟧', '⟦9500⟧', '숫자끼리는 더함'),
  s('글자 더하기', '⟦"4500" + "5000"⟧', '⟦"45005000"⟧', '글자끼리는 이어 붙임'),
] as const

export const basicTypes = [
  { name: 'int', ko: '정수', like: '개수 세기', value: '3', code: 'item_id = 3' },
  { name: 'float', ko: '실수', like: '저울 눈금', value: '4.5', code: 'rating = 4.5' },
  { name: 'str', ko: '문자열', like: '글자가 줄지어 선 것', value: '"아메리카노"', code: 'item_name = "아메리카노"' },
  { name: 'bool', ko: '불리언', like: '켜짐·꺼짐 스위치', value: 'False', code: 'is_sold_out = False' },
] as const

export function FourTypes({ beat }: { beat: number }) {
  return <div className="v2-types">{basicTypes.map(({ name, ko, like, value }, index) =>
    <figure key={name} className="v2-type" data-on={beat === index + 1} data-seen={beat > index || undefined}>
      <TypePicture name={name} />
      <figcaption><code>{name}</code> {ko}<small>{like}</small></figcaption>
      <code className="v2-type-value">{beat > index ? value : ' '}</code>
    </figure>)}</div>
}

export const typeSteps = basicTypes.map(({ name, code, value }) => s(`${name} 보기`, `${code.split(' = ')[0]} = ⟦${value}⟧`, `type(${code.split(' = ')[0]}) → ⟦${name}⟧`))

/** type() as an order, and what the cell shows: every line with print, only the last one without. */
export function CallPicture({ beat, wrapped, children }: { beat: number; wrapped: boolean; children: ReactNode }) {
  const values = ['3', '3.5', '"3"', 'True']
  const names = ['int', 'float', 'str', 'bool']
  const shown = values.map((_, index) => index < beat && (wrapped || (index === 3 && beat === 4)))
  return <Row gap="wide">
    {children}
    <div className="v2-cell-out">
      {values.map((value, index) => <p key={value} data-on={index === beat - 1} data-hidden={index < beat && !shown[index] || undefined}>
        <code>{wrapped ? `print(type(${value}))` : `type(${value})`}</code>
        <b>{index < beat ? shown[index] ? (wrapped ? `<class '${names[index]}'>` : names[index]) : '보이지 않음' : ' '}</b>
      </p>)}
      <small>{wrapped ? '줄마다 print → 네 결과가 모두 보임' : '셀은 마지막 줄 값만 보여 줌'}</small>
    </div>
  </Row>
}

export const callSteps = (wrapped: boolean) => ['3', '3.5', '"3"', 'True'].map((value, index) => {
  const name = ['int', 'float', 'str', 'bool'][index]
  return wrapped
    ? s(`${index + 1}번째 줄`, `print(⟦type(${value})⟧)`, `print(⟦<class '${name}'>⟧)`, index === 0 ? '안쪽 type()부터 · 그 결과를 print가 보여 줌' : undefined)
    : s(`${index + 1}번째 줄`, `⟦type(${value})⟧`, `⟦<class '${name}'>⟧`, index < 3 ? '결과가 셀 아래에 남지 않음' : '마지막 줄만 셀 아래에 보임')
})

/** + with different kinds of values. */
export function PlusPicture({ pick, done }: { pick: number; done: boolean }) {
  if (pick === 0) return <Row><Num value="3" /><span className="v2-op">+</span><Num value="7" /><To />{done ? <Num value="10" state="new" /> : <Num value="?" state="ghost" />}</Row>
  if (pick === 1) return <Row><Letters text="3" /><span className="v2-op">+</span><Letters text="7" /><To />{done ? <Letters text="37" mark={index => index === 1 ? 'new' : undefined} /> : <Num value="?" state="ghost" />}</Row>
  if (pick === 2) return <Row><Letters text="3" /><span className="v2-op">*</span><Num value="3" /><To />{done ? <Letters text="333" mark={index => index > 0 ? 'new' : undefined} /> : <Num value="?" state="ghost" />}</Row>
  return <Row><Letters text="3" /><span className="v2-op">+</span><Num value="7" state={done ? 'bad' : undefined} /><To />{done ? <Clash>TypeError · 더할까? 이어 붙일까?</Clash> : <Num value="?" state="ghost" />}</Row>
}

export const plusCases = [
  { label: '3 + 7', steps: [s('계산', '⟦3 + 7⟧', '⟦10⟧', '숫자 + 숫자 → 더하기')] },
  { label: '"3" + "7"', steps: [s('계산', '⟦"3" + "7"⟧', '⟦"37"⟧', '글자 + 글자 → 이어 붙이기')] },
  { label: '"3" * 3', steps: [s('계산', '⟦"3" * 3⟧', '⟦"333"⟧', '글자 * 숫자 → 반복하기')] },
  { label: '"3" + 7', steps: [s('계산', '⟦"3" + 7⟧', '⟦!TypeError⟧', '뜻이 둘로 갈려 파이썬이 멈춤')] },
] as const

/** Division always gives a float; comparing gives a bool. */
export function DividePicture({ beat }: { beat: number }) {
  const items = [
    { code: '10 / 2', value: <Num value="5.0" kind="float" state="new" />, kind: 'float' as const },
    { code: '5000 * 0.1', value: <Num value="500.0" kind="float" state="new" />, kind: 'float' as const },
    { code: '3 > 2', value: <Bool value />, kind: 'bool' as const },
    { code: '3 == 4', value: <Bool value={false} />, kind: 'bool' as const },
  ]
  return <div className="v2-types">{items.map((item, index) => <figure key={item.code} className="v2-type" data-on={beat === index + 1} data-seen={beat > index || undefined}>
    <TypePicture name={item.kind} />
    <figcaption><code>{item.code}</code></figcaption>
    <span className="v2-type-result">{beat > index ? item.value : <Num value="?" state="ghost" />}</span>
  </figure>)}</div>
}

export const divideSteps = [
  s('나누기', '⟦10 / 2⟧', '⟦5.0⟧', '나누어떨어져도 float'),
  s('소수 섞기', '⟦5000 * 0.1⟧', '⟦500.0⟧', 'int와 float를 섞으면 float'),
  s('크다?', '⟦3 > 2⟧', '⟦True⟧', '비교하면 bool'),
  s('같다?', '⟦3 == 4⟧', '⟦False⟧', '== 는 묻는 기호 · = 는 담는 기호'),
] as const

/* ---------------------------------------------------------------- 2-4 conversions */

/** A string of digits and a number: + cannot join them. beats: 1 left type · 2 right type · 3 + */
export function TextPlusNumber({ beat, text = '10000', number = '500' }: { beat: number; text?: string; number?: string }) {
  return <div className="v2-stack">
    <Row>
      <div className="v2-side" data-on={beat === 1}><Letters text={text} label={<code>amount_text</code>} /><small className="v2-tag" data-hidden={beat < 1 || undefined}>str · 글자</small></div>
      <span className="v2-op">+</span>
      <div className="v2-side" data-on={beat === 2}><Num value={number} state={beat >= 3 ? 'bad' : undefined} /><small className="v2-tag" data-hidden={beat < 2 || undefined}>int · 숫자</small></div>
    </Row>
    {beat >= 3 ? <Clash>TypeError · 글자에는 글자만 이어 붙일 수 있음</Clash> : <p className="v2-hint">{beat === 0 ? '모양은 둘 다 숫자처럼 보입니다' : '+ 양쪽의 자료형을 하나씩 확인합니다'}</p>}
  </div>
}

export const textPlusSteps = [
  s('왼쪽 자료형', 'type(⟦amount_text⟧)', "⟦<class 'str'>⟧", '따옴표 안의 10000 · 글자'),
  s('오른쪽 자료형', 'type(⟦500⟧)', "⟦<class 'int'>⟧", '따옴표 없는 500 · 숫자'),
  s('더하기 실행', '⟦amount_text + 500⟧', '⟦!TypeError⟧', 'can only concatenate str (not "int") to str'),
] as const

/** float(), int(), str(): the value moves into a new kind of container. */
export function ConvertPicture({ beat }: { beat: number }) {
  const rows = [
    { from: <Letters text="25" />, to: <Num value="25" state="new" />, call: 'int()', kind: 'int' },
    { from: <Letters text="3.5" />, to: <Num value="3.5" kind="float" state="new" />, call: 'float()', kind: 'float' },
    { from: <Num value="100" />, to: <Letters text="100" mark={() => 'new'} />, call: 'str()', kind: 'str' },
    { from: <Num value="4500" />, to: <span className="v2-strline">"가격: 4500원"</span>, call: 'str() 뒤 이어 붙이기', kind: 'str' },
  ]
  return <div className="v2-converts">{rows.map((row, index) => <div key={row.call} className="v2-convert" data-on={beat === index + 1} data-seen={beat > index || undefined}>
    <span className="v2-convert-from">{row.from}</span>
    <span className="v2-to" aria-hidden="true"><small>{row.call}</small>→</span>
    <span className="v2-convert-to">{beat > index ? row.to : <Num value="?" state="ghost" />}</span>
    <small className="v2-tag">{row.kind}</small>
  </div>)}</div>
}

export const convertSteps = [
  s('int("25")', '⟦int("25")⟧', '⟦25⟧', '숫자 글자 → 정수'),
  s('float("3.5")', '⟦float("3.5")⟧', '⟦3.5⟧', '소수점 글자 → 실수'),
  s('str(100)', '⟦str(100)⟧', '⟦"100"⟧', '숫자 → 글자'),
  s('문장 만들기', '"가격: " + ⟦str(price)⟧ + "원"', '⟦"가격: 4500원"⟧', 'f"가격: {price}원"도 같은 문장 · price는 계속 int'),
] as const

/** int() cuts off the decimal part; it does not round. */
export function CutDecimal({ beat }: { beat: number }) {
  const rows = [
    { from: '9000 * 0.1', value: '900.0', cut: '900', note: '부가세 10%' },
    { from: 'int(900.0)', value: '900.0', cut: '900', note: '.0을 버림' },
    { from: 'int(3.9)', value: '3.9', cut: '3', note: '반올림이 아니라 버림' },
  ]
  return <div className="v2-converts">{rows.map((row, index) => <div key={row.from} className="v2-convert" data-on={beat === index + 1} data-seen={beat > index || undefined}>
    <code className="v2-convert-from">{row.from}</code>
    <span className="v2-to" aria-hidden="true">→</span>
    <span className="v2-convert-to">{beat > index
      ? index === 0 ? <Num value="900.0" kind="float" state="new" /> : <span className="v2-cut"><Num value={row.cut} state="new" /><s>{row.value.slice(row.cut.length)}</s></span>
      : <Num value="?" state="ghost" />}</span>
    <small className="v2-tag">{row.note}</small>
  </div>)}</div>
}

export const decimalSteps = [
  s('부가세 계산', 'vat = ⟦9000 * 0.1⟧', 'vat = ⟦900.0⟧', 'int × float → float'),
  s('int()로 바꾸기', '⟦int(900.0)⟧', '⟦900⟧', '소수 부분을 버림'),
  s('3.9라면?', '⟦int(3.9)⟧', '⟦3⟧', '4가 아니라 3 · 반올림 규칙은 따로 정함'),
] as const

/* ---------------------------------------------------------------- 2-3 */

/** Numbered cuts between the characters; the slice is what lies between two cuts. */
export function Cuts({ text, from, to, on = true }: { text: string; from: number; to: number; on?: boolean }) {
  return <div className="cuts" aria-hidden="true">
    {[...text].map((char, index) => <span key={index} className="cut-pair">
      <span className="cut" data-on={on && (index === from || index === to)}><small>{index}</small></span>
      <span className="cut-char" data-on={on && index >= from && index < to}>{char}<small className="cut-index">[{index}]</small></span>
    </span>)}
    <span className="cut" data-on={on && (text.length === to || text.length === from)}><small>{text.length}</small></span>
  </div>
}

/** A form with blanks; filled blanks turn into values. */
export function FormLine({ blanks, filled, plain = false }: { blanks: readonly { code: string; value: string }[]; filled: boolean; plain?: boolean }) {
  const [a, b, c] = blanks
  const blank = (item: { code: string; value: string }) => <span className="blank" data-filled={filled && !plain || undefined}>{filled && !plain ? item.value : item.code}</span>
  return <p className="form-line"><span className="form-f" data-off={plain}>{plain ? ' ' : 'f'}</span>"{blank(a)} {blank(b)}잔 = {blank(c)}원"</p>
}

/* ---------------------------------------------------------------- 2-5 */

export const toolStages = ['입력', '바꾸기', '계산', '출력'] as const

/** The four stations of the receipt tool; `active` works now, the ones before it are done. */
export function Stations({ active, done }: { active: number; done: number }) {
  return <ol className="pipeline" aria-label="영수증 도구의 네 단계">{toolStages.map((name, index) => <li key={name}
    data-state={index === active ? 'now' : index < done ? 'done' : undefined}><span>{index + 1}</span>{name}</li>)}</ol>
}

/** Paper receipt with the lines printed so far. */
export function Slip({ lines, on }: { lines: readonly ReactNode[]; on?: boolean }) {
  return <div className="v2-receipt" data-on={on || undefined}>{lines.map((line, index) => index === 0 ? <b key={index}>{line}</b> : <span key={index}>{line}</span>)}</div>
}

export function receiptLines(qty: number, refund: number) {
  return ['=== 누리 카페 영수증 ===', '2026년 09월 25일', `아메리카노 ${qty}잔`, '카페라테 1잔', `환불: ${refund} 원`, `합계: ${qty * 4500 + 5000 - refund} 원`]
}

export type TrackRow = { line: number; name: string; value: string; kind: string; bad?: boolean; cause?: boolean }

/** Values going down the code, one line at a time: which name holds what, of which type. */
export function ValueTrack({ rows, shown }: { rows: readonly TrackRow[]; shown: number }) {
  return <ol className="v2-track" aria-label="줄마다 만들어진 값과 자료형">{rows.map((row, index) => <li key={row.line + row.name}
    data-on={index === shown - 1 || undefined} data-hidden={index >= shown || undefined} data-bad={row.bad || undefined} data-cause={row.cause || undefined}>
    <span className="v2-track-line">{row.line}줄</span>
    <code>{row.name}</code>
    <b>{row.value}</b>
    <small className="v2-tag">{row.kind}</small>
    {row.cause && index < shown && <em>실수한 줄</em>}
    {row.bad && index < shown && <em>멈춘 줄</em>}
  </li>)}</ol>
}

export const slipFields = [
  { label: '날짜', part: '①', value: '"2026-10-15"' },
  { label: '분류', part: '①', value: '"식비"' },
  { label: '금액 원본', part: '①②', value: '" 14,000원 "' },
  { label: '다듬은 금액', part: '①③', value: '"14000"' },
  { label: '정수 금액', part: '①④', value: '14000' },
  { label: '환불', part: '①②', value: '2000' },
  { label: '출력', part: '③', value: '10월 15일 식비 12000원' },
] as const

/** An expense slip filled line by line; each field shows which of the four parts made it. */
export function ExpenseSlip({ beat, broken }: { beat: number; broken: boolean }) {
  return <dl className="v2-expense" aria-label="지출 한 건 기록지">{slipFields.map((field, index) => {
    const value = broken && index === 4 ? '"14000"' : broken && index === 6 ? 'TypeError' : field.value
    return <div key={field.label} data-on={index === beat - 1 || undefined} data-hidden={index >= beat || undefined} data-bad={broken && (index === 4 || index === 6) || undefined}>
      <dt>{field.label}</dt><dd><code>{index < beat ? value : ' '}</code></dd><span className="v2-part">{field.part}</span>
    </div>
  })}</dl>
}
