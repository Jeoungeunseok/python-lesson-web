import { useState } from 'react'
import { Choice, Str, VarBox, useExampleSteps } from './parts'
import { ValueButtons } from './illustrations'
import { FoldLine } from './fold03'
import { Letters } from './pictures03'
import { Clash, Cuts, FormLine, Num, PickStage, Printout, Row, StepStage, To, step } from './pictures02'

/* 2-3 · strings. A string is drawn as a train of characters: indexes are the car numbers
   above (and the negative ones below), slicing cuts between cars at numbered marks. */

/* step 0: quotes. The letters on the train, and what print shows of them. */
const quoteSets = [
  { label: '따옴표 세 종류', steps: [
    step('큰따옴표', 'shop_name = ⟦"누리 카페"⟧', 'print → ⟦누리 카페⟧', '따옴표는 시작과 끝 표시 · 출력에는 나오지 않음'),
    step('작은따옴표', "item_name = ⟦'아메리카노'⟧", 'print → ⟦아메리카노⟧', '작은따옴표도 같은 문자열'),
    step('세 개짜리', 'notice = ⟦"""주문 내역을 확인하세요.⏎환불은 아래에 표시됩니다."""⟧', 'print → ⟦두 줄⟧', '세 개짜리 따옴표는 여러 줄을 담음'),
  ], train: ['누리 카페', '아메리카노', '주문 내역을 확인하세요.'], out: [['누리 카페'], ['아메리카노'], ['주문 내역을 확인하세요.', '환불은 아래에 표시됩니다.']] },
  { label: '따옴표 안의 따옴표 · 줄 바꿈', steps: [
    step('안쪽 따옴표', `print(⟦"메뉴는 '아메리카노'입니다."⟧)`, "⟦메뉴는 '아메리카노'입니다.⟧", '안쪽은 바깥과 다른 종류로 감쌈'),
    step('줄 바꿈 \\n', 'print(⟦"누리 카페\\n주문 내역"⟧)', '⟦두 줄⟧', '\\n 자리에서 다음 줄로 넘어감'),
  ], train: ["메뉴는 '아메리카노'입니다.", '누리 카페\\n주문 내역'], out: [["메뉴는 '아메리카노'입니다."], ['누리 카페', '주문 내역']] },
] as const

/** Quotes inside the text and the two letters of \n are what this example is about. */
const special = (text: string, index: number) => text[index] === "'" || text[index] === '\\' || (text[index] === 'n' && text[index - 1] === '\\')

function MakeScene() {
  return <PickStage label="예제 고르기" initial={0} options={quoteSets.map((item, index) => ({ value: index, label: item.label }))}
    steps={pick => quoteSets[pick].steps}
    picture={(pick, beat) => {
      const set = quoteSets[pick]
      const at = Math.max(0, beat - 1)
      return <Row gap="wide">
        <Letters text={set.train[at]} mark={beat > 0 ? index => special(set.train[at], index) ? 'look' : undefined : undefined} />
        <To label="print" />
        <Printout lines={beat > 0 ? set.out[at] : []} />
      </Row>
    }} />
}

/* step 1: indexing the train 아메리카노. */
const menu = ['아', '메', '리', '카', '노']
const indexPicks = [
  { label: '[0]', code: 'item_name[0]', car: 0, out: '아' },
  { label: '[1]', code: 'item_name[1]', car: 1, out: '메' },
  { label: '[4]', code: 'item_name[4]', car: 4, out: '노' },
  { label: '[-1]', code: 'item_name[-1]', car: 4, out: '노' },
  { label: 'len()', code: 'len(item_name)', car: -1, out: '5' },
  { label: '[5]', code: 'item_name[5]', car: 5, error: 'IndexError: string index out of range' },
] as const

export function Train({ chars, lit, ghost }: { chars: readonly string[]; lit: (index: number) => boolean; ghost?: boolean }) {
  return <div className="train" aria-hidden="true">
    {chars.map((char, index) => <div key={index} className="train-car" data-on={lit(index)}>
      <small>{index}</small><span>{char}</span><small className="train-neg">{index - chars.length}</small>
    </div>)}
    {ghost && <div className="train-car train-missing" data-on><small>{chars.length}</small><span>✕</span><small className="train-neg">없음</small></div>}
  </div>
}

