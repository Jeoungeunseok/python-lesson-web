import { useContext, useEffect, useState, type ReactNode } from 'react'
import type { ChapterScene } from './IntroLesson'
import { Cell, FitScene, Flow, Note, ProbeContext, useBeat } from './flow'
import { Choice, useExampleSteps } from './parts'
import { PlotFigure, type Axes, type Figure, type PlotLine } from './charts12'
import { Rich } from './rich'

/* Lecture 12 · 12-3-1 Matplotlib. Values and code are the Notion original's 12-10 (2026-11-27).
   Every example starts still and runs one line per button press, so only the lines already run are
   on screen (2026-12 review: whole code at once was too busy). Each scene has a short concept demo
   first, played once, in the same frame as the NumPy concepts. */

const x3 = [1, 2, 3], y3 = [2, 4, 6]
const px = [0, 1, 2, 3, 4, 5, 6, 7], py = [5, 2, 3, 6, 8, 7, 5, 7]
const ages = ['청소년', '청년', '중장년']
const change2021 = [-42.68, -10.84, -3.94], change2022 = [21.55, -1.57, 4.65]

/** Toggle buttons where several can be on. A measuring copy turns all on, the largest state. */
export function useToggles(count: number) {
  const ghost = useContext(ProbeContext)?.ghost != null
  const [on, setOn] = useState<readonly boolean[]>(() => Array(count).fill(false))
  const state = ghost ? on.map(() => true) : on
  return [state, (index: number) => setOn(current => current.map((value, i) => i === index ? !value : value)), () => setOn(Array(count).fill(false))] as const
}

/** A cell that shows only the lines already run. Before the first press it says what to do. */
export function RunCell({ n, lines, run, out }: { n: number; lines: readonly string[]; run: number; out?: readonly string[] }) {
  const shown = lines.slice(0, run)
  return <Cell n={run ? n : undefined} lines={shown.length ? shown : ['# 위 버튼을 눌러 한 줄씩 실행하세요']} mark={shown.length ? [shown.length - 1] : []} out={out} on={run > 0} />
}

/** Long cells: steps already run fold into one comment line each, the current step shows its code. */
export function foldSteps(steps: readonly { action: string; lines: readonly string[] }[], beat: number): string[] {
  if (!beat) return []
  return [...steps.slice(0, beat - 1).map((step, i) => `# ${'①②③④⑤⑥⑦⑧⑨'[i]} ${step.action} (${step.lines.length}줄 실행함)`), ...steps[beat - 1].lines]
}

/* ---------- concept demos ---------- */

export type Concept = { title: string; definition: string; guide: string; takeaway: string; captions: readonly string[]; picture: (beat: number) => ReactNode }

/** Inside FitScene's probe mode every beat gets its own hidden copy, so the zoom is set once for
    the biggest beat and the title and definition keep their size while the picture plays. */
export function ConceptDemo({ concept }: { concept: Concept }) {
  const count = concept.captions.length
  const probe = useContext(ProbeContext)
  const [played, stage] = useBeat(count, 1700, 'once')
  const beat = probe?.ghost != null ? Math.min(probe.ghost, count - 1) : played
  useEffect(() => { if (probe && probe.ghost == null) probe.report(count) }, [probe, count])
  return <section className="numpy-concept-scene mpl-concept" aria-label={concept.title + ' 개념 시연'}>
    <h2>{concept.title}</h2>
    <p><Rich text={concept.definition} /></p>
    <div className="numpy-concept-diagram" ref={stage}>
      {concept.picture(beat)}
      <p className="numpy-concept-caption" aria-live="polite">{concept.captions[beat]}</p>
    </div>
  </section>
}

const stepsBand = ['펼치기', '그리기', '꾸미기', '저장하기', '보여 주기'] as const
const stepsCode = ['plt.figure()', 'plt.plot()', 'plt.title()', 'plt.savefig()', 'plt.show()'] as const

function FiveSteps({ beat }: { beat: number }) {
  const axes: Axes = { lines: beat >= 1 ? [{ x: x3, y: y3, marker: 'o' }] : [], title: beat >= 2 ? '첫 번째 그래프' : undefined }
  return <div className="mpl-five">
    <ol className="mpl-band">{stepsBand.map((name, index) => <li key={name} data-on={index === beat} data-done={index < beat}>
      <b>{name}</b><code>{stepsCode[index]}</code>
    </li>)}</ol>
    <div className="mpl-five-stage">
      <PlotFigure figure={{ size: [3.2, 2.4], axes: [axes] }} empty={beat === 0} draw="on" caption={beat === 0 ? '빈 도화지' : beat >= 4 ? '노트북 화면에 나타남' : '도화지 위에 그리는 중'} className={beat >= 4 ? 'mpl-shown' : 'mpl-hidden-canvas'} />
      <div className="mpl-file" data-on={beat >= 3}><span className="mpl-file-icon">PNG</span><code>ch12_first_chart.png</code></div>
    </div>
  </div>
}

