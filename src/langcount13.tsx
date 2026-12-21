import { useState, type ReactNode } from 'react'
import type { ChapterScene } from './IntroLesson'
import { FitScene, Note } from './flow'
import { useExampleSteps } from './parts'
import { ConceptDemo, type Concept } from './matplotlib12'
import { CodeLine, Stat, Swap, fmt } from './data13'
import { HBars } from './start13'
import { langSample, salarySample } from './lang13data'

/* Lecture 13 · chapter 13-7: hypothesis 2 — do people who use more languages earn more? A scatter
   plot (one dot = one person), the language count from the skills table (split → len), the
   correlation coefficient (−1 ~ 1), an optional heatmap, and how the cleaning choice changes a
   conclusion: filling half of the salaries with one mean erases the experience–pay relation.
   Values: pandas 2.2.3 on SO2025_Salary.csv / SO2025_Skills.csv (notebooks-src/lecture13/values.py). */

/** Monthly pay in 만 원 from a yearly salary in thousand dollars (÷ 12 × 1,458). */
const payOf = (thousand: number) => thousand * 1000 / 12 * 1458 / 10000

/** A small scatter frame: axes, a label on each, and dots placed in 0 ~ 1 coordinates. */
function Plot({ x, y, children, w = 300, h = 200 }: { x: string; y: string; children: ReactNode; w?: number; h?: number }) {
  return <svg className="c13-lc-plot" viewBox={`0 0 ${w + 48} ${h + 50}`} role="img" aria-label={`${x}와 ${y} 산점도`}>
    <g transform="translate(40 20)">
      <path className="c13-lc-axis" d={`M0 0V${h}H${w}`} />
      {children}
      <text className="c13-lc-label" x={w} y={h + 26} textAnchor="end">{x} →</text>
      <text className="c13-lc-label" x={-4} y={-8} textAnchor="start">↑ {y}</text>
    </g>
  </svg>
}

/* ---------- 1. what a scatter plot is ---------- */

const firstRows = [[1, 61256, 744], [2, 104413, 1269], [3, 53061, 645]] as const
const SAL_MAX = 300   // thousand dollars on the x axis

/** Concept: three rows fly onto the plot as three dots, then 300 people make one straight line. */
function RowsToDots({ beat }: { beat: number }) {
  const W = 300, H = 200, ymax = payOf(SAL_MAX)
  const px = (k: number) => Math.min(k, SAL_MAX) / SAL_MAX * W, py = (pay: number) => H - Math.min(pay, ymax) / ymax * H
  return <div className="c13-lc-rows">
    <table className="out-table c13-table">
      <thead><tr><th>일련번호</th><th>연봉(달러)</th><th>월급(만 원)</th></tr></thead>
      <tbody>{firstRows.map(([no, sal, pay], i) => <tr key={no} data-mark={beat >= 1 || undefined} style={{ transitionDelay: `${i * 0.2}s` }}><th>{no}</th><td>{fmt(sal)}</td><td>{fmt(pay)}</td></tr>)}</tbody>
    </table>
    <span className="c13-lc-arrow" data-on={beat >= 1 || undefined}>→</span>
    <Plot x="연봉" y="월급" w={W} h={H}>
      {beat >= 2 && salarySample.map((k, i) => <circle key={i} className="c13-lc-dot c13-lc-dot-many" cx={px(k)} cy={py(payOf(k))} r={2.2} style={{ animationDelay: `${i * 3}ms` }} />)}
      {firstRows.map(([no, sal, pay], i) => <g key={no} className="c13-lc-first" data-on={beat >= 1 || undefined} style={{ transitionDelay: `${i * 0.25}s` }}>
        <circle className="c13-lc-dot" cx={px(sal / 1000)} cy={py(pay)} r={5} />
        <text x={px(sal / 1000) + 8} y={py(pay) + 4}>{no}번</text>
      </g>)}
    </Plot>
  </div>
}

const scatterSteps = ['산점도 그리기', '상관계수'] as const
const scatterCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'plt.scatter(clean["연봉"], clean["월급"] / 10000, s=3)', 'clean["연봉"].corr(clean["월급"])']
const scatterNotes = ['연봉을 가로축, 월급을 세로축에 놓고 사람마다 점을 찍습니다.',
  '점들이 정확히 한 줄로 섭니다. 월급은 연봉 ÷ 12 × 1,458로 계산해 만든 열이기 때문입니다.',
  '한 줄로 함께 커지는 정도를 숫자로 나타낸 것이 상관계수입니다. 연봉과 월급은 1.0으로 가장 큰 값입니다.'] as const

