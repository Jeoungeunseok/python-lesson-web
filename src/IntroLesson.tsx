import { useState } from 'react'
import { LessonDetail } from './Lecture'
import { expenses, expenseSum, foodSum, sourceUrl, won } from './course'
import { Icon, type IconName } from './icons'

const scenes = [
  {
    title: '지출 파일이 보고서가 되기까지',
    aim: 'AI가 맡을 수 있는 작업 살펴보기',
    description: '매달 영수증을 정리한다고 생각해 보세요. 지출 파일과 원하는 결과를 알려주면 AI는 파일을 읽고 항목별로 합산하는 코드를 만들 수 있어요.',
    takeaway: '실행 환경이 갖춰지면 AI가 작성한 코드를 직접 실행하고 결과도 확인할 수 있어요.',
  },
  {
    title: '실행 중에 오류가 나면',
    aim: '수정하고 다시 실행하는 과정 이해하기',
    description: '금액 칸에 “14,000원”이라고 적혀 있으면 숫자로 바로 읽을 수 없어요. AI는 오류 메시지를 보고 쉼표와 “원”을 제거한 뒤 다시 계산하도록 코드를 고칠 수 있어요.',
    takeaway: '고친 코드를 다시 실행하고, 같은 입력에서도 기대한 결과가 나오는지 테스트해요.',
  },
  {
    title: '계산이 끝났다면 무엇을 확인할까요?',
    aim: '원하는 결과와 검증 기준 정하기',
    description: '전체 지출을 더하면 24,500원이에요. 내가 요청한 게 식비 합계라면 버스비를 빼고 23,000원이 나와야 해요. 어떤 금액이 맞는지는 처음 정한 조건에 달려 있어요.',
    takeaway: '원하는 결과, 적용할 규칙, 맞는 결과를 확인할 기준을 구체적으로 정해요.',
  },
] as const

const chapterGoals = [
  'AI 시대에 달라진 프로그램 개발 방식 이해하기',
  '파이썬 기초가 AI 실습에 쓰이는 곳 찾기',
  '지출 정리 사례와 Chapter 1~11의 학습 흐름 연결하기',
  '예상 → 실행 → 변경 → 이유 설명의 실습 순서 익히기',
]

function SceneCard({ icon, title, children }: { icon: IconName; title: string; children: React.ReactNode }) {
  return <div className="intro-card">
    <div className="intro-card-title"><span><Icon name={icon} size={20} /></span><h3>{title}</h3></div>
    <div className="intro-card-body">{children}</div>
  </div>
}

function SceneArrow() {
  return <div className="intro-arrow" aria-hidden="true"><Icon name="arrow" size={19} /></div>
}

function Research() {
  return <LessonDetail label="개발 사례·조사">
    <h3>OpenAI 내부 제품 개발 사례</h3>
    <p>숙련된 엔지니어 팀이 실행 환경과 검증 체계를 설계했습니다. 팀은 사람이 직접 코드를 작성하지 않았고, 검토도 대부분 에이전트가 맡았다고 보고했습니다.</p>
    <h3>산출량과 리뷰에 걸린 시간</h3>
    <dl className="research-grid">
      <div><dt>Faros · 병합한 PR</dt><dd>98% 더 많음</dd></div>
      <div><dt>Faros · PR 리뷰 시간</dt><dd>91% 더 길었음</dd></div>
      <div><dt>Stack Overflow · 거의 맞는 답에 불편</dt><dd>66%</dd></div>
      <div><dt>Stack Overflow · 디버깅에 더 오래 걸림</dt><dd>45%</dd></div>
    </dl>
    <p>PR은 변경을 팀 코드에 합치도록 요청하는 단위입니다. Faros는 AI 도입률이 높은 팀에서 관찰한 상관관계를 보고했습니다. 리뷰 시간에는 대기 시간도 포함될 수 있고 당시에는 자동완성 중심의 사용이 많았습니다.</p>
    <p>Stack Overflow 수치는 개발자가 보고한 경험입니다. 두 자료를 바탕으로 결과를 확인하는 과정까지 설계해야 하는 이유를 살펴봅니다.</p>
    <ul className="lesson-list-notes">
      <li><a className="text-link" href="https://openai.com/index/harness-engineering/" target="_blank" rel="noreferrer">OpenAI 개발 사례 (2026)</a></li>
      <li><a className="text-link" href="https://www.faros.ai/blog/ai-software-engineering" target="_blank" rel="noreferrer">Faros 관찰 자료 (2025)</a></li>
      <li><a className="text-link" href="https://survey.stackoverflow.co/2025/ai" target="_blank" rel="noreferrer">Stack Overflow 개발자 설문 (2025)</a></li>
    </ul>
  </LessonDetail>
}