const concepts: readonly Concept[] = [
  {
    title: 'Matplotlib', definition: '자료를 도표와 그래프로 그려 주는 데이터 시각화 라이브러리입니다. plt는 도화지와 붓입니다.',
    guide: '도화지를 펼치고 → 그리고 → 꾸미고 → 저장하고 → 보여 줍니다. 붓질은 모두 `plt.`에 바로 명령합니다.',
    takeaway: '펼치기 → 그리기 → 꾸미기 → 저장 → 보여 주기',
    captions: ['plt.figure() · 도화지를 펼칩니다.', 'plt.plot() · 붓으로 선을 그립니다.', 'plt.title() · 제목을 붙여 꾸밉니다.', 'plt.savefig() · 그림을 파일로 저장합니다.', 'plt.show() · 화면에 보여 줍니다.'],
    picture: beat => <FiveSteps beat={beat} />,
  },
  {
    title: '선 꾸미기 옵션', definition: 'plot에 이름=값(키워드 인자)을 붙이면 선 모양·점·굵기·색이 바뀝니다.',
    guide: '옵션은 `plt.plot(x, y, ls=":", c="red")`처럼 쉼표로 이어 붙입니다. 자주 쓰는 옵션은 짧은 이름(줄임)이 있습니다.',
    takeaway: '`ls` 선 모양 · `marker` 점 · `lw` 굵기 · `c` 색',
    captions: ['기본 선 — 옵션이 없으면 파란 실선입니다.', 'ls=":" · 선 모양을 점선으로', 'marker="o" · 값마다 점을 찍기', 'lw=3 · 선을 굵게', 'c="red" · 선 색을 빨강으로'],
    picture: beat => {
      const options = ['ls=":"', 'marker="o"', 'lw=3', 'c="red"'].slice(0, beat)
      const line: PlotLine = { x: x3, y: y3, ls: beat >= 1 ? ':' : '-', marker: beat >= 2 ? 'o' : '', lw: beat >= 3 ? 3 : 1.5, c: beat >= 4 ? 'red' : undefined }
      return <div className="mpl-concept-row">
        <PlotFigure figure={{ size: [3, 3], axes: [{ lines: [line] }] }} draw="still" />
        <pre className="numpy-concept-code mpl-code-grow"><code>plt.plot(x, y{options.map(option => <span key={option} className="mpl-new">, {option}</span>)})</code></pre>
      </div>
    },
  },
  {
    title: 'subplot', definition: '한 도화지를 칸으로 나누고, 다음에 그릴 그래프의 자리를 고르는 명령입니다.',
    guide: '`plt.subplot(행 수, 열 수, 순서)`입니다. `(1, 2, 1)`은 1행 2열 중 첫째 칸이고, 칸을 고른 뒤의 `plt.` 명령은 그 칸에 그려집니다.',
    takeaway: 'subplot(행 수, 열 수, 순서) → 그 칸에 그리기',
    captions: ['plt.figure(figsize=(10, 3)) · 넓은 도화지', 'plt.subplot(1, 2, 1) · 1행 2열 중 첫째 칸 고르기', '고른 칸에 첫 그래프', 'plt.subplot(1, 2, 2) · 둘째 칸 고르고 그리기'],
    picture: beat => {
      const left: Axes = { lines: [{ x: px, y: py, ls: '--', c: 'green', marker: '.', mew: 3 }] }
      const right: Axes = { lines: [{ x: px, y: py, ls: ':', c: 'red', marker: 'd', ms: 6, mfc: 'black', mec: 'violet' }], mark: beat === 3 }
      return <PlotFigure figure={{ size: [10, 3], grid: [1, 2], axes: [beat >= 1 ? (beat >= 2 ? { ...left, mark: beat === 2 } : { mark: true }) : null, beat >= 3 ? right : null] }} draw="on" />
    },
  },
  {
    title: '범례·제목·축 이름', definition: '그래프가 무엇을, 어떤 단위로 그렸는지 적는 글자입니다. 범례(legend)는 선마다 이름을 알려 줍니다.',
    guide: '선마다 `label`을 붙이고 `plt.legend()`를 부르면 범례가 나옵니다. 제목은 `plt.title`, 축 이름은 `plt.xlabel`·`plt.ylabel`입니다.',
    takeaway: '읽는 사람이 묻지 않게: 범례 · 제목 · 축 이름',
    captions: ['선이 세 개 — 어느 선이 y2일까요?', 'label + plt.legend() · 선마다 이름표', 'plt.title · plt.xlabel · plt.ylabel'],
    picture: beat => <PlotFigure figure={{ size: [4, 3], axes: [{ lines: threeLines, legend: beat >= 1, title: beat >= 2 ? '첫 번째 그래프' : undefined, xlabel: beat >= 2 ? 'x 값' : undefined, ylabel: beat >= 2 ? 'y 값' : undefined }] }} draw="still" />,
  },
  {
    title: '선 그래프와 막대그래프', definition: '선 그래프는 시간처럼 순서가 있는 변화를, 막대그래프는 항목끼리 크기 비교를 보여 줍니다.',
    guide: '연령대·지역처럼 서로 다른 항목은 막대로 그립니다. `plt.bar(가로축 항목, 막대 높이)`입니다.',
    takeaway: '순서가 있는 변화는 선, 항목끼리 비교는 막대',
    captions: ['선 · 순서가 있는 변화(1 → 2 → 3)', '막대 · 항목끼리 크기 비교(청소년 · 청년 · 중장년)'],
    picture: beat => <div className="mpl-concept-row">
      <PlotFigure figure={{ size: [3, 2.4], axes: [{ lines: [{ x: x3, y: y3, marker: 'o' }], title: '순서가 있는 변화' }] }} className={beat === 0 ? 'mpl-pick' : 'mpl-dim'} draw="still" />
      <PlotFigure figure={{ size: [3, 2.4], axes: [{ bars: { labels: ages, values: change2021, color: '#4F83CC' }, title: '항목끼리 비교' }] }} className={beat === 1 ? 'mpl-pick' : 'mpl-dim'} draw="still" />
    </div>,
  },
]

