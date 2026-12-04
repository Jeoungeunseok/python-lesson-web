import { useState, type FormEvent } from 'react'
import { readAmount, won } from './course'
import { Arrow, Card, Cell, CodeWindow, Flow, Note, ReceiptPaper } from './flow'
import { MetricRow } from './iso'
import { Choice, ErrorOut, InputPrompt, TraceTable, VarBox, useExampleSteps } from './parts'
import { ReceiptPromptScene } from './askAi'
import { CupToBottle } from './illustrations'

/* 2-4 · type conversion and 2-5 · the receipt that asks for the quantity.
   input() is imitated: the student types into a box shaped like VS Code's input box,
   and the scene answers with the result Python would give for that text. */

/** What int() makes of the text, as Python 3.13 would: whole numbers only, spaces allowed around them. */
export function toInt(text: string): number | null {
  return /^\s*[+-]?\d{1,6}\s*$/.test(text) ? Number(text.trim()) : null
}
const valueError = (text: string) => `ValueError: invalid literal for int() with base 10: '${text}'`

/* 2-4 · step 0: "10000" + 500. */
const plusTrace = ['TypeError     Traceback (most recent call last)', 'Cell In[2], line 1', '----> 1 print(amount_text + 500)', '', 'TypeError: can only concatenate str (not "int") to str']
const readOrder = [4, 1, 2]

function TextPlusScene() {
  const { beat, controls } = useExampleSteps(['에러 메시지 보기', '줄 번호 확인', '+ 양쪽 자료형 확인'])
  return <>{controls}<Flow row label="문자열에 정수를 더할 때 나는 TypeError 읽기">
    <div className="flow-col wide grow">
      <Cell n={1} lines={['# 현재 파일에서 사용할 초기값', 'amount_text = "10000"']} />
      <Cell n={beat > 0 ? 2 : undefined} lines={['print(amount_text + 500)']}
        error={beat > 0 ? plusTrace : undefined} errorMark={readOrder[beat - 1]} on={beat > 0} />
    </div>
    <Card title="+ 양쪽 확인" icon="search" className="parcel-card">
      <dl className="parcel">
        <div data-on={beat === 1}><dt>① 맨 아래 줄</dt><dd>문자열에는 문자열만 이어 붙일 수 있음</dd></div>
        <div data-on={beat === 2}><dt>② line 숫자</dt><dd>셀의 1번째 줄</dd></div>
        <div data-on={beat === 3}><dt>③ + 양쪽</dt><dd><code className="inline-code keep">amount_text</code>는 str, <code className="inline-code keep">500</code>은 int</dd></div>
      </dl>
    </Card>
  </Flow></>
}

/* 2-4 · step 1: int() pours the value into a new container; the old one stays. */
function IntScene() {
  const [text, setText] = useState('10000')
  const [refund, setRefund] = useState(1000)
  const amount = Number(text)
  const { beat, controls } = useExampleSteps(['int()로 변환', '환불 금액 빼기'])
  return <>
    <div className="choice-pair">
      <Choice label="준비 셀의 값" value={text} onChange={setText} options={[{ value: '10000', label: <>준비 값 <code>"10000"</code></> }, { value: '4500', label: <>준비 값 <code>"4500"</code></> }]} />
      <Choice label="환불 금액" value={refund} onChange={setRefund} options={[{ value: 1000, label: '환불 1,000원' }, { value: 500, label: '환불 500원 · 실습 5' }]} />
    </div>
    {controls}
    <div className="flow-stack" role="group" aria-label="문자열을 int()로 정수로 바꾼 뒤 계산하는 흐름">
      <div className="flow-row-center">
        <CupToBottle text={text} step={beat} />
        <Arrow key={text + refund} on={beat === 2} tone="result" label="계산" />
        <Note tone={beat === 2 ? 'good' : 'info'}>{beat === 2 ? `${won(amount)} - ${won(refund)} = ${won(amount - refund)}` : beat === 1 ? 'amount는 정수 · amount_text는 문자열' : '먼저 문자열을 정수로 바꿔 보세요.'}</Note>
      </div>
      <div className="flow-row-center">
        <Cell key={text + refund} n={beat > 0 ? 3 : undefined} lines={['amount = int(amount_text)', `refund = ${refund}`, 'print(type(amount))', 'print(f"환불 후 금액: {amount - refund}원")']}
          mark={beat === 1 ? [0, 2] : beat === 2 ? [1, 3] : []}
          out={[beat >= 1 ? "<class 'int'>" : ' ', beat === 2 ? `환불 후 금액: ${amount - refund}원` : ' ']} on={beat > 0} />
      </div>
    </div>
  </>
}

