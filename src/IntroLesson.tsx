import { useState, type CSSProperties, type ReactNode } from 'react'
import { expenses, expenseSum, foodSum, sourceUrl, won } from './course'
import { Icon, type IconName } from './icons'

const scenes = [
  {
    title: '코드 작성부터 배포까지',
    aim: 'AI가 맡을 수 있는 개발 과정',
    paragraphs: [
      'AI에 지출 정리 도구를 부탁해 보세요. AI는 코드를 작성하고, 실행 중 생긴 오류를 고칩니다.',
      '그다음 테스트를 실행하고, 계산 결과를 예상값과 비교합니다. 배포 도구와 권한이 있으면 다른 사람이 쓸 수 있도록 웹에 올릴 수도 있습니다.',
    ],
    takeaway: '사람은 원하는 결과와 검증 기준을 정합니다.',
  },
  {
    title: 'OpenAI의 내부 제품 개발 사례',
    aim: 'OpenAI 사례에서 사람과 AI의 역할',
    paragraphs: [
      'OpenAI의 한 팀은 직접 코드를 작성하지 않고 내부 제품을 출시했습니다. 코드 검토도 대부분 에이전트끼리 수행했습니다.',
      '숙련된 엔지니어들은 작업 환경과 검증 체계를 설계했습니다.',
    ],
    takeaway: '직접 코드를 쓰는 양과 프로그램을 만드는 능력은 구분해서 봐야 합니다.',
  },
  {
    title: '코드가 많아지면 개발도 빨라질까요?',
    aim: '산출량과 검토 시간 읽기',
    paragraphs: [
      'Faros가 관찰한 팀은 코드 변경을 더 많이 합쳤고, 검토 시간도 더 길었습니다.',
      'Stack Overflow 설문은 거의 맞는 답과 오류 수정에 관한 개발자의 경험을 보여줍니다.',
    ],
    takeaway: '코드를 만든 뒤에는 의도한 대로 작동하는지 확인해야 합니다.',
  },
  {
    title: '차트에서 무엇을 배웠나요?',
    aim: '검증이 필요한 이유',
    paragraphs: [
      '코드가 빨리 만들어져도 검토에는 시간이 걸립니다. 어떤 결과가 나와야 하는지 먼저 정해 두면 AI도 그 기준으로 테스트할 수 있습니다.',
    ],
    takeaway: '다음 챕터에서는 AI 실습에서 입력과 결과를 확인할 때 파이썬이 어떻게 쓰이는지 봅니다.',
  },
] as const

const lectureGoals = [
  'AI에 코드 작성·수정·검증·배포를 맡기는 개발 방식 이해하기',
  '파이썬 기초가 AI 실습에 쓰이는 곳 찾기',
  '지출 정리 사례와 Chapter 1~11의 학습 흐름 연결하기',
]

export function SceneCard({ icon, title, children }: { icon: IconName; title: string; children: ReactNode }) {
  return <div className="intro-card">
    <div className="intro-card-title"><span><Icon name={icon} size={20} /></span><h3>{title}</h3></div>
    <div className="intro-card-body">{children}</div>
  </div>
}

