import { useState } from 'react'
import type { ChapterScene } from './IntroLesson'
import { FitScene, Note } from './flow'
import { Choice, useExampleSteps } from './parts'
import { ConceptDemo, type Concept } from './matplotlib12'
import { CodeLine, Stat, Swap, fmt, jobKo, jobPay } from './data13'
import { HBars } from './start13'
import { JobIcon } from './jobIcons13'

/* Lecture 13 · chapter 13-6: hypothesis 1 — does monthly pay depend on the job? Group by job (keep
   jobs with 150+ people), bars from zero, group by country and job (two-level labels), spread with
   pivot_table, Korea is too small, judge the two halves of the hypothesis, and two optional scenes:
   Simpson's paradox with AI use and crosstab. Values: pandas 2.2.3 on SO2025_Salary.csv
   (notebooks-src/lecture13/values.py). Pay is monthly pay in 만 원. */

const AI = 'AI/ML engineer'

/* ---------- 1. mean pay by job ---------- */

/** The 7 jobs under 150 people, [name, mean 만 원, people]. */
const smallJobs = [['Support engineer or analyst', 887, 123], ['Product manager', 1554, 109], ['Developer, AI apps or physical AI', 1132, 101],
  ['Database administrator or engineer', 1316, 98], ['Retired', 976, 63], ['Financial analyst or engineer', 1248, 51], ['UX, Research Ops or UI design professional', 1095, 41]] as const
const allJobs = [...jobPay, ...smallJobs].map(([name, , count]) => ({ name, count })).sort((a, b) => b.count - a.count)

/** One envelope per job, biggest first; jobs under 150 people get stamped and fade. */
function JobEnvelopes({ beat }: { beat: number }) {
  return <div className="c13-jp-envs">
    <p className="c13-jp-env-count">직무 봉투 <b>{beat === 0 ? '?' : beat === 1 ? '32개' : '25개'}</b>{beat === 2 && <small>150명 미만 7개 제외</small>}</p>
    <ul className="c13-jp-env-list" data-on={beat >= 1 || undefined}>
      {allJobs.map(({ name, count }, i) => <li key={name} data-small={beat >= 2 && count < 150 || undefined} data-ai={name === AI || undefined} style={{ transitionDelay: `${i * 0.02}s` }}>
        <em className="c13-jp-env-top"><JobIcon job={name} size={17} /><b>{beat >= 1 ? fmt(count) : '?'}</b></em><span>{jobKo[name] ?? name}</span>
        {count < 150 && <i className="c13-jp-env-stamp" data-on={beat >= 2 || undefined}>150명 미만</i>}
      </li>)}
    </ul>
  </div>
}

const groupSteps = ['groupby("직무")', '150명 이상만'] as const
const groupCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'job = clean.groupby("직무")["월급"].agg(["mean", "count"])', 'job = job[job["count"] >= 150].sort_values("mean", ascending=False)']
const groupNotes = ['13-5에서 나라로 묶었던 방법 그대로, 이번에는 직무로 묶어 평균과 인원을 냅니다.',
  '직무 봉투 32개가 생겼습니다. 풀스택 7,236명부터 UX·UI 디자인 41명까지 인원 차이가 큽니다.',
  '150명이 안 되는 7개 직무를 빼고 25개 직무만 비교합니다. 150은 몇 사람의 값에 평균이 흔들리지 않도록 정한 기준입니다.'] as const

