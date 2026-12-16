import { useState, type FormEvent } from 'react'
import { readAmount, won } from './course'
import { ReceiptPaper } from './flow'
import { MetricRow } from './iso'
import { Choice, InputPrompt, VarBox } from './parts'
import { ReceiptPromptScene } from './askAi'
import { CupToBottle } from './illustrations'
import { FoldLine } from './fold03'
import { Letters } from './pictures03'
import {
  ConvertPicture, CutDecimal, ExpenseSlip, Num, PickStage, Printout, Row, Slip, Stations, StepStage, TextPlusNumber, To, ValueTrack,
  convertSteps, decimalSteps, receiptLines, step, textPlusSteps, toolStages,
} from './pictures02'

/* 2-4 · type conversion and 2-5 · the receipt that asks for the quantity.
   input() is imitated: the student types into a box shaped like VS Code's input box,
   and the scene answers with the result Python would give for that text. */

/** What int() makes of the text, as Python 3.13 would: whole numbers only, spaces allowed around them. */
export function toInt(text: string): number | null {
  return /^\s*[+-]?\d{1,6}\s*$/.test(text) ? Number(text.trim()) : null
}

/* 2-4 · step 0: "10000" + 500. */
function TextPlusScene() {
  return <StepStage steps={textPlusSteps} picture={beat => <TextPlusNumber beat={beat} />} />
}

/* 2-4 · step 1: int() pours the value into a new container; the old one stays. */
function IntScene() {
  const [text, setText] = useState('10000')
  const [refund, setRefund] = useState(1000)
  const amount = Number(text)
  const steps = [
    step('int()로 바꾸기', `amount = ⟦int("${text}")⟧`, `amount = ⟦${amount}⟧`, 'amount는 정수 · amount_text는 그대로 문자열'),
    step('환불 빼기', `⟦amount - refund⟧`, `⟦${amount - refund}⟧`, `${won(amount)} - ${won(refund)} = ${won(amount - refund)}`),
  ]
  return <div className="operator-wide">
    <div className="choice-pair">
      <Choice label="준비 셀의 값" value={text} onChange={setText} options={[{ value: '10000', label: <>준비 값 <code>"10000"</code></> }, { value: '4500', label: <>준비 값 <code>"4500"</code></> }]} />
      <Choice label="환불 금액" value={refund} onChange={setRefund} options={[{ value: 1000, label: '환불 1,000원' }, { value: 500, label: '환불 500원 · 실습 5' }]} />
    </div>
    <StepStage key={text + refund} steps={steps} picture={beat => <Row gap="wide">
      <CupToBottle text={text} step={Math.min(beat, 1)} />
      {beat >= 2 && <><span className="v2-op">−</span><Num value={String(refund)} /><To /><Num value={String(amount - refund)} state="new" /></>}
    </Row>} />
  </div>
}

/* 2-4 · step 2: input() always returns a string. */
function InputScene() {
  const [typed, setTyped] = useState<string | null>(null)
  const qty = typed === null ? null : toInt(typed)
  const steps = typed === null ? [step('입력', 'qty_text = ⟦input("아메리카노는 몇 잔인가요? ")⟧', '⟦입력 대기⟧')]
    : qty === null ? [step('int()로 바꾸기', `qty = ⟦int("${typed}")⟧`, '⟦!ValueError⟧', `invalid literal for int() with base 10: '${typed}'`)]
      : [step('int()로 바꾸기', `qty = ⟦int("${typed}")⟧`, `qty = ⟦${qty}⟧`, 'input()은 글자 · 계산하려면 정수로'),
        step('금액 출력', `f"아메리카노 {qty}잔 = {⟦4500 * qty⟧}원"`, `"아메리카노 ${qty}잔 = ⟦${4500 * qty}⟧원"`)]
  return <div className="operator-wide" role="group" aria-label="input()으로 받은 글자를 int()로 바꿔 계산하는 실험">
    <div className="flow-row-center">
      {typed === null
        ? <InputPrompt prompt="아메리카노는 몇 잔인가요?" placeholder="예: 2" onSubmit={setTyped} />
        : <button type="button" className="quiet" onClick={() => setTyped(null)}>셀 다시 실행</button>}
    </div>
    {typed === null
      ? <><div className="op-picture"><Row gap="wide"><VarBox name="qty_text" value=" " ghost kind="입력을 기다리는 중 [*]" /></Row></div>
        <div className="op-caption"><FoldLine steps={steps} beat={0} /></div></>
      : <StepStage key={typed} steps={steps} picture={beat => <Row gap="wide">
        <VarBox name="qty_text" value={`"${typed}"`} kind="str · input()이 돌려준 글자" on={beat === 0} />
        <To label="int()" />
        <VarBox name="qty" value={beat === 0 ? ' ' : qty === null ? '✕' : String(qty)} kind={beat > 0 && qty === null ? 'int()로 바꿀 수 없음' : 'int · 계산할 수 있는 수'}
          on={beat > 0 && qty !== null} ghost={beat === 0 || qty === null} />
        {beat >= 2 && qty !== null && <Printout lines={[`아메리카노 ${qty}잔 = ${4500 * qty}원`]} />}
      </Row>} />}
  </div>
}

