import { useState } from 'react'
import type { ChapterScene } from './IntroLesson'
import { FitScene, Note } from './flow'
import { useExampleSteps } from './parts'
import { ConceptDemo, type Concept } from './matplotlib12'
import { CodeLine, Swap, fmt } from './data13'
import { HBars } from './start13'

/* Lecture 13 · chapter 13-8: hypothesis 3 — do developers who use AI tools daily earn more?
   Count the answers, compare means (daily earns less overall), suspect hidden variables (years, country),
   crosstab years × AI use, pivot_table six countries (Simpson's paradox), compare like with like (US,
   US 5–9 years), then judge: 보류. Values: pandas 2.2.3 on SO2025_Salary.csv, the 19,024 people in
   clean (notebooks-src/lecture13/values.py). Pay is monthly pay in 만 원. */

/* ---------- 1. the answers ---------- */

/** [Korean label, value in the file, people, share %] in the order the survey lists them. */
const answers = [['매일 사용', 'Yes, I use AI tools daily', 9507, 50], ['일주일에 몇 번', 'Yes, I use AI tools weekly', 3329, 17.5],
  ['한 달에 몇 번 이하', 'Yes, I use AI tools monthly or infrequently', 2346, 12.3], ['안 씀 · 곧 쓸 계획', 'No, but I plan to soon', 779, 4.1],
  ['안 씀 · 계획 없음', "No, and I don't plan to", 2592, 13.6], ['무응답', '무응답', 471, 2.5]] as const

const countSteps = ['value_counts()', '비율로 보기'] as const
const countCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'clean["AI사용"].value_counts()', 'clean["AI사용"].value_counts(normalize=True)']
const countNotes = ['13-3에서 빈칸을 "무응답"으로 채운 AI사용 열을 셉니다. 답은 6종입니다.',
  '매일 쓰는 사람이 9,507명으로 가장 많습니다. 계획 없이 안 쓰는 사람은 2,592명입니다.',
  '분석 대상 19,024명 중 절반(50%)이 AI 도구를 매일 씁니다. 가설 3은 "매일 사용"과 "안 씀 · 계획 없음"을 비교합니다.'] as const

function AiCount() {
  const { beat, controls } = useExampleSteps(countSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <HBars small unit={beat >= 2 ? '%' : '명'} max={beat >= 2 ? 60 : 10000} blank={beat === 0} mark={beat >= 1 ? [0, 4] : []}
      rows={answers.map(([label, value, count, share]) => ({ label, value: beat === 0 ? 0 : beat >= 2 ? share : count, sub: value === label ? undefined : value }))} />
    <CodeLine code={countCode[beat]} />
    <Note tone="info">{countNotes[beat]}</Note>
  </div>
}

/* ---------- 2. the overall comparison ---------- */

/** Mean monthly pay (만 원) per answer, same order as above. */
const means = [1145, 1198, 1218, 1220, 1247, 1164] as const

const allSteps = ['평균', '중앙값'] as const
const allCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'clean.groupby("AI사용")["월급"].mean()', 'clean.groupby("AI사용")["월급"].median()']
const allNotes = ['AI사용 답마다 평균 월급을 냅니다.',
  '매일 쓰는 사람 1,145만 원이 안 쓰는 사람 1,247만 원보다 적습니다. 가설과 반대 방향입니다.',
  '중앙값으로 봐도 940만 원 대 1,030만 원입니다. 그러면 가설 3은 "반대"일까요? 판단하기 전에 두 무리가 어떻게 다른지 먼저 봅니다.'] as const

function AiOverall() {
  const { beat, controls } = useExampleSteps(allSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat >= 2 ? 1 : 0}>
      {[
        <HBars key="0" small unit="만" max={1300} blank={beat === 0} mark={beat >= 1 ? [0, 4] : []} dim={beat >= 1 ? [1, 2, 3, 5] : []}
          rows={answers.map(([label], i) => ({ label, value: beat >= 1 ? means[i] : 0 }))} />,
        <HBars key="1" small unit="만" max={1300} mark={[0, 1]} rows={[{ label: '매일 사용 · 중앙값', value: 940 }, { label: '안 씀 · 중앙값', value: 1030 }]} />,
      ]}
    </Swap>
    <CodeLine code={allCode[beat]} />
    <Note tone={beat >= 1 ? 'warn' : 'info'}>{allNotes[beat]}</Note>
  </div>
}

/* ---------- 3. hidden variables ---------- */