/* 2-4 · step 2: input() always returns a string. */
function InputScene() {
  const [typed, setTyped] = useState<string | null>(null)
  const qty = typed === null ? null : toInt(typed)
  const { beat, controls, reset } = useExampleSteps(qty === null ? ['int()로 바꾸기'] : ['int()로 바꾸기', '금액 출력'])
  const invalid = beat > 0 && typed !== null && qty === null
  const lines = ['qty_text = input("아메리카노는 몇 잔인가요? ")', 'print(type(qty_text))', 'qty = int(qty_text)', 'print(f"아메리카노 {qty}잔 = {4500 * qty}원")']
  return <div className="flow-stack" role="group" aria-label="input()으로 받은 글자를 int()로 바꿔 계산하는 실험">
    <div className="flow-row-center">
      {typed === null
        ? <InputPrompt prompt="아메리카노는 몇 잔인가요?" placeholder="예: 2" onSubmit={setTyped} />
        : <button type="button" className="quiet" onClick={() => { setTyped(null); reset() }}>셀 다시 실행</button>}
    </div>
    {typed !== null && controls}
    <div className="flow-row-center">
      <VarBox name="qty_text" value={typed === null ? ' ' : `"${typed}"`} kind="str · input()이 돌려준 글자" on={typed !== null} />
      <Arrow on={beat > 0} tone={invalid ? 'error' : 'result'} label="int()" />
      <VarBox name="qty" value={beat === 0 ? ' ' : qty === null ? '✕' : String(qty)} kind={invalid ? 'int()로 바꿀 수 없음' : 'int · 계산할 수 있는 수'}
        on={beat > 0 && qty !== null} ghost={beat === 0 || qty === null} />
    </div>
    <div className="flow-row-center">
      <Cell n={typed === null ? '*' : 1} lines={lines} mark={typed === null ? [0] : beat === 0 ? [1] : beat === 1 ? [2] : [3]} on
        out={typed === null ? ['(입력을 기다리는 중)'] : ["<class 'str'>", beat === 2 && qty !== null ? `아메리카노 ${qty}잔 = ${4500 * qty}원` : ' ']}
        error={invalid && typed !== null ? [valueError(typed)] : undefined} errorMark={0} />
    </div>
  </div>
}

/* 2-4 · step 3: float(), str() and the f-string. */
const conversions = [
  { code: 'int("25")', out: '25', kind: 'int' }, { code: 'float("3.5")', out: '3.5', kind: 'float' }, { code: 'str(100)', out: '"100"', kind: 'str' },
] as const

function FloatStrScene() {
  const { beat, controls } = useExampleSteps(['int() 실행', 'float() 실행', 'str() 실행', '문자열 연결로 출력', 'f-string으로 출력'])
  return <>{controls}<Flow label="자료형 이름으로 값을 바꾸고 문장을 만드는 두 방법">
    <Card title="자료형 이름 = 바꾸는 함수" icon="loop" tone="blue" className="help-card">
      <table className="op-table convert-table"><tbody>{conversions.map(({ code, out, kind }, index) => <tr key={code} data-on={beat === index + 1}>
        <td><code>{code}</code></td><td>→</td><td data-ready={beat > index}><code>{out}</code></td><td data-ready={beat > index}>{kind}</td>
      </tr>)}</tbody></table>
    </Card>
    <Arrow key={beat} on={beat >= 4} tone="result" label="문장 만들기" />
    <div className="flow-col wide">
      <Cell n={beat >= 4 ? 4 : undefined} lines={['price = 4500', 'print("가격: " + str(price) + "원")', 'print(f"가격: {price}원")']}
        out={[beat >= 4 ? '가격: 4500원' : ' ', beat === 5 ? '가격: 4500원' : ' ']} mark={beat >= 4 ? [beat - 3] : []} on={beat >= 4} />
    </div>
  </Flow>
    <Note tone="info">두 줄의 결과는 같음 · f-string 뒤에도 price는 int</Note>
  </>
}

