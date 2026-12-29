import { useState } from 'react'
import type { ChapterScene } from './IntroLesson'
import { FitScene, Note } from './flow'
import { Choice, useExampleSteps } from './parts'
import { ConceptDemo, type Concept } from './matplotlib12'
import { CodeLine, CodeSteps, Stat, Swap, fmt, jobKo, jobPay } from './data13'
import { HBars } from './start13'
import { JobIcon } from './jobIcons13'

/* Lecture 13 · chapter 13-6: hypothesis 1 — does monthly pay depend on the job? Group by job (keep
   jobs with 150+ people), bars from zero, group by country and job (two-level labels), spread with
   pivot_table, Korea is too small, judge the two halves of the hypothesis and answer 지우. Values: pandas 2.2.3 on SO2025_Salary.csv
   (notebooks-src/lecture13/values.py). Pay is monthly pay in 만 원. */

const AI = 'AI/ML engineer'

/* ---------- 1. mean pay by job ---------- */

/** The 16 jobs under 150 people, [name, mean 만 원, people]. */
const smallJobs = [['Academic researcher', 690, 140], ['Founder, technology or otherwise', 1473, 126], ['Developer, QA or test', 977, 111], ['Developer, AI apps or physical AI', 1183, 91],
  ['Applied scientist', 1479, 74], ['Cybersecurity or InfoSec professional', 1539, 72], ['Database administrator or engineer', 1326, 58], ['Data or business analyst', 762, 50],
  ['Project manager', 904, 49], ['Product manager', 1764, 30], ['Support engineer or analyst', 963, 28], ['Student', 461, 27], ['System administrator', 1008, 26],
  ['Financial analyst or engineer', 1879, 15], ['UX, Research Ops or UI design professional', 1117, 13], ['Retired', 2947, 2]] as const
const allJobs = [...jobPay, ...smallJobs].map(([name, , count]) => ({ name, count })).sort((a, b) => b.count - a.count)

/** One envelope per job, biggest first; jobs under 150 people get stamped and fade. */
function JobEnvelopes({ beat }: { beat: number }) {
  return <div className="c13-jp-envs">
    <p className="c13-jp-env-count">직무 그룹 <b>{beat === 0 ? '?' : beat === 1 ? '32개' : '16개'}</b>{beat === 2 && <small>150명 미만 16개 제외</small>}</p>
    <ul className="c13-jp-env-list" data-on={beat >= 1 || undefined}>
      {allJobs.map(({ name, count }, i) => <li key={name} data-small={beat >= 2 && count < 150 || undefined} data-ai={name === AI || undefined} style={{ transitionDelay: `${i * 0.02}s` }}>
        <em className="c13-jp-env-top"><JobIcon job={name} size={17} /><b>{beat >= 1 ? fmt(count) : '?'}</b></em><span>{jobKo[name] ?? name}</span>
        {count < 150 && <i className="c13-jp-env-stamp" data-on={beat >= 2 || undefined}>150명 미만</i>}
      </li>)}
    </ul>
  </div>
}

const groupSteps = ['직무별 평균과 인원', '150명 이상만 정렬'] as const
const groupCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'job = clean.groupby("직무")["월급"].agg(["mean", "count"])', 'job = job[job["count"] >= 150]\njob = job.sort_values("mean", ascending=False)']
const groupNotes = ['13-5에서 나라로 묶었던 방법 그대로, 이번에는 직무로 묶어 평균과 인원을 냅니다.',
  '직무 그룹 32개가 생겼습니다. 풀스택 6,905명부터 은퇴 2명까지 인원 차이가 큽니다.',
  '16개를 빼고 16개를 남겨 평균이 높은 순으로 정렬했습니다. 1위는 어느 직무일까요?'] as const

