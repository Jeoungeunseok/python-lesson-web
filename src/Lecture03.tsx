import { useState, type ReactNode } from 'react'
import { ChapterFrame } from './IntroLesson'
import { Card, Cell, FitScene, Note } from './flow'
import { forScene, HelpList } from './help'
import { Choice, useExampleSteps } from './parts'
import { Rich } from './rich'
import { NotebookLink, type NotebookKey } from './notebooks'
import { cafeTotal, thirdLecture, won } from './course'
import { chapterThreeIntro } from './concept03'
import { OperatorPromptScene } from './askAi'
import { Bag, BoxScale, FlipSwitch, Gatekeepers, HeightBar, PiggyBank } from './illustrations03'
import { analogyParts, deeper, operatorScenes, stuck, type Example, type ScenePicture, type Step } from './operators03'
import { MotionToken, shownLines } from './operatorMotion03'
import { FoldArea } from './fold03'

const py = (value: boolean) => value ? 'True' : 'False'

/** Where the learner is in an example: the step just run, how many output lines are visible, and
    whether the whole cell has finished. */
function progress(example: Example, beat: number) {
  const done = beat === example.steps.length
  const ran = example.steps.slice(0, beat)
  const step: Step | undefined = ran[ran.length - 1]
  const shown = done ? (example.out?.length ?? 0) : ran.reduce((count, item) => item.shown ?? count, 0)
  return { done, step, shown, failed: done && Boolean(example.error) }
}

function ExampleCell({ example, beat }: { example: Example; beat: number }) {
  const { done, step, shown, failed } = progress(example, beat)
  return <Cell n={done ? 1 : beat > 0 ? '*' : undefined} lines={example.lines} mark={step?.mark ?? []}
    out={shownLines(example.out, shown)} error={example.error ? [failed ? example.error : ' '] : undefined} errorMark={0} on={beat > 0} />
}

/** The stage shows the expression folding step by step; the notebook cell is one tab away. */
function Fold({ example, beat }: { example: Example; beat: number }) {
  return <FoldArea steps={example.steps} beat={beat} lines={example.lines.length} cell={<ExampleCell example={example} beat={beat} />} />
}

function FoldRun({ example, beat }: { example: Example; beat: number }) {
  return <>
    <Fold example={example} beat={beat} />
    {example.note && <div className="operator-note" data-visible={beat === example.steps.length}><Note>{example.note}</Note></div>}
  </>
}

/** A comparison picture with numbered parts and the list that pairs each number with code. */
function Analogy({ title, parts, on, children }: {
  title: string; parts: readonly { thing: string; means: string; code: string }[]; on: number; children: ReactNode
}) {
  return <figure className="analogy operator-analogy">
    <figcaption className="analogy-title">비유 · {title}</figcaption>
    {children}
    <ol className="analogy-map">{parts.map(({ thing, means, code }, index) => <li key={thing} data-on={on === index}>
      <span className="analogy-no">{index + 1}</span><b>{thing}</b><span>→ {means}</span><code>{code}</code>
    </li>)}</ol>
  </figure>
}

type RunProps = { example: Example; beat: number; pick: number }

const piggyTotals = [0, 0, 9000, 14000, 14000, 14000]

function PiggyRun({ example, beat }: RunProps) {
  const part = progress(example, beat).step?.part ?? -1
  return <div className="operator-pair">
    <Fold example={example} beat={beat} />
    <Analogy title="저금통" parts={analogyParts.piggy} on={part}>
      <PiggyBank key={beat} on={part} value={piggyTotals[beat]} drop={beat === 2 || beat === 3 ? 'in' : undefined} />
    </Analogy>
  </div>
}

function RefundRun({ example, beat, pick }: RunProps) {
  const refund = pick === 0 ? 5000 : 0
  const totals = [0, 13500, 18500, 18500 - refund, 18500 - refund]
  const part = [-1, 1, 1, 2, 3][beat]
  return <div className="operator-pair">
    <Fold example={example} beat={beat} />
    <Analogy title="저금통" parts={analogyParts.piggy} on={part}>
      <PiggyBank key={beat} on={part} value={totals[beat]} drop={beat === 1 || beat === 2 ? 'in' : beat === 3 && refund ? 'out' : undefined} />
    </Analogy>
  </div>
}