/** Concept: daily users look worse paid; they also have fewer years and more people from India. */
function Hidden({ beat }: { beat: number }) {
  return <div className="c13-hid" data-beat={beat}>
    <div className="c13-hid-pair">
      {([['매일 사용', '1,145만', '12.7년', '6.0%'], ['안 씀', '1,247만', '14.9년', '1.0%']] as const).map(([name, pay, yrs, india]) =>
        <div key={name} className="c13-hid-card"><b>{name}</b><span>평균 월급 {pay}</span>
          {beat >= 1 && <small>평균 연차 <strong>{yrs}</strong> · 인도 <strong>{india}</strong></small>}</div>)}
    </div>
    {beat >= 2 && <svg className="c13-hid-arrows" viewBox="0 0 360 150" aria-hidden="true">
      <defs><marker id="c13-hid-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" /></marker></defs>
      <path className="c13-hid-cause" d="M160 30L80 104" markerEnd="url(#c13-hid-head)" />
      <path className="c13-hid-cause" d="M200 30L280 104" markerEnd="url(#c13-hid-head)" />
      <path className="c13-hid-link" data-cut={beat >= 3 || undefined} d="M110 124H250" />
      <text x="180" y="22" className="c13-hid-box" data-kind="hidden">연차 · 나라 (숨은 변수)</text>
      <text x="62" y="130" className="c13-hid-box">AI 매일 사용</text>
      <text x="298" y="130" className="c13-hid-box">월급</text>
      <text x="180" y="146" className="c13-hid-note">{beat >= 3 ? '함께 나타날 뿐 · 원인이 아님' : '함께 나타남'}</text>
    </svg>}
  </div>
}

const hideSteps = ['연차 비교', '나라 비교'] as const
const hideCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'clean.groupby("AI사용")["연차"].mean()', '(clean["거주국"] == "India").groupby(clean["AI사용"]).mean()']
const hideNotes = ['두 무리가 월급 말고도 다른 점이 있다면, 그 차이가 월급 차이를 만들었을 수 있습니다.',
  '매일 쓰는 사람의 평균 연차는 12.7년으로 안 쓰는 사람(14.9년)보다 2년 짧습니다. 연차가 짧으면 월급도 낮습니다.',
  '월급이 가장 낮은 인도 사람이 매일 쪽에는 6.0%(571명), 안 씀 쪽에는 1.0%(26명)입니다. 연차와 나라가 숨은 변수 후보입니다.'] as const