function SalaryLine() {
  const { beat, controls } = useExampleSteps(scatterSteps)
  const W = 420, H = 230, ymax = payOf(SAL_MAX)
  return <div className="flow-stack c13-scene">
    {controls}
    <div className="c13-lc-one">
      <Plot x="연봉(천 달러, 300까지)" y="월급(만 원)" w={W} h={H}>
        {beat >= 1 && salarySample.map((k, i) => <circle key={i} className="c13-lc-dot c13-lc-dot-many" cx={Math.min(k, SAL_MAX) / SAL_MAX * W} cy={H - Math.min(payOf(k), ymax) / ymax * H} r={2.4} style={{ animationDelay: `${i * 3}ms` }} />)}
      </Plot>
      <b className="c13-lc-r" data-on={beat >= 2 || undefined}>상관계수 <em>1.0</em></b>
    </div>
    <CodeLine code={scatterCode[beat]} />
    <Note tone="info">{scatterNotes[beat]}</Note>
  </div>
}

/* ---------- 2. merge the pay table and the skills table ---------- */

const roster = [[1, '민수'], [2, '지영'], [3, '서준'], [4, '하나']] as const
const clubs = [[1, '축구'], [1, '코딩'], [3, '미술'], [5, '밴드']] as const

/** Concept: a class roster and a club list are matched by number; only matched pairs stay (inner). */
function MatchLists({ beat }: { beat: number }) {
  return <div className="c13-wf-match" data-beat={beat}>
    <div className="c13-wf-list-a"><span className="c13-tag">학생 명부</span>{roster.map(([no, name]) => <p key={no} data-hit={beat >= 1 && (no === 1 || no === 3) || undefined}><b>{no}</b>{name}</p>)}</div>
    <div className="c13-wf-links" aria-hidden="true">{beat >= 1 && <svg viewBox="0 0 60 150"><path d="M0 39 60 39 M0 39 60 69 M0 99 60 99" /></svg>}</div>
    <div className="c13-wf-list-b"><span className="c13-tag">동아리 명단</span>{clubs.map(([no, club], i) => <p key={i} data-hit={beat >= 1 && no !== 5 || undefined}><b>{no}</b>{club}</p>)}</div>
    <span className="c13-wf-arrow">→</span>
    <table className="out-table c13-table c13-wf-result" data-on={beat >= 2 || undefined}>
      <thead><tr><th>번호</th><th>이름</th><th>동아리</th></tr></thead>
      <tbody><tr><th>1</th><td>민수</td><td>축구</td></tr><tr><th>1</th><td>민수</td><td>코딩</td></tr><tr><th>3</th><td>서준</td><td>미술</td></tr></tbody>
    </table>
  </div>
}

const hows = [['inner', '19,024', '두 표에 모두 있는 번호만'], ['left', '19,024', 'clean의 번호는 모두 남김'], ['right', '49,191', '기술 표의 번호는 모두 남김'], ['outer', '49,191', '어느 한쪽에라도 있으면 남김']] as const

const mergeSteps = ['번호 확인', 'merge(inner)', 'how 비교'] as const
const mergeCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', '(~clean.index.isin(skills.index)).sum()',
  'merged = pd.merge(clean, skills[["사용언어"]], left_index=True, right_index=True, how="inner")', 'pd.merge(…, how="right")  # left · outer도 바꿔 보기']
const mergeNotes = ['월급은 clean(19,024명)에, 사용언어는 기술 표(49,191행)에 있습니다. 같은 일련번호끼리 두 표를 합칩니다.',
  'clean의 일련번호가 기술 표에 모두 있는지 먼저 확인합니다. 없는 번호는 0개입니다.',
  '같은 일련번호끼리 붙여 19,024행이 되었습니다. 월급과 사용언어가 한 행에 나란히 놓입니다.',
  'clean의 번호가 모두 기술 표에 있어서 left는 inner와 같습니다. right · outer는 분석 대상이 아닌 사람까지 남아 월급이 NaN인 행이 30,167개 생깁니다.'] as const

