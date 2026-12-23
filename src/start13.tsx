import { useState, type ReactNode } from 'react'
import type { ChapterScene, SceneOpener } from './IntroLesson'
import wonder from './teacher/13-02.webp'
import write from './teacher/09-02.webp'
import load from './teacher/13-01.webp'
import present from './teacher/13-04.webp'
import { CodeWindow, FitScene, Note } from './flow'
import { Choice, useExampleSteps } from './parts'
import { ConceptDemo, type Concept } from './matplotlib12'
import { Icon } from './icons'
import { Kitchen, type Part } from './kitchen13'
import { CodeLine, Stat, Swap, fmt, persona13, sixParts13 } from './data13'

/* Lecture 13 · chapter 13-1: what data analysis is (question → check → clean → judge), the opening
   question, what preprocessing is, the finished program, the six-part practice guide, hypotheses first, reading the two files and
   set_index. Pictures carry the idea; code appears as one line under the picture. */

/* ---------- shared pictures ---------- */

/** A bar list drawn in HTML so one bar can be marked and long names stay readable. */
export function HBars({ rows, unit, max, min = 0, mark = [], dim = [], small = false, blank = false }: {
  rows: readonly { label: ReactNode; value: number; sub?: ReactNode }[]; unit: string; max?: number; min?: number
  mark?: readonly number[]; dim?: readonly number[]; small?: boolean; blank?: boolean
}) {
  const top = max ?? Math.max(...rows.map(row => row.value))
  return <ul className="c13-bars" data-small={small || undefined}>
    {rows.map((row, i) => <li key={i} data-mark={mark.includes(i) || undefined} data-dim={dim.includes(i) || undefined}>
      <span className="c13-bar-name">{row.label}{row.sub && <small>{row.sub}</small>}</span>
      <span className="c13-bar-track"><span className="c13-bar" style={{ width: `${Math.max(0, (row.value - min) / (top - min)) * 100}%` }} /></span>
      <span className="c13-bar-value">{blank ? '?' : fmt(row.value) + unit}</span>
    </li>)}
  </ul>
}

/** A CSV file as a card: name, size and how it is encoded. */
export function FileTile({ name, sub, on = true, tone }: { name: string; sub?: ReactNode; on?: boolean; tone?: 'warn' | 'good' }) {
  return <div className="c13-file" data-on={on} data-tone={tone}><Icon name="file" size={22} /><span><b>{name}</b>{sub && <small>{sub}</small>}</span></div>
}

/* ---------- 1. the lowest-paid developer ---------- */

const firstRows = [[1, 'Ukraine', 61256], [2, 'Netherlands', 104413], [3, 'Ukraine', 53061], [4, 'Ukraine', 36197], [5, 'Ukraine', 60000]] as const
const lowRows = [[13305, 'India'], [14469, 'Singapore'], [9013, 'Turkey']] as const

/** One respondent. `no` is the 일련번호 (row id), not a rank. */
function PersonCard({ no, country, pay, rank, tone }: { no: number; country: string; pay: string; rank?: number; tone?: 'bad' }) {
  return <div className="c13-person" data-tone={tone}>
    <span className="c13-person-face"><Icon name="user" size={20} /></span>
    <span className="c13-person-no">일련번호 {no}</span>
    <span className="c13-person-country">{country}</span>
    <span className="c13-person-pay">연봉 <b>{pay}</b></span>
    {rank && <span className="c13-person-rank">적은 순 {rank}위</span>}
  </div>
}

const lowSteps = ['적은 순으로 줄 세우기', '언어 많은 순으로'] as const
const lowCode = ['data = pd.read_csv(salary_path, encoding="utf8")', 'data.sort_values("연봉").head(3)',
  'skills.sort_values("언어개수", ascending=False).head(3)']
const lowNotes = [
  '개발자 49,191명이 나이·학력·직무·연차·연봉(달러) 등을 답한 설문입니다. 가장 적게 받는 개발자의 연봉은 얼마쯤일까요? 예상한 뒤 줄을 세워 보세요.',
  '연봉 1달러입니다. 같은 값을 적은 사람이 28명입니다.',
  '25~34세인데 연차 100년, 연봉 100달러, 언어 42개를 적은 사람도 있습니다.',
]

