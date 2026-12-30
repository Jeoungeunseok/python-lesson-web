import { useState, type ReactNode } from 'react'
import type { ChapterScene } from './IntroLesson'
import { Cell, FitScene, Note } from './flow'
import { Choice, useExampleSteps } from './parts'
import { ConceptDemo, type Concept } from './matplotlib12'
import { PromptLab, type PromptAnswer, type PromptRule } from './promptLab'
import { Icon } from './icons'
import { CodeLine, CodeSteps, Stat, Swap, fmt } from './data13'
import { HBars } from './start13'
import { Scaling, scalingConcept } from './scaling13'

/* Lecture 13 · chapter 13-4: outliers. Mean against median, the IQR fence, box plots, the common
   textbook treatment run as is, checking years worked against the age band (a contradiction needs
   no assumption; a cut-off number does), holding one cell instead of a row, the salary cut-off with
   its reason and what happens when it moves, scaling on a comparison table, and asking AI to clean the data. */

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
const mmCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'print(data["연봉"].mean(), data["연봉"].median())', 's = data["연봉"].dropna().sort_values()\ns.iloc[:-1].mean()    # 가장 큰 값 하나만 빼고', 'k = int(len(s) * 0.05)\ns.iloc[k:-k].mean()   # 위아래 5%씩 떼고 (절사평균)',
  's.median()    # 보통 얼마? → 중앙값 · 합계는 정리한 뒤 평균 × 개수']
const mmNotes = ['연봉의 평균과 중앙값을 나란히 놓고 봅니다.',
  '13-3에서 채운 5.6 × 10^74 하나가 평균을 70자리 숫자로 끌고 갔습니다. 중앙값은 75,410으로 13-2에서 본 75,320과 비슷합니다.',
  '가장 큰 값 하나를 빼도 평균은 3.3 × 10^19, 중앙값보다 훨씬 큽니다. 8 × 10^23처럼 아주 큰 값이 더 있기 때문입니다. 하나만 빼서는 해결되지 않습니다.',
  '위아래 5%씩 떼고 낸 평균(절사평균)은 83,032로 중앙값 75,410에 가까워집니다.',
  '“보통 얼마를 받을까?”에는 중앙값이, “모두 더하면 얼마일까?”에는 평균 × 인원이 맞습니다. 지금 평균은 확인하지 않은 큰 값이 들어 있어 아직 쓰지 않습니다.'] as const
const mmThird = [undefined, undefined, { label: '큰 값 하나 뺀 평균', value: '3.3 × 10^19' }, { label: '절사평균 (5%)', value: '83,032' }, { label: '절사평균 (5%)', value: '83,032' }] as const

