import { useState } from 'react'
import { ChapterFrame } from './IntroLesson'
import { Card, Cell, FitScene, Note } from './flow'
import { HelpList } from './help'
import { Choice, VarBox } from './parts'
import { cafeTotal, thirdLecture, won } from './course'
import { operatorScenes, practiceFiles, type Example } from './operators03'
import { exampleTraces, MotionToken, TimedCell, TracePicture, useOperatorBeats, type TraceFrame } from './operatorMotion03'

const pythonBool = (value: boolean) => value ? 'True' : 'False'

function ExampleRun({ example, frames }: { example: Example; frames: readonly TraceFrame[] }) {
  const last = frames.length * 3
  const [beat, ref] = useOperatorBeats(last, 700)
  const frame = frames[Math.min(Math.floor(beat / 3), frames.length - 1)]
  return <div className="operator-content" ref={ref}>
    <TracePicture frame={frame} phase={beat === last ? 3 : beat % 3} failed={Boolean(example.error) && beat >= last - 3} />
    <TimedCell shown={beat === last}>
      <Cell n={1} lines={example.lines} out={example.out} error={example.error ? [example.error] : undefined} errorMark={0} />
    </TimedCell>
    {example.note && <Note>{example.note}</Note>}
  </div>
}

function ExampleScene({ examples, label }: { examples: readonly Example[]; label: string }) {
  const [pick, setPick] = useState(0)
  return <>
    {examples.length > 1 && <Choice label="실행 예시 선택" center value={pick} onChange={setPick}
      options={examples.map(({ label }, value) => ({ value, label }))} />}
    <ExampleRun key={pick} example={examples[pick]} frames={exampleTraces[label][pick]} />
  </>
}

const divisionOptions = [
  { value: 'pizza', label: '피자 7조각' },
  { value: 'receipt', label: '영수증 14,000원' },
] as const

function DivisionScene() {
  const [pick, setPick] = useState<'pizza' | 'receipt'>('pizza')
  return <>
    <Choice label="나눌 자료 선택" center value={pick} onChange={setPick} options={divisionOptions} />
    <DivisionRun key={pick} pizza={pick === 'pizza'} />
  </>
}

function DivisionRun({ pizza }: { pizza: boolean }) {
  const [beat, beatRef] = useOperatorBeats(5)
  const perPerson = pizza ? '2조각' : '4,666원'
  const remainder = pizza ? '1조각' : '2원'
  const mark = (pizza ? 0 : 1) + Number(beat >= 4)
  return <div className="operator-content" ref={beatRef}>
      <div className="division-board" role="img" aria-label={`${pizza ? '피자 7조각' : '14,000원'}을 세 명이 ${perPerson}씩 나누고 ${remainder}이 남습니다.`} data-beat={beat}>
        <strong className="division-source">{pizza ? '피자 7조각' : '영수증 14,000원'}</strong>
        <div className="division-trays" aria-hidden="true">
        {['첫째', '둘째', '셋째', '나머지'].map((person, index) => <div key={person} data-on={beat >= index + 1}>
          <small>{person}</small>
          {pizza && <strong data-arrived={beat >= index + 1}>{index === 3 ? remainder : perPerson}</strong>}
        </div>)}
        </div>
        {pizza ? Array.from({ length: 7 }, (_, index) => {
          const group = Math.floor(index / 2)
          const start = [29 + index * 7, 32] as const
          const end = [12.5 + 25 * group + (group === 3 ? 0 : index % 2 === 0 ? -2.7 : 2.7), 73] as const
          const active = beat === group + 1
          return <MotionToken key={index} className="pizza-token" from={active ? start : undefined}
            to={beat > group ? end : start} delay={index % 2 * 85} />
        }) : [perPerson, perPerson, perPerson, remainder].map((value, index) => beat > index
          ? <MotionToken key={index} from={beat === index + 1 ? [50, 32] : undefined}
              to={[12.5 + 25 * index, 76]} className="division-money">{value}</MotionToken>
          : null)}
      </div>
      <TimedCell shown={beat === 5}><Cell n={1} mark={[mark]}
        lines={pizza ? ['print(7 // 3)', 'print(7 % 3)'] : ['print(14000 / 3)', 'print(14000 // 3)', 'print(14000 % 3)']}
        out={pizza ? ['2', '1'] : ['4666.666666666667', '4666', '2']} /></TimedCell>
    </div>
}

