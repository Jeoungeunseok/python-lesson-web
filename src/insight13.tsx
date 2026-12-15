import { useState, type ReactNode } from 'react'
import type { ChapterScene } from './IntroLesson'
import { FitScene, Note } from './flow'
import { useExampleSteps } from './parts'
import { ConceptDemo, type Concept } from './matplotlib12'
import { CodeLine, Stat, Swap, sixParts13 } from './data13'
import { HBars } from './start13'
import { Ruler } from './langcount13'

/* Lecture 13 · chapter 13-9: put the results together. Re-run the numbers of the three hypotheses,
   one summary table (verdict · evidence · limit) plus the cleaning decisions, write an insight
   (result + evidence + limit) and spot the sentences that must not be said, an optional persona
   (a made-up developer in Germany, where there are 2,116 respondents; Korea's 38 stay a limit),
   and the six parts of 13-1 once more. Values: pandas 2.2.3 (notebooks-src/lecture13/values.py). */

/* ---------- 1. gather the results again ---------- */

const jobMini = [{ label: '1 임원', value: 1989 }, { label: '2 엔지니어링 매니저', value: 1819 }, { label: '8 AI/ML', value: 1399 }, { label: '25 학생', value: 283 }]
const fwMini = [{ label: '1 Ruby on Rails', value: 1467 }, { label: '4 없음', value: 1192 }, { label: '13 FastAPI', value: 1122 }, { label: '29 Laravel', value: 802 }]

/** One result panel: which hypothesis, its little picture and the printed lines. */
function Panel({ no, chapter, on, out, children }: { no: number; chapter: string; on: boolean; out: string; children: ReactNode }) {
  return <section className="c13-in-panel" data-on={on || undefined}>
    <header><span className="c13-tag">가설 {no}</span><small>{chapter}</small></header>
    <div className="c13-in-panel-pic">{children}</div>
    <pre className="c13-in-out">{on ? out : ' '}</pre>
  </section>
}

function Board({ upto }: { upto: number }) {
  return <div className="c13-in-board">
    <Panel no={1} chapter="13-6 직무" on={upto >= 1} out={'1위: Senior executive … 1989\nAI/ML: 8 위 1399'}>
      <HBars small unit="만" max={1989} mark={[2]} blank={upto < 1} rows={jobMini.map(r => ({ ...r, value: upto >= 1 ? r.value : 0 }))} />
    </Panel>
    <Panel no={2} chapter="13-7 언어 수" on={upto >= 2} out={'언어: 0.03 / 연차: 0.3'}>
      <Ruler marks={upto >= 2 ? [{ value: 0.03, label: '언어 0.03', tone: 'hot' }, { value: 0.3, label: '연차 0.30' }] : []} />
    </Panel>
    <Panel no={3} chapter="13-8 웹 프레임워크" on={upto >= 3} out={'1위: Ruby on Rails\nFastAPI: 13 위 / 없음: 1192'}>
      <HBars small unit="만" max={1467} mark={[1, 2]} blank={upto < 3} rows={fwMini.map(r => ({ ...r, value: upto >= 3 ? r.value : 0 }))} />
    </Panel>
  </div>
}

/** Concept: three small pictures from three chapters run again and slide into one board. */
function Gather({ beat }: { beat: number }) {
  const items = [['13-6', 'bars'], ['13-7', 'ruler'], ['13-8', 'bars2']] as const
  const scattered = [[0, 0], [190, 84], [380, 12]], lined = [[0, 64], [190, 64], [380, 64]]
  return <div className="c13-in-gather" data-beat={beat}>
    <span className="c13-in-frame">종합 판</span>
    {items.map(([chapter, kind], i) => {
      const [x, y] = beat >= 2 ? lined[i] : scattered[i]
      return <div key={chapter} className="c13-in-chip" style={{ left: x, top: y, transitionDelay: `${i * 0.12}s` }}>
        <small>{chapter}</small>
        <svg viewBox="0 0 120 60" aria-hidden="true">{kind === 'ruler'
          ? <><rect x="6" y="34" width="108" height="6" rx="3" className="c13-in-track" /><path d="M62 18V46" className="c13-in-needle" /><path d="M78 18V46" className="c13-in-needle2" /></>
          : [44, 36, 28, 12].map((w, j) => <rect key={j} x="6" y={6 + j * 13} width={kind === 'bars' ? w * 2.3 : [92, 74, 70, 50][j]} height="9" rx="3" className={(kind === 'bars' ? j === 2 : j === 2 || j === 1) ? 'c13-in-hot' : 'c13-in-bar'} />)}</svg>
        <b data-on={beat >= 1 || undefined}>▶ {['1,399만 · 8위', '0.03', '13위'][i]}</b>
      </div>
    })}
  </div>
}