function MergeTables() {
  const { beat, controls } = useExampleSteps(mergeSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <div className="c13-wf-merge">
      <div className="c13-wf-pair">
        <Stat label="clean" value="19,024명" sub="월급이 있는 표" />
        <span className="c13-wf-plus">+</span>
        <Stat label="skills" value="49,191행" sub="사용언어가 있는 표" />
        <span className="c13-wf-plus">=</span>
        <Stat label="merged" value={beat >= 2 ? '19,024행' : '?'} tone={beat >= 2 ? 'info' : undefined} sub={beat >= 1 ? '없는 번호 0개' : '일련번호로 맞춤'} />
      </div>
      <div className="c13-wf-hows" data-on={beat >= 3 || undefined}>{hows.map(([how, n, what]) => <div key={how} data-how={how}><code>how="{how}"</code><b>{n}</b><small>{what}</small></div>)}</div>
    </div>
    <CodeLine code={mergeCode[beat]} />
    <Note tone="info">{mergeNotes[beat]}</Note>
  </div>
}

/* ---------- 3. language count and pay ---------- */

const langRows = [['Bash/Shell (all shells);Dart;SQL', 3], ['Java', 1], ['Dart;HTML/CSS;JavaScript;TypeScript', 4]] as const
/** Mean monthly pay (만 원) by language count, counts with 30+ people. */
const langMeans = [[1, 1174], [2, 1106], [3, 1133], [4, 1154], [5, 1116], [6, 1212], [7, 1224], [8, 1238], [9, 1277], [10, 1269], [11, 1228], [12, 1235], [13, 1318], [14, 1307], [15, 1002], [16, 1107], [17, 1252]] as const
const LX = 21, LY = 4000

function SplitRows({ beat }: { beat: number }) {
  return <ul className="c13-lc-split">
    {langRows.map(([text, n]) => <li key={text}>
      <code className="c13-lc-split-text" data-gone={beat >= 1 || undefined}>{text}</code>
      <span className="c13-lc-chips" data-on={beat >= 1 || undefined}>{text.split(';').map((part, i) => <i key={i} style={{ transitionDelay: `${i * 0.12}s` }}>{part}</i>)}</span>
      <b className="c13-lc-count" data-on={beat >= 2 || undefined}>{n}</b>
    </li>)}
  </ul>
}

/** 1,500 sampled people: language count across, monthly pay up; the mean line sits almost flat. */
function LangScatter({ mean }: { mean: boolean }) {
  const W = 440, H = 220
  const px = (n: number) => (Math.min(n, LX) - 0.5) / LX * W, py = (pay: number) => H - Math.min(pay, LY) / LY * H
  return <Plot x="언어 개수" y="월급(만 원, 4,000까지)" w={W} h={H}>
    {[1, 5, 10, 15, 20].map(n => <text key={n} className="c13-lc-tick" x={px(n)} y={H + 12} textAnchor="middle">{n}</text>)}
    {[1000, 2000, 3000, 4000].map(v => <text key={v} className="c13-lc-tick" x={-4} y={py(v) + 3} textAnchor="end">{fmt(v)}</text>)}
    {langSample.map(([n, pay], i) => <circle key={i} className="c13-lc-dot c13-lc-dot-cloud" cx={px(n) + ((i * 37) % 11 - 5) * 1.2} cy={py(pay)} r={1.9} />)}
    <polyline className="c13-lc-mean" data-on={mean || undefined} points={langMeans.map(([n, v]) => `${px(n)},${py(v)}`).join(' ')} />
    {mean && <text className="c13-lc-mean-label" x={px(17) + 6} y={py(1252) - 6}>언어 수별 평균</text>}
  </Plot>
}

const langSteps = ['split(";")', 'str.len()', '산점도', '언어 수별 평균'] as const
const langCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'merged["사용언어"].str.split(";")', 'merged["언어개수"] = merged["사용언어"].str.split(";").str.len()',
  'plt.scatter(merged["언어개수"], merged["월급"] / 10000, s=3, alpha=0.3)', 'merged.groupby("언어개수")["월급"].mean()']
const langNotes = ['합친 표 merged의 사용언어는 언어 이름을 ; 로 이어 붙인 글자입니다.',
  'split(";")는 글자를 ; 자리에서 잘라 리스트로 만듭니다.',
  'str.len()은 리스트의 길이, 곧 언어 개수입니다. 언어 답이 빈 1,213명은 NaN으로 남습니다.',
  '1,500명 표본을 찍었습니다. 언어가 몇 개든 월급이 위아래로 넓게 퍼져 있습니다.',
  '언어 수별 평균을 이으면 1,002만 ~ 1,318만 원 사이를 오르내리며 뚜렷한 오름이 없습니다. 언어가 많다고 월급이 뚜렷하게 오르지 않습니다.'] as const