function AccumulateScene() {
  const [pick, setPick] = useState(0)
  return <>
    <Choice label="합계 내역 선택" center value={pick} onChange={setPick}
      options={[{ value: 0, label: '기본 영수증' }, { value: 1, label: '카페라테 환불' }]} />
    <AccumulateRun key={pick} refund={pick === 1 ? 5000 : 0} />
  </>
}

function MoneyBoard({ total, movement, refund, cups = 2 }: { total: number; movement: number; refund: number; cups?: number }) {
  return <div className="operator-total">
    <div className="operator-money-source"><span>아메리카노</span><span>카페라테</span><span>환불</span></div>
    <VarBox name="total" value={total} kind="int" on />
    {movement === 1 && <MotionToken key="coffee" from={[20, 24]} to={[72, 48]}>+{won(cups * 4500)}</MotionToken>}
    {movement === 2 && <MotionToken key="latte" from={[20, 49]} to={[72, 48]}>+5,000</MotionToken>}
    {movement === 3 && refund > 0 && <MotionToken key="refund" from={[72, 48]} to={[22, 77]} className="operator-stop-token">−{won(refund)}</MotionToken>}
  </div>
}

function AccumulateRun({ refund }: { refund: number }) {
  const [beat, beatRef] = useOperatorBeats(4)
  const totals = [0, 0, 9000, 14000, 14000 - refund]
  return <div className="operator-content" ref={beatRef}>
    <MoneyBoard total={totals[beat]} movement={beat} refund={refund} />
    <TimedCell shown={beat === 4}>
      <Cell n={1} mark={[beat]} lines={['total = 0', 'total += 4500 * 2', 'total += 5000', `total -= ${refund}`, 'print(total)']}
        out={[String(totals[4])]} />
    </TimedCell>
  </div>
}

const boundaries = [
  { value: '>=', label: '>= 이상', inclusive: true, right: true },
  { value: '>', label: '> 초과', inclusive: false, right: true },
  { value: '<=', label: '<= 이하', inclusive: true, right: false },
  { value: '<', label: '< 미만', inclusive: false, right: false },
] as const

function BoundaryScene() {
  const [pick, setPick] = useState<typeof boundaries[number]['value']>('>=')
  return <>
    <Choice label="비교 규칙 선택" center value={pick} onChange={setPick}
      options={boundaries.map(({ value, label }) => ({ value, label: <code>{label}</code> }))} />
    <BoundaryRun key={pick} choice={boundaries.find(option => option.value === pick)!} />
  </>
}

function BoundaryRun({ choice }: { choice: typeof boundaries[number] }) {
  const [beat, ref] = useOperatorBeats(3)
  const reason = choice.inclusive ? '기준값을 포함합니다.' : '기준값을 제외합니다.'
  return <div className="operator-content boundary-scene" ref={ref}>
      <figure className="operator-boundary" aria-label={`수직선 기준 15,000원. ${choice.label}. ${reason}`}>
        <figcaption>합계 15,000원</figcaption>
        <div className="operator-axis" data-direction={choice.right ? 'right' : 'left'} data-inclusive={choice.inclusive}
          data-checked={beat >= 2} aria-hidden="true">
          {beat >= 2 && <span className="operator-ray" />}
          <i className="operator-boundary-point" />
          <ol>{['14,999', '15,000', '15,001'].map(number => <li key={number}>{number}</li>)}</ol>
        </div>
        {beat === 1 && <MotionToken from={[50, 17]} to={[50, 61]} className="boundary-test-token">15,000</MotionToken>}
        {beat >= 2 && <MotionToken to={[50, 23]} className={choice.inclusive ? 'operator-result-token' : 'operator-stop-token'}>
          {choice.inclusive ? '포함' : '제외'}
        </MotionToken>}
      </figure>
      <div aria-live="polite">
        <TimedCell shown={beat === 3}>
          <Cell n={1} mark={[beat === 0 ? 0 : 1]} lines={['total = 15000', `print(total ${choice.value} 15000)`]}
            out={[pythonBool(choice.inclusive)]} />
          <Note>{reason}</Note>
        </TimedCell>
      </div>
    </div>
}

