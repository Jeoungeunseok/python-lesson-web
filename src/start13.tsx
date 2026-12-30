import { useState, type ReactNode } from 'react'
import type { ChapterScene } from './IntroLesson'
import { CodeWindow, FitScene, Note } from './flow'
import { Choice, useExampleSteps } from './parts'
import { ConceptDemo, type Concept } from './matplotlib12'
import { Icon } from './icons'
import { CodeLine, CodeSteps, Stat, Swap, fmt, persona13, sixParts13 } from './data13'

/* Lecture 13 · chapter 13-1: what data analysis is (question → check → clean → judge), what it needs, whose question we
   answer, hypotheses first, the six-part practice guide, reading the two files and set_index. Pictures carry the idea; code appears as one line under the picture. */

/* ---------- shared pictures ---------- */

/** A bar list drawn in HTML so one bar can be marked and long names stay readable. A NaN value is not known yet and shows '?'. */
export function HBars({ rows, unit, max, min = 0, mark = [], dim = [], small = false, blank = false }: {
  rows: readonly { label: ReactNode; value: number; sub?: ReactNode }[]; unit: string; max?: number; min?: number
  mark?: readonly number[]; dim?: readonly number[]; small?: boolean; blank?: boolean
}) {
  const top = max ?? Math.max(...rows.map(row => row.value || 0))
  return <ul className="c13-bars" data-small={small || undefined}>
    {rows.map((row, i) => <li key={i} data-mark={mark.includes(i) || undefined} data-dim={dim.includes(i) || undefined}>
      <span className="c13-bar-name">{row.label}{row.sub && <small>{row.sub}</small>}</span>
      <span className="c13-bar-track"><span className="c13-bar" style={{ width: `${Math.max(0, ((row.value || 0) - min) / (top - min)) * 100}%` }} /></span>
      <span className="c13-bar-value">{blank || Number.isNaN(row.value) ? '?' : fmt(row.value) + unit}</span>
    </li>)}
  </ul>
}

/** A CSV file as a card: name, size and how it is encoded. */
export function FileTile({ name, sub, on = true, tone }: { name: string; sub?: ReactNode; on?: boolean; tone?: 'warn' | 'good' }) {
  return <div className="c13-file" data-on={on} data-tone={tone}><Icon name="file" size={22} /><span><b>{name}</b>{sub && <small>{sub}</small>}</span></div>
}

/* ---------- 1. data analysis: question → check → clean → judge ---------- */

const flowSteps = [
  { name: '질문', what: '무엇을 알고 싶은지 정합니다.', here: '개발자의 직무에 따라 평균 연봉이 다를까요?', chapter: '13-1 가설' },
  { name: '확인', what: '질문에 답하려면 어떤 정보가 필요한지 확인합니다.', here: '설문에서 직무와 연봉 항목을 찾고, 연봉의 단위를 확인합니다.', chapter: '13-2' },
  { name: '정리', what: '분석에 쓸 수 있도록 데이터를 정리합니다.', here: '연봉이 비어 있거나 유난히 낮은 응답을 어떻게 처리할지 정합니다.', chapter: '13-3 · 13-4' },
  { name: '판단', what: '결과를 비교하고 어디까지 설명할 수 있는지 살펴봅니다.', here: '연봉을 월급으로 환산해 직무별 평균과 응답자 수를 함께 비교합니다.', chapter: '13-5 ~ 13-9' },
] as const

/* Four stations with one small table travelling through them: a question bubble, a magnifier over
   cells with blanks and a masked value, the blanks filled or held and the masked value dropped into a hold tray, then
   bars rising under a "근거 · 한계" stamp. A station replays its animation when it becomes active. */
const cells = ['6만', '', '10만', '?', '5만', '', '7만', '8만', '4만'] as const

function MiniCells({ clean = false }: { clean?: boolean }) {
  return <div className="c13-st-cells">{cells.map((v, i) => <span key={i}
    data-blank={(!v && !(clean && i === 1)) || undefined} data-fill={(clean && i === 1) || undefined}
    data-hold={(clean && i === 5) || undefined} data-odd={v === '?' || undefined}>{clean && i === 1 ? '6.2만' : clean && i === 5 ? '보류' : v}</span>)}</div>
}