function TrapRun({ example, beat, pick }: RunProps) {
  const trap = pick === 0
  const value = beat === 0 ? 0 : beat === 1 ? 9000 : trap ? 5000 : 14000
  const part = [-1, 0, 1, 3][beat]
  return <div className="operator-pair">
    <div className="operator-stack">
      <Fold example={example} beat={beat} />
      <div className="operator-note" data-visible={beat === example.steps.length}><Note tone={trap ? 'warn' : 'good'}>{example.note}</Note></div>
    </div>
    <Analogy title="저금통" parts={analogyParts.piggy} on={part}>
      <PiggyBank key={beat} on={part} value={value} old={trap && beat >= 2 ? 9000 : undefined} drop={!trap && beat === 2 ? 'in' : undefined} />
    </Analogy>
  </div>
}

function HeightRun({ example, beat }: RunProps) {
  const part = progress(example, beat).step?.part ?? -1
  return <div className="operator-pair">
    <Fold example={example} beat={beat} />
    <Analogy title="키 재기 막대" parts={analogyParts.height} on={part}>
      <HeightBar on={part} value={beat >= 1 ? 14000 : 0} answer={beat >= 2 ? false : undefined} />
    </Analogy>
  </div>
}

function ScaleRun({ example, beat, pick }: RunProps) {
  const part = progress(example, beat).step?.part ?? -1
  const equal = pick === 0
  const right = beat >= 3 ? '14000' : '15000'
  const answer = pick === 2 || beat < 2 ? undefined : equal ? beat === 2 : beat === 3
  return <div className="operator-pair">
    <Fold example={example} beat={beat} />
    <Analogy title="상자와 저울" parts={analogyParts.scale} on={part}>
      <BoxScale on={part} left={beat >= 1 && pick < 2 ? '15000' : '?'} right={right} answer={answer} />
    </Analogy>
  </div>
}

function GatesRun({ example, beat, pick }: RunProps) {
  const part = progress(example, beat).step?.part ?? -1
  const kind = pick === 0 ? 'and' : 'or'
  return <div className="operator-pair">
    <Fold example={example} beat={beat} />
    <Analogy title={kind === 'and' ? '문지기 두 명' : '문지기가 지키는 길 두 개'} parts={analogyParts.gates} on={part}>
      <Gatekeepers kind={kind} on={part} first={beat >= 1 ? true : undefined} second={beat >= 2 ? false : undefined}
        result={beat >= 3 ? kind === 'or' : undefined} />
    </Analogy>
  </div>
}

function SwitchRun({ example, beat, pick }: RunProps) {
  const part = [-1, 0, 2][beat]
  return <div className="operator-pair">
    <Fold example={example} beat={beat} />
    <Analogy title="스위치" parts={analogyParts.switch} on={beat === 2 ? 1 : part}>
      <FlipSwitch on={beat === 2 ? 1 : part} value={pick === 1} flipped={beat >= 2} />
    </Analogy>
  </div>
}

function BagRun({ example, beat }: RunProps) {
  const part = [-1, 0, 1, 2][beat]
  return <div className="operator-pair">
    <Fold example={example} beat={beat} />
    <Analogy title="가방" parts={analogyParts.bag} on={beat === 3 ? 3 : part}>
      <Bag on={part} find="카페" inside="누리 카페" answer={beat >= 3 ? true : undefined} />
    </Analogy>
  </div>
}

const runners: Partial<Record<ScenePicture, (props: RunProps) => ReactNode>> = {
  piggy: PiggyRun, refund: RefundRun, trap: TrapRun, height: HeightRun, scale: ScaleRun, gates: GatesRun, switch: SwitchRun, bag: BagRun,
}

function StepRun({ example, pick, picture }: { example: Example; pick: number; picture?: ScenePicture }) {
  const { beat, controls } = useExampleSteps(example.steps.map(step => step.act))
  const Runner = picture && runners[picture]
  return <div className={Runner ? 'operator-wide' : 'operator-content'}>
    {controls}
    {Runner ? <Runner example={example} beat={beat} pick={pick} /> : <FoldRun example={example} beat={beat} />}
  </div>
}

