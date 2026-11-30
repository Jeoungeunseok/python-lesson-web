import { useId, useRef, useState, type ReactNode } from 'react'
import { chapters, chapterActions, chapterOneUrl, lessons, missingPolicies, sourceUrl, won } from './course'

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
  ['환불', '환불을 합계에서 빼려면 어떻게 처리할까요?'],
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

export function Lecture({ index, go }: { index: number; go: (index: number) => void }) {
  const [policy, setPolicy] = useState<number | null>(null)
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

      {index === 2 && <article className="panel article lesson-text">
        <section><h2>“지출 내역을 정리해 줘”에서 시작하기</h2>
          <ol className="recipe" aria-label="지출 정리 흐름"><li>지출 자료</li><li>처리 규칙</li><li>프로그램 실행</li><li>결과 확인</li></ol>
          <dl className="decision-list">{expenseQuestions.map(([name, question]) => <div key={name}><dt>{name}</dt><dd>{question}</dd></div>)}</dl>
        </section>
        <section><h2>금액이 빈 식비 내역은 어떻게 할까요?</h2>
          <p>적힌 식비는 {won(23000)}이고, 금액이 빠진 항목이 하나 있습니다. 처리 규칙을 골라 계산과 안내가 어떻게 바뀌는지 확인하세요.</p>
          <div className="options">{missingPolicies.map((option, i) => <button type="button" className={policy === i ? 'option chosen' : 'option'} aria-pressed={policy === i} key={option.name} onClick={() => setPolicy(i)}>{option.name}</button>)}</div>
          {policy !== null && <div className="hint" role="status"><strong>{policy === 2 ? '합계 보류' : won(23000)}</strong><p>{missingPolicies[policy].outcome}</p></div>}
        </section>
        <div><LessonDetail label="AI와 함께 생각해 보기"><blockquote>{aiPrompt}</blockquote><p>질문에 하나씩 답하며 원하는 작업을 구체화해 보세요.</p></LessonDetail></div>
      </article>}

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
        {index > 0 && <button className="quiet" onClick={() => go(index - 1)}>이전 챕터</button>}
        {index < lessons.length - 1 && <button className="primary" onClick={() => go(index + 1)}>{lessons[index + 1].title}</button>}
      </nav>
    </main>
    <aside className="right-rail" aria-label="챕터 안내">
      <section className="panel guide"><h2>살펴볼 내용</h2><p>{descriptions[index]}</p>{index !== 4 && <button className="quiet" onClick={() => go(3)}>카페 영수증 실험 열기</button>}</section>
      <section className="panel"><h2>수업 자료</h2><a className="text-link" href={sourceUrl} target="_blank" rel="noreferrer">강의 00 원본 교안</a></section>
    </aside>
  </>
}
