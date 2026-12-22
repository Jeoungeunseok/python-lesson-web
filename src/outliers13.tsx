import { useState, type ReactNode } from 'react'
import type { ChapterScene } from './IntroLesson'
import { Cell, FitScene, Note } from './flow'
import { Choice, useExampleSteps } from './parts'
import { ConceptDemo, type Concept } from './matplotlib12'
import { PromptLab, type PromptAnswer, type PromptRule } from './promptLab'
import { Icon } from './icons'
import { CodeLine, Stat, Swap, fmt } from './data13'

/* Lecture 13 · chapter 13-4: outliers. Mean against median, the IQR fence, box plots, the common
   textbook treatment run as is, checking years worked against the age band (a contradiction needs
   no assumption; a cut-off number does), holding one cell instead of a row, the salary cut-off with
   its reason and what happens when it moves, and asking AI to clean the data. */

/* ---------- mean and median on a line of people ---------- */

const people = [20, 35, 50, 60, 75, 90, 110, 130, 160]
function DotLine({ far }: { far: boolean }) {
  const values = far ? [...people.slice(0, -1), 400] : people
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  const x = (v: number) => `${Math.min(v, 300) / 300 * 100}%`
  return <div className="c13-dotline">
    <div className="c13-dotline-axis">
      {values.map((v, i) => <span key={i} className="c13-dot" data-far={far && i === values.length - 1 || undefined} style={{ left: x(v) }} />)}
      <span className="c13-marker" data-kind="median" style={{ left: x(75) }}>중앙값</span>
      <span className="c13-marker" data-kind="mean" style={{ left: x(mean) }}>평균</span>
      {far && <span className="c13-far">→ 5.6 × 10^74</span>}
    </div>
    <div className="c13-dotline-scale"><span>0</span><span>10만</span><span>20만</span><span>30만 달러</span></div>
  </div>
}

const mmSteps = ['평균 · 중앙값', '큰 값 하나 빼면?', '위아래 5% 떼면?', '무엇을 쓸까?'] as const
const mmCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'print(data["연봉"].mean(), data["연봉"].median())', 's.sort_values().iloc[:-1].mean()    # 가장 큰 값 하나만 빼고', 's.sort_values().iloc[k:-k].mean()   # 위아래 5%씩 떼고 (절사평균)',
  's.median()    # 보통 얼마? → 중앙값 · 합계는 정리한 뒤 평균 × 개수']
const mmNotes = ['연봉의 평균과 중앙값을 나란히 놓고 봅니다.',
  '13-3에서 채운 5.6 × 10^74 하나가 평균을 70자리 숫자로 끌고 갔습니다. 중앙값은 가운데 값이라 거의 흔들리지 않습니다.',
  '가장 큰 값 하나를 빼도 평균은 3.3 × 10^19, 중앙값의 약 440조 배입니다. 8 × 10^23이 하나 더 있기 때문입니다. 위의 6개를 빼야 226,033이 되고, 그래도 중앙값의 3배입니다. “큰 값 하나만 빼면 되겠지”는 이 자료에서 통하지 않습니다.',
  '위아래 5%씩 떼고 낸 평균(절사평균)은 83,032로 중앙값 75,410에 가까워집니다. 심사에서 최고·최저 점수를 빼고 평균을 내는 것과 같은 생각입니다.',
  '신입이 “이 회사 보통 연봉이 얼마예요?”라고 물으면 중앙값으로 답합니다. 경리팀이 “이번 달 통장에 월급을 얼마 넣어 둘까?”를 계산할 때는 평균 × 직원 수가 맞습니다. 중앙값 × 직원 수로 넣으면 많이 받는 사람의 몫이 모자랍니다.'] as const
const mmThird = [undefined, undefined, { label: '큰 값 하나 뺀 평균', value: '3.3 × 10^19' }, { label: '절사평균 (5%)', value: '83,032' }, { label: '절사평균 (5%)', value: '83,032' }] as const

/** Which number answers which question: the typical value, the total, or size without the few far values. */
const measures = [
  { ask: '보통 얼마 받나?', who: '지우의 질문', use: '중앙값', why: '튀는 값이 절반 아래면 흔들리지 않습니다', here: '75,410', ok: true },
  { ask: '모두 합치면 얼마?', who: '예산 · 총 매출', use: '평균 (정리한 뒤)', why: '평균 × 개수 = 합계. 중앙값으로는 합계를 못 구합니다', here: '지금 2.3 × 10^70 → 정리 뒤 97,180', ok: false },
  { ask: '크기도 살리고 싶다', who: '튀는 값만 덜기', use: '절사평균', why: '위아래 같은 비율만 떼고 나머지 크기는 반영합니다', here: '83,032', ok: true },
] as const
function MeasureTable() {
  return <div className="c13-measure" role="table" aria-label="목적별로 고르는 값">
    <div className="c13-measure-row c13-measure-head" role="row"><span role="columnheader">알고 싶은 것</span><span role="columnheader">쓸 값</span><span role="columnheader">이유</span><span role="columnheader">이 자료에서</span></div>
    {measures.map(m => <div key={m.ask} className="c13-measure-row" role="row">
      <span role="cell"><b>{m.ask}</b><small>{m.who}</small></span>
      <span role="cell"><em>{m.use}</em></span>
      <span role="cell">{m.why}</span>
      <span role="cell" data-ok={m.ok || undefined}>{m.here}</span>
    </div>)}
  </div>
}

function MeanMedian() {
  const { beat, controls } = useExampleSteps(mmSteps)
  const third = mmThird[beat]
  return <div className="flow-stack c13-scene">
    {controls}
    <div className="c13-row">
      <Stat label="평균" value={beat >= 1 ? '2.3 × 10^70' : '?'} tone="bad" />
      <Stat label="중앙값" value={beat >= 1 ? '75,410' : '?'} tone="good" />
      <Stat label={third?.label ?? '다음 단계'} value={third?.value ?? '?'} tone={beat >= 3 ? 'good' : 'bad'} />
    </div>
    {beat === 4 ? <MeasureTable /> : <DotLine far={beat >= 1} />}
    <CodeLine code={mmCode[beat]} />
    <Note tone={beat === 1 ? 'warn' : 'info'}>{mmNotes[beat]}</Note>
  </div>
}