/** .str: each cell gets its own scissors (split) and its own count (len). Empty stays NaN. */
const strRows = [['Python;SQL;Java', ['Python', 'SQL', 'Java']], ['Bash;Go', ['Bash', 'Go']], [null, null]] as const
function StrCells({ beat }: { beat: number }) {
  return <div className="c13-lc-str" data-beat={beat}>
    <div className="c13-lc-str-head"><span>사용언어</span><span data-on={beat >= 1 || undefined}>.str.split(";")</span><span data-on={beat >= 2 || undefined}>.str.len()</span></div>
    {strRows.map(([text, parts], i) => <div key={i} className="c13-lc-str-row" data-nan={!text && beat >= 3 || undefined}>
      <code>{text ?? 'NaN'}</code>
      <span data-on={beat >= 1 || undefined}>{parts ? parts.map(t => <i key={t}>{t}</i>) : <code>NaN</code>}</span>
      <b data-on={beat >= 2 || undefined}>{parts ? parts.length : 'NaN'}</b>
    </div>)}
  </div>
}

function LangCount() {
  const { beat, controls } = useExampleSteps(langSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat >= 3 ? 1 : 0}>
      {[<SplitRows key="0" beat={beat} />, <LangScatter key="1" mean={beat >= 4} />]}
    </Swap>
    <CodeLine code={langCode[beat]} />
    <Note tone="info">{langNotes[beat]}</Note>
  </div>
}

/* ---------- 3. correlation coefficient ---------- */

/** Deterministic toy points: a rising band, a cloud, a falling band. */
const rand = (n: number) => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v) }
const toy = (kind: 1 | 0 | -1) => Array.from({ length: 40 }, (_, i) => {
  const t = ((i * 29) % 40) / 39, wob = (((i * 53) % 17) / 16 - 0.5)
  return kind === 0 ? [rand(i + 1), rand(i + 101)] : [t, kind === 1 ? t * 0.8 + 0.1 + wob * 0.18 : 0.9 - t * 0.8 + wob * 0.18]
})
const shapes = [[1, '키와 몸무게', '+1에 가까움'], [0, '신발 색과 시험 점수', '0에 가까움'], [-1, '휴대폰 사용 시간과 배터리', '−1에 가까움']] as const

/* A rising band whose spread grows: r = 0.91, 0.50 and 0.29 on these 40 points (k = 0.35, 1.6, 4).
   Each cloud is then stretched to fit the frame, which leaves r unchanged. */
const spread = (k: number) => {
  const raw = Array.from({ length: 40 }, (_, i) => {
    const t = ((i * 29) % 40) / 39, wob = (((i * 53) % 17) / 16 - 0.5), w2 = rand(i + 7) - 0.5
    return [t, 0.1 + 0.8 * t + (wob * 0.6 + w2 * 0.9) * k]
  })
  const ys = raw.map(p => p[1]), lo = Math.min(...ys), hi = Math.max(...ys)
  return raw.map(([t, y]) => [t, 0.04 + (y - lo) / (hi - lo) * 0.92])
}
const xs40 = Array.from({ length: 40 }, (_, i) => ((i * 29) % 40) / 39)
const morePics = [
  [[[spread(0.35), '점이 촘촘', '약 0.9'], [spread(1.6), '조금 흩어짐', '약 0.5'], [spread(4), '많이 흩어짐', '약 0.3']]],
  [[[xs40.map(t => [t, 0.1 + 0.8 * t]), '가파른 직선', '+1'], [xs40.map(t => [t, 0.4 + 0.2 * t]), '완만한 직선', '+1'], [xs40.map(t => [t, 0.1 + 3.2 * (t - 0.5) ** 2]), 'U자 모양', '0 · 그래도 관계 있음']]],
] as const

function MiniCloud({ pts, name, value }: { pts: readonly (readonly number[])[]; name: string; value: string }) {
  return <figure className="c13-lc-mini" data-on>
    <svg viewBox="0 0 120 90" aria-hidden="true"><path className="c13-lc-axis" d="M6 4V84H116" />
      {pts.map(([x, y], j) => <circle key={j} className="c13-lc-dot" cx={8 + x * 104} cy={82 - y * 74} r={2.6} />)}</svg>
    <figcaption>{name}<b>{value}</b></figcaption>
  </figure>
}

/** beat 0 ~ 2: the three classic shapes on the ruler. 3: the number is about spread, not slope.
    4: two straight lines of different slope are both +1; a U shape is related but near 0. */
function CorrPicture({ beat }: { beat: number }) {
  if (beat <= 2) return <ThreeShapes beat={beat} />
  const [row] = morePics[beat - 3]
  return <div className="c13-lc-shapes">
    <div className="c13-lc-minis">{row.map(([pts, name, value]) => <MiniCloud key={name} pts={pts} name={name} value={value} />)}</div>
  </div>
}