function ExampleScene({ examples, picture }: { examples: readonly Example[]; picture?: ScenePicture }) {
  const [pick, setPick] = useState(0)
  return <>
    {examples.length > 1 && <Choice label="예시 선택" center value={pick} onChange={setPick}
      options={examples.map(({ label }, value) => ({ value, label: /^[^가-힣]+$/.test(label) || label.includes(' · ') ? <code>{label}</code> : label }))} />}
    <StepRun key={pick} example={examples[pick]} pick={pick} picture={picture} />
  </>
}

/* 3-1 · pizza and receipt split among three people. */
function DivisionScene() {
  const [pick, setPick] = useState<'pizza' | 'receipt'>('pizza')
  return <>
    <Choice label="나눌 자료 선택" center value={pick} onChange={setPick}
      options={[{ value: 'pizza', label: '피자 7조각' }, { value: 'receipt', label: '영수증 14,000원' }]} />
    <DivisionRun key={pick} pizza={pick === 'pizza'} />
  </>
}

function DivisionRun({ pizza }: { pizza: boolean }) {
  const { beat, controls } = useExampleSteps(pizza ? ['몫 구하기 //', '나머지 구하기 %'] : ['/ 나누기', '// 몫 구하기', '% 나머지 구하기'])
  const quotient = pizza ? beat >= 1 : beat >= 2
  const remainder = pizza ? beat >= 2 : beat >= 3
  const perPerson = pizza ? '2조각' : '4,666원'
  const left = pizza ? '1조각' : '2원'
  const lines = pizza ? ['print(7 // 3)', 'print(7 % 3)'] : ['print(14000 / 3)', 'print(14000 // 3)', 'print(14000 % 3)']
  const out = pizza ? ['2', '1'] : ['4666.666666666667', '4666', '2']
  const notes = pizza ? ['한 사람에 2조각씩', '1조각이 남음'] : ['/는 소수점까지 · float', '한 사람당 4,666원', '2원이 남음']
  return <div className="operator-content">
    {controls}
    <div className="division-board" role="img" data-beat={beat}
      aria-label={`${pizza ? '피자 7조각' : '14,000원'}을 세 명에게 나눕니다. ${quotient ? perPerson + '씩' : ''} ${remainder ? left + ' 남음' : ''}`}>
      <strong className="division-source">{pizza ? '피자 7조각' : '영수증 14,000원'}{!pizza && beat === 1 && <span className="division-float"> → 4666.666…원씩?</span>}</strong>
      <div className="division-trays" aria-hidden="true">
        {['첫째', '둘째', '셋째', '나머지'].map((person, index) => {
          const filled = index < 3 ? quotient : remainder
          return <div key={person} data-on={filled}><small>{person}</small><strong data-arrived={filled && pizza}>{index === 3 ? left : perPerson}</strong></div>
        })}
      </div>
      {pizza ? Array.from({ length: 7 }, (_, index) => {
        const group = Math.min(Math.floor(index / 2), 3)
        const start = [29 + index * 7, 22] as const
        const end = [12.5 + 25 * group + (group === 3 ? 0 : index % 2 === 0 ? -3 : 3), 69] as const
        const moved = group < 3 ? quotient : remainder
        const moving = group < 3 ? beat === 1 : beat === 2
        return <MotionToken key={`${index}-${moved}`} className="pizza-token" from={moving ? start : undefined}
          to={moved ? end : start} delay={moving ? group % 3 * 140 : 0} />
      }) : [perPerson, perPerson, perPerson, left].map((value, index) => {
        const moved = index < 3 ? quotient : remainder
        const moving = index < 3 ? beat === 2 : beat === 3
        return moved ? <MotionToken key={index} from={moving ? [50, 22] : undefined} to={[12.5 + 25 * index, 72]}
          delay={moving ? index % 3 * 140 : 0} className="division-money">{value}</MotionToken> : null
      })}
    </div>
    <FoldArea beat={beat} lines={lines.length} steps={lines.map((line, index) => ({
      act: '', from: `⟦${line.slice(6, -1)}⟧`, to: `⟦${out[index]}⟧`, note: notes[index],
    }))} cell={<Cell n={beat === lines.length ? 1 : beat > 0 ? '*' : undefined} mark={[beat - 1]} lines={lines} out={shownLines(out, beat)} on={beat > 0} />} />
  </div>
}