/* ---------- quartiles: line up, cut into four, fence (concept for IQR and the box plot) ---------- */

/* Twelve toy values on a 0 ~ 120 line. Q1 sits between the 3rd and 4th value, Q2 between the 6th and 7th,
   Q3 between the 9th and 10th. The fences fall at Q1 − 1.5 × IQR (below 0) and Q3 + 1.5 × IQR (≈ 100), so the
   last value, 112, is the one point outside, the same shape as the salary line. */
const toyVals = [10, 15, 20, 26, 31, 36, 41, 46, 51, 57, 62, 112]
const toyQ = [23, 38.5, 54] as const
const toyUp = toyQ[2] + 1.5 * (toyQ[2] - toyQ[0])
const tx = (v: number) => `${v / 120 * 100}%`

/** mode 'iqr': line up → four groups with Q1 · Q2 · Q3 → IQR bracket → 1.5× fences.
    mode 'box': the same line folds into a box plot: box → median → whiskers → only the outside point stays. */
function Quartiles({ beat, mode }: { beat: number; mode: 'iqr' | 'box' }) {
  const box = mode === 'box'
  const cut = !box && beat >= 1
  const fence = box ? beat >= 3 : beat >= 3
  return <div className="c13-q" data-mode={mode} data-beat={beat}>
    <div className="c13-q-axis">
      {!box && [0, 1, 2, 3].map(g => <span key={g} className="c13-q-group" data-on={cut || undefined}
        style={{ left: tx(g === 0 ? 0 : toyQ[g - 1]), width: `calc(${tx(g === 3 ? 120 : toyQ[g])} - ${tx(g === 0 ? 0 : toyQ[g - 1])})` }}>4분의 1</span>)}
      {!box && toyQ.map((q, i) => <span key={q} className="c13-q-cut" data-on={cut || undefined} style={{ left: tx(q) }}><b>{['Q1', 'Q2', 'Q3'][i]}</b><small>{i === 1 ? '중앙값' : i === 0 ? '25%' : '75%'}</small></span>)}
      <span className="c13-q-iqr" data-on={(!box && beat >= 2) || (box && beat >= 1) || undefined} style={{ left: tx(toyQ[0]), width: `calc(${tx(toyQ[2])} - ${tx(toyQ[0])})` }}>
        {box ? <i className="c13-q-med" data-on={beat >= 2 || undefined} style={{ left: `${(toyQ[1] - toyQ[0]) / (toyQ[2] - toyQ[0]) * 100}%` }} /> : <em>IQR = Q3 − Q1</em>}</span>
      {box && <span className="c13-q-whisker" data-on={beat >= 3 || undefined} style={{ left: tx(10), width: `calc(${tx(62)} - ${tx(10)})` }} />}
      <span className="c13-q-fence" data-on={fence || undefined} style={{ left: tx(toyUp) }}><b>{box ? '울타리' : '위 경계'}</b>Q3 + 1.5×IQR</span>
      {!box && <span className="c13-q-low" data-on={fence || undefined}>← 아래 경계 Q1 − 1.5×IQR은 0보다 아래</span>}
      {toyVals.map((v, i) => {
        const out = v > toyUp
        const hide = box && beat >= 4 && !out
        return <span key={i} className="c13-q-dot" data-out={(out && fence) || undefined} data-hide={hide || undefined} style={{ left: tx(v) }} />
      })}
    </div>
    {fence && <small className="c13-q-note">{box ? '상자 = 가운데 절반 · 선 = 중앙값 · 수염 = 울타리 안 가장 먼 값 · 점 = 울타리 밖' : '울타리 밖의 점 = 확인할 후보'}</small>}
  </div>
}

/* ---------- IQR on a number line ---------- */

const span = [-100000, 400000]
const pos = (v: number) => `${(v - span[0]) / (span[1] - span[0]) * 100}%`
function IqrLine({ beat }: { beat: number }) {
  return <div className="c13-iqr" data-beat={beat}>
    <div className="c13-iqr-axis">
      <span className="c13-iqr-neg" style={{ left: 0, width: pos(0) }}>음수</span>
      <span className="c13-iqr-box" data-on={beat >= 1 || undefined} style={{ left: pos(38171), width: `calc(${pos(120759)} - ${pos(38171)})` }}><i>IQR 82,588</i></span>
      <span className="c13-iqr-tick" style={{ left: pos(38171) }}><b>Q1</b>38,171</span>
      <span className="c13-iqr-tick" style={{ left: pos(120759) }}><b>Q3</b>120,759</span>
      <span className="c13-iqr-fence" data-on={beat >= 2 || undefined} style={{ left: pos(-85711) }}><b>아래 경계</b>−85,711</span>
      <span className="c13-iqr-fence" data-on={beat >= 2 || undefined} data-old={beat >= 5 || undefined} style={{ left: pos(244641) }}><b>{beat >= 5 ? '1.5배' : '위 경계'}</b>244,641</span>
      <span className="c13-iqr-fence" data-wide data-on={beat >= 5 || undefined} style={{ left: pos(368523) }}><b>3배</b>368,523</span>
      <span className="c13-iqr-one" data-on={beat >= 3 || undefined} style={{ left: pos(1) }}>1달러</span>
    </div>
  </div>
}

const iqrSteps = ['Q1·Q3 구하기', 'IQR = Q3 − Q1', '1.5배 경계', '1달러는?', '3배로 넓히면?'] as const
const iqrCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'q1, q3 = data["연봉"].quantile(0.25), data["연봉"].quantile(0.75)', 'iqr = q3 - q1', 'lower, upper = q1 - 1.5 * iqr, q3 + 1.5 * iqr', '(data["연봉"] < lower).sum()', 'upper3 = q3 + 3 * iqr    # 1.5 대신 3']
const iqrNotes = ['줄을 세웠을 때 25% 지점이 Q1, 75% 지점이 Q3입니다.', 'Q1 38,171 · Q3 120,759', '가운데 50%가 퍼진 폭 IQR = 82,588', '그 1.5배 밖이 확인할 후보입니다. 아래 경계는 −85,711, 위 경계는 244,641입니다.',
  '0개 · 아래 경계가 음수라 1달러도 ‘정상 범위’입니다. IQR은 만능 판정기가 아닙니다.',
  '위 경계가 368,523으로 넓어져 후보가 1,069개 → 362개로 줄어듭니다. 1.5배는 박스플롯을 만든 통계학자 튜키가 정한 관례이고, 3배는 확실히 튀는 값만 볼 때 씁니다.']

