import { useState, type ReactNode } from 'react'
import type { ChapterScene } from './IntroLesson'
import { CodeWindow, FitScene, Note } from './flow'
import { useExampleSteps } from './parts'
import { ConceptDemo, type Concept } from './matplotlib12'
import { CodeLine, Swap, persona13, previewCode, previewParts, sixParts13 } from './data13'
import { HBars } from './start13'
import { Ruler } from './langcount13'

/* Lecture 13 · chapter 13-9: put the results together. Re-run the numbers of the three hypotheses,
   one summary table (verdict · evidence · limit) plus the cleaning decisions, write an insight
   (result + evidence + limit) and spot the sentences that must not be said, answer the persona 지우
   of 13-1 with a customer journey (Korea's 28 people stay a limit), and the six parts of 13-1 once
   more with the whole code in large type. Values: pandas 2.2.3 (notebooks-src/lecture13/values.py). */

/* ---------- 1. gather the results again ---------- */

const jobMini = [{ label: '1 임원', value: 1917 }, { label: '2 엔지니어링 매니저', value: 1839 }, { label: '5 AI/ML', value: 1430 }, { label: '16 프론트엔드', value: 971 }]
const aiMini = [{ label: '전체 · 매일', value: 1145 }, { label: '전체 · 안 씀', value: 1247 }, { label: '미국 · 매일', value: 2174 }, { label: '미국 · 안 씀', value: 1940 }]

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
    <Panel no={1} chapter="13-6 직무" on={upto >= 1} out={'1위: Senior executive … 1917\nAI/ML: 5 위 1430'}>
      <HBars small unit="만" max={1917} mark={[2]} blank={upto < 1} rows={jobMini.map(r => ({ ...r, value: upto >= 1 ? r.value : 0 }))} />
    </Panel>
    <Panel no={2} chapter="13-7 언어 수" on={upto >= 2} out={'언어: 0.05 / 연차: 0.3'}>
      <Ruler marks={upto >= 2 ? [{ value: 0.05, label: '언어 0.05', tone: 'hot' }, { value: 0.3, label: '연차 0.30' }] : []} />
    </Panel>
    <Panel no={3} chapter="13-8 AI 사용" on={upto >= 3} out={'전체 매일: 1145 / 안 씀: 1247\n미국 매일: 2174 / 안 씀: 1940'}>
      <HBars small unit="만" max={2174} mark={[0, 2]} blank={upto < 3} rows={aiMini.map(r => ({ ...r, value: upto >= 3 ? r.value : 0 }))} />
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
        <b data-on={beat >= 1 || undefined}>▶ {['1,430만 · 5위', '0.05', '나라마다 뒤집힘'][i]}</b>
      </div>
    })}
  </div>
}

const gatherSteps = ['가설 1', '가설 2', '가설 3'] as const
const gatherCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'print("AI/ML:", list(job.index).index("AI/ML engineer") + 1, "위", round(job.loc["AI/ML engineer", "mean"] / 10000))',
  'print("언어:", round(merged["언어개수"].corr(merged["월급"]), 2), "/ 연차:", round(merged["연차"].corr(merged["월급"]), 2))', 'print("전체 매일:", round(ai[daily] / 10000), "/ 안 씀:", round(ai[never] / 10000))']