function JobGroups() {
  const { beat, controls } = useExampleSteps(groupSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <JobEnvelopes beat={beat} />
    <CodeLine code={groupCode[beat]} />
    <Note tone="info">{groupNotes[beat]}</Note>
  </div>
}

/* ---------- 2. bars from zero ---------- */

const byMean = [...jobPay].reverse()
const aiRank = byMean.findIndex(([name]) => name === AI)

function JobBars() {
  const [from, setFrom] = useState(0)
  const rows = byMean.map(([name, value], i) => ({ label: <><b className="c13-jp-rank">{i + 1}</b><JobIcon job={name} size={14} />{jobKo[name] ?? name}</>, value }))
  return <div className="flow-stack c13-scene">
    <Choice label="가로축 시작" value={from} onChange={setFrom} center options={[{ value: 0, label: '0부터' }, { value: 800, label: '800만부터' }]} />
    <div className="c13-jp-bars">
      <HBars small unit="만" max={1989} min={from} mark={[aiRank]} rows={rows.slice(0, 13)} />
      <HBars small unit="만" max={1989} min={from} rows={rows.slice(13)} />
    </div>
    <CodeLine code={'plt.barh(bars.index, bars["mean"] / 10000, color=colors)'} />
    <Note tone={from ? 'warn' : 'info'}>{from
      ? '800만부터 그리면 학생 막대는 사라지고, 임원 막대가 프론트엔드의 8배가 넘어 보입니다. 실제로는 약 2.1배입니다.'
      : `AI/ML 엔지니어 1,399만 원은 25개 중 ${aiRank + 1}위입니다. 1위는 임원 1,989만 원, 가장 낮은 학생은 283만 원입니다.`}</Note>
  </div>
}

/* ---------- 3. country and job together ---------- */

const three = [['United States of America', '미국'], ['Germany', '독일'], ['India', '인도']] as const
/** pandas sorts the labels: jobs in alphabetical order. */
const five = [[AI, 'AI/ML'], ['Cloud infrastructure engineer', '클라우드'], ['Developer, back-end', '백엔드'], ['Developer, front-end', '프론트엔드'], ['Developer, full-stack', '풀스택']] as const
/** [mean 만 원, people] by country and job (same order as `five`). */
const grid: Readonly<Record<string, readonly (readonly [number, number])[]>> = {
  'Germany': [[1388, 16], [1181, 21], [1049, 294], [985, 91], [955, 651]],
  'India': [[278, 23], [384, 11], [410, 204], [256, 74], [305, 337]],
  'United States of America': [[2470, 80], [2779, 77], [2482, 681], [1865, 198], [1806, 1649]],
}
const gridOrder = ['Germany', 'India', 'United States of America'] as const
const ko = (en: string) => three.find(([name]) => name === en)?.[1] ?? en

/** Concept: the AI/ML envelope splits by country; the labels become (country, job). */
function SplitEnvelope({ beat }: { beat: number }) {
  const parts = [['미국', 80, 2470, 'a'], ['독일', 16, 1388, 'c'], ['인도', 23, 278, 'b']] as const
  return <div className="c13-jp-split">
    <div className="c13-jp-split-one" data-gone={beat >= 1 || undefined}>
      <span className="c13-jp-tag"><b><JobIcon job={AI} size={14} />AI/ML</b></span>
      <span>335명 · 평균 <b>1,399만</b></span>
    </div>
    <div className="c13-jp-split-many">
      {parts.map(([name, count, mean, c], i) => <div key={name} className="c13-jp-split-box" data-c={c} data-on={beat >= 1 || undefined} style={{ transitionDelay: `${i * 0.15}s` }}>
        <span className="c13-jp-tag"><i>{name}</i><b><JobIcon job={AI} size={14} />AI/ML</b></span>
        <span>{count}명 · <b>{fmt(mean)}만</b></span>
        <span className="c13-jp-split-bar" data-on={beat >= 2 || undefined}><i style={{ width: `${mean / 2470 * 100}%` }} /></span>
      </div>)}
      <p className="c13-jp-split-rest" data-on={beat >= 1 || undefined}>그 밖의 나라 216명</p>
      <p className="c13-jp-split-x" data-on={beat >= 2 || undefined}>미국 2,470만 ÷ 인도 278만 ≈ <b>9배</b></p>
    </div>
  </div>
}

/** The chosen rows: three countries and five jobs light up, the rest stay dim. */
function PickChips({ on }: { on: boolean }) {
  return <div className="c13-jp-pick">
    <div><span className="c13-tag">거주국</span>{three.map(([en, name]) => <i key={en} data-on={on || undefined}>{name}</i>)}<i data-rest>그 밖 156개국</i></div>
    <div><span className="c13-tag">직무</span>{five.map(([en, name]) => <i key={en} data-on={on || undefined}><JobIcon job={en} size={15} />{name}</i>)}<i data-rest>그 밖 27개</i></div>
    <Stat label="part" value={on ? '4,407행' : '?'} tone={on ? 'info' : undefined} />
  </div>
}

/** The grouped Series as pandas prints it: two levels of labels, values in 만 원. */
function TwoLevel({ hot }: { hot: boolean }) {
  return <table className="out-table c13-table c13-jp-two">
    <thead><tr><th>거주국</th><th>직무</th><th>월급(만 원)</th></tr></thead>
    <tbody>{gridOrder.map(country => five.map(([job, name], j) => {
      const mark = hot && ((country !== 'Germany' && job === AI) || (country === 'United States of America' && job === 'Developer, back-end'))
      return <tr key={country + job} data-first={j === 0 || undefined}>
        {j === 0 && <th rowSpan={5}>{country === 'United States of America' ? 'United States…' : country}<small>{ko(country)}</small></th>}
        <th><JobIcon job={job} size={14} />{job}<small>{name}</small></th>
        <td data-mark={mark || undefined}>{fmt(grid[country][j][0])}</td>
      </tr>
    }))}</tbody>
  </table>
}

const twoSteps = ['세 나라·다섯 직무', '두 열로 묶기', '미국과 인도 비교'] as const
const twoCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'part = clean[clean["거주국"].isin(three) & clean["직무"].isin(five)]',
  'two = part.groupby(["거주국", "직무"])["월급"].mean()', 'two.loc[("India", "AI/ML engineer")]']