/* 2-4 · step 3: float(), str() and the f-string. */
function FloatStrScene() {
  return <StepStage steps={convertSteps} picture={beat => <ConvertPicture beat={beat} />} />
}

/* 2-4 · step 4: values int() cannot read. */
const valueCases = [
  { code: 'int("2")', text: '2', out: '2', note: '정수로 읽을 수 있음' },
  { code: 'int("두잔")', text: '두잔', note: '글자를 정수로 해석할 수 없음' },
  { code: 'int("금액 미입력")', text: '금액 미입력', note: '0원으로 볼지 확인할지는 처리 규칙의 선택' },
  { code: 'int("3.5")', text: '3.5', note: '소수점이 있으면 int()로는 안 됨' },
  { code: 'float("3.5")', text: '3.5', out: '3.5', note: '소수점이 있는 문자열은 float()로' },
] as const

function ValueErrorScene() {
  return <PickStage label="바꿀 값" initial={1} options={valueCases.map((item, index) => ({ value: index, label: <code>{item.code}</code> }))}
    steps={pick => {
      const item = valueCases[pick]
      return ['out' in item ? step('바꾸기', `⟦${item.code}⟧`, `⟦${item.out}⟧`, item.note) : step('바꾸기', `⟦${item.code}⟧`, '⟦!ValueError⟧', item.note)]
    }}
    picture={(pick, beat) => {
      const item = valueCases[pick]
      if (item.code.startsWith('float')) return <Row gap="wide"><Letters text={item.text} /><To label="float()" />{beat >= 1 ? <Num value={item.text} kind="float" state="new" /> : <Num value="?" state="ghost" />}</Row>
      return <CupToBottle text={item.text} step={beat} failed={beat >= 1 && !('out' in item)} names={['qty_text', 'qty']} />
    }}
    after={() => <dl className="v2-errors">
      <div><dt><code>ValueError</code></dt><dd>값을 해석할 수 없음 · <code>int("두잔")</code></dd></div>
      <div><dt><code>TypeError</code></dt><dd>그 자료형으로 할 수 없는 동작 · <code>"10000" + 500</code></dd></div>
    </dl>} />
}

export function ConvertScene({ step }: { step: number }) {
  if (step === 0) return <TextPlusScene />
  if (step === 1) return <IntScene />
  if (step === 2) return <InputScene />
  if (step === 3) return <FloatStrScene />
  return <ValueErrorScene />
}

/* ---- 2-5 ---- */
/* 2-5 · step 0: the practice guide. Pick a stage: the question, the tools, the result to see. */
const guideSteps = [
  { question: '입력한 수량을 어떤 변수에 담을까요?', tools: ['input()', '변수'], result: 'americano_qty = "2"', note: '입력값은 항상 글자(str)' },
  { question: '입력한 글자를 계산할 수 있는 숫자로 바꿀 수 있나요?', tools: ['int()', 'type()'], result: 'americano_qty = 2', note: '"두잔"이면 ValueError' },
  { question: '두 메뉴 금액을 더하고 환불을 빼면 얼마인가요?', tools: ['*', '+', '-'], result: 'total = 14000', note: '수량·환불을 바꾸면 합계도 바뀜' },
  { question: '날짜를 잘라 영수증 문장에 끼울 수 있나요?', tools: ['[5:7]', 'f-string', 'print()'], result: '2026년 09월 25일 … 합계: 14000 원', note: '값을 바꾼 뒤에는 셀을 다시 실행' },
] as const

function GuidePicture({ part }: { part: number }) {
  if (part === 0) return <Row><span className="v2-input-box">몇 잔인가요? <b>2</b></span><To /><VarBox name="americano_qty" value='"2"' kind="str" on /></Row>
  if (part === 1) return <CupToBottle text="2" step={1} names={['입력값', '수량']} />
  if (part === 2) return <Row><Num value="9000" /><span className="v2-op">+</span><Num value="5000" /><span className="v2-op">−</span><Num value="0" /><To /><Num value="14000" state="new" /></Row>
  return <Slip lines={receiptLines(2, 0)} on />
}