/* 3-3 · one comparison sign, three totals around the line. */
const boundaries = [
  { value: '>=', label: '>= 이상', inclusive: true, right: true },
  { value: '>', label: '> 초과', inclusive: false, right: true },
  { value: '<=', label: '<= 이하', inclusive: true, right: false },
  { value: '<', label: '< 미만', inclusive: false, right: false },
] as const
const testTotals = [14999, 15000, 15001] as const

function BoundaryScene() {
  const [pick, setPick] = useState(0)
  return <>
    <Choice label="비교 기호 선택" center value={pick} onChange={setPick}
      options={boundaries.map(({ label }, value) => ({ value, label: <code>{label}</code> }))} />
    <BoundaryRun key={pick} choice={boundaries[pick]} />
  </>
}

function BoundaryRun({ choice }: { choice: typeof boundaries[number] }) {
  const { beat, controls } = useExampleSteps(testTotals.map(total => `${won(total)} 재기`))
  const passes = (total: number) => choice.value === '>=' ? total >= 15000 : choice.value === '>' ? total > 15000 : choice.value === '<=' ? total <= 15000 : total < 15000
  const current = testTotals[beat - 1]
  const reason = choice.inclusive ? '기준값 15,000원을 포함합니다.' : '기준값 15,000원은 제외합니다.'
  return <div className="operator-content boundary-scene">
    {controls}
    <figure className="operator-boundary" aria-label={`수직선 기준 15,000원. ${choice.label}. ${reason}`}>
      <figcaption>기준 15,000원 · <code>{choice.label}</code></figcaption>
      <div className="operator-axis" data-direction={choice.right ? 'right' : 'left'} data-inclusive={choice.inclusive} data-checked aria-hidden="true">
        <span className="operator-ray" />
        <i className="operator-boundary-point" />
        <ol>{testTotals.map((total, index) => <li key={total} data-on={index === beat - 1}>{total.toLocaleString('ko-KR')}</li>)}</ol>
      </div>
      {current && <MotionToken key={beat} from={[17 + 33 * (beat - 1), 6]} to={[17 + 33 * (beat - 1), 46]}
        className={passes(current) ? 'operator-result-token' : 'operator-stop-token'}>{py(passes(current))}</MotionToken>}
    </figure>
    <FoldArea beat={beat} lines={3} steps={testTotals.map(total => ({
      act: '', from: `⟦${total} ${choice.value} 15000⟧`, to: `⟦${py(passes(total))}⟧`,
      note: total === 15000 ? (choice.inclusive ? '기준과 같은 값 · 포함' : '기준과 같은 값 · 제외') : total < 15000 ? '기준 바로 아래' : '기준 바로 위',
    }))} cell={<Cell n={beat === 3 ? 1 : beat > 0 ? '*' : undefined} mark={[beat - 1]}
      lines={testTotals.map(total => `print(${total} ${choice.value} 15000)`)} out={shownLines(testTotals.map(total => py(passes(total))), beat)} on={beat > 0} />} />
    <div className="operator-note" data-visible={beat === 3}><Note tone="info">{reason}</Note></div>
  </div>
}