export function Ruler({ marks, bands }: { marks: readonly { value: number; label: string; tone?: 'hot' }[]; bands?: boolean }) {
  const pos = (v: number) => `${(v + 1) / 2 * 100}%`
  return <div className="c13-lc-ruler" data-bands={bands || undefined}>
    <span className="c13-lc-ruler-bar" />
    {bands && <span className="c13-lc-bands">{([[0.1, 0.3, '약함'], [0.3, 0.5, '중간'], [0.5, 1, '강함']] as const).map(([from, to, t]) =>
      <span key={t} style={{ left: pos(from), width: `${(to - from) / 2 * 100}%` }}>{t}</span>)}</span>}
    {[-1, -0.5, 0, 0.5, 1].map(v => <small key={v} style={{ left: pos(v) }}>{v === 0 ? '0' : v > 0 ? '+' + v : '−' + -v}</small>)}
    {marks.map((m, i) => <b key={m.label} className="c13-lc-needle" data-tone={m.tone} data-up={i % 2 === 1 || undefined} style={{ left: pos(m.value) }}><i>{m.label}</i></b>)}
  </div>
}

function ThreeShapes({ beat }: { beat: number }) {
  return <div className="c13-lc-shapes">
    <div className="c13-lc-minis">
      {shapes.map(([kind, name, near], i) => <figure key={name} className="c13-lc-mini" data-on={beat >= i || undefined}>
        <svg viewBox="0 0 120 90" aria-hidden="true"><path className="c13-lc-axis" d="M6 4V84H116" />
          {toy(kind).map(([x, y], j) => <circle key={j} className="c13-lc-dot" cx={8 + x * 104} cy={82 - y * 74} r={2.6} />)}</svg>
        <figcaption>{name}<b>{near}</b></figcaption>
      </figure>)}
    </div>
    <Ruler marks={[{ value: 0.9, label: '키·몸무게' }, { value: 0, label: '신발 색·점수' }, { value: -0.9, label: '휴대폰·배터리' }].filter((_, i) => i <= beat)} />
  </div>
}

const corrSteps = ['언어 개수', '연차', '코딩기간', '순위로 바꾸면?'] as const
const corrCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'merged["언어개수"].corr(merged["월급"])', 'merged["연차"].corr(merged["월급"])', 'merged["코딩기간"].corr(merged["월급"])', 'merged["연차"].corr(merged["월급"], method="spearman")']
const corrNotes = ['세 열이 월급과 얼마나 함께 움직이는지 같은 눈금 위에 놓아 봅니다.',
  '언어 개수와 월급은 0.05입니다. 0에 아주 가까워 관계가 거의 없습니다.',
  '연차와 월급은 0.30입니다. 오래 일할수록 월급이 약하게 함께 오릅니다.',
  '코딩기간과 월급은 0.32입니다. 흔히 0.1은 약함, 0.3은 중간, 0.5는 강함으로 읽습니다. corr는 두 열 중 하나라도 빈 행은 빼고 계산합니다.',
  '값을 순위로 바꿔 계산하는 순위 상관(스피어먼)에서는 언어 0.05 · 연차 0.44 · 코딩기간 0.44입니다. 아주 큰 월급에 덜 끌려가 연차는 더 강하게 나오지만, 결론은 같습니다.'] as const
const corrMarks = [{ value: 0.05, label: '언어 0.05', tone: 'hot' as const }, { value: 0.30, label: '연차 0.30' }, { value: 0.32, label: '코딩기간 0.32' }]
const rankMarks = [{ value: 0.05, label: '언어 0.05', tone: 'hot' as const }, { value: 0.44, label: '연차 0.44' }, { value: 0.44, label: '코딩기간 0.44' }]

function CorrRuler() {
  const { beat, controls } = useExampleSteps(corrSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <div className="c13-lc-corr">
      <Ruler bands marks={beat >= 4 ? rankMarks : corrMarks.slice(0, beat)} />
      <HBars small unit="" max={1} blank={beat === 0} mark={[0]} rows={(beat >= 4 ? rankMarks : corrMarks).map((m, i) => ({ label: m.label.split(' ')[0] + (beat >= 4 ? ' (순위)' : ''), value: i < beat ? m.value : 0 }))} />
    </div>
    <CodeLine code={corrCode[beat]} />
    <Note tone="info">{corrNotes[beat]}</Note>
  </div>
}

/* ---------- 4. (optional) heatmap ---------- */

const heatCols = ['월급', '언어개수', '연차', '코딩기간'] as const
const heat = [[1, 0.05, 0.3, 0.32], [0.05, 1, 0, 0.03], [0.3, 0, 1, 0.89], [0.32, 0.03, 0.89, 1]] as const

const heatSteps = ['상관 표', '색칠하기', '가장 높은 칸'] as const
const heatCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'table = merged[["월급", "언어개수", "연차", "코딩기간"]].corr()',
  'sns.heatmap(table, annot=True, cmap="Blues", vmin=-1, vmax=1)', 'table.loc["연차", "코딩기간"]']
