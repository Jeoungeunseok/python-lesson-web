import { useState } from 'react'
import { chapters, chapterActions, chapterOneUrl, lessons, missingPolicies, sourceUrl, won } from './course'

const descriptions = [
  'AI가 맡을 수 있는 일과 내가 정해야 하는 일을 구분해 봅니다.',
  'AI 실습에 필요한 자료 준비와 결과 정리에 파이썬 기초를 연결합니다.',
  '지출 내역을 예로 들어 입력 자료, 처리 규칙, 원하는 결과를 정해 봅니다.',
  '',
  '작은 계산부터 파일을 읽고 저장하는 프로그램까지 배우는 순서를 살펴봅니다.',
]

const chapterGoals = [
  'AI가 코드를 작성하고 실행하는 시대에 사람이 정할 일을 설명하기',
  '리스트·반복문·파일이 실제 AI 실습의 어디에 쓰이는지 찾기',
  '지출 정리 사례와 Chapter 1–11의 학습 흐름 연결하기',
  '예상 → 실행 → 변경 → 이유 설명 순서 익히기',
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

export function Lecture({ index, go }: { index: number; go: (index: number) => void }) {
  const [policy, setPolicy] = useState<number | null>(null)
  return <>
    <main id="main" className="main-content">
      <div className="page-heading"><div><p className="eyebrow">Chapter 0 <span>/</span> 0-{index + 1}</p><h1 tabIndex={-1}>{index === 0 ? 'AI가 코드를 다 짜주지 않나요?' : lessons[index].title}</h1><p>{descriptions[index]}</p></div></div>

      {index === 0 && <article className="panel article lesson-text">
        <section><h2>이 챕터에서 배울 내용</h2>
          <ul className="lesson-list-notes">{chapterGoals.map(goal => <li key={goal}>{goal}</li>)}</ul>
        </section>
        <section><h2>AI에게 어디까지 맡길 수 있을까요?</h2>
          <blockquote>폴더에 있는 지출 내역을 모아서 항목별 합계를 계산해 줘.</blockquote>
          <ol className="recipe intro-flow" aria-label="AI와 프로그램을 만드는 순서"><li>자료 준비</li><li>규칙 설명</li><li>실행·수정</li><li>결과 검증</li></ol>
          <p>AI는 코드를 작성하고 환경이 갖춰져 있으면 실행, 오류 수정, 테스트까지 할 수 있어요. 사람이 정할 일은 <strong>어떤 결과를 원하고, 그 결과가 맞는지 어떻게 확인할지</strong>예요.</p>
          <p>교안에 소개된 OpenAI 사례에서도 엔지니어가 도구를 쓸 환경과 검증 방법을 먼저 설계했어요. 코드가 빠르게 늘어도 원하는 결과를 얻으려면 입력과 규칙, 테스트 기준이 필요합니다.</p>
          <details><summary>교안에서 소개한 사례와 조사 읽기</summary>
            <p>Faros 자료는 코드 변경량과 검토에 걸린 시간 등을 관찰한 결과예요. Stack Overflow 자료는 개발자가 경험한 불편을 묻는 설문이에요. 개별 업무의 결과를 판단할 때는 각 자료가 무엇을 측정했는지 함께 확인합니다.</p>
            <ul className="lesson-list-notes">
              <li><a className="text-link" href="https://openai.com/index/harness-engineering/" target="_blank" rel="noreferrer">OpenAI의 개발 사례</a></li>
              <li><a className="text-link" href="https://www.faros.ai/blog/ai-software-engineering" target="_blank" rel="noreferrer">Faros의 개발 흐름 관찰 자료</a></li>
              <li><a className="text-link" href="https://survey.stackoverflow.co/2025/ai" target="_blank" rel="noreferrer">Stack Overflow 개발자 설문</a></li>
            </ul>
          </details>
        </section>
      </article>}

      {index === 1 && <article className="panel article lesson-text">
        <section><h2>문장 감정 분류에서 파이썬이 하는 일</h2>
          <p>문장을 긍정·부정으로 분류하는 AI 모델을 쓴다고 해 볼게요. 문장을 준비해서 모델에 하나씩 전달하고, 어느 문장이 어떤 결과를 받았는지 정리하는 데 파이썬을 쓸 수 있어요.</p>
          <dl className="concept-grid">{sentimentWorkflow.map(([name, action]) => <div key={name}><dt>{name}</dt><dd>{action}</dd></div>)}</dl>
        </section>
        <section><h2>지출 계산으로 준비하기</h2>
          <p>처음에는 금액 몇 개를 더합니다. 그다음 식비만 골라 여러 건을 처리하고, 파일에서 내역을 읽어 결과를 저장해 봅니다. 이 순서는 나중에 AI 모델의 입력과 결과를 다룰 때도 이어집니다.</p>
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
        <details><summary>AI에게 처리 규칙부터 질문해 달라고 요청하기</summary><blockquote>{aiPrompt}</blockquote></details>
      </article>}

      {index === 4 && <article className="panel article map lesson-text">
        <section><h2>지출 정리로 살펴보는 Chapter 1–11</h2>
          <p>첫 챕터에서는 카페 금액을 계산하고 출력합니다. 이후 항목을 골라 처리하고 파일에 저장하는 일을 한 단계씩 더합니다.</p>
          <ol>{chapters.map((chapter, i) => <li key={chapter}><div><strong>{chapter}</strong><span>{chapterActions[i]}</span></div></li>)}</ol>
        </section>
        <section><h2>과정이 끝나면 할 수 있는 일</h2>
          <ul className="lesson-list-notes"><li>여러 값의 합계와 평균을 계산하기</li><li>조건에 맞는 자료를 골라 같은 규칙으로 처리하기</li><li>파일에서 자료를 읽고 결과를 저장하기</li><li>오류 메시지의 위치와 이유를 확인해 AI에게 필요한 정보를 전달하기</li></ul>
        </section>
        <section><h2>다음은 첫 파이썬 실행</h2>
          <p>실행 환경을 준비한 뒤 카페 금액을 계산해 영수증처럼 표시합니다.</p>
          <a href={chapterOneUrl} className="text-link" target="_blank" rel="noreferrer">Chapter 1 교안 열기</a>
        </section>
      </article>}

      <nav className="problem-nav" aria-label="강의 이동">
        {index > 0 && <button className="quiet" onClick={() => go(index - 1)}>이전 강의</button>}
        {index < lessons.length - 1 && <button className="primary" onClick={() => go(index + 1)}>{lessons[index + 1].title}</button>}
      </nav>
    </main>
    <aside className="right-rail" aria-label="강의 안내">
      <section className="panel guide"><h2>살펴볼 내용</h2><p>{descriptions[index]}</p>{index !== 4 && <button className="quiet" onClick={() => go(3)}>카페 영수증 실험 열기</button>}</section>
      <section className="panel"><h2>수업 자료</h2><a className="text-link" href={sourceUrl} target="_blank" rel="noreferrer">Chapter 0 원본 교안</a></section>
    </aside>
  </>
}