const gatherNotes = ['13-6 ~ 13-8에서 만든 표(job, merged, ai)로 세 가설의 숫자를 다시 출력합니다.',
  '가설 1: 1위는 임원 1,917만 원, AI/ML 엔지니어는 5위 1,430만 원입니다.',
  '가설 2: 언어 수–월급 0.05, 연차–월급 0.30입니다.',
  '가설 3: 전체로는 매일 1,145만 원 < 안 씀 1,247만 원, 미국 안에서는 2,174만 원 > 1,940만 원입니다. 숫자를 옮겨 적지 않고 다시 실행했으므로 처리 방법이 바뀌면 함께 바뀝니다.'] as const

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
  const lines = ['한국 이름 두 개를 하나로', '근거 있는 연봉 17칸만 채움', '개발자로 일하는 사람만 분석 대상', '믿기 어려운 연봉 453행 보류']
  return <div className="c13-in-recipe" data-beat={beat}>
    <div className="c13-in-card">
      <b>분석 레시피</b>
      <p><span className="c13-tag">재료</span>설문 응답 49,191명</p>
      <ol>{lines.map((line, i) => <li key={line} style={{ transitionDelay: `${i * 0.15}s` }}>{line}</li>)}</ol>
      <p className="c13-in-dish"><span className="c13-tag">결과</span>분석용 19,024명</p>
    </div>
    <div className="c13-in-copy">
      <svg viewBox="0 0 40 46" aria-hidden="true"><circle cx="20" cy="12" r="9" /><path d="M4 44c1-10 8-16 16-16s15 6 16 16z" /></svg>
      <span>같은 레시피로<br />다시 하면 <b>19,024명</b></span>
    </div>
  </div>
}

const verdicts = [
  { no: 1, claim: '직무에 따라 월급이 다르고, AI/ML이 가장 많이 받는다', stamp: '일부 지지', why: '직무 16종 평균 차이, AI/ML 5위 1,430만', limit: '나라가 더 큰 요인(같은 직무도 9배)' },
  { no: 2, claim: '언어가 많을수록 월급이 많다', stamp: '반대', why: '언어 수–월급 상관계수 0.05', limit: '언어 개수는 숙련도가 아님' },
  { no: 3, claim: 'AI 도구를 매일 쓰면 월급이 많다', stamp: '보류', why: '전체는 매일이 낮고, 여섯 나라 안에서는 모두 매일이 높음', limit: '함께 나타날 뿐 원인은 모름' },
] as const

const decisions = [['13-2', '한국 이름 통합', '38 → 86명', 'replace'], ['13-3', 'USD 원래금액으로 채움', '17칸', 'fillna(Series)'], ['13-3', 'AI사용 빈칸', '15,471', '"무응답"'],
  ['13-4', '나이보다 긴 연차', '53칸', '칸만 보류'], ['13-4', '분석 대상', '19,477명', '고용 + 직업 개발자'], ['13-4', '연봉 보류', '453명', '분석에서 제외']] as const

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
  return <div className="c13-in-pipewrap">
    <ol className="c13-in-pipe">{decisions.map(([chapter, what, n, how], i) => <li key={what} style={{ animationDelay: `${i * 0.12}s` }}>
      <small>{chapter}</small><b>{what}</b><em>{n}</em><code>{how}</code>
    </li>)}</ol>
    <p className="c13-in-common" data-on><b>민감도</b> 연봉 아래 기준을 100 · 5,000 · 10,000달러로 바꿔도 세 판단이 같습니다(AI/ML 4 ~ 6위 · 언어 수 0.04 ~ 0.05 · AI 사용 전체는 매일이 낮음). 그래서 1,000달러를 그대로 씁니다.</p>
  </div>
}

const sumSteps = ['판단 찍기', '근거 · 한계', '전처리 판단'] as const
const sumCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'summary = pd.DataFrame({"판단": [...], "근거": [...], "한계": [...]}, index=[...])', 'print(summary)', 'print(decisions)']
const sumNotes = ['세 가설의 판단 · 근거 · 한계를 한 표로 모읍니다.',
  '가설 1은 일부 지지, 가설 2는 반대, 가설 3은 보류입니다.',
  '판단마다 근거와 한계를 붙입니다. 모든 판단에는 응답자 편향이라는 공통 한계가 있습니다.',
  '어떤 전처리를 했는지도 표로 남깁니다. 다른 사람이 같은 자료로 같은 결과를 다시 낼 수 있게 하는 기록입니다. 13-4에서 바꿔 본 연봉 기준도 판단이 같았다는 근거와 함께 적습니다. 13-1에서 적은 내 예상과도 비교해 보세요.'] as const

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

const pieces = [['결과', '직무별 평균 월급은 임원이 가장 높았고 AI/ML 엔지니어는 5위였다'], ['근거', 'Stack Overflow 2025 분석용 19,024명'], ['한계', '같은 직무도 나라에 따라 9배 가까이 달랐다']] as const

