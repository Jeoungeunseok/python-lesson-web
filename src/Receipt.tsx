import { useState, type FormEvent } from 'react'
import { cafeTotal, readAmount, won } from './course'
import { Arrow, Card, Cell, CodeWindow, Flow, Note, ReceiptPaper } from './flow'
import { useExampleSteps } from './parts'
import { Legend, MetricRow } from './iso'

/* 1-5 · steps 1-3: the cafe receipt from Notion 1-5. The receipt text and the calculation are
   separate lines of code, so changing one leaves the other alone. */
type Order = { printed: 2 | 3; cups: 2 | 3; refund: boolean }
const initial: Order = { printed: 2, cups: 2, refund: false }
const variants = [
  { label: '출력 문구만 3잔', values: { printed: 3 } },
  { label: '계산식만 3잔', values: { cups: 3 } },
  { label: '둘 다 3잔', values: { printed: 3, cups: 3 } },
] as const

function receiptCode({ printed, cups, refund }: Order) {
  return [
    'print("=== 누리 카페 영수증 ===")',
    `print("아메리카노 ${printed}잔")`,
    'print("카페라테 1잔")',
    `print("합계:", 4500 * ${cups} + 5000${refund ? ' - 5000' : ''}, "원")`,
  ]
}

function receiptText(order: Order) {
  return ['=== 누리 카페 영수증 ===', `아메리카노 ${order.printed}잔`, '카페라테 1잔', `합계: ${cafeTotal(order.cups, order.refund ? 5000 : 0)} 원`]
}

const operators = [['+', '더하기', '4500 + 5000'], ['-', '빼기', '20000 - 14000'], ['*', '곱하기', '4500 * 2'], ['/', '나누기', '14000 / 2']] as const

function Calculator() {
  const { beat, controls } = useExampleSteps(['계산식 실행'])
  return <>{controls}<Flow label="셀에 계산식을 쓰고 실행하면 14000이 나오는 그림">
    <div className="flow-col wide">
      <Cell n={beat >= 1 ? 1 : undefined} lines={['4500 * 2 + 5000']} out={[beat >= 1 ? '14000' : ' ']}
        on focus={beat === 0 ? 'input' : 'output'} />
    </div>
    <Card title="계산 기호" icon="calculator" className="help-card">
      <table className="op-table"><tbody>{operators.map(([sign, name, example]) => <tr key={sign}>
        <th scope="row"><code>{sign}</code></th><td>{name}</td><td><code>{example}</code></td>
      </tr>)}</tbody></table>
      <Note tone="warn">곱하기는 x가 아니라 <code className="inline-code keep">*</code> · 숫자에 쉼표 없이 <code className="inline-code keep">4500</code></Note>
    </Card>
  </Flow>
    <Note tone="info">아메리카노 4,500원 2잔 + 카페라테 5,000원 1잔</Note>
  </>
}

function PrintReceipt() {
  const { beat, controls } = useExampleSteps(['제목 출력', '아메리카노 출력', '카페라테 출력', '합계 출력'])
  const lines = receiptCode(initial)
  const shown = Math.min(beat, 4)
  const currentLine = beat >= 1 && beat <= 4 ? [beat - 1] : []
  return <>{controls}<Flow label="print 네 줄이 영수증 네 줄로 출력되는 그림">
    <CodeWindow file="ch1_hello.ipynb" lines={lines} mark={currentLine} on={currentLine.length > 0} />
    <Arrow key={beat} on={currentLine.length > 0} tone="result" label="한 줄씩 출력" />
    <div className="flow-col wide">
      <ReceiptPaper lines={receiptText(initial)} shown={shown} on={shown > 0} mark={currentLine} />
      <Note tone="info">쉼표로 이은 값은 한 칸씩 띄어 출력</Note>
    </div>
  </Flow></>
}

function Experiment() {
  const [guess, setGuess] = useState('')
  const [submitted, setSubmitted] = useState<number | null>(null)
  const [order, setOrder] = useState<Order>(initial)
  const [error, setError] = useState('')
  const total = cafeTotal(order.cups, order.refund ? 5000 : 0)
  const ran = submitted !== null
  const changed = [order.printed !== 2 ? 1 : -1, order.cups !== 2 || order.refund ? 3 : -1].filter(line => line >= 0)

  function run(event: FormEvent) {
    event.preventDefault()
    const prediction = readAmount(guess)
    if (prediction === null) { setError('예상 금액을 숫자로 입력해 주세요.'); return }
    setError('')
    setSubmitted(prediction)
  }

  return <>
    <MetricRow metrics={[
      { label: '영수증에 적힌 수량', value: `${order.printed}잔`, icon: 'text' },
      { label: '실제 계산에 쓴 수량', value: `${order.cups}잔`, icon: 'calculator', tone: order.printed !== order.cups ? 'warn' : undefined },
      { label: '합계', value: ran ? won(total) : '실행 전', icon: 'receipt', tone: ran ? 'good' : undefined },
    ]} />
    <Flow label="코드를 바꾸면 영수증의 글과 합계가 각각 어떻게 바뀌는지 보는 실험">
      <CodeWindow file="ch1_hello.ipynb" lines={receiptCode(order)} mark={changed} on={changed.length > 0} />
      <Arrow key={`${order.printed}-${order.cups}-${order.refund}`} on={ran} tone="result" label="실행" />
      <ReceiptPaper lines={ran ? receiptText(order) : ['(실행 전)', '', '', '']} on={ran} mark={ran ? changed : []} />
    </Flow>
    <div className="receipt-lab">
      {!ran
        ? <form onSubmit={run} className="chapter-switches"><label>먼저 합계를 예상해 보세요 <input value={guess} onChange={event => setGuess(event.target.value)} inputMode="numeric" placeholder="예: 14000" /></label><button className="primary">실행</button>{error && <p role="alert">{error}</p>}</form>
        : <>
          <p role="status">처음 예상 {won(submitted)} · 현재 합계 <strong>{won(total)}</strong>{order.printed !== order.cups && ' · 영수증 글과 실제 계산 수량이 달라요'}</p>
          <div className="chapter-switches">
            {variants.map(({ label, values }) => {
              const variant = { ...initial, ...values }
              return <button className="quiet" type="button" key={label}
                aria-pressed={order.printed === variant.printed && order.cups === variant.cups}
                onClick={() => setOrder(current => ({ ...variant, refund: current.refund }))}>{label}</button>
            })}
            <label className="check-label"><input type="checkbox" checked={order.refund} onChange={event => setOrder({ ...order, refund: event.target.checked })} /> 환불 5,000원 빼기</label>
            <button className="quiet" type="button" onClick={() => setOrder(initial)}>기본 주문으로 되돌리기</button>
          </div>
          <label className="receipt-reason">무엇을 바꿨고 합계가 왜 달라졌나요? <input placeholder="내 말로 설명해 보세요" /></label>
        </>}
    </div>
    <Legend items={[{ tone: 'result', label: '출력' }]} />
  </>
}

export function Receipt({ step }: { step: number }) {
  if (step === 0) return <Calculator />
  if (step === 1) return <PrintReceipt />
  return <Experiment />
}