/* 2-4 · step 4: values int() cannot read. */
const valueCases = [
  { code: 'int("2")', out: '2', note: '정수로 읽을 수 있음' },
  { code: 'int("두잔")', error: valueError('두잔'), note: '글자를 정수로 해석할 수 없음' },
  { code: 'int("금액 미입력")', error: valueError('금액 미입력'), note: '0원으로 볼지 확인할지는 처리 규칙의 선택' },
  { code: 'int("3.5")', error: valueError('3.5'), note: '소수점이 있으면 int()로는 안 됨' },
  { code: 'float("3.5")', out: '3.5', note: '소수점이 있는 문자열은 float()로' },
] as const

function ValueErrorScene() {
  const [pick, setPick] = useState(-1)
  const item = valueCases[pick < 0 ? 1 : pick]
  const error = pick >= 0 && 'error' in item
  return <>
    <Choice label="바꿀 값" value={pick} onChange={setPick} options={valueCases.map((item, index) => ({ value: index, label: <code>{item.code}</code> }))} />
    <Flow label="변환할 수 없는 값과 두 에러 비교">
      <div className="flow-col wide">
        <Cell key={pick} n={pick >= 0 ? 5 : undefined} lines={[item.code]} out={pick < 0 ? [' '] : 'out' in item ? [item.out] : undefined}
          error={error ? [item.error] : undefined} errorMark={0} on={pick >= 0} />
      </div>
      <Card title="두 에러 구분" icon="alert" className="help-card">
        <dl className="anatomy">
          <div data-on={error}><dt><code>ValueError</code></dt><dd>값을 해석할 수 없음 · <code className="inline-code keep">int("두잔")</code></dd></div>
          <div><dt><code>TypeError</code></dt><dd>그 자료형으로 할 수 없는 동작 · <code className="inline-code keep">"10000" + 500</code></dd></div>
        </dl>
      </Card>
    </Flow>
    <Note tone={pick < 0 ? undefined : error ? 'warn' : 'good'}>{pick < 0 ? '식을 골라 변환 결과를 확인해 보세요.' : item.note}</Note>
  </>
}

export function ConvertScene({ step }: { step: number }) {
  if (step === 0) return <TextPlusScene />
  if (step === 1) return <IntScene />
  if (step === 2) return <InputScene />
  if (step === 3) return <FloatStrScene />
  return <ValueErrorScene />
}

/* ---- 2-5 ---- */
export const receiptCode = [
  'shop_name = "누리 카페"',
  'today = "2026-09-25"',
  'americano_price = 4500',
  'latte_price = 5000',
  'latte_qty = 1',
  'refund = 0',
  '',
  'americano_qty = input("아메리카노는 몇 잔인가요? ")',
  'americano_qty = int(americano_qty)',
  '',
  'americano_amount = americano_price * americano_qty',
  'latte_amount = latte_price * latte_qty',
  'amount = americano_amount + latte_amount',
  'total = amount - refund',
  '',
  'print(f"=== {shop_name} 영수증 ===")',
  'print(f"{today[:4]}년 {today[5:7]}월 {today[8:10]}일")',
  'print(f"아메리카노 {americano_qty}잔")',
  'print(f"카페라테 {latte_qty}잔")',
  'print(f"환불: {refund} 원")',
  'print(f"합계: {total} 원")',
]
const receiptTags = ['①', '①', '①', '①', '①', '①', '', '②', '④', '', '①', '①', '①', '①', '', '③', '③', '③', '③', '③', '③']