/** Concept: three pieces slide together and become one sentence. */
function Puzzle({ beat }: { beat: number }) {
  return <div className="c13-in-puzzle" data-beat={beat}>
    <div className="c13-in-pieces">{pieces.map(([kind], i) => <span key={kind} data-k={i} style={{ transitionDelay: `${i * 0.1}s` }}>{kind}</span>)}</div>
    <p className="c13-in-sentence">"이 설문({pieces[1][1]})에서 <mark data-k="0">{pieces[0][1]}</mark>. 다만 <mark data-k="2">{pieces[2][1]}</mark>."</p>
  </div>
}

const slots = [
  { kind: '결과', options: [['언어 수와 월급은 거의 관계가 없었다', true, '데이터가 보여 준 것만 말합니다'], ['언어를 많이 배우면 월급이 오른다', false, '원인으로 말했습니다']] },
  { kind: '근거', options: [['분석용 19,024명에서 상관계수 0.05', true, '숫자와 범위를 밝혔습니다'], ['내 주변 개발자들도 그렇다', false, '분석한 데이터 밖의 이야기입니다']] },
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

const sayings = [['ⓐ', 'AI 도구를 매일 쓰면 월급이 오른다.', false, '원인으로 말했습니다. 함께 나타난 것은 원인이 아닙니다.'],
  ['ⓑ', '이 설문의 미국 응답자 중에서는 AI를 매일 쓰는 개발자의 평균 월급이 더 높았다.', true, '범위(이 설문, 미국)를 밝혀 말할 수 있습니다.'],
  ['ⓒ', '한국 개발자의 평균 월급은 721만 원이다.', false, '28명뿐이고 Stack Overflow 응답자라 한국 개발자 전체가 아닙니다.']] as const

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

/* ---------- 4. answer 지우 with a customer journey ---------- */

/** Concept: many dots, a group of similar people lights up, one dot becomes a person card. */
function Crowd({ beat }: { beat: number }) {
  return <div className="c13-in-crowd" data-beat={beat}>
    <span className="c13-in-dots">{Array.from({ length: 96 }, (_, i) => <i key={i} data-g={[13, 14, 27, 28, 29, 42, 43].includes(i) || undefined} data-one={i === 28 || undefined} />)}</span>
    <span className="c13-in-arrow">→</span>
    <div className="c13-in-person"><Avatar /><b>{persona13.name}</b><small>{persona13.note}</small></div>
  </div>
}

function Avatar() {
  return <svg className="c13-in-avatar" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" /><circle cx="32" cy="25" r="11" className="c13-in-face" /><path d="M12 56c3-11 11-17 20-17s17 6 20 17" className="c13-in-face" /></svg>
}

function PersonaCard() {
  return <div className="c13-in-pcard">
    <Avatar />
    <dl>{[['이름', `${persona13.name} (${persona13.note})`], ...persona13.facts].map(([k, v]) => <div key={k} data-on><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    <p className="c13-in-kr"><span className="c13-tag">한국은?</span>응답자 28명이라 한국만의 답은 보류 → 여러 나라 결과로 답하고 한계를 적습니다</p>
  </div>
}

/** 지우's three questions with the verdict and the one number behind each answer. */
const answers = [['어떤 직무가 많이 받을까?', '일부 지지', 'AI/ML 5위 1,430만 · 백엔드 10위 1,218만'], ['언어를 더 배우면?', '반대', '언어 수 0.05 · 연차 0.30'], ['AI를 매일 쓰면?', '보류', '전체는 낮고, 나라 안에서는 높음']] as const

function Answers() {
  return <ol className="c13-in-answers">{answers.map(([ask, stamp, why], i) => <li key={ask} style={{ transitionDelay: `${i * 0.15}s` }}>
    <small>{persona13.name}의 질문 {i + 1}</small><b>{ask}</b><em className="c13-in-stamp" data-on data-v={stamp}>{stamp}</em><span>{why}</span>
  </li>)}</ol>
}

const journey = [['질문', '"AI/ML로 가야 할까? 언어를 더 배울까?"', 40], ['확인', 'AI/ML 5위 · 언어 수 0.05 · AI 사용은 보류', 30], ['깨달음', '직무 · 언어 수보다 나라 · 경험의 차이가 더 크다', 70], ['계획', '백엔드로 경험을 쌓고, 한국 자료로 한 번 더 확인한다', 88]] as const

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

/** [area, what 지우 does, the number behind it, what the data cannot say]. */
const actions = [
  ['직무', '관심 있는 백엔드로 시작하고, AI/ML만 바라보지 않는다', 'AI/ML 5위 1,430만 · 백엔드 10위 1,218만, 같은 직무도 나라에 따라 약 9배', '직무를 바꾼다고 월급이 오른다는 뜻은 아님'],
  ['배우기', '언어 수를 늘리기보다 한 언어로 프로젝트 경험을 쌓는다', '언어 수–월급 0.05 · 연차–월급 0.30', '연차도 함께 움직일 뿐, 원인은 아님'],
  ['AI 도구', '지금처럼 쓰되, 월급을 올려 줄 거라고 기대하지 않는다', '전체로는 낮고 나라 안에서는 높음 → 보류', '쓰지 말아야 할 근거도 없음'],
  ['다시 확인', '한국 채용 공고나 국내 조사로 같은 질문을 한 번 더 본다', '이 설문의 한국 응답자는 28명', '설문 응답자는 한국 개발자 전체가 아님'],
] as const

function ActionPlan() {
  return <ol className="c13-in-actions">{actions.map(([area, act, why, caution], i) => <li key={area} style={{ transitionDelay: `${i * 0.12}s` }}>
    <span className="c13-tag">{area}</span><b>{act}</b>
    <small><em>근거</em>{why}</small>
    <small data-k="warn"><em>주의</em>{caution}</small>
  </li>)}</ol>
}

const personaSteps = ['세 질문에 답하기', '고객 여정', '그래서 어떻게?'] as const
const personaCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'summary[["판단", "근거"]]', '# ✍️ 질문 → 확인 → 깨달음 → 계획', '# ✍️ 행동 · 근거 · 주의']
const personaNotes = ['13-1에서 만난 지우를 다시 불러옵니다. 지우의 질문 세 개가 세 가설이 되었습니다.',
  '종합 표의 판단과 근거로 지우의 질문에 하나씩 답합니다. 답마다 판단 도장과 근거 숫자를 붙입니다.',
  '지우가 질문에서 계획까지 가는 단계와 그때의 생각을 그립니다. 선이 위로 갈수록 마음이 놓이는 단계입니다.',
  '분석은 행동으로 끝납니다. 결과마다 지우가 할 수 있는 행동 하나를 붙이고, 근거 숫자와 주의(데이터가 말해 주지 못하는 것)를 함께 적습니다.'] as const

function PersonaJourney() {
  const { beat, controls } = useExampleSteps(personaSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <div className="c13-in-persona">
      <PersonaCard />
      <Swap show={beat >= 3 ? 2 : beat >= 2 ? 1 : 0}>
        {[<div key="0" className="c13-in-wait" data-on={beat >= 1 || undefined}><Answers /></div>, <Journey key="1" />, <ActionPlan key="2" />]}
      </Swap>
    </div>
    <CodeLine code={personaCode[beat]} />
    <Note tone="info">{personaNotes[beat]}</Note>
  </div>
}

/* ---------- 5. the six parts again ---------- */

const sixValues = [['49,191행', '한국 이름 두 개 → 86명'], ['17칸', 'USD 원래금액으로 채움'], ['19,024행', '분석 대상 · 연봉 453행 보류'], ['1,181만 원', '월급 평균'], ['16개 · 1,430만', '직무 수 · AI/ML 5위'], ['0.05', '언어 수–월급']] as const
const sixMore = [
  ['열 이름 대응표, describe · value_counts', '한국 이름 두 개 합치기'],
  ['빈칸 행 직접 보기', '평균으로 채우면 생기는 문제', 'AI사용 "무응답" 범주'],
  ['IQR 박스플롯과 경계', '고용 · 직업 개발자로 분석 대상 정하기', '기준 바꿔 보기'],
  ['환율 1,458원 고정', '나라별 평균과 중앙값'],
  ['pivot_table', 'crosstab · 심슨의 역설 (13-8)', '가설 판단 도장'],
  ['merge로 두 표 합치기', '처리 방법 비교(0.30 → 0.07)'],
] as const

function SixAgain() {
  const { beat, controls } = useExampleSteps(['① ~ ②', '③ ~ ④', '⑤ ~ ⑥', '코드 ① ~ ③', '코드 ④ ~ ⑥'] as const)
  const [pick, setPick] = useState<number | null>(null)
  const lit = Math.min(beat, 3) * 2
  return <div className="flow-stack c13-scene">
    {controls}
    {beat < 4
      ? <div className="flow-stack">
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
            : <p>{lit >= 6 ? '칸을 누르면 그 칸에서 한 일이 펼쳐집니다.' : ' '}</p>}</div>
        </div>
      : <div className="c13-in-fullcode">
          <CodeWindow file={beat === 4 ? '강의 13 전체 코드 · ① ~ ③' : '강의 13 전체 코드 · ④ ~ ⑥'} lines={previewCode.slice(...codeHalves[beat - 4])}
            tags={previewTags.slice(...codeHalves[beat - 4])} start={codeHalves[beat - 4][0] + 1} />
        </div>}
    <p className="c13-in-done" data-on={lit >= 6 || undefined}>강의 13 완료 — 13-1의 여섯 칸이 모두 채워졌습니다</p>
    <Note tone={lit >= 6 ? 'good' : 'info'}>{['13-1에서 본 여섯 칸을 다시 켭니다. 칸마다 확인 값이 나옵니다.', '읽고 확인 49,191행과 근거 있게 채운 17칸입니다.', '분석 대상 19,024행, 월급 평균 1,181만 원입니다.',
      '직무 16개 · AI/ML 1,430만 원, 언어 수–월급 0.05입니다. 칸을 눌러 그 칸에서 한 일을 확인해 보세요.',
      '여섯 칸을 이은 전체 코드의 앞부분입니다. 읽고 확인 → 결측치 → 분석 대상과 이상치까지, 줄 끝의 번호가 여섯 칸입니다.',
      '뒷부분입니다. 월급 계산 → 묶어 비교 → 합치고 관계 보기까지, 13-2부터 한 줄씩 만든 코드가 이렇게 이어집니다.'][beat]}</Note>
  </div>
}

/** The whole code in two halves (parts ① ~ ③ and ④ ~ ⑥), as [start, end) line ranges. */
const codeHalves = [[0, 13], [13, 20]] as const

/** The six-part number at the end of each line of the whole code. */
const previewTags = previewCode.map((_, line) => {
  const part = previewParts.findIndex(lines => (lines as readonly number[]).includes(line))
  return part >= 0 ? sixParts13[part].no : undefined
})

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
  { title: '고객 여정', definition: '**고객 여정**은 페르소나가 목표에 닿기까지 거치는 단계(질문 → 확인 → 깨달음 → 계획)와 그때의 생각을 차례로 그린 것입니다. 분석 결과를 그 사람의 이야기로 바꿔 전달할 때 쓰고, 마지막 계획 단계는 그 사람이 **실제로 할 행동**으로 적습니다.',
    guide: '숫자 표를 그대로 보여 주기보다 "지우가 이 질문을 하고, 이 숫자를 보고, 이렇게 정했다"로 바꾸면 기획 회의에서 이야기하기 쉽습니다.',
    takeaway: '행동 제안에도 **근거 숫자와 주의(한계)**를 함께 적습니다.',
    captions: ['19,024명의 점', '지우처럼 백엔드에 관심 있는 사람들', '한 사람의 이야기로 — 지우(가상 인물)'], picture: beat => <Crowd beat={beat} /> },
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