const stationPics = [
  () => <div className="c13-st-pic c13-st-ask"><span className="c13-st-bubble">직무마다<br />연봉이 다를까?</span><b className="c13-st-q">?</b></div>,
  () => <div className="c13-st-pic c13-st-look"><MiniCells />
    <svg className="c13-st-lens" viewBox="0 0 40 40"><circle cx="16" cy="16" r="13" fill="rgba(255,255,255,.15)" stroke="#152441" strokeWidth="2.5" /><line x1="26" y1="26" x2="37" y2="37" stroke="#152441" strokeWidth="4" strokeLinecap="round" /></svg></div>,
  () => <div className="c13-st-pic c13-st-clean"><MiniCells clean /><span className="c13-st-tray">보류</span><span className="c13-st-drop">?</span></div>,
  () => <div className="c13-st-pic c13-st-judge"><div className="c13-st-bars">{[46, 70, 58, 88].map((h, i) => <i key={i} style={{ height: `${h}%`, animationDelay: `${0.15 * i}s` }} />)}</div><span className="c13-st-stamp">근거 · 한계</span></div>,
]

/** The four steps of data analysis as four stations; all play in turn, or only the active one. */
function AnalysisFlow({ active, prep = false, all = false }: { active: number; prep?: boolean; all?: boolean }) {
  return <div className="c13-flow4" data-prep={prep || undefined}>
    {flowSteps.map((step, index) => <div key={`${step.name}-${all ? 'all' : index === active}`} className="c13-flow4-box"
      data-on={index === active || undefined} data-done={index < active || undefined} data-prep={index === 2 || undefined}
      data-play={all || index === active || undefined} style={{ ['--d' as string]: all ? `${index * 1.1}s` : '0s' }}>
      {stationPics[index]()}
      <span className="c13-flow4-label"><span className="c13-flow4-no">{index + 1}</span><b>{step.name}</b></span>
      <small>{step.chapter}</small>
    </div>)}
    <span className="c13-flow4-tag" aria-hidden={!prep}>전처리</span>
  </div>
}

const knowledge = [
  { name: '코딩', what: '데이터 불러오고 처리하기', here: '평균 연봉은 얼마일까요?',
    code: 'data["연봉"].mean()  # 평균 연봉은 ?',
    note: '챕터 12에서 배운 pandas로 연봉 열을 선택합니다. mean()\u2060은 빈칸을 제외하고 입력된 연봉의 평균을 구합니다.' },
  { name: '통계', what: '데이터의 특징 파악하기', here: '평균과 중앙값은 비슷할까요?',
    code: 'data["연봉"].median()  # 연봉의 중앙값은 ?',
    note: '일부 연봉이 매우 높으면 평균이 크게 올라갈 수 있습니다. median()\u2060으로 연봉을 정렬했을 때의 가운데 값도 구해 평균과 비교합니다.' },
  { name: '도메인 지식', what: '현실에 비추어 해석하기', here: '가장 낮은 연봉은 타당할까요?',
    code: 'data["연봉"].min()  # 가장 낮은 연봉은 ?',
    note: 'min()\u2060은 가장 작은 값을 찾습니다. 그 금액이 유난히 낮다면 급여의 통화와 지급 기간을 확인합니다. 월급을 연봉으로 적었을 수도 있습니다.' },
] as const

/* Three small moving pictures: code being typed, a histogram with its median and mean, and a
   magnifier that stops on a response that needs context. */
function CodingPic() {
  return <div className="c13-pic c13-pic-code" aria-hidden>
    <div className="c13-pic-bar"><i /><i /><i /></div>
    <code style={{ animationDelay: '.1s' }}>pay = data[<span>"연봉"</span>]</code>
    <code style={{ animationDelay: '.9s' }}>pay.mean()</code>
    <code style={{ animationDelay: '1.7s' }}><span>?</span><b className="c13-pic-caret" /></code>
  </div>
}

const histBars = [14, 30, 46, 38, 24, 14, 8, 4]
function StatsPic() {
  return <svg className="c13-pic c13-pic-stats" viewBox="0 0 160 92" aria-hidden>
    <line x1="6" y1="78" x2="154" y2="78" stroke="#9fb0e6" strokeWidth="1.5" />
    {histBars.map((h, i) => <rect key={i} x={10 + i * 18} y={78 - h} width="14" height={h} rx="2" fill="#7c8fe0" style={{ animationDelay: `${i * 0.08}s` }} />)}
    <g className="c13-pic-mark" style={{ animationDelay: '.9s' }}>
      <line x1="58" y1="20" x2="58" y2="80" stroke="#152441" strokeWidth="2" strokeDasharray="3 3" /><text x="58" y="14" textAnchor="middle">중앙값</text>
    </g>
    <g className="c13-pic-mark c13-pic-mean" style={{ animationDelay: '1.4s' }}>
      <line x1="80" y1="34" x2="80" y2="80" stroke="#e08a2e" strokeWidth="2.5" /><text x="98" y="30" textAnchor="middle" fill="#9a4a12">평균</text>
    </g>
    <text x="80" y="91" textAnchor="middle" className="c13-pic-axis">연봉 분포 예시</text>
  </svg>
}