const gatherSteps = ['가설 1', '가설 2', '가설 3'] as const
const gatherCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'print("AI/ML:", list(job.index).index("AI/ML engineer") + 1, "위", round(job.loc["AI/ML engineer", "mean"] / 10000))',
  'print("언어:", round(clean["언어개수"].corr(clean["월급"]), 2), "/ 연차:", round(clean["연차"].corr(clean["월급"]), 2))', 'print("FastAPI:", list(top.index).index("FastAPI") + 1, "위 / 없음:", round(top.loc["없음", "mean"] / 10000))']
const gatherNotes = ['13-6 ~ 13-8에서 만든 표(job, clean, top)로 세 가설의 숫자를 다시 출력합니다.',
  '가설 1: 1위는 임원 1,989만 원, AI/ML 엔지니어는 8위 1,399만 원입니다.',
  '가설 2: 언어 수–월급 0.03, 연차–월급 0.30입니다.',
  '가설 3: 1위는 Ruby on Rails, FastAPI는 13위, "없음"은 1,192만 원입니다. 숫자를 옮겨 적지 않고 다시 실행했으므로 처리 방법이 바뀌면 함께 바뀝니다.'] as const

function GatherBoard() {
  const { beat, controls } = useExampleSteps(gatherSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Board upto={beat} />
    <CodeLine code={gatherCode[beat]} />
    <Note tone="info">{gatherNotes[beat]}</Note>
  </div>
}

/* ---------- 2. summary table and cleaning decisions ---------- */

/** Concept: a recipe card — the cleaning steps written next to the dish let someone else make the same one. */
function Recipe({ beat }: { beat: number }) {
  const lines = ['한국 이름 두 개를 하나로', '근거 있는 연봉 17칸만 채움', '나이보다 긴 연차 53칸 보류', '믿기 어려운 연봉 26,014행 보류']
  return <div className="c13-in-recipe" data-beat={beat}>
    <div className="c13-in-card">
      <b>분석 레시피</b>
      <p><span className="c13-tag">재료</span>설문 응답 49,191명</p>
      <ol>{lines.map((line, i) => <li key={line} style={{ transitionDelay: `${i * 0.15}s` }}>{line}</li>)}</ol>
      <p className="c13-in-dish"><span className="c13-tag">결과</span>분석용 23,177명</p>
    </div>
    <div className="c13-in-copy">
      <svg viewBox="0 0 40 46" aria-hidden="true"><circle cx="20" cy="12" r="9" /><path d="M4 44c1-10 8-16 16-16s15 6 16 16z" /></svg>
      <span>같은 레시피로<br />다시 하면 <b>23,177명</b></span>
    </div>
  </div>
}

const verdicts = [
  { no: 1, claim: '직무에 따라 월급이 다르고, AI/ML이 가장 많이 받는다', stamp: '일부 지지', why: '직무 25종 평균 차이, AI/ML 8위 1,399만', limit: '나라가 더 큰 요인(같은 직무도 9배)' },
  { no: 2, claim: '언어가 많을수록 월급이 많다', stamp: '반대', why: '언어 수–월급 상관계수 0.03', limit: '언어 개수는 숙련도가 아님' },
  { no: 3, claim: '월급이 높은 웹 프레임워크가 있다', stamp: '보류', why: 'FastAPI 13위 1,122만, 없음 1,192만', limit: '연차 · 나라가 섞인 결과' },
] as const

const decisions = [['13-2', '한국 이름 통합', '38 → 86명', 'replace'], ['13-3', 'USD 원래금액으로 채움', '17칸', 'fillna(Series)'], ['13-3', 'AI사용 빈칸', '15,471', '"무응답"'],
  ['13-4', '나이보다 긴 연차', '53칸', '칸만 보류'], ['13-4', '판단할 수 없는 연차', '5명', '기록'], ['13-4', '연봉 보류', '26,014행', '분석에서 제외']] as const

function SummaryRows({ beat }: { beat: number }) {
  return <div className="c13-in-sum">
    <table className="out-table c13-table">
      <thead><tr><th>가설</th><th>판단</th><th>근거</th><th>한계</th></tr></thead>
      <tbody>{verdicts.map((v, i) => <tr key={v.no}>
        <th><span className="c13-tag">가설 {v.no}</span><small>{v.claim}</small></th>
        <td><b className="c13-in-stamp" data-on={beat >= 1 || undefined} data-v={v.stamp} style={{ animationDelay: `${i * 0.25}s` }}>{beat >= 1 ? v.stamp : '?'}</b></td>
        <td>{beat >= 2 ? v.why : ''}</td><td>{beat >= 2 ? v.limit : ''}</td>
      </tr>)}</tbody>
    </table>
    <p className="c13-in-common" data-on={beat >= 2 || undefined}><b>공통 한계</b> 응답자는 Stack Overflow 설문에 스스로 답한 사람들입니다(응답자 편향).</p>
  </div>
}

function Pipeline() {
  return <ol className="c13-in-pipe">{decisions.map(([chapter, what, n, how], i) => <li key={what} style={{ animationDelay: `${i * 0.12}s` }}>
    <small>{chapter}</small><b>{what}</b><em>{n}</em><code>{how}</code>
  </li>)}</ol>
}

const sumSteps = ['판단 찍기', '근거 · 한계', '전처리 판단'] as const
const sumCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'summary = pd.DataFrame({"판단": [...], "근거": [...], "한계": [...]}, index=[...])', 'print(summary)', 'print(decisions)']
const sumNotes = ['세 가설의 판단 · 근거 · 한계를 한 표로 모읍니다.',
  '가설 1은 일부 지지, 가설 2는 반대, 가설 3은 보류입니다.',
  '판단마다 근거와 한계를 붙입니다. 모든 판단에는 응답자 편향이라는 공통 한계가 있습니다.',
  '어떤 전처리를 했는지도 표로 남깁니다. 다른 사람이 같은 자료로 같은 결과를 다시 낼 수 있게 하는 기록입니다. 13-1에서 적은 내 예상과도 비교해 보세요.'] as const