function IndexScene() {
  return <PickStage label="꺼낼 번호" initial={0} options={indexPicks.map((item, index) => ({ value: index, label: <code>{item.label}</code> }))}
    steps={pick => {
      const item = indexPicks[pick]
      return ['error' in item
        ? step('꺼내기', `⟦${item.code}⟧`, '⟦!IndexError⟧', '5글자의 마지막 번호는 4 · 5번 칸은 없음')
        : step('꺼내기', `⟦${item.code}⟧`, `⟦${item.car === -1 ? item.out : `'${item.out}'`}⟧`, item.car === -1 ? '글자 수(길이)는 5' : `${item.car}번 칸의 글자`)]
    }}
    picture={(pick, beat) => {
      const item = indexPicks[pick]
      return <div className="v2-stack">
        <p className="v2-hint"><code>item_name = "아메리카노"</code> · 위는 앞에서부터, 아래는 뒤에서부터 번호</p>
        <Train chars={menu} lit={index => beat > 0 && (item.car === -1 || index === item.car)} ghost={beat > 0 && 'error' in item} />
      </div>
    }} />
}

/* step 2: slicing a date between numbered cuts. */
const dates = ['2026-09-25', '2026-10-15', '2026-9-5'] as const
const ranges = [
  { code: '[0:4]', start: 0, end: 4 }, { code: '[5:7]', start: 5, end: 7 }, { code: '[8:10]', start: 8, end: 10 },
  { code: '[:4]', start: 0, end: 4 }, { code: '[5:]', start: 5, end: null }, { code: '[-2:]', start: -2, end: null },
] as const

function SliceScene() {
  const [date, setDate] = useState(0)
  const [pick, setPick] = useState(-1)
  const text = dates[date]
  const range = ranges[pick < 0 ? 1 : pick]
  const sliced = pick >= 0
  const from = Math.min(range.start < 0 ? text.length + range.start : range.start, text.length)
  const to = Math.min(range.end ?? text.length, text.length)
  const result = text.slice(from, to)
  const odd = date === 2 && (pick === 1 || pick === 2)
  const [why, setWhy] = useState(true)
  /* Where to split the string in two for the third reason: the start of the slice, or its end when it starts at 0. */
  const split = from > 0 ? from : to
  return <div className="operator-wide">
    <div className="choice-pair">
      <Choice label="날짜" value={date} onChange={setDate} options={dates.map((value, index) => ({ value: index, label: <code>"{value}"</code> }))} />
      <Choice label="자를 범위" value={pick} onChange={setPick} options={ranges.map((item, index) => ({ value: index, label: <code>{item.code}</code> }))} />
      <div className="chapter-switches"><button type="button" className="quiet" aria-pressed={why} onClick={() => setWhy(value => !value)}>왜 끝 번호 앞까지일까?</button></div>
    </div>
    <div className="op-picture">
      <div className="v2-stack">
        <p className="v2-hint"><code>today = "{text}"</code> · 위: 글자 사이 칼집 번호 · 아래: 글자의 인덱스</p>
        <Cuts text={text} from={from} to={to} on={sliced} />
      </div>
    </div>
    <div className="op-caption"><FoldLine key={date + '-' + pick} beat={sliced ? 1 : 0} steps={[step('자르기', `⟦today${range.code}⟧`, `⟦"${result}"⟧`,
      result ? `${from}번 칼집과 ${to}번 칼집 사이${odd ? ' · 자리가 바뀌어 원하는 값이 아님' : ''}` : '두 칼집 사이에 글자가 없음 → 빈 문자열')]} /></div>
    {sliced && why && <ol className="why-cut" aria-label="슬라이싱이 끝 번호 앞까지 자르는 이유">
      <li><b>번호는 글자 사이를 가리킴</b><span>{from}번과 {to}번 칼집 사이에는 <code>[{from}]</code>{to - from > 1 ? <>~<code>[{to - 1}]</code></> : ''} 글자만 있음. <code>[{to}]</code> 글자는 {to}번 칼집 오른쪽이라 빠짐</span></li>
      <li><b>글자 수 = 끝 − 시작</b><span><code>{to} - {from} = {to - from}</code>글자 · 세지 않아도 길이가 바로 나옴</span></li>
      <li><b>이어 자르면 딱 맞음</b><span><code>today[:{split}]</code> + <code>today[{split}:]</code> = <code>"{text.slice(0, split)}"</code> + <code>"{text.slice(split)}"</code> → 원래 날짜, 겹치거나 빠지는 글자 없음</span></li>
    </ol>}
  </div>
}