function JobGroups() {
  const { beat, controls } = useExampleSteps(groupSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <JobEnvelopes beat={beat} />
    <CodeSteps codes={groupCode} beat={beat} />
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
      <HBars small unit="만" max={1917} min={from} mark={[aiRank]} rows={rows.slice(0, 8)} />
      <HBars small unit="만" max={1917} min={from} rows={rows.slice(8)} />
    </div>
    <CodeLine code={'job["순위"] = job["mean"].rank(ascending=False)  # 높은 값이 1위\nbars = job.sort_values("mean")    # 그래프용 순서\nplt.barh(bars.index, bars["mean"] / 10000)'} />
    <Note tone={from ? 'warn' : 'info'}>{from
      ? '800만부터 그리면 프론트엔드 막대가 아주 짧아져 임원 막대가 6배 넘어 보입니다. 실제로는 약 2배입니다.'
      : `강조한 막대가 AI/ML 엔지니어입니다. 1,430만 원으로 16개 중 ${aiRank + 1}위입니다. 1위는 임원 1,917만 원, 가장 낮은 프론트엔드는 971만 원입니다.`}</Note>
  </div>
}

/* ---------- 3. country and job together ---------- */

const three = [['United States of America', '미국'], ['Germany', '독일'], ['India', '인도']] as const
/** pandas sorts the labels: jobs in alphabetical order. */
const five = [[AI, 'AI/ML'], ['Cloud infrastructure engineer', '클라우드'], ['Developer, back-end', '백엔드'], ['Developer, front-end', '프론트엔드'], ['Developer, full-stack', '풀스택']] as const
/** [mean 만 원, people] by country and job (same order as `five`). */
const grid: Readonly<Record<string, readonly (readonly [number, number])[]>> = {
  'Germany': [[1402, 12], [1208, 18], [1074, 276], [1000, 86], [992, 605]],
  'India': [[286, 20], [418, 8], [422, 195], [272, 65], [320, 311]],
  'United States of America': [[2526, 73], [2833, 62], [2487, 653], [1935, 180], [1820, 1580]],
}
const gridOrder = ['Germany', 'India', 'United States of America'] as const
const ko = (en: string) => three.find(([name]) => name === en)?.[1] ?? en

/** Concept: the AI/ML envelope splits by country; the labels become (country, job). */
function SplitEnvelope({ beat }: { beat: number }) {
  const parts = [['미국', 73, 'a'], ['독일', 12, 'c'], ['인도', 20, 'b']] as const
  return <div className="c13-jp-split">
    <div className="c13-jp-split-one" data-gone={beat >= 1 || undefined}>
      <span className="c13-jp-tag"><b><JobIcon job={AI} size={14} />AI/ML</b></span>
      <span>294명 · 평균 <b>1,430만</b></span>
    </div>
    <div className="c13-jp-split-many">
      {parts.map(([name, count, c], i) => <div key={name} className="c13-jp-split-box" data-c={c} data-on={beat >= 1 || undefined} style={{ transitionDelay: `${i * 0.15}s` }}>
        <span className="c13-jp-tag"><i>{name}</i><b><JobIcon job={AI} size={14} />AI/ML</b></span>
        <span>{count}명 · 평균 <b>?</b></span>
      </div>)}
      <p className="c13-jp-split-rest" data-on={beat >= 1 || undefined}>그 밖의 나라 189명</p>
      <p className="c13-jp-split-x" data-on={beat >= 2 || undefined}>나라마다 평균을 <b>따로</b> 구합니다</p>
    </div>
  </div>
}

/** The chosen rows: three countries and five jobs light up, the rest stay dim. */
function PickChips({ on }: { on: boolean }) {
  return <div className="c13-jp-pick">
    <div><span className="c13-tag">거주국</span>{three.map(([en, name]) => <i key={en} data-on={on || undefined}>{name}</i>)}<i data-rest>그 밖 148개국</i></div>
    <div><span className="c13-tag">직무</span>{five.map(([en, name]) => <i key={en} data-on={on || undefined}><JobIcon job={en} size={15} />{name}</i>)}<i data-rest>그 밖 27개</i></div>
    <Stat label="part" value={on ? '4,144행' : '?'} tone={on ? 'info' : undefined} />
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
const twoCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'three = ["United States of America", "Germany", "India"]\npart = clean[clean["거주국"].isin(three) & clean["직무"].isin(five)]    # five: 직무 이름 다섯 개',
  'two = part.groupby(["거주국", "직무"])["월급"].mean()', 'two.loc[("India", "AI/ML engineer")]']
const twoNotes = ['같은 직무를 나라별로 나눠 보려고 합니다. 먼저 isin으로 세 나라와 다섯 직무만 고릅니다.',
  '세 나라 · 다섯 직무에 해당하는 4,144행이 남았습니다.',
  '열 두 개로 묶으면 인덱스가 (거주국, 직무) 두 겹이 됩니다. 이것을 멀티 인덱스라고 합니다.',
  'AI/ML 엔지니어의 평균은 미국 거주 73명 2,526만 원, 인도 거주 20명 286만 원으로 약 9배입니다. 물가나 세금은 반영하지 않은 환산 금액입니다.'] as const

function TwoKeys() {
  const { beat, controls } = useExampleSteps(twoSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat >= 2 ? 1 : 0}>
      {[<PickChips key="0" on={beat >= 1} />, <TwoLevel key="1" hot={beat >= 3} />]}
    </Swap>
    <CodeSteps codes={twoCode} beat={beat} />
    <Note tone="info">{twoNotes[beat]}</Note>
  </div>
}

/* ---------- 4. pivot_table ---------- */

/** Concept: six values in a long list fly into a 3 × 2 grid (country rows, job columns). */
const unfold = [['미국', '백엔드', 2487], ['미국', 'AI/ML', 2526], ['독일', '백엔드', 1074], ['독일', 'AI/ML', 1402], ['인도', '백엔드', 422], ['인도', 'AI/ML', 286]] as const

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
  '같은 자리에 인원을 놓았습니다. 독일에서 가장 높았던 AI/ML은 12명의 평균입니다. 조합에 사람이 없으면 NaN이며 평균 0원과 다릅니다. 이 표에는 빈 셀이 없습니다.'] as const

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
    <CodeSteps codes={pivotCode} beat={beat} />
    <Note tone={counts ? 'warn' : 'info'}>{pivotNotes[beat]}</Note>
  </div>
}