function SummaryTable() {
  const { beat, controls } = useExampleSteps(sumSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat >= 3 ? 1 : 0}>
      {[<SummaryRows key="0" beat={beat} />, <Pipeline key="1" />]}
    </Swap>
    <CodeLine code={sumCode[beat]} />
    <Note tone="info">{sumNotes[beat]}</Note>
  </div>
}

/* ---------- 3. insight ---------- */

const pieces = [['결과', '직무별 평균 월급은 임원이 가장 높았고 AI/ML 엔지니어는 8위였다'], ['근거', 'Stack Overflow 2025 분석용 23,177명'], ['한계', '같은 직무도 나라에 따라 9배 가까이 달랐다']] as const

/** Concept: three pieces slide together and become one sentence. */
function Puzzle({ beat }: { beat: number }) {
  return <div className="c13-in-puzzle" data-beat={beat}>
    <div className="c13-in-pieces">{pieces.map(([kind], i) => <span key={kind} data-k={i} style={{ transitionDelay: `${i * 0.1}s` }}>{kind}</span>)}</div>
    <p className="c13-in-sentence">"이 설문({pieces[1][1]})에서 <mark data-k="0">{pieces[0][1]}</mark>. 다만 <mark data-k="2">{pieces[2][1]}</mark>."</p>
  </div>
}

