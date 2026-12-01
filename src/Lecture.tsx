import { useId, useRef, useState, type ReactNode } from 'react'
import { Icon } from './icons'
import { chapters, chapterActions, expenses, lessons, won } from './course'
import { ChapterFrame, type ChapterScene } from './IntroLesson'
import { ExpensePromptScene } from './askAi'
import { FitScene } from './flow'
import { ARROW, GAP, IsoScene, Legend, MetricRow, type BlockSpec, type BubbleSpec, type Metric, type NodeState, type PacketSpec, type SceneSpec } from './iso'

const expenseQuestions = [
  ['기간', '어느 날부터 어느 날까지 계산할까요?'],
  ['분류', '어떤 내역을 식비에 포함할까요?'],
  ['환불', '환불 내역은 합계에서 뺄까요?'],
  ['누락', '금액이 비어 있으면 어떻게 할까요?'],
  ['출력', '합계를 화면에 보여줄까요, 파일로 저장할까요?'],
]


export function LessonDetail({ label, children }: { label: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()
  return <>
    <button className="quiet" type="button" onClick={() => dialog.current?.showModal()}>{label}</button>
    <dialog className="lesson-dialog" ref={dialog} aria-labelledby={title}>
      <header><h2 id={title}>{label}</h2><form method="dialog"><button className="quiet">닫기</button></form></header>
      <div className="lesson-dialog-body">{children}</div>
    </dialog>
  </>
}

type CodeLine = { code: string; note?: string; on?: boolean }

function CodePanel({ file, lines }: { file: string; lines: readonly CodeLine[] }) {
  return <details className="code-details">
    <summary><Icon name="terminal" size={15} />이 단계의 코드 보기<span>{file}</span></summary>
    <pre className="code-panel"><code>{lines.map(({ code, note, on }, index) => <span key={index} className="code-line" data-on={on}>
      {code || ' '}{note && <span className="code-note">{'  # ' + note}</span>}
    </span>)}</code></pre>
  </details>
}

const reviews = [
  { message: '배송이 빨랐어요.', label: '긍정' },
  { message: '포장이 찢어졌어요.', label: '부정' },
]

/* 0-2: one pipeline from the review file to result.csv. Each scene lights up its part;
   the last two scenes name the basics on every block, then swap in the expense example. */
const basicTags = [
  { at: 'file', side: 'bottom', text: <>파일 읽기<br />예외 처리</> },
  { at: 'list', side: 'bottom', text: <>리스트<br />반복문</> },
  { at: 'model', side: 'top', text: '모듈·함수' },
  { at: 'dict', side: 'bottom', text: '딕셔너리' },
  { at: 'csv', side: 'right', text: '파일 저장' },
] as const

const practiceSteps = [
  { at: 'model', side: 'top', text: '금액 세 개 더하기' },
  { at: 'dict', side: 'bottom', text: '필요한 것만 고르기' },
  { at: 'file', side: 'bottom', text: '파일 읽기' },
  { at: 'csv', side: 'right', text: '결과 저장' },
] as const

function pipelineScene(missing: boolean, step: number): SceneSpec {
  {
    const whole = step >= 3
    const practice = step === 4
    const focus = (...steps: number[]): NodeState => whole || steps.includes(step) ? 'active' : 'ghost'
    const blocks: BlockSpec[] = [
      {
        id: 'file', kind: 'file', x: 0, y: 0, tone: missing && step === 0 ? 'amber' : 'slate',
        label: practice ? '지출 파일' : 'reviews.txt', sub: missing && step === 0 ? '파일 없음' : practice ? '익숙한 자료' : '리뷰 파일', state: focus(0),
      },
      { id: 'list', kind: 'tray', x: 6, y: 0, slots: practice ? 3 : 2, filled: missing && step === 0 ? 0 : practice ? 3 : 2, tone: 'blue', label: practice ? '지출 내역' : 'reviews', sub: '리스트', state: focus(0, 1) },
      practice
        ? { id: 'model', x: 6, y: -6, h: 1.7, tone: 'blue', icon: 'calculator', label: '합계 계산', sub: '파이썬 코드', state: 'active' }
        : { id: 'model', x: 6, y: -6, h: 1.7, tone: 'indigo', icon: 'chip', label: '감정 모델', sub: whole ? '원리는 이후 AI 과정' : '예시 모듈', state: step === 2 ? 'idle' : focus(1) },
      { id: 'dict', kind: 'tray', x: 12, y: -6, slots: 2, filled: step >= 2 ? 2 : 0, tone: 'teal', label: practice ? '식비만' : 'results', sub: practice ? '필요한 것 고르기' : '딕셔너리 2개', state: focus(2) },
      { id: 'csv', kind: 'file', x: 12, y: -12, tone: 'teal', label: practice ? '결과 파일' : 'result.csv', sub: practice ? '합계 저장' : '결과 파일', state: focus(2) },
    ]
    const packets: PacketSpec[] = step === 0
      ? missing
        ? [{ route: 'file-list', tone: 'error', cycle: 3.6, start: 0.05, end: 0.6, hold: 0.45 }]
        : [
          { route: 'file-list', tone: 'data', cycle: 3.6, start: 0.05, end: 0.42 },
          { route: 'file-list', tone: 'data', cycle: 3.6, start: 0.45, end: 0.82, still: 0.7 },
        ]
      : step === 1
        ? [
          { route: 'list-model', tone: 'data', cycle: 5, start: 0.04, end: 0.3 },
          { route: 'list-model', tone: 'data', cycle: 5, start: 0.5, end: 0.76, still: 0.7 },
        ]
        : step === 2
          ? [
            { route: 'model-dict', tone: 'result', cycle: 4.4, start: 0.04, end: 0.3 },
            { route: 'model-dict', tone: 'result', cycle: 4.4, start: 0.2, end: 0.46, still: 0.7 },
            { route: 'dict-csv', tone: 'result', cycle: 4.4, start: 0.52, end: 0.78 },
            { route: 'dict-csv', tone: 'result', cycle: 4.4, start: 0.66, end: 0.92, still: 0.7 },
          ]
          : [
            { route: 'file-list', tone: 'data', cycle: 6, start: 0.02, end: 0.2 },
            { route: 'list-model', tone: 'data', cycle: 6, start: 0.24, end: 0.44 },
            { route: 'model-dict', tone: 'result', cycle: 6, start: 0.48, end: 0.68 },
            { route: 'dict-csv', tone: 'result', cycle: 6, start: 0.72, end: 0.92 },
          ]
    const bubbles: BubbleSpec[] = [
      missing
        ? { id: 'read', at: 'file', side: 'bottom', tone: 'warn', width: 150, state: step === 0 ? 'active' : 'hidden', text: <>FileNotFoundError<br />안내 문구 출력</> }
        : { id: 'read', at: 'file', side: 'bottom', width: 128, state: step === 0 ? 'active' : 'hidden', text: <>{reviews[0].message}<br />{reviews[1].message}</> },
      { id: 'slots', at: 'list', side: 'bottom', width: 130, tone: missing ? 'warn' : 'plain', state: step === 0 ? 'active' : 'hidden', text: missing ? '[ ] 비어 있음' : <code>reviews[0], [1]</code> },
      { id: 'loop', at: 'list', side: 'bottom', width: 190, tone: 'info', state: step === 1 ? 'active' : 'hidden', text: <code>for review in reviews</code> },
      { id: 'positive', at: 'model', side: 'right', width: 140, tone: 'good', state: step === 1 ? 'active' : 'hidden', blink: { cycle: 5, start: 0.32, end: 0.99 }, text: <>{reviews[0].message} → 긍정</> },
      { id: 'negative', at: 'model', side: 'top', width: 150, tone: 'warn', state: step === 1 ? 'active' : 'hidden', blink: { cycle: 5, start: 0.78, end: 0.99 }, text: <>{reviews[1].message} → 부정</> },
      { id: 'pair', at: 'dict', side: 'bottom', width: 210, tone: 'info', state: step === 2 ? 'active' : 'hidden', text: <code>{'{"원문": …, "감정": …}'}</code> },
      { id: 'rows', at: 'csv', side: 'right', width: 96, tone: 'good', state: step === 2 ? 'active' : 'hidden', text: <>원문,감정<br />2행 저장</> },
      ...basicTags.map(({ at, side, text }): BubbleSpec => ({ id: 'basic-' + at, at, side, width: 120, tone: 'info', state: step === 3 ? 'active' : 'hidden', text })),
      ...practiceSteps.map(({ at, side, text }, index): BubbleSpec => ({ id: 'practice-' + at, at, side, width: 130, tone: 'good', state: practice ? 'active' : 'hidden', text: <><b className="bubble-number">{index + 1}</b>{text}</> })),
    ]
    return {
      blocks,
      routes: [
        { id: 'file-list', from: 'file', to: 'list', state: focus(0), warn: missing && step === 0 },
        { id: 'list-model', from: 'list', to: 'model', state: focus(1) },
        { id: 'model-dict', from: 'model', to: 'dict', state: focus(2) },
        { id: 'dict-csv', from: 'dict', to: 'csv', state: focus(2) },
      ],
      packets,
      bubbles,
    }
  }
}

/* 0-2 · analogy: the same controls work in a familiar and a new FPS game.
   With `mapped` the picture is relabelled as Python basics, expense practice and AI practice. */
function analogyScene(mapped: boolean): SceneSpec {
  const game = mapped ? 'hidden' : 'idle'
  const keys: BlockSpec[] = [['A', -0.75, 0.75], ['S', 0, 0], ['D', 0.75, -0.75], ['W', -1.4, -0.85]].map(([label, dx, dy]) => ({
    id: 'key-' + label, x: Number(dx), y: Number(dy), z: 0.35, w: 0.9, d: 0.9, h: 0.45, tone: 'slate', label: String(label), state: game,
  }))
  return {
    blocks: [
      { id: 'keyboard', kind: 'tray', x: 0, y: 0, w: 3.2, d: 3.2, tone: 'slate', label: '키보드', state: game },
      ...keys,
      { id: 'mouse', x: 0.2, y: 2.9, w: 0.9, d: 1.3, h: 0.55, tone: 'slate', sub: '마우스', state: game },
      { id: 'basics', kind: 'tray', x: 0, y: 0, w: 3.2, d: 3.2, slots: 4, filled: 4, tone: 'blue', label: '파이썬 기초', state: mapped ? 'active' : 'hidden' },
      { id: 'old-game', x: 6.4, y: -3, tone: 'teal', icon: mapped ? 'calculator' : 'target', label: mapped ? '지출 정리' : '익숙한 FPS', state: 'active' },
      { id: 'new-game', x: 9.4, y: 0, tone: mapped ? 'indigo' : 'blue', icon: mapped ? 'chip' : 'target', label: mapped ? 'AI 실습' : '새 FPS', state: 'active' },
    ],
    routes: [
      { id: 'play-old', from: 'keyboard', to: 'old-game', via: 'y', state: 'active' },
      { id: 'play-new', from: 'keyboard', to: 'new-game', state: 'active' },
    ],
    packets: [
      { route: 'play-old', tone: 'data', cycle: 3.6, start: 0.05, end: 0.5 },
      { route: 'play-new', tone: 'data', cycle: 3.6, start: 0.05, end: 0.5 },
      { route: 'play-old', tone: 'data', cycle: 3.6, start: 0.5, end: 0.95, still: 0.7 },
      { route: 'play-new', tone: 'data', cycle: 3.6, start: 0.5, end: 0.95, still: 0.7 },
    ],
    bubbles: [
      { id: 'controls', at: 'keyboard', side: 'bottom', width: 150, state: 'active', text: mapped ? '리스트·반복문·딕셔너리·파일' : <>WASD로 이동<br />마우스로 조준</> },
      { id: 'old', at: 'old-game', side: 'right', width: 110, tone: 'good', state: 'active', text: mapped ? '기초로 바로 연습' : '바로 플레이' },
      { id: 'new', at: 'new-game', side: 'right', width: 130, tone: 'warn', state: 'active', text: mapped ? <>새로 익힐 것<br />모델과 데이터</> : <>새로 익힐 것<br />맵과 규칙</> },
    ],
  }
}

const hideScene = (spec: SceneSpec): SceneSpec => ({
  blocks: spec.blocks.map(block => ({ ...block, state: 'hidden' })),
  routes: spec.routes?.map(route => ({ ...route, state: 'hidden' })),
  packets: [],
  bubbles: spec.bubbles?.map(bubble => ({ ...bubble, state: 'hidden' })),
})

const ANALOGY_STEP = 4

function buildPythonScene(missing: boolean, mapped: boolean) {
  return (_narrow: boolean, step: number): SceneSpec => {
    const analogy = step === ANALOGY_STEP
    const pipe = pipelineScene(missing, step > ANALOGY_STEP ? step - 1 : step)
    const game = analogyScene(mapped)
    const [a, b] = analogy ? [hideScene(pipe), game] : [pipe, hideScene(game)]
    return {
      blocks: [...a.blocks, ...b.blocks],
      routes: [...(a.routes ?? []), ...(b.routes ?? [])],
      packets: [...(a.packets ?? []), ...(b.packets ?? [])],
      bubbles: [...(a.bubbles ?? []), ...(b.bubbles ?? [])],
    }
  }
}

const pythonCode: readonly { file: string; lines: readonly CodeLine[] }[] = [
  {
    file: 'read_reviews.py', lines: [
      { code: 'reviews = []', on: true },
      { code: 'try:' },
      { code: '    with open("reviews.txt") as f:', on: true },
      { code: '        for line in f:', on: true },
      { code: '            reviews.append(line.strip())', on: true },
      { code: 'except FileNotFoundError:' },
      { code: '    print("reviews.txt 파일을 찾을 수 없어요")' },
    ],
  },
  {
    file: 'classify.py', lines: [
      { code: 'from sentiment import predict', note: '예시 모듈' },
      { code: '' },
      { code: 'def classify(text):' },
      { code: '    return predict(text)', note: '긍정 또는 부정' },
      { code: '' },
      { code: 'for review in reviews:', on: true },
      { code: '    label = classify(review)', on: true },
      { code: '    print(review, label)' },
    ],
  },
  {
    file: 'save_results.py', lines: [
      { code: 'import csv' },
      { code: 'results = []' },
      { code: 'for review in reviews:' },
      { code: '    label = classify(review)' },
      { code: '    row = {"원문": review, "감정": label}', on: true },
      { code: '    results.append(row)', on: true },
      { code: 'with open("result.csv", "w") as f:', on: true },
      { code: '    writer = csv.writer(f)' },
      { code: '    writer.writerow(["원문", "감정"])' },
      { code: '    for row in results:' },
      { code: '        writer.writerow(row.values())', on: true },
    ],
  },
]

function PythonScene({ step: shown }: { step: number }) {
  const [missing, setMissing] = useState(false)
  const [mapped, setMapped] = useState(false)
  const analogy = shown === ANALOGY_STEP
  const step = shown > ANALOGY_STEP ? shown - 1 : shown
  const metrics: readonly Metric[] = analogy
    ? mapped
      ? [
        { label: '파이썬 기초', value: '먼저 익힘', icon: 'list', tone: 'good' },
        { label: '새로 익힐 것', value: '모델과 데이터', icon: 'chip', tone: 'warn' },
        { label: '기초가 없으면', value: '문법과 AI를 한꺼번에', icon: 'book' },
      ]
      : [
        { label: '조작', value: '이미 익숙함', icon: 'check', tone: 'good' },
        { label: '새로 익힐 것', value: '맵과 규칙', icon: 'target', tone: 'warn' },
        { label: '처음 하는 사람은', value: '조작과 규칙을 한꺼번에', icon: 'user' },
      ]
    : step === 0
    ? [
      { label: '읽은 문장', value: missing ? '0개' : '2개', icon: 'file' },
      { label: '리스트', value: missing ? '비어 있음' : 'reviews 2칸', icon: 'list' },
      { label: '실행 문제', value: missing ? '파일 없음 → 안내' : '없음', icon: 'check', tone: missing ? 'warn' : 'good' },
    ]
    : step === 1
      ? [
        { label: '반복', value: '문장마다 1번', icon: 'loop' },
        { label: '긍정·부정 판단', value: '모델', icon: 'chip', tone: 'info' },
        { label: '준비·전달', value: '파이썬 함수', icon: 'terminal', tone: 'good' },
      ]
      : step === 2
        ? [
          { label: '이름표', value: '원문·감정', icon: 'tag' },
          { label: '묶은 결과', value: '딕셔너리 2개', icon: 'list' },
          { label: '저장', value: 'result.csv 2행', icon: 'file', tone: 'good' },
        ]
        : step === 3
          ? [
            { label: '모델의 원리', value: '이후 AI 과정에서', icon: 'chip' },
            { label: '지금 준비할 것', value: '자료와 결과 다루기', icon: 'list', tone: 'info' },
            { label: '이 수업의 기초', value: '6가지', icon: 'book', tone: 'good' },
          ]
          : [
            { label: '연습 자료', value: '지출 내역', icon: 'file' },
            { label: '지출 합계 계산은', value: 'AI가 아닌 데이터 처리', icon: 'calculator', tone: 'info' },
            { label: '확인할 것', value: '넣은 자료·처리·결과', icon: 'check', tone: 'good' },
          ]
  return <>
    <MetricRow metrics={metrics} />
    <IsoScene key={String(missing)} build={buildPythonScene(missing, mapped)} rotate={index => index !== ANALOGY_STEP} frame="step" step={shown} steps={6} label={analogy ? (mapped ? '파이썬 기초가 지출 정리와 AI 실습에 똑같이 쓰이는 그림' : '같은 키보드와 마우스 조작이 익숙한 게임과 새 게임에 똑같이 쓰이는 그림') : step === 4 ? '지출 파일에서 리스트, 합계 계산, 식비 고르기를 거쳐 결과 파일로 이어지는 흐름' : '리뷰 파일에서 리스트, 감정 모델, 딕셔너리를 거쳐 result.csv로 이어지는 흐름'} />
    <div className="scene-footer">
      <Legend items={analogy ? [{ tone: 'data', label: mapped ? '파이썬 기초' : '조작' }]
        : step === 0 && missing ? [{ tone: 'error', label: '읽기 실패' }]
        : step === 2 ? [{ tone: 'result', label: '원문과 분류 결과' }]
          : step === 3 ? [{ tone: 'data', label: '리뷰 문장' }, { tone: 'result', label: '분류 결과' }]
            : step === 4 ? [{ tone: 'data', label: '지출 금액' }, { tone: 'result', label: '계산 결과' }]
              : [{ tone: 'data', label: '리뷰 문장' }]} />
      <div className="scene-actions">
        {step === 0 && <button type="button" className="quiet" aria-pressed={missing} onClick={() => setMissing(value => !value)}>
          {missing ? '파일이 있을 때로 돌아가기' : '파일이 없을 때 보기'}
        </button>}
        {analogy && <button type="button" className="quiet" aria-pressed={mapped} onClick={() => setMapped(value => !value)}>
          {mapped ? '게임 예시로 돌아가기' : '파이썬에 대입해 보기'}
        </button>}
        {!analogy && pythonCode[step] && <CodePanel {...pythonCode[step]} />}
      </div>
    </div>
  </>
}

/* 0-3: expense rows pass a rule, stop at five checkpoints, then the unknown amount takes the chosen branch. */
const rulesExample = [8000, 12000]
const recordedTotal = won(rulesExample.reduce((total, amount) => total + amount, 0))
const ruleMethods = [
  { id: 'zero', name: '0원으로 처리', method: '8,000 + 12,000 + 0', result: '합계 ' + recordedTotal, effect: '계산을 마칩니다. 실제 지출이 있었다면 합계가 작아질 수 있습니다.', use: '빈칸을 0원으로 취급하기로 이미 합의했다면 적용할 수 있습니다.' },
  { id: 'mark', name: '누락 따로 표시', method: '입력된 금액만 합산', result: '확인된 합계 ' + recordedTotal, effect: '기록된 금액은 먼저 보여주고, 전체 합계는 아직 확정되지 않았음을 알립니다.', use: '지금까지 확인한 합계가 필요하고 누락 내역은 따로 확인할 수 있을 때 적절합니다.' },
  { id: 'hold', name: '계산 보류', method: '누락 금액을 먼저 확인', result: '최종 합계 보류', effect: '빠진 금액을 채운 뒤 계산합니다. 합계를 확정할 때까지 기다려야 합니다.', use: '최종 정산처럼 누락 없이 정확한 금액이 필요할 때 적절합니다.' },
] as const

const postFractions = [0.12, 0.31, 0.5, 0.69, 0.88]
const checkStart = 0.04
const checkGap = 0.17
const checkHold = 0.12
const checkCycle = 7.5

function buildRulesScene(foodOnly: boolean, selection: number | null) {
  return (_narrow: boolean, step: number): SceneSpec => {
    const sumX = step === 1 ? 16 : 6
    const sumY = step === 1 ? 0 : -6
    const fileHw = 1.3
    const routeStart = fileHw + GAP
    const routeEnd = sumX - (1.3 + GAP + ARROW)
    const posts: BlockSpec[] = expenseQuestions.map((_, index) => ({
      id: 'post-' + index, kind: 'post', x: routeStart + (routeEnd - routeStart) * postFractions[index], y: 0, tone: 'blue', state: step === 1 ? 'active' : 'hidden',
    }))
    const total = expenses.filter(({ category }) => !foodOnly || category === '식비').reduce((sum, { amount }) => sum + amount, 0)
    const blocks: BlockSpec[] = [
      { id: 'file', kind: 'file', x: 0, y: 0, tone: 'slate', label: step === 2 ? '입력 3건' : '지출 내역', sub: step === 2 ? '1건은 금액 없음' : '예시 3건', state: 'active' },
      { id: 'gate', x: 6, y: 0, h: 1.4, tone: step === 2 ? 'amber' : 'blue', icon: 'fork', label: step === 2 ? '미입력 규칙' : '규칙', sub: step === 2 ? '' : foodOnly ? '식비만' : '전체 지출', state: step === 1 ? 'hidden' : 'active' },
      { id: 'sum', x: sumX, y: sumY, h: 1.4, tone: 'teal', icon: 'calculator', label: foodOnly || step !== 0 ? '식비 합계' : '전체 합계', sub: step === 1 ? '규칙대로 계산' : '', state: step === 2 ? 'hidden' : 'active' },
      { id: 'out', kind: 'tray', x: 12, y: 0, slots: 1, filled: 1, tone: 'amber', label: '제외', sub: '교통비', state: step === 0 && foodOnly ? 'active' : 'hidden' },
      ...posts,
      ...ruleMethods.map(({ id, name }, index): BlockSpec => ({
        id, x: 14 + (index - 1) * 3.6, y: (index - 1) * 3.6, h: 1.1, w: 2.4, d: 2.4, tone: index === 0 ? 'blue' : index === 1 ? 'teal' : 'amber', icon: index === 2 ? 'lock' : index === 1 ? 'list' : 'calculator',
        label: ['0원 처리', '따로 표시', '계산 보류'][index], state: step !== 2 ? 'hidden' : selection === index ? 'active' : selection === null ? 'idle' : 'ghost',
      })),
    ]
    const cycle = 4.5
    const packets: PacketSpec[] = []
    if (step === 0) {
      expenses.forEach(({ category }, index) => {
        const start = 0.02 + index * 0.15
        packets.push({ route: 'file-gate', tone: 'data', cycle, start, end: start + 0.24 })
        const pass = !foodOnly || category === '식비'
        packets.push({ route: pass ? 'gate-sum' : 'gate-out', tone: pass ? 'result' : 'unknown', cycle, start: start + 0.26, end: start + 0.5 })
      })
    } else if (step === 1) {
      const times = [0]
      const points = [0]
      postFractions.forEach((fraction, index) => {
        const arrive = checkStart + index * checkGap
        times.push(arrive, arrive + checkHold)
        points.push(fraction, fraction)
      })
      times.push(0.92, 1)
      points.push(1, 1)
      packets.push({ route: 'file-sum', tone: 'data', cycle: checkCycle, start: 0.001, end: 0.999, keys: { times, points }, still: postFractions[0] })
    } else {
      const chosen = selection === null ? null : ruleMethods[selection].id
      ;[0, 0.1].forEach((start, index) => packets.push({ route: 'file-gate', tone: 'data', cycle: 4, start, end: start + 0.28, still: 0.4 + index * 0.2 }))
      packets.push({ route: 'file-gate', tone: 'unknown', cycle: 4, start: 0.2, end: 0.48, hold: chosen ? undefined : 1, still: 0.85 })
      if (chosen === 'zero') {
        packets.push({ route: 'gate-zero', tone: 'result', cycle: 4, start: 0.32, end: 0.7 }, { route: 'gate-zero', tone: 'result', cycle: 4, start: 0.42, end: 0.8, still: 0.4 }, { route: 'gate-zero', tone: 'result', cycle: 4, start: 0.52, end: 0.9, still: 0.7 })
      } else if (chosen === 'mark') {
        packets.push({ route: 'gate-mark', tone: 'result', cycle: 4, start: 0.32, end: 0.7 }, { route: 'gate-mark', tone: 'result', cycle: 4, start: 0.42, end: 0.8, still: 0.4 }, { route: 'gate-mark', tone: 'unknown', cycle: 4, start: 0.52, end: 0.9, still: 0.7 })
      } else if (chosen === 'hold') {
        packets.push({ route: 'gate-hold', tone: 'unknown', cycle: 4, start: 0.52, end: 0.95, hold: 0.45 })
      }
    }
    const bubbles: BubbleSpec[] = [
      { id: 'total', at: 'sum', side: 'right', width: 90, tone: 'good', state: step === 0 ? 'active' : 'hidden', text: <strong>{won(total)}</strong> },
      { id: 'out', at: 'out', side: 'bottom', width: 96, tone: 'warn', state: step === 0 && foodOnly ? 'active' : 'hidden', text: '1,500원 제외' },
      ...expenseQuestions.map(([name], index): BubbleSpec => ({ id: 'n-' + index, at: 'post-' + index, side: 'top', width: 48, state: step === 1 ? 'active' : 'hidden', text: name })),
      { id: 'unknown', at: 'gate', side: 'top', width: 120, tone: 'warn', state: step === 2 && selection === null ? 'active' : 'hidden', text: '?원은 아직 모르는 값' },
      ...ruleMethods.map(({ id, result }, index): BubbleSpec => ({
        id: 'r-' + id, at: id, side: 'right', width: index === 1 ? 130 : 120, tone: index === 2 ? 'warn' : 'good',
        state: step !== 2 ? 'hidden' : selection === null || selection === index ? 'active' : 'ghost',
        text: index === 1 ? <>{result}<br />확인 필요 1건</> : result,
      })),
    ]
    return {
      blocks,
      routes: [
        { id: 'file-gate', from: 'file', to: 'gate', state: step === 1 ? 'hidden' : 'active' },
        { id: 'gate-sum', from: 'gate', to: 'sum', state: step === 0 ? 'active' : 'hidden' },
        { id: 'gate-out', from: 'gate', to: 'out', state: step === 0 && foodOnly ? 'active' : 'hidden', warn: true },
        { id: 'file-sum', from: 'file', to: 'sum', state: step === 1 ? 'active' : 'hidden' },
        ...ruleMethods.map(({ id }, index) => ({ id: 'gate-' + id, from: 'gate', to: id, via: 'y' as const, state: (step !== 2 ? 'hidden' : selection === index ? 'active' : 'idle') as NodeState, warn: index === 2 })),
      ],
      packets,
      bubbles,
    }
  }
}

function RulesScene({ step }: { step: number }) {
  const [foodOnly, setFoodOnly] = useState(true)
  const [selection, setSelection] = useState<number | null>(null)
  const rule = selection === null ? undefined : ruleMethods[selection]
  const total = expenses.filter(({ category }) => !foodOnly || category === '식비').reduce((sum, { amount }) => sum + amount, 0)
  const metrics: readonly Metric[] = step === 0
    ? [
      { label: '규칙', value: foodOnly ? '식비만' : '전체 지출', icon: 'fork' },
      { label: '합계', value: won(total), icon: 'calculator', tone: 'good' },
      { label: '제외', value: foodOnly ? '교통비 1건' : '없음', icon: 'list', tone: foodOnly ? 'warn' : undefined },
    ]
    : step === 1
      ? [
        { label: '정해야 할 규칙', value: '5가지', icon: 'list' },
        { label: '질문할 수 있는 쪽', value: 'AI', icon: 'terminal', tone: 'info' },
        { label: '정하는 쪽', value: '사람', icon: 'user', tone: 'good' },
      ]
      : [
        { label: '입력된 금액', value: recordedTotal, icon: 'calculator' },
        { label: '미입력', value: '1건', icon: 'file', tone: 'warn' },
        { label: '선택한 규칙의 결과', value: rule ? rule.result : '규칙 선택 전', icon: 'fork', tone: rule ? 'good' : undefined },
      ]
  return <>
    <MetricRow metrics={metrics} />
    <IsoScene key={foodOnly + '-' + selection} build={buildRulesScene(foodOnly, selection)} rotate={index => index === 0} step={step} steps={3} frame="step" label="지출 내역이 규칙을 거쳐 합계로 가는 흐름" />
    <div className="scene-footer">
      <Legend items={step === 2
        ? [{ tone: 'data', label: '입력된 금액' }, { tone: 'unknown', label: '미입력 금액' }, { tone: 'result', label: '합계에 반영' }]
        : step === 1 ? [{ tone: 'data', label: '지출 한 줄' }]
          : [{ tone: 'data', label: '지출 내역' }, { tone: 'result', label: '합계에 반영' }, { tone: 'unknown', label: '제외' }]} />
      {step === 0 && <div className="choice-row" role="group" aria-label="합계 규칙 고르기">
        <button type="button" className="option" aria-pressed={foodOnly} onClick={() => setFoodOnly(true)}>식비만 더하기</button>
        <button type="button" className="option" aria-pressed={!foodOnly} onClick={() => setFoodOnly(false)}>전체 지출 더하기</button>
      </div>}
      {step === 2 && <div className="choice-row" role="group" aria-label="미입력 금액 처리 규칙 고르기">
        {ruleMethods.map(({ name }, index) => <button key={name} type="button" className="option" data-rule={index} aria-pressed={selection === index} onClick={() => setSelection(index)}>{name}</button>)}
      </div>}
    </div>
    {step === 1 && <dl className="question-strip">{expenseQuestions.map(([name, question], index) => <div key={name} style={{ animationDelay: (checkStart + index * checkGap) * checkCycle + 's' }}><dt>{name}</dt><dd>{question}</dd></div>)}</dl>}
    {step === 2 && <div className="rule-panel">
      <div className="rules-takeaway" role="status">{rule
        ? <><strong>{rule.method}</strong> <span>{rule.effect} {rule.use}</span></>
        : <span>위 버튼에서 규칙을 골라 미입력 금액이 어느 갈래로 가는지 확인해 보세요.</span>}
        <p className="rules-key">같은 {recordedTotal}이라도 최종 합계와 확인된 중간 합계는 뜻이 다릅니다.</p>
      </div>
    </div>}
  </>
}

/* 0-4: the learning map as a road of chapter stops. */
const mapGroups = [[0, 3], [3, 8], [8, 11]] as const
const groupNames = ['계산과 출력', '여러 건 처리', '저장과 오류 대응']

function mapPoint(index: number, narrow: boolean): [number, number] {
  const a = Math.ceil(index / 2) * 3
  const b = Math.floor(index / 2) * 3
  return narrow ? [b, a] : [a, -b]
}

function buildMapScene(narrow: boolean, step: number): SceneSpec {
  const [start, end] = mapGroups[step]
  const inGroup = (index: number) => index >= start && index < end
  /* A narrow stage shows only the current group, so its stops stay large enough to read. */
  const blocks: BlockSpec[] = chapters.map((_, index) => {
    const [x, y] = mapPoint(narrow ? index - start : index, false)
    return { id: 'stop-' + index, kind: 'pad', x, y, tone: inGroup(index) ? 'blue' : 'slate', label: String(index + 1).padStart(2, '0'), state: inGroup(index) ? 'active' : narrow ? 'hidden' : 'ghost' }
  })
  const span = end - start - 1
  const packets: PacketSpec[] = Array.from({ length: span }, (_, i) => ({ route: 'road-' + (start + i), tone: 'data', cycle: span * 1.1 + 0.8, start: (i * 1.1 + 0.1) / (span * 1.1 + 0.8), end: (i * 1.1 + 1.1) / (span * 1.1 + 0.8), still: 0.5 }))
  return {
    blocks,
    routes: chapters.slice(1).map((_, index) => ({ id: 'road-' + index, from: 'stop-' + index, to: 'stop-' + (index + 1), state: inGroup(index) && inGroup(index + 1) ? 'active' : narrow ? 'hidden' : 'ghost' })),
    packets,
    bubbles: chapters.map((chapter, index): BubbleSpec => ({
      id: 'chapter-' + index, at: 'stop-' + index, width: 112,
      side: index % 2 ? 'bottom' : 'top',
      state: inGroup(index) ? 'active' : 'hidden', text: <><strong>{chapter}</strong><br />{chapterActions[index]}</>,
    })),
  }
}

function MapScene({ step }: { step: number }) {
  const [start, end] = mapGroups[step]
  const metrics: readonly Metric[] = [
    { label: '강의', value: String(start + 1).padStart(2, '0') + '~' + String(end).padStart(2, '0'), icon: 'book' },
    { label: '묶음', value: groupNames[step], icon: 'list', tone: 'info' },
    { label: step < 2 ? '다음 묶음' : '마치면', value: step < 2 ? groupNames[step + 1] : 'AI 실습 준비', icon: 'arrow', tone: 'good' },
  ]
  return <>
    <MetricRow metrics={metrics} />
    <IsoScene build={buildMapScene} step={step} steps={3} narrowAt={560} frame="step" label={`강의 ${start + 1}부터 ${end}까지의 학습 경로`} />
    <ol className="sr-only" start={start + 1}>{chapters.slice(start, end).map((chapter, i) => <li key={chapter}>{chapter}: {chapterActions[start + i]}</li>)}</ol>
    <div className="scene-footer"><Legend items={[{ tone: 'data', label: '학습 진행' }]} /></div>
  </>
}

const pythonScenes: readonly ChapterScene[] = [
  {
    title: '모델에 넣을 문장 준비하기', label: '입력 준비', aim: '파일에서 읽어 리스트에 담기',
    paragraphs: ['파일에서 문장을 읽고 리스트에 담습니다. 파일을 열 수 없으면 예외 처리로 이유를 안내합니다.', '가운데의 ‘파일이 없을 때 보기’로 예외 처리 흐름을 확인해 보세요.'],
    takeaway: '모델에 전달할 입력을 준비하는 단계입니다.',
  },
  {
    title: '문장을 하나씩 분류하기', label: '모델 호출', aim: '반복문과 함수로 모델에 전달하기',
    paragraphs: ['모듈에서 모델 도구를 불러오고 분류 작업을 함수로 묶습니다. 반복문으로 리스트의 문장을 하나씩 함수에 전달합니다.'],
    takeaway: '긍정·부정을 판단하는 일은 모델이 맡습니다.',
  },
  {
    title: '원문과 결과를 함께 저장하기', label: '결과 저장', aim: '딕셔너리로 결과 정리하기',
    paragraphs: ['딕셔너리로 원문과 결과에 이름표를 붙입니다. 그래야 결과 파일을 열었을 때 어느 문장이 긍정이었는지 알 수 있습니다.'],
    takeaway: '자료를 읽고, 모델에 전달하고, 결과를 저장하는 일은 파이썬이 맡습니다.',
  },
  {
    title: 'AI 실습에 필요한 파이썬 기초', label: '필요한 기초', aim: 'AI 실습에 쓰이는 기초 여섯 가지 연결하기',
    paragraphs: [
      '긍정·부정을 판단하는 모델의 원리는 이후 AI 과정에서 배웁니다.',
      '가운데 그림의 이름표가 이 수업에서 배우는 리스트, 반복문, 딕셔너리, 모듈·함수, 파일, 예외 처리입니다.',
    ],
    takeaway: '지금은 그 모델에 줄 자료와 나온 결과를 다룰 준비를 하는 것입니다.',
  },
  {
    title: '조작이 익숙하면 새 게임에 빨리 적응합니다', label: '왜 먼저 배우나', aim: '기초를 먼저 익히는 이유 이해하기',
    paragraphs: [
      '예를 들어 FPS 게임을 많이 해 본 사람은 새 FPS 게임에서도 마우스로 조준하고 WASD로 움직이는 법을 따로 배우지 않습니다. 새 맵과 규칙에만 집중합니다.',
      '파이썬 기초가 그 조작법입니다. 게임을 하지 않는다면 새 스마트폰에서 뒤로 가기와 검색을 바로 찾는 경험을 떠올려 보세요.',
    ],
    takeaway: '파이썬 기초를 먼저 배우면, 기본 문법과 AI 개념을 한꺼번에 처음 배우는 부담을 줄이고 AI 실습 내용에 집중할 수 있습니다.',
  },
  {
    title: '익숙한 자료로 작은 실험부터', label: '작은 실험', aim: '지출 내역으로 기초를 연습하는 이유 알기',
    paragraphs: [
      '파이썬은 비교적 간결한 코드로 계산, 조건 처리, 반복을 실험할 수 있습니다. 금액 세 개 더하기에서 시작해 고르기, 파일 읽기, 결과 저장으로 이어갑니다.',
      '처음부터 AI 모델과 복잡한 데이터를 함께 다루면 배울 것이 한꺼번에 늘어나므로, 익숙한 지출 내역으로 먼저 연습합니다.',
    ],
    takeaway: '지출 합계 계산 자체는 AI가 아닙니다. 어떤 데이터를 넣고, 어떤 처리를 했고, 어떤 결과가 나왔는지 확인하는 기초를 연습합니다.',
  },
]

const expenseScenes: readonly ChapterScene[] = [
  {
    title: '먼저 결과를 정합니다', label: '원하는 결과', aim: '지출 정리 요청 구체화하기',
    paragraphs: ['매번 지출 파일을 열어 식비를 더하고 있습니다. AI에 합계를 요청하면, 어떤 자료와 규칙이 필요한지 물어볼 수 있습니다.', '가운데에서 규칙을 바꿔 합계가 어떻게 달라지는지 확인해 보세요.'],
    takeaway: '같은 파일도 어떤 규칙을 주느냐에 따라 결과가 달라집니다.',
  },
  {
    title: '판단이 필요한 규칙을 정합니다', label: '다섯 가지 규칙', aim: 'AI가 물어볼 다섯 가지 확인하기',
    paragraphs: ['계산 기간과 식비 범위를 정합니다. 환불과 빈칸을 어떻게 처리할지, 결과를 어디에 남길지도 선택합니다.'],
    takeaway: 'AI에게 각 선택의 영향을 설명해 달라고 할 수 있습니다.',
  },
  {
    title: '미입력 금액을 어떻게 처리할까요?', label: '미입력 처리', aim: '세 규칙의 결과 비교하기',
    paragraphs: ['0원은 금액이고, 미입력은 아직 모르는 상태입니다. 가운데에서 같은 자료에 세 규칙을 적용한 결과를 비교해 보세요.'],
    takeaway: '중간 집계와 최종 정산에 필요한 규칙은 다를 수 있습니다.',
  },
  {
    title: '규칙을 담아 AI에게 요청해요', label: 'AI에게 요청하기', aim: '규칙을 넣은 프롬프트로 결과 비교하기',
    paragraphs: ['규칙 없이 “식비 합계 구해 줘”라고만 하면 AI는 기간, 분류, 환불, 빈칸, 출력 방식을 스스로 정합니다. 그래도 답은 그럴듯해 보입니다.', '가운데에서 규칙을 하나씩 켜 보세요. 프롬프트에 문장이 붙고, AI가 대신 정한 것이 줄어들며 합계가 바뀝니다.'],
    takeaway: '답이 그럴듯해도 AI가 무엇을 가정했는지 확인해야 합니다. 규칙을 먼저 정해 프롬프트에 넣으면 원하는 결과를 받을 수 있습니다.',
  },
]

const mapScenes: readonly ChapterScene[] = [
  {
    title: '작은 계산부터 시작합니다', label: '계산·출력', aim: '실행·변수·연산 이해하기',
    paragraphs: ['카페 주문 금액을 계산해 화면에 표시합니다. 수량과 가격을 변수에 담고 연산자로 계산합니다.'],
    takeaway: '강의 01에서는 파이썬을 실행하고 결과를 출력합니다.',
  },
  {
    title: '여러 건의 지출을 정리합니다', label: '여러 건 처리', aim: '조건에 맞는 내역을 골라 반복 처리하기',
    paragraphs: ['여러 내역을 묶고, 식비인 항목만 골라 합산합니다. 같은 계산은 함수로 묶어 다시 씁니다.'],
    takeaway: '자료가 늘어나도 같은 규칙을 적용할 수 있습니다.',
  },
  {
    title: '파일을 다루고 오류에 대비합니다', label: '저장·오류 대응', aim: '파일 저장과 예외 대응까지 연결하기',
    paragraphs: ['파일로 자료를 읽고 결과를 저장합니다. 코드가 길어지면 역할별로 나누고, 파일이나 값에 문제가 생겼을 때 이유를 안내합니다.'],
    takeaway: '여기까지 익히면 AI 실습에서 입력 자료와 결과를 다룰 수 있습니다.',
  },
]

export function Lecture({ index, go }: { index: number; go: (index: number) => void }) {
  if (index === 1) return <ChapterFrame number={2} title={lessons[index].title} scenes={pythonScenes}
    stageTitles={['감정 분류 · 입력 준비', '감정 분류 · 모델 실행', '감정 분류 · 결과 정리', '감정 분류 · 필요한 기초', '왜 먼저 배우나 · 게임 조작에 비유', '지출 내역 · 작은 실험부터']}
    renderScene={step => <PythonScene step={step} />}
    nextChapter={() => go(2)} />

  if (index === 2) return <ChapterFrame number={3} title={lessons[index].title} scenes={expenseScenes}
    stageTitles={['지출 내역을 식비 합계로', 'AI가 물어볼 수 있는 것', '같은 자료에 세 규칙 적용하기', '규칙을 담아 AI에게 요청하기']}
    prompts={['이 폴더의 지출 내역을 모아서 식비 합계를 계산해 줘.', undefined, '식비 ' + won(rulesExample[0]) + '과 ' + won(rulesExample[1]) + ', 금액 미입력 1건']}
    renderScene={step => step === 3 ? <FitScene key="ask"><ExpensePromptScene /></FitScene> : <RulesScene step={step} />}
    nextChapter={() => go(3)} />

  return <ChapterFrame number={4} title={lessons[index].title} scenes={mapScenes}
    stageTitles={['강의 01~03 · 계산과 출력', '강의 04~08 · 여러 건 처리', '강의 09~11 · 저장과 오류 대응']}
    renderScene={step => <MapScene step={step} />} />
}