/** Which number answers which question: the typical value, the total, or size without the few far values. */
const measures = [
  { ask: '보통 얼마 받나?', who: '지우의 질문', use: '중앙값', why: '일부 극단값의 영향을 평균보다 덜 받습니다', here: '75,410', ok: true },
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
    <CodeSteps codes={mmCode} beat={beat} />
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

/** Five small numbers: the mean moves a lot with one huge value; the median moves when the middle value does. */
const fives = [[[10, 20, 30, 40, 50], 30, 30, -1], [[10, 20, 30, 40, 500], 120, 30, 4], [[10, 20, 35, 40, 50], 31, 35, 2]] as const
function FiveValues({ beat }: { beat: number }) {
  const [values, mean, median, changed] = fives[beat]
  return <div className="c13-five">
    <ol>{values.map((v, i) => <li key={i} data-mid={i === 2 || undefined} data-new={i === changed || undefined}>{v}</li>)}</ol>
    <div className="c13-row"><Stat label="평균" value={mean} tone={beat === 1 ? 'bad' : undefined} /><Stat label="중앙값" value={median} tone={beat === 2 ? 'warn' : 'good'} /></div>
  </div>
}

/** One picture from the line to the box plot (beats 0 ~ 7):
    line up → four groups with Q1 · Q2 · Q3 → IQR bracket → 1.5× fence → the Q1 ~ Q3 cut lines become a box →
    the Q2 cut becomes the median line → whiskers to the farthest value inside the fence → only the outside point stays. */
function Quartiles({ beat }: { beat: number }) {
  const cut = beat >= 1 && beat <= 4
  const fence = beat >= 3
  const box = beat >= 4
  return <div className="c13-q" data-mode="iqr" data-beat={beat}>
    <div className="c13-q-axis">
      {[0, 1, 2, 3].map(g => <span key={g} className="c13-q-group" data-on={(beat >= 1 && beat <= 3) || undefined}
        style={{ left: tx(g === 0 ? 0 : toyQ[g - 1]), width: `calc(${tx(g === 3 ? 120 : toyQ[g])} - ${tx(g === 0 ? 0 : toyQ[g - 1])})` }}>4분의 1</span>)}
      {toyQ.map((q, i) => <span key={q} className="c13-q-cut" data-on={cut || undefined} style={{ left: tx(q) }}><b>{['Q1', 'Q2', 'Q3'][i]}</b><small>{i === 1 ? '중앙값' : i === 0 ? '25%' : '75%'}</small></span>)}
      <span className="c13-q-iqr" data-on={(beat >= 2 && beat <= 4) || undefined} style={{ left: tx(toyQ[0]), width: `calc(${tx(toyQ[2])} - ${tx(toyQ[0])})` }}><em>IQR = Q3 − Q1</em></span>
      <span className="c13-q-whisker" data-on={beat >= 6 || undefined} style={{ left: tx(10), width: `calc(${tx(62)} - ${tx(10)})` }} />
      <span className="c13-q-body" data-on={box || undefined} style={{ left: tx(toyQ[0]), width: `calc(${tx(toyQ[2])} - ${tx(toyQ[0])})` }}>
        <i className="c13-q-med" data-on={beat >= 5 || undefined} style={{ left: `${(toyQ[1] - toyQ[0]) / (toyQ[2] - toyQ[0]) * 100}%` }} /></span>
      <span className="c13-q-fence" data-on={fence || undefined} style={{ left: tx(toyUp) }}><b>{box ? '울타리' : '위 경계'}</b>Q3 + 1.5×IQR</span>
      <span className="c13-q-low" data-on={(fence && !box) || undefined}>← 아래 경계 Q1 − 1.5×IQR은 0보다 아래</span>
      {toyVals.map((v, i) => {
        const out = v > toyUp
        return <span key={i} className="c13-q-dot" data-out={(out && fence) || undefined} data-hide={(beat >= 7 && !out) || undefined} style={{ left: tx(v) }} />
      })}
    </div>
    {fence && <small className="c13-q-note">{beat >= 7 ? '상자 = 가운데 절반 · 선 = 중앙값 · 수염 = 울타리 안 가장 먼 값 · 점 = 울타리 밖' : box ? 'Q1 ~ Q3 사이가 상자가 됩니다' : '울타리 밖의 점 = 확인할 후보'}</small>}
  </div>
}

/* ---------- IQR on a number line, then the same line drawn as a box plot ---------- */

const span = [-100000, 400000]
const pos = (v: number) => `${(v - span[0]) / (span[1] - span[0]) * 100}%`
/* A few salaries at real percentiles (2% · 10% · 20% … 95%) and four above the fence. 262,000 · 300,000 ·
   345,000 fall inside the 3× fence (368,523); 385,000 stays outside. */
const iqrDots = [323, 8644, 29004, 46406, 60328, 91013, 110000, 139218, 185000, 232029] as const
const iqrOuts = [262000, 300000, 345000, 385000] as const
function IqrLine({ beat }: { beat: number }) {
  const plot = beat >= 4
  const wide = beat >= 6
  const upper = wide ? 368523 : 244641
  return <div className="c13-iqr" data-beat={beat} data-plot={plot || undefined}>
    <div className="c13-iqr-axis">
      <span className="c13-iqr-neg" style={{ left: 0, width: pos(0) }}>음수</span>
      <span className="c13-iqr-whisk" data-on={plot || undefined} data-hot={beat === 5 || undefined} style={{ left: pos(1), width: `calc(${pos(wide ? 367582 : 244510)} - ${pos(1)})` }} />
      <span className="c13-iqr-box" data-on={beat >= 1 || undefined} style={{ left: pos(38171), width: `calc(${pos(120759)} - ${pos(38171)})` }}>
        <i>IQR 82,588</i><b className="c13-iqr-med" data-on={plot || undefined} style={{ left: `${(75410 - 38171) / (120759 - 38171) * 100}%` }} /></span>
      {iqrDots.map(v => <span key={v} className="c13-iqr-dot" data-hide={plot || undefined} style={{ left: pos(v) }} />)}
      {iqrOuts.map(v => <span key={v} className="c13-iqr-dot" data-out={(beat >= 3 && v > upper) || undefined} data-hide={(plot && v <= upper) || undefined} style={{ left: pos(v) }} />)}
      <span className="c13-iqr-far" data-on={beat >= 3 || undefined}>→ 10^74</span>
      <span className="c13-iqr-tick" style={{ left: pos(38171) }}><b>Q1</b>38,171</span>
      <span className="c13-iqr-tick" style={{ left: pos(120759) }}><b>Q3</b>120,759</span>
      <span className="c13-iqr-fence" data-on={beat >= 3 || undefined} style={{ left: pos(-85711) }}><b>아래 경계</b>−85,711</span>
      <span className="c13-iqr-fence" data-on={beat >= 3 || undefined} data-old={wide || undefined} style={{ left: pos(244641) }}><b>{wide ? '1.5배' : '위 경계'}</b>244,641</span>
      <span className="c13-iqr-fence" data-wide data-on={wide || undefined} style={{ left: pos(368523) }}><b>3배</b>368,523</span>
      <span className="c13-iqr-one" data-on={beat >= 5 || undefined} style={{ left: pos(1) }}>{beat >= 5 ? '1달러 = 수염 안' : '1달러'}</span>
    </div>
  </div>
}

const iqrSteps = ['Q1·Q3 구하기', 'IQR = Q3 − Q1', '1.5배 경계', '박스플롯으로 그리면', '1달러는?', '3배로 넓히면?', '로그 축으로'] as const
const iqrCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'q1, q3 = data["연봉"].quantile(0.25), data["연봉"].quantile(0.75)', 'iqr = q3 - q1', 'lower, upper = q1 - 1.5 * iqr, q3 + 1.5 * iqr',
  'plt.boxplot(data["연봉"].dropna(), orientation="horizontal"); plt.xlim(-100000, 400000)', '(data["연봉"] < lower).sum()    # → 0', 'plt.boxplot(data["연봉"].dropna(), orientation="horizontal", whis=3)',
  'plt.boxplot(np.log10(data.loc[data["연봉"] > 0, "연봉"]), orientation="horizontal")']
const iqrNotes = ['줄을 세웠을 때 25% 지점이 Q1, 75% 지점이 Q3입니다.', 'Q1 38,171 · Q3 120,759', '가운데 50%가 퍼진 폭 IQR = 82,588', '그 1.5배 밖이 확인할 후보입니다. 아래 경계는 −85,711, 위 경계는 244,641입니다.',
  '방금 구한 숫자가 그대로 박스플롯이 됩니다. 상자 = Q1 ~ Q3, 선 = 중앙값 75,410, 수염 = 경계 안에서 가장 먼 값(1 ~ 244,510), 점 = 경계 밖 1,069개. 연봉 전체로 그리면 10^74 때문에 상자가 0 근처에 눌리므로 경계 근처만 확대합니다(xlim).',
  '0개 · 아래 경계가 음수라 수염이 1달러까지 내려옵니다. 1달러는 경계 안에 있지만 그대로 믿을 수 있다는 뜻은 아닙니다. 경계 안의 값도 확인합니다.',
  '위 경계가 368,523으로 넓어져 점이 1,069개 → 362개로 줄어듭니다. 박스플롯의 whis가 이 배수입니다. 1.5배는 박스플롯을 만든 통계학자 튜키가 정한 관례이고, 3배는 더 멀리 떨어진 값만 볼 때 씁니다.',
  '연봉처럼 큰 쪽 꼬리가 긴 값은 로그 축(1 · 100 · 1만이 같은 간격)으로 봅니다. 로그 값으로 경계를 잡으면 6,784 ~ 679,514달러가 되어, 1,000달러 미만 724개가 아래 점으로 모두 걸립니다.']

