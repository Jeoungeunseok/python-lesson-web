import { useId, useRef, useState, type ReactNode } from 'react'
import { chapters, chapterActions, chapterOneUrl, lessons, sourceUrl, won } from './course'

const descriptions = [
  '',
  'AI 실습에 필요한 자료 준비와 결과 정리에 파이썬 기초를 연결합니다.',
  '지출 내역을 예로 들어 입력 자료, 처리 규칙, 원하는 결과를 정해 봅니다.',
  '',
  '작은 계산부터 파일을 읽고 저장하는 프로그램까지 배우는 순서를 살펴봅니다.',
]

const sentimentWorkflow = [
  ['리스트', '분류할 문장을 한곳에 모아요.'],
  ['반복문', '같은 작업으로 문장을 하나씩 모델에 전달해요.'],
  ['딕셔너리', '원래 문장과 긍정·부정 결과를 짝지어요.'],
  ['모듈·함수', '모델 도구를 불러오고, 분류 과정을 다시 쓸 수 있게 묶어요.'],
  ['파일', '문장 자료를 읽고 결과를 저장해요.'],
  ['예외 처리', '파일을 읽지 못했을 때 상황을 알려주고 다음 행동을 정해요.'],
]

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
  return <article className="panel article lesson-text rules-lesson">
    <section>
      <h2>먼저 원하는 결과를 말합니다</h2>
      <p>폴더에 지출 파일이 여러 개 있어 매번 식비를 더하기 번거롭습니다. 그래서 AI에게 이렇게 요청합니다.</p>
      <blockquote>“이 폴더의 지출 내역을 모아서 식비 합계를 계산해 줘.”</blockquote>
      <ol className="recipe" aria-label="지출 정리 흐름"><li>지출 자료</li><li>처리 규칙</li><li>프로그램</li><li>결과</li></ol>
    </section>
    <section aria-labelledby="rules-results">
      <h2 id="rules-results">같은 자료라도 선택한 규칙에 따라 결과가 달라집니다</h2>
      <p>식비 {won(rulesExample[0])}과 {won(rulesExample[1])}, 금액 미입력 1건이 있습니다. 규칙을 눌러 어느 상황에 적절한지 확인해 보세요.</p>
      <div className="rules-comparison">{ruleMethods.map((rule, index) => <div className="rules-case" data-selected={policy === index} key={rule.name}>
        <button type="button" className="option" aria-pressed={policy === index} onClick={() => setPolicy(index)}>{rule.name}</button>
        <p>{rule.method}</p>
        <strong>{rule.result}</strong>
        {rule.note && <strong>{rule.note}</strong>}
        <p>{rule.effect}</p>
      </div>)}</div>
      <div className="rules-takeaway">
        <strong>0원은 금액이고, 미입력은 아직 모르는 상태입니다.</strong>
        <p>프로그래밍을 배우면 각 선택이 실제 결과에 어떻게 반영되는지 작은 실험으로 확인할 수 있습니다.</p>
        <p className="rules-feedback" role="status">{policy === null ? '업무 목적에 따라 어떤 규칙이 적절할지 골라 보세요.' : ruleMethods[policy].use}</p>
      </div>
    </section>
  </article>
}

export function Lecture({ index, go }: { index: number; go: (index: number) => void }) {
  return <>
    <main id="main" className="main-content">
      <div className="page-heading"><div><p className="eyebrow">강의 00 · AI와 코딩 <span>/</span> 챕터 0-{index + 1}</p><h1 tabIndex={-1}>{lessons[index].title}</h1><p>{descriptions[index]}</p></div></div>

      {index === 1 && <article className="panel article lesson-text">
        <section><h2>문장 감정 분류에서 파이썬이 하는 일</h2>
          <p>문장을 긍정·부정으로 분류하는 AI 모델을 쓴다고 해 볼게요. 문장을 준비해서 모델에 하나씩 전달하고, 어느 문장이 어떤 결과를 받았는지 정리하는 데 파이썬을 쓸 수 있어요.</p>
          <dl className="concept-grid">{sentimentWorkflow.map(([name, action]) => <div key={name}><dt>{name}</dt><dd>{action}</dd></div>)}</dl>
        </section>
        <section><h2>지출 계산으로 준비하기</h2>
          <p>처음에는 금액 몇 개를 더합니다. 그다음 식비만 골라 여러 건을 처리하고, 파일에서 내역을 읽어 결과를 저장해 봅니다. 지출 계산에서 연습한 데이터 처리는 나중에 AI 모델의 입력과 결과를 다룰 때 다시 사용합니다. 모델이 긍정과 부정을 판단하는 원리는 이후 AI 과정에서 배웁니다.</p>
        </section>
      </article>}

      {index === 2 && <ExpenseRules />}

      {index === 4 && <article className="panel article map lesson-text">
        <section><h2>지출 정리로 살펴보는 Chapter 1–11</h2>
          <p>첫 챕터에서는 카페 금액을 계산하고 출력합니다. 이후 항목을 골라 처리하고 파일에 저장하는 일을 한 단계씩 더합니다.</p>
          <ol>{chapters.map((chapter, i) => <li key={chapter}><div><strong>{chapter}</strong><span>{chapterActions[i]}</span></div></li>)}</ol>
        </section>
        <div className="actions">
          <LessonDetail label="과정이 끝나면">
            <p>합계와 평균을 계산하고, 조건에 맞는 자료를 골라 같은 규칙으로 처리합니다. 파일에서 자료를 읽고 결과를 저장해 봅니다.</p>
            <p>오류가 나면 메시지에서 위치와 이유를 찾아 AI에게 필요한 정보를 전달합니다. 이후 AI 과정에서는 이 기초를 사용해 입력 자료를 준비하고 모델의 결과를 정리합니다.</p>
          </LessonDetail>
          <a href={chapterOneUrl} className="quiet" target="_blank" rel="noreferrer">Chapter 1 교안 열기</a>
        </div>
      </article>}

      <nav className="problem-nav" aria-label="챕터 이동">
        {index > 0 && <button className="quiet" onClick={() => go(index === 4 ? 2 : index - 1)}>이전 챕터</button>}
        {index < lessons.length - 1 && <button className="primary" onClick={() => go(index === 2 ? 4 : index + 1)}>{lessons[index === 2 ? 4 : index + 1].title}</button>}
      </nav>
    </main>
    <aside className="right-rail" aria-label="챕터 안내">
      {index === 2
        ? <section className="panel guide rules-guide">
          <h2>AI가 물어볼 수 있는 것</h2>
          <dl className="decision-list">{expenseQuestions.map(([name, question]) => <div key={name}><dt>{name}</dt><dd>{question}</dd></div>)}</dl>
          <p>AI가 “금액이 없는 행을 0원으로 처리할까요?”라고 제안하면, 다른 방법과 각각의 영향도 물어보세요.</p>
          <LessonDetail label="AI와 함께 생각해 보기"><blockquote>{aiPrompt}</blockquote><p>질문에 하나씩 답하며 원하는 작업을 구체화해 보세요.</p></LessonDetail>
        </section>
        : <section className="panel guide"><h2>살펴볼 내용</h2><p>{descriptions[index]}</p></section>}
      <section className="panel"><h2>수업 자료</h2><a className="text-link" href={sourceUrl} target="_blank" rel="noreferrer">강의 00 원본 교안</a></section>
    </aside>
  </>
}