const threeLines: readonly PlotLine[] = [
  { x: x3, y: [1, 2, 3], label: 'y1' }, { x: x3, y: [2, 4, 6], label: 'y2' }, { x: x3, y: [3, 6, 9], label: 'y3' },
]

export function matplotlibIntros(scenes: readonly ChapterScene[]) {
  return concepts.map((concept, index) => ({
    content: <FitScene key={index} min={0.7} probe><ConceptDemo concept={concept} /></FitScene>,
    guide: { title: scenes[index].title, paragraphs: [concept.guide], takeaway: concept.takeaway },
  }))
}

/* ---------- 1 · 도화지와 붓 ---------- */

const canvasCases = [
  { label: 'plt.plot(y)', lines: ['y = [2, 4, 6]', 'plt.plot(y)', 'plt.show()'], actions: ['y 값 준비', '선 그리기', '화면에 보이기'],
    figure: { size: [4, 3], axes: [{ lines: [{ y: y3 }] }] } as Figure, note: '가로축은 0, 1, 2가 자동으로 붙습니다.' },
  { label: 'plt.plot(x, y)', lines: ['x = [1, 2, 3]', 'y = [2, 4, 6]', 'plt.plot(x, y)', 'plt.show()'], actions: ['x 값 준비', 'y 값 준비', '선 그리기', '화면에 보이기'],
    figure: { size: [4, 3], axes: [{ lines: [{ x: x3, y: y3 }] }] } as Figure, note: 'x가 1일 때 y는 2 — x와 y의 개수가 같아야 합니다.' },
  { label: 'figsize · facecolor', lines: ['plt.figure(figsize=(3, 2), facecolor="lightgreen")', 'plt.plot(x, y)', 'plt.show()'], actions: ['도화지 펼치기', '선 그리기', '화면에 보이기'],
    figure: { size: [3, 2], face: 'lightgreen', axes: [{ lines: [{ x: x3, y: y3 }] }] } as Figure, note: '가로 3 × 세로 2(인치) 도화지, 바깥 배경은 연두색' },
] as const