function receiptLines(qty: number, refund: number) {
  return ['=== 누리 카페 영수증 ===', '2026년 09월 25일', `아메리카노 ${qty}잔`, '카페라테 1잔', `환불: ${refund} 원`, `합계: ${qty * 4500 + 5000 - refund} 원`]
}

/* 2-5 · step 0: the whole receipt code and the input box. */
function TwoMenuScene() {
  const [typed, setTyped] = useState<string | null>(null)
  const qty = typed === null ? null : toInt(typed)
  return <Flow label="입력받은 수량으로 두 메뉴 영수증을 출력하는 흐름">
    <div className="dense-code"><CodeWindow file="2-5_종합_실습.ipynb" compact lines={receiptCode} tags={receiptTags} mark={typed === null ? [7] : []} on /></div>
    <Arrow on={typed !== null} tone="result" label="실행" />
    <div className="flow-col wide">
      {typed === null
        ? <InputPrompt prompt="아메리카노는 몇 잔인가요?" placeholder="예: 2" onSubmit={setTyped} />
        : <div className="chapter-switches center"><button type="button" className="quiet" onClick={() => setTyped(null)}>다시 실행</button></div>}
      {qty !== null
        ? <ReceiptPaper lines={receiptLines(qty, 0)} on />
        : typed !== null ? <ErrorOut lines={['Cell In[1], line 9', '----> 9 americano_qty = int(americano_qty)', '', valueError(typed)]} mark={3} /> : <ReceiptPaper lines={['(입력을 기다리는 중)', '', '', '', '', '']} />}
      <Note tone="info">① 변수 ② 입력은 글자 ③ 자르고 끼우기 ④ 형변환</Note>
    </div>
  </Flow>
}

/* 2-5 · step 1: predict, run, then change the quantity and the refund. */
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
  return <>
    <MetricRow metrics={[
      { label: '아메리카노 수량(자료)', value: `${qty}잔`, icon: 'hash' },
      { label: '환불(처리 규칙)', value: refund ? '5,000원 빼기' : '없음', icon: 'receipt', tone: refund ? 'warn' : undefined },
      { label: '합계', value: ran === null ? '실행 전' : won(total), icon: 'calculator', tone: ran === null ? undefined : 'good' },
    ]} />
    <Flow label="수량과 환불을 바꿔 영수증 합계를 확인하는 실험">
      <CodeWindow file="바뀌는 줄" lines={[`refund = ${money}`, `americano_qty = input("아메리카노는 몇 잔인가요? ")  # ${qty} 입력`, 'americano_qty = int(americano_qty)', 'total = amount - refund']} mark={ran === null ? [] : [0, 1]} on={ran !== null} />
      <Arrow key={`${qty}-${money}`} on={ran !== null} tone="result" label="실행" />
      <ReceiptPaper lines={ran === null ? ['(실행 전)', '', '', '', '', ''] : receiptLines(qty, money)} on={ran !== null} />
    </Flow>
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
          <label className="receipt-reason">수량과 환불은 각각 무엇을 바꿨나요? <input placeholder="내 말로 설명해 보세요" /></label>
        </>}
    </div>
  </>
}

/* 2-5 · step 2: float results and int() cutting off. */
function DecimalScene() {
  const { beat, controls } = useExampleSteps(['부가세 계산', 'int()로 바꾸기'])
  return <>{controls}<Flow label="소수가 섞인 계산과 int()의 버림">
    <div className="flow-col wide">
      <Cell n={beat >= 1 ? 1 : undefined} lines={['amount = 9000', 'vat = amount * 0.1', 'print(vat)', 'print(int(vat))']} out={beat >= 1 ? ['900.0', beat >= 2 ? '900' : ' '] : [' ', ' ']} mark={beat === 1 ? [1, 2] : beat === 2 ? [3] : []} on={beat > 0} />
    </div>
    <Card title="버림과 반올림" icon="calculator" className="help-card">
      <table className="op-table convert-table"><tbody>
        <tr data-on={beat === 1}><td><code>9000 * 0.1</code></td><td>→</td><td data-ready={beat >= 1}><code>900.0</code></td><td data-ready={beat >= 1}>float</td></tr>
        <tr data-on={beat === 2}><td><code>int(vat)</code></td><td>→</td><td data-ready={beat >= 2}><code>900</code></td><td data-ready={beat >= 2}>int</td></tr>
        <tr><td><code>int(3.9)</code></td><td>→</td><td><code>3</code></td><td>버림</td></tr>
      </tbody></table>
      <Note tone="warn">반올림할지 버릴지는 따로 정하는 처리 규칙</Note>
    </Card>
  </Flow>
    <Note tone="info">int × float → float · 부가세 10% 예제</Note>
  </>
}

