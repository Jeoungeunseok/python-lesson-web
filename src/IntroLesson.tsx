import { useState, type CSSProperties, type ReactNode } from 'react'
import { LessonDetail } from './Lecture'
import { expenses, expenseSum, foodSum, sourceUrl, won } from './course'
import { Icon, type IconName } from './icons'

const scenes = [
  {
    title: '네, 작성과 수정까지 맡길 수 있습니다',
    aim: 'AI가 맡을 수 있는 작업 살펴보기',
    description: 'AI에게 지출 파일을 모아 항목별 합계를 계산하는 프로그램을 만들어 달라고 할 수 있습니다. 작업 환경이 갖춰져 있다면 AI는 코드를 작성하고 직접 실행하며, 오류를 찾아 수정하고 테스트까지 할 수 있습니다.',
    takeaway: '사람이 모든 코드를 한 줄씩 읽지 않고도 프로그램을 개발할 수 있습니다.',
  },
  {
    title: '사람이 직접 코드를 쓰지 않은 사례',
    aim: 'OpenAI 사례에서 사람과 AI의 역할 구분하기',
    description: 'OpenAI의 한 팀은 사람이 직접 코드를 작성하지 않고 내부 제품의 베타 버전을 만들었습니다. 코드 검토도 대부분 에이전트끼리 수행했습니다. 숙련된 엔지니어들이 작업 환경과 검증 체계를 설계한 사례입니다.',
    takeaway: '사람이 직접 코드를 작성하는 양과 프로그램을 만드는 능력은 이제 분리해서 생각해야 합니다.',
  },
  {
    title: '코드가 더 많이 나오면 개발도 빨라질까요?',
    aim: '산출량과 검토 부담을 차트로 읽기',
    description: 'Faros 자료에서는 AI 도입률이 높은 팀에서 코드 변경을 더 많이 합쳤지만, 검토 시간도 더 길었어요. Stack Overflow 설문에서도 거의 맞는 답과 오류 수정에 어려움을 겪었다는 응답이 나왔어요.',
    takeaway: 'Faros는 팀 간 차이를 관찰했고, Stack Overflow는 개발자의 경험을 복수 응답으로 물었어요. 코드를 만든 뒤에는 원하는 결과가 나오는지 확인하는 일도 필요해요.',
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
]

function SceneCard({ icon, title, children }: { icon: IconName; title: string; children: ReactNode }) {
  return <div className="intro-card">
    <div className="intro-card-title"><span><Icon name={icon} size={20} /></span><h3>{title}</h3></div>
    <div className="intro-card-body">{children}</div>
  </div>
}

function SceneArrow() {
  return <div className="intro-arrow" aria-hidden="true"><Icon name="arrow" size={19} /></div>
}

const chartGroups = [
  {
    title: '코드 변경량과 검토 시간',
    context: 'AI 도입률이 높은 팀에서 관찰한 증가 폭',
    url: 'https://www.faros.ai/blog/ai-software-engineering',
    source: 'Faros · 2025',
    metrics: [
      { label: '병합한 코드 변경(PR)', value: 98, suffix: '+98%' },
      { label: '코드 변경 검토 시간', value: 91, suffix: '+91%' },
    ],
  },
  {
    title: '개발자가 겪은 어려움',
    context: '해당 어려움을 선택한 응답자 비율 · 복수 응답',
    url: 'https://survey.stackoverflow.co/2025/ai',
    source: 'Stack Overflow · 2025',
    metrics: [
      { label: '거의 맞지만 틀린 답', value: 66, suffix: '66%' },
      { label: 'AI 코드의 오류 수정에 더 오래 걸림', value: 45, suffix: '45%' },
    ],
  },
]

function ResearchCharts() {
  return <div className="intro-charts">
    {chartGroups.map(({ title, context, url, source, metrics }) => <section className="intro-chart" key={source}>
      <h3>{title}</h3>
      <p>{context}</p>
      <dl>{metrics.map(({ label, value, suffix }) => <div className="intro-metric" key={label}>
        <dt>{label}</dt><dd>{suffix}</dd>
        <div className="intro-bar-track" aria-hidden="true"><span style={{ '--bar-width': value + '%' } as CSSProperties} /></div>
      </div>)}</dl>
      <div className="intro-scale" aria-hidden="true"><span>0%</span><span>50%</span><span>100%</span></div>
      <a href={url} className="text-link" target="_blank" rel="noreferrer">{source}</a>
    </section>)}
  </div>
}

const stageTitles = ['AI가 맡을 수 있는 작업', 'OpenAI 내부 제품 개발 사례', 'AI 개발의 산출량과 검토 부담', '원하는 결과인지 확인하기']

export function IntroLesson({ nextChapter }: { nextChapter: () => void }) {
  const [step, setStep] = useState(0)
  const [sequence, setSequence] = useState(0)
  const [paused, setPaused] = useState(false)
  const [seen, setSeen] = useState<number[]>([])
  const scene = scenes[step]
  const last = step === scenes.length - 1
  const finished = last && seen.includes(step)

  function changeStep(next: number) {
    setStep(next)
    setSequence(value => value + 1)
    setPaused(false)
  }

  function advance() {
    if (finished) {
      nextChapter()
      return
    }
    setSeen(current => current.includes(step) ? current : [...current, step])
    if (!last) changeStep(step + 1)
  }

  return <>
    <main id="main" className="main-content intro-lesson">
      <div className="page-heading"><div>
        <p className="eyebrow">강의 00 · AI와 코딩 <span>/</span> 챕터 0-1</p>
        <h1 tabIndex={-1}>AI가 코드를 다 짜주지 않나요?</h1>
      </div></div>
      <section className="intro-stage" aria-labelledby="intro-stage-title">
        <div className="intro-toolbar">
          <h2 id="intro-stage-title">{stageTitles[step]}</h2>
          <div className="transport">
            <button type="button" className="quiet" onClick={() => changeStep(step)}><Icon name="replay" size={16} /> 다시 보기</button>
            <button type="button" className="quiet" onClick={() => setPaused(value => !value)}><Icon name={paused ? 'play' : 'pause'} size={16} /> {paused ? '재생' : '일시정지'}</button>
          </div>
        </div>
        {(step === 0 || last) && <div className="intro-request">
          <span>{last ? '확인 기준' : '요청'}</span>
          <p>{last ? '식비만 더하고 교통비는 제외해 줘.' : '폴더에 있는 지출 내역 파일을 모아서, 항목별 합계를 계산하는 프로그램을 만들어 줘.'}</p>
        </div>}
        <div className={(step === 2 ? 'intro-chart-scene' : 'intro-animation') + (paused ? ' intro-paused' : '')} key={sequence}>
          {step === 0 && <>
            <SceneCard icon="file" title="지출 파일">
              {expenses.map(({ name, amount }) => <div className="ledger-row" key={name}><span>{name}</span><strong>{won(amount)}</strong></div>)}
            </SceneCard>
            <SceneArrow />
            <SceneCard icon="terminal" title="AI가 맡은 작업">
              <ol><li>코드 작성·실행</li><li>오류 수정</li><li>자동 테스트</li></ol>
            </SceneCard>
            <SceneArrow />
            <SceneCard icon="calculator" title="지출 보고서">
              <div className="ledger-row"><span>식비</span><strong>{won(foodSum)}</strong></div>
              <div className="ledger-row"><span>교통비</span><strong>{won(expenseSum - foodSum)}</strong></div>
            </SceneCard>
          </>}
          {step === 1 && <>
            <SceneCard icon="list" title="사람이 준비"><p>제품 목표와 실행 환경을 정해요.</p></SceneCard>
            <SceneArrow />
            <SceneCard icon="terminal" title="AI가 구현"><p>코드를 작성하고 실행·테스트합니다. 검토도 대부분 에이전트가 맡았습니다.</p></SceneCard>
            <SceneArrow />
            <SceneCard icon="check" title="내부 베타 출시">
              <strong>사람이 직접 작성한 코드 0줄</strong>
              <a className="text-link" href="https://openai.com/index/harness-engineering/" target="_blank" rel="noreferrer">OpenAI 사례 · 2026</a>
            </SceneCard>
          </>}
          {step === 2 && <ResearchCharts />}
          {last && <>
            <SceneCard icon="calculator" title="전체 지출"><strong>{won(expenseSum)}</strong><p>카페 + 점심 + 버스</p></SceneCard>
            <SceneArrow />
            <SceneCard icon="fork" title="식비 규칙"><p>카페와 점심 포함</p><p>교통비인 버스는 제외</p></SceneCard>
            <SceneArrow />
            <SceneCard icon="check" title="기대한 결과"><strong>{won(foodSum)}</strong><p>카페 + 점심</p></SceneCard>
          </>}
        </div>
      </section>
      <div className="intro-resources">
        <LessonDetail label="강의 전체 목표"><ul className="lesson-list-notes">{chapterGoals.map(goal => <li key={goal}>{goal}</li>)}</ul></LessonDetail>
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
        <nav className="intro-controls" aria-label="현재 챕터 장면 이동">
          <button type="button" className="quiet" disabled={step === 0} onClick={() => changeStep(step - 1)}>이전</button>
          <button type="button" className="primary" onClick={advance}>{finished ? '다음 챕터' : last ? '챕터 완료' : '다음 장면'}<Icon name="arrow" size={16} /></button>
        </nav>
      </section>
      <section className="panel">
        <h2>배울 내용</h2>
        <ul className="checklist intro-checklist">
          {scenes.map(({ aim }, index) => {
            const done = seen.includes(index)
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
