import { useState, type FormEvent } from 'react'
import { cafeTotal, readAmount, won } from './course'
import { IsoScene, Legend, MetricRow, Split, type SceneSpec } from './iso'

type Order = { printed: 2 | 3; cups: 2 | 3; refund: boolean }
const initial: Order = { printed: 2, cups: 2, refund: false }
const variants = [
  { label: '출력 문구만 3잔', values: { printed: 3 } },
  { label: '계산식만 3잔', values: { cups: 3 } },
  { label: '둘 다 3잔', values: { printed: 3, cups: 3 } },
] as const

export function Receipt({ step }: { step: number }) {
  const [guess, setGuess] = useState('')
  const [submitted, setSubmitted] = useState<number | null>(null)
  const [order, setOrder] = useState<Order>(initial)
  const [error, setError] = useState('')
  const total = cafeTotal(order.cups, order.refund ? 5000 : 0)
  const printed = step !== 2 || submitted !== null

  function run(event: FormEvent) {
    event.preventDefault()
    const prediction = readAmount(guess)
    if (prediction === null) { setError('예상 금액을 숫자로 입력해 주세요.'); return }
    setError('')
    setSubmitted(prediction)
  }

  /* The printed words and the calculation reach the receipt on separate roads, so changing one leaves the other alone. */
  function build(): SceneSpec {
    return {
      blocks: [
        { id: 'label', x: 0, y: 0, label: '출력 문구', sub: `아메리카노 ${order.printed}잔`, tone: 'slate', kind: 'file', icon: 'text', state: step === 1 || step === 2 ? 'active' : 'idle' },
        { id: 'math', x: 0, y: 7, label: '계산식', sub: `4500 × ${order.cups} + 5000` + (order.refund ? ' − 5000' : ''), tone: 'blue', icon: 'calculator', state: step === 0 || step === 2 ? 'active' : 'idle' },
        { id: 'receipt', x: 7, y: 3.5, label: '영수증', sub: printed ? '합계 ' + won(total) : '실행 대기', tone: 'teal', kind: 'file', icon: 'receipt', state: printed ? 'active' : 'ghost' },
      ],
      routes: [{ id: 'label-out', from: 'label', to: 'receipt', via: 'x' }, { id: 'math-out', from: 'math', to: 'receipt', via: 'x' }],
      packets: printed ? [
        { route: 'label-out', tone: 'data', cycle: 4, start: .05, end: .45, still: .5 },
        { route: 'math-out', tone: 'result', cycle: 4, start: .5, end: .9, still: .5 },
      ] : [],
    }
  }

  return <>
    <MetricRow metrics={[
      { label: '영수증에 적힌 수량', value: `${order.printed}잔` },
      { label: '실제 계산에 쓴 수량', value: `${order.cups}잔` },
      { label: '합계', value: printed ? won(total) : '실행 대기' },
    ]} />
    <Split picture={<>
      <IsoScene build={build} step={step} steps={5} rotate label="계산식과 출력 문구가 따로 영수증에 들어가는 그림" />
      <Legend items={[{ tone: 'data', label: '출력 문구' }, { tone: 'result', label: '계산 결과' }]} />
    </>} side={<>
      {step === 0 && <pre className="chapter-code"><code>4500 * 2 + 5000{'\n'}14000</code></pre>}
      {step === 1 && <pre className="chapter-code"><code>{'print("=== 누리 카페 ===")\nprint("아메리카노 2잔")\nprint("카페라테 1잔")\nprint("합계:", 4500 * 2 + 5000, "원")'}</code></pre>}
      {step === 2 && <div className="receipt-lab">
        {submitted === null
          ? <form onSubmit={run} className="chapter-switches"><label>예상 합계 <input value={guess} onChange={e => setGuess(e.target.value)} inputMode="numeric" /></label><button className="primary">실행</button>{error && <p role="alert">{error}</p>}</form>
          : <>
            <p role="status">처음 예상 {won(submitted)} · 현재 합계 <strong>{won(total)}</strong>. {order.printed !== order.cups && '출력 문구와 계산 수량이 달라요.'}</p>
            <div className="chapter-switches">
              {variants.map(({ label, values }) => <button className="quiet" type="button" key={label} onClick={() => setOrder(current => ({ ...initial, ...values, refund: current.refund }))}>{label}</button>)}
              <label><input type="checkbox" checked={order.refund} onChange={e => setOrder({ ...order, refund: e.target.checked })} /> 환불 5,000원 빼기</label>
              <button className="quiet" type="button" onClick={() => setOrder(initial)}>기본 주문으로 되돌리기</button>
            </div>
            <label className="receipt-reason">합계가 달라진 이유 <input placeholder="무엇을 바꿨나요?" /></label>
          </>}
      </div>}
    </>} />
  </>
}