const slots = [
  { kind: '결과', options: [['언어 수와 월급은 거의 관계가 없었다', true, '데이터가 보여 준 것만 말합니다'], ['언어를 많이 배우면 월급이 오른다', false, '원인으로 말했습니다']] },
  { kind: '근거', options: [['분석용 23,177명에서 상관계수 0.03', true, '숫자와 범위를 밝혔습니다'], ['내 주변 개발자들도 그렇다', false, '분석한 데이터 밖의 이야기입니다']] },
  { kind: '한계', options: [['Stack Overflow 응답자이고, 언어 개수는 숙련도가 아니다', true, '말할 수 없는 것을 밝혔습니다'], ['한계 없음', false, '모든 결과에는 한계가 있습니다']] },
] as const

function Builder() {
  const [picks, setPicks] = useState<(number | null)[]>([null, null, null])
  const done = picks.every(p => p !== null)
  return <div className="c13-in-build">
    {slots.map((slot, i) => <div key={slot.kind} className="c13-in-slot" data-k={i}>
      <span className="c13-in-slot-kind">{slot.kind}</span>
      <span className="c13-in-slot-opts">{slot.options.map(([text, ok, why], j) => <button key={j} type="button" className="quiet" aria-pressed={picks[i] === j}
        data-ok={picks[i] === j ? (ok ? 'y' : 'n') : undefined} title={why} onClick={() => setPicks(cur => cur.map((p, k) => k === i ? j : p))}>{text}</button>)}</span>
      <small className="c13-in-slot-why" data-shown={picks[i] !== null || undefined}>{picks[i] !== null ? (slot.options[picks[i]!][1] ? '✓ ' : '✗ ') + slot.options[picks[i]!][2] : '—'}</small>
    </div>)}
    <p className="c13-in-made" data-on={done || undefined}>{done ? `"${slots.map((s, i) => s.options[picks[i]!][0]).join(' · ')}"` : ' '}</p>
  </div>
}

const sayings = [['ⓐ', 'FastAPI를 배우면 월급이 오른다.', false, '원인으로 말했습니다. 함께 나타난 것은 원인이 아닙니다.'],
  ['ⓑ', '이 설문에서 FastAPI 사용자의 평균 월급은 300줄 이상 29종 중 13위였다.', true, '범위(이 설문, 300줄 이상)를 밝혀 말할 수 있습니다.'],
  ['ⓒ', '한국 개발자의 평균 월급은 805만 원이다.', false, '38명뿐이고 Stack Overflow 응답자라 한국 개발자 전체가 아닙니다.']] as const

function Sayings() {
  const [picks, setPicks] = useState<(boolean | null)[]>([null, null, null])
  return <div className="c13-in-say">
    {sayings.map(([mark, text, ok, why], i) => <div key={mark} className="c13-in-say-row" data-shown={picks[i] !== null || undefined}>
      <span className="c13-in-say-mark">{mark}</span>
      <p>{text}</p>
      <span className="c13-jp-piece-btns">{[['말해도 됨', true], ['말하면 안 됨', false]].map(([label, val]) => <button key={String(label)} type="button" className="quiet"
        aria-pressed={picks[i] === val} data-right={picks[i] !== null && val === ok || undefined} onClick={() => setPicks(cur => cur.map((p, k) => k === i ? val as boolean : p))}>{label as string}</button>)}</span>
      <small data-tone={ok ? 'good' : 'bad'}>{ok ? '✓ 말해도 됨' : '✗ 말하면 안 됨'} — {why}</small>
    </div>)}
  </div>
}

const insightSteps = ['문장 만들기', '말하면 안 되는 문장'] as const
const insightCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', '# ✍️ 가설 2 인사이트: 결과 + 근거 + 한계', '# ✍️ 말하면 안 되는 문장과 이유']
const insightNotes = ['가설 2로 인사이트 한 문장을 만들어 봅니다.',
  '칸마다 조각을 하나씩 고르세요. 고르면 그 조각이 왜 맞는지, 왜 안 되는지가 나옵니다.',
  '문장마다 말해도 되는지 골라 보세요. 원인으로 말하거나 범위를 넘으면 말하면 안 되는 문장입니다.'] as const