function HiddenCheck() {
  const { beat, controls } = useExampleSteps(hideSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <table className="out-table c13-table c13-ai-two">
      <thead><tr><th /><th>매일 사용</th><th>안 씀 · 계획 없음</th></tr></thead>
      <tbody>
        <tr><th>인원</th><td>9,507명</td><td>2,592명</td></tr>
        <tr><th>평균 월급</th><td>1,145만</td><td>1,247만</td></tr>
        <tr data-mark={beat === 1 || undefined}><th>평균 연차</th><td>{beat >= 1 ? '12.7년' : '?'}</td><td>{beat >= 1 ? '14.9년' : '?'}</td></tr>
        <tr data-mark={beat === 2 || undefined}><th>인도 사람 비율</th><td>{beat >= 2 ? '6.0%' : '?'}</td><td>{beat >= 2 ? '1.0%' : '?'}</td></tr>
      </tbody>
    </table>
    <CodeLine code={hideCode[beat]} />
    <Note tone={beat === 2 ? 'warn' : 'info'}>{hideNotes[beat]}</Note>
  </div>
}

/* ---------- 4. crosstab: years × AI use ---------- */

/** Concept: a count pivot_table and a crosstab of the same columns are the same table. */
const toyCount = [['1년', 288, 70], ['2~4년', 1481, 303], ['5~9년', 2288, 560]] as const

function CountTable({ title }: { title: string }) {
  return <div className="c13-jp-ct-box">
    <code>{title}</code>
    <table className="out-table c13-table">
      <thead><tr><th>연차</th><th>매일</th><th>안 씀</th></tr></thead>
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

/** [band, daily, the four other answers, never]: crosstab(band, clean["AI사용"]) folded into three columns. */
const bands = [['1년', 288, 175, 70], ['2~4년', 1481, 914, 303], ['5~9년', 2288, 1637, 560], ['10~19년', 3291, 2273, 884], ['20년 이상', 2085, 1872, 749]] as const
/** Mean monthly pay (만 원) by band: [daily, never]. */
const bandPay = [[411, 655], [549, 760], [967, 1058], [1342, 1372], [1581, 1503]] as const
const pct = (part: number, whole: number) => Math.round(part / whole * 100)

function ShareBars() {
  return <div className="c13-jp-share100">
    {bands.map(([band, d, o, n]) => {
      const total = d + o + n
      return <div key={band} className="c13-jp-share100-row">
        <span>{band}</span>
        <span className="c13-jp-share100-bar">
          <i data-k="d" style={{ width: `${d / total * 100}%` }}><b>{pct(d, total)}%</b></i>
          <i data-k="o" style={{ width: `${o / total * 100}%` }} />
          <i data-k="x" style={{ width: `${n / total * 100}%` }} />
        </span>
      </div>
    })}
    <p className="c13-jp-key"><i data-k="d" /> 매일 <i data-k="o" /> 그 밖 4종 <i data-k="x" /> 안 씀 · 계획 없음</p>
  </div>
}

const ctSteps = ['crosstab', 'normalize="index"', '연차 구간별 평균'] as const
const ctCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'pd.crosstab(band, clean["AI사용"])', 'pd.crosstab(band, clean["AI사용"], normalize="index")',
  'clean.groupby([band, "AI사용"])["월급"].mean().unstack()']
const ctNotes = ['13-7처럼 연차를 다섯 구간(band)으로 나누고, 구간과 AI 사용 답의 조합마다 사람 수를 셉니다.',
  '답 6종 중 매일과 안 씀만 따로 두고 나머지 4종은 합쳐 보여 줍니다. 1년 차 533명 중 매일 쓰는 사람은 288명입니다.',
  'normalize="index"는 행마다 합이 1이 되게 비율로 바꿉니다. 매일 비율은 1년 차 54%, 20년 이상 44%로 연차가 짧을수록 높습니다.',
  '같은 연차끼리 평균 월급을 비교해도 다섯 구간 중 네 구간에서 매일 쓰는 사람이 덜 받습니다. 연차만으로는 뒤집히지 않습니다.'] as const

function CrossTab() {
  const { beat, controls } = useExampleSteps(ctSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat === 2 ? 1 : beat === 3 ? 2 : 0}>
      {[
        <table key="0" className="out-table c13-table c13-jp-ct">
          <thead><tr><th>연차</th><th>매일</th><th>그 밖 4종</th><th>안 씀</th></tr></thead>
          <tbody>{bands.map(([band, d, o, n]) => <tr key={band}><th>{band}</th>
            <td data-mark={beat >= 1 && band === '1년' || undefined}>{beat >= 1 ? fmt(d) : '?'}</td><td>{beat >= 1 ? fmt(o) : '?'}</td><td>{beat >= 1 ? fmt(n) : '?'}</td></tr>)}</tbody>
        </table>,
        <ShareBars key="1" />,
        <table key="2" className="out-table c13-table c13-jp-ct">
          <thead><tr><th>연차</th><th>매일 사용</th><th>안 씀</th><th /></tr></thead>
          <tbody>{bands.map(([band], i) => {
            const [d, n] = bandPay[i]
            return <tr key={band}><th>{band}</th><td>{fmt(d)}만</td><td>{fmt(n)}만</td><td className={d > n ? 'c13-jp-ok' : 'c13-ai-low'}>{d > n ? '매일 > 안 씀' : '매일 < 안 씀'}</td></tr>
          })}</tbody>
        </table>,
      ]}
    </Swap>
    <CodeLine code={ctCode[beat]} />
    <Note tone={beat === 3 ? 'warn' : 'info'}>{ctNotes[beat]}</Note>
  </div>
}

/* ---------- 5. Simpson's paradox: six countries ---------- */

/** [country, daily mean, never mean, daily share %] for the six countries with the most people. */
const six = [['미국', 2174, 1940, 43], ['영국', 1367, 1198, 41], ['캐나다', 1342, 1166, 46], ['독일', 1158, 993, 45], ['프랑스', 1018, 864, 38], ['인도', 413, 355, 65]] as const

/** Concept: the two overall bars, then the six country pairs, then each country's daily share. */
function SimpsonPic({ beat }: { beat: number }) {
  return <div className="c13-jp-simpson">
    <Swap show={beat}>
      {[
        <div key="0" className="c13-jp-pair c13-jp-pair-big">
          <span className="c13-jp-pair-name">전체</span>
          <span className="c13-jp-pair-bars">
            <i data-k="d" style={{ height: `${1145 / 1247 * 100}%` }}><b>1,145</b></i>
            <i data-k="n" style={{ height: '100%' }}><b>1,247</b></i>
          </span>
          <small>매일 &lt; 안 씀</small>
        </div>,
        <div key="1" className="c13-jp-pairs">{six.map(([name, d, n]) => <div key={name} className="c13-jp-pair">
          <span className="c13-jp-pair-name">{name}</span>
          <span className="c13-jp-pair-bars">
            <i data-k="d" style={{ height: `${d / 2174 * 100}%` }}><b>{fmt(d)}</b></i>
            <i data-k="n" style={{ height: `${n / 2174 * 100}%` }}><b>{fmt(n)}</b></i>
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

const sixSteps = ['나라별 pivot_table', '매일 사용 비율'] as const
const sixCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'six.pivot_table(index="거주국", columns="AI사용", values="월급", aggfunc="mean")', '(six["AI사용"] == daily).groupby(six["거주국"]).mean()']
const sixNotes = ['인원이 많은 여섯 나라만 골라(six) 나라는 행, AI사용은 열로 펼칩니다.',
  '여섯 나라 모두 매일 쓰는 사람이 더 받습니다. 미국은 2,174만 원 대 1,940만 원입니다. 전체로 볼 때와 방향이 반대입니다.',
  '월급이 가장 낮은 인도는 65%가 AI를 매일 씁니다. 인도 사람이 매일 쪽에 많이 섞여 전체 평균이 뒤집혔습니다. 이것이 심슨의 역설입니다.'] as const

function SixCountries() {
  const { beat, controls } = useExampleSteps(sixSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat >= 2 ? 1 : 0}>
      {[
        <table key="0" className="out-table c13-table c13-jp-ai">
          <thead><tr><th>거주국</th><th>매일 사용</th><th>안 씀</th><th /></tr></thead>
          <tbody>{six.map(([name, d, n]) => <tr key={name}><th>{name}</th><td data-mark={beat >= 1 || undefined}>{beat >= 1 ? fmt(d) : '?'}</td><td>{beat >= 1 ? fmt(n) : '?'}</td>
            <td className="c13-jp-ok">{beat >= 1 ? '매일 > 안 씀' : ''}</td></tr>)}</tbody>
        </table>,
        <HBars key="1" small unit="%" max={70} mark={[5]} rows={six.map(([name, , , share]) => ({ label: name, value: share }))} />,
      ]}
    </Swap>
    <CodeLine code={sixCode[beat]} />
    <Note tone={beat === 2 ? 'warn' : 'info'}>{sixNotes[beat]}</Note>
  </div>
}

/* ---------- 6. compare like with like ---------- */

/** Concept: narrow to people who share the hidden variables, then compare again. */
const sameRows = [
  ['전체', '1,145만', '1,247만', '2,592'],
  ['연차 5~9년만', '967만', '1,058만', '560'],
  ['미국만', '2,174만', '1,940만', '740'],
  ['미국 · 5~9년', '2,017만', '1,634만', '158'],
] as const
function SameGround({ beat }: { beat: number }) {
  return <table className="c13-same">
    <thead><tr><th>조건</th><th>매일 사용</th><th>안 씀</th><th>안 씀 인원</th></tr></thead>
    <tbody>{sameRows.map(([cond, d, n, people], i) => <tr key={cond} data-on={i <= beat || undefined} data-mark={i === beat || undefined}
      data-flip={i === 2 && beat >= 2 || undefined} data-few={i === 3 && beat >= 3 || undefined}>
      <th>{cond}</th><td>{d}</td><td>{n}</td><td>{people}명</td></tr>)}</tbody>
  </table>
}

/** [label, daily mean, daily people, never mean, never people]. */
const pairs = [['전체', 1145, 9507, 1247, 2592], ['미국만', 2174, 1796, 1940, 740], ['미국 · 5~9년', 2017, 358, 1634, 158]] as const

const usSteps = ['미국만', '미국 · 5~9년'] as const
const usCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'us = clean[clean["거주국"] == "United States of America"]\nus.groupby("AI사용")["월급"].agg(["mean", "count"])',
  'us5 = us[(us["연차"] >= 5) & (us["연차"] < 10)]\nus5.groupby("AI사용")["월급"].agg(["mean", "count"])']
const usNotes = ['나라를 하나로 맞추면 나라 차이가 사라집니다. 인원이 가장 많은 미국만 골라 다시 비교합니다.',
  '미국 안에서는 매일 쓰는 사람(1,796명)이 2,174만 원으로, 안 쓰는 사람(740명) 1,940만 원보다 많이 받습니다.',
  '연차까지 5~9년으로 맞추면 2,017만 원 대 1,634만 원입니다. 다만 안 쓰는 사람이 158명으로 줄어 평균이 흔들릴 수 있습니다.'] as const

function SameCountry() {
  const { beat, controls } = useExampleSteps(usSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <div className="c13-jp-pairs c13-ai-pairs">{pairs.map(([name, d, dn, n, nn], i) => <div key={name} className="c13-jp-pair" data-off={i > beat || undefined}>
      <span className="c13-jp-pair-name">{name}</span>
      <span className="c13-jp-pair-bars">
        <i data-k="d" style={{ height: `${i <= beat ? d / 2174 * 100 : 0}%` }}><b>{i <= beat ? fmt(d) : ''}</b></i>
        <i data-k="n" style={{ height: `${i <= beat ? n / 2174 * 100 : 0}%` }}><b>{i <= beat ? fmt(n) : ''}</b></i>
      </span>
      <small>{i <= beat ? `${fmt(dn)}명 · ${fmt(nn)}명` : '?'}</small>
    </div>)}</div>
    <p className="c13-jp-key"><i data-k="d" /> 매일 사용 <i data-k="n" /> 안 씀(계획 없음) · 월급 만 원 · 아래는 인원</p>
    <CodeLine code={usCode[beat]} />
    <Note tone={beat === 2 ? 'warn' : 'info'}>{usNotes[beat]}</Note>
  </div>
}

/* ---------- 7. Korea and the verdict ---------- */

const korea = [['매일 사용', 16], ['일주일에 몇 번', 5], ['한 달에 몇 번 이하', 5], ['안 씀 · 계획 없음', 2]] as const

function Verdict3() {
  const [pick, setPick] = useState<number | null>(null)
  return <div className="c13-jp-judge">
    <p className="c13-jp-judge-h"><span className="c13-tag">가설 3</span>AI 도구를 매일 쓰는 개발자가 월급이 더 많을 것이다.</p>
    <div className="c13-jp-piece" data-shown={pick !== null || undefined}>
      <span className="c13-jp-piece-text">매일 쓰는 개발자가 더 받는다</span>
      <span className="c13-jp-piece-btns" role="group" aria-label="가설 3 판단">
        {['지지', '반대', '보류'].map((label, v) => <button type="button" key={label} className="quiet" aria-pressed={pick === v}
          data-right={pick !== null && v === 2 || undefined} onClick={() => setPick(v)}>{label}</button>)}
      </span>
      <span className="c13-jp-piece-why" data-tone="warn">? 보류 — 전체로는 반대, 나라 안에서는 같은 방향</span>
    </div>
    <div className="c13-jp-verdict" data-on={pick !== null || undefined}>
      <b className="c13-jp-verdict-stamp">보류</b>
      <ul>
        <li><b>근거</b> 전체 평균은 매일 1,145만 &lt; 안 씀 1,247만이지만, 여섯 나라 안에서는 모두 매일 쪽이 높습니다.</li>
        <li><b>한계</b> 함께 나타날 뿐 원인은 알 수 없습니다. 한국은 안 쓰는 사람이 2명뿐이라 비교할 수 없습니다.</li>
        <li><b>지우에게</b> AI 도구를 매일 쓰는 것만으로 월급이 오른다고 말할 수 없습니다. 같은 나라 안에서는 매일 쓰는 개발자가 더 받는 경향이 있습니다.</li>
      </ul>
    </div>
  </div>
}

const judgeSteps = ['한국은?', '가설 판단하기'] as const
const koreaCount = 'clean.loc[clean["거주국"] == "South Korea", "AI사용"].value_counts()'
const judgeCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', koreaCount, koreaCount]
const judgeNotes = ['지우가 일할 한국은 어떨까요? 한국에 사는 사람만 골라 AI사용 답을 셉니다.',
  '한국 28명 중 16명이 매일 씁니다. 계획 없이 안 쓰는 사람은 2명뿐이라 두 무리의 평균을 비교할 수 없습니다.',
  '가설 3을 판단해 보세요. 고르면 근거가 나오고 판단 도장이 찍힙니다.'] as const

function KoreaVerdict() {
  const { beat, controls } = useExampleSteps(judgeSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat >= 2 ? 1 : 0}>
      {[
        <HBars key="0" small unit="명" max={20} blank={beat === 0} mark={beat >= 1 ? [3] : []} rows={korea.map(([label, n]) => ({ label, value: beat >= 1 ? n : 0 }))} />,
        <Verdict3 key="1" />,
      ]}
    </Swap>
    <CodeLine code={judgeCode[beat]} />
    <Note tone={beat === 1 ? 'warn' : 'info'}>{judgeNotes[beat]}</Note>
  </div>
}

/* ---------- intros ---------- */

const concepts: readonly (Concept | undefined)[] = [
  undefined,
  undefined,
  { title: '숨은 변수 — 상관은 원인이 아님', definition: '두 값이 **함께 나타난다고** 한쪽이 다른 쪽의 원인은 아닙니다. 둘 모두에 영향을 주는 제3의 값을 **숨은 변수(교란 변수)**라고 합니다.',
    guide: '아이스크림이 많이 팔리는 날 물놀이 사고도 많습니다. 아이스크림이 사고를 부른 것이 아니라, 더운 날씨가 둘 다를 늘렸습니다.',
    takeaway: '매일 쓰는 사람이 덜 받는 것은 **연차가 짧고, 월급이 낮은 나라 사람이 많아서**일 수 있습니다.',
    captions: ['매일 쓰는 사람이 덜 받는 것처럼 보임', '두 무리는 연차와 나라가 다름', '연차 · 나라가 AI 사용과 월급 둘 다에 영향', '함께 나타날 뿐 원인이 아님'],
    picture: beat => <Hidden beat={beat} /> },
  { title: 'crosstab', definition: '**crosstab**은 두 열의 값 조합마다 **개수만** 세는 표입니다. `pd.crosstab(행, 열)`은 `pivot_table(aggfunc="count")`와 같은 표를 짧게 만듭니다. `normalize="index"`를 주면 행마다 비율로 바꿉니다.',
    guide: '반별 · 학년별 출석부에서 "몇 명인지"만 세어 칸에 적는 집계표와 같습니다.',
    takeaway: '개수만 셀 때는 `crosstab`, 평균 같은 다른 계산이 필요하면 `pivot_table`을 씁니다.',
    captions: ['pivot_table로 개수 세기', 'crosstab으로 개수 세기', '두 표는 같습니다'], picture: beat => <SameTable beat={beat} /> },
  { title: '심슨의 역설', definition: '**심슨의 역설**은 전체로 합쳐 볼 때와 묶음별로 나눠 볼 때 결론이 뒤집히는 현상입니다. 묶음마다 사람이 섞인 비율이 다를 때 생깁니다.',
    guide: '두 학교의 평균 점수를 비교할 때, 한 학교에 신입생이 훨씬 많이 섞여 있으면 학년별로는 모두 앞서도 전체 평균은 뒤질 수 있습니다.',
    takeaway: '전체 평균만 보고 판단하지 않습니다. **묶음별로 나눠** 방향이 같은지 확인합니다.',
    captions: ['전체로 보면 매일 쓰는 사람이 덜 받음', '나라 안에서 보면 여섯 나라 모두 반대', '월급이 낮은 인도에 매일 쓰는 사람이 몰림'], picture: beat => <SimpsonPic beat={beat} /> },
  { title: '조건을 맞춰 비교하기', definition: '숨은 변수가 의심되면 그 값이 **비슷한 사람끼리만** 골라 다시 비교합니다. 연차나 나라를 맞추는 식입니다.',
    guide: '1학년과 3학년이 섞인 두 반의 달리기 기록은 바로 비교하지 않습니다. 같은 학년끼리 비교해야 반의 차이가 보입니다.',
    takeaway: '조건을 맞추면 **방향이 바뀔 수 있습니다.** 다만 조건을 맞출수록 사람 수가 줄어드니 인원도 함께 봅니다.',
    captions: ['전체: 매일 1,145만 < 안 씀 1,247만', '연차 5~9년만: 여전히 매일이 낮음', '미국만: 매일이 더 높아짐', '조건을 겹칠수록 인원이 줄어 흔들림 (158명)'],
    picture: beat => <SameGround beat={beat} /> },
  undefined,
]

export function aiIntros(scenes: readonly ChapterScene[]) {
  return concepts.map((concept, index) => concept && {
    content: <FitScene key={index} min={0.7} probe><ConceptDemo concept={concept} /></FitScene>,
    guide: { title: scenes[index].title, paragraphs: [concept.guide], takeaway: concept.takeaway },
  })
}

export function AiScene({ step }: { step: number }) {
  return [<AiCount />, <AiOverall />, <HiddenCheck />, <CrossTab />, <SixCountries />, <SameCountry />, <KoreaVerdict />][step]
}