const twoNotes = ['같은 직무를 나라별로 나눠 보려고 합니다. 먼저 isin으로 세 나라와 다섯 직무만 고릅니다.',
  '세 나라 · 다섯 직무에 해당하는 4,407행이 남았습니다.',
  '열 두 개로 묶으면 이름표가 (거주국, 직무) 두 겹인 결과가 나옵니다. 나라 이름표 안에 직무 이름표가 들어 있습니다.',
  '같은 AI/ML 엔지니어도 미국 2,470만 원, 인도 278만 원으로 약 9배 차이 납니다. 미국 안에서는 백엔드 2,482만 원이 AI/ML보다 조금 높습니다.'] as const

function TwoKeys() {
  const { beat, controls } = useExampleSteps(twoSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat >= 2 ? 1 : 0}>
      {[<PickChips key="0" on={beat >= 1} />, <TwoLevel key="1" hot={beat >= 3} />]}
    </Swap>
    <CodeLine code={twoCode[beat]} />
    <Note tone="info">{twoNotes[beat]}</Note>
  </div>
}

/* ---------- 4. pivot_table ---------- */

/** Concept: six values in a long list fly into a 3 × 2 grid (country rows, job columns). */
const unfold = [['미국', '백엔드', 2482], ['미국', 'AI/ML', 2470], ['독일', '백엔드', 1049], ['독일', 'AI/ML', 1388], ['인도', '백엔드', 410], ['인도', 'AI/ML', 278]] as const

function Unfold({ beat }: { beat: number }) {
  const spread = beat >= 1
  return <div className="c13-jp-unfold" data-spread={spread || undefined} data-read={beat >= 2 || undefined}>
    {unfold.map(([country, job], i) => <span key={i} className="c13-jp-unfold-label" style={{ top: i * 30 }}>{country} | {job}</span>)}
    {['백엔드', 'AI/ML'].map((job, c) => <span key={job} className="c13-jp-unfold-col" style={{ left: 150 + c * 96 }}>{job}</span>)}
    {['미국', '독일', '인도'].map((country, r) => <span key={country} className="c13-jp-unfold-row" style={{ top: 30 + r * 40 }}>{country}</span>)}
    {unfold.map(([, , value], i) => {
      const row = Math.floor(i / 2), col = i % 2
      return <b key={i} className="c13-jp-unfold-cell" style={{ left: spread ? 150 + col * 96 : 150, top: spread ? 30 + row * 40 : i * 30, transitionDelay: `${i * 0.08}s` }}>{fmt(value)}</b>
    })}
  </div>
}

const pivotSteps = ['펼치기', '행마다 1위', '인원으로 바꾸기'] as const
const pivotCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'pt = part.pivot_table(index="거주국", columns="직무", values="월급", aggfunc="mean")',
  'pt.idxmax(axis=1)', 'part.pivot_table(index="거주국", columns="직무", values="월급", aggfunc="count")']
const pivotNotes = ['세로로 긴 결과를 나라는 행, 직무는 열로 펼칩니다.',
  '칸마다 나라·직무별 평균 월급(만 원)이 들어갑니다. 위아래로 보면 나라 차이, 좌우로 보면 직무 차이입니다.',
  'idxmax(axis=1)은 행마다 가장 큰 값의 열 이름을 돌려줍니다. 독일은 AI/ML, 인도는 백엔드, 미국은 클라우드로 나라마다 1위가 다릅니다.',
  '인원으로 펼치면 독일 AI/ML은 16명, 인도 클라우드는 11명입니다. 독일 1위인 AI/ML은 16명의 평균이라 조심해서 읽습니다.'] as const