/* ---------- 5. Korea and the verdict ---------- */

/** The 38 people in Korea by job: five jobs with 2+ people, then 11 jobs with one person each. */
const koreaJobs = [['풀스택', 12, 'Developer, full-stack'], ['백엔드', 7, 'Developer, back-end'], ['프론트엔드', 3, 'Developer, front-end'], ['클라우드', 2, 'Cloud infrastructure engineer'], ['1명씩 4개 직무', 4, '']] as const

function KoreaDots({ grouped }: { grouped: boolean }) {
  return <div className="c13-jp-korea" data-grouped={grouped || undefined}>
    <div className="c13-jp-korea-cols">
      {koreaJobs.map(([name, n, en], c) => <div key={name} className="c13-jp-korea-col" data-row={c === 5 || undefined}>
        <span className="c13-jp-korea-dots">{Array.from({ length: n }, (_, i) => <i key={i} style={{ transitionDelay: `${(c * 3 + i) * 0.02}s` }} />)}</span>
        <small><JobIcon job={en} size={18} />{name}<b>{grouped ? n + '명' : ''}</b></small>
      </div>)}
    </div>
    <p className="c13-jp-korea-line" data-on={grouped || undefined}>직무별 비교 기준 150명 — 모든 직무가 기준보다 적습니다</p>
  </div>
}

const pieces = [
  { text: '직무에 따라 월급이 다르다', answer: 0, why: '프론트엔드 971만 ~ 임원 1,917만, 약 2배 차이' },
  { text: 'AI/ML 엔지니어가 가장 많이 받는다', answer: 1, why: 'AI/ML은 16개 중 5위(1,430만)' },
] as const
const verdicts = ['지지', '반대', '근거 부족', '보류'] as const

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
        <li><b>한계</b> 나라 · 연차를 섞은 평균입니다. AI/ML의 평균도 미국과 인도에서 약 9배 달랐습니다.</li>
        <li><b>한국</b> 28명뿐이라 직무별 판단은 보류합니다.</li>
        <li><b>지우에게</b> AI/ML(1,430만)의 평균은 백엔드(1,218만, 10위)보다 높지만 1위는 아닙니다. 직무를 바꾸면 월급이 오른다는 뜻은 아닙니다.</li>
      </ul>
    </div>
  </div>
}

const koreaSteps = ['한국 직무별 인원', '가설 판단하기'] as const
const koreaCount = 'clean.loc[clean["거주국"] == "South Korea", "직무"].value_counts()'
const koreaCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', koreaCount, koreaCount]
const koreaNotes = ['한국에 사는 사람만 골라 직무별로 셉니다.',
  '한국 28명이 8개 직무에 흩어져 있습니다. 가장 많은 풀스택도 12명이라 직무별 평균을 비교할 수 없습니다.',
  '가설에는 주장이 두 개 들어 있습니다. 조각마다 판단을 하나씩 고르면 근거가 나오고, 둘 다 고르면 가설 전체의 판단이 나옵니다.'] as const

function KoreaVerdict() {
  const { beat, controls } = useExampleSteps(koreaSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat >= 2 ? 1 : 0}>
      {[<KoreaDots key="0" grouped={beat >= 1} />, <Judge key="1" />]}
    </Swap>
    <CodeSteps codes={koreaCode} beat={beat} />
    <Note tone={beat === 1 ? 'warn' : 'info'}>{koreaNotes[beat]}</Note>
  </div>
}

/* ---------- intros ---------- */

/* Judging a hypothesis: split it into checkable pieces, stamp each with 지지 · 반대 · 보류,
   combine, and write the verdict with its evidence and its limits. */