function LowestPay() {
  const { beat, controls } = useExampleSteps(lowSteps)
  const [vote, setVote] = useState<'' | 'trust' | 'doubt'>('')
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={Math.min(beat, 2)} className="c13-people-stage">
      {[
        <div className="c13-people" key="a">{firstRows.map(([no, country, pay]) => <PersonCard key={no} no={no} country={country} pay={'$' + fmt(pay)} />)}<span className="c13-people-cap">파일의 앞 다섯 줄 · 아직 줄을 세우기 전</span></div>,
        <div className="c13-people" key="c">{lowRows.map(([no, country], i) => <PersonCard key={no} no={no} country={country} pay="$1" rank={i + 1} tone="bad" />)}<span className="c13-badge" data-tone="bad">연봉 1달러 · <b>28명</b></span></div>,
        <div className="c13-odd" key="d">
          <PersonCard no={11065} country="United States" pay="$100" tone="bad" />
          <ul className="c13-odd-facts">
            <li><span>나이</span><b>25~34세</b></li>
            <li data-tone="bad"><span>연차</span><b>100년</b></li>
            <li><span>다룬 언어</span><b>42개</b></li>
          </ul>
          <span className="c13-dots" aria-label="언어 42개">{Array.from({ length: 42 }, (_, i) => <i key={i} />)}</span>
        </div>,
      ]}
    </Swap>
    <CodeLine code={lowCode[beat]} />
    {beat < 2 ? <Note tone={beat >= 1 ? 'warn' : 'info'}>{lowNotes[beat]}</Note>
      : <div className="c13-vote">
        <b>{vote ? '코드는 틀리지 않았습니다. 자료에 확인이 필요한 값이 섞여 있습니다.' : '이 자료로 ‘개발자 평균 월급’을 말해도 될까요?'}</b>
        <Choice label="손 들기" value={vote} onChange={setVote} center options={[{ value: 'trust', label: '믿는다' }, { value: 'doubt', label: '못 믿는다' }]} />
      </div>}
  </div>
}

/* ---------- 1. data analysis: question → check → clean → judge ---------- */

const flowSteps = [
  { name: '질문', what: '무엇을 알고 싶은지 정합니다.', here: '직무에 따라 월급이 다를까? 언어를 많이 알면 더 받을까?', chapter: '13-1 가설' },
  { name: '확인', what: '자료가 그 질문에 답할 수 있는지 생김새부터 봅니다.', here: '49,191명 · 연봉 칸 절반이 빈칸 · 1달러와 5,000만 달러가 섞여 있음', chapter: '13-2' },
  { name: '정리', what: '계산하기 전에 믿을 수 있는 상태로 손질합니다. 이것이 전처리입니다.', here: '근거가 있는 빈칸만 채우고, 말이 안 되는 값은 보류', chapter: '13-3 · 13-4' },
  { name: '판단', what: '계산하고 비교해서, 결과에 근거와 한계를 붙입니다.', here: '직무별·언어 수별·AI 사용별 월급을 비교하고 가설을 판단', chapter: '13-5 ~ 13-9' },
] as const

/* Four stations with one small table travelling through them: a question bubble, a magnifier over
   cells with blanks and a $1, the blanks filled or held and the $1 dropped into a hold tray, then
   bars rising under a "근거 · 한계" stamp. A station replays its animation when it becomes active. */
const cells = ['6만', '', '10만', '$1', '5만', '', '7만', '8만', '4만'] as const

function MiniCells({ clean = false }: { clean?: boolean }) {
  return <div className="c13-st-cells">{cells.map((v, i) => <span key={i}
    data-blank={(!v && !(clean && i === 1)) || undefined} data-fill={(clean && i === 1) || undefined}
    data-hold={(clean && i === 5) || undefined} data-odd={v === '$1' || undefined}>{clean && i === 1 ? '6.2만' : clean && i === 5 ? '보류' : v}</span>)}</div>
}

const stationPics = [
  () => <div className="c13-st-pic c13-st-ask"><span className="c13-st-bubble">직무마다<br />월급이 다를까?</span><b className="c13-st-q">?</b></div>,
  () => <div className="c13-st-pic c13-st-look"><MiniCells />
    <svg className="c13-st-lens" viewBox="0 0 40 40"><circle cx="16" cy="16" r="13" fill="rgba(255,255,255,.15)" stroke="#152441" strokeWidth="2.5" /><line x1="26" y1="26" x2="37" y2="37" stroke="#152441" strokeWidth="4" strokeLinecap="round" /></svg></div>,
  () => <div className="c13-st-pic c13-st-clean"><MiniCells clean /><span className="c13-st-tray">보류</span><span className="c13-st-drop">$1</span></div>,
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
  { name: '코딩', what: '데이터 다루기', here: 'read_csv · groupby로 읽고 묶기' },
  { name: '통계', what: '비교하는 방법', here: '평균과 중앙값 · 상관계수' },
  { name: '도메인 지식', what: '숫자가 현장에서 뜻하는 것', here: '“연봉 1달러, 25세에 연차 100년은 말이 안 된다”' },
] as const