function LogicScene() {
  const [pick, setPick] = useState<'and' | 'or'>('and')
  return <>
    <Choice label="논리 연산자 선택" center value={pick} onChange={setPick}
      options={[{ value: 'and', label: 'and · 모두' }, { value: 'or', label: 'or · 하나 이상' }]} />
    <LogicRun key={pick} pick={pick} />
  </>
}

function LogicRun({ pick }: { pick: 'and' | 'or' }) {
  const [beat, beatRef] = useOperatorBeats(4)
  const result = pythonBool(pick === 'or')
  return <div className="operator-content" ref={beatRef}>
      <div className="operator-logic" role="img" aria-label={`식비는 True, 금액 조건은 False입니다. ${pick} 결과는 ${result}입니다.`}>
        <div className="logic-questions" aria-hidden="true"><span>식비인가요?</span><span>15,000원 이상인가요?</span></div>
        <strong className="logic-gate" data-on={beat >= 2}>{pick} · {pick === 'and' ? '모두' : '하나 이상'}</strong>
        {beat <= 2 && <MotionToken from={beat === 1 ? [25, 35] : undefined} to={beat === 0 ? [25, 35] : [43, 70]} className="operator-result-token">True</MotionToken>}
        {beat <= 2 && <MotionToken from={beat === 2 ? [75, 35] : undefined} to={beat < 2 ? [75, 35] : [57, 70]} className="operator-stop-token">False</MotionToken>}
        {beat >= 3 && <MotionToken from={beat === 3 ? [50, 70] : undefined} to={[83, 70]}
          className={pick === 'or' ? 'operator-result-token' : 'operator-stop-token'}>{result}</MotionToken>}
      </div>
      <TimedCell shown={beat === 4}>
        <Cell n={1} mark={[beat < 2 ? 0 : beat === 2 ? 1 : 2]} lines={['is_food = True', 'is_high_amount = False', `print(is_food ${pick} is_high_amount)`]}
          out={[result]} />
      </TimedCell>
    </div>
}

const membershipExamples: readonly Example[] = [
  { label: 'in', lines: ['print("카페" in shop_name)'], out: ['True'] },
  { label: '==', lines: ['print(shop_name == "카페")'], out: ['False'] },
  { label: 'not in', lines: ['print("식당" not in shop_name)'], out: ['True'] },
]

function MembershipScene() {
  const [pick, setPick] = useState(0)
  return <>
    <Choice label="문자열 검사 선택" center value={pick} onChange={setPick}
      options={membershipExamples.map(({ label }, value) => ({ value, label: <code>{label}</code> }))} />
    <MembershipRun key={pick} pick={pick} />
  </>
}

function MembershipRun({ pick }: { pick: number }) {
  const example = membershipExamples[pick]
  const entire = pick === 1
  const last = entire ? 2 : 4
  const [beat, ref] = useOperatorBeats(last, 690)
  const position = Math.min(beat, 3)
  const found = pick === 0 && beat === last
  return <div className="operator-content" ref={ref}>
      <div className="membership-board" role="img" aria-label={`누리 카페에서 ${pick === 2 ? '식당' : '카페'}: ${entire ? '전체 값 비교' : '두 글자씩 확인'}`}>
        <strong>{entire ? '이름 전체 · 카페' : pick === 0 ? '찾을 글자 · 카페' : '찾을 글자 · 식당'}</strong>
        <div className="operator-letters" aria-hidden="true">
          {Array.from('누리 카페', (letter, index) => <span key={index} data-found={found && index >= 3}>{letter === ' ' ? '␣' : letter}</span>)}
          {entire
            ? <MotionToken className="word-window word-window-all" from={beat === 1 ? [50, 0] : undefined} to={[50, 50]} />
            : <MotionToken className={`word-window${pick === 2 && beat === last ? ' word-window-miss' : ''}`} key={position}
                from={position > 0 && beat < last ? [19.4 + (position - 1) * 20.4, 50] : undefined} to={[19.4 + position * 20.4, 50]} />}
        </div>
      </div>
      <TimedCell shown={beat === last}><Cell n={1} lines={['shop_name = "누리 카페"', ...example.lines]} out={example.out} /></TimedCell>
    </div>
}

const receiptOptions = [
  { value: 0, label: '기본 2잔', cups: 2, refund: 0 },
  { value: 1, label: '3잔', cups: 3, refund: 0 },
  { value: 2, label: '3잔·환불', cups: 3, refund: 5000 },
] as const