function PivotGrid() {
  const { beat, controls } = useExampleSteps(pivotSteps)
  const counts = beat >= 3
  return <div className="flow-stack c13-scene">
    {controls}
    <table className="out-table c13-table c13-jp-grid" data-counts={counts || undefined}>
      <thead><tr><th>{counts ? 'count' : 'mean(만 원)'}</th>{five.map(([job, name]) => <th key={job}><JobIcon job={job} size={16} />{name}</th>)}</tr></thead>
      <tbody>{gridOrder.map(country => {
        const row = grid[country], top = Math.max(...row.map(([mean]) => mean))
        return <tr key={country}>
          <th>{ko(country)}<small>{country === 'United States of America' ? 'United States…' : country}</small></th>
          {row.map(([mean, count], j) => <td key={j} data-top={beat === 2 && mean === top || undefined} data-few={counts && count < 30 || undefined}>
            {beat === 0 ? '?' : counts ? fmt(count) : fmt(mean)}{beat === 2 && mean === top && <i className="c13-jp-crown">1위</i>}
          </td>)}
        </tr>
      })}</tbody>
    </table>
    <CodeLine code={pivotCode[beat]} />
    <Note tone={counts ? 'warn' : 'info'}>{pivotNotes[beat]}</Note>
  </div>
}

/* ---------- 5. Korea and the verdict ---------- */

/** The 38 people in Korea by job: five jobs with 2+ people, then 11 jobs with one person each. */
const koreaJobs = [['풀스택', 12, 'Developer, full-stack'], ['백엔드', 8, 'Developer, back-end'], ['프론트엔드', 3, 'Developer, front-end'], ['연구자', 2, 'Academic researcher'], ['클라우드', 2, 'Cloud infrastructure engineer'], ['1명씩 11개 직무', 11, '']] as const

function KoreaDots({ grouped }: { grouped: boolean }) {
  return <div className="c13-jp-korea" data-grouped={grouped || undefined}>
    <div className="c13-jp-korea-cols">
      {koreaJobs.map(([name, n, en], c) => <div key={name} className="c13-jp-korea-col" data-row={c === 5 || undefined}>
        <span className="c13-jp-korea-dots">{Array.from({ length: n }, (_, i) => <i key={i} style={{ transitionDelay: `${(c * 3 + i) * 0.02}s` }} />)}</span>
        <small><JobIcon job={en} size={18} />{name}<b>{grouped ? n + '명' : ''}</b></small>
      </div>)}
    </div>
    <p className="c13-jp-korea-line" data-on={grouped || undefined}>직무별 비교 기준 150명 — 한 직무도 넘지 못합니다</p>
  </div>
}

const pieces = [
  { text: '직무에 따라 월급이 다르다', answer: 0, why: '프론트엔드 935만 ~ 임원 1,989만, 2배 넘게 차이' },
  { text: 'AI/ML 엔지니어가 가장 많이 받는다', answer: 1, why: 'AI/ML은 25개 중 8위(1,399만)' },
] as const
const verdicts = ['지지', '반대', '보류'] as const

/** The hypothesis cut into two pieces; each piece gets its own verdict, then the whole one is stamped. */
function Judge() {
  const [picks, setPicks] = useState<(number | null)[]>([null, null])
  const done = picks.every(pick => pick !== null)
  return <div className="c13-jp-judge">
    <p className="c13-jp-judge-h"><span className="c13-tag">가설 1</span>직무에 따라 월급이 다르고, AI/ML 엔지니어가 가장 많이 받을 것이다.</p>
    {pieces.map((piece, i) => {
      const pick = picks[i]
      return <div key={i} className="c13-jp-piece" data-shown={pick !== null || undefined}>
        <span className="c13-jp-piece-no">{i === 0 ? '①' : '②'}</span>
        <span className="c13-jp-piece-text">{piece.text}</span>
        <span className="c13-jp-piece-btns" role="group" aria-label={`${i + 1}번 조각 판단`}>
          {verdicts.map((label, v) => <button type="button" key={label} className="quiet" aria-pressed={pick === v}
            data-right={pick !== null && v === piece.answer || undefined} onClick={() => setPicks(current => current.map((old, k) => k === i ? v : old))}>{label}</button>)}
        </span>
        <span className="c13-jp-piece-why" data-tone={piece.answer === 0 ? 'good' : 'bad'}>{piece.answer === 0 ? '✓ 지지' : '✗ 반대'} — {piece.why}</span>
      </div>
    })}
    <div className="c13-jp-verdict" data-on={done || undefined}>
      <b className="c13-jp-verdict-stamp">일부 지지</b>
      <ul>
        <li><b>근거</b> 직무별 월급 차이는 크지만 AI/ML은 1위가 아닙니다.</li>
        <li><b>한계</b> 같은 직무도 나라에 따라 약 9배 차이 납니다. 직무보다 나라가 더 큰 요인입니다.</li>
        <li><b>한국</b> 38명뿐이라 직무별 판단은 보류합니다.</li>
      </ul>
    </div>
  </div>
}