function IqrScene() {
  const { beat, controls } = useExampleSteps(iqrSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat >= 7 ? 1 : 0}>{[<IqrLine key="line" beat={Math.min(beat, 6)} />, <LogBox key="log" />]}</Swap>
    <CodeSteps codes={iqrCode} beat={beat} />
    <Note tone={beat === 5 ? 'warn' : 'info'}>{iqrNotes[beat]}</Note>
  </div>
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

/* ---------- sensitivity: move the cut-off, watch the result (concept for the salary cut-off) ---------- */

/** Made-up pays (0.5 · 2 · 30 · 40 · 50 thousand dollars): [cut, people left, mean]. */
const sensRows = [['0.1천 달러 이상', 5, '24.5'], ['1천 달러 이상', 4, '30.5'], ['10천 달러 이상', 3, '40.0']] as const
function Sensitivity({ beat }: { beat: number }) {
  return <table className="out-table c13-table c13-sens">
    <thead><tr><th>기준</th><th>남은 응답</th><th>평균</th></tr></thead>
    <tbody>{sensRows.map(([cut, left, mean], i) => {
      const on = i === 1 || beat >= 1
      return <tr key={cut} data-mark={i === 1 && beat !== 1 || undefined}><th>{cut}</th><td>{on ? left + '명' : '?'}</td><td>{on ? mean + '천 달러' : '?'}</td></tr>
    })}</tbody>
  </table>
}

/* ---------- the common treatment, run as is ---------- */

const bookSteps = ['연봉 바꾸기', '작은 연봉이 남았나?', '연차도 바꾸면?'] as const
const bookCode = ['# 복사본 book에서 해 보는 비교 실험입니다', 'book = data.copy()\noutside = (book["연봉"] < lower) | (book["연봉"] > upper)\nbook.loc[outside, "연봉"] = book["연봉"].median()', '(book["연봉"] < 1000).sum()',
  'years = book["연차"]\nq1, q3 = years.quantile(0.25), years.quantile(0.75)\nbook.loc[years > q3 + 1.5 * (q3 - q1), "연차"] = years.median()']
const bookNotes = ['경계 밖의 값을 모두 중앙값으로 바꾸면 해결될까요? 빨간 점이 경계 밖의 값입니다.',
  '연봉 1,069개가 중앙값 75,410달러로 바뀌었습니다. 5.6 × 10^74도 사라졌습니다.', '1,000달러 미만 724개는 그대로 남았습니다. 아래 경계가 음수라 경계 안의 값으로 보았기 때문입니다.',
  '연차가 42.5년을 넘는 608개는 모두 10년이 되었습니다. 45년 일한 사람의 답도 10년으로 바뀌었습니다. 정말 틀린 값인지 확인하지 않고 바꾼 결과입니다.']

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
      <JumpLine name="연봉" dots={payDots} median={25} bound={82} beat={beat} moved="1,069개 → 중앙값" mark={beat === 2 ? 'low' : null}
        ticks={[[0, '0'], [25, '7.5만'], [100, '30만+ 달러']]} />
      <JumpLine name="연차" dots={yearDots} median={10} bound={42.5} beat={beat >= 3 ? 1 : 0} moved="608개 → 10년" mark={beat === 3 ? 'out' : null}
        ticks={[[0, '0'], [42.5, '42.5'], [100, '100년']]} />
      <p className="c13-jump-flag" data-on={beat >= 2 || undefined}><b>1,000달러 미만 724행</b>은 경계 안이라 그대로</p>
    </div>
    <CodeSteps codes={bookCode} beat={beat} />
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

const answers = [[40, '태어나기 전에 시작한 셈 → 두 답이 서로 모순', 'bad'], [22, '12세에 시작 · 이상하지만 불가능하다고 단정할 수 없음', 'warn'], [10, '24세에 시작 · 정상', 'good']] as const

function AgeCheck() {
  const [pick, setPick] = useState(0)
  const { beat, controls } = useExampleSteps(['나이 상한 붙이기', '연차 > 나이 상한', 'IQR 경계와 비교'] as const)
  return <div className="flow-stack c13-scene">
    <Choice label="응답 고르기" value={pick} onChange={setPick} center options={answers.map(([y], i) => ({ value: i, label: `25~34세 · 연차 ${y}년` }))} />
    <AgeBar years={answers[pick][0]} />
    <Note tone={answers[pick][2] === 'bad' ? 'warn' : answers[pick][2]}>{answers[pick][1]}</Note>
    {controls}
    <div className="c13-row">
      <Stat label="나이 상한 붙임" value={beat >= 1 ? '25-34 → 34' : '?'} />
      <Stat label="연차 > 나이 상한" value={beat >= 2 ? '53명' : '?'} tone={beat >= 2 ? 'bad' : undefined} sub={beat >= 2 ? '상한이 없는 응답은 판단 못 함' : undefined} />
      <Stat label="IQR 경계 밖 608명 중 모순" value={beat >= 3 ? '45명' : '?'} sub={beat >= 3 ? '563명은 모순 없음 · 경계 안에도 8명' : undefined} tone={beat >= 3 ? 'info' : undefined} />
    </div>
    <CodeSteps codes={['# 위 버튼을 눌러 한 단계씩 실행하세요', 'age_upper = {"18-24 years old": 24, "25-34 years old": 34,\n             "35-44 years old": 44, "45-54 years old": 54,\n             "55-64 years old": 64}\nage_max = data["나이"].map(age_upper)', 'wrong = data["연차"] > age_max\nwrong.sum()', 'over = data["연차"] > 42.5    # 연차의 위 경계\n(over & wrong).sum()']} beat={beat} />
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
    <div className="c13-unknown"><Icon name="search" size={18} /><span><b>판단할 수 없는 값 5명</b> 연차가 100년인 응답 중 65세 이상 3명과 나이를 밝히지 않은 2명은 상한이 없습니다. 같은 방법으로 판단할 수 없어 그대로 두고 기록합니다.</span></div>
    <CodeLine code={['wrong = data["연차"] > age_max', 'data["연차"] > age_max - 14', 'data["연차"] > age_max - 18'][pick]} />
    <Note tone={pick ? 'warn' : 'good'}>{pick ? '일을 시작한 나이를 우리가 정했습니다. 14세로 정하면 116명, 18세로 정하면 518명입니다.' : '나이보다 연차가 긴 모순입니다. 일을 시작한 나이를 가정할 필요가 없습니다. 이 53명의 연차만 보류합니다.'}</Note>
  </div>
}

/* ---------- hold one cell, not the row ---------- */

function RowCell({ mode }: { mode: 'before' | 'drop' | 'cell' }) {
  return <table className="out-table c13-table c13-rowcell" data-mode={mode}>
    <thead><tr><th>일련번호</th><th>나이</th><th>연차</th><th>직무</th><th>연봉</th></tr></thead>
    <tbody>
      <tr><th>2057</th><td>18-24</td><td data-x>{mode === 'cell' ? 'NaN' : 50}</td><td>아키텍트</td><td>136450</td></tr>
      <tr><th>3</th><td>35-44</td><td>10</td><td>프론트엔드</td><td>53061</td></tr>
    </tbody>
  </table>
}

const cellSteps = ['행 전체를 지우면?', '연차 칸만 NaN'] as const
function CellHold() {
  const { beat, controls } = useExampleSteps(cellSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <RowCell mode={beat === 2 ? 'cell' : beat === 1 ? 'drop' : 'before'} />
    <CodeSteps codes={['# 위 버튼을 눌러 비교하세요', 'dropped = data.drop(index=data.index[wrong])    # 비교용', 'data.loc[wrong, "연차"] = np.nan']} beat={beat} />
    <Note tone={beat === 2 ? 'good' : beat === 1 ? 'warn' : 'info'}>{['2057번 응답은 18~24세인데 연차가 50년입니다. 직무와 연봉까지 모두 버려야 할까요?', '행을 지우면 직무와 연봉 136,450달러도 함께 사라집니다.', '연차 칸만 비웠습니다. 같은 응답의 직무와 연봉은 다음 분석에 쓸 수 있습니다.'][beat]}</Note>
  </div>
}

/* ---------- whose salary do we analyse? (the persona's question decides) ---------- */

/* Among the 23,964 people with a salary: not working now (students · not employed · retired · no answer),
   working but not as a developer, and the target. Medians in dollars. pandas 2.2.3, values.py. */
const groups = [
  { key: 'off', name: '지금 일하지 않음', n: 1403, parts: '학생 703 · 무직 506 · 은퇴 133 · 답 안 함 61', median: 21000 },
  { key: 'other', name: '일하지만 개발자가 아님', n: 3084, parts: '가끔 코딩하는 다른 직업 1,911 · 예전 개발자 425 · 개발자를 돕는 일 358 · 취미 210 · 학습 중 180', median: 69609 },
  { key: 'target', name: '개발자로 일함 (대상)', n: 19477, parts: '고용 · 프리랜서이면서 직업 개발자', median: 79742 },
] as const

/** People with a salary split by what their salary is: beat 0 everyone, 1 not working fades, 2 non-developers fade, 3 the target stays. */
function TargetPeople({ beat }: { beat: number }) {
  const total = 23964
  return <div className="c13-target" data-beat={beat}>
    <div className="c13-target-bar" aria-label="연봉을 적은 23,964명">{groups.map((g, i) =>
      <span key={g.key} data-k={g.key} data-out={(beat >= 1 && i === 0) || (beat >= 2 && i === 1) || undefined} style={{ flexGrow: g.n / total }}>{beat >= 1 + Math.min(i, 1) || i === 2 ? fmt(g.n) : ''}</span>)}</div>
    <ul className="c13-target-list">{groups.map((g, i) => <li key={g.key} data-k={g.key} data-on={beat >= (i === 2 ? 3 : i + 1) || undefined}>
      <b>{g.name}</b><span>{g.parts}</span><em>연봉 중앙값 {fmt(g.median)}달러</em></li>)}</ul>
  </div>
}

const targetSteps = ['지금 일하는지 확인', '직업이 개발자인지 확인', '두 조건 합치기'] as const
const targetCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'work = ["Employed", "Independent contractor, freelancer, or self-employed"]\nis_working = data["고용상태"].isin(work)',
  'is_developer = data["개발자구분"] == "I am a developer by profession"', 'target = is_working & is_developer']
const targetNotes = ['연봉이 있는 응답은 23,964명입니다. 이 사람들이 모두 지금 개발자로 일하고 있을까요?',
  '고용되었거나 프리랜서라고 답한 사람만 True입니다. 학생, 무직, 은퇴 등 1,403명은 빠집니다. 이 연봉이 어떤 소득인지는 자료에 없습니다.',
  '직업이 개발자라고 답한 사람만 True입니다. 일하고 있지만 직업 개발자가 아닌 3,084명도 빠집니다.',
  '두 조건이 모두 True인 19,477명이 분석 대상입니다. 값이 틀려서 뺀 것이 아니라 질문에 맞는 사람만 고른 것입니다.']

function TargetScene() {
  const { beat, controls } = useExampleSteps(targetSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <TargetPeople beat={beat} />
    <CodeSteps codes={targetCode} beat={beat} />
    <Note tone={beat >= 3 ? 'good' : beat >= 1 ? 'warn' : 'info'}>{targetNotes[beat]}</Note>
  </div>
}

/* ---------- salary cut-off and its sensitivity ---------- */

const topValues = ['5.6e+74', '8.0e+23', '9.2e+18', '1.0e+17', '1.0e+15', '6.1e+09', '1.8e+09', '1.0e+09', '1.4e+08', '5.0e+07', '3.4e+07', '1.8e+07']
const sens = [[100, 304, 19261, 1166], [1000, 724, 19024, 1181], [5000, 1708, 18388, 1220], [10000, 2565, 17765, 1260]] as const
/** Upper cut: held among all rows, rows and pay (만 원) inside the target. The last row has no upper cut. */
const sensTop = [['500,000달러', 215, 18895, 1136, 975], ['999,999달러', 63, 19024, 1181, 987], ['2,000,000달러', 29, 19050, 1200, 987], ['기준 없음', 0, 19064, 1358, 987]] as const

function SalaryCut() {
  const { beat, controls } = useExampleSteps(['가장 큰 값 보기', '보류 기준 적용', '아래 기준 바꿔 보기', '위 기준 바꿔 보기', '기준 정하기'] as const)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={Math.max(beat - 2, 0)}>
      {[
        <div className="c13-row" key="0">
          <ol className="c13-topvals" data-on={beat >= 1 || undefined}>{topValues.map((v, i) => <li key={v}><span>{i + 1}.</span>{v}</li>)}</ol>
          <div className="c13-cutstats">
            <Stat label="빈칸" value={beat >= 2 ? '25,227' : '?'} />
            <Stat label="1,000달러 미만" value={beat >= 2 ? '724' : '?'} sub="월 약 12만 원" />
            <Stat label="999,999달러 이상" value={beat >= 2 ? '63' : '?'} sub="월 약 1억 2천만 원" />
            <Stat label="보류 합계" value={beat >= 2 ? '26,014' : '?'} tone={beat >= 2 ? 'warn' : undefined} />
          </div>
        </div>,
        <table className="out-table c13-table c13-sens" key="1">
          <thead><tr><th>아래 기준</th><th>보류(아래)</th><th>분석용 행</th><th>평균 월급</th></tr></thead>
          <tbody>{sens.map(([lo, held, rows, pay]) => <tr key={lo} data-mark={lo === 1000 || undefined}><th>{fmt(lo)}달러</th><td>{fmt(held)}</td><td>{fmt(rows)}</td><td>{fmt(pay)}만 원</td></tr>)}</tbody>
        </table>,
        <table className="out-table c13-table c13-sens" key="2">
          <thead><tr><th>위 기준</th><th>보류(위)</th><th>분석용 행</th><th>평균 월급</th><th>중앙값</th></tr></thead>
          <tbody>{sensTop.map(([cut, held, rows, pay, mid]) => <tr key={cut} data-mark={held === 63 || undefined}><th>{cut}</th><td>{fmt(held)}</td><td>{fmt(rows)}</td><td>{fmt(pay)}만 원</td><td>{fmt(mid)}만 원</td></tr>)}</tbody>
        </table>,
        <CutRule key="3" />,
      ]}
    </Swap>
    <CodeSteps codes={['# 위 버튼을 눌러 한 단계씩 실행하세요', 'data["연봉"].sort_values(ascending=False).head(12)', 'hold = data["연봉"].isna() | (data["연봉"] < 1000) | (data["연봉"] >= 999999)', 'for low in [100, 1000, 5000, 10000]:\n    ok = target & (data["연봉"] >= low) & (data["연봉"] < 999999)\n    pay = data.loc[ok, "연봉"].mean() / 12 * 1458\n    print(low, ok.sum(), pay)', 'for high in [500000, 999999, 2000000, float("inf")]:\n    ok = target & (data["연봉"] >= 1000) & (data["연봉"] < high)\n    pay = data.loc[ok, "연봉"] / 12 * 1458\n    print(high, ok.sum(), pay.mean(), pay.median())', 'hold = data["연봉"].isna() | (data["연봉"] < 1000) | (data["연봉"] >= 999999)']} beat={beat} />
    <Note tone={beat === 3 || beat === 4 ? 'info' : 'warn'}>{['원래금액과 맞춰 볼 수 없는 연봉은 어떤 이유로 분석에서 뺄지 우리가 정해야 합니다.', '맨 위의 10^74, 10^23은 연봉으로 나올 수 있는 범위를 크게 벗어난 값입니다. 진짜 값을 확인할 수 없으니 보류합니다.',
      '전체 응답에 적용한 수입니다. 1,000달러는 포함하고 999,999달러는 포함하지 않습니다. 이번 실습에서 고른 기준이므로 이유를 함께 적습니다.', '분석 대상에서 기준만 바꿨습니다. 기준을 높일수록 남는 사람은 줄고 평균은 올라갑니다. 평균 월급은 1,166만~1,260만 원입니다.',
      '위 기준이 없으면 분석 대상 중 40명이 더 들어와 평균이 1,181만에서 1,358만 원으로 올라갑니다. 중앙값은 987만 원 그대로입니다. 평균을 비교하려면 위쪽 기준도 필요합니다.',
      '마음에 드는 결과를 고르지 않습니다. 먼저 정한 두 기준을 쓰고, 판단이 달라지는지는 13-9에서 확인합니다.'][beat]}</Note>
  </div>
}

/** The rule that answers “so which cut-off?”: decide by a reason first, vary it, keep it when the judgment holds. */
const cutRule = [
  ['①', '이유로 먼저 정한다', '결과를 보기 전에 정합니다', '월 약 12만 원 미만, 월 약 1억 2천만 원 이상은 1년 급여인지 확인하기 어려움'],
  ['②', '바꿔 본다', '기준을 몇 개 더 넣어 다시 냅니다', '아래 기준 → 1,166만 ~ 1,260만 원, 위 기준 → 1,136만 ~ 1,200만 원'],
  ['③', '판단을 본다', '판단이 같으면 그 기준 그대로, 달라지면 보류 · 조심 표시', '세 가설의 판단은 13-9에서 다시 확인'],
] as const
function CutRule() {
  return <div className="c13-cutrule">
    {cutRule.map(([no, head, how, here]) => <div key={no} className="c13-cutrule-step">
      <b>{no}</b><span><strong>{head}</strong><small>{how}</small></span><em>{here}</em>
    </div>)}
    <p className="c13-cutrule-verdict"><b>처음 정한 1,000달러 이상 999,999달러 미만으로 분석합니다</b>금액은 “1,136만 ~ 1,260만 원”처럼 범위와 함께 말합니다.</p>
  </div>
}

/* ---------- before and after ---------- */

/** Why each treatment was chosen. A fact we checked, the question itself, a cut-off we set with a reason, or no grounds (then hold). */
const grounds = [
  ['빈 연봉 채우기', '17칸', '통화가 달러면 원래금액 = 연봉(6,319행 모두 같음)', '확인한 사실', 'fact'],
  ['한국 이름 맞추기', '38칸', '두 이름이 같은 나라를 가리킴', '확인한 사실', 'fact'],
  ['연차 칸 비우기', '53칸', '나이 상한보다 연차가 김', '확인한 사실', 'fact'],
  ['대상이 아닌 응답 빼기', '4,487명', '지우의 질문은 “개발자로 일하면”', '질문', 'ask'],
  ['연봉 기준 밖 보류', '453명', '월 약 12만 원 미만 · 약 1억 2천만 원 이상', '정한 기준', 'cut'],
  ['남은 연봉 빈칸 보류', '25,227칸', '채울 값을 알려 줄 답이 없음', '근거 없음', 'none'],
  ['AI사용 빈칸 표시', '15,471칸', '답을 짐작하지 않고 무응답으로 구분', '근거 없음', 'none'],
] as const
function Grounds() {
  return <table className="out-table c13-table c13-grounds">
    <thead><tr><th>처리</th><th>몇 개</th><th>왜</th><th>근거의 종류</th></tr></thead>
    <tbody>{grounds.map(([what, n, why, kind, key]) => <tr key={what}><th>{what}</th><td>{n}</td><td>{why}</td><td><b data-k={key}>{kind}</b></td></tr>)}</tbody>
  </table>
}

const flow = [{ label: '전체 응답', value: 49191, sub: '설문 원본' }, { label: '연봉이 있음', value: 23964, sub: 'USD로 채운 17명 포함' }, { label: '분석 대상', value: 19477, sub: '지금 일하는 직업 개발자' }, { label: '분석용 clean', value: 19024, sub: '연봉 기준으로 453명 보류' }]
const flowSteps = ['분석 대상 고르기', '연봉 보류하기', '전후 요약 비교', '처리마다 근거 보기'] as const
const flowCode = ['data["연봉"].notna().sum()', '(data["연봉"].notna() & target).sum()', 'clean = data.loc[target & ~hold].copy()\nlen(clean)', 'pd.DataFrame({"처리 전": data["연봉"].describe(), "처리 후": clean["연봉"].describe()})', '# 처리마다 무엇을, 몇 개, 왜 했는지 적습니다']
const flowNotes = ['전체 49,191명 중 연봉이 있는 응답은 23,964명입니다. 여기에서 시작합니다.', '질문에 맞는 사람만 고르면 19,477명입니다. 4,487명은 오류가 아니라 이번 질문의 대상이 아니라서 빠졌습니다.',
  '연봉이 기준을 벗어난 453명을 보류해 19,024명이 남았습니다. 연차를 비운 53칸은 행을 뺀 것이 아니라 여기에 넣지 않습니다.',
  '최솟값은 1에서 1,000달러로, 최댓값은 988,273달러로 바뀌었습니다. 분석 대상 선택과 연봉 보류가 모두 반영된 결과입니다.',
  '확인한 사실, 질문, 이유를 적고 정한 기준. 이 셋 중 하나가 있을 때만 고치거나 뺐습니다. 근거가 없는 칸은 숫자를 만들지 않고 보류하거나 무응답으로 표시했습니다.']

function BeforeAfter() {
  const { beat, controls } = useExampleSteps(flowSteps)
  const rows = [['count', '23964', '19024'], ['mean', '2.3e+70', '97179.8'], ['min', '1.0', '1000.0'], ['50%', '75410.0', '81210.0'], ['max', '5.6e+74', '988273.0']]
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={Math.max(beat - 2, 0)}>
      {[
        <HBars key="0" unit="명" max={49191} mark={[Math.min(beat + 1, 3)]} rows={flow.map((row, i) => ({ ...row, value: i <= beat + 1 ? row.value : NaN }))} />,
        <table key="1" className="out-table c13-table c13-sens">
          <thead><tr><th /><th>처리 전</th><th>처리 후</th></tr></thead>
          <tbody>{rows.map(([name, a, b]) => <tr key={name}><th>{name}</th><td>{a}</td><td data-good>{b}</td></tr>)}</tbody>
        </table>,
        <Grounds key="2" />,
      ]}
    </Swap>
    <CodeSteps codes={flowCode} beat={beat} />
    <Note tone={beat >= 3 ? 'good' : 'info'}>{flowNotes[beat]}</Note>
  </div>
}

/* ---------- asking AI to clean ---------- */

/* Every sentence states one decision made in this chapter, so a real AI can reach the class result. The four that
   change the pay (blank, target, cut, pay) were run on the survey file in all 16 combinations; the AI's own choice
   when a sentence is missing (mean fill, everyone, IQR cut, 1,400 won) is an assumed example. */
const aiRules: readonly PromptRule[] = [
  { id: 'korea', label: '한국 이름', sentence: '거주국이 정확히 Republic of Korea인 것만 South Korea로 바꿔 줘.', assumption: '한국이 두 나라로 나뉘어 있어요.' },
  { id: 'blank', label: '연봉 빈칸', sentence: '연봉이 비어 있는데 통화가 미국 달러이고 원래금액이 0보다 크면 그 금액을 연봉에 넣어 줘. 다른 빈칸은 채우지 마.', assumption: '연봉 빈칸을 모두 평균으로 채웠어요.' },
  { id: 'years', label: '연차 모순', sentence: '나이 구간에서 가장 많은 나이보다 연차가 더 길면 연차만 빈칸으로 바꿔 줘.', assumption: '나이보다 긴 연차 53개를 그대로 뒀어요.' },
  { id: 'target', label: '분석 대상', sentence: '직장인이거나 프리랜서이고, 직업이 개발자인 사람만 남겨 줘.', assumption: '학생과 은퇴한 사람도 넣었어요.' },
  { id: 'cut', label: '연봉 기준', sentence: '연봉이 비어 있거나, 1,000달러보다 적거나, 999,999달러 이상인 사람은 빼 줘.', assumption: 'IQR 경계 밖의 연봉을 지웠어요.' },
  { id: 'pay', label: '월급 계산', sentence: '연봉을 12로 나누고 1458을 곱해서 월급을 만들어 줘.', assumption: '환율을 1,400원으로 정했어요.' },
]

/** Rows left, mean pay, daily users' and never users' mean pay (만 원), keyed by blank · target · cut · pay. */
const aiResults: Record<string, readonly number[]> = {
  '0000': [38406, 1109, 1059, 1070],
  '0001': [38406, 1155, 1103, 1114],
  '0010': [48413, 1145, 1107, 1160],
  '0011': [48413, 1192, 1153, 1208],
  '0100': [28027, 1060, 990, 1014],
  '0101': [28027, 1103, 1031, 1056],
  '0110': [33694, 1157, 1118, 1195],
  '0111': [33694, 1205, 1165, 1244],
  '1000': [22895, 929, 897, 1000],
  '1001': [22895, 967, 934, 1042],
  '1010': [23177, 1098, 1075, 1143],
  '1011': [23177, 1144, 1119, 1191],
  '1100': [18623, 973, 933, 1059],
  '1101': [18623, 1014, 972, 1103],
  '1110': [19024, 1134, 1100, 1197],
  '1111': [19024, 1181, 1145, 1247],
}
const classResult = aiResults['1111']

function aiAnswer(on: ReadonlySet<string>): PromptAnswer {
  const count = aiRules.filter(rule => on.has(rule.id)).length
  const result = aiResults[['blank', 'target', 'cut', 'pay'].map(id => on.has(id) ? '1' : '0').join('')]
  const same = result.every((value, i) => value === classResult[i])
  const all = count === aiRules.length
  return {
    verdict: all ? '수업과 같음' : same ? '숫자만 같음' : '수업과 다름', tone: all ? 'good' : same ? 'info' : 'warn',
    text: <p>{all ? '알려 준 기준대로 처리했어요. 네 숫자가 모두 수업과 같습니다.' : same ? '네 숫자는 수업과 같아요. 그런데 자료에는 정리되지 않은 곳이 남아 있습니다.' : count ? '알려 준 기준은 지켰어요. 나머지는 제가 정했습니다.' : '정리했어요. 기준은 모두 제가 정했습니다.'}</p>,
    detail: <><table className="out-table c13-table c13-ai-result">
      <thead><tr><th /><th>AI</th><th>수업</th></tr></thead>
      <tbody>{['남은 사람', '평균 월급', '매일 사용', '계획 없음'].map((name, i) => <tr key={name}><th>{name}</th>
        <td data-same={result[i] === classResult[i]}>{result[i].toLocaleString()}{i ? '만' : '명'} {result[i] === classResult[i] ? '✓' : '≠'}</td><td>{classResult[i].toLocaleString()}{i ? '만' : '명'}</td></tr>)}</tbody>
    </table><small>수업용 예시입니다. 숫자는 그 처리로 실제 자료를 계산한 값입니다.</small></>,
  }
}

/** The prompt sent to ChatGPT on 2026-12-30: nine steps, every number equal to the notebooks. */
const fullPrompt = `첨부한 SO2025_Salary.csv를 파이썬 pandas로 정리해 줘.
원본은 그대로 두고 복사본으로 작업해 줘.
아래 순서대로 실제로 코드를 실행하고, 단계마다 나온 숫자를 알려 줘.
내가 말하지 않은 처리는 하지 마.

1. 파일을 읽고 몇 행인지 알려 줘.
2. 거주국이 정확히 Republic of Korea인 것만 South Korea로 바꿔 줘.
   Korea가 들어간 나라 이름을 모두 보여 주고, South Korea가 몇 명인지 알려 줘.
3. 연봉이 비어 있는데 통화가 미국 달러(USD)이고 원래금액이 0보다 크면,
   원래금액을 연봉에 넣어 줘. 다른 빈칸은 채우지 마. 몇 칸 채웠는지 알려 줘.
4. 나이 구간에서 가장 많은 나이보다 연차가 더 길면 연차만 빈칸으로 바꿔 줘.
   65세 이상과 나이를 답하지 않은 사람은 그대로 둬. 몇 명인지 알려 줘.
5. 고용상태와 개발자구분에 어떤 답이 있는지 먼저 보여 줘.
   그다음 직장인이거나 프리랜서이고, 직업이 개발자인 사람만 남겨 줘.
   그중 연봉이 있는 사람이 몇 명인지 알려 줘.
6. 연봉이 비어 있거나, 1,000달러보다 적거나, 999,999달러 이상인 사람은 빼 줘.
   몇 명 남았는지 알려 줘.
7. 연봉을 12로 나누고 1458을 곱해서 월급(원)을 만들어 줘.
   평균과 중앙값을 만 원 단위로 알려 줘.
8. AI사용이 "Yes, I use AI tools daily"인 사람과
   "No, and I don't plan to"인 사람의 평균 월급과 인원을 비교해 줘.
9. 남은 사람 중 인원이 가장 많은 여섯 나라만 골라서 8번을 다시 해 줘.

마지막에 1~9번의 숫자를 표 하나로 정리해 줘.`

function AskAi() {
  return <PromptLab label="기준을 한 문장씩 넣을 때마다 AI의 처리와 결과 숫자가 바뀌는 실험" request="이 데이터 정리해 줘." rules={aiRules} answer={aiAnswer} fullPrompt={fullPrompt} />
}

/* ---------- concept demos ---------- */

function CutDemo({ beat }: { beat: number }) {
  return <div className="c13-cut">{cuts.map(([name, count, note], i) => <div key={name} className="c13-cut-row" data-on={i === beat || undefined}>
    <span>{name}</span><span className="c13-cut-bar" style={{ width: i <= beat ? `${count / 518 * 100}%` : '0%' }} /><b>{i <= beat ? '?명' : ''}</b><small>{note}</small>
  </div>)}</div>
}

/** Concept: two True/False conditions joined with &. Four made-up people. */
const four = [['고용됨', true, '직업 개발자', true], ['학생', false, '학습 중', false], ['고용됨', true, '다른 직업', false], ['프리랜서', true, '직업 개발자', true]] as const
function TargetDemo({ beat }: { beat: number }) {
  const mark = (on: boolean) => on ? 'True' : 'False'
  return <table className="out-table c13-table">
    <thead><tr><th>고용상태</th><th>개발자구분</th><th>일함</th><th>개발자</th><th>대상</th></tr></thead>
    <tbody>{four.map(([job, works, kind, dev], i) => <tr key={i}><td>{job}</td><td>{kind}</td><td data-mark={beat === 1 && works || undefined}>{beat >= 1 ? mark(works) : '?'}</td>
      <td data-mark={beat === 2 && dev || undefined}>{beat >= 2 ? mark(dev) : '?'}</td><td data-mark={beat >= 3 && works && dev || undefined}>{beat >= 3 ? mark(works && dev) : '?'}</td></tr>)}</tbody>
  </table>
}

const concepts: readonly (Concept | undefined)[] = [
  { title: '평균과 중앙값', definition: '**평균**은 모두 더해 개수로 나눈 값이고, **중앙값**은 크기 순으로 줄 세운 가운데 값입니다.',
    guide: '다섯 응답자의 연봉이라고 생각해 봅시다(단위: 천 달러, 연습용 숫자). 한 사람의 값이 50에서 500이 되면 평균은 크게 오르지만 중앙값은 그대로입니다. 가운데 값이 30에서 35로 바뀌면 중앙값도 35가 됩니다.',
    takeaway: '평균과 중앙값이 많이 다르면 **아주 크거나 작은 값**이 있는지 확인합니다.',
    captions: ['평균 30 · 중앙값 30', '50 → 500 · 평균은 120, 중앙값은 그대로', '30 → 35 · 중앙값도 움직입니다'], picture: beat => <FiveValues beat={beat} /> },
  { title: '사분위수 · IQR · 박스플롯', definition: '**사분위수**는 값을 작은 순으로 줄 세워 **네 그룹으로 똑같이 나누는 경계 세 개**(Q1 · Q2 · Q3)입니다. **IQR**은 Q3 − Q1, 가운데 절반이 퍼진 폭입니다. Q1 − 1.5×IQR보다 작거나 Q3 + 1.5×IQR보다 크면 확인할 후보로 봅니다. **박스플롯**은 이 숫자들을 그대로 그린 그림입니다. 상자는 Q1 ~ Q3, 상자 안 선은 중앙값, 수염은 울타리 안의 가장 먼 값, 수염 밖의 점은 울타리 밖 값입니다.',
    guide: '응답자 12명의 연봉을 작은 순으로 놓고 3명씩 네 그룹으로 나눕니다(연습용 숫자). 그룹 사이의 경계 세 곳이 Q1 · Q2 · Q3입니다. 가운데 두 그룹은 상자로, 양쪽은 선으로 그리면 박스플롯이 됩니다.',
    takeaway: '박스플롯은 **IQR을 그림으로 그린 것**이고, 점은 오류가 아니라 **확인할 후보**입니다.',
    captions: ['값을 작은 순으로 줄 세웁니다', '똑같이 네 그룹 · 나누는 선 세 개가 Q1 · Q2(중앙값) · Q3', '가운데 두 그룹의 폭 = IQR', 'IQR의 1.5배 울타리 밖 = 확인할 후보', 'Q1 ~ Q3 사이를 상자로 접습니다', 'Q2 선이 상자 안의 중앙값 선이 됩니다', '수염 = 울타리 안에서 가장 먼 값까지', '울타리 밖 점만 남기면 박스플롯'], picture: beat => <Quartiles beat={beat} /> },
  undefined,
  { title: '구간과 모순', definition: '나이는 `25-34 years old` 같은 **구간**입니다. 구간의 최대 나이(상한)로 쳐도 연차가 더 길면 **논리적 모순**입니다.',
    guide: '25~34세라면 가장 많아도 34세입니다. 34세에서 연차만큼 거슬러 올라가 0세보다 앞이면 두 답은 함께 맞을 수 없습니다. 어느 답이 틀렸는지는 알 수 없습니다.',
    takeaway: '가장 많은 나이로 계산해도 맞지 않으면 **두 답이 모순**입니다.',
    captions: ['연차 10년 · 24세에 시작', '연차 22년 · 12세에 시작 (이상하지만 가능?)', '연차 40년 · −6세에 시작 → 모순'],
    picture: beat => <AgeBar years={[10, 22, 40][beat]} /> },
  { title: '가정이 들어간 기준', definition: '“14세 전엔 일할 수 없다”처럼 사람이 정한 숫자가 들어간 기준에는 **가정**이 들어 있습니다.',
    guide: '일을 시작한 나이를 몇 살로 정하느냐에 따라 걸리는 사람 수가 달라집니다. 이번 분석은 가정이 필요 없는 모순만 보류합니다.',
    takeaway: '기준에 숫자를 넣으면 **근거를 적고, 바꿔 보고 결과가 흔들리는지** 봅니다.',
    captions: ['나이보다 연차가 긴 경우', '14세부터 일했다고 가정한 경우', '18세부터 일했다고 가정한 경우'], picture: beat => <CutDemo beat={beat} /> },
  { title: '칸만 보류', definition: '`data.loc[조건, "열"] = np.nan`은 조건에 맞는 행의 **그 칸만** 비웁니다.',
    guide: '2057번 응답은 나이와 연차가 서로 맞지 않습니다. 연차 칸만 보류하면 같은 사람의 직무와 연봉은 남습니다.',
    takeaway: '모순이 있는 칸만 비우고, 나머지 답은 살립니다.',
    captions: ['연차 50년인 18~24세', '연차 칸만 NaN · 연봉은 살림'], picture: beat => <RowCell mode={beat >= 1 ? 'cell' : 'before'} /> },
  { title: '분석 대상 정하기', definition: '**분석 대상**은 질문에 답하는 데 쓸 사람(행)의 범위입니다. 설문에는 학생, 은퇴한 사람, 다른 일을 하는 사람의 답도 있습니다. 질문에 맞는 조건(개발자로 일하는 사람)을 정하고 그 행만 남깁니다. 값이 이상해서 빼는 이상치 처리와는 다릅니다.',
    guide: '지우는 “개발자로 일하면 월급이 얼마일까”를 묻습니다. 그래서 지금 일하는지, 직업이 개발자인지 두 가지를 확인합니다. 두 조건에 맞지 않는 응답은 틀린 답이 아니라 이번 질문의 대상이 아닌 답입니다.',
    takeaway: '페르소나의 질문이 **누구의 자료를 볼지** 정합니다. 뺀 사람과 이유는 한계에 적습니다.',
    captions: ['네 응답자의 답 (연습용)', '지금 일하고 있는지 표시합니다', '직업이 개발자인지 표시합니다', '& · 둘 다 True인 응답만 분석 대상입니다'],
    picture: beat => <TargetDemo beat={beat} /> },
  { title: '민감도 확인', definition: '**민감도 확인**은 기준이나 처리 방법을 바꿔 결과가 얼마나 달라지는지 보는 일입니다. 많이 흔들리면 결론에 조심 표시를 붙입니다.',
    guide: '연봉 기준을 100달러로 정한 사람과 10,000달러로 정한 사람은 서로 다른 평균을 얻습니다. 기준을 바꿔 보면 결과가 얼마나 달라지는지 알 수 있습니다. 마음에 드는 결과를 고르려고 하는 일이 아닙니다.',
    takeaway: '기준은 **결과를 보기 전에 이유로** 정하고, 바꿔 봐도 **판단이 같으면 그대로** 씁니다. 흔들린 폭은 함께 말합니다.',
    captions: ['연봉 0.5 · 2 · 30 · 40 · 50천 달러 (연습용) · 이유를 정한 기준으로 계산', '기준을 바꿔 다시 계산합니다', '처음 기준의 결과와 달라진 폭을 함께 말합니다'], picture: beat => <Sensitivity beat={beat} /> },
  undefined,
  scalingConcept,
  undefined,
]

export function outlierIntros(scenes: readonly ChapterScene[]) {
  return concepts.map((concept, index) => concept && {
    content: <FitScene key={index} min={0.7} probe><ConceptDemo concept={concept} /></FitScene>,
    guide: { title: scenes[index].title, paragraphs: [concept.guide], takeaway: concept.takeaway },
  })
}

export function OutlierScene({ step }: { step: number }) {
  return [<MeanMedian />, <IqrScene />, <BookRun />, <AgeCheck />, <Cutoff />, <CellHold />, <TargetScene />, <SalaryCut />, <BeforeAfter />, <Scaling />, <AskAi />][step]
}
