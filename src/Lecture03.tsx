import { useState } from 'react'
import { ChapterFrame } from './IntroLesson'
import { Card, Cell, FitScene, Note, useBeat } from './flow'
import { HelpList } from './help'
import { Choice, VarBox } from './parts'
import { cafeTotal, thirdLecture, won } from './course'
import { operatorScenes, practiceFiles, type Example } from './operators03'

const pythonBool = (value: boolean) => value ? 'True' : 'False'

function ExampleScene({ examples }: { examples: readonly Example[] }) {
  const [pick, setPick] = useState(0)
  const example = examples[pick]
  return <>
    {examples.length > 1 && <Choice label="실행 예시 선택" center value={pick} onChange={setPick}
      options={examples.map(({ label }, value) => ({ value, label }))} />}
    <div className="operator-content">
      <Cell n={1} lines={example.lines} out={example.out} error={example.error ? [example.error] : undefined} errorMark={0} />
      {example.note && <Note>{example.note}</Note>}
    </div>
  </>
}

const divisionOptions = [
  { value: 'pizza', label: '피자 7조각' },
  { value: 'receipt', label: '영수증 14,000원' },
] as const

function DivisionScene() {
  const [pick, setPick] = useState<'pizza' | 'receipt'>('pizza')
  const [beat, beatRef] = useBeat(4)
  const pizza = pick === 'pizza'
  const perPerson = pizza ? '2조각' : '4,666원'
  const remainder = pizza ? '1조각' : '2원'
  const mark = (pizza ? 0 : 1) + Number(beat === 3)
  return <>
    <Choice label="나눌 자료 선택" center value={pick} onChange={setPick} options={divisionOptions} />
    <div className="operator-content" ref={beatRef}>
      <div className="division-trays" aria-label={`세 명이 ${perPerson}씩, 남은 양 ${remainder}`}>
        {['첫째', '둘째', '셋째', '나머지'].map((person, index) => <div key={person} data-on={beat >= index}>
          <small>{person}</small>
          {pizza && <span className="pizza-pieces" aria-hidden="true"><i />{index < 3 && <i />}</span>}
          <strong>{index === 3 ? remainder : perPerson}</strong>
        </div>)}
      </div>
      <Cell n={1} mark={[mark]}
        lines={pizza ? ['print(7 // 3)', 'print(7 % 3)'] : ['print(14000 / 3)', 'print(14000 // 3)', 'print(14000 % 3)']}
        out={pizza ? ['2', '1'] : ['4666.666666666667', '4666', '2']} />
    </div>
  </>
}

function AccumulateScene() {
  const [beat, beatRef] = useBeat(5)
  const totals = [0, 9000, 14000, 14000, 14000]
  return <div className="operator-content" ref={beatRef}>
    <div className="operator-total">
      <VarBox name="total" value={totals[beat]} kind="int" on />
      <p>{['0원부터 시작', '아메리카노 두 잔 더하기', '카페라테 한 잔 더하기', '환불 0원 빼기', '같은 변수 값 출력'][beat]}</p>
    </div>
    <Cell n={1} mark={[beat]} lines={['total = 0', 'total += 4500 * 2', 'total += 5000', 'total -= 0', 'print(total)']}
      out={[beat === 4 ? '14000' : ' ']} />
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
  const choice = boundaries.find(option => option.value === pick)!
  const reason = choice.inclusive ? '기준값을 포함합니다.' : '기준값을 제외합니다.'
  return <>
    <Choice label="비교 규칙 선택" center value={pick} onChange={setPick}
      options={boundaries.map(({ value, label }) => ({ value, label: <code>{label}</code> }))} />
    <div className="operator-content boundary-scene">
      <figure className="operator-boundary" aria-label={`수직선 기준 15,000원. ${choice.label}. ${reason}`}>
        <figcaption>기준</figcaption>
        <div className="operator-axis" data-direction={choice.right ? 'right' : 'left'} data-inclusive={choice.inclusive} aria-hidden="true">
          <span className="operator-ray" />
          <i className="operator-boundary-point" />
          <ol>{['14,999', '15,000', '15,001'].map(number => <li key={number}>{number}</li>)}</ol>
        </div>
      </figure>
      <div aria-live="polite">
        <Cell n={1} lines={['total = 15000', `print(total ${pick} 15000)`]} out={[pythonBool(choice.inclusive)]} />
        <Note>{reason}</Note>
      </div>
    </div>
  </>
}