const judgeRules = [['지지', '숫자가 주장과 같은 방향'], ['반대', '숫자가 주장과 맞지 않음'], ['근거 부족', '주장을 뒷받침할 뚜렷한 관계가 보이지 않음'], ['보류', '비교할 인원이 적거나 범위마다 방향이 다름']] as const
const judgePieces = ['① 직무에 따라 월급이 다르다', '② AI/ML 엔지니어가 가장 많이 받는다'] as const

/** Concept: split, then the four verdicts, then the empty card. The verdicts stay with the student. */
function JudgeSteps({ beat }: { beat: number }) {
  return <div className="c13-judge" data-beat={beat}>
    <p className="c13-judge-h"><span className="c13-tag">가설 1</span>직무에 따라 월급이 다르고, AI/ML 엔지니어가 가장 많이 받을 것이다.</p>
    {beat === 0 && <ul className="c13-judge-pieces">{judgePieces.map(text => <li key={text}><span>{text}</span></li>)}</ul>}
    {beat === 1 && <ul className="c13-judge-rules">{judgeRules.map(([name, rule]) => <li key={name} data-kind={name}><b>{name}</b><span>{rule}</span></li>)}</ul>}
    {beat >= 2 && <dl className="c13-judge-card">
      <dt>판단</dt><dd>네 가지 중 하나</dd>
      <dt>근거</dt><dd>어떤 숫자를 보고 판단했는지</dd>
      <dt>한계</dt><dd>누구의 자료이고, 무엇을 맞추지 않았는지</dd>
    </dl>}
  </div>
}

const concepts: readonly (Concept | undefined)[] = [
  undefined,
  undefined,
  { title: '열 두 개로 묶기', definition: '`groupby(["거주국", "직무"])`처럼 묶는 기준을 두 개 주면, 결과의 인덱스가 (나라, 직무) 두 겹이 됩니다. 이것을 **멀티 인덱스**라고 합니다.',
    guide: 'AI/ML 엔지니어 294명의 평균은 나라를 구분하지 않은 숫자입니다. 직무 그룹을 나라별로 한 번 더 나눕니다.',
    takeaway: '같은 직무라도 **나라가 다르면** 월급이 크게 다릅니다.',
    captions: ['직무 하나로 묶은 AI/ML 그룹', '나라까지 묶으면 인덱스가 두 겹', '나라마다 평균을 따로 구할 수 있음'], picture: beat => <SplitEnvelope beat={beat} /> },
  { title: 'pivot_table', definition: '**pivot_table**은 세로로 긴 그룹 결과를 행과 열이 있는 표로 펼칩니다. `index`는 행, `columns`는 열, `values`는 칸에 넣을 값, `aggfunc`는 계산 방법입니다.',
    guide: '나라와 직무가 세로로 길게 이어지면 비교하기 어렵습니다. 직무를 가로로 펼치면 한 나라의 직무 차이는 좌우로, 한 직무의 나라 차이는 위아래로 볼 수 있습니다.',
    takeaway: '나라는 **행**, 직무는 **열**로 펼치면 두 기준의 차이가 한 표에 보입니다.',
    captions: ['세로로 긴 결과: 인덱스 (나라 | 직무)', 'columns="직무" → 직무가 가로로 펼쳐짐', '행은 나라, 열은 직무인 표'], picture: beat => <Unfold beat={beat} /> },
  { title: '가설 판단 방법', definition: '가설은 **확인할 수 있는 조각**으로 나눠, 조각마다 숫자로 **지지 · 반대 · 근거 부족 · 보류** 중 하나를 정합니다. 판단 옆에는 **근거와 한계**를 함께 적습니다.',
    guide: '“직무에 따라 다르다”가 맞아도 “AI/ML이 가장 많이 받는다”는 틀릴 수 있습니다. 두 주장을 나눠야 각각의 숫자로 판단할 수 있습니다.',
    takeaway: '판단은 **판단 · 근거 · 한계** 세 줄로 적습니다. 숫자가 부족하면 억지로 정하지 않고 보류합니다.',
    captions: ['가설에 들어 있는 주장을 나눕니다', '판단은 네 가지 중 하나를 고릅니다', '판단 · 근거 · 한계를 함께 적습니다'],
    picture: beat => <JudgeSteps beat={beat} /> },
]

export function jobIntros(scenes: readonly ChapterScene[]) {
  return concepts.map((concept, index) => concept && {
    content: <FitScene key={index} min={0.7} probe><ConceptDemo concept={concept} /></FitScene>,
    guide: { title: scenes[index].title, paragraphs: [concept.guide], takeaway: concept.takeaway },
  })
}

export function JobScene({ step }: { step: number }) {
  return [<JobGroups />, <JobBars />, <TwoKeys />, <PivotGrid />, <KoreaVerdict />][step]
}