const heatNotes = ['네 열을 골라 corr()를 하면 두 열씩 짝지은 상관계수가 모두 담긴 표가 나옵니다.',
  '같은 열끼리 만나는 대각선은 모두 1입니다. 표는 대각선을 기준으로 위아래가 같습니다.',
  '값이 클수록 진하게 칠하면 숫자를 하나씩 읽지 않아도 강한 짝이 눈에 들어옵니다.',
  '가장 진한 칸은 연차–코딩기간 0.89입니다. 오래 코딩한 사람이 오래 일했기 때문에 두 열은 거의 같은 정보입니다. 이런 두 열은 둘 다 넣지 않고 하나만 써도 됩니다.'] as const

function HeatLegend({ on }: { on: boolean }) {
  return <div className="c13-lc-legend" data-on={on || undefined}><span>0</span><i /><span>1</span><small>색이 진할수록 함께 움직임이 강함 (대각선 = 자기 자신)</small></div>
}

/** Concept: a table of pairwise correlations → the diagonal is 1 → mirror halves → colour it. */
function HeatConcept({ beat }: { beat: number }) {
  return <div className="c13-lc-heatc" data-beat={beat}>
    <table className="c13-lc-heat c13-lc-heatc-t" data-color={beat >= 3 || undefined}>
      <thead><tr><th />{heatCols.map(c => <th key={c}>{c}</th>)}</tr></thead>
      <tbody>{heatCols.map((r, i) => <tr key={r}><th>{r}</th>{heat[i].map((v, j) => <td key={j}
        data-diag={beat >= 1 && i === j || undefined} data-pair={beat === 2 && ((i === 2 && j === 3) || (i === 3 && j === 2)) || undefined}
        data-strong={beat >= 3 && v >= 0.6 || undefined} style={{ ['--a' as string]: String(Math.max(0, v)) }}>{v.toFixed(2)}</td>)}</tr>)}</tbody>
    </table>
    <HeatLegend on={beat >= 3} />
  </div>
}