function InsightWriting() {
  const { beat, controls } = useExampleSteps(insightSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat >= 2 ? 1 : 0}>
      {[<div key="0" className="c13-in-wait" data-on={beat >= 1 || undefined}><Builder /></div>, <Sayings key="1" />]}
    </Swap>
    <CodeLine code={insightCode[beat]} />
    <Note tone="info">{insightNotes[beat]}</Note>
  </div>
}

/* ---------- 4. (optional) persona and journey ---------- */

/** Concept: many dots, a group of similar people lights up, one dot becomes a person card. */
function Crowd({ beat }: { beat: number }) {
  return <div className="c13-in-crowd" data-beat={beat}>
    <span className="c13-in-dots">{Array.from({ length: 96 }, (_, i) => <i key={i} data-g={[13, 14, 27, 28, 29, 42, 43].includes(i) || undefined} data-one={i === 28 || undefined} />)}</span>
    <span className="c13-in-arrow">→</span>
    <div className="c13-in-person"><Avatar /><b>레나</b><small>가상 인물</small></div>
  </div>
}

function Avatar() {
  return <svg className="c13-in-avatar" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" /><circle cx="32" cy="25" r="11" className="c13-in-face" /><path d="M12 56c3-11 11-17 20-17s17 6 20 17" className="c13-in-face" /></svg>
}

const fields = [['이름', '레나 (가상 인물)'], ['직무 · 나라 · 연차', '백엔드 개발자 · 독일 · 3년 차'], ['쓰는 것', 'FastAPI, Spring Boot'], ['고민', '"프레임워크를 바꾸면 월급이 오를까?"']] as const

function PersonaCard({ filled }: { filled: boolean }) {
  return <div className="c13-in-pcard">
    <Avatar />
    <dl>{fields.map(([k, v], i) => <div key={k} style={{ transitionDelay: `${i * 0.15}s` }} data-on={filled || undefined}><dt>{k}</dt><dd>{filled ? v : '____'}</dd></div>)}</dl>
    <p className="c13-in-kr"><span className="c13-tag">한국은?</span>응답자 38명이라 같은 카드를 만들 근거가 부족합니다 → 판단 보류</p>
  </div>
}

function Evidence() {
  return <div className="c13-in-evid">
    <span className="c13-tag">독일 2,116명에서 찾은 근거</span>
    <div className="c13-in-range"><small>연차 구간별 평균 월급</small><span><i style={{ left: `${431 / 1400 * 100}%`, width: `${(1303 - 431) / 1400 * 100}%` }} /></span><b>431만 → 1,303만 (약 3배)</b></div>
    <div className="c13-in-range"><small>프레임워크별 평균 월급</small><span><i data-k="fw" style={{ left: `${902 / 1400 * 100}%`, width: `${(1279 - 902) / 1400 * 100}%` }} /></span><b>902만 → 1,279만 (약 1.4배)</b></div>
    <Stat label="독일 안 FastAPI" value="26종 중 5위" sub="1,108만 원 · 206줄" />
    <Stat label="독일 백엔드 2-4년 차" value="39명" sub="평균 740만 원" />
  </div>
}

const journey = [['검색', '"FastAPI 쓰면 월급이 높을까?"', 50], ['비교', '독일 안에서 FastAPI 5위, 1위와 171만 원 차이', 30], ['깨달음', '연차 차이(약 3배)가 프레임워크 차이(약 1.4배)보다 크다', 70], ['계획', '프레임워크보다 경험을 쌓고, 근거와 한계를 함께 본다', 88]] as const

function Journey() {
  const W = 440, pts = journey.map(([, , mood], i) => [40 + i * 120, 90 - mood * 0.8])
  return <div className="c13-in-journey">
    <svg viewBox={`0 0 ${W} 100`} aria-hidden="true">
      <path d={`M${pts.map(p => p.join(' ')).join(' L')}`} className="c13-in-mood" />
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="6" className="c13-in-mood-dot" />)}
    </svg>
    <ol>{journey.map(([stage, thought]) => <li key={stage}><b>{stage}</b><small>{thought}</small></li>)}</ol>
  </div>
}