/* 2-5 · step 3: where the program stops and where the mistake was made. */
const traceCases = {
  word: {
    label: '수량에 두잔 입력', lines: ['americano_qty = input("아메리카노는 몇 잔인가요? ")', 'americano_qty = int(americano_qty)', '', 'americano_amount = americano_price * americano_qty', 'latte_amount = latte_price * latte_qty', 'amount = americano_amount + latte_amount'],
    mistake: 1, stop: 1, error: ['Cell In[3], line 9', '----> 9 americano_qty = int(americano_qty)', '', valueError('두잔')],
    rows: [{ line: 8, name: 'americano_qty', value: '"두잔"', kind: 'str' }, { line: 9, name: 'int(americano_qty)', value: '—', kind: 'ValueError', bad: true }],
    note: '실수한 줄과 멈춘 줄이 같음',
  },
  drop: {
    label: 'int() 줄 지우고 2 입력', lines: ['americano_qty = input("아메리카노는 몇 잔인가요? ")', '# americano_qty = int(americano_qty)', '', 'americano_amount = americano_price * americano_qty', 'latte_amount = latte_price * latte_qty', 'amount = americano_amount + latte_amount'],
    mistake: 1, stop: 5, error: ['Cell In[3], line 13', '---> 13 amount = americano_amount + latte_amount', '', 'TypeError: can only concatenate str (not "int") to str'],
    rows: [{ line: 8, name: 'americano_qty', value: '"2"', kind: 'str' }, { line: 11, name: 'americano_amount', value: '"222…2" (2가 4,500개)', kind: 'str' }, { line: 12, name: 'latte_amount', value: '5000', kind: 'int' }, { line: 13, name: 'amount', value: '—', kind: 'TypeError', bad: true }],
    note: '곱셈은 지나가고 합산 줄에서 멈춤 · 실수는 9번째 줄',
  },
  right: {
    label: '바르게 2 입력', lines: ['americano_qty = input("아메리카노는 몇 잔인가요? ")', 'americano_qty = int(americano_qty)', '', 'americano_amount = americano_price * americano_qty', 'latte_amount = latte_price * latte_qty', 'amount = americano_amount + latte_amount'],
    mistake: -1, stop: -1, error: undefined,
    rows: [{ line: 8, name: 'americano_qty', value: '"2"', kind: 'str' }, { line: 9, name: 'americano_qty', value: '2', kind: 'int' }, { line: 11, name: 'americano_amount', value: '9000', kind: 'int' }, { line: 13, name: 'amount', value: '14000', kind: 'int' }],
    note: '변환 줄이 있으면 끝까지 실행',
  },
} as const

function ErrorTraceScene() {
  const [which, setWhich] = useState<keyof typeof traceCases | ''>('')
  const item = traceCases[which || 'drop']
  const tags = which ? item.lines.map((_, index) => index === item.stop && index === item.mistake ? '실수·멈춤' : index === item.stop ? '멈춤' : index === item.mistake ? '실수' : '') : []
  return <>
    <Choice label="실행해 볼 경우" value={which} onChange={setWhich} options={(Object.keys(traceCases) as (keyof typeof traceCases)[]).map(key => ({ value: key, label: traceCases[key].label }))} />
    <div className="trace-stack" role="group" aria-label="에러가 난 줄에서 값의 출처를 거슬러 올라가기">
      <div>
        <CodeWindow file="2-5 · 8~13번째 줄" start={8} lines={item.lines} tags={tags} mark={which && item.mistake >= 0 && item.mistake !== item.stop ? [item.mistake] : []}
          bad={which && item.stop >= 0 ? [item.stop] : []} on={!!which} />
      </div>
      {which ? <>
        {item.error ? <ErrorOut lines={item.error} mark={3} /> : <Note tone="good">오류 없이 합계 14000</Note>}
        <TraceTable caption="거슬러 올라가기 · 줄마다 담긴 값과 자료형" rows={item.rows} />
        <Note tone={item.error ? 'warn' : 'good'}>{item.note}</Note>
      </> : <Note>실행 조건을 골라 값이 바뀌는 줄을 확인해 보세요.</Note>}
    </div>
  </>
}

