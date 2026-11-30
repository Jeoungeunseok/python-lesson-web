import { Fragment, useId, useRef, useState, type ReactNode } from 'react'
import { chapters, chapterActions, chapterOneUrl, lessons, won } from './course'

import { ChapterFrame, SceneArrow, SceneCard, type ChapterScene } from './IntroLesson'

const expenseQuestions = [
  ['기간', '어느 날부터 어느 날까지 계산할까요?'],
  ['분류', '어떤 내역을 식비에 포함할까요?'],
  ['환불', '환불 내역은 합계에서 뺄까요?'],
  ['누락', '금액이 비어 있으면 어떻게 할까요?'],
  ['출력', '합계를 화면에 보여줄까요, 파일로 저장할까요?'],
]

const aiPrompt = '지출 내역에서 식비 합계를 계산하고 싶어요. 코드를 쓰기 전에 어떤 자료가 필요하고 어떤 처리 규칙을 정해야 하는지 질문해 주세요. 처음 배우는 사람이 이해할 수 있게 설명해 주세요.'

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

const rulesExample = [8000, 12000]
const recordedTotal = won(rulesExample.reduce((total, amount) => total + amount, 0))
const ruleMethods = [
  {
    name: '0원으로 처리',
    method: '8,000 + 12,000 + 0',
    result: '합계 ' + recordedTotal,
    effect: '계산을 마칩니다. 실제 지출이 있었다면 합계가 작아질 수 있습니다.',
    use: '빈칸을 0원으로 취급하기로 이미 합의했다면 적용할 수 있습니다.',
  },
  {
    name: '누락 따로 표시',
    method: '입력된 금액만 합산',
    result: '확인된 합계 ' + recordedTotal,
    note: '확인 필요 1건',
    effect: '기록된 금액은 먼저 보여주고, 전체 합계는 아직 확정되지 않았음을 알립니다.',
    use: '지금까지 확인한 합계가 필요하고 누락 내역은 따로 확인할 수 있을 때 적절합니다.',
  },
  {
    name: '계산 보류',
    method: '누락 금액을 먼저 확인',
    result: '최종 합계 보류',
    effect: '빠진 금액을 채운 뒤 계산합니다. 합계를 확정할 때까지 기다려야 합니다.',
    use: '최종 정산처럼 누락 없이 정확한 금액이 필요할 때 적절합니다.',
  },
]

function ExpenseRules() {
  const [policy, setPolicy] = useState<number | null>(null)
  return <>
    <div className="rules-comparison">{ruleMethods.map((rule, index) => <div className="rules-case" data-selected={policy === index} key={rule.name}>
      <button type="button" className="option" aria-pressed={policy === index} onClick={() => setPolicy(index)}>{rule.name}</button>
      <p>{rule.method}</p>
      <strong>{rule.result}</strong>
      {rule.note && <strong>{rule.note}</strong>}
      <p>{rule.effect}</p>
    </div>)}</div>
    <div className="rules-takeaway"><p className="rules-feedback" role="status">{policy === null ? '규칙을 골라 어떤 상황에 맞는지 확인해 보세요.' : ruleMethods[policy].use}</p></div>
  </>
}

const pythonScenes: readonly ChapterScene[] = [
  {
    title: '모델에 넣을 문장 준비하기', aim: '파일에서 읽어 리스트에 담기',
    paragraphs: ['파일에서 문장을 읽고 리스트에 담습니다. 파일을 열 수 없으면 예외 처리로 이유를 안내합니다.'],
    takeaway: '모델에 전달할 입력을 준비하는 단계입니다.',
  },
  {
    title: '문장을 하나씩 분류하기', aim: '반복문과 함수로 모델에 전달하기',
    paragraphs: ['모듈에서 모델 도구를 불러오고 분류 작업을 함수로 묶습니다. 반복문으로 리스트의 문장을 하나씩 함수에 전달합니다.'],
    takeaway: '긍정·부정을 판단하는 일은 모델이 맡습니다.',
  },
  {
    title: '원문과 결과를 함께 저장하기', aim: '딕셔너리로 결과 정리하기',
    paragraphs: ['딕셔너리로 원문과 결과에 이름표를 붙입니다. 그래야 결과 파일을 열었을 때 어느 문장이 긍정이었는지 알 수 있습니다.'],
    takeaway: '지출 정리에서도 자료를 읽고, 처리하고, 결과를 저장합니다.',
  },
]

const expenseScenes: readonly ChapterScene[] = [
  {
    title: '먼저 결과를 정합니다', aim: '지출 정리 요청 구체화하기',
    paragraphs: ['매번 지출 파일을 열어 식비를 더하고 있습니다. AI에 합계를 요청하면, 어떤 자료와 규칙이 필요한지 물어볼 수 있습니다.'],
    takeaway: '같은 파일도 어떤 규칙을 주느냐에 따라 결과가 달라집니다.',
  },
  {
    title: '판단이 필요한 규칙을 정합니다', aim: 'AI가 물어볼 다섯 가지 확인하기',
    paragraphs: ['계산 기간과 식비 범위를 정합니다. 환불과 빈칸을 어떻게 처리할지, 결과를 어디에 남길지도 선택합니다.'],
    takeaway: 'AI에게 각 선택의 영향을 설명해 달라고 할 수 있습니다.',
  },
  {
    title: '미입력 금액을 어떻게 처리할까요?', aim: '세 규칙의 결과 비교하기',
    paragraphs: ['0원은 금액이고, 미입력은 아직 모르는 상태입니다. 가운데에서 같은 자료에 세 규칙을 적용한 결과를 비교해 보세요.'],
    takeaway: '중간 집계와 최종 정산에 필요한 규칙은 다를 수 있습니다.',
  },
]