const koreaSteps = ['한국 직무별 인원', '가설 판단하기'] as const
const koreaCount = 'clean.loc[clean["거주국"] == "South Korea", "직무"].value_counts()'
const koreaCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', koreaCount, koreaCount]
const koreaNotes = ['한국에 사는 사람만 골라 직무별로 셉니다.',
  '한국 38명이 16개 직무에 흩어져 있습니다. 가장 많은 풀스택도 12명이라 직무별 평균을 비교할 수 없습니다.',
  '가설에는 주장이 두 개 들어 있습니다. 조각마다 지지 · 반대 · 보류 중 하나를 고르면 근거가 나오고, 둘 다 고르면 가설 전체의 판단이 나옵니다.'] as const

function KoreaVerdict() {
  const { beat, controls } = useExampleSteps(koreaSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat >= 2 ? 1 : 0}>
      {[<KoreaDots key="0" grouped={beat >= 1} />, <Judge key="1" />]}
    </Swap>
    <CodeLine code={koreaCode[beat]} />
    <Note tone={beat === 1 ? 'warn' : 'info'}>{koreaNotes[beat]}</Note>
  </div>
}

/* ---------- 6. (optional) Simpson's paradox ---------- */

/** [country, daily mean, never mean, daily share] for the six countries with the most people. */
const six = [['미국', 2111, 1834, 41], ['영국', 1361, 1125, 38], ['캐나다', 1310, 1102, 42], ['독일', 1118, 964, 42], ['프랑스', 977, 826, 37], ['인도', 390, 309, 62]] as const

/** Concept: the two overall bars, then the six country pairs, then each country's daily share. */
function SimpsonPic({ beat }: { beat: number }) {
  return <div className="c13-jp-simpson">
    <Swap show={beat}>
      {[
        <div key="0" className="c13-jp-pair c13-jp-pair-big">
          <span className="c13-jp-pair-name">전체</span>
          <span className="c13-jp-pair-bars">
            <i data-k="d" style={{ height: `${1119 / 1191 * 100}%` }}><b>1,119</b></i>
            <i data-k="n" style={{ height: '100%' }}><b>1,191</b></i>
          </span>
          <small>매일 &lt; 안 씀</small>
        </div>,
        <div key="1" className="c13-jp-pairs">{six.map(([name, d, n]) => <div key={name} className="c13-jp-pair">
          <span className="c13-jp-pair-name">{name}</span>
          <span className="c13-jp-pair-bars">
            <i data-k="d" style={{ height: `${d / 2111 * 100}%` }}><b>{fmt(d)}</b></i>
            <i data-k="n" style={{ height: `${n / 2111 * 100}%` }}><b>{fmt(n)}</b></i>
          </span>
          <small>매일 &gt; 안 씀 ✓</small>
        </div>)}</div>,
        <div key="2" className="c13-jp-share">
          <HBars small unit="%" max={70} mark={[5]} rows={six.map(([name, , , share]) => ({ label: name, value: share }))} />
          <p>월급이 가장 낮은 인도에 AI를 매일 쓰는 사람이 몰려, 전체 '매일' 평균이 내려갑니다.</p>
        </div>,
      ]}
    </Swap>
    <p className="c13-jp-key" data-hide={beat >= 2 || undefined}><i data-k="d" /> 매일 사용 <i data-k="n" /> 안 씀(계획 없음) · 월급 만 원</p>
  </div>
}

/** AI use answers in the order pandas sorts them, with the analysis-table mean and head count. */
const aiAll = [['안 씀 · 계획 없음', 1191, 3324], ['안 씀 · 곧 쓸 계획', 1148, 1056], ['매일 사용', 1119, 11028], ['한 달에 몇 번 이하', 1176, 2997], ['일주일에 몇 번', 1159, 4114], ['무응답', 1075, 658]] as const

const aiSteps = ['전체로 비교', '나라별 pivot_table', '매일 사용 비율'] as const
const aiCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'clean.groupby("AI사용")["월급"].mean()',
  'six.pivot_table(index="거주국", columns="AI사용", values="월급", aggfunc="mean")', '(six["AI사용"] == daily).groupby(six["거주국"]).mean()']