/* Three small moving pictures: code being typed, a histogram with its median and mean, and a
   magnifier that stops on the value only field knowledge can call wrong. */
function CodingPic() {
  return <div className="c13-pic c13-pic-code" aria-hidden>
    <div className="c13-pic-bar"><i /><i /><i /></div>
    <code style={{ animationDelay: '.1s' }}><span>pd.</span>read_csv(…)</code>
    <code style={{ animationDelay: '.9s' }}>.groupby(<span>"직무"</span>)</code>
    <code style={{ animationDelay: '1.7s' }}>.mean()<b className="c13-pic-caret" /></code>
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
    <text x="80" y="91" textAnchor="middle" className="c13-pic-axis">연봉 분포</text>
  </svg>
}

const domainValues = ['$6만', '$10만', '$1', '$5만']
function DomainPic() {
  return <div className="c13-pic c13-pic-domain" aria-hidden>
    <div className="c13-pic-vals">{domainValues.map((v, i) => <span key={v} data-odd={i === 2 || undefined}>{v}</span>)}</div>
    <svg className="c13-pic-lens" viewBox="0 0 40 40"><circle cx="16" cy="16" r="11" fill="rgba(255,255,255,.35)" stroke="#152441" strokeWidth="3" /><line x1="24" y1="24" x2="36" y2="36" stroke="#152441" strokeWidth="4" strokeLinecap="round" /></svg>
    <span className="c13-pic-alert">연봉 1달러?</span>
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
        <p className="c13-flow4-here">이 강의에서는 <b>{step.here}</b></p>
      </div>)}
    </Swap>
    <Note tone="info">네 단계는 한 번에 끝나지 않습니다. 확인하다 질문을 고치고, 정리하다 다시 확인합니다.</Note>
  </div>
}

/* ---------- 2. what data analysis needs ---------- */

const knowNotes = [
  '코딩은 데이터를 읽고 고르고 묶는 손입니다. 강의 12에서 배운 pandas가 여기에 들어갑니다.',
  '통계는 비교하는 방법입니다. 평균만 볼지 중앙값도 볼지, 두 열이 함께 움직이는지 판단합니다.',
  '도메인 지식은 숫자가 현장에서 무슨 뜻인지 아는 것입니다. 코드는 1달러도 평균에 넣고 계산합니다. 이상하다고 알아보는 것은 사람의 몫입니다.',
] as const

function KnowledgeSteps() {
  const [pick, setPick] = useState(0)
  return <div className="flow-stack c13-scene">
    <Choice label="필요한 지식 고르기" value={pick} onChange={setPick} center options={knowledge.map((item, index) => ({ value: index, label: item.name }))} />
    <Knowledge detail focus={pick} key={pick} />
    <Note tone={pick === 2 ? 'warn' : 'info'}>{knowNotes[pick]}</Note>
  </div>
}

/* ---------- 3. preprocessing ---------- */

const kitchenParts: readonly { key: Part; no: string; like: string; term: string }[] = [
  { key: 'missing', no: '1', like: '빠진 재료', term: '결측치' },
  { key: 'outlier', no: '2', like: '유난히 큰 감자', term: '이상치 후보' },
  { key: 'error', no: '3', like: '상한 양파', term: '오류값' },
  { key: 'check', no: '4', like: '영수증과 맞춰 보기', term: '원자료 대조' },
  { key: 'hold', no: '5', like: '확인 중 바구니', term: '보류' },
  { key: 'clean', no: '6', like: '손질이 끝난 재료', term: '분석용' },
]

const termRows: Readonly<Record<Part, readonly [string, string]>> = {
  missing: ['NaN · isna()', '연봉 빈칸 25,244칸 (51%)'],
  outlier: ['IQR 경계 밖의 값', '연차 42.5년을 넘는 608명 · 대부분 실제 값'],
  error: ['말이 안 되는 값', '연봉 1달러 28명 · 25~34세인데 연차 100년'],
  check: ['같은 사람의 다른 열과 비교', '통화·원래금액, 나이 구간'],
  hold: ['hold', '연봉을 믿을 수 없는 26,014행'],
  clean: ['clean', '분석에 쓰는 19,024행'],
}