function Heatmap() {
  const { beat, controls } = useExampleSteps(heatSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <table className="out-table c13-table c13-lc-heat" data-color={beat >= 2 || undefined}>
      <thead><tr><th />{heatCols.map(c => <th key={c}>{c}</th>)}</tr></thead>
      <tbody>{heatCols.map((r, i) => <tr key={r}><th>{r}</th>{heat[i].map((v, j) => {
        const top = beat >= 3 && v === 0.89
        return <td key={j} data-top={top || undefined} data-dim={beat >= 3 && !top && v !== 1 || undefined} data-strong={beat >= 2 && v >= 0.6 || undefined}
          style={{ ['--a' as string]: String(Math.max(0, v)), transitionDelay: `${(i * 4 + j) * 0.04}s` }}>{beat >= 1 ? v.toFixed(2) : '?'}</td>
      })}</tr>)}</tbody>
    </table>
    <HeatLegend on={beat >= 2} />
    <CodeLine code={heatCode[beat]} />
    <Note tone="info">{heatNotes[beat]}</Note>
  </div>
}

/* ---------- 5. another cleaning, another conclusion ---------- */

const bandsLabel = ['1년', '2-4년', '5-9년', '10-19년', '20년 이상'] as const
const ours = [475, 610, 998, 1347, 1553] as const
const book = [1188, 1155, 1136, 1187, 1190] as const

function Staircase({ flat }: { flat: boolean }) {
  const vals = flat ? book : ours
  return <div className="c13-lc-stairs">
    <div className="c13-lc-stairs-bars">
      {vals.map((v, i) => <div key={i} className="c13-lc-stair">
        <b>{fmt(v)}</b>
        <i data-flat={flat || undefined} style={{ height: `${v / 1600 * 100}%` }} />
        <small>{bandsLabel[i]}</small>
      </div>)}
    </div>
    <p className="c13-lc-stairs-cap">연차 구간별 평균 월급(만 원)</p>
  </div>
}

function SamePile({ on }: { on: boolean }) {
  return <div className="c13-lc-pile" data-on={on || undefined}>
    <span className="c13-lc-pile-dots">{Array.from({ length: 100 }, (_, i) => <i key={i} data-same={i < 73 || undefined} />)}</span>
    <p>연봉이 똑같이 <b>101,762달러</b>인 사람<br /><b>36,029명 (73%)</b></p>
  </div>
}

function Readout({ flat }: { flat: boolean }) {
  return <div className="c13-lc-read">
    <span><small>언어 수–월급</small><b>{flat ? '0.026' : '0.048'}</b></span>
    <span data-hot={flat || undefined}><small>연차–월급</small><b>{flat ? '0.068' : '0.299'}</b></span>
  </div>
}

function Verdict() {
  const [pick, setPick] = useState<number | null>(null)
  return <div className="c13-jp-judge">
    <p className="c13-jp-judge-h"><span className="c13-tag">가설 2</span>다룰 수 있는 언어가 많을수록 월급이 많을 것이다.</p>
    <div className="c13-jp-piece" data-shown={pick !== null || undefined}>
      <span className="c13-jp-piece-text">언어가 많을수록 월급이 많다</span>
      <span className="c13-jp-piece-btns" role="group" aria-label="가설 2 판단">
        {['지지', '반대', '보류'].map((label, v) => <button type="button" key={label} className="quiet" aria-pressed={pick === v}
          data-right={pick !== null && v === 1 || undefined} onClick={() => setPick(v)}>{label}</button>)}
      </span>
      <span className="c13-jp-piece-why" data-tone="bad">✗ 반대 — 언어 수–월급 0.05, 언어 수별 평균도 뚜렷한 오름이 없음</span>
    </div>
    <div className="c13-jp-verdict" data-on={pick !== null || undefined}>
      <b className="c13-jp-verdict-stamp">반대</b>
      <ul>
        <li><b>근거</b> 언어 수와 월급의 상관계수 0.05로 관계가 거의 없습니다.</li>
        <li><b>한계</b> 언어 개수는 숙련도가 아닙니다. 한 언어를 깊이 아는 사람도 1개로 셉니다.</li>
        <li><b>처리</b> 처리 방법에 따라 연차처럼 결론이 바뀌는 열도 있어 처리 방법을 함께 적습니다.</li>
        <li><b>지우에게</b> 언어 개수를 늘리는 것만으로 월급이 오른다고 보기 어렵습니다. 연차(0.30)가 월급과 더 함께 움직입니다.</li>
      </ul>
    </div>
  </div>
}

const cleanSteps = ['우리 처리', '비교용 처리', '가설 판단하기'] as const
const cleanCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'clean["연차"].corr(clean["월급"])', 'book["연차"].corr(book["월급"])', 'merged["언어개수"].corr(merged["월급"])']
const cleanNotes = ['같은 질문을 처리 방법만 바꿔 다시 계산해 봅니다. 우리 처리는 근거 없는 빈칸을 보류했습니다.',
  '우리 처리에서는 연차가 늘수록 평균 월급이 475만 원에서 1,553만 원으로 계단처럼 오릅니다. 연차와 월급의 상관계수는 0.30입니다.',
  '빈칸을 평균으로 채우고 IQR 밖을 중앙값으로 바꾸면 73%가 같은 연봉이 됩니다. 계단이 무너지고 연차와 월급의 상관계수가 0.07로 떨어집니다. 언어 수는 두 처리 모두 0 근처라 결론이 같습니다.',
  '가설 2를 판단해 보세요. 고르면 근거가 나오고 판단 도장이 찍힙니다.'] as const

function CleaningChoice() {
  const { beat, controls } = useExampleSteps(cleanSteps)
  const flat = beat === 2
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat >= 3 ? 1 : 0}>
      {[
        <div key="0" className="c13-lc-compare">
          <Staircase flat={flat} />
          <div className="c13-lc-side">
            <SamePile on={flat} />
            <Readout flat={flat} />
          </div>
        </div>,
        <Verdict key="1" />,
      ]}
    </Swap>
    <CodeLine code={cleanCode[beat]} />
    <Note tone={flat ? 'warn' : 'info'}>{cleanNotes[beat]}</Note>
  </div>
}

/* ---------- intros ---------- */