/* step 3: an f-string is a form with blanks. */
function FormatScene() {
  const [qty, setQty] = useState(2)
  const [plain, setPlain] = useState(false)
  const sentence = plain ? '{item_name} {qty}잔 = {price * qty}원' : `아메리카노 ${qty}잔 = ${4500 * qty}원`
  const f = plain ? '' : 'f'
  const steps = [
    step('빈칸 채우기', `${f}"{⟦item_name⟧} {⟦qty⟧}잔 = {⟦price * qty⟧}원"`, plain ? '⟦그대로 글자⟧' : `"⟦아메리카노⟧ ⟦${qty}⟧잔 = ⟦${4500 * qty}⟧원"`, plain ? 'f가 없으면 빈칸이 아니라 그냥 글자' : '파이썬이 { } 자리를 값으로 채움'),
    step('문장 출력', `print(${f}"…")`, `⟦${sentence}⟧`, plain ? '에러 없이 중괄호가 그대로 · 결과를 확인해야 함' : 'qty만 바꿔도 문구와 금액이 함께 바뀜'),
  ]
  return <div className="operator-wide">
    <div className="choice-pair">
      <Choice label="수량" value={qty} onChange={setQty} options={[{ value: 2, label: 'qty = 2' }, { value: 3, label: 'qty = 3' }]} />
      <div className="chapter-switches"><button type="button" className="quiet" aria-pressed={plain} onClick={() => setPlain(value => !value)}>{plain ? 'f 다시 붙이기' : 'f 빼 보기'}</button></div>
    </div>
    <StepStage key={qty + String(plain)} steps={steps} picture={beat => <div className="v2-stack">
      <Row>
        <VarBox name="item_name" value='"아메리카노"' kind="str" on={beat === 1} />
        <VarBox name="qty" value={String(qty)} kind="int" on={beat === 1} />
        <VarBox name="price" value="4500" kind="int" on={beat === 1} />
      </Row>
      <span className="v2-to v2-down" aria-hidden="true">↓</span>
      <FormLine blanks={[{ code: '{item_name}', value: '아메리카노' }, { code: '{qty}', value: String(qty) }, { code: '{price * qty}', value: String(4500 * qty) }]} filled={beat >= 1} plain={plain} />
      {beat >= 2 && <Printout lines={[sentence]} />}
    </div>} />
  </div>
}

/* step 4: methods tidy a string one call at a time. */
const chains = {
  amount: { start: ' 10,000원 ', name: 'raw_amount', steps: [{ call: '.strip()', value: '10,000원', what: '앞뒤 공백 지우기' }, { call: '.replace(",", "")', value: '10000원', what: '쉼표 지우기' }, { call: '.replace("원", "")', value: '10000', what: '단위 지우기' }], result: 'amount_text', press: [0, 1, 1], finish: ["print(type(amount_text))", "<class 'str'>"] },
  email: { start: '   EunSeok@Gmail.COM ', name: 'raw', steps: [{ call: '.strip()', value: 'EunSeok@Gmail.COM', what: '앞뒤 공백 지우기' }, { call: '.lower()', value: 'eunseok@gmail.com', what: '영문 소문자로' }], result: 'clean_email', press: [0, 3], finish: ['print(f"가입 이메일: {clean_email}")', '가입 이메일: eunseok@gmail.com'] },
} as const

function MethodScene() {
  const [which, setWhich] = useState<'amount' | 'email'>('amount')
  return <>
    <Choice label="다듬을 값" value={which} onChange={setWhich} options={[{ value: 'amount', label: '금액 다듬기' }, { value: 'email', label: '이메일 다듬기 · 실습 4' }]} />
    <MethodChain key={which} which={which} />
  </>
}