function Terms() {
  const [pick, setPick] = useState<Part>('missing')
  const part = kitchenParts.find(item => item.key === pick)!
  return <div className="flow-stack c13-scene">
    <Choice label="용어 고르기" value={pick} onChange={setPick} center options={kitchenParts.map(item => ({ value: item.key, label: item.term }))} />
    <div className="c13-terms">
      <Kitchen labels pick={pick} />
      <div className="c13-term-card" key={pick}>
        <span className="c13-term-no">{part.no}</span>
        <h3>{part.term}</h3>
        <p className="c13-term-like">요리에서는 <b>{part.like}</b></p>
        <p className="c13-term-code">코드에서는 <code>{termRows[pick][0]}</code></p>
        <p className="c13-term-data">이 자료에서는 <b>{termRows[pick][1]}</b></p>
      </div>
    </div>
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
    {target && <p className="c13-persona-target"><Icon name="search" size={16} /><span>한국 응답자가 적어, 세계에서 <b>개발자로 일하는 사람</b>의 자료로 답하고 한국은 참고로 봅니다(13-4 분석 대상 정하기).</span></p>}
  </div>
}

const personaSteps = ['지우 만나기', '지우의 질문', '질문 → 가설', '누구의 자료로 답할까'] as const
const personaCode = ['# 위 버튼을 눌러 한 단계씩 보세요', 'persona = {"이름": "지우", "상황": "부트캠프 수료 6개월", "목표": "직무와 공부 방향 정하기"}',
  'questions = ["어떤 직무가 많이 받을까?", "언어를 더 배우면 오를까?", "AI를 매일 쓰면 도움이 될까?"]',
  'hypotheses = ["직무 → 월급", "언어 수 → 월급", "AI 사용 → 월급"]', '# 분석 대상: 개발자로 일하는 사람 (13-4)']
const personaNotes = ['이번 분석은 “모든 사람”이 아니라 한 사람의 질문에 답합니다. 그 사람을 먼저 정합니다.',
  '지우는 부트캠프를 마치고 첫 직장을 찾는 가상 인물입니다. 상황 · 관심 · 습관 · 목표를 적어 둡니다.',
  '지우의 고민을 질문 세 개로 적습니다. 질문이 분명해야 무엇을 비교할지 정해집니다.',
  '질문마다 데이터로 맞는지 틀린지 확인할 수 있는 문장, 가설로 바꿉니다. 13-6 · 13-7 · 13-8에서 하나씩 답합니다.',
  '지우의 질문은 “개발자로 일하면 월급이 얼마인가”입니다. 그래서 학생 · 무직 · 취미로 코딩하는 사람은 13-4에서 분석 대상에서 뺍니다.']

function Persona() {
  const { beat, controls } = useExampleSteps(personaSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <PersonaBoard beat={Math.min(beat, 3)} target={beat >= 4} />
    <CodeLine code={personaCode[beat]} />
    <Note tone={beat >= 4 ? 'warn' : 'info'}>{personaNotes[beat]}</Note>
  </div>
}

const mapSteps: readonly { question: string; tools: readonly string[]; chapter: string; result: () => ReactNode }[] = [
  { question: '자료는 몇 행 몇 열이고, 빈칸은 어디에 있을까요?', tools: ['read_csv', 'set_index', 'info', 'value_counts'], chapter: '13-1 · 13-2',
    result: () => <div className="c13-col"><Stat label="연봉 표" value="(49191, 13)" /><Stat label="연봉이 있는 행" value="23,947" sub="절반은 빈칸" tone="warn" /></div> },
  { question: '빈칸을 무엇으로 채울 수 있고, 무엇은 남겨 둘까요?', tools: ['isna', 'fillna', '원자료 확인'], chapter: '13-3',
    result: () => <div className="c13-col"><Stat label="연봉 빈칸" value="25,244" /><Stat label="근거 있게 채운 칸" value="17" tone="good" /><Stat label="보류" value="25,227" tone="warn" /></div> },
  { question: '튀는 값은 오류일까요, 실제 값일까요?', tools: ['describe', 'IQR', '박스플롯', 'map'], chapter: '13-4',
    result: () => <div className="c13-col"><Stat label="연차가 나이보다 긴 사람" value="53" tone="bad" /><Stat label="분석 대상" value="19,024행" sub="개발자로 일하는 사람" tone="good" /></div> },
  { question: '연봉을 월급(원)으로 바꾸면 얼마일까요?', tools: ['월급 열', 'astype', 'groupby'], chapter: '13-5',
    result: () => <HBars rows={[{ label: '인도', value: 399 }, { label: '독일', value: 1086 }, { label: '미국', value: 2110 }]} unit="만" small /> },
  { question: '가설 1 · 직무에 따라 월급이 다를까요? AI/ML이 1위일까요?', tools: ['groupby', 'pivot_table'], chapter: '13-6',
    result: () => <LockedResult text="직무별 평균 월급 막대 · 가설 1 판단" /> },
  { question: '가설 2 · 3 · 언어 수와 AI 사용은 월급과 함께 움직일까요?', tools: ['merge', 'corr', 'crosstab'], chapter: '13-7 · 13-8',
    result: () => <LockedResult text="언어 수–월급 상관계수 · AI 사용별 평균 · 가설 2 · 3 판단" /> },
]

function SixMap() {
  const [pick, setPick] = useState(0)
  const step = mapSteps[pick]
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
          <span className="c13-tag">질문</span>
          <p>{item.question}</p>
          <ul className="c13-tools">{item.tools.map(tool => <li key={tool}><code>{tool}</code></li>)}</ul>
          <span className="c13-chapter">배우는 곳 {item.chapter}</span>
        </div>
        <div className="c13-map-result"><span className="c13-tag">끝나면 보는 결과</span>{item.result()}</div>
      </div>)}
    </Swap>
  </div>
}