function PracticeGuide() {
  const [pick, setPick] = useState(0)
  const item = guideSteps[pick]
  return <div className="operator-wide op-guide">
    <p className="op-guide-data">누리 카페 영수증 · 아메리카노 4,500원 × 입력 수량 · 카페라테 5,000원 × 1 · 환불 0원 · 2026-09-25</p>
    <Choice label="실습 단계 고르기" value={pick} onChange={setPick} center
      options={toolStages.map((name, index) => ({ value: index, label: <>{index + 1} {name}</> }))} />
    <div className="op-guide-panel" key={pick}>
      <div className="op-guide-ask">
        <span className="op-guide-tag">질문</span>
        <p>{item.question}</p>
        <span className="op-guide-tag">쓰는 도구</span>
        <ul aria-label="쓰는 도구">{item.tools.map(tool => <li key={tool}><code>{tool}</code></li>)}</ul>
      </div>
      <div className="op-guide-result">
        <span className="op-guide-tag">끝나면 보는 결과</span>
        <GuidePicture part={pick} />
        <code className="op-guide-out">{item.result}</code>
        <small>{item.note}</small>
      </div>
    </div>
  </div>
}

/* 2-5 · step 1: the receipt tool, station by station, after the learner types the quantity. */
function TwoMenuScene() {
  const [typed, setTyped] = useState<string | null>(null)
  const qty = typed === null ? null : toInt(typed)
  const steps = typed === null ? [step('입력', 'americano_qty = ⟦input("아메리카노는 몇 잔인가요? ")⟧', '⟦입력 대기⟧')]
    : qty === null ? [
      step('입력', 'americano_qty = ⟦input(…)⟧', `americano_qty = ⟦"${typed}"⟧`, '입력값은 글자'),
      step('바꾸기', `americano_qty = ⟦int("${typed}")⟧`, '⟦!ValueError⟧', '숫자만 넣어야 정수로 바꿀 수 있음'),
    ] : [
      step('입력', 'americano_qty = ⟦input(…)⟧', `americano_qty = ⟦"${typed}"⟧`, '입력값은 글자'),
      step('바꾸기', `americano_qty = ⟦int("${typed}")⟧`, `americano_qty = ⟦${qty}⟧`, '계산하려고 정수로 바꿈'),
      step('계산', `total = ⟦4500 * ${qty} + 5000 * 1⟧ - 0`, `total = ⟦${qty * 4500 + 5000}⟧`),
      step('출력', 'print(f"합계: {⟦total⟧} 원")', `⟦합계: ${qty * 4500 + 5000} 원⟧`, '날짜는 슬라이싱, 문구는 f-string'),
    ]
  return <div className="operator-wide">
    <div className="flow-row-center">
      {typed === null
        ? <InputPrompt prompt="아메리카노는 몇 잔인가요?" placeholder="예: 2" onSubmit={setTyped} />
        : <button type="button" className="quiet" onClick={() => setTyped(null)}>다시 실행</button>}
    </div>
    <StepStage key={typed ?? ''} steps={steps} picture={beat => typed === null
      ? <div className="v2-stack"><Stations active={0} done={0} /><Slip lines={['(입력을 기다리는 중)', '입력 칸에 수량을 넣으면', '네 단계가 차례로 일합니다', ' ', ' ', ' ']} /></div>
      : <div className="v2-stack">
        <Stations active={beat - 1} done={beat - 1} />
        {beat === 0 ? <p className="v2-hint">버튼을 누르면 입력부터 차례로 실행됩니다</p>
          : beat === 1 ? <Letters text={typed} label={<code>americano_qty</code>} />
            : beat === 2 ? <CupToBottle text={typed} step={1} failed={qty === null} names={['입력값', '수량']} />
              : beat === 3 && qty !== null ? <Row><Num value={String(qty * 4500)} /><span className="v2-op">+</span><Num value="5000" /><span className="v2-op">−</span><Num value="0" /><To /><Num value={String(qty * 4500 + 5000)} state="new" /></Row>
                : qty !== null && <Slip lines={receiptLines(qty, 0)} on />}
      </div>} />
  </div>
}