const domainValues = ['통화', '기간', '?', '직무']
function DomainPic() {
  return <div className="c13-pic c13-pic-domain" aria-hidden>
    <div className="c13-pic-vals">{domainValues.map((v, i) => <span key={v} data-odd={i === 2 || undefined}>{v}</span>)}</div>
    <svg className="c13-pic-lens" viewBox="0 0 40 40"><circle cx="16" cy="16" r="11" fill="rgba(255,255,255,.35)" stroke="#152441" strokeWidth="3" /><line x1="24" y1="24" x2="36" y2="36" stroke="#152441" strokeWidth="4" strokeLinecap="round" /></svg>
    <span className="c13-pic-alert">최저 연봉은?</span>
  </div>
}

const pics = [<CodingPic key="c" />, <StatsPic key="s" />, <DomainPic key="d" />]

/** Coding + statistics + domain knowledge = data analysis: three moving pictures in a row. */
function Knowledge({ detail = false, focus, upto = 2 }: { detail?: boolean; focus?: number; upto?: number }) {
  return <div className="c13-know" aria-label="데이터 분석에 필요한 세 가지 지식: 코딩, 통계, 도메인 지식">
    {knowledge.map((item, index) => <div key={item.name} className="c13-know-item" data-dim={(focus !== undefined && focus !== index) || index > upto || undefined}>
      {index > 0 && <span className="c13-know-op" aria-hidden>+</span>}
      <figure className="c13-know-card" data-domain={index === 2 || undefined}>
        {index <= upto ? pics[index] : <div className="c13-pic c13-pic-wait" />}
        <figcaption><b>{item.name}</b><small>{item.what}</small>{detail && <em>{item.here}</em>}</figcaption>
      </figure>
    </div>)}
    {upto >= 2 && <div className="c13-know-total"><span className="c13-know-op" aria-hidden>=</span><div className="c13-know-sum">데이터 분석</div></div>}
  </div>
}

function AnalysisSteps() {
  const [pick, setPick] = useState(0)
  return <div className="flow-stack c13-scene">
    <Choice label="분석 단계 고르기" value={pick} onChange={setPick} center options={flowSteps.map((step, index) => ({ value: index, label: <>{index + 1} {step.name}</> }))} />
    <AnalysisFlow active={pick} prep={pick === 2} />
    <Swap show={pick}>
      {flowSteps.map(step => <div className="c13-flow4-card" key={step.name}>
        <p><b>{step.name}</b> · {step.what}</p>
        <p className="c13-flow4-here"><b>{step.here}</b></p>
      </div>)}
    </Swap>
    <Note tone="info">데이터를 정리하다가 궁금한 점이 생기면 원래 응답을 다시 확인하거나 질문을 바꿀 수 있습니다.</Note>
  </div>
}

/* ---------- 2. what data analysis needs ---------- */

function KnowledgeSteps() {
  const [pick, setPick] = useState(0)
  return <div className="flow-stack c13-scene">
    <Choice label="필요한 지식 고르기" value={pick} onChange={setPick} center options={knowledge.map((item, index) => ({ value: index, label: item.name }))} />
    <Knowledge detail focus={pick} key={pick} />
    <CodeLine code={knowledge[pick].code} />
    <Note tone={pick === 2 ? 'warn' : 'info'}>{knowledge[pick].note}</Note>
  </div>
}

/* ---------- 4. six parts: the practice guide ---------- */

/** A hypothesis result stays locked in 13-1: the map says what will come out, not the number. */
function LockedResult({ text }: { text: string }) {
  return <div className="c13-locked"><Icon name="lock" size={18} /><b>결과는 분석한 뒤에 엽니다</b><span>{text}</span></div>
}

/* ---------- persona: whose question do we answer? ---------- */