function CanvasCase({ item }: { item: typeof canvasCases[number] }) {
  const { beat, controls } = useExampleSteps(item.actions)
  const done = beat === item.actions.length
  const drawAt = item.lines.findIndex(line => line.includes('plot(')) + 1
  const opened = item.lines[0].startsWith('plt.figure')
  return <>
    {controls}
    <Flow wrap label="코드 한 줄과 도화지">
      <div className="flow-col wide"><RunCell n={1} lines={item.lines} run={beat} /></div>
      <PlotFigure key={beat >= drawAt ? 'drawn' : 'blank'} figure={item.figure} empty={beat < drawAt}
        className={done ? 'mpl-shown' : 'mpl-hidden-canvas'} draw="on"
        caption={done ? item.note : beat >= drawAt ? '아직 화면에 보이지 않음 — show()가 보여 줍니다' : opened && beat >= 1 ? '빈 도화지' : '아직 도화지 없음'} />
    </Flow>
  </>
}

function Canvas() {
  const [pick, setPick] = useState(0)
  return <div className="flow-stack mpl-scene mpl-stack">
    <Choice label="그리는 방법" value={pick} onChange={setPick} center options={canvasCases.map((item, value) => ({ value, label: <code>{item.label}</code> }))} />
    <CanvasCase key={pick} item={canvasCases[pick]} />
  </div>
}

/* ---------- 2 · 선 꾸미기 ---------- */

const lineOptions = [
  { code: 'ls=":"', name: 'linestyle', does: '선 모양 · "-" 실선 "--" 파선 ":" 점선 "-." 점·파선', set: { ls: ':' } },
  { code: 'marker="."', name: 'marker', does: '값마다 점 · "o" 원 "s" 사각형 "d" 마름모 "." 작은 점', set: { marker: '.' } },
  { code: 'lw=1', name: 'linewidth', does: '선 굵기', set: { lw: 1 } },
  { code: 'c="red"', name: 'color', does: '선 색', set: { c: 'red' } },
  { code: 'ms=20', name: 'markersize', does: '점 크기', set: { ms: 20 } },
  { code: 'mew=10', name: 'markeredgewidth', does: '점 테두리 굵기', set: { mew: 10 } },
  { code: 'mfc="blue"', name: 'markerfacecolor', does: '점 안쪽 색', set: { mfc: 'blue' } },
  { code: 'mec="blue"', name: 'markeredgecolor', does: '점 테두리 색', set: { mec: 'blue' } },
] as const

function LineOptions() {
  const [on, toggle, reset] = useToggles(lineOptions.length)
  const [last, setLast] = useState(-1)
  const line: PlotLine = Object.assign({ x: x3, y: y3 }, ...lineOptions.filter((_, i) => on[i]).map(option => option.set))
  const needsMarker = lineOptions.some((option, i) => on[i] && i >= 4) && !on[1]
  const picked = lineOptions.filter((_, i) => on[i]).map(option => option.code)
  return <>
    <div className="chapter-switches center mpl-toggles" role="group" aria-label="선 꾸미기 옵션">
      {lineOptions.map((option, i) => <button type="button" className="quiet" key={option.code} aria-pressed={on[i]} onClick={() => { toggle(i); setLast(on[i] ? -1 : i) }}><code>{option.code}</code></button>)}
      <button type="button" className="quiet" onClick={() => { reset(); setLast(-1) }} disabled={!on.some(Boolean)}>모두 끄기</button>
    </div>
    <Flow wrap label="옵션을 켜면 선이 바뀌는 그림">
      <div className="flow-col wide">
        <Cell n={2} lines={['plt.figure(figsize=(3, 3))', `plt.plot(x, y${picked.map(code => ', ' + code).join('')})`, 'plt.show()']} mark={[1]} on />
        <Note tone={needsMarker ? 'warn' : 'info'}>{needsMarker ? '점 옵션(ms·mew·mfc·mec)은 marker를 켜야 보입니다.' : last >= 0 ? <><code>{lineOptions[last].name}</code> · {lineOptions[last].does}</> : '옵션을 눌러 켜고 끄며 선이 어떻게 바뀌는지 보세요.'}</Note>
      </div>
      <PlotFigure figure={{ size: [3, 3], axes: [{ lines: [line] }] }} draw="still" />
    </Flow>
  </>
}

const target: PlotLine = { x: px, y: py, ls: ':', c: 'red', marker: 'd', ms: 6, mfc: 'black', mec: 'violet' }
const targetSteps = [
  { action: '점선으로', code: 'ls=":"', set: { ls: ':' } },
  { action: '빨간 선으로', code: 'c="red"', set: { c: 'red' } },
  { action: '마름모 점 찍기', code: 'marker="d", ms=6', set: { marker: 'd', ms: 6 } },
  { action: '점 안쪽 검정', code: 'mfc="black"', set: { mfc: 'black' } },
  { action: '점 테두리 보라', code: 'mec="violet"', set: { mec: 'violet' } },
] as const