function LogicScene() {
  const [pick, setPick] = useState<'and' | 'or'>('and')
  const [beat, beatRef] = useBeat(3)
  return <>
    <Choice label="논리 연산자 선택" center value={pick} onChange={setPick}
      options={[{ value: 'and', label: 'and · 모두' }, { value: 'or', label: 'or · 하나 이상' }]} />
    <div className="operator-content" ref={beatRef}>
      <div className="operator-logic">
        <Card title="식비인가요?" tone="teal" on={beat === 0}><code>True</code></Card>
        <Card title="15,000원 이상인가요?" tone="amber" on={beat === 1}><code>False</code></Card>
      </div>
      <Cell n={1} mark={[beat]} lines={['is_food = True', 'is_high_amount = False', `print(is_food ${pick} is_high_amount)`]}
        out={[pythonBool(pick === 'or')]} />
    </div>
  </>
}

const membershipExamples: readonly Example[] = [
  { label: 'in', lines: ['print("카페" in shop_name)'], out: ['True'] },
  { label: '==', lines: ['print(shop_name == "카페")'], out: ['False'] },
  { label: 'not in', lines: ['print("식당" not in shop_name)'], out: ['True'] },
]

function MembershipScene() {
  const [pick, setPick] = useState(0)
  const example = membershipExamples[pick]
  return <>
    <Choice label="문자열 검사 선택" center value={pick} onChange={setPick}
      options={membershipExamples.map(({ label }, value) => ({ value, label: <code>{label}</code> }))} />
    <div className="operator-content">
      <div className="operator-letters" aria-label={pick === 0 ? '누리 카페에서 카페 두 글자를 찾았습니다' : '가게 이름 누리 카페'}>
        {Array.from('누리 카페', (letter, index) => <span key={index} data-found={pick === 0 && index >= 3}>{letter === ' ' ? '␣' : letter}</span>)}
      </div>
      <Cell n={1} lines={['shop_name = "누리 카페"', ...example.lines]} out={example.out} />
    </div>
  </>
}

const receiptOptions = [
  { value: 0, label: '기본 2잔', cups: 2, refund: 0 },
  { value: 1, label: '3잔', cups: 3, refund: 0 },
  { value: 2, label: '3잔·환불', cups: 3, refund: 5000 },
] as const

function ReceiptScene({ predict }: { predict: boolean }) {
  const [pick, setPick] = useState<number>(0)
  const [phase, setPhase] = useState(0)
  const { cups, refund } = receiptOptions[pick]
  const total = cafeTotal(cups, refund)
  const shown = !predict || phase === 1
  const result = [
    ['합계', won(total)],
    ['한 사람당', won(Math.floor(total / 3))],
    ['나머지', won(total % 3)],
    ['식비·금액 조건', pythonBool(total >= 15000)],
  ]
  return <>
    {predict
      ? <Choice label="영수증 결과 확인" center value={phase} onChange={setPhase}
          options={[{ value: 0, label: '먼저 예상' }, { value: 1, label: '실행 결과' }]} />
      : <Choice label="수량과 환불 선택" center value={pick} onChange={setPick} options={receiptOptions} />}
    <div className="operator-content receipt-operator">
      <Card title="누리 카페 영수증" tone="teal">
        <p>아메리카노 {cups}잔 · 카페라테 1잔 · {refund ? `환불 ${won(refund)}` : '환불 없음'}</p>
        <dl>{result.map(([name, answer]) => <div key={name}><dt>{name}</dt><dd>{shown ? answer : '?'}</dd></div>)}</dl>
      </Card>
      <Cell n={1} lines={[
        'total = 0',
        `total += 4500 * ${cups}`,
        'total += 5000',
        `total -= ${refund}`,
        'print(total, total // 3, total % 3)',
      ]} out={[shown ? `${total} ${Math.floor(total / 3)} ${total % 3}` : ' ']} />
    </div>
  </>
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
        default: picture = scene.examples && <ExampleScene examples={scene.examples} />
      }
      return <FitScene key={step} min={0.68} probe>{picture}</FitScene>
    }} />
}