/* 3-5 · a window slides along the letters for in, or covers the whole name for ==. */
const membershipExamples = [
  { label: 'in', code: 'print("카페" in shop_name)', out: 'True', find: '카페' },
  { label: '==', code: 'print(shop_name == "카페")', out: 'False', find: '카페' },
  { label: 'not in', code: 'print("식당" not in shop_name)', out: 'True', find: '식당' },
] as const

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
  const { beat, controls } = useExampleSteps([entire ? '전체 값 비교' : '앞에서부터 찾기'])
  const found = pick === 0 && beat >= 1
  const window = entire
    ? <MotionToken key="all" className="word-window word-window-all" from={beat === 1 ? [50, -40] : undefined} to={[50, 50]} />
    : <MotionToken key={`slide-${beat >= 1}`} className={`word-window${pick === 2 && beat >= 1 ? ' word-window-miss' : ''}`}
        from={beat === 1 ? [19.4, 50] : undefined} to={[beat >= 1 ? 80.6 : 19.4, 50]} />
  return <div className="operator-content">
    {controls}
    <div className="membership-board" role="img" aria-label={`누리 카페에서 ${example.find}: ${entire ? '전체 값 비교' : '두 글자씩 확인'}`}>
      <strong>{entire ? '이름 전체와 비교 · 카페' : `찾을 글자 · ${example.find}`}</strong>
      <div className="operator-letters" aria-hidden="true">
        {Array.from('누리 카페', (letter, index) => <span key={index} data-found={found && index >= 3}>{letter === ' ' ? '␣' : letter}</span>)}
        {(beat >= 1 || !entire) && window}
      </div>
      <small className="membership-answer" data-visible={beat >= 1}>{entire ? '“누리 카페”와 “카페”는 전체가 다름' : pick === 0 ? '“카페”가 들어 있음' : '“식당”이 없음'}</small>
    </div>
    <FoldArea beat={beat} lines={2} steps={[{
      act: '', from: `⟦${example.code.slice(6, -1).replace('shop_name', '"누리 카페"')}⟧`, to: `⟦${example.out}⟧`,
      note: entire ? '전체가 같은지 한 번에 비교' : pick === 0 ? '일부 글자가 들어 있음' : '들어 있지 않은지 물었음',
    }]} cell={<Cell n={beat === 1 ? 1 : undefined} mark={[1]} lines={['shop_name = "누리 카페"', example.code]}
      out={shownLines([example.out], beat)} on={beat > 0} />} />
  </div>
}

/* 3-6 · the receipt: the learner predicts, then each press runs one part and fills the receipt. */
const receiptOptions = [
  { value: 0, label: '기본 2잔', cups: 2, refund: 0 },
  { value: 1, label: '3잔', cups: 3, refund: 0 },
  { value: 2, label: '3잔·환불 5,000원', cups: 3, refund: 5000 },
] as const

function ReceiptScene({ choose }: { choose: boolean }) {
  const [pick, setPick] = useState(0)
  return <>
    {choose && <Choice label="수량과 환불 선택" center value={pick} onChange={setPick} options={receiptOptions} />}
    <ReceiptRun key={pick} pick={pick} />
  </>
}

function ReceiptRun({ pick }: { pick: number }) {
  const { beat, controls } = useExampleSteps(['수량 정수로', '합계 누적', '조건 판단', '3명이 나누기'])
  const { cups, refund } = receiptOptions[pick]
  const total = cafeTotal(cups, refund)
  const rule = total >= 15000
  const lines = [
    'americano_qty = int(americano_qty_text)',
    'total = 0',
    'total += americano_price * americano_qty',
    'total += latte_price * latte_qty',
    'total -= refund',
    'is_food = category == "식비"',
    'is_high_amount = total >= 15000',
    'matches_rule = is_food and is_high_amount',
    'per_person = total // people',
    'left = total % people',
    'print(total, per_person, left, matches_rule)',
  ]
  const steps = [
    { act: '', from: `americano_qty = ⟦int("${cups}")⟧`, to: `americano_qty: ⟦${cups}⟧`, note: 'input()이 준 글자를 정수로', mark: [0] },
    { act: '', from: `total = ⟦0 + 4500 * ${cups} + 5000 * 1 - ${refund}⟧`, to: `total: ⟦${total}⟧`, note: '+= 두 번, -= 한 번', mark: [1, 2, 3, 4] },
    { act: '', from: `matches_rule = ⟦"식비" == "식비" and ${total} >= 15000⟧`, to: `matches_rule: ⟦${py(rule)}⟧`, note: `True and ${py(rule)}`, mark: [5, 6, 7] },
    { act: '', from: `⟦${total} // 3⟧, ⟦${total} % 3⟧`.replace('⟧, ⟦', ', '), to: `⟦${Math.floor(total / 3)}, ${total % 3}⟧`, note: '한 사람당 금액, 남는 금액', mark: [8, 9, 10] },
  ]
  const result = [
    ['합계', beat >= 2 ? won(total) : '?'],
    ['식비이고 15,000원 이상', beat >= 3 ? py(rule) : '?'],
    ['한 사람당', beat >= 4 ? won(Math.floor(total / 3)) : '?'],
    ['나머지', beat >= 4 ? won(total % 3) : '?'],
  ]
  return <div className="operator-wide">
    {controls}
    <div className="operator-pair receipt-operator">
      <FoldArea steps={steps} beat={beat} lines={lines.length} cell={<Cell n={beat === 4 ? 1 : beat > 0 ? '*' : undefined} mark={steps[beat - 1]?.mark ?? []} on={beat > 0}
        lines={lines} out={shownLines([`${total} ${Math.floor(total / 3)} ${total % 3} ${py(rule)}`], beat === 4 ? 1 : 0)} />} />
      <Card title="누리 카페 영수증" icon="receipt" tone="teal" on={beat === 4}>
        <p>입력 <code className="inline-code keep">"{cups}"</code> · 아메리카노 {cups}잔 · 카페라테 1잔</p>
        <p>{refund ? `환불 ${won(refund)}` : '환불 0원'} · 식비 · 3명</p>
        <dl>{result.map(([name, answer]) => <div key={name} data-filled={answer !== '?'}><dt>{name}</dt><dd>{answer}</dd></div>)}</dl>
      </Card>
    </div>
  </div>
}