const aiNotes = ['AI를 매일 쓰는 사람이 더 많이 받을까요? AI사용 답마다 평균 월급을 냅니다.',
  '전체로 보면 매일 쓰는 사람 1,119만 원이 안 쓰는 사람 1,191만 원보다 적습니다.',
  '인원이 많은 여섯 나라 안에서 비교하면 모두 매일 쓰는 사람이 더 받습니다. 미국은 2,111만 원 대 1,834만 원입니다.',
  '월급이 가장 낮은 인도는 62%가 AI를 매일 씁니다. 인도 사람이 매일 쪽에 많이 섞여 전체 평균이 뒤집혔습니다. 이것이 심슨의 역설입니다.'] as const

function AiDaily() {
  const { beat, controls } = useExampleSteps(aiSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={Math.max(0, beat - 1)}>
      {[
        <HBars key="0" small unit="만" max={1300} blank={beat === 0} mark={beat >= 1 ? [0, 2] : []} dim={beat >= 1 ? [1, 3, 4, 5] : []}
          rows={aiAll.map(([label, value, count]) => ({ label, value: beat >= 1 ? value : 0, sub: fmt(count) + '명' }))} />,
        <table key="1" className="out-table c13-table c13-jp-ai">
          <thead><tr><th>거주국</th><th>매일 사용</th><th>안 씀</th><th /></tr></thead>
          <tbody>{six.map(([name, d, n]) => <tr key={name}><th>{name}</th><td data-mark>{fmt(d)}</td><td>{fmt(n)}</td><td className="c13-jp-ok">매일 &gt; 안 씀</td></tr>)}</tbody>
        </table>,
        <HBars key="2" small unit="%" max={70} mark={[5]} rows={six.map(([name, , , share]) => ({ label: name, value: share }))} />,
      ]}
    </Swap>
    <CodeLine code={aiCode[beat]} />
    <Note tone={beat === 3 ? 'warn' : 'info'}>{aiNotes[beat]}</Note>
  </div>
}

/* ---------- 7. (optional) crosstab ---------- */

/** Concept: a count pivot_table and a crosstab of the same columns are the same table. */
const toyCount = [['1년', 777, 936], ['2-4년', 2562, 2378], ['5-9년', 3306, 2770]] as const

function CountTable({ title }: { title: string }) {
  return <div className="c13-jp-ct-box">
    <code>{title}</code>
    <table className="out-table c13-table">
      <thead><tr><th>연차</th><th>매일</th><th>무응답</th></tr></thead>
      <tbody>{toyCount.map(([band, d, n]) => <tr key={band}><th>{band}</th><td>{fmt(d)}</td><td>{fmt(n)}</td></tr>)}</tbody>
    </table>
  </div>
}

function SameTable({ beat }: { beat: number }) {
  return <div className="c13-jp-same" data-beat={beat}>
    <div className="c13-jp-same-a"><CountTable title='pivot_table(aggfunc="count")' /></div>
    <div className="c13-jp-same-b"><CountTable title="pd.crosstab(band, 답)" /></div>
    <b className="c13-jp-same-eq">같은 표</b>
  </div>
}

/** [band, daily, the four other answers, no answer]: crosstab(band, data["AI사용"]) folded into three columns. */
const bands = [['1년', 777, 740, 936], ['2-4년', 2562, 2247, 2378], ['5-9년', 3306, 3256, 2770], ['10-19년', 4707, 4806, 3304], ['20년 이상', 3517, 5180, 2349]] as const
const pct = (part: number, whole: number) => Math.round(part / whole * 100)

function ShareBars({ drop }: { drop: boolean }) {
  return <div className="c13-jp-share100">
    {bands.map(([band, d, o, n]) => {
      const total = d + o + (drop ? 0 : n)
      return <div key={band} className="c13-jp-share100-row">
        <span>{band}</span>
        <span className="c13-jp-share100-bar">
          <i data-k="d" style={{ width: `${d / total * 100}%` }}><b>{pct(d, total)}%</b></i>
          <i data-k="o" style={{ width: `${o / total * 100}%` }} />
          <i data-k="x" style={{ width: drop ? '0%' : `${n / total * 100}%` }} />
        </span>
      </div>
    })}
    <p className="c13-jp-key"><i data-k="d" /> 매일 <i data-k="o" /> 그 밖 4종 <i data-k="x" /> 무응답</p>
  </div>
}

const ctSteps = ['crosstab', 'normalize="index"', '무응답 빼고 다시'] as const
const ctCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'pd.crosstab(band, data["AI사용"])', 'pd.crosstab(band, data["AI사용"], normalize="index")', 'pd.crosstab(band[m], data.loc[m, "AI사용"], normalize="index")']
const ctNotes = ['연차를 다섯 구간(band)으로 나누고 구간마다 AI 사용 답을 셉니다. 연봉이 없는 사람도 답은 했으므로 clean이 아니라 data로 셉니다.',
  '구간과 답의 조합마다 사람 수가 들어갑니다. 답 6종 중 매일과 무응답만 따로 두고 나머지 4종은 합쳐 보여 줍니다. 1년 차는 무응답(936명)이 매일(777명)보다 많습니다.',
  'normalize="index"는 행마다 합이 1이 되게 비율로 바꿉니다. 1년 차의 매일 비율은 32%입니다.',
  '무응답을 빼고 다시 구하면 1년 차 매일 비율이 51%로 올라갑니다. 비율을 읽을 때는 분모에 누가 들어갔는지 먼저 확인합니다.'] as const