/* 2-5 · step 5: read one expense record with the four parts. */
const recordCode = [
  'record_date = "2026-10-15"',
  'category = "식비"',
  'raw_amount = " 14,000원 "',
  'amount_text = raw_amount.strip().replace(",", "").replace("원", "")',
  'amount = int(amount_text)',
  'refund = 2000',
  'print(f"{record_date[5:7]}월 {record_date[8:10]}일 {category} {amount - refund}원")',
]
const recordParts = [
  { tags: '①', why: '① 이름표 상자에 날짜 글자를 담음' },
  { tags: '①', why: '① 분류 글자를 담음' },
  { tags: '①②', why: '① 담기 · ② 따옴표가 있으니 글자(str)' },
  { tags: '①③', why: '① 담기 · ③ strip()·replace()로 공백·쉼표·단위 다듬기' },
  { tags: '①④', why: '① 담기 · ④ 글자 "14000"을 정수 14000으로' },
  { tags: '①②', why: '① 담기 · ② 따옴표가 없으니 숫자(int)' },
  { tags: '③', why: '③ 날짜 자르기와 f-string 빈칸 끼우기 · 계산 14000 - 2000' },
]

function ReviewScene() {
  const [picked, setPicked] = useState<number[]>([])
  const [shown, setShown] = useState(false)
  const [broken, setBroken] = useState(false)
  const lines = broken ? recordCode.map((line, index) => index === 4 ? 'amount = amount_text' : line) : recordCode
  const last = picked[picked.length - 1]
  return <>
    <div className="chapter-switches">
      <button type="button" className="quiet" onClick={() => setPicked(recordCode.map((_, index) => index))}>모든 줄의 칸 보기</button>
      <button type="button" className="quiet" aria-pressed={shown} onClick={() => setShown(value => !value)}>{shown ? '결과 가리기' : '실행 결과 보기'}</button>
      <button type="button" className="quiet" aria-pressed={broken} onClick={() => { setBroken(value => !value); setShown(true) }}>{broken ? '되돌리기' : 'amount = amount_text로 바꾸기'}</button>
    </div>
    <div className="flow-stack">
      <CodeWindow file="지출 한 건" lines={lines} onPick={index => setPicked(current => current.includes(index) ? current : [...current, index])}
        tags={lines.map((_, index) => picked.includes(index) ? recordParts[index].tags : '')} mark={last === undefined ? [] : [last]} bad={broken && shown ? [6] : []} on />
      <div className="review-foot">
        <Note tone="info">{last === undefined ? '줄을 눌러 몇 번 칸인지 확인해 보세요' : `${last + 1}번째 줄 · ${recordParts[last].why}`}</Note>
        {shown && (broken
          ? <ErrorOut lines={['Cell In[8], line 7', '----> 7 print(f"{record_date[5:7]}월 {record_date[8:10]}일 {category} {amount - refund}원")', '', "TypeError: unsupported operand type(s) for -: 'str' and 'int'"]} mark={3} />
          : <ReceiptPaper lines={['10월 15일 식비 12000원']} on />)}
      </div>
    </div>
  </>
}

export function ReceiptToolScene({ step }: { step: number }) {
  if (step === 0) return <TwoMenuScene />
  if (step === 1) return <QtyRefundScene />
  if (step === 2) return <DecimalScene />
  if (step === 3) return <ErrorTraceScene />
  if (step === 4) return <ReceiptPromptScene />
  return <ReviewScene />
}