/* ---------- 5. hypotheses first ---------- */

const hypotheses = [
  { text: persona13.questions[0].hypo, ask: persona13.questions[0].ask, where: '13-6', cols: ['직무', '연봉'], tool: 'groupby · pivot_table' },
  { text: persona13.questions[1].hypo, ask: persona13.questions[1].ask, where: '13-7', cols: ['사용언어', '연봉'], tool: 'merge · corr' },
  { text: persona13.questions[2].hypo, ask: persona13.questions[2].ask, where: '13-8', cols: ['AI사용', '연봉'], tool: 'groupby · crosstab' },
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
    <p className="c13-hmap-note">13-2 ~ 13-5에서 자료를 확인하고 정리한 뒤, <b>{item.where}</b>에서 답합니다.</p>
  </div>
}

function HypoBox({ beat }: { beat: number }) {
  return <div className="c13-hypo">
    <div className="c13-scenario"><Icon name="user" size={22} /><p><b>{persona13.name}의 질문</b> {beat === 0 ? '“어떤 직무로 가고, 무엇을 더 배워야 월급에 도움이 될까?”' : '질문 세 개 → 데이터로 확인할 문장 세 개'}</p></div>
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
    <HypoMap pick={pick} />
    <CodeLine code={`hypotheses[${pick}]  # 결과를 보기 전에 적어 둔 문장`} />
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
    <FileTile name="SO2025_Salary.csv" sub="글자로 적힌 표" />
    <span className="c13-arrow" data-on={beat >= 1}><code>read_csv</code>→</span>
    <div className="c13-col" data-on={beat >= 1}>
      <MiniTable head={salaryHead} rows={salaryRows} />
      <span className="c13-shape" data-on={beat >= 2}>(49191, 13)</span>
    </div>
  </div>
}

const readSteps = ['연봉 표 읽기', '모양 보기', '기술 표를 utf8로 읽기', 'euc-kr로 읽기'] as const
const readCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'data = pd.read_csv(salary_path, encoding="utf8")', 'print(data.shape)',
  'skills = pd.read_csv(skills_path, encoding="utf8")', 'skills = pd.read_csv(skills_path, encoding="euc-kr")']
const readNotes = ['연봉 표와 기술 표, 두 파일을 읽습니다.', '연봉 표를 읽었습니다. 글자로 적힌 CSV가 표가 됩니다.', '49,191행 × 13열입니다. 일련번호도 아직 열 하나입니다.',
  '기술 표는 euc-kr로 저장되어 있습니다. utf8로 읽으면 첫 줄의 한글 열 이름부터 읽지 못합니다.', '저장한 방식(euc-kr)에 맞춰 읽으면 됩니다. 49,191행 × 3열입니다.']