const mapScenes: readonly ChapterScene[] = [
  {
    title: '작은 계산부터 시작합니다', aim: '실행·변수·연산 이해하기',
    paragraphs: ['카페 주문 금액을 계산해 화면에 표시합니다. 수량과 가격을 변수에 담고 연산자로 계산합니다.'],
    takeaway: '강의 01에서는 파이썬을 실행하고 결과를 출력합니다.',
  },
  {
    title: '여러 건의 지출을 정리합니다', aim: '조건에 맞는 내역을 골라 반복 처리하기',
    paragraphs: ['여러 내역을 묶고, 식비인 항목만 골라 합산합니다. 같은 계산은 함수로 묶어 다시 씁니다.'],
    takeaway: '자료가 늘어나도 같은 규칙을 적용할 수 있습니다.',
  },
  {
    title: '파일을 다루고 오류에 대비합니다', aim: '파일 저장과 예외 대응까지 연결하기',
    paragraphs: ['파일로 자료를 읽고 결과를 저장합니다. 코드가 길어지면 역할별로 나누고, 파일이나 값에 문제가 생겼을 때 이유를 안내합니다.'],
    takeaway: '여기까지 익히면 AI 실습에서 입력 자료와 결과를 다룰 수 있습니다.',
  },
]

function PythonExample({ step }: { step: number }) {
  const examples = [
    [['파일', '“배송이 빨랐어요.”'], ['예외 처리', '파일을 읽을 수 있는지 확인'], ['리스트', '분류할 문장 모으기']],
    [['반복문', '리스트에서 문장을 한 개씩 꺼내기'], ['모듈·함수', 'AI 모델에 문장 전달'], ['모델 결과', '배송이 빨랐어요 → 긍정']],
    [['입력 문장', '“배송이 빨랐어요.”'], ['딕셔너리', '문장과 결과를 짝짓기'], ['파일', '“배송이 빨랐어요.” · 긍정']],
  ]
  const icons = ['file', 'terminal', 'list'] as const
  return <div className="intro-animation">
    {examples[step].map(([title, detail], index) => <Fragment key={title}>
      {index > 0 && <SceneArrow />}
      <SceneCard title={title} icon={icons[index]}><p>{detail}</p></SceneCard>
    </Fragment>)}
  </div>
}

const mapGroups = [[0, 3], [3, 8], [8, 11]]

export function Lecture({ index, go }: { index: number; go: (index: number) => void }) {
  if (index === 1) return <ChapterFrame number={2} title={lessons[index].title} scenes={pythonScenes}
    stageTitles={['감정 분류 · 입력 준비', '감정 분류 · 모델 실행', '감정 분류 · 결과 정리']}
    renderScene={step => <PythonExample step={step} />} nextChapter={() => go(2)} />

  if (index === 2) return <ChapterFrame number={3} title={lessons[index].title} scenes={expenseScenes}
    stageTitles={['지출 내역을 식비 합계로', 'AI가 물어볼 수 있는 것', '같은 자료에 세 규칙 적용하기']}
    prompts={['이 폴더의 지출 내역을 모아서 식비 합계를 계산해 줘.', undefined, '식비 ' + won(rulesExample[0]) + '과 ' + won(rulesExample[1]) + ', 금액 미입력 1건']}
    renderScene={step => {
      if (step === 1) return <>
        <dl className="chapter-question-grid">{expenseQuestions.map(([name, question]) => <div className="scene-item" key={name}><dt>{name}</dt><dd>{question}</dd></div>)}</dl>
        <div className="intro-resources"><LessonDetail label="AI와 함께 생각해 보기"><p>{aiPrompt}</p></LessonDetail></div>
      </>
      if (step === 2) return <ExpenseRules />
      return <div className="intro-animation">
        <SceneCard title="지출 파일" icon="file"><p>여러 파일에서 내역을 읽어요.</p></SceneCard>
        <SceneArrow />
        <SceneCard title="처리 규칙" icon="fork"><p>프로그램이 식비를 골라 더해요.</p></SceneCard>
        <SceneArrow />
        <SceneCard title="식비 합계" icon="calculator"><p>정해 둔 규칙대로 결과를 보여줘요.</p></SceneCard>
      </div>
    }} nextChapter={() => go(4)} />

  return <ChapterFrame number={4} title={lessons[index].title} scenes={mapScenes}
    stageTitles={['강의 01~03 · 계산과 출력', '강의 04~08 · 여러 건 처리', '강의 09~11 · 저장과 오류 대응']}
    renderScene={step => {
      const [start, end] = mapGroups[step]
      return <ol className="chapter-map-grid" start={start + 1}>
        {chapters.slice(start, end).map((chapter, i) => <li className="scene-item" key={chapter}><strong>{chapter}</strong><p>{chapterActions[start + i]}</p></li>)}
      </ol>
    }} nextHref={chapterOneUrl} />
}