/** beat 0: one person, not "everyone". 1: profile. 2: the person's three questions. 3: each question → a hypothesis. */
function PersonaBoard({ beat, target = false }: { beat: number; target?: boolean }) {
  return <div className="c13-persona" data-beat={beat}>
    <div className="c13-persona-card">
      <span className="c13-persona-face"><Icon name="user" size={30} /></span>
      <b>{beat >= 1 ? persona13.name : '누구?'}</b>{beat >= 1 && <small>{persona13.note}</small>}
      <dl data-on={beat >= 1 || undefined}>{persona13.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    </div>
    <ol className="c13-persona-qs" data-on={beat >= 2 || undefined}>
      {persona13.questions.map((q, i) => <li key={i}>
        <p className="c13-persona-ask">“{q.ask}”</p>
        {beat >= 3 && <p className="c13-persona-hypo"><b>가설 {i + 1}</b>{q.hypo}<span>{q.where}</span></p>}
      </li>)}
    </ol>
    {target && <p className="c13-persona-target"><Icon name="search" size={16} /><span>여러 나라에서 <b>이미 개발자로 일하는 응답자</b>의 자료로 답합니다. 신입의 첫 연봉은 이 자료만으로 알 수 없습니다.</span></p>}
  </div>
}

const personaSteps = ['지우 만나기', '지우의 질문', '질문 → 가설', '누구의 자료로 답할까'] as const
const personaCode = ['# 위 버튼을 눌러 한 단계씩 보세요', 'persona = {"이름": "지우", "상황": "부트캠프 수료 6개월", "목표": "직무와 공부 방향 정하기"}',
  'questions = ["어떤 직무가 많이 받을까?", "언어가 많으면 월급도 많을까?", "AI를 매일 쓰면 도움이 될까?"]',
  'hypotheses = ["직무 → 월급", "언어 수 → 월급", "AI 사용 → 월급"]', '# 분석 대상: 개발자로 일하는 사람 (13-4)']
const personaNotes = ['누가 이 결과를 쓸지 먼저 정합니다. 그래야 무엇을 비교할지 정할 수 있습니다.',
  '지우는 부트캠프를 마치고 첫 직장을 찾는 가상 인물입니다. 상황 · 관심 · 습관 · 목표를 적어 둡니다.',
  '지우의 고민을 질문 세 개로 적습니다. 질문이 분명해야 무엇을 비교할지 정해집니다.',
  '질문마다 데이터로 맞는지 틀린지 확인할 수 있는 문장, 가설로 바꿉니다. 13-6 · 13-7 · 13-8에서 하나씩 답합니다.',
  '이미 개발자로 일하는 응답자의 자료로 답합니다. 경력자도 섞여 있으므로 이 결과를 지우의 첫 연봉으로 읽지 않습니다. 대상은 13-4에서 고릅니다.']

function Persona() {
  const { beat, controls } = useExampleSteps(personaSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <PersonaBoard beat={Math.min(beat, 3)} target={beat >= 4} />
    <CodeSteps codes={personaCode} beat={beat} />
    <Note tone={beat >= 4 ? 'warn' : 'info'}>{personaNotes[beat]}</Note>
  </div>
}

const mapSteps: readonly { stage: string; question: string; tools: readonly string[]; chapter: string; result: string }[] = [
  { stage: '확인', question: '자료는 몇 행 몇 열이고, 빈칸은 어디에 있을까요?', tools: ['read_csv', 'set_index', 'info', 'value_counts'], chapter: '13-1 · 13-2', result: '행과 열의 수 · 열마다 값의 개수' },
  { stage: '정리', question: '빈칸을 무엇으로 채울 수 있고, 무엇은 남겨 둘까요?', tools: ['isna', 'fillna', '원자료 확인'], chapter: '13-3', result: '근거로 채운 칸 수 · 보류한 칸 수' },
  { stage: '정리', question: '튀는 값은 오류일까요, 실제 값일까요?', tools: ['describe', 'IQR', '박스플롯', 'map'], chapter: '13-4', result: '분석에 쓸 응답자 수' },
  { stage: '판단', question: '연봉을 월급(원)으로 바꾸면 얼마일까요?', tools: ['월급 열', 'astype', 'groupby'], chapter: '13-5', result: '월급 열 · 그룹별 평균과 인원' },
  { stage: '판단', question: '가설 1 · 3 · 직무와 AI 사용에 따라 월급이 다를까요?', tools: ['groupby', 'pivot_table', 'crosstab'], chapter: '13-6 · 13-8', result: '그룹별 평균 월급 · 가설 1과 3의 판단' },
  { stage: '판단', question: '가설 2 · 사용하는 언어의 수와 월급은 함께 움직일까요?', tools: ['merge', 'corr'], chapter: '13-7', result: '상관계수 · 가설 2의 판단' },
]

function SixMap() {
  const [pick, setPick] = useState(0)
  return <div className="flow-stack c13-scene">
    <div className="c13-files">
      <FileTile name="SO2025_Salary.csv" sub="연봉 표 · 49,191행 × 13열" />
      <FileTile name="SO2025_Skills.csv" sub="기술 표 · 49,191행 × 3열" />
      <span className="c13-source">Stack Overflow Developer Survey 2025 · ODbL</span>
    </div>
    <Choice label="여섯 칸 고르기" value={pick} onChange={setPick} center options={sixParts13.map((part, index) => ({ value: index, label: <>{part.no} {part.name}</> }))} />
    <Swap show={pick}>
      {mapSteps.map((item, index) => <div className="c13-map" key={index}>
        <div className="c13-map-ask">
          <span className="c13-tag">분석 단계 · {item.stage}</span>
          <p>{item.question}</p>
          <ul className="c13-tools">{item.tools.map(tool => <li key={tool}><code>{tool}</code></li>)}</ul>
          <span className="c13-chapter">배우는 곳 {item.chapter}</span>
        </div>
        <div className="c13-map-result"><span className="c13-tag">만들 결과</span><LockedResult text={item.result} /></div>
      </div>)}
    </Swap>
  </div>
}

/* ---------- 5. hypotheses first ---------- */

const hypotheses = [
  { text: persona13.questions[0].hypo, ask: persona13.questions[0].ask, where: '13-6', cols: ['직무', '연봉'], tool: 'groupby · pivot_table', compare: '150명 이상인 직무끼리', measure: '평균 월급과 순위' },
  { text: persona13.questions[1].hypo, ask: persona13.questions[1].ask, where: '13-7', cols: ['사용언어', '연봉'], tool: 'merge · corr', compare: '응답자마다 사용 언어 수와 월급', measure: '상관계수' },
  { text: persona13.questions[2].hypo, ask: persona13.questions[2].ask, where: '13-8', cols: ['AI사용', '연봉'], tool: 'groupby · crosstab', compare: '매일 사용과 사용 안 함 · 계획 없음', measure: '평균 · 중앙값 월급' },
] as const
const salaryCols = ['일련번호', '나이', '학력', '직무', '연차', '코딩기간', '거주국', '연봉', 'AI사용', '개발자구분', '고용상태']
const skillCols = ['일련번호', '사용언어', '웹프레임워크']
const course = ['13-1', '13-2', '13-3', '13-4', '13-5', '13-6', '13-7', '13-8', '13-9']

/** The two tables' column headers with the columns this hypothesis needs lit, and where it is answered. */
function HypoMap({ pick }: { pick: number }) {
  const item = hypotheses[pick]
  const strip = (name: string, cols: readonly string[]) => <div className="c13-hmap-table">
    <span className="c13-hmap-name">{name}</span>
    <div className="c13-hmap-cols">{cols.map(col => <span key={col} data-on={(item.cols as readonly string[]).includes(col) || undefined}>{col}{col === '연봉' && (item.cols as readonly string[]).includes(col) && <i>→ 월급</i>}</span>)}</div>
  </div>
  return <div className="c13-hmap" key={pick}>
    {strip('연봉 표', salaryCols)}
    {strip('기술 표', skillCols)}
    <div className="c13-hmap-track">
      {course.map(no => <span key={no} data-on={no === item.where || undefined} data-prep={['13-2', '13-3', '13-4', '13-5'].includes(no) || undefined}>{no}</span>)}
      <code className="c13-hmap-tool">{item.tool}</code>
    </div>
    <p className="c13-hmap-note">13-2 ~ 13-5에서 자료를 정리하고 비교할 준비를 한 뒤, <b>{item.where}</b>에서 답합니다.</p>
  </div>
}

function HypoBox({ beat }: { beat: number }) {
  return <div className="c13-hypo">
    <div className="c13-scenario"><Icon name="user" size={22} /><p><b>{persona13.name}의 질문</b> {beat === 0 ? '“어떤 직무로 가고, 무엇을 더 배울까?”' : '질문 세 개 → 데이터로 확인할 문장 세 개'}</p></div>
    <div className="c13-locker" data-closed={beat >= 2 || undefined}>
      <span className="c13-lock"><Icon name="lock" size={18} />{beat >= 2 ? '결과를 보기 전에 잠금' : '가설 적기'}</span>
      {hypotheses.map((item, i) => <p key={i} className="c13-hypo-card" data-on={beat >= 1}><b>가설 {i + 1}</b>{item.text}</p>)}
    </div>
  </div>
}

function Hypotheses() {
  const [pick, setPick] = useState(0)
  const item = hypotheses[pick]
  return <div className="flow-stack c13-scene">
    <Choice label="가설 고르기" value={pick} onChange={setPick} center options={hypotheses.map((_, i) => ({ value: i, label: `가설 ${i + 1}` }))} />
    <p className="c13-hypo-card c13-hypo-big" data-on><small>{persona13.name}: {item.ask}</small><b>가설 {pick + 1}</b>{item.text}</p>
    <div className="c13-row"><Stat label="비교 대상" value={item.compare} tone="info" /><Stat label="측정 항목" value={item.measure} tone="info" /></div>
    <HypoMap pick={pick} />
  </div>
}

/* ---------- 6. reading the two files ---------- */

type Cells = readonly (string | number)[]
function MiniTable({ head, rows, index, mark }: { head: readonly string[]; rows: readonly Cells[]; index?: readonly (string | number)[]; mark?: number }) {
  return <table className="out-table c13-table">
    <thead><tr>{index && <th />}{head.map((name, c) => <th key={name} data-mark={mark === c || undefined}>{name}</th>)}</tr></thead>
    <tbody>{rows.map((row, r) => <tr key={r}>{index && <th>{index[r]}</th>}{row.map((cell, c) => <td key={c} data-mark={mark === c || undefined}>{cell}</td>)}</tr>)}</tbody>
  </table>
}

const salaryHead = ['일련번호', '나이', '거주국', '연봉']
const salaryRows = [[1, '25-34 years old', 'Ukraine', 61256], [2, '25-34 years old', 'Netherlands', 104413], [3, '35-44 years old', 'Ukraine', 53061]] as const

function ReadDemo({ beat }: { beat: number }) {
  return <div className="c13-read">
    <FileTile name="SO2025_Salary.csv" sub="쉼표로 나눈 문자열" />
    <span className="c13-arrow" data-on={beat >= 1}><code>read_csv</code>→</span>
    <div className="c13-col" data-on={beat >= 1}>
      <MiniTable head={salaryHead} rows={salaryRows} />
      <span className="c13-shape" data-on={beat >= 2}>(49191, 13)</span>
    </div>
  </div>
}

const readSteps = ['파일 위치 정하기', '연봉 표 읽기', '행과 열 세기', '기술 표를 utf8로 읽기', 'euc-kr로 읽기'] as const
const readCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'salary_path = "data/SO2025_Salary.csv"\nskills_path = "data/SO2025_Skills.csv"', 'data = pd.read_csv(salary_path, encoding="utf8")', 'print(data.shape)',
  'skills = pd.read_csv(skills_path, encoding="utf8")', 'skills = pd.read_csv(skills_path, encoding="euc-kr")']
const readNotes = ['연봉 표와 기술 표, 두 파일을 읽습니다.', '파일이 있는 위치를 변수에 저장합니다. data 폴더 안의 파일이라는 뜻입니다.', '연봉 표를 읽었습니다. 쉼표로 나눈 문자열이 행과 열이 있는 표가 됩니다.', '49,191행 × 13열입니다. 일련번호도 열 하나로 세었습니다.',
  '기술 표는 euc-kr로 저장되어 있습니다. utf8로 읽으면 첫 줄의 한글 열 이름부터 읽지 못합니다.', '저장한 방식(euc-kr)에 맞춰 읽으면 됩니다. 49,191행 × 3열입니다.']

function ReadFiles() {
  const { beat, controls } = useExampleSteps(readSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={Math.max(0, beat - 1)}>
      {[
        <div className="c13-files" key="0"><FileTile name="SO2025_Salary.csv" sub="연봉 표 · 나이 · 직무 · 연봉" /><FileTile name="SO2025_Skills.csv" sub="기술 표 · 언어 · 웹 프레임워크" /></div>,
        <ReadDemo beat={1} key="1" />,
        <ReadDemo beat={2} key="2" />,
        <div className="c13-read" key="3"><FileTile name="SO2025_Skills.csv" sub="euc-kr로 저장" tone="warn" /><span className="c13-arrow" data-on><code>utf8</code>→</span>
          <div className="c13-error"><b>UnicodeDecodeError</b><code>'utf-8' codec can't decode byte 0xc0 in position 0: invalid start byte</code><span className="c13-garble">��ü��ȣ,��뾾��…</span></div></div>,
        <div className="c13-read" key="4"><FileTile name="SO2025_Skills.csv" sub="euc-kr" tone="good" /><span className="c13-arrow" data-on><code>euc-kr</code>→</span>
          <div className="c13-col" data-on><MiniTable head={['일련번호', '사용언어', '웹프레임워크']} rows={[[1, 'Bash/Shell (all shells);Dart;SQL', 'NaN'], [2, 'Java', 'Spring Boot']]} /><span className="c13-shape" data-on>(49191, 3)</span></div></div>,
      ]}
    </Swap>
    <CodeSteps codes={readCode} beat={beat} />
    <Note tone={beat === 4 ? 'warn' : beat === 5 ? 'good' : 'info'}>{readNotes[beat]}</Note>
  </div>
}

/* ---------- 7. set_index ---------- */

function IndexTable({ moved, dim = false }: { moved: boolean; dim?: boolean }) {
  return <div className="c13-index" data-moved={moved || undefined} data-dim={dim || undefined}>
    <table className="out-table c13-table">
      <thead><tr><th className="c13-idx-head">{moved ? '일련번호' : ''}</th>{!moved && <th data-mark>일련번호</th>}<th>나이</th><th>거주국</th><th>연봉</th></tr></thead>
      <tbody>{salaryRows.map((row, r) => <tr key={r}>
        <th className="c13-idx">{moved ? row[0] : r}</th>{!moved && <td data-mark>{row[0]}</td>}<td>{row[1]}</td><td>{row[2]}</td><td>{row[3]}</td>
      </tr>)}</tbody>
    </table>
  </div>
}

const idxSteps = ['set_index만 실행', 'data 다시 보기', '변수에 다시 저장하기', '일련번호 3번 찾기', '네 번째 행 찾기'] as const
const idxCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'data.set_index("일련번호")', 'data.head(3)', 'data = data.set_index("일련번호")', 'data.loc[3]', 'data.iloc[3]']
const idxNotes = [
  '지금은 왼쪽에 0, 1, 2… 번호가 있고 일련번호는 열 하나입니다.',
  '화면에 나온 결과에서는 일련번호가 왼쪽 인덱스 자리로 옮겨졌습니다.',
  '그런데 data를 다시 보면 그대로입니다. set_index는 새 표를 돌려줄 뿐입니다.',
  '결과를 data에 다시 저장해야 바뀝니다. 이제 일련번호는 열이 아니라 인덱스입니다.',
  'loc[3]은 일련번호가 3번인 응답자입니다. 35~44세, 우크라이나 거주, 연봉 53,061달러입니다.',
  'iloc[3]은 위에서 네 번째 행입니다. 0부터 세므로 일련번호 4번 응답자가 나옵니다. 일련번호와 행 순서는 다릅니다.',
]

function SetIndex() {
  const { beat, controls } = useExampleSteps(idxSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <div className="c13-row c13-index-row">
      <div className="c13-col"><span className="c13-tag">data</span><IndexTable moved={beat >= 3} dim={beat === 1} /></div>
      <div className="c13-col c13-index-side">
        {beat === 1 && <><span className="c13-tag">결과만 보임</span><IndexTable moved /></>}
        {beat === 2 && <Stat label="data" value="그대로" tone="warn" sub="다시 저장하지 않음" />}
        {beat === 3 && <Stat label="열의 수" value="13 → 12" tone="good" sub="일련번호가 인덱스로" />}
        {beat === 4 && <Stat label="data.loc[3]" value="일련번호 3번" tone="good" sub="Ukraine · 53061" />}
        {beat === 5 && <Stat label="data.iloc[3]" value="일련번호 4번" tone="warn" sub="Ukraine · 36197" />}
      </div>
    </div>
    <CodeSteps codes={idxCode} beat={beat} />
    <Note tone={beat === 2 ? 'warn' : beat >= 3 ? 'good' : 'info'}>{idxNotes[beat]}</Note>
  </div>
}

/* ---------- concept demos ---------- */

function IndexDemo({ beat }: { beat: number }) {
  return <IndexTable moved={beat >= 1} />
}

const concepts: readonly (Concept | undefined)[] = [
  { title: '데이터 분석', definition: '**데이터 분석**(Data Analysis)은 수집한 데이터를 살펴보고 정리해, 의사결정에 필요한 근거를 찾는 과정입니다.',
    guide: '직무에 따라 연봉이 다른지 알아보려면 무엇부터 살펴봐야 할까요? 설문에서 직무와 연봉을 확인하고, 같은 직무의 응답자끼리 묶어 평균 연봉을 비교합니다.',
    takeaway: '데이터 분석은 궁금한 점을 데이터로 확인하고 그 결과를 바탕으로 판단하는 과정입니다.',
    captions: ['질문 → 확인 → 정리 → 판단', '정리 단계가 전처리입니다'],
    picture: beat => <AnalysisFlow active={beat === 0 ? -1 : 2} prep={beat === 1} all={beat === 0} /> },
  { title: '데이터 분석에 필요한 세 가지 지식', definition: '**코딩**으로 데이터를 처리하고, **통계**로 데이터의 특징을 파악합니다. 분석하는 분야에 대한 지식인 **도메인 지식**으로 결과가 현실적으로 타당한지 판단합니다.',
    guide: '설문에서 평균 연봉을 구했다고 가정해 봅시다. 이 금액이 개발자들이 보통 받는 연봉을 잘 보여 줄까요? 평균과 중앙값을 비교하고, 유난히 낮은 연봉은 어떤 기준으로 작성했는지 살펴봅니다.',
    takeaway: '평균을 정확히 계산해도 그 값이 설문 응답자 전체를 잘 대표하는지는 따로 확인해야 합니다.',
    captions: ['코딩 · 연봉 열을 선택해 평균을 구합니다.', '통계 · 평균과 중앙값을 비교합니다.', '도메인 지식 · 급여의 통화와 지급 기간을 확인합니다.'],
    picture: beat => <Knowledge upto={beat} /> },
  { title: '페르소나', definition: '**페르소나**(Persona)는 분석 결과를 쓸 사람을 한 명의 가상 인물로 구체적으로 그린 것입니다. 이름 · 상황 · 목표 · 고민을 적어 두면 그 사람이 실제로 묻는 질문이 분명해지고, 그 질문을 데이터로 확인할 가설로 바꿀 수 있습니다. 누구의 자료로 답할지(분석 대상)도 이때 정해집니다.',
    guide: '“개발자 연봉을 알고 싶다”만으로는 무엇을 비교할지 정하기 어렵습니다. 첫 직장을 찾는 지우가 직무, 사용 언어, AI 도구를 고민한다고 정하면 비교할 열이 분명해집니다.',
    takeaway: '누구의 **어떤 질문**에 답하는지 먼저 정하면, 가설과 분석 대상이 정해집니다.',
    captions: ['결과를 쓸 한 사람을 정합니다', '이름 · 상황 · 목표 · 습관', '그 사람의 고민 → 질문 세 개', '질문 → 데이터로 확인할 가설'],
    picture: beat => <PersonaBoard beat={beat} /> },
  { title: '가설', definition: '**가설**(Hypothesis)은 데이터로 맞는지 틀린지 확인할 수 있게 적은 예상 문장입니다. 무엇을 비교해(직무별 월급) 어떤 결과가 나올지(AI/ML이 가장 많다)를 숫자로 확인할 수 있게 구체적으로 적고, 결과를 보기 **전에** 적어 둡니다.',
    guide: '결과를 본 뒤에 가설을 정하면 결과에 맞춰 질문을 바꾸게 됩니다. 그래서 지우의 질문 세 개를 가설 세 개로 먼저 적습니다. 13-6·13-7·13-8에서 하나씩 답합니다.',
    takeaway: '질문을 먼저 정하고, 결과를 본 뒤 기준을 바꾸지 않습니다.',
    captions: ['지우의 고민', '질문마다 데이터로 확인할 수 있는 문장 하나', '결과를 보기 전에 잠가 둡니다'], picture: beat => <HypoBox beat={beat} /> },
  undefined,
  { title: 'read_csv', definition: '**CSV**(Comma-Separated Values)는 표의 값을 쉼표로 나눠 문자열로 적은 파일입니다. `pd.read_csv(경로, encoding=…)`는 이 파일을 행과 열이 있는 표(**DataFrame**)로 읽습니다. **encoding**은 글자를 파일에 저장한 방식(utf8, euc-kr)이라, 저장한 방식과 다르게 읽으면 한글이 깨지거나 에러가 납니다.',
    guide: '이번 자료는 파일 두 개입니다. 연봉 표(utf8)와, 같은 사람의 사용 언어·웹 프레임워크가 든 기술 표(euc-kr)입니다. 읽은 뒤에는 모양부터 봅니다.',
    takeaway: '파일마다 저장한 방식(encoding)에 맞춰 읽습니다.',
    captions: ['CSV 파일 · 쉼표로 나눈 문자열', 'read_csv → 표', '모양부터 확인 · 49,191행 × 13열'], picture: beat => <ReadDemo beat={beat} /> },
  { title: 'set_index', definition: '**index**(인덱스)는 표에서 각 행을 가리키는 값입니다. 처음에는 0, 1, 2… 번호가 붙습니다. `set_index("열 이름")`은 그 열의 값을 인덱스로 옮긴 **새 표**를 돌려줍니다. 원래 표는 그대로입니다.',
    guide: '연봉 표와 기술 표에서 같은 응답자를 찾으려면 일련번호가 필요합니다. 일련번호를 인덱스로 두면 두 표에서 같은 번호를 바로 찾을 수 있습니다.',
    takeaway: '`data = data.set_index("일련번호")`처럼 변수에 다시 저장합니다',
    captions: ['왼쪽에 0, 1, 2 · 일련번호는 열 하나', '일련번호 열이 인덱스 자리로'], picture: beat => <IndexDemo beat={beat} /> },
]

export function startIntros(scenes: readonly ChapterScene[]) {
  return concepts.map((concept, index) => concept && {
    content: <FitScene key={index} min={0.7} probe><ConceptDemo concept={concept} /></FitScene>,
    guide: { title: scenes[index].title, paragraphs: [concept.guide], takeaway: concept.takeaway },
  })
}

export function StartScene({ step }: { step: number }) {
  return [<AnalysisSteps />, <KnowledgeSteps />, <Persona />, <Hypotheses />, <SixMap />, <ReadFiles />, <SetIndex />][step]
}