const personaSteps = ['카드 채우기', '근거 숫자', '고객 여정'] as const
const personaCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', '# ✍️ 이름 / 직무 · 나라 · 연차 / 쓰는 프레임워크 / 고민', 'de = merged[merged["거주국"] == "Germany"]', '# ✍️ 검색 → 비교 → 깨달음 → 계획']
const personaNotes = ['분석 결과로 가상의 사용자 한 명을 만들어 봅니다. 응답자가 많은 독일(2,116명)에서 고릅니다.',
  '카드의 칸을 채웁니다. 실제 인물이 아니라 데이터의 조건을 닮게 만든 가상 인물입니다.',
  '고민에 답할 근거를 독일 데이터에서 찾습니다. 프레임워크보다 연차에 따른 차이가 훨씬 큽니다.',
  '레나가 고민을 풀어 가는 단계와 그때의 생각을 그립니다. 선이 위로 갈수록 마음이 놓이는 단계입니다.'] as const

function PersonaJourney() {
  const { beat, controls } = useExampleSteps(personaSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <div className="c13-in-persona">
      <PersonaCard filled={beat >= 1} />
      <Swap show={beat >= 3 ? 1 : 0}>
        {[<div key="0" className="c13-in-wait" data-on={beat >= 2 || undefined}><Evidence /></div>, <Journey key="1" />]}
      </Swap>
    </div>
    <CodeLine code={personaCode[beat]} />
    <Note tone="info">{personaNotes[beat]}</Note>
  </div>
}

/* ---------- 5. the six parts again ---------- */

const sixValues = [['49,191행', '한국 이름 두 개 → 86명'], ['17칸', 'USD 원래금액으로 채움'], ['53 · 26,014', '연차 칸 · 연봉 행 보류 → 23,177행'], ['1,144만 원', '월급 평균'], ['25개 · 1,399만', '직무 수 · AI/ML 8위'], ['0.03', '언어 수–월급']] as const
const sixMore = [
  ['열 이름 대응표, describe · value_counts', '한국 이름 두 개 합치기'],
  ['빈칸 행 직접 보기', '평균으로 채우면 생기는 문제', 'AI사용 "무응답" 범주'],
  ['IQR 박스플롯과 경계', '판단 못 한 5명 기록', '기준 바꿔 보기'],
  ['환율 1,458원 고정', '나라별 평균과 중앙값'],
  ['pivot_table · crosstab', '심슨의 역설', '가설 판단 도장'],
  ['처리 방법 비교(0.30 → 0.07)', 'split · explode · merge와 "없음"'],
] as const

function SixAgain() {
  const { beat, controls } = useExampleSteps(['① ~ ②', '③ ~ ④', '⑤ ~ ⑥'] as const)
  const [pick, setPick] = useState<number | null>(null)
  const lit = beat * 2
  return <div className="flow-stack c13-scene">
    {controls}
    <div className="c13-in-six">
      {sixParts13.map((part, i) => <button key={part.no} type="button" className="c13-in-six-tile" data-lit={i < lit || undefined} aria-pressed={pick === i}
        disabled={i >= lit} onClick={() => setPick(i)}>
        <span className="c13-in-six-no">{i < lit ? '✓' : part.no}</span>
        <b>{part.name}</b><small>{part.where} · {part.code}</small>
        <em>{i < lit ? sixValues[i][0] : '?'}</em><small>{i < lit ? sixValues[i][1] : ' '}</small>
      </button>)}
    </div>
    <div className="c13-in-more">{pick !== null && pick < lit
      ? <><span className="c13-tag">{sixParts13[pick].no} 전체 과정에서 더 한 일</span><ul>{sixMore[pick].map(t => <li key={t}>{t}</li>)}</ul></>
      : <p>{lit >= 6 ? '칸을 누르면 미리 보기 뒤에서 더 한 일이 펼쳐집니다.' : ' '}</p>}</div>
    <p className="c13-in-done" data-on={lit >= 6 || undefined}>강의 13 완료 — 13-1 미리 보기와 같은 값이 나왔습니다</p>
    <Note tone={lit >= 6 ? 'good' : 'info'}>{['13-1에서 본 여섯 칸을 다시 켭니다. 칸마다 미리 보기의 확인 값이 다시 나옵니다.', '읽고 확인 49,191행과 근거 있게 채운 17칸입니다.', '보류한 연차 53칸 · 연봉 26,014행, 월급 평균 1,144만 원입니다.', '직무 25개 · AI/ML 1,399만 원, 언어 수–월급 0.03까지 13-1과 같은 값입니다. 칸을 눌러 더 한 일을 확인해 보세요.'][beat]}</Note>
  </div>
}

/* ---------- intros ---------- */

const concepts: readonly (Concept | undefined)[] = [
  { title: '결과 다시 모으기', definition: '각 가설의 숫자를 화면이나 기억에서 옮겨 적지 않고, **같은 코드를 다시 실행해** 한곳에 출력합니다. 처리 방법이 바뀌면 숫자도 함께 바뀝니다.',
    guide: '가계부 합계를 머릿속으로 더하지 않고 엑셀 수식으로 다시 구하는 것과 같습니다. 숫자가 바뀌면 합계도 따라 바뀝니다.',
    takeaway: '결과 숫자는 **코드로 다시 꺼냅니다**.',
    captions: ['13-6 · 13-7 · 13-8에서 본 결과', '셀을 다시 실행해 숫자를 꺼냄', '한 판에 모으면 비교가 됩니다'], picture: beat => <Gather beat={beat} /> },
  { title: '종합 표', definition: '**종합 표**는 가설마다 판단 · 근거 · 한계를 한 줄씩 모은 표입니다. 어떤 전처리를 했는지도 함께 적습니다. **전처리 판단도 결과의 일부**입니다.',
    guide: '같은 재료라도 손질 방법을 레시피에 적어 두어야 다른 사람이 같은 맛을 다시 낼 수 있습니다.',
    takeaway: '판단 옆에 **근거 · 한계 · 전처리**를 함께 남깁니다.',
    captions: ['결과 옆에 레시피 카드', '손질 방법(전처리 판단)을 적음', '다른 사람도 같은 결과를 냄'], picture: beat => <Recipe beat={beat} /> },
  { title: '인사이트', definition: '**인사이트**는 결과에 근거와 한계를 붙인 한 문장입니다. 근거는 숫자와 범위(누구를 몇 명 보았는지), 한계는 이 결과로 말할 수 없는 것입니다.',
    guide: '일기예보가 "내일 서울 비 올 확률 70%"처럼 숫자와 지역을 함께 말하는 것과 같습니다.',
    takeaway: '인사이트 = **결과 + 근거 + 한계**',
    captions: ['결과 · 근거 · 한계 세 조각', '조각을 이어 붙이면', '말할 수 있는 한 문장'], picture: beat => <Puzzle beat={beat} /> },
  { title: '페르소나와 고객 여정', definition: '**페르소나**는 분석 결과를 바탕으로 만든 가상의 사용자 한 명입니다. **고객 여정**은 그 사람이 목표에 닿기까지 거치는 단계와 그때의 생각을 그린 것입니다.',
    guide: '숫자 표를 그대로 보여 주기보다 "이런 사람이 이런 고민을 한다"로 바꾸면 기획 회의에서 이야기하기 쉽습니다.',
    takeaway: '페르소나도 **근거 숫자와 한계**를 함께 적습니다.',
    captions: ['23,177명의 점', '독일 · 백엔드 · 2-4년 차 39명', '한 사람의 이야기로 — 레나(가상 인물)'], picture: beat => <Crowd beat={beat} /> },
  undefined,
]

export function insightIntros(scenes: readonly ChapterScene[]) {
  return concepts.map((concept, index) => concept && {
    content: <FitScene key={index} min={0.7} probe><ConceptDemo concept={concept} /></FitScene>,
    guide: { title: scenes[index].title, paragraphs: [concept.guide], takeaway: concept.takeaway },
  })
}

export function InsightScene({ step }: { step: number }) {
  return [<GatherBoard />, <SummaryTable />, <InsightWriting />, <PersonaJourney />, <SixAgain />][step]
}