function MethodChain({ which }: { which: keyof typeof chains }) {
  const chain = chains[which]
  const { beat, controls } = useExampleSteps(chain.steps.map(step => step.what))
  return <>
    {controls}
    <div className="flow-stack">
      <div className="flow-row-center match op-picture">
        <ValueButtons buttons={['strip()', 'replace()', 'split()', 'lower()']} pressed={beat === 0 ? -1 : chain.press[beat - 1]} screen={(beat === 0 ? chain.start : chain.steps[beat - 1].value).replaceAll(' ', '␣')} />
        <ol className="method-table" aria-label="메서드를 차례로 적용한 결과">
          <li data-on={beat === 0} data-done="true"><code className="mt-call">{chain.name}</code><span className="mt-what">처음 값</span><span className="mt-value"><Str text={chain.start} /></span></li>
          {chain.steps.map((step, index) => <li key={step.call} data-on={beat === index + 1} data-done={beat > index}>
            <code className="mt-call">{step.call}</code><span className="mt-what">{step.what}</span><span className="mt-value">{beat > index ? <Str text={step.value} /> : '…'}</span>
          </li>)}
        </ol>
      </div>
      <div className="op-caption"><FoldLine beat={beat} steps={chain.steps.map((item, index) => step(item.what,
        `${index === 0 ? chain.name : `"${chain.steps[index - 1].value}"`}⟦${item.call}⟧`, `⟦"${item.value}"⟧`,
        index === chain.steps.length - 1 ? which === 'amount' ? '모양은 숫자처럼 바뀌었지만 자료형은 그대로 str' : '점으로 이으면 왼쪽 결과에 다음 기능을 적용' : item.what))} /></div>
      <div className="chip-row" aria-label="자주 쓰는 문자열 메서드">{[['strip()', '앞뒤 공백 정리'], ['replace(A, B)', 'A를 B로'], ['split("-")', '기준으로 나누기 → [\'2026\', \'09\', \'25\']'], ['lower() / upper()', '소문자 / 대문자']].map(([code, what]) =>
        <span key={code} className="chip method-chip"><code>{code}</code> {what}</span>)}</div>
    </div>
  </>
}

/* step 5: methods return a new string; the original stays as it was. */
const originalModes = {
  drop: [
    step('strip 실행', '⟦raw_amount.strip()⟧', '⟦"10,000원"⟧', '새 문자열을 돌려주지만 아무 데도 담지 않음'),
    step('원본 출력', 'print(⟦raw_amount⟧)', '⟦␣10,000원␣⟧', '공백이 그대로 · 다듬은 결과는 버려짐'),
  ],
  keep: [
    step('strip 결과 담기', 'trimmed_amount = ⟦raw_amount.strip()⟧', 'trimmed_amount = ⟦"10,000원"⟧', '새 이름의 상자에 담음'),
    step('둘 다 출력', 'print(⟦raw_amount⟧, ⟦trimmed_amount⟧)', '⟦␣10,000원␣⟧ ⟦10,000원⟧', '원본과 결과를 다른 이름으로 보관'),
  ],
  new: [
    step('일부만 고치기', 'shop_name⟦[0]⟧ = "우"', '⟦!TypeError⟧', "'str' object does not support item assignment"),
    step('새 문자열 만들기', 'shop_name = ⟦"우리" + shop_name[2:]⟧', 'shop_name = ⟦"우리 카페"⟧', '새 문자열을 만들어 다시 담음 · 재할당'),
  ],
} as const

function OriginalPicture({ mode, beat }: { mode: keyof typeof originalModes; beat: number }) {
  if (mode === 'new') return <Row gap="wide">
    <VarBox name="shop_name" value={beat >= 2 ? '"우리 카페"' : '"누리 카페"'} old={beat >= 2 ? '"누리 카페"' : undefined} kind={beat >= 2 ? '새 문자열로 재할당' : '원본'} on={beat === 2} />
    {beat === 1 && <Clash>글자 한 칸만 바꿀 수 없음</Clash>}
  </Row>
  return <Row gap="wide">
    <VarBox name="raw_amount" value={<Str text=" 10,000원 " />} kind="원본 그대로" on={mode === 'drop' && beat === 2} />
    <To label=".strip()" />
    {mode === 'keep'
      ? beat >= 1 ? <VarBox name="trimmed_amount" value='"10,000원"' kind="다듬은 결과" on={beat === 1} /> : <VarBox name="trimmed_amount" value=" " ghost />
      : beat >= 1 ? <span className="v2-dropped"><Letters text="10,000원" mark={() => beat >= 2 ? 'gone' : 'new'} /><small>{beat >= 2 ? '담지 않아 버려짐' : '새 문자열'}</small></span> : <Num value="?" state="ghost" />}
  </Row>
}

function OriginalScene() {
  return <PickStage label="결과 다루기" initial="drop" options={[{ value: 'drop', label: '변수에 담지 않기' }, { value: 'keep', label: '변수에 담기' }, { value: 'new', label: '새 문자열 만들기' }]}
    steps={mode => originalModes[mode]} picture={(mode, beat) => <OriginalPicture mode={mode} beat={beat} />}
    after={() => <p className="v2-hint">␣는 공백을 보이게 표시한 것</p>} />
}

export function StringScene({ step }: { step: number }) {
  if (step === 0) return <MakeScene />
  if (step === 1) return <IndexScene />
  if (step === 2) return <SliceScene />
  if (step === 3) return <FormatScene />
  if (step === 4) return <MethodScene />
  return <OriginalScene />
}