function IqrScene() {
  const { beat, controls } = useExampleSteps(iqrSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <IqrLine beat={beat} />
    <CodeLine code={iqrCode[beat]} />
    <Note tone={beat === 4 ? 'warn' : 'info'}>{iqrNotes[beat]}</Note>
  </div>
}

/* ---------- box plots ---------- */

type Five = { lo: number; q1: number; med: number; q3: number; hi: number; outs: readonly number[]; max: number; unit: string; scale: readonly number[] }
const boxes: Readonly<Record<string, Five>> = {
  all: { lo: 1, q1: 38171, med: 75410, q3: 120759, hi: 244510, outs: [], max: 5.6e74, unit: '연봉', scale: [] },
  under: { lo: 1, q1: 38000, med: 75000, q3: 120000, hi: 242951, outs: [260000, 300000, 350000, 420000, 500000, 640000, 760000, 988273], max: 1000000, unit: '연봉 (100만 달러 미만)', scale: [0, 250000, 500000, 750000, 1000000] },
  years: { lo: 1, q1: 5, med: 10, q3: 20, hi: 42, outs: [45, 50, 55, 60, 70, 82, 99, 100], max: 100, unit: '연차 (년)', scale: [0, 25, 50, 75, 100] },
}

/* Salary on a log axis: the box plot of log10(salary). Fences 6,784 ~ 679,514 dollars; every value under
   1,000 dollars (724) falls out below. Positions are log10 values on a 0 ~ 8 axis (1 dollar ~ 1억 dollars). */
const logBox = { lo: Math.log10(6800), q1: Math.log10(38171), med: Math.log10(75410), q3: Math.log10(120759), hi: Math.log10(675000),
  low: [0, 0.6, 1.3, 2, 2.5, 2.9, 3.3, 3.6], high: [5.9, 6.2, 6.6, 7.1] }
function LogBox() {
  const x = (v: number) => `${v / 8 * 100}%`
  return <div className="c13-box">
    <div className="c13-box-line">
      <span className="c13-whisker" style={{ left: x(logBox.lo), width: `calc(${x(logBox.hi)} - ${x(logBox.lo)})` }} />
      <span className="c13-box-body" style={{ left: x(logBox.q1), width: `calc(${x(logBox.q3)} - ${x(logBox.q1)})` }}><i style={{ left: `${(logBox.med - logBox.q1) / (logBox.q3 - logBox.q1) * 100}%` }} /></span>
      {[...logBox.low, ...logBox.high].map(v => <span key={v} className="c13-out" data-low={v < 3 || undefined} style={{ left: x(v) }} />)}
      <span className="c13-far">→ 10^74</span>
    </div>
    <div className="c13-box-scale">{[[0, '1'], [2, '100'], [4, '1만'], [6, '100만'], [8, '1억']].map(([v, t]) => <span key={v} style={{ left: x(+v) }}>{t}</span>)}</div>
    <small className="c13-chapter">연봉(달러) · 로그 축: 1 → 100 → 1만이 같은 간격 · 빨간 점 = 1,000달러 미만</small>
  </div>
}

function BoxPlot({ kind }: { kind: keyof typeof boxes }) {
  const b = boxes[kind]
  if (kind === 'all') return <div className="c13-box c13-box-flat"><div className="c13-box-line"><span className="c13-box-squash" /><span className="c13-far">··· 5.6 × 10^74</span></div>
    <small className="c13-chapter">값 하나가 축을 10^74까지 늘려 상자가 0 근처 한 점으로 눌립니다</small></div>
  const x = (v: number) => `${v / b.max * 100}%`
  return <div className="c13-box">
    <div className="c13-box-line">
      <span className="c13-whisker" style={{ left: x(b.lo), width: `calc(${x(b.hi)} - ${x(b.lo)})` }} />
      <span className="c13-box-body" style={{ left: x(b.q1), width: `calc(${x(b.q3)} - ${x(b.q1)})` }}><i style={{ left: `${(b.med - b.q1) / (b.q3 - b.q1) * 100}%` }} /></span>
      {b.outs.map(v => <span key={v} className="c13-out" style={{ left: x(v) }} />)}
    </div>
    <div className="c13-box-scale">{b.scale.map(v => <span key={v} style={{ left: x(v) }}>{fmt(v)}</span>)}</div>
    <small className="c13-chapter">{b.unit} · 상자 = 가운데 50%, 선 = 중앙값, 점 = 확인할 후보(일부만 표시)</small>
  </div>
}

function BoxScene() {
  const [kind, setKind] = useState<keyof typeof boxes | 'log'>('all')
  const notes: Record<string, string> = { all: '연봉 전체로 그리면 가장 큰 값 때문에 상자가 보이지 않습니다.', under: '100만 달러 미만만 그리면 상자가 보입니다. 위쪽에 점이 많지만 점이 찍혔다고 모두 틀린 값은 아닙니다.', years: '연차는 42.5년을 넘는 608명이 점으로 찍힙니다. 이 608명이 정말 다 틀렸을까요?', log: '연봉처럼 큰 쪽 꼬리가 긴 값은 로그 축으로 봅니다. 로그 값으로 경계를 잡으면 6,784 ~ 679,514달러가 되어, 1,000달러 미만 724개가 아래 점으로 모두 걸립니다.' }
  return <div className="flow-stack c13-scene">
    <Choice label="무엇을 그릴까" value={kind} onChange={setKind} center options={[{ value: 'all', label: '연봉 전체' }, { value: 'under', label: '연봉 100만 미만' }, { value: 'years', label: '연차' }, { value: 'log', label: '로그 축' }]} />
    <Swap show={['all', 'under', 'years', 'log'].indexOf(kind)}>{[...(['all', 'under', 'years'] as const).map(k => <BoxPlot key={k} kind={k} />), <LogBox key="log" />]}</Swap>
    <CodeLine code={kind === 'log' ? 'plt.boxplot(np.log10(data.loc[data["연봉"] > 0, "연봉"]), orientation="horizontal")' : kind === 'years' ? 'plt.boxplot(data["연차"].dropna(), orientation="horizontal")' : kind === 'under' ? 'plt.boxplot(data.loc[data["연봉"] < 1000000, "연봉"], orientation="horizontal")' : 'plt.boxplot(data["연봉"].dropna(), orientation="horizontal")'} />
    <Note tone={kind === 'all' ? 'warn' : 'info'}>{notes[kind]}</Note>
  </div>
}

/* ---------- sensitivity: move the cut-off, watch the result (concept for the salary cut-off) ---------- */

const sensRows = [[100, 1166], [1000, 1181], [5000, 1220], [10000, 1260]] as const
function Sensitivity({ beat }: { beat: number }) {
  const shown = beat === 0 ? 1 : beat === 1 ? 4 : 4
  return <div className="c13-sense" data-beat={beat}>
    {sensRows.slice(0, shown).map(([cut, pay], i) => <div key={cut} className="c13-sense-row" data-mine={i === 1 || undefined}>
      <span>기준 {fmt(cut)}달러</span>
      <i style={{ width: `${(pay - 1000) / 260 * 100}%` }} />
      <b>{fmt(pay)}만</b>
    </div>)}
    {beat >= 2 && <div className="c13-sense-band"><b>1,166만 ~ 1,260만</b> 약 8% 안에서 움직임</div>}
    {beat >= 3 && <div className="c13-sense-say">결과를 말할 때: “기준에 따라 평균 월급은 1,166만 ~ 1,260만 원”</div>}
  </div>
}

/* ---------- the common treatment, run as is ---------- */

const bookSteps = ['중앙값으로 바꾸기 실행', '1,000달러 미만 남았나?', '이상한 점 두 가지'] as const
const bookCode = ['# 따라 치지 않고 실행만 합니다', 'for col in ["연봉", "연차"]: … book.loc[outside, col] = book[col].median()', '(book["연봉"] < 1000).sum()', '# 1,000달러 미만은 남고, 연차 608명은 모두 10년이 됨']
const bookNotes = ['IQR 경계 밖의 값을 모두 중앙값으로 바꾸는 방법도 많이 쓰입니다. 복사본에서 그대로 실행합니다.', '연봉 1,069개, 연차 608개가 중앙값으로 바뀌었습니다.',
  '1,000달러 미만 724행은 그대로 남았습니다. 아래 경계가 음수였기 때문입니다.', '① 말이 안 되는 1달러는 남고 ② 연차 608명은 모두 10년이 되었습니다. 이 608명이 정말 다 틀린 값일까요? 확인할 방법이 있을까요?']

type Dot = { at: number; out?: boolean; low?: boolean }
/* Positions in % of each axis. Salary axis 0 ~ 300,000 dollars (median 75,410 = 25%, bound 244,641 = 82%);
   years axis 0 ~ 100 (median 10, bound 42.5). */
const payDots: readonly Dot[] = [{ at: .3, low: true }, { at: .7, low: true }, { at: 1.2, low: true }, { at: 12 }, { at: 17 }, { at: 21 }, { at: 25 }, { at: 29 }, { at: 34 }, { at: 41 }, { at: 50 }, { at: 63 }, { at: 88, out: true }, { at: 93, out: true }, { at: 98, out: true }]
const yearDots: readonly Dot[] = [{ at: 3 }, { at: 5 }, { at: 8 }, { at: 12 }, { at: 15 }, { at: 20 }, { at: 25 }, { at: 31 }, { at: 37 }, { at: 45, out: true }, { at: 50, out: true }, { at: 62, out: true }, { at: 100, out: true }]

/** A number line whose dots outside the IQR bound slide onto the median when the textbook step runs. */
function JumpLine({ name, dots, median, bound, beat, ticks, moved, mark }: {
  name: string; dots: readonly Dot[]; median: number; bound: number; beat: number; ticks: readonly [number, string][]; moved: string; mark: 'low' | 'out' | null
}) {
  return <div className="c13-jump">
    <span className="c13-jump-name">{name}</span>
    <div className="c13-jump-axis">
      <span className="c13-jump-bound" data-right={bound > 70 || undefined} style={{ left: `${bound}%` }}><i>위 경계{name === '연봉' ? ' 24.5만' : ''}</i></span>
      <span className="c13-jump-median" style={{ left: `${median}%` }}><i>중앙값</i></span>
      {dots.map((dot, i) => <b key={i} className="c13-jump-dot" data-out={dot.out || undefined} data-low={dot.low || undefined}
        data-hot={(mark === 'low' && dot.low) || (mark === 'out' && dot.out) || undefined}
        style={{ left: `${beat >= 1 && dot.out ? median : dot.at}%`, transitionDelay: `${i * 0.03}s` }} />)}
      {ticks.map(([at, label]) => <small key={label} style={{ left: `${at}%` }}>{label}</small>)}
    </div>
    <span className="c13-jump-count" data-on={beat >= 1 || undefined}>{moved}</span>
  </div>
}

function BookRun() {
  const { beat, controls } = useExampleSteps(bookSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <div className="c13-jumps">
      <JumpLine name="연봉" dots={payDots} median={25} bound={82} beat={beat} moved="1,069개 → 중앙값" mark={beat === 2 || beat === 3 ? 'low' : null}
        ticks={[[0, '0'], [25, '7.5만'], [100, '30만+ 달러']]} />
      <JumpLine name="연차" dots={yearDots} median={10} bound={42.5} beat={beat} moved="608개 → 10년" mark={beat === 3 ? 'out' : null}
        ticks={[[0, '0'], [42.5, '42.5'], [100, '100년']]} />
      <p className="c13-jump-flag" data-on={beat >= 2 || undefined}><b>1,000달러 미만 724행</b>은 경계 안이라 그대로</p>
    </div>
    <CodeLine code={bookCode[beat]} />
    <Note tone={beat >= 2 ? 'warn' : 'info'}>{bookNotes[beat]}</Note>
  </div>
}

/* ---------- age bands and years worked ---------- */

function AgeBar({ years, band = [25, 34] as const }: { years: number; band?: readonly [number, number] }) {
  const max = 40, min = -10
  const x = (v: number) => `${(v - min) / (max - min) * 100}%`
  const start = band[1] - years
  return <div className="c13-age">
    <div className="c13-age-axis">
      <span className="c13-age-zero" style={{ left: x(0) }}>0세</span>
      <span className="c13-age-band" style={{ left: x(band[0]), width: `calc(${x(band[1])} - ${x(band[0])})` }}>{band[0]}~{band[1]}세</span>
      <span className="c13-age-work" data-bad={start < 0 || undefined} data-odd={start >= 0 && start < 14 || undefined} style={{ left: x(Math.max(start, min)), width: `calc(${x(band[1])} - ${x(Math.max(start, min))})` }}>연차 {years}년</span>
      <span className="c13-age-start" data-bad={start < 0 || undefined} style={{ left: x(Math.max(start, min)) }}>{start}세에 시작?</span>
    </div>
  </div>
}

const answers = [[40, '태어나기 전부터 일함 → 불가능', 'bad'], [22, '12세에 시작 · 이상하지만 불가능하다고 단정할 수 없음', 'warn'], [10, '24세에 시작 · 정상', 'good']] as const

function AgeCheck() {
  const [pick, setPick] = useState(0)
  const { beat, controls } = useExampleSteps(['map으로 상한 붙이기', '연차 > 나이 상한', 'IQR 경계와 비교'] as const)
  return <div className="flow-stack c13-scene">
    <Choice label="응답 고르기" value={pick} onChange={setPick} center options={answers.map(([y], i) => ({ value: i, label: `25~34세 · 연차 ${y}년` }))} />
    <AgeBar years={answers[pick][0]} />
    <Note tone={answers[pick][2] === 'bad' ? 'warn' : answers[pick][2]}>{answers[pick][1]}</Note>
    {controls}
    <div className="c13-row">
      <Stat label="나이 상한 붙임" value={beat >= 1 ? '25-34 → 34' : '?'} />
      <Stat label="연차 > 나이 상한" value={beat >= 2 ? '53명' : '?'} tone={beat >= 2 ? 'bad' : undefined} sub={beat >= 2 ? '가정 없는 모순' : undefined} />
      <Stat label="IQR 경계 밖 608명 중 모순" value={beat >= 3 ? '45명' : '?'} sub={beat >= 3 ? '563명은 모순 없음 · 경계 안에도 8명' : undefined} tone={beat >= 3 ? 'info' : undefined} />
    </div>
    <CodeLine code={['age_max = data["나이"].map(age_upper)', 'age_max = data["나이"].map(age_upper)', 'wrong = data["연차"] > age_max', 'over = data["연차"] > upper; (over & wrong).sum()'][beat]} />
  </div>
}

/* ---------- a cut-off number is a hypothesis ---------- */

const cuts = [['나이 상한', 53, '가정 없음 · 태어나기 전부터'], ['상한 − 14', 116, '“14세 전엔 일할 수 없다”'], ['상한 − 18', 518, '“18세 전엔 일할 수 없다”']] as const

function Cutoff() {
  const [pick, setPick] = useState(0)
  return <div className="flow-stack c13-scene">
    <Choice label="기준 고르기" value={pick} onChange={setPick} center options={cuts.map(([name], i) => ({ value: i, label: name }))} />
    <div className="c13-cut">
      {cuts.map(([name, count, note], i) => <div key={name} className="c13-cut-row" data-on={i === pick || undefined}>
        <span>{name}</span><span className="c13-cut-bar" style={{ width: `${count / 518 * 100}%` }} /><b>{count}명</b><small>{note}</small>
      </div>)}
    </div>
    <div className="c13-unknown"><Icon name="search" size={18} /><span><b>판단할 수 없는 값 5명</b> 65세 이상 3명·나이 미상 2명이 연차 100년. 나이 상한이 없어 모순이라 단정할 수 없으니 그대로 두고 기록합니다.</span></div>
    <CodeLine code={['wrong = data["연차"] > age_max', 'data["연차"] > age_max - 14', 'data["연차"] > age_max - 18'][pick]} />
    <Note tone={pick ? 'warn' : 'good'}>{pick ? '숫자를 정하는 순간 기준 자체가 가설이 됩니다. 숫자에 따라 116명, 518명으로 흔들립니다.' : '계산으로 나오는 모순이라 어떤 가정도 필요 없습니다. 이 53명만 보류합니다.'}</Note>
  </div>
}

/* ---------- hold one cell, not the row ---------- */

function RowCell({ cell }: { cell: boolean }) {
  return <table className="out-table c13-table c13-rowcell" data-cell={cell || undefined}>
    <thead><tr><th>일련번호</th><th>나이</th><th>연차</th><th>연봉</th></tr></thead>
    <tbody>
      <tr><th>2057</th><td>18-24</td><td data-x>{cell ? 'NaN' : 50}</td><td>{cell ? '살림' : '—'}</td></tr>
      <tr><th>3</th><td>35-44</td><td>10</td><td>53061</td></tr>
    </tbody>
  </table>
}

const cellSteps = ['행 전체를 지우면?', '연차 칸만 NaN'] as const
function CellHold() {
  const { beat, controls } = useExampleSteps(cellSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat === 2 ? 1 : 0}>{[<RowCell key="row" cell={false} />, <RowCell key="cell" cell />]}</Swap>
    <CodeLine code={['# 위 버튼을 눌러 비교하세요', 'data = data.drop(index=data.index[wrong])', 'data.loc[wrong, "연차"] = np.nan'][beat]} />
    <Note tone={beat === 2 ? 'good' : beat === 1 ? 'warn' : 'info'}>{['틀린 것은 연차 한 칸입니다. 그 사람의 다른 답까지 버려야 할까요?', '행을 지우면 연봉·직무처럼 멀쩡한 답까지 사라집니다.', '연차 칸만 비우면(보류) 그 사람의 연봉은 13-5 이후 분석에 그대로 씁니다.'][beat]}</Note>
  </div>
}

/* ---------- whose salary do we analyse? (the persona's question decides) ---------- */

/* Among the 23,964 people with a salary: not working now (students · not employed · retired · no answer),
   working but not as a developer, and the target. Medians in dollars. pandas 2.2.3, values.py. */
const groups = [
  { key: 'off', name: '지금 일하지 않음', n: 1403, parts: '학생 703 · 무직 506 · 은퇴 133 · 답 안 함 61', median: 21000, what: '아르바이트 · 장학금 · 직전 연봉' },
  { key: 'other', name: '일하지만 개발자가 아님', n: 3084, parts: '가끔 코딩하는 다른 직업 1,911 · 예전 개발자 425 · 개발자를 돕는 일 358 · 취미 210 · 학습 중 180', median: 69609, what: '개발이 아닌 일의 연봉' },
  { key: 'target', name: '개발자로 일함 (대상)', n: 19477, parts: '고용 · 프리랜서이면서 직업 개발자', median: 79742, what: '개발 일의 연봉' },
] as const

/** People with a salary split by what their salary is: beat 0 everyone, 1 not working fades, 2 non-developers fade, 3 the target stays. */
function TargetPeople({ beat }: { beat: number }) {
  const total = 23964
  return <div className="c13-target" data-beat={beat}>
    <div className="c13-target-bar" aria-label="연봉을 적은 23,964명">{groups.map((g, i) =>
      <span key={g.key} data-k={g.key} data-out={(beat >= 1 && i === 0) || (beat >= 2 && i === 1) || undefined} style={{ flexGrow: g.n / total }}>{beat >= 1 + Math.min(i, 1) || i === 2 ? fmt(g.n) : ''}</span>)}</div>
    <ul className="c13-target-list">{groups.map((g, i) => <li key={g.key} data-k={g.key} data-on={beat >= (i === 2 ? 3 : i + 1) || undefined}>
      <b>{g.name}</b><span>{g.parts}</span><em>연봉 중앙값 ${fmt(g.median)} · {g.what}</em></li>)}</ul>
  </div>
}

const targetSteps = ['고용상태 보기', '개발자구분 보기', '대상 조건 만들기'] as const
const targetCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'data.loc[data["연봉"].notna(), "고용상태"].value_counts()',
  'data.loc[data["연봉"].notna(), "개발자구분"].value_counts()',
  'target = data["고용상태"].isin(work) & (data["개발자구분"] == "I am a developer by profession")']
const targetNotes = ['연봉을 적은 23,964명이 모두 개발자로 일하는 사람일까요? 연봉 문항은 설문에 답한 모두에게 나갔습니다.',
  '학생 · 무직 · 은퇴 1,403명은 지금 일하지 않습니다. 아르바이트 · 장학금이나 직전 직장 연봉을 적었습니다. 연봉 중앙값 21,000달러.',
  '일하지만 개발자가 아닌 3,084명은 다른 일의 연봉을 적었습니다. 지우의 질문(개발자로 일하면 얼마)과 다른 답입니다.',
  '고용 · 프리랜서이면서 직업 개발자인 19,477명이 분석 대상입니다. 값이 이상해서가 아니라 질문과 다른 답이라서 뺍니다.']

function TargetScene() {
  const { beat, controls } = useExampleSteps(targetSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <TargetPeople beat={beat} />
    <CodeLine code={targetCode[beat]} />
    <Note tone={beat >= 3 ? 'good' : beat >= 1 ? 'warn' : 'info'}>{targetNotes[beat]}</Note>
  </div>
}

/* ---------- salary cut-off and its sensitivity ---------- */

const topValues = ['5.6e+74', '8.0e+23', '9.2e+18', '1.0e+17', '1.0e+15', '6.1e+09', '1.8e+09', '1.0e+09', '1.4e+08', '5.0e+07', '3.4e+07', '1.8e+07']
const sens = [[100, 304, 19261, 1166], [1000, 724, 19024, 1181], [5000, 1708, 18388, 1220], [10000, 2565, 17765, 1260]] as const

function SalaryCut() {
  const { beat, controls } = useExampleSteps(['위쪽 끝 보기', '보류 기준 적용', '아래 기준 바꿔 보기'] as const)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat >= 3 ? 1 : 0}>
      {[
        <div className="c13-row" key="0">
          <ol className="c13-topvals" data-on={beat >= 1 || undefined}>{topValues.map((v, i) => <li key={v}><span>{i + 1}.</span>{v}</li>)}</ol>
          <div className="c13-col">
            <Stat label="빈칸" value={beat >= 2 ? '25,227' : '?'} />
            <Stat label="1,000달러 미만" value={beat >= 2 ? '724' : '?'} sub="월 약 12만 원" />
            <Stat label="999,999달러 이상" value={beat >= 2 ? '63' : '?'} />
            <Stat label="보류 합계" value={beat >= 2 ? '26,014' : '?'} tone={beat >= 2 ? 'warn' : undefined} />
          </div>
        </div>,
        <table className="out-table c13-table c13-sens" key="1">
          <thead><tr><th>아래 기준</th><th>보류(아래)</th><th>분석용 행</th><th>평균 월급</th></tr></thead>
          <tbody>{sens.map(([lo, held, rows, pay]) => <tr key={lo} data-mark={lo === 1000 || undefined}><th>{fmt(lo)}달러</th><td>{fmt(held)}</td><td>{fmt(rows)}</td><td>{fmt(pay)}만 원</td></tr>)}</tbody>
        </table>,
      ]}
    </Swap>
    <CodeLine code={['# 위 버튼을 눌러 한 단계씩 실행하세요', 'data["연봉"].sort_values(ascending=False).head(12)', 'hold = data["연봉"].isna() | (data["연봉"] < 1000) | (data["연봉"] >= 999999)', 'for low in [100, 1000, 5000, 10000]: …'][beat]} />
    <Note tone={beat === 3 ? 'info' : 'warn'}>{['대조할 자료가 없는 연봉은 말이 되는지로 판단합니다.', '맨 위는 10^74, 10^23처럼 아무 숫자나 넣은 흔적입니다. 확인할 수 없으니 보류합니다.',
      '1,000달러는 월 약 12만 원이라 1년 직업 소득으로 보기 어렵습니다. 이 기준은 분석하는 사람이 정한 것이라 이유를 함께 적습니다.', '기준을 1,000에서 10,000달러로 바꾸면 평균 월급이 79만 원 오릅니다. 결론이 바뀌는지는 13-9에서 다시 확인합니다.'][beat]}</Note>
  </div>
}

/* ---------- before and after ---------- */

function BeforeAfter() {
  const rows = [['count', '23964', '19024'], ['mean', '2.3e+70', '97179.8'], ['min', '1.0', '1000.0'], ['50%', '75410.0', '81210.0'], ['max', '5.6e+74', '988273.0']]
  return <div className="flow-stack c13-scene">
    <table className="out-table c13-table c13-sens">
      <thead><tr><th /><th>처리 전</th><th>처리 후</th></tr></thead>
      <tbody>{rows.map(([name, a, b]) => <tr key={name}><th>{name}</th><td>{a}</td><td data-good>{b}</td></tr>)}</tbody>
    </table>
    <div className="c13-row"><Stat label="연차 보류" value="53칸" /><Stat label="판단 못 함 · 기록" value="5명" /><Stat label="분석용" value="19,024행" tone="good" /></div>
    <CodeLine code='pd.DataFrame({"처리 전": data["연봉"].describe(), "처리 후": clean["연봉"].describe()})' />
    <Note tone="good">최솟값 1 → 1,000, 최댓값 5.6 × 10^74 → 988,273. 평균이 다시 읽을 수 있는 값이 되었습니다.</Note>
  </div>
}

/* ---------- asking AI to clean ---------- */

const aiRules: readonly PromptRule[] = [
  { id: 'data', label: '자료', sentence: 'Stack Overflow 2025 설문 49,191행이고, 연봉은 달러로 바꾼 1년 급여, 나이는 구간입니다.', assumption: '열의 뜻을 몰라 모든 숫자 열을 같은 방식으로 처리했어요.' },
  { id: 'blank', label: '빈칸 규칙', sentence: '빈칸은 근거가 있을 때만 채우고, 근거가 없으면 보류해 주세요.', assumption: '빈칸을 모두 평균으로 채웠어요.' },
  { id: 'outlier', label: '이상치 규칙', sentence: 'IQR 밖이라고 지우지 말고, 다른 열과 모순인 값이나 이유를 적을 수 있는 기준만 보류해 주세요.', assumption: 'IQR 경계 밖의 값을 모두 지웠어요.' },
  { id: 'log', label: '기록', sentence: '무엇을 몇 개 채우고 보류했는지 목록으로 출력해 주세요.', assumption: '무엇을 바꿨는지 알려 주지 않았어요.' },
  { id: 'keep', label: '지킬 것', sentence: '원본은 바꾸지 말고 복사본에서 처리하고, 경고를 숨기지 마세요.', assumption: '원본을 바로 고치고 경고를 숨겼어요.' },
]

function aiAnswer(on: ReadonlySet<string>): PromptAnswer {
  const count = aiRules.filter(rule => on.has(rule.id)).length
  const bad: string[] = [...(on.has('blank') ? [] : ['data = data.fillna(data.mean())']), ...(on.has('outlier') ? [] : ['data = data[data["연봉"] <= upper]']), ...(on.has('keep') ? [] : ['warnings.filterwarnings("ignore")'])]
  const good: string[] = [...(on.has('keep') ? ['clean = data.copy()'] : []), ...(on.has('blank') ? ['# 근거 없는 빈칸은 hold'] : []), ...(on.has('outlier') ? ['clean.loc[wrong, "연차"] = np.nan'] : []), ...(on.has('log') ? ['print("보류:", hold.sum())'] : [])]
  const lines = [...good, ...bad]
  const text: ReactNode = count === 0 ? <p>정리했어요. 빈칸은 평균으로 채우고, IQR 밖의 값은 지우고, 경고는 숨겼습니다.</p>
    : count === aiRules.length ? <p>원본은 두고 복사본에서 처리했어요. 근거 없는 빈칸과 모순인 연차는 보류했고, 처리 목록을 출력합니다.</p>
      : <p>말씀하신 규칙은 지켰어요. 나머지는 제가 정했습니다.</p>
  return { verdict: count === 0 ? 'AI가 다 정함' : count === aiRules.length ? '규칙대로 처리' : '일부는 AI가 정함', tone: count === 0 ? 'warn' : count === aiRules.length ? 'good' : 'info',
    text, detail: <Cell n={1} lines={lines} /> }
}

function AskAi() {
  return <PromptLab label="자료, 빈칸 규칙, 이상치 규칙, 기록, 지킬 것을 넣을 때마다 AI의 처리가 바뀌는 실험" request="이 데이터 정리해 줘." rules={aiRules} answer={aiAnswer} />
}

/* ---------- concept demos ---------- */

function CutDemo({ beat }: { beat: number }) {
  return <div className="c13-cut">{cuts.map(([name, count, note], i) => <div key={name} className="c13-cut-row" data-on={i === beat || undefined}>
    <span>{name}</span><span className="c13-cut-bar" style={{ width: i <= beat ? `${count / 518 * 100}%` : '0%' }} /><b>{i <= beat ? count + '명' : ''}</b><small>{note}</small>
  </div>)}</div>
}

const concepts: readonly (Concept | undefined)[] = [
  { title: '평균과 중앙값', definition: '**평균**은 모두 더해 개수로 나눈 값이고, **중앙값**은 크기 순으로 줄 세운 가운데 값입니다.',
    guide: '대부분 수입이 없는 초등학생 사이에 아역 배우 몇 명이 섞이면 평균 수입이 크게 오릅니다. 평균은 튀는 값에 끌려가고 중앙값은 거의 흔들리지 않습니다.',
    takeaway: '평균과 중앙값 차이가 크면 이상치가 있을 가능성이 큽니다.',
    captions: ['아홉 사람을 연봉 순으로 줄 세움', '맨 끝 한 사람의 값이 아주 커지면 평균만 끌려감'], picture: beat => <DotLine far={beat >= 1} /> },
  { title: '사분위수와 IQR', definition: '**사분위수**는 값을 작은 순으로 줄 세워 **네 묶음으로 똑같이 나누는 경계 세 개**(Q1 · Q2 · Q3)입니다. **IQR**은 Q3 − Q1, 가운데 절반이 퍼진 폭입니다. Q1 − 1.5×IQR보다 작거나 Q3 + 1.5×IQR보다 크면 확인할 후보로 봅니다.',
    guide: '반 학생 40명을 키 순서로 세우고 10명씩 네 모둠으로 나누면, 모둠 사이 경계 세 곳이 Q1 · Q2 · Q3입니다. 가운데 두 모둠의 폭이 IQR이라 맨 끝 학생이 아무리 커도 거의 그대로입니다. 경계 밖은 오류 판정이 아니라 확인할 후보입니다.',
    takeaway: 'IQR 경계는 오류 판정선이 아니라 **확인할 후보**를 고르는 선입니다.',
    captions: ['값을 작은 순으로 줄 세웁니다', '똑같이 네 묶음 · 나누는 선 세 개가 Q1 · Q2(중앙값) · Q3', '가운데 두 묶음의 폭 = IQR', 'IQR의 1.5배 울타리 밖 = 확인할 후보'], picture: beat => <Quartiles beat={beat} mode="iqr" /> },
  { title: '박스플롯', definition: '**박스플롯**은 사분위수로 그린 그림입니다. 상자는 Q1 ~ Q3, 상자 안 선은 중앙값, 수염은 울타리 안의 가장 먼 값, 수염 밖의 점은 울타리 밖 값입니다.',
    guide: '줄 세운 점들을 상자 하나로 접은 것입니다. 점 수천 개를 다 찍지 않아도 가운데가 어디인지, 얼마나 퍼졌는지, 튀는 값이 있는지 한눈에 봅니다.',
    takeaway: '상자 = **가운데 절반**, 점 = **확인할 후보**. 분포의 모양까지 보려면 히스토그램과 함께 봅니다.',
    captions: ['IQR 장면의 줄 세운 점', 'Q1 ~ Q3를 상자로', '상자 안의 선 = 중앙값', '수염 = 울타리 안에서 가장 먼 값까지', '울타리 밖 점만 남기면 박스플롯'], picture: beat => <Quartiles beat={beat} mode="box" /> },
  undefined,
  { title: '구간과 모순', definition: '나이는 `25-34 years old` 같은 **구간**입니다. 구간의 최대 나이(상한)로 쳐도 연차가 더 길면 **논리적 모순**입니다.',
    guide: '25~34세라면 가장 많아도 34세입니다. 34세에서 연차만큼 거슬러 올라가 0세보다 앞이면 태어나기 전부터 일한 셈이라 어떤 가정도 필요 없이 불가능합니다.',
    takeaway: '가장 나이 많은 쪽으로 쳐도 불가능하면 **확실한 오류**입니다.',
    captions: ['연차 10년 · 24세에 시작', '연차 22년 · 12세에 시작 (이상하지만 가능?)', '연차 40년 · −6세에 시작 → 불가능'],
    picture: beat => <AgeBar years={[10, 22, 40][beat]} /> },
  { title: '가정이 들어간 기준', definition: '“14세 전엔 일할 수 없다”처럼 사람이 정한 숫자가 들어간 기준은 그 자체가 **가설**입니다.',
    guide: '숫자를 바꾸면 걸리는 사람이 53명 → 116명 → 518명으로 흔들립니다. 그래서 이번 분석은 가정 없는 모순(53명)만 보류합니다.',
    takeaway: '기준에 숫자를 넣으면 **근거를 적고, 바꿔 보고 결과가 흔들리는지** 봅니다.',
    captions: ['나이 상한 · 53명', '상한 − 14 · 116명', '상한 − 18 · 518명'], picture: beat => <CutDemo beat={beat} /> },
  { title: '칸만 보류', definition: '`data.loc[조건, "열"] = np.nan`은 조건에 맞는 행의 **그 칸만** 비웁니다.',
    guide: '틀린 것이 연차 한 칸이면 그 칸만 보류합니다. 행을 지우면 같은 사람의 멀쩡한 연봉·직무까지 사라집니다.',
    takeaway: '틀린 칸만 비우고, 나머지 답은 살립니다.',
    captions: ['연차 50년인 18~24세', '연차 칸만 NaN · 연봉은 살림'], picture: beat => <RowCell cell={beat >= 1} /> },
  { title: '분석 대상 정하기', definition: '**분석 대상**은 질문에 답하는 데 쓸 사람(행)의 범위입니다. 설문은 모두에게 같은 질문을 했으므로, 질문과 다른 사람의 답이 섞여 있습니다. 질문에 맞는 조건(개발자로 일하는 사람)을 정하고 그 행만 남깁니다. 이상치처럼 값이 이상해서 빼는 것이 아니라, 값은 맞지만 **다른 질문의 답**이라서 뺍니다.',
    guide: '학교 급식 만족도를 조사하는데 도시락을 싸 오는 학생의 답이 섞여 있으면, 그 답은 틀린 것이 아니라 급식에 대한 답이 아니라서 따로 둡니다. 연봉을 적은 학생 · 무직 · 다른 직업 사람의 답도 “개발자로 일하면 얼마인가”에 대한 답이 아닙니다.',
    takeaway: '페르소나의 질문이 **누구의 자료를 볼지** 정합니다. 뺀 사람과 이유는 한계에 적습니다.',
    captions: ['연봉을 적은 23,964명', '지금 일하지 않음 1,403명 · 아르바이트 · 직전 연봉', '일하지만 개발자가 아님 3,084명 · 다른 일의 연봉', '개발자로 일하는 19,477명이 분석 대상'],
    picture: beat => <TargetPeople beat={beat} /> },
  { title: '민감도 확인', definition: '**민감도 확인**은 기준이나 처리 방법을 바꿔 결과가 얼마나 달라지는지 보는 일입니다. 많이 흔들리면 결론에 조심 표시를 붙입니다.',
    guide: '체중계 하나만 믿지 않고 다른 체중계에도 올라가 보는 것과 같습니다. 몇 개로 재도 비슷하면 그 숫자를 더 믿을 수 있습니다.',
    takeaway: '기준을 바꿔도 결론이 같으면 **더 믿을 수 있고**, 흔들리면 **그 폭을 함께** 말합니다.',
    captions: ['기준 하나로 결과를 냅니다 (1,000달러)', '기준을 바꿔 다시 냅니다', '결과가 움직인 폭을 봅니다', '그 폭을 결론과 함께 말합니다'], picture: beat => <Sensitivity beat={beat} /> },
  undefined,
  undefined,
]

export function outlierIntros(scenes: readonly ChapterScene[]) {
  return concepts.map((concept, index) => concept && {
    content: <FitScene key={index} min={0.7} probe><ConceptDemo concept={concept} /></FitScene>,
    guide: { title: scenes[index].title, paragraphs: [concept.guide], takeaway: concept.takeaway },
  })
}

export function OutlierScene({ step }: { step: number }) {
  return [<MeanMedian />, <IqrScene />, <BoxScene />, <BookRun />, <AgeCheck />, <Cutoff />, <CellHold />, <TargetScene />, <SalaryCut />, <BeforeAfter />, <AskAi />][step]
}