const concepts: readonly (Concept | undefined)[] = [
  { title: '산점도', definition: '**산점도**는 두 열의 값을 가로 · 세로 위치로 삼아 사람(행)마다 점을 하나씩 찍은 그림입니다. 점들이 모인 모양으로 두 열의 관계를 봅니다.',
    guide: '반 학생들의 키와 몸무게를 모눈종이에 한 명씩 점으로 찍는 것과 같습니다.',
    takeaway: '점 **하나가 사람 하나**입니다. 점들의 모양으로 관계를 짐작합니다.',
    captions: ['표의 한 행 = 한 사람', '행마다 점 하나를 찍습니다', '사람이 많아지면 모양이 보입니다'], picture: beat => <RowsToDots beat={beat} /> },
  { title: 'merge', definition: '**merge**(병합)는 두 표를 같은 기준 값(열이나 행 이름표)끼리 짝지어 옆으로 붙여 한 표로 만드는 일입니다. `pd.merge(왼쪽, 오른쪽, left_index=True, right_index=True, how="inner")`는 일련번호가 **같은 행끼리** 붙이고, `how`는 짝이 없는 번호를 남길지 정합니다.',
    guide: '학생 명부와 동아리 명단을 학생 번호로 맞춰 "누가 어느 동아리인지" 한 표로 만드는 것과 같습니다.',
    takeaway: '`inner`는 **두 표에 모두 있는 번호**만 남깁니다.',
    captions: ['명부와 명단, 번호가 공통', '같은 번호끼리 연결', 'inner: 짝이 있는 줄만 남음'], picture: beat => <MatchLists beat={beat} /> },
  { title: '.str — 칸마다 글자 작업', definition: '`.str`을 붙이면 열의 **칸마다** 글자 작업을 합니다. `str.split(";")`은 `;` 자리에서 잘라 리스트로, `str.len()`은 그 리스트의 개수를 셉니다.',
    guide: '칸마다 가위로 자르고 조각 수를 세는 것과 같습니다. split 없이 `str.len()`만 쓰면 글자 수를 셉니다(“Java” → 4).',
    takeaway: '`.str.split(";")` → `.str.len()` 순서로 **언어 개수**를 셉니다. 빈칸은 NaN 그대로입니다.',
    captions: ['한 칸에 언어가 ;로 이어진 글자', 'str.split(";") · 칸마다 잘라 리스트로', 'str.len() · 칸마다 개수를 셈', '빈칸은 NaN 그대로 · 0개로 바꾸지 않음'], picture: beat => <StrCells beat={beat} /> },
  { title: '상관계수', definition: '**상관계수**는 두 열이 한 줄로 함께 움직이는 정도를 −1 ~ 1의 숫자로 나타냅니다. `a.corr(b)`로 구합니다. 흔히 0.1은 약함, 0.3은 중간, 0.5는 강함으로 읽습니다.',
    guide: '키가 큰 학생이 대체로 몸무게도 많이 나가는 것처럼, 한쪽이 클 때 다른 쪽도 큰지를 숫자 하나로 말해 줍니다. 숫자는 기울기가 아니라 점이 한 줄에 얼마나 모였는지입니다.',
    takeaway: '0에 가까우면 **직선 관계가 거의 없습니다.** 휘어진 관계는 산점도로 확인하고, 상관계수는 원인을 말해 주지 않습니다.',
    captions: ['함께 커지면 +1에 가까움', '관계가 없으면 0에 가까움', '반대로 움직이면 −1에 가까움', '숫자는 한 줄에 모인 정도 · 흩어질수록 0 쪽', '기울기와 무관 · 휘어진 관계(U자)는 0에 가까움'], picture: beat => <CorrPicture beat={beat} /> },
  { title: '상관 행렬과 히트맵', definition: '**상관 행렬**은 여러 열을 두 개씩 짝지어 구한 상관계수를 모은 표입니다. 그 숫자를 색 진하기로 칠한 그림이 **히트맵**입니다.',
    guide: '날씨 지도에서 기온을 색으로 칠하면 더운 곳이 바로 보이듯, 상관계수를 색으로 칠하면 강한 짝이 바로 보입니다.',
    takeaway: '대각선을 뺀 가장 진한 칸이 **가장 함께 움직이는 두 열**입니다. 거의 같은 정보인 두 열은 하나만 씁니다.',
    captions: ['두 열씩 짝지은 상관계수를 모은 표', '대각선은 자기 자신과의 짝이라 모두 1', '대각선을 기준으로 위아래가 같음 (연차–코딩기간 = 코딩기간–연차)', '숫자를 색 진하기로 바꾸면 히트맵'], picture: beat => <HeatConcept beat={beat} /> },
  undefined,
]

export function langIntros(scenes: readonly ChapterScene[]) {
  return concepts.map((concept, index) => concept && {
    content: <FitScene key={index} min={0.7} probe><ConceptDemo concept={concept} /></FitScene>,
    guide: { title: scenes[index].title, paragraphs: [concept.guide], takeaway: concept.takeaway },
  })
}

export function LangScene({ step }: { step: number }) {
  return [<SalaryLine />, <MergeTables />, <LangCount />, <CorrRuler />, <Heatmap />, <CleaningChoice />][step]
}