export function SceneArrow() {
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

const stageTitles = ['AI가 맡을 수 있는 작업', 'OpenAI 내부 제품 개발 사례', 'AI 개발의 산출량과 검토 부담', 'AI와 개발할 때 확인할 것']

export type ChapterScene = {
  title: string
  aim: string
  paragraphs: readonly string[]
  takeaway: string
}

export function ChapterFrame({ title, number, scenes, stageTitles, renderScene, opening, prompts, nextChapter, nextHref }: {
  title: string
  number: number
  scenes: readonly ChapterScene[]
  stageTitles: readonly string[]
  renderScene: (step: number) => ReactNode
  opening?: ReactNode
  prompts?: readonly (string | undefined)[]
  nextChapter?: () => void
  nextHref?: string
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

  return <>
    <main id="main" className="main-content intro-lesson">
      <div className="page-heading"><div>
        <p className="eyebrow">강의 00 · AI와 코딩 <span>/</span> 챕터 0-{number}</p>
        <h1 tabIndex={-1}>{title}</h1>
      </div></div>
      {step === 0 && opening}
      <section className="intro-stage" aria-labelledby="intro-stage-title">
        <div className="intro-toolbar">
          <h2 id="intro-stage-title">{stageTitles[step]}</h2>
          <div className="transport">
            <button type="button" className="quiet" onClick={() => changeStep(step)}><Icon name="replay" size={16} /> 다시 보기</button>
            <button type="button" className="quiet" onClick={() => setPaused(value => !value)}><Icon name={paused ? 'play' : 'pause'} size={16} /> {paused ? '재생' : '일시정지'}</button>
          </div>
        </div>
        {prompts?.[step] && <div className="intro-request"><p>{prompts[step]}</p></div>}
        <div className={'lesson-stage-scene' + (paused ? ' intro-paused' : '')} key={sequence}>
          {renderScene(step)}
        </div>
      </section>
      <div className="intro-resources">
        <a className="text-link" href={sourceUrl} target="_blank" rel="noreferrer">원본 교안</a>
      </div>
    </main>
    <aside className="right-rail intro-rail" aria-label="현재 장면 설명">
      <section className="panel intro-guide">
        <div aria-live="polite" aria-atomic="true">
          <p className="eyebrow">{step + 1} / {scenes.length}단계</p>
          <h2>{scene.title}</h2>
          <div className="intro-copy">{scene.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
          <div className="intro-takeaway"><Icon name="check" size={17} /><p>{scene.takeaway}</p></div>
        </div>
        <nav className="intro-controls" aria-label="현재 챕터 장면 이동">
          <button type="button" className="quiet" disabled={step === 0} onClick={() => changeStep(step - 1)}>이전</button>
          {last && nextHref
            ? <a className="primary" href={nextHref} target="_blank" rel="noreferrer">강의 01 교안<Icon name="arrow" size={16} /></a>
            : <button type="button" className="primary" onClick={last ? nextChapter : () => changeStep(step + 1)}>{last ? '다음 챕터' : '다음 장면'}<Icon name="arrow" size={16} /></button>}
        </nav>
      </section>
      <section className="panel">
        <h2>배울 내용</h2>
        <ul className="checklist intro-checklist">
          {scenes.map(({ aim }, index) => {
            const done = index < step || last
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


export function IntroLesson({ nextChapter }: { nextChapter: () => void }) {
  return <ChapterFrame title="AI가 코드를 다 짜주지 않나요?" number={1} scenes={scenes} stageTitles={stageTitles} nextChapter={nextChapter}
    prompts={['폴더에 있는 지출 내역 파일을 모아서, 항목별 합계를 계산하고, 결과를 웹에서 볼 수 있게 해 줘.']}
    opening={<section className="panel intro-goals" aria-labelledby="intro-goals-title">
      <h2 id="intro-goals-title">강의 전체 목표</h2>
      <ul>{lectureGoals.map(goal => <li key={goal}>{goal}</li>)}</ul>
    </section>}
    renderScene={step => step === 2 ? <ResearchCharts /> : <div className="intro-animation">
      {step === 0 && <>
        <SceneCard icon="file" title="지출 파일">
          {expenses.map(({ name, amount }) => <div className="ledger-row" key={name}><span>{name}</span><strong>{won(amount)}</strong></div>)}
        </SceneCard>
        <SceneArrow />
        <SceneCard icon="terminal" title="AI가 맡은 작업">
          <ol><li>코드 작성·수정</li><li>테스트·결과 검증</li><li>웹에 배포</li></ol>
        </SceneCard>
        <SceneArrow />
        <SceneCard icon="calculator" title="웹에 올린 지출 보고서">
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
      {step === 3 && <>
        <SceneCard icon="list" title="목표 정하기"><p>어떤 결과가 나오면 일이 끝난 건지 먼저 정합니다.</p></SceneCard>
        <SceneArrow />
        <SceneCard icon="terminal" title="AI에 구현 맡기기"><p>코드 작성·수정과 테스트를 맡깁니다.</p></SceneCard>
        <SceneArrow />
        <SceneCard icon="check" title="기대한 결과와 비교하기"><p>실제로 나온 결과를 처음 정한 기준으로 확인합니다.</p></SceneCard>
      </>}
    </div>}
  />
}