function ReceiptScene({ predict }: { predict: boolean }) {
  const [pick, setPick] = useState<number>(0)
  const [phase, setPhase] = useState(0)
  return <>
    {predict
      ? <Choice label="영수증 결과 확인" center value={phase} onChange={setPhase}
          options={[{ value: 0, label: '먼저 예상' }, { value: 1, label: '실행 결과' }]} />
      : <Choice label="수량과 환불 선택" center value={pick} onChange={setPick} options={receiptOptions} />}
    <ReceiptRun key={`${pick}-${phase}`} pick={pick} run={!predict || phase === 1} />
  </>
}

function ReceiptRun({ pick, run }: { pick: number; run: boolean }) {
  const [beat, ref] = useOperatorBeats(6, 760)
  const { cups, refund } = receiptOptions[pick]
  const total = cafeTotal(cups, refund)
  const shown = run && beat >= 4
  const divided = run && beat >= 5
  const current = run ? beat : 0
  const partial = current > 3 ? total : current > 2 ? cafeTotal(cups) : current > 1 ? cups * 4500 : 0
  const result = [
    ['합계', shown ? won(total) : '?'],
    ['한 사람당', divided ? won(Math.floor(total / 3)) : '?'],
    ['나머지', divided ? won(total % 3) : '?'],
    ['식비·금액 조건', run && beat >= 6 ? pythonBool(total >= 15000) : '?'],
  ]
  return <div className="operator-content receipt-operator" ref={ref}>
      <MoneyBoard total={partial} movement={current} refund={refund} cups={cups} />
      <Card title="누리 카페 영수증" tone="teal">
        <p>아메리카노 {cups}잔 · 카페라테 1잔 · {refund ? `환불 ${won(refund)}` : '환불 없음'}</p>
        <dl>{result.map(([name, answer]) => <div key={name}><dt>{name}</dt><dd>{answer}</dd></div>)}</dl>
      </Card>
      <TimedCell shown={run && beat === 6}><Cell n={1} mark={[Math.min(current, 4)]} lines={[
        'total = 0',
        `total += 4500 * ${cups}`,
        'total += 5000',
        `total -= ${refund}`,
        'print(total, total // 3, total % 3)',
      ]} out={[`${total} ${Math.floor(total / 3)} ${total % 3}`]} /></TimedCell>
    </div>
}

export function Lecture03({ index, go }: { index: number; go: (index: number) => void }) {
  const scenes = operatorScenes[index]
  const opening = index === 0 ? <section className="panel intro-goals">
    <h2>강의 전체 목표</h2>
    <ul>
      <li>영수증의 합계를 계산하고 여러 사람이 나눠 냅니다.</li>
      <li>비교 결과를 묶고, 가게 이름에 특정 글자가 들어 있는지 확인합니다.</li>
    </ul>
  </section> : undefined
  return <ChapterFrame lecture={3} lectureName="연산자" number={index + 1} title={thirdLecture[index].title}
    scenes={scenes} stageTitles={scenes.map(scene => scene.title)} opening={opening}
    nextChapter={index + 1 < thirdLecture.length ? () => go(index + 1) : undefined}
    help={step => {
      const exercise = scenes[step].exercise
      if (step !== 0 && !exercise) return undefined
      return <>
        {step === 0 && <section className="notebook-link" aria-label="실습 노트북 안내">
          <h3>실습 노트북</h3><p className="notebook-file">{practiceFiles[index]}</p>
          <p className="notebook-note"><code>절별_실습/</code>에서 이번 파일을 열고 준비 셀부터 한 칸씩 실행합니다.</p>
        </section>}
        {exercise && <HelpList title="직접 확인하기" items={[{ q: exercise.question, steps: exercise.steps }]} />}
      </>
    }}
    renderScene={step => {
      const scene = scenes[step]
      let picture
      switch (scene.picture) {
        case 'pizza': picture = <DivisionScene />; break
        case 'total': picture = <AccumulateScene />; break
        case 'boundary': picture = <BoundaryScene />; break
        case 'logic': picture = <LogicScene />; break
        case 'membership': picture = <MembershipScene />; break
        case 'receipt': picture = <ReceiptScene predict={step === 0} />; break
        default: picture = scene.examples && <ExampleScene examples={scene.examples} label={scene.label} />
      }
      return <FitScene key={step} min={0.68} probe>{picture}</FitScene>
    }} />
}
