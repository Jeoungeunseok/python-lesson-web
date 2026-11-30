import { useState } from 'react'
import { chapters, chapterActions, chapterOneUrl, lessons, missingPolicies, sourceUrl, won } from './course'

const descriptions = [
  '원하는 작업을 입력 자료, 처리 규칙, 결과로 나눠 봅니다.',
  'AI 실습의 어느 부분에 파이썬 기초가 쓰이는지 살펴봅니다.',
  '같은 지출 내역도 빈 금액을 처리하는 방법에 따라 결과가 달라집니다.',
  '',
  '작은 계산부터 파일을 처리하는 프로그램까지, 배우는 순서를 확인합니다.',
]

export function Lecture({ index, go }: { index: number; go: (index: number) => void }) {
  const [policy, setPolicy] = useState<number | null>(null)
  return <>
    <main id="main" className="main-content">
      <div className="page-heading"><div><p className="eyebrow">Chapter 0 <span>/</span> 강의</p><h1 tabIndex={-1}>{lessons[index].title}</h1><p>{descriptions[index]}</p></div></div>
      {index === 0 && <article className="panel article">
        <h2>식비 합계를 계산해 줘</h2>
        <p>AI는 지출 내역을 모아 합계를 구하는 코드를 작성하고 실행을 도울 수 있어요. 먼저 어떤 내역을 쓰고, 어떤 규칙으로 계산하고, 결과를 어디에 보여줄지 알려주세요.</p>
        <div className="concept-grid"><section><h3>자료</h3><p>카페, 점심, 버스 이용 내역을 준비해요.</p></section><section><h3>처리 규칙</h3><p>식비를 고르고, 환불은 한 번만 빼요.</p></section><section><h3>결과</h3><p>식비 합계를 보면서 예상과 맞는지 확인해요.</p></section></div>
        <details><summary>AI에게 먼저 물어보기</summary><p>“식비 합계를 계산하고 싶어요. 코드를 쓰기 전에 어떤 자료가 필요하고 어떤 규칙을 정해야 하는지 질문해 주세요.”</p></details>
      </article>}
      {index === 1 && <article className="panel article">
        <h2>문장 감정 분류에서 파이썬이 하는 일</h2>
        <p>AI 모델로 문장을 긍정과 부정으로 나누려면 입력을 준비하고, 문장을 보내고, 결과를 정리해야 해요.</p>
        <div className="concept-grid"><section><h3>리스트</h3><p>여러 문장을 한곳에 모아요.</p></section><section><h3>반복문</h3><p>같은 작업으로 문장을 하나씩 처리해요.</p></section><section><h3>딕셔너리</h3><p>원래 문장과 분류 결과를 짝지어요.</p></section></div>
        <p>파일에서 자료를 가져오고 저장하는 방법과, 파일이 없을 때 대응하는 방법도 차례로 배워요.</p>
      </article>}
      {index === 2 && <article className="panel article">
        <h2>금액이 빈 식비 내역 한 건</h2>
        <p>기록된 식비는 {won(23000)}이에요. 금액이 빠진 내역을 어떻게 처리할지 골라 보세요.</p>
        <div className="options">{missingPolicies.map((option, i) => <button type="button" className={policy === i ? 'option chosen' : 'option'} aria-pressed={policy === i} key={option.name} onClick={() => setPolicy(i)}>{option.name}</button>)}</div>
        {policy !== null && <div className="hint" role="status"><strong>{policy === 2 ? '합계 보류' : won(23000)}</strong><p>{missingPolicies[policy].outcome}</p></div>}
      </article>}
      {index === 4 && <article className="panel article map">
        <h2>앞으로 할 일</h2>
        <ol>{chapters.map((chapter, i) => <li key={chapter}><div><strong>{chapter}</strong><span>{chapterActions[i]}</span></div></li>)}</ol>
        <a href={chapterOneUrl} className="text-link" target="_blank" rel="noreferrer">Chapter 1 교안 열기</a>
      </article>}
      <nav className="problem-nav" aria-label="강의 이동">
        {index > 0 && <button className="quiet" onClick={() => go(index - 1)}>이전 강의</button>}
        {index < lessons.length - 1 && <button className="primary" onClick={() => go(index + 1)}>{lessons[index + 1].title}</button>}
      </nav>
    </main>
    <aside className="right-rail" aria-label="강의 안내">
      <section className="panel guide"><h2>살펴볼 내용</h2><p>{descriptions[index]}</p>{index !== 4 && <p>이어지는 카페 영수증 실험에서 자료나 규칙을 하나씩 바꿔 보세요.</p>}</section>
      <section className="panel"><h2>수업 자료</h2><a className="text-link" href={sourceUrl} target="_blank" rel="noreferrer">Chapter 0 원본 교안</a></section>
    </aside>
  </>
}