export function IntroLesson({ nextLesson, completed, markCompleted }: {
  nextLesson: () => void
  completed: (id: string) => boolean
  markCompleted: (id: string) => void
}) {
  const [step, setStep] = useState(0)
  const [sequence, setSequence] = useState(0)
  const [paused, setPaused] = useState(false)
  const scene = scenes[step]
  const last = step === scenes.length - 1

  function changeStep(next: number) {
    setStep(next)
    setSequence(value => value + 1)
    setPaused(false)
  }

  function advance() {
    markCompleted('intro-' + step)
    if (last) nextLesson()
    else changeStep(step + 1)
  }

  return <>
    <main id="main" className="main-content intro-lesson">
      <div className="page-heading"><div>
        <p className="eyebrow">Chapter 0 <span>/</span> 0-1</p>
        <h1 tabIndex={-1}>AI가 코드를 다 짜주지 않나요?</h1>
      </div></div>
      <section className="intro-stage" aria-label="지출 정리 예제">
        <div className="intro-toolbar">
          <h2>지출 내역 정리하기</h2>
          <div className="transport">
            <button type="button" className="quiet" onClick={() => changeStep(step)}><Icon name="replay" size={16} /> 다시 보기</button>
            <button type="button" className="quiet" onClick={() => setPaused(value => !value)}><Icon name={paused ? 'play' : 'pause'} size={16} /> {paused ? '재생' : '일시정지'}</button>
          </div>
        </div>
        <div className="intro-request">
          <span>{step === 0 ? '요청' : step === 1 ? '입력값' : '확인 기준'}</span>
          <p>{step === 0 ? '이 폴더의 지출 파일을 모아 항목별 합계를 계산해 줘.' : step === 1 ? '금액 칸에 “14,000원”이라고 적혀 있어요.' : '식비만 더하고 교통비는 제외해 줘.'}</p>
        </div>
        <div className={'intro-animation' + (paused ? ' intro-paused' : '')} key={sequence}>
          {step === 0 && <>
            <SceneCard icon="file" title="지출 파일">
              {expenses.map(({ name, amount }) => <div className="ledger-row" key={name}><span>{name}</span><strong>{won(amount)}</strong></div>)}
            </SceneCard>
            <SceneArrow />
            <SceneCard icon="terminal" title="AI가 만든 코드">
              <ol><li>파일 읽기</li><li>항목별로 묶기</li><li>금액 더하기</li></ol>
            </SceneCard>
            <SceneArrow />
            <SceneCard icon="calculator" title="지출 보고서">
              <div className="ledger-row"><span>식비</span><strong>{won(foodSum)}</strong></div>
              <div className="ledger-row"><span>교통비</span><strong>{won(expenseSum - foodSum)}</strong></div>
            </SceneCard>
          </>}
          {step === 1 && <>
            <SceneCard icon="file" title="실행 오류"><code>14,000원</code><p className="intro-error">숫자로 읽을 수 없어요</p></SceneCard>
            <SceneArrow />
            <SceneCard icon="terminal" title="코드 수정"><p>쉼표와 ‘원’ 제거</p><code>14000</code></SceneCard>
            <SceneArrow />
            <SceneCard icon="check" title="다시 실행"><p>카페 금액 읽기 성공</p><strong>{won(expenses[0].amount)}</strong></SceneCard>
          </>}
          {step === 2 && <>
            <SceneCard icon="calculator" title="전체 지출"><strong>{won(expenseSum)}</strong><p>카페 + 점심 + 버스</p></SceneCard>
            <SceneArrow />
            <SceneCard icon="fork" title="식비 규칙"><p>카페와 점심 포함</p><p>교통비인 버스는 제외</p></SceneCard>
            <SceneArrow />
            <SceneCard icon="check" title="기대한 결과"><strong>{won(foodSum)}</strong><p>카페 + 점심</p></SceneCard>
          </>}
        </div>
      </section>
      <div className="intro-resources">
        <LessonDetail label="챕터 전체 목표"><ul className="lesson-list-notes">{chapterGoals.map(goal => <li key={goal}>{goal}</li>)}</ul></LessonDetail>
        <Research />
        <a className="text-link" href={sourceUrl} target="_blank" rel="noreferrer">원본 교안</a>
      </div>
    </main>
    <aside className="right-rail intro-rail" aria-label="현재 장면 설명">
      <section className="panel intro-guide">
        <div aria-live="polite" aria-atomic="true">
          <p className="eyebrow">{step + 1} / {scenes.length}단계</p>
          <h2>{scene.title}</h2>
          <p>{scene.description}</p>
          <div className="intro-takeaway"><Icon name="check" size={17} /><p>{scene.takeaway}</p></div>
        </div>
        <nav className="intro-controls" aria-label="현재 강의 장면 이동">
          <button type="button" className="quiet" disabled={step === 0} onClick={() => changeStep(step - 1)}>이전</button>
          <button type="button" className="primary" onClick={advance}>{last ? '다음 강의 · 왜 파이썬인가요?' : '다음 장면'}<Icon name="arrow" size={16} /></button>
        </nav>
      </section>
      <section className="panel">
        <h2>배울 내용</h2>
        <ul className="checklist intro-checklist">
          {scenes.map(({ aim }, index) => {
            const done = completed('intro-' + index)
            return <li key={aim} aria-current={index === step ? 'step' : undefined}>
              <span className={'checkmark' + (done ? ' checked' : '')} aria-hidden="true">{done && <Icon name="check" size={14} />}</span>
              <span><span className="sr-only">{done ? '완료. ' : ''}</span>{aim}</span>
            </li>
          })}
        </ul>
      </section>
    </aside>
  </>
}