function TargetPractice() {
  const { beat, controls } = useExampleSteps(targetSteps.map(step => step.action))
  const line: PlotLine = Object.assign({ x: px, y: py }, ...targetSteps.slice(0, beat).map(step => step.set))
  const done = beat === targetSteps.length
  return <>
    {controls}
    <Flow wrap label="목표 그림과 내 그림 비교">
      <PlotFigure figure={{ size: [5, 3], axes: [{ lines: [target] }] }} draw="still" caption="목표 그림" className="mpl-target" />
      <PlotFigure figure={{ size: [5, 3], axes: [{ lines: [line] }] }} draw="still" caption={done ? '목표와 같아요' : '내 그림'} className={done ? 'mpl-match' : undefined} />
    </Flow>
    <Cell n={3} lines={['x = np.arange(0, 8)', 'y = [5, 2, 3, 6, 8, 7, 5, 7]', 'plt.figure(figsize=(5, 3))', `plt.plot(x, y${targetSteps.slice(0, beat).map(step => ', ' + step.code).join('')})`, 'plt.show()']} mark={beat ? [3] : []} on />
  </>
}

function LineStyle() {
  const [pick, setPick] = useState(0)
  return <div className="flow-stack mpl-scene">
    <Choice label="선 꾸미기" value={pick} onChange={setPick} center options={[{ value: 0, label: '옵션 하나씩 켜기' }, { value: 1, label: '목표 그림 따라 그리기' }]} />
    {pick === 0 ? <LineOptions /> : <TargetPractice />}
  </div>
}

/* ---------- 3 · 나란히 · 축 범위 ---------- */

const subplotSteps = [
  { action: '넓은 도화지', lines: ['plt.figure(figsize=(10, 3))'] },
  { action: '첫째 칸 고르기', lines: ['plt.subplot(1, 2, 1)'] },
  { action: '첫째 칸에 그리기', lines: ['plt.plot(x, y, ls="--", c="green", marker=".", mew=3)'] },
  { action: '둘째 칸 고르기', lines: ['plt.subplot(1, 2, 2)'] },
  { action: '둘째 칸에 그리기', lines: ['plt.plot(x, y, ls=":", c="red", marker="d", ms=6,', '         mfc="black", mec="violet")'] },
] as const
const greenLine: PlotLine = { x: px, y: py, ls: '--', c: 'green', marker: '.', mew: 3 }

function Subplots() {
  const { beat, controls } = useExampleSteps(subplotSteps.map(step => step.action))
  const lines = subplotSteps.slice(0, beat).flatMap(step => step.lines)
  const left: Axes | null = beat >= 2 ? { lines: [greenLine], mark: beat === 2 } : beat === 1 ? { mark: true } : null
  const right: Axes | null = beat >= 5 ? { lines: [target], mark: true } : beat === 4 ? { mark: true } : null
  return <>
    {controls}
    <div className="flow-col wide mpl-wide">
      <PlotFigure figure={{ size: [10, 3], grid: [1, 2], axes: [left, right] }} empty={beat === 0} draw="on"
        caption={beat === 0 ? '아직 도화지 없음' : beat === 1 ? '1행 2열 도화지' : beat === 2 || beat === 4 ? '고른 칸 — 다음 plt. 명령이 여기에 그려짐' : '두 그래프를 나란히'} />
      <Cell n={4} lines={lines.length ? lines : ['# 위 버튼을 눌러 한 줄씩 실행하세요']} mark={lines.length ? [lines.length - 1] : []} on={beat > 0} />
    </div>
  </>
}

const rangeOptions = [
  { code: 'plt.ylim(-2, 12)', does: '세로축 범위 −2 ~ 12' },
  { code: 'plt.xlim(-4, 10)', does: '가로축 범위 −4 ~ 10' },
  { code: 'plt.grid()', does: '눈금선(격자)' },
] as const
const plumLine: PlotLine = { x: px, y: py, ls: '-.', c: 'plum', marker: 's', mew: 1, mfc: 'white', lw: 3 }