function ReadFiles() {
  const { beat, controls } = useExampleSteps(readSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat}>
      {[
        <div className="c13-files" key="0"><FileTile name="SO2025_Salary.csv" sub="utf8" /><FileTile name="SO2025_Skills.csv" sub="euc-kr" /></div>,
        <ReadDemo beat={1} key="1" />,
        <ReadDemo beat={2} key="2" />,
        <div className="c13-read" key="3"><FileTile name="SO2025_Skills.csv" sub="euc-kr로 저장" tone="warn" /><span className="c13-arrow" data-on><code>utf8</code>→</span>
          <div className="c13-error"><b>UnicodeDecodeError</b><code>'utf-8' codec can't decode byte 0xc0 in position 0: invalid start byte</code><span className="c13-garble">��ü��ȣ,��뾾��…</span></div></div>,
        <div className="c13-read" key="4"><FileTile name="SO2025_Skills.csv" sub="euc-kr" tone="good" /><span className="c13-arrow" data-on><code>euc-kr</code>→</span>
          <div className="c13-col" data-on><MiniTable head={['일련번호', '사용언어', '웹프레임워크']} rows={[[1, 'Bash/Shell (all shells);Dart;SQL', 'NaN'], [2, 'Java', 'Spring Boot']]} /><span className="c13-shape" data-on>(49191, 3)</span></div></div>,
      ]}
    </Swap>
    <CodeLine code={readCode[beat]} />
    <Note tone={beat === 3 ? 'warn' : beat === 4 ? 'good' : 'info'}>{readNotes[beat]}</Note>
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

const idxSteps = ['set_index만 실행', 'data 다시 보기', '다시 담기', '열 목록에 있나?', '3번 사람 찾기'] as const
const idxCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'data.set_index("일련번호")', 'data.head(3)', 'data = data.set_index("일련번호")', '"일련번호" in data.columns', 'data.loc[3]']
const idxNotes = [
  '지금은 왼쪽에 0, 1, 2… 번호가 있고 일련번호는 값 열입니다.',
  '결과로는 일련번호가 왼쪽 이름표 자리로 옮겨진 표가 나옵니다.',
  '그런데 data를 다시 보면 그대로입니다. set_index는 새 표를 돌려줄 뿐입니다.',
  '결과를 data에 다시 담아야 바뀝니다. Chapter 12의 drop과 같습니다.',
  'False · 일련번호는 이제 열이 아니라 행 이름표(index)입니다.',
  '이름표로 사람을 바로 찾습니다. 3번은 35-44세, Ukraine, 연봉 53,061달러입니다.',
]