function CrossTab() {
  const { beat, controls } = useExampleSteps(ctSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat >= 2 ? 1 : 0}>
      {[
        <table key="0" className="out-table c13-table c13-jp-ct">
          <thead><tr><th>연차</th><th>매일</th><th>그 밖 4종</th><th>무응답</th></tr></thead>
          <tbody>{bands.map(([band, d, o, n]) => <tr key={band}><th>{band}</th>
            <td>{beat >= 1 ? fmt(d) : '?'}</td><td>{beat >= 1 ? fmt(o) : '?'}</td><td data-mark={beat >= 1 && band === '1년' || undefined}>{beat >= 1 ? fmt(n) : '?'}</td></tr>)}</tbody>
        </table>,
        <ShareBars key="1" drop={beat >= 3} />,
      ]}
    </Swap>
    <CodeLine code={ctCode[beat]} />
    <Note tone={beat === 3 ? 'warn' : 'info'}>{ctNotes[beat]}</Note>
  </div>
}

/* ---------- intros ---------- */

/* Judging a hypothesis: split it into checkable pieces, stamp each with 지지 · 반대 · 보류,
   combine, and write the verdict with its evidence and its limits. */
const judgeRules = [['지지', '숫자가 주장과 같은 방향'], ['반대', '숫자가 반대 방향이거나 차이가 없음'], ['보류', '판단할 숫자가 부족함 (인원이 적음 등)']] as const
const judgePieces = [['① 직무에 따라 월급이 다르다', '지지', '프론트엔드 935만 ~ 임원 1,989만 · 2배 넘게 차이'], ['② AI/ML 엔지니어가 가장 많이 받는다', '반대', 'AI/ML은 25개 중 8위 (1,399만)']] as const

function JudgeSteps({ beat }: { beat: number }) {
  return <div className="c13-judge" data-beat={beat}>
    <p className="c13-judge-h"><span className="c13-tag">가설 1</span>직무에 따라 월급이 다르고, AI/ML 엔지니어가 가장 많이 받을 것이다.</p>
    {beat === 1 && <ul className="c13-judge-rules">{judgeRules.map(([name, rule]) => <li key={name} data-kind={name}><b>{name}</b><span>{rule}</span></li>)}</ul>}
    {beat !== 1 && beat < 4 && <ul className="c13-judge-pieces">{judgePieces.map(([text, verdict, why]) => <li key={text}>
      <span>{text}</span>{beat >= 2 && <><b className="c13-judge-stamp" data-kind={verdict}>{verdict}</b><small>{why}</small></>}</li>)}</ul>}
    {beat === 3 && <p className="c13-judge-sum">지지 + 반대 → <b className="c13-judge-stamp" data-kind="일부 지지">일부 지지</b></p>}
    {beat >= 4 && <dl className="c13-judge-card">
      <dt>판단</dt><dd><b className="c13-judge-stamp" data-kind="일부 지지">일부 지지</b></dd>
      <dt>근거</dt><dd>25개 직무(150명 이상) 평균 · 프론트엔드 935만 ~ 임원 1,989만 · AI/ML 8위 1,399만</dd>
      <dt>한계</dt><dd>나라를 섞은 평균 · 설문 응답자만 · 한국은 38명이라 직무별 보류</dd>
    </dl>}
  </div>
}