function Ranges() {
  const [on, toggle] = useToggles(rangeOptions.length)
  const axes: Axes = { lines: [plumLine], ylim: on[0] ? [-2, 12] : undefined, xlim: on[1] ? [-4, 10] : undefined, grid: on[2] }
  return <>
    <div className="chapter-switches center mpl-toggles" role="group" aria-label="축 범위와 격자">
      {rangeOptions.map((option, i) => <button type="button" className="quiet" key={option.code} aria-pressed={on[i]} onClick={() => toggle(i)}><code>{option.code}</code></button>)}
    </div>
    <Flow wrap label="축 범위를 바꾼 그래프">
      <PlotFigure figure={{ size: [5, 4], axes: [axes] }} draw="still" />
      <div className="flow-col wide">
        <Cell n={5} lines={['plt.figure(figsize=(5, 4))', 'plt.plot(x, y, ls="-.", c="plum", marker="s",', '         mew=1, mfc="white", lw=3)', ...rangeOptions.filter((_, i) => on[i]).map(option => option.code), 'plt.show()']} on />
        <Note tone="info">{on[0] || on[1] ? '범위를 넓히면 선이 가운데로 모여 보입니다.' : '버튼을 눌러 축 범위와 격자를 켜 보세요.'}</Note>
      </div>
    </Flow>
  </>
}

function SideBySide() {
  const [pick, setPick] = useState(0)
  return <div className="flow-stack mpl-scene">
    <Choice label="나란히와 축 범위" value={pick} onChange={setPick} center options={[{ value: 0, label: <code>subplot</code> }, { value: 1, label: '축 범위와 격자' }]} />
    {pick === 0 ? <Subplots /> : <Ranges />}
  </div>
}

/* ---------- 4 · 범례 · 제목 · 저장 ---------- */

const decorateSteps = [
  { action: 'y1 선 그리기', lines: ['plt.plot(x, y1, label="y1",', '         marker="o")'] },
  { action: 'y2 선 그리기', lines: ['plt.plot(x, y2, label="y2",', '         marker="s")'] },
  { action: 'y3 선 그리기', lines: ['plt.plot(x, y3, label="y3",', '         marker="d")'] },
  { action: '범례 붙이기', lines: ['plt.legend()'] },
  { action: '제목·축 이름', lines: ['plt.title("첫 번째 그래프")', 'plt.xlabel("x 값")', 'plt.ylabel("y 값")'] },
  { action: '파일로 저장', lines: ['plt.savefig("ch12_first_chart.png",', '            dpi=300)'] },
  { action: '화면에 보이기', lines: ['plt.show()'] },
] as const
const markedLines: readonly PlotLine[] = threeLines.map((line, i) => ({ ...line, marker: (['o', 's', 'd'] as const)[i] }))

function SavedFile({ on, blank }: { on: boolean; blank?: boolean }) {
  return <div className="mpl-file-card" data-on={on} data-blank={blank || undefined}>
    <span className="mpl-file-name">ch12_first_chart.png</span>
    {blank ? <div className="mpl-blank">빈 그림</div> : <PlotFigure figure={{ size: [4, 3], axes: [{ lines: markedLines, legend: true, title: '첫 번째 그래프', xlabel: 'x 값', ylabel: 'y 값' }] }} draw="still" />}
  </div>
}

function Decorate() {
  const { beat, controls } = useExampleSteps(decorateSteps.map(step => step.action))
  const lines = foldSteps(decorateSteps, beat)
  const axes: Axes = { lines: markedLines.slice(0, Math.min(beat, 3)), legend: beat >= 4, title: beat >= 5 ? '첫 번째 그래프' : undefined, xlabel: beat >= 5 ? 'x 값' : undefined, ylabel: beat >= 5 ? 'y 값' : undefined }
  return <>
    {controls}
    <Flow wrap label="꾸미고 저장하는 그래프">
      <div className="flow-col wide">
        <Cell n={6} lines={['plt.figure(figsize=(4, 3))', ...lines]} mark={lines.length ? [lines.length] : []} on />
      </div>
      <PlotFigure figure={{ size: [4, 3], axes: [axes] }} draw="still" className={beat === decorateSteps.length ? 'mpl-shown' : 'mpl-hidden-canvas'}
        caption={beat === decorateSteps.length ? '노트북 화면에 나타남' : '도화지 위에 그리는 중'} />
      <SavedFile on={beat >= 6} />
    </Flow>
  </>
}

function SaveLate() {
  const { beat, controls } = useExampleSteps(['화면에 먼저 보이기', '그다음 저장하기'])
  return <>
    {controls}
    <Flow wrap label="show 다음에 저장한 경우">
      <div className="flow-col wide">
        <Cell n={7} lines={['# … 선·범례·제목까지 그린 뒤', ...['plt.show()', 'plt.savefig("ch12_first_chart.png", dpi=300)'].slice(0, beat)]} mark={beat ? [beat] : []} on />
        <Note tone={beat === 2 ? 'warn' : 'info'}>{beat === 2 ? 'show가 도화지를 내려놓아서 빈 그림이 저장될 수 있습니다. savefig는 show보다 먼저!' : 'show를 먼저 부르면 어떻게 될까요?'}</Note>
      </div>
      <SavedFile on={beat >= 2} blank />
    </Flow>
  </>
}

