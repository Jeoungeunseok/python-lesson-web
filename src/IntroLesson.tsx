import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Icon } from './icons'
import { Rich, RichLines } from './rich'
import { IsoScene, Legend, MetricRow, type BlockSpec, type NodeState, type SceneSpec } from './iso'

export type ChapterScene = {
  title: string
  label: string
  aim: string
  paragraphs: readonly string[]
  takeaway: string
}

/** A quiet screen before a text-heavy concept: one question, with a teacher picture at the start of a chapter.
    A drawn `picture` shows the question itself and takes the place of the facts. */
export type SceneOpener = { image?: string; alt?: string; picture?: ReactNode; title: string; definition?: string; lead: string; facts: readonly (readonly [string, string])[]; action: string }

function Opener({ opener, open }: { opener: SceneOpener; open: () => void }) {
  return <section className="scene-opener" data-plain={!opener.image && !opener.picture || undefined} data-picture={!!opener.picture || undefined} style={{ '--n': opener.picture ? 0 : opener.facts.length } as CSSProperties}>
    {opener.picture}
    {opener.image && <img src={opener.image} alt={opener.alt} width={512} height={512} />}
    <div>
      <h2>{opener.title}</h2>
      {opener.definition && <p className="scene-opener-definition"><Rich text={opener.definition} /></p>}
      {!opener.picture && <dl>{opener.facts.map(([name, value], i) => <div key={name} style={{ '--i': i } as CSSProperties}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>}
      <button type="button" className="primary" onClick={open}>{opener.action}</button>
    </div>
  </section>
}

type SceneIntro = {
  opener?: SceneOpener
  /** Without content the opener leads straight to the regular scene. */
  content?: ReactNode
  guide: Pick<ChapterScene, 'title' | 'paragraphs' | 'takeaway'>
}

const scenes: readonly ChapterScene[] = [
  {
    title: '코드 작성부터 배포까지',
    label: '맡길 수 있는 일',
    aim: 'AI가 맡을 수 있는 개발 과정',
    paragraphs: [
      'AI에 지출 정리 도구를 부탁해 보세요. AI는 코드를 작성하고, 실행 중 생긴 오류를 고칩니다.',
      '그다음 테스트를 실행하고, 계산 결과를 예상값과 비교합니다. 배포 도구와 권한이 있으면 다른 사람이 쓸 수 있도록 웹에 올릴 수도 있습니다.',
    ],
    takeaway: '사람은 원하는 결과와 검증 기준을 정합니다.',
  },
  {
    title: 'OpenAI의 내부 제품 개발 사례',
    label: 'OpenAI 사례',
    aim: 'OpenAI 사례에서 사람과 AI의 역할',
    paragraphs: [
      'OpenAI의 한 팀은 직접 코드를 작성하지 않고 내부 제품을 출시했습니다. 코드 검토도 대부분 에이전트끼리 수행했습니다.',
      '숙련된 엔지니어들은 작업 환경과 검증 체계를 설계했습니다.',
    ],
    takeaway: '직접 코드를 쓰는 양과 프로그램을 만드는 능력은 구분해서 봐야 합니다.',
  },
  {
    title: '코드가 많아지면 개발도 빨라질까요?',
    label: '조사 결과',
    aim: '산출량·검토 시간·배움의 차이 읽기',
    paragraphs: [
      'Faros가 관찰한 팀은 코드 변경을 더 많이 합쳤고, 검토 시간도 더 길었습니다.',
      'Stack Overflow 설문은 거의 맞는 답과 오류 수정에 관한 개발자의 경험을 보여줍니다.',
      'Anthropic 실험에서는 새 라이브러리를 AI 도움으로 익힌 개발자가 직접 짜며 익힌 개발자보다 퀴즈 점수가 낮았고, 디버깅에서 차이가 가장 컸습니다.',
    ],
    takeaway: '코드를 만든 뒤에는 의도한 대로 작동하는지 확인해야 합니다.',
  },
  {
    title: '차트에서 무엇을 배웠나요?',
    label: '검증',
    aim: '검증이 필요한 이유',
    paragraphs: [
      '코드가 빨리 만들어져도 검토에는 시간이 걸립니다. 어떤 결과가 나와야 하는지 먼저 정해 두면 AI도 그 기준으로 테스트할 수 있습니다.',
      '결과를 확인하는 힘은 직접 써 보고 막혀 볼 때 생깁니다. 실험에서도 AI를 쓰면서 설명을 묻고 개념을 확인한 사람은 점수가 높았습니다.',
    ],
    takeaway: '다음 챕터에서는 AI 실습에서 입력과 결과를 확인할 때 파이썬이 어떻게 쓰이는지 봅니다.',
  },
]

const lectureGoals = [
  'AI에 코드 작성·수정·검증·배포를 맡기는 개발 방식 이해하기',
  '파이썬 기초가 AI 실습에 쓰이는 곳 찾기',
  '지출 정리 사례와 Chapter 1~11의 학습 흐름 연결하기',
]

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
  {
    title: 'AI로 배울 때와 직접 짤 때',
    context: 'Python 1년 이상 쓴 개발자 52명 · 새 라이브러리를 익힌 직후 퀴즈 점수 · 무작위 실험',
    url: 'https://www.anthropic.com/research/AI-assistance-coding-skills',
    source: 'Anthropic · 2026',
    metrics: [
      { label: 'AI 도움을 받은 그룹', value: 50, suffix: '약 50%' },
      { label: 'AI 없이 직접 짠 그룹', value: 65, suffix: '약 65%' },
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

/* 0-1: one workshop where the roles change as the scenes move on. */
function buildAiScene(_narrow: boolean, step: number): SceneSpec {
  const verify = step === 3
  const on = (active: boolean): NodeState => active ? 'active' : 'ghost'
  const blocks: BlockSpec[] = [
    { id: 'file', kind: 'file', x: 0, y: 0, tone: 'slate', label: '지출 파일', state: verify ? 'hidden' : step === 0 ? 'active' : 'ghost' },
    {
      id: 'person', x: verify ? 0 : 6, y: verify ? 0 : -5.6, w: 1.8, d: 1.8, h: 1.2, tone: 'indigo', icon: 'user',
      label: step === 1 ? '엔지니어' : '사람', sub: step === 1 ? '환경·검증 설계' : step === 0 ? '목표 정하기' : '기대 결과 정하기',
      state: step === 0 ? 'idle' : 'active',
    },
    { id: 'ai', x: 6, y: 0, h: 1.7, tone: 'blue', icon: 'terminal', label: step === 1 ? '에이전트' : 'AI', sub: step === 1 ? '구현·검토' : verify ? '구현·테스트' : '작성·수정·테스트', state: 'active' },
    {
      id: 'web', x: 12, y: 0, tone: 'teal', icon: verify ? 'file' : 'globe',
      label: step === 1 ? '내부 베타' : verify ? '실행 결과' : '웹 보고서', sub: step === 1 ? '출시' : verify ? '' : '배포', state: 'active',
    },
    { id: 'check', x: 12, y: -5.6, w: 1.8, d: 1.8, h: 1.2, tone: 'teal', icon: 'check', label: '비교', sub: '기대 결과와', state: verify ? 'active' : 'hidden' },
  ]
  return {
    blocks,
    routes: [
      { id: 'file-ai', from: 'file', to: 'ai', state: verify ? 'hidden' : on(step === 0) },
      { id: 'person-ai', from: 'person', to: 'ai', via: 'y', state: step === 0 ? 'idle' : 'active' },
      { id: 'ai-web', from: 'ai', to: 'web', state: 'active' },
      { id: 'web-check', from: 'web', to: 'check', state: verify ? 'active' : 'hidden' },
      { id: 'check-ai', from: 'check', to: 'ai', via: 'x', state: verify ? 'active' : 'hidden', warn: true },
    ],
    packets: step === 0
      ? [
        { route: 'file-ai', tone: 'data', cycle: 4, start: 0.02, end: 0.32 },
        { route: 'file-ai', tone: 'data', cycle: 4, start: 0.18, end: 0.48, still: 0.3 },
        { route: 'ai-web', tone: 'result', cycle: 4, start: 0.55, end: 0.88 },
      ]
      : step === 1
        ? [
          { route: 'person-ai', tone: 'person', cycle: 4, start: 0.02, end: 0.32 },
          { route: 'ai-web', tone: 'result', cycle: 4, start: 0.45, end: 0.8 },
          { route: 'ai-web', tone: 'result', cycle: 4, start: 0.6, end: 0.95, still: 0.7 },
        ]
        : [
          { route: 'person-ai', tone: 'person', cycle: 6, start: 0.02, end: 0.2 },
          { route: 'ai-web', tone: 'data', cycle: 6, start: 0.22, end: 0.42 },
          { route: 'web-check', tone: 'result', cycle: 6, start: 0.44, end: 0.62 },
          { route: 'check-ai', tone: 'unknown', cycle: 6, start: 0.64, end: 0.92 },
        ],
    bubbles: [
      { id: 'deploy', at: 'web', side: 'bottom', text: '배포에는 도구와 권한이 필요', tone: 'info', state: step === 0 ? 'active' : 'hidden', width: 120 },
      { id: 'zero', at: 'ai', side: 'bottom', text: '사람이 직접 작성한 코드 0줄', tone: 'info', state: step === 1 ? 'active' : 'hidden', width: 120 },
      { id: 'again', at: 'check', side: 'right', text: '다르면 다시 수정', tone: 'warn', state: verify ? 'active' : 'hidden', width: 84 },
    ],
  }
}

const aiMetrics = [
  [
    { label: 'AI에 맡길 일', value: '작성·수정·테스트', icon: 'terminal' },
    { label: '웹 배포', value: '도구·권한 필요', icon: 'globe' },
    { label: '사람이 정할 것', value: '목표·검증 기준', icon: 'user', tone: 'good' },
  ],
  [
    { label: '직접 작성한 코드', value: '0줄', icon: 'terminal', tone: 'info' },
    { label: '코드 검토', value: '대부분 에이전트', icon: 'check' },
    { label: '엔지니어의 일', value: '환경·검증 설계', icon: 'user', tone: 'good' },
  ],
  [],
  [
    { label: '먼저 정할 것', value: '기대 결과', icon: 'user', tone: 'good' },
    { label: 'AI가 하는 일', value: '구현·테스트', icon: 'terminal' },
    { label: '마지막 확인', value: '기준과 비교', icon: 'check', tone: 'info' },
  ],
] as const

export const PresentationContext = createContext<{ presenting: boolean; togglePresentation: () => void; guideCollapsed: boolean; toggleGuide: () => void } | null>(null)

export function ChapterFrame({ title, number, lecture = 0, lectureName = 'AI와 코딩', part, scenes, stageTitles, renderScene, opening, prompts, details, help, nextChapter, manualScene, initialStep = 0, sceneIntros, startInPractice = false }: {
  title: string
  /** The chapter's place in the lecture: 2 gives 챕터 1-2; a full label such as '12-1-1' is shown as is. */
  number: number | string
  lecture?: number
  lectureName?: string
  /** For lectures split into parts, the part this chapter belongs to ('12-1 NumPy'). */
  part?: string
  scenes: readonly ChapterScene[]
  stageTitles: readonly string[]
  renderScene: (step: number) => ReactNode
  opening?: ReactNode
  prompts?: readonly (string | undefined)[]
  details?: (step: number) => ReactNode
  /** Help for the current scene, shown under its description (on phones, under the scene). */
  help?: (step: number) => ReactNode
  nextChapter?: () => void
  /** A scene that stays put until the learner acts uses a reset control. */
  manualScene?: (step: number, intro: boolean) => boolean
  initialStep?: number
  /** Optional demonstration for each numbered scene, before its regular content. */
  sceneIntros?: readonly (SceneIntro | undefined)[]
  startInPractice?: boolean
}) {
  const [step, setStep] = useState(initialStep)
  const [inPractice, setInPractice] = useState(startInPractice)
  const [opened, setOpened] = useState(false)
  const [sequence, setSequence] = useState(0)
  const [paused, setPaused] = useState(false)
  const presentation = useContext(PresentationContext)
  const stage = useRef<HTMLDivElement>(null)
  const stageBox = useRef<HTMLDivElement>(null)
  const stageSection = useRef<HTMLElement>(null)
  const guide = useRef<HTMLElement>(null)
  const fullscreenButton = useRef<HTMLButtonElement>(null)
  const scrollToStage = useRef(false)
  const scene = scenes[step]
  const intro = inPractice ? undefined : sceneIntros?.[step]
  const opener = opened ? undefined : intro?.opener
  const description = intro?.guide ?? scene
  const last = step === scenes.length - 1
  const complete = last && !intro
  const manual = manualScene?.(step, Boolean(intro))
  const sceneDetails = intro ? undefined : details?.(step)

  useEffect(() => {
    if (!presentation?.presenting) return
    stageSection.current?.closest('.workspace')?.scrollTo(0, 0)
    fullscreenButton.current?.focus({ preventScroll: true })
  }, [presentation?.presenting])

  /* Card scenes (FitScene) already zoom to fill the stage, on the page and in full screen; every other scene is magnified as a whole here: it is laid out in a smaller box and
     zoomed back up to the stage, as large as it goes without anything overflowing. The layout box
     never gets narrower than a regular desktop stage, so a scene keeps its desktop arrangement.
     Classroom controls keep their size through --fit-scale, like inside FitScene. */
  useLayoutEffect(() => {
    const outer = stageBox.current, scene = stage.current
    if (!outer || !scene) return
    const clear = () => { for (const name of ['zoom', 'width', 'height', '--fit-scale']) scene.style.removeProperty(name); scene.removeAttribute('data-zoomed') }
    if (innerWidth < 961 || innerHeight < 600) { clear(); return }
    let zoom = 1
    const apply = (value: number) => {
      const box = outer.getBoundingClientRect()
      scene.style.zoom = String(value)
      scene.style.setProperty('--fit-scale', String(value))
      scene.style.width = `${box.width / value}px`
      scene.style.height = `${box.height / value}px`
    }
    /* Some tables already clip a few pixels at their own size; only overflow that zooming adds counts. */
    const parts = () => scene.querySelectorAll<HTMLElement>('.mtable, pre, [class*="-scene"]')
    let base = new WeakMap<HTMLElement, readonly [number, number]>()
    const over = (part: HTMLElement) => [part.scrollWidth - part.clientWidth, getComputedStyle(part).overflowY === 'visible' ? 0 : part.scrollHeight - part.clientHeight] as const
    const measureBase = () => {
      apply(1)
      base = new WeakMap()
      for (const part of parts()) base.set(part, over(part))
    }
    const fits = (value: number) => {
      apply(value)
      if (scene.scrollHeight > scene.clientHeight + 1 || scene.scrollWidth > scene.clientWidth + 1) return false
      for (const part of parts()) {
        const [width, height] = over(part), [baseWidth, baseHeight] = base.get(part) ?? [0, 0]
        if (height > Math.max(baseHeight, 0) + 3) return false
        if ((part.matches('.mtable, pre') && width > Math.max(baseWidth, 0) + 1)) return false
      }
      return true
    }
    const fit = (upTo: number) => {
      clear()
      if (scene.querySelector('.fit-scene')) { zoom = 1; return }
      const box = outer.getBoundingClientRect()
      const ceiling = presentation?.presenting ? Math.min(upTo, 2, box.width / 760, box.height / 430) : Math.min(upTo, 2, box.width / 700, box.height / 320)
      if (ceiling <= 1.02) { zoom = 1; return }
      measureBase()
      let low = 1, high = ceiling
      if (fits(high)) low = high
      else for (let i = 0; i < 8; i++) {
        const middle = (low + high) / 2
        if (fits(middle)) low = middle
        else high = middle
      }
      zoom = Math.floor(low * 100) / 100
      if (zoom <= 1) { clear(); return }
      apply(zoom)
      scene.setAttribute('data-zoomed', '')
    }
    fit(2)
    let size = outer.getBoundingClientRect()
    const resize = new ResizeObserver(() => {
      const next = outer.getBoundingClientRect()
      if (Math.abs(next.width - size.width) < 1 && Math.abs(next.height - size.height) < 1) return
      size = next
      fit(2)
    })
    resize.observe(outer)
    /* A click that adds a result may need more room: shrink then, never grow mid-demo. */
    const change = new MutationObserver(() => {
      if (scene.querySelector('.fit-scene')) { if (zoom !== 1) fit(2); return }
      if (zoom > 1 && !fits(zoom)) fit(zoom)
      else if (zoom > 1) apply(zoom)
    })
    change.observe(scene, { childList: true, subtree: true, characterData: true })
    return () => { resize.disconnect(); change.disconnect(); clear() }
  }, [presentation?.presenting, step, sequence, inPractice, opened])

  /* Data dots run on each svg's own clock; pause them together with the CSS motion. */
  useEffect(() => {
    stage.current?.querySelectorAll('svg.iso-svg').forEach(svg => {
      const element = svg as SVGSVGElement
      if (paused) element.pauseAnimations()
      else element.unpauseAnimations()
    })
  }, [paused, step, sequence])

  /* A new scene starts its data flow from the beginning of the cycle. */
  useEffect(() => {
    stage.current?.querySelectorAll('svg.iso-svg').forEach(svg => (svg as SVGSVGElement).setCurrentTime(0))
  }, [step])

  function changeStep(next: number, practice = false) {
    const changesIntro = (sceneIntros?.[step] || sceneIntros?.[next]) && (step !== next || inPractice !== practice)
    if (changesIntro) {
      stage.current?.scrollTo(0, 0)
      guide.current?.scrollTo(0, 0)
      if (!presentation?.presenting) scrollToStage.current = true
    }
    if (presentation?.presenting) {
      stageSection.current?.closest('.workspace')?.scrollTo(0, 0)
      stageSection.current?.scrollTo(0, 0)
      guide.current?.scrollTo(0, 0)
    }
    setStep(next)
    setInPractice(practice)
    setOpened(false)
    setPaused(false)
  }

  function showConcept() {
    if (!intro?.content) { changeStep(step, true); return }
    stage.current?.scrollTo(0, 0)
    setOpened(true)
  }

  function goPrevious() {
    if (inPractice) { changeStep(step); setOpened(Boolean(sceneIntros?.[step]?.content)) }
    else if (intro?.opener && opened) setOpened(false)
    else changeStep(step - 1, Boolean(sceneIntros?.[step - 1]))
  }

  function goNext() {
    if (opener) showConcept()
    else if (intro) changeStep(step, true)
    else changeStep(step + 1)
  }

  /* Below the desktop layout the scene text sits under the stage, so the fixed bar
     brings the stage back into view after each move. */
  function dockMove(move: () => void) {
    scrollToStage.current = true
    move()
  }

  useEffect(() => {
    if (!scrollToStage.current) return
    scrollToStage.current = false
    const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
    stageSection.current?.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' })
  }, [step, intro])

  function replay() {
    setSequence(value => value + 1)
    setPaused(false)
  }

  const sceneActions = <>
    <button type="button" className="quiet" disabled={step === 0 && !inPractice && !(intro?.opener && opened)} onClick={goPrevious}>이전</button>
    {(!last || intro) && <button type="button" className="primary" onClick={goNext}>{opener && intro?.content ? '설명 보기' : intro ? '예시 보기' : '다음 장면'}<Icon name="arrow" size={16} /></button>}
    {last && !intro && nextChapter && <button type="button" className="primary" onClick={nextChapter}>다음 챕터<Icon name="arrow" size={16} /></button>}
  </>

  return <>
    <main id="main" className="main-content intro-lesson">
      <div className="page-heading"><div>
        <p className="eyebrow">강의 {String(lecture).padStart(2, '0')} · {lectureName} {part && <><span>/</span> {part} </>}<span>/</span> 챕터 {typeof number === 'string' ? number : `${lecture}-${number}`}</p>
        <h1 tabIndex={-1}>{title}</h1>
      </div></div>
      {step === 0 && opening}
      <section className="intro-stage" aria-labelledby="intro-stage-title" ref={stageSection}>
        <div className="intro-toolbar">
          <h2 id="intro-stage-title">{stageTitles[step]}</h2>
          <div className="transport">
            <button type="button" className="quiet" onClick={replay}><Icon name="replay" size={16} /> {manual && !intro ? '처음 상태' : '다시 보기'}</button>
            {!manual && !opener && <button type="button" className="quiet" onClick={() => setPaused(value => !value)}><Icon name={paused ? 'play' : 'pause'} size={16} /> {paused ? '재생' : '일시정지'}</button>}
            {presentation && <button type="button" className="quiet guide-toggle" aria-expanded={!presentation.guideCollapsed} aria-controls="scene-guide" onClick={presentation.toggleGuide}>
              <Icon name="panelLeft" size={16} /> {presentation.guideCollapsed ? '설명 펼치기' : '설명 접기'}
            </button>}
            {presentation && <button type="button" className="quiet stage-fullscreen" ref={fullscreenButton} onClick={presentation.togglePresentation}>
              <Icon name={presentation.presenting ? 'minimize' : 'maximize'} size={16} /> {presentation.presenting ? '전체 화면 닫기' : '전체 화면'}
            </button>}
          </div>
        </div>
        {prompts?.[step] && <div className="intro-request"><p>{prompts[step]}</p></div>}
        <div className="lesson-stage-box" ref={stageBox}>
          <div className={'lesson-stage-scene' + (paused ? ' intro-paused' : '')} key={sequence} ref={stage}>
            {opener ? <Opener opener={opener} open={showConcept} /> : intro ? intro.content : renderScene(step)}
          </div>
        </div>
        {sceneDetails && <div className="chapter-details" key={`details-${sequence}`}>{sceneDetails}</div>}
        <div className="stage-footer">
          <ol className="scene-stepper" aria-label="이 챕터의 장면">
            {scenes.map(({ label }, index) => <li key={label} data-done={index < step || complete} aria-current={index === step ? 'step' : undefined}>
              <button type="button" onClick={() => changeStep(index)} aria-label={`${index + 1}단계 ${label}로 이동`} title={label}>
                <span className="stepper-dot">{index + 1}</span><span className="stepper-label">{label}</span>
              </button>
            </li>)}
          </ol>
          <nav className="intro-controls stage-navigation" aria-label="무대 장면 이동">{sceneActions}</nav>
        </div>
      </section>
    </main>
    <aside className="right-rail intro-rail" id="scene-guide" ref={guide} aria-label="현재 장면 설명">
      <section className="panel intro-guide">
        <div aria-live="polite" aria-atomic="true">
          <p className="eyebrow">{step + 1} / {scenes.length}단계</p>
          <h2>{opener ? (opener.definition ? '이 챕터에서 알아볼 것' : '먼저 생각해 보기') : description.title}</h2>
          <div className="intro-copy">{(opener ? [opener.lead] : description.paragraphs).map(paragraph => <p key={paragraph}><RichLines text={paragraph} /></p>)}</div>
          {!opener && <div className="intro-takeaway"><Icon name="check" size={17} /><p><Rich text={description.takeaway} /></p></div>}
        </div>
        <nav className="intro-controls" aria-label="현재 챕터 장면 이동">{sceneActions}</nav>
      </section>
      {!intro && help?.(step) && <section className="panel help-panel">{help(step)}</section>}
      <details className="panel goals-panel">
        <summary>배울 내용 <small>{complete ? scenes.length : step} / {scenes.length}</small></summary>
        <ul className="checklist intro-checklist">
          {scenes.map(({ aim }, index) => {
            const done = index < step || complete
            return <li key={aim} aria-current={index === step ? 'step' : undefined}>
              <span className={'checkmark' + (done ? ' checked' : '')} aria-hidden="true">{done && <Icon name="check" size={14} />}</span>
              <span><span className="sr-only">{done ? '완료. ' : ''}</span>{aim}</span>
            </li>
          })}
        </ul>
      </details>
    </aside>
    <nav className="scene-dock" aria-label="장면 이동">
      <button type="button" className="quiet" disabled={step === 0 && !inPractice && !(intro?.opener && opened)} onClick={() => dockMove(goPrevious)}>이전</button>
      <p><span>{step + 1} / {scenes.length}</span>{scene.label}</p>
      {(!last || intro) && <button type="button" className="primary" onClick={() => dockMove(goNext)}>{opener && intro?.content ? '설명 보기' : intro ? '예시 보기' : '다음'}<Icon name="arrow" size={16} /></button>}
      {last && !intro && nextChapter && <button type="button" className="primary" onClick={nextChapter}>다음 챕터<Icon name="arrow" size={16} /></button>}
      {last && !intro && !nextChapter && <span className="dock-end">마지막 장면</span>}
    </nav>
  </>
}

const stageTitles = ['AI가 맡을 수 있는 작업', 'OpenAI 내부 제품 개발 사례', 'AI 개발의 산출량·검토 부담·배움', 'AI와 개발할 때 확인할 것']

export function IntroLesson({ nextChapter }: { nextChapter: () => void }) {
  return <ChapterFrame title="AI가 코드를 다 짜주지 않나요?" number={1} scenes={scenes} stageTitles={stageTitles} nextChapter={nextChapter}
    prompts={['폴더에 있는 지출 내역 파일을 모아서, 항목별 합계를 계산하고, 결과를 웹에서 볼 수 있게 해 줘.']}
    opening={<section className="panel intro-goals" aria-labelledby="intro-goals-title">
      <h2 id="intro-goals-title">강의 전체 목표</h2>
      <ul>{lectureGoals.map(goal => <li key={goal}>{goal}</li>)}</ul>
    </section>}
    renderScene={step => <>
      {aiMetrics[step].length > 0 && <MetricRow metrics={aiMetrics[step]} />}
      {step === 2
        ? <ResearchCharts />
        : <IsoScene build={buildAiScene} rotate frame="step" step={step} steps={scenes.length} label="사람, AI, 결과물 사이에서 작업이 오가는 그림" />}
      {step !== 2 && <div className="scene-footer">
        <Legend items={step === 3
          ? [{ tone: 'person', label: '기준' }, { tone: 'data', label: '구현' }, { tone: 'result', label: '실행 결과' }, { tone: 'unknown', label: '다시 수정' }]
          : step === 1
            ? [{ tone: 'person', label: '환경·규칙' }, { tone: 'result', label: '완성된 기능' }]
            : [{ tone: 'data', label: '지출 내역' }, { tone: 'result', label: '보고서' }]} />
        {step === 1 && <a className="text-link scene-source" href="https://openai.com/index/harness-engineering/" target="_blank" rel="noreferrer">OpenAI 사례 · 2026</a>}
      </div>}
    </>}
  />
}