/* 2-5 · step 2: predict, run, then change the quantity and the refund. */
function QtyRefundScene() {
  const [guess, setGuess] = useState('')
  const [error, setError] = useState('')
  const [ran, setRan] = useState<number | null>(null)
  const [qty, setQty] = useState(2)
  const [refund, setRefund] = useState(false)
  const money = refund ? 5000 : 0
  const total = qty * 4500 + 5000 - money
  function run(event: FormEvent) {
    event.preventDefault()
    const prediction = readAmount(guess)
    if (prediction === null) { setError('예상 합계를 숫자로 입력해 주세요.'); return }
    setError('')
    setRan(prediction)
  }
  const fold = [step('합계 계산', `total = ⟦4500 * ${qty} + 5000 * 1 - ${money}⟧`, `total = ⟦${total}⟧`, `수량 ${qty}잔은 자료 · 환불 ${money}원을 빼는 것은 처리 규칙`)]
  return <div className="operator-wide">
    <MetricRow metrics={[
      { label: '아메리카노 수량(자료)', value: `${qty}잔`, icon: 'hash' },
      { label: '환불(처리 규칙)', value: refund ? '5,000원 빼기' : '없음', icon: 'receipt', tone: refund ? 'warn' : undefined },
      { label: '합계', value: ran === null ? '실행 전' : won(total), icon: 'calculator', tone: ran === null ? undefined : 'good' },
    ]} />
    <div className="op-picture"><ReceiptPaper lines={ran === null ? ['(실행 전)', '', '', '', '', ''] : receiptLines(qty, money)} on={ran !== null} /></div>
    <div className="op-caption"><FoldLine key={`${qty}-${money}-${ran !== null}`} steps={fold} beat={ran === null ? 0 : 1} /></div>
    <div className="receipt-lab">
      {ran === null
        ? <form onSubmit={run} className="chapter-switches"><label>2잔일 때 합계를 예상해 보세요 <input value={guess} onChange={event => setGuess(event.target.value)} inputMode="numeric" placeholder="예: 14000" /></label><button className="primary">실행</button>{error && <p role="alert">{error}</p>}</form>
        : <>
          <p role="status">처음 예상 {won(ran)} · 현재 합계 <strong>{won(total)}</strong></p>
          <div className="chapter-switches">
            <span className="switch-label">입력 수량</span>
            {[2, 3].map(value => <button type="button" className="quiet" key={value} aria-pressed={qty === value} onClick={() => setQty(value)}>{value}잔</button>)}
            <label className="check-label"><input type="checkbox" checked={refund} onChange={event => setRefund(event.target.checked)} /> 환불 5,000원 (<code>refund = 5000</code>)</label>
          </div>
        </>}
    </div>
  </div>
}

/* 2-5 · step 3 (선택): float results and int() cutting off. */
function DecimalScene() {
  return <StepStage steps={decimalSteps} picture={beat => <CutDecimal beat={beat} />} />
}

/* 2-5 · step 4: where the program stops and where the mistake was made. */
const traceCases = {
  word: {
    label: '수량에 두잔 입력',
    rows: [{ line: 8, name: 'americano_qty', value: '"두잔"', kind: 'str' }, { line: 9, name: 'int(americano_qty)', value: 'ValueError', kind: '해석 불가', bad: true, cause: true }],
    steps: [step('8줄', 'americano_qty = ⟦input(…)⟧', 'americano_qty = ⟦"두잔"⟧'), step('9줄', 'americano_qty = ⟦int("두잔")⟧', '⟦!ValueError⟧', '실수한 줄과 멈춘 줄이 같음')],
  },
  drop: {
    label: 'int() 줄 지우고 2 입력',
    rows: [{ line: 8, name: 'americano_qty', value: '"2"', kind: 'str' }, { line: 9, name: '(int 줄을 지움)', value: '—', kind: '그대로 str', cause: true }, { line: 11, name: 'americano_amount', value: '"22…2"', kind: 'str · 2가 4,500개' }, { line: 12, name: 'latte_amount', value: '5000', kind: 'int' }, { line: 13, name: 'amount', value: 'TypeError', kind: 'str + int', bad: true }],
    steps: [
      step('8줄', 'americano_qty = ⟦input(…)⟧', 'americano_qty = ⟦"2"⟧', '입력값은 글자'),
      step('9줄', '⟦# americano_qty = int(americano_qty)⟧', '⟦실행 안 함⟧', '실수한 줄 · 여기서는 에러가 나지 않음'),
      step('11줄', 'americano_amount = ⟦4500 * "2"⟧', 'americano_amount = ⟦"22…2"⟧', '글자 * 숫자 → 반복 · 그냥 지나감'),
      step('12줄', 'latte_amount = ⟦5000 * 1⟧', 'latte_amount = ⟦5000⟧'),
      step('13줄', 'amount = ⟦americano_amount + latte_amount⟧', '⟦!TypeError⟧', '멈춘 줄은 13줄 · 원인은 9줄'),
    ],
  },
  right: {
    label: '바르게 2 입력',
    rows: [{ line: 8, name: 'americano_qty', value: '"2"', kind: 'str' }, { line: 9, name: 'americano_qty', value: '2', kind: 'int' }, { line: 11, name: 'americano_amount', value: '9000', kind: 'int' }, { line: 13, name: 'amount', value: '14000', kind: 'int' }],
    steps: [
      step('8줄', 'americano_qty = ⟦input(…)⟧', 'americano_qty = ⟦"2"⟧'),
      step('9줄', 'americano_qty = ⟦int("2")⟧', 'americano_qty = ⟦2⟧'),
      step('11줄', 'americano_amount = ⟦4500 * 2⟧', 'americano_amount = ⟦9000⟧'),
      step('13줄', 'amount = ⟦9000 + 5000⟧', 'amount = ⟦14000⟧', '변환 줄이 있으면 끝까지 실행'),
    ],
  },
} as const