const goals = [
  '`//`·`%`·`**`와 괄호로 영수증 금액을 계산하고, `+=`·`-=`로 합계를 다시 담습니다.',
  '비교 연산자로 묻고, 그 답이 `True` 또는 `False`라는 것을 설명합니다.',
  '`and`·`or`·`not`으로 질문을 묶고, `in`으로 글자가 들어 있는지 확인합니다.',
  '오늘의 결과물: 계산과 판단 결과를 함께 출력하는 누리 카페 영수증',
]

/* One practice notebook per chapter, offered on the chapter's first scene. */
const chapterNotebooks: readonly NotebookKey[] = ['operators', 'augmentedAssignment', 'comparison', 'logic', 'membership', 'receiptOperators']

export function Lecture03({ index, go }: { index: number; go: (index: number) => void }) {
  const scenes = operatorScenes[index]
  const opening = index === 0 ? <section className="panel intro-goals">
    <h2>강의 전체 목표</h2>
    <ul>{goals.map(goal => <li key={goal}><Rich text={goal} /></li>)}</ul>
  </section> : undefined
  return <ChapterFrame lecture={3} lectureName="연산자" number={index + 1} title={thirdLecture[index].title}
    scenes={scenes} stageTitles={scenes.map(scene => scene.title)} opening={opening}
    sceneIntros={chapterThreeIntro(index)} manualScene={(_, intro) => !intro}
    nextChapter={index + 1 < thirdLecture.length ? () => go(index + 1) : undefined}
    help={step => {
      const exercise = scenes[step].exercise
      const blocked = forScene(stuck[index], step)
      const more = forScene(deeper[index], step)
      if (step !== 0 && !exercise && !blocked.length && !more.length) return undefined
      return <>
        {step === 0 && <NotebookLink notebook={chapterNotebooks[index]} note={index === 5 ? '이번에는 혼자서 씁니다. 막히면 3-1~3-5 노트북을 다시 봅니다. 에러 셀은 한 칸씩 실행합니다.' : '화면에서 예상한 결과를 노트북에 직접 써서 확인합니다. 에러 셀은 한 칸씩 실행합니다.'} />}
        {exercise && <HelpList title="직접 확인하기" icon="notebook" items={[{ q: exercise.question, steps: exercise.steps }]} />}
        {blocked.length > 0 && <HelpList title="막혔을 때" items={blocked} />}
        {more.length > 0 && <HelpList title="한 걸음 더" icon="search" items={more} />}
      </>
    }}
    renderScene={step => {
      const scene = scenes[step]
      let picture
      switch (scene.picture) {
        case 'pizza': picture = <DivisionScene />; break
        case 'boundary': picture = <BoundaryScene />; break
        case 'membership': picture = <MembershipScene />; break
        case 'receipt': picture = <ReceiptScene choose={step !== 0} />; break
        case 'prompt': return <FitScene key={step} min={0.68}><OperatorPromptScene /></FitScene>
        default: picture = scene.examples && <ExampleScene examples={scene.examples} picture={scene.picture} />
      }
      return <FitScene key={step} min={0.68} probe>{picture}</FitScene>
    }} />
}