function LegendSave() {
  const [pick, setPick] = useState(0)
  return <div className="flow-stack mpl-scene">
    <Choice label="꾸미기와 저장" value={pick} onChange={setPick} center options={[{ value: 0, label: '꾸미고 저장하기' }, { value: 1, label: 'show 다음에 저장하면?' }]} />
    {pick === 0 ? <Decorate /> : <SaveLate />}
  </div>
}

/* ---------- 5 · 막대그래프 ---------- */

const barSteps = [
  { action: '도화지 펼치기', lines: ['plt.figure(figsize=(4, 3))'] },
  { action: '막대 그리기', lines: ['plt.bar(ages, change_2021,', '        color="#4F83CC")'] },
  { action: '제목·축 이름', lines: ['plt.title("2020→2021 연령대별 결혼 증감률")', 'plt.xlabel("연령대")', 'plt.ylabel("증감률 (%)")'] },
  { action: '가로 눈금선', lines: ['plt.grid(axis="y", alpha=0.3)'] },
  { action: '화면에 보이기', lines: ['plt.show()'] },
] as const
const bars2021: Axes = { bars: { labels: ages, values: change2021, color: '#4F83CC' } }

function BarDraw() {
  const { beat, controls } = useExampleSteps(barSteps.map(step => step.action))
  const lines = barSteps.slice(0, beat).flatMap(step => step.lines)
  const axes: Axes = { ...(beat >= 2 ? bars2021 : {}), title: beat >= 3 ? '2020→2021 연령대별 결혼 증감률' : undefined, xlabel: beat >= 3 ? '연령대' : undefined, ylabel: beat >= 3 ? '증감률 (%)' : undefined, grid: beat >= 4 ? 'y' : undefined }
  return <>
    {controls}
    <Flow wrap label="막대그래프 그리기">
      <div className="flow-col wide">
        <RunCell n={8} lines={barSteps.flatMap(step => step.lines)} run={lines.length} />
        <Note tone={beat === barSteps.length ? 'good' : 'info'}>{beat === barSteps.length ? '막대가 아래로 = 줄었다. 청소년이 −42.68%로 가장 크게 줄었습니다.' : '값: 청소년 −42.68 · 청년 −10.84 · 중장년 −3.94'}</Note>
      </div>
      <PlotFigure key={beat >= 2 ? 'bars' : 'none'} figure={{ size: [4, 3], axes: [axes] }} empty={beat === 0} draw="on" className={beat === barSteps.length ? 'mpl-shown' : 'mpl-hidden-canvas'} />
    </Flow>
  </>
}

function BarAsLine() {
  return <Flow wrap label="같은 값을 막대와 선으로">
    <PlotFigure figure={{ size: [4, 3], axes: [{ ...bars2021, title: '막대 · 항목끼리 비교' }] }} draw="still" />
    <PlotFigure figure={{ size: [4, 3], axes: [{ lines: [{ x: [0, 1, 2], y: change2021, marker: 'o' }], xcats: ages, title: '선 · 없는 흐름이 보임' }] }} draw="on" className="mpl-wrong" />
    <Note tone="warn">연령대는 서로 다른 항목입니다. 선으로 이으면 청소년과 청년 “사이”에 값이 있는 것처럼 보입니다.</Note>
  </Flow>
}

function TwoYears() {
  const { beat, controls } = useExampleSteps(['두 해를 나란히', '세로축 범위 맞추기'])
  const same = beat === 2
  const axesOf = (values: readonly number[], title: string): Axes => ({ bars: { labels: ages, values }, title, ylim: same ? [-50, 30] : undefined, grid: 'y' })
  return <>
    {controls}
    <div className="flow-col wide mpl-wide">
      <PlotFigure figure={{ size: [8, 3], grid: [1, 2], axes: beat ? [axesOf(change2021, '2020→2021'), axesOf(change2022, '2021→2022')] : [null, null] }} empty={beat === 0} draw="still" />
      <Cell n={9} lines={['plt.subplot(1, 2, 1)', 'plt.bar(ages, change_2021)', ...(same ? ['plt.ylim(-50, 30)'] : []), 'plt.subplot(1, 2, 2)', 'plt.bar(ages, change_2022)', ...(same ? ['plt.ylim(-50, 30)'] : [])]} on={beat > 0} />
      <Note tone={same ? 'good' : beat ? 'warn' : 'info'}>{same ? '범위가 같아야 막대 높이를 공정하게 비교할 수 있습니다.' : beat ? '두 칸의 세로축 눈금이 다릅니다. 작은 변화가 크게 보일 수 있어요.' : '두 해의 증감률을 나란히 놓아 봅니다.'}</Note>
    </div>
  </>
}