function ErrorTraceScene() {
  return <PickStage label="실행해 볼 경우" initial="drop"
    options={(Object.keys(traceCases) as (keyof typeof traceCases)[]).map(key => ({ value: key, label: traceCases[key].label }))}
    steps={which => traceCases[which].steps} picture={(which, beat) => <ValueTrack rows={traceCases[which].rows} shown={beat} />} />
}

/* 2-5 · step 6: read one expense record with the four parts, line by line. */
const recordSteps = (broken: boolean) => [
  step('1줄 · 날짜', 'record_date = ⟦"2026-10-15"⟧', 'record_date: ⟦"2026-10-15"⟧', '① 이름표 상자에 날짜 글자를 담음'),
  step('2줄 · 분류', 'category = ⟦"식비"⟧', 'category: ⟦"식비"⟧', '① 분류 글자를 담음'),
  step('3줄 · 금액 원본', 'raw_amount = ⟦" 14,000원 "⟧', 'raw_amount: ⟦"␣14,000원␣"⟧', '① 담기 · ② 따옴표가 있으니 글자(str)'),
  step('4줄 · 다듬기', 'amount_text = ⟦raw_amount.strip().replace(…).replace(…)⟧', 'amount_text: ⟦"14000"⟧', '① 담기 · ③ strip()·replace()로 공백·쉼표·단위 지우기'),
  broken ? step('5줄 · 그대로 담기', 'amount = ⟦amount_text⟧', 'amount: ⟦"14000"⟧', '④ 형변환을 빼서 여전히 글자')
    : step('5줄 · 숫자로', 'amount = ⟦int(amount_text)⟧', 'amount: ⟦14000⟧', '① 담기 · ④ 글자 "14000"을 정수로'),
  step('6줄 · 환불', 'refund = ⟦2000⟧', 'refund: ⟦2000⟧', '① 담기 · ② 따옴표가 없으니 숫자(int)'),
  broken ? step('7줄 · 출력', 'f"… {⟦amount - refund⟧}원"', '⟦!TypeError⟧', "unsupported operand type(s) for -: 'str' and 'int'")
    : step('7줄 · 출력', 'f"{⟦record_date[5:7]⟧}월 … {⟦amount - refund⟧}원"', '"⟦10⟧월 15일 식비 ⟦12000⟧원"', '③ 날짜 자르기와 f-string 빈칸 끼우기'),
]

function ReviewScene() {
  return <PickStage label="5줄을 어떻게 쓸까" initial={0} options={[{ value: 0, label: <code>amount = int(amount_text)</code> }, { value: 1, label: <code>amount = amount_text</code> }]}
    steps={broken => recordSteps(broken === 1)} picture={(broken, beat) => <ExpenseSlip beat={beat} broken={broken === 1} />} />
}

export function ReceiptToolScene({ step }: { step: number }) {
  if (step === 0) return <PracticeGuide />
  if (step === 1) return <TwoMenuScene />
  if (step === 2) return <QtyRefundScene />
  if (step === 3) return <DecimalScene />
  if (step === 4) return <ErrorTraceScene />
  if (step === 5) return <ReceiptPromptScene />
  return <ReviewScene />
}