const concepts: readonly (Concept | undefined)[] = [
  undefined,
  undefined,
  { title: '열 두 개로 묶기', definition: '`groupby(["거주국", "직무"])`처럼 묶는 기준을 두 개 주면, 결과의 이름표가 (나라, 직무) 두 겹이 됩니다. 이렇게 겹친 이름표를 **멀티 인덱스**라고 합니다.',
    guide: '주소를 "시 → 구" 두 단계로 적는 것과 같습니다. 직무 봉투 안을 나라별로 한 번 더 나눕니다.',
    takeaway: '같은 직무라도 **나라가 다르면** 월급이 크게 다릅니다.',
    captions: ['직무 하나로 묶은 AI/ML 봉투', '나라까지 묶으면 이름표가 두 겹', '같은 직무, 나라마다 약 9배 차이'], picture: beat => <SplitEnvelope beat={beat} /> },
  { title: 'pivot_table', definition: '**pivot_table**은 세로로 긴 묶음 결과를 행과 열이 있는 표로 펼칩니다. `index`는 행, `columns`는 열, `values`는 칸에 넣을 값, `aggfunc`는 계산 방법입니다.',
    guide: '엑셀의 피벗 테이블과 같습니다. 줄줄이 적힌 목록을 가로세로 표로 바꿔 한눈에 비교합니다.',
    takeaway: '나라는 **행**, 직무는 **열**로 펼치면 두 기준의 차이가 한 표에 보입니다.',
    captions: ['세로로 긴 결과: 이름표 (나라 | 직무)', 'columns="직무" → 직무가 가로로 펼쳐짐', '행은 나라, 열은 직무인 표'], picture: beat => <Unfold beat={beat} /> },
  { title: '가설 판단 방법', definition: '가설은 **확인할 수 있는 조각**으로 나눠, 조각마다 숫자로 **지지 · 반대 · 보류**를 정합니다. 판단 옆에는 **근거와 한계**를 함께 적습니다.',
    guide: '재판에서 혐의가 여러 개면 혐의마다 따로 판결하고, 판결문에는 증거와 함께 판단하지 못한 부분도 적습니다. 가설도 조각마다 따로 판단합니다.',
    takeaway: '판단은 **판단 · 근거 · 한계** 세 줄로 적습니다. 숫자가 부족하면 억지로 정하지 않고 보류합니다.',
    captions: ['가설에 들어 있는 주장을 조각으로 나눔', '판단 기준: 지지 · 반대 · 보류', '조각마다 숫자로 판단', '조각을 합치면 일부 지지', '판단 · 근거 · 한계를 함께 적음'],
    picture: beat => <JudgeSteps beat={beat} /> },
  { title: '심슨의 역설', definition: '**심슨의 역설**은 전체로 합쳐 볼 때와 묶음별로 나눠 볼 때 결론이 뒤집히는 현상입니다. 묶음마다 사람이 섞인 비율이 다를 때 생깁니다.',
    guide: '두 반의 평균 점수를 비교할 때, 한 반에만 어려운 시험을 본 학생이 몰려 있으면 그 반 평균이 낮게 나옵니다. 시험별로 나눠 보면 그 반이 더 잘했을 수도 있습니다.',
    takeaway: '전체 평균을 비교하기 전에 **섞여 있는 묶음**(나라)을 나눠 봅니다.',
    captions: ['전체로 보면 매일 쓰는 사람이 덜 받음', '나라 안에서 보면 여섯 나라 모두 반대', '월급이 낮은 인도에 매일 쓰는 사람이 몰림'], picture: beat => <SimpsonPic beat={beat} /> },
  { title: 'crosstab', definition: '**crosstab**은 두 열의 값 조합마다 **개수만** 세는 표입니다. `pd.crosstab(행, 열)`은 `pivot_table(aggfunc="count")`와 같은 표를 짧게 만듭니다.',
    guide: '학생 명단을 보며 "학년 × 동아리" 표에 바를 정(正) 자로 세어 적는 것과 같습니다.',
    takeaway: '개수만 셀 때는 `crosstab`, 평균처럼 다른 계산은 `pivot_table`을 씁니다.',
    captions: ['pivot_table로 개수 세기', 'crosstab으로 개수 세기', '두 표는 같습니다'], picture: beat => <SameTable beat={beat} /> },
]

export function jobIntros(scenes: readonly ChapterScene[]) {
  return concepts.map((concept, index) => concept && {
    content: <FitScene key={index} min={0.7} probe><ConceptDemo concept={concept} /></FitScene>,
    guide: { title: scenes[index].title, paragraphs: [concept.guide], takeaway: concept.takeaway },
  })
}

export function JobScene({ step }: { step: number }) {
  return [<JobGroups />, <JobBars />, <TwoKeys />, <PivotGrid />, <KoreaVerdict />, <AiDaily />, <CrossTab />][step]
}