function SetIndex() {
  const { beat, controls } = useExampleSteps(idxSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <div className="c13-row c13-index-row">
      <div className="c13-col"><span className="c13-tag">data</span><IndexTable moved={beat >= 3} dim={beat === 1} /></div>
      <div className="c13-col c13-index-side">
        {beat === 1 && <><span className="c13-tag">결과만 보임</span><IndexTable moved /></>}
        {beat === 2 && <Stat label="data" value="그대로" tone="warn" sub="다시 담지 않음" />}
        {beat === 4 && <Stat label='"일련번호" in data.columns' value="False" tone="info" />}
        {beat === 5 && <Stat label="data.loc[3]" value="35-44 · Ukraine · 53061" tone="good" />}
      </div>
    </div>
    <CodeLine code={idxCode[beat]} />
    <Note tone={beat === 2 ? 'warn' : beat >= 3 ? 'good' : 'info'}>{idxNotes[beat]}</Note>
  </div>
}

/* ---------- concept demos ---------- */

function IndexDemo({ beat }: { beat: number }) {
  return <IndexTable moved={beat >= 1} />
}

const concepts: readonly (Concept | undefined)[] = [
  { title: '데이터 분석', definition: '**데이터 분석**은 질문을 정하고, 데이터를 확인하고 정리해서, 판단에 필요한 근거를 찾는 일입니다.',
    guide: '질문 → 확인 → 정리 → 판단, 네 단계로 나아갑니다. 작은 표 하나가 네 정거장을 지나는 모습으로 봅니다. 정리 단계가 바로 전처리입니다.',
    takeaway: '분석은 계산이 아니라 **질문에 근거 있게 답하는 일**입니다.',
    captions: ['질문 → 확인 → 정리 → 판단', '정리 단계가 전처리입니다'],
    picture: beat => <AnalysisFlow active={beat === 0 ? -1 : 2} prep={beat === 1} all={beat === 0} /> },
  { title: '분석에 필요한 세 가지', definition: '데이터 분석에는 **코딩**(데이터 다루기), **통계**(비교하는 방법), **도메인 지식**(숫자가 현장에서 뜻하는 것)이 함께 필요합니다.',
    guide: '코드는 연봉 1달러도 평균에 넣어 계산합니다. 통계로 평균과 중앙값을 비교할 수 있지만, 그 값이 말이 안 된다고 알아보는 것은 도메인 지식입니다.',
    takeaway: '셋 중 하나만 있으면 놓칩니다.',
    captions: ['코딩 · 데이터를 읽고 묶는 손', '통계 · 평균과 중앙값으로 비교하기', '도메인 지식 · 연봉 1달러는 말이 안 된다'],
    picture: beat => <Knowledge upto={beat} /> },
  undefined,
  { title: '데이터 전처리', definition: '**데이터 전처리**(Data Preprocessing)는 모아 온 원본 데이터를 분석에 쓸 수 있는 상태로 정리하는 작업입니다. 빈칸(**결측치**), 유난히 크거나 작은 값(**이상치**), 말이 안 되는 값(**오류값**)을 찾아 원자료와 맞춰 보고, 근거가 있으면 고치고 없으면 분석에서 빼 둡니다(**보류**). 단위와 자료형을 맞추는 일도 전처리입니다. 분석 네 단계(질문 → 확인 → 정리 → 판단) 중 ‘정리’에 해당합니다.',
    guide: '요리로 치면 장 봐 온 재료를 손질하는 일입니다. 빠진 재료(① 결측치)를 확인하고, 유난히 큰 감자(② 이상치)는 정말 쓸 수 있는지 살피고, 상한 양파(③ 오류값)는 골라냅니다. 영수증(④ 원자료)과 맞춰 보고, 애매한 재료는 확인 중 바구니(⑤ 보류)에 두고, 손질이 끝난 재료(⑥ 분석용)로만 요리합니다. 재료가 엉망이면 레시피가 맞아도 요리가 엉망입니다.',
    takeaway: '빈칸·이상한 값은 **근거가 있으면 고치고, 근거가 없으면 보류**합니다.',
    captions: ['장 봐 온 재료 = 읽은 그대로의 원본 데이터', '① 빠진 재료 = 결측치 · ② 큰 감자 = 이상치 · ③ 상한 양파 = 오류값', '④ 영수증 = 원자료 대조 · ⑤ 확인 중 = 보류 · ⑥ 손질 끝 = 분석용'],
    picture: beat => <Kitchen labels={beat >= 1} beat={beat} /> },
  { title: '페르소나', definition: '**페르소나**(Persona)는 분석 결과를 쓸 사람을 한 명의 가상 인물로 구체적으로 그린 것입니다. 이름 · 상황 · 목표 · 고민을 적어 두면 그 사람이 실제로 묻는 질문이 분명해지고, 그 질문을 데이터로 확인할 가설로 바꿀 수 있습니다. 누구의 자료로 답할지(분석 대상)도 이때 정해집니다.',
    guide: '선물을 고를 때 “누군가에게 줄 선물”보다 “등산을 좋아하는 아버지께 드릴 선물”로 정해야 고를 것이 분명해지는 것과 같습니다. 이번 분석은 신입 개발자 지우의 질문에 답합니다.',
    takeaway: '누구의 **어떤 질문**에 답하는지 먼저 정하면, 가설과 분석 대상이 정해집니다.',
    captions: ['“모든 사람”이 아니라 한 사람을 정합니다', '이름 · 상황 · 목표 · 습관', '그 사람의 고민 → 질문 세 개', '질문 → 데이터로 확인할 가설'],
    picture: beat => <PersonaBoard beat={beat} /> },
  { title: '가설', definition: '**가설**(Hypothesis)은 데이터로 맞는지 틀린지 확인할 수 있게 적은 예상 문장입니다. 무엇을 비교해(직무별 월급) 어떤 결과가 나올지(AI/ML이 가장 많다)를 숫자로 확인할 수 있게 구체적으로 적고, 결과를 보기 **전에** 적어 둡니다.',
    guide: '결과를 본 뒤에 가설을 정하면 결과에 맞춰 질문을 바꾸게 됩니다. 그래서 지우의 질문 세 개를 가설 세 개로 먼저 적습니다. 13-6·13-7·13-8에서 하나씩 답합니다.',
    takeaway: '질문을 먼저 정하고, 결과를 본 뒤 기준을 바꾸지 않습니다.',
    captions: ['지우의 고민', '질문마다 데이터로 확인할 수 있는 문장 하나', '결과를 보기 전에 잠가 둡니다'], picture: beat => <HypoBox beat={beat} /> },
  undefined,
  { title: 'read_csv', definition: '**CSV**(Comma-Separated Values)는 표의 값을 쉼표로 나눠 글자로 적은 파일입니다. `pd.read_csv(경로, encoding=…)`는 이 파일을 행과 열이 있는 표(**DataFrame**)로 읽습니다. **encoding**은 글자를 파일에 저장한 방식(utf8, euc-kr)이라, 저장한 방식과 다르게 읽으면 한글이 깨지거나 에러가 납니다.',
    guide: '이번 자료는 파일 두 개입니다. 연봉 표(utf8)와, 같은 사람의 사용 언어·웹 프레임워크가 든 기술 표(euc-kr)입니다. 읽은 뒤에는 모양부터 봅니다.',
    takeaway: '파일마다 저장한 방식(encoding)에 맞춰 읽습니다.',
    captions: ['CSV 파일 · 쉼표로 나눈 글자', 'read_csv → 표', '모양부터 확인 · 49,191행 × 13열'], picture: beat => <ReadDemo beat={beat} /> },
  { title: 'set_index', definition: '**index**(인덱스)는 표의 행마다 붙은 이름표입니다. 처음에는 0, 1, 2… 번호가 붙습니다. `set_index("열 이름")`은 그 열의 값을 행 이름표로 옮긴 **새 표**를 돌려줍니다. 원래 표는 그대로라 다시 담아야 합니다.',
    guide: '0, 1, 2… 번호 대신 일련번호로 사람을 찾을 수 있게 됩니다. 결과는 새 표라서 다시 담아야 data가 바뀝니다.',
    takeaway: '`data = data.set_index("일련번호")` · 다시 담기',
    captions: ['왼쪽에 0, 1, 2 · 일련번호는 값 열', '일련번호 열이 행 이름표 자리로'], picture: beat => <IndexDemo beat={beat} /> },
]

/** Openers only at the start and before the three longest concepts, so the picture stays a change of pace. */
const openers: Readonly<Record<number, SceneOpener>> = {
  0: { image: present, alt: '그래프를 가리키며 설명하는 강사', title: '개발자들의 답에서 무엇을 알 수 있을까요?', lead: '오늘 다룰 자료입니다. 이 자료로 무엇이 궁금한지 하나만 떠올려 보세요.',
    facts: [['답한 개발자', '49,191명'], ['사는 나라', '177개'], ['설문', 'Stack Overflow 2025']], action: '데이터 분석 알아보기' },
  3: { image: wonder, alt: '빈칸이 있는 표를 들고 고민하는 강사', title: '이대로 계산해도 될까요?', lead: '설문에서 받은 그대로의 값입니다. 평균을 내기 전에 무엇이 문제인지 먼저 찾아보세요.',
    facts: [['연봉 빈칸', '25,244칸'], ['연봉 1달러', '28명'], ['25~34세인데 연차', '100년']], action: '정리하는 방법 보기' },
  5: { image: write, alt: '종이에 펜으로 적는 강사', title: '결과를 보기 전에 답을 적어 볼까요?', lead: '지우의 질문 세 개입니다. 내 예상을 노트에 먼저 적어 보세요.',
    facts: [['많이 받는 직무', '?'], ['언어를 더 배우면', '?'], ['AI를 매일 쓰면', '?']], action: '가설로 바꾸기' },
  7: { image: load, alt: '파일의 자료를 노트북으로 옮기는 강사', title: '두 파일을 같은 방법으로 읽어도 될까요?', lead: '같은 사람들의 자료가 파일 두 개로 나뉘어 있습니다. 저장한 방식이 서로 다릅니다.',
    facts: [['연봉 표', 'utf8'], ['기술 표', 'euc-kr']], action: '읽는 방법 보기' },
}

export function startIntros(scenes: readonly ChapterScene[]) {
  return concepts.map((concept, index) => concept && {
    opener: openers[index],
    content: <FitScene key={index} min={0.7} probe><ConceptDemo concept={concept} /></FitScene>,
    guide: { title: scenes[index].title, paragraphs: [concept.guide], takeaway: concept.takeaway },
  })
}

export function StartScene({ step }: { step: number }) {
  return [<AnalysisSteps />, <KnowledgeSteps />, <LowestPay />, <Terms />, <Persona />, <Hypotheses />, <SixMap />, <ReadFiles />, <SetIndex />][step]
}