/* The Notion original's optional '더 알아보기' after 12-10: plt.barh and plt.text, with 12-6's foods. */
const foods = ['치킨', '닭갈비', '삼겹살', '공기밥', '닭가슴살', '아보카도', '우유']
const kcal = [840, 585, 661, 310, 120, 322, 122]
const barhSteps = [
  { action: '자료 준비', lines: ['foods = ["치킨", "닭갈비", "삼겹살", "공기밥",', '         "닭가슴살", "아보카도", "우유"]', 'kcal = [840, 585, 661, 310, 120, 322, 122]'] },
  { action: '가로 막대 그리기', lines: ['plt.figure(figsize=(5, 3))', 'plt.barh(foods, kcal, color="#3B9C88")'] },
  { action: '막대 끝에 숫자', lines: ['for i in range(len(kcal)):', '    plt.text(kcal[i], i, f" {kcal[i]}", va="center")'] },
  { action: '제목·축 이름·범위', lines: ['plt.title("음식 칼로리")', 'plt.xlabel("칼로리 (kcal)")', 'plt.xlim(0, 1000)'] },
  { action: '화면에 보이기', lines: ['plt.show()'] },
] as const
const barhNotes = [
  '항목 이름이 길거나 많으면 가로 막대가 읽기 편합니다. 12-6의 음식 칼로리로 그립니다.',
  '음식 이름 7개와 칼로리 7개를 같은 순서로 담았습니다.',
  'barh는 첫 항목(치킨)을 맨 아래에 그립니다. 이름은 왼쪽에 한 줄로 읽힙니다.',
  'i번째 막대의 끝(x = kcal[i], y = i)에 숫자를 적습니다. va="center"는 막대 가운데 높이에 맞춥니다.',
  'xlim(0, 1000)으로 오른쪽에 숫자가 들어갈 자리를 둡니다.',
  '치킨 840 kcal가 가장 높고 닭가슴살 120 kcal가 가장 낮습니다.',
]

function BarAcross() {
  const { beat, controls } = useExampleSteps(barhSteps.map(step => step.action))
  const lines = foldSteps(barhSteps, beat)
  const axes: Axes = {
    ...(beat >= 2 ? { bars: { labels: foods, values: kcal, color: '#3B9C88', horizontal: true, valueText: beat >= 3 } } : {}),
    title: beat >= 4 ? '음식 칼로리' : undefined, xlabel: beat >= 4 ? '칼로리 (kcal)' : undefined, xlim: beat >= 4 ? [0, 1000] : undefined,
  }
  return <>
    {controls}
    <Flow wrap label="가로 막대 그리기">
      <div className="flow-col wide">
        <RunCell n={9} lines={lines.length ? lines : ['# 위 버튼을 눌러 한 단계씩 실행하세요']} run={lines.length} />
        <Note tone={beat === barhSteps.length ? 'good' : 'info'}>{barhNotes[beat]}</Note>
      </div>
      <PlotFigure key={beat >= 2 ? 'barh' : 'none'} figure={{ size: [5, 3], axes: [axes] }} empty={beat < 2} draw="on" className={beat === barhSteps.length ? 'mpl-shown' : 'mpl-hidden-canvas'} />
    </Flow>
  </>
}

function Bars() {
  const [pick, setPick] = useState(0)
  return <div className="flow-stack mpl-scene mpl-stack">
    <Choice label="막대그래프" value={pick} onChange={setPick} center options={[{ value: 0, label: '막대로 그리기' }, { value: 1, label: '선으로 그리면?' }, { value: 2, label: '두 해 나란히' }, { value: 3, label: '가로 막대(선택)' }]} />
    {pick === 0 ? <BarDraw /> : pick === 1 ? <BarAsLine /> : pick === 2 ? <TwoYears /> : <BarAcross />}
  </div>
}

export function MatplotlibScene({ step }: { step: number }) {
  if (step === 0) return <Canvas />
  if (step === 1) return <LineStyle />
  if (step === 2) return <SideBySide />
  if (step === 3) return <LegendSave />
  return <Bars />
}
