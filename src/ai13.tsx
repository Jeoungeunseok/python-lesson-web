import { useState } from 'react'
import type { ChapterScene } from './IntroLesson'
import { FitScene, Note } from './flow'
import { useExampleSteps } from './parts'
import { ConceptDemo, type Concept } from './matplotlib12'
import { CodeSteps, Stat, Swap, fmt } from './data13'
import { HBars } from './start13'
import { says, useSaySteps } from './sayIt13'

/* Lecture 13 · chapter 13-8: hypothesis 3 — do developers who use AI tools daily earn more?
   Count the answers, compare means (daily earns less overall), suspect hidden variables (years, country),
   crosstab years × AI use, pivot_table six countries (pooled and split), compare like with like (US,
   US 5–9 years), then judge: 보류. Values: pandas 2.2.3 on SO2025_Salary.csv, the 19,024 people in
   clean (notebooks-src/lecture13/values.py). Pay is monthly pay in 만 원. */

/* ---------- 1. the answers ---------- */

/** [Korean label, value in the file, people, share %] in the order the survey lists them. */
const answers = [['매일 사용', 'Yes, I use AI tools daily', 9507, 50], ['일주일에 몇 번', 'Yes, I use AI tools weekly', 3329, 17.5],
  ['한 달에 몇 번 이하', 'Yes, I use AI tools monthly or infrequently', 2346, 12.3], ['사용 안 함 · 곧 쓸 계획', 'No, but I plan to soon', 779, 4.1],
  ['사용 안 함 · 계획 없음', "No, and I don't plan to", 2592, 13.6], ['무응답', '무응답', 471, 2.5]] as const

const countSteps = ['value_counts()', '비율로 보기'] as const
const countCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'clean["AI사용"].value_counts()', 'clean["AI사용"].value_counts(normalize=True)']
const countNotes = ['13-3에서 빈칸을 "무응답"으로 채운 AI사용 열을 셉니다. 답은 6종입니다.',
  '매일 사용한다고 답한 사람은 9,507명, 사용하지 않으며 계획도 없다고 답한 사람은 2,592명입니다.',
  '분석 대상 19,024명 중 50%가 매일 사용, 13.6%가 계획 없음입니다. 앞으로 쓸 계획이 있는 779명은 비교 그룹에 넣지 않습니다.'] as const

function AiCount() {
  const { beat, controls } = useExampleSteps(countSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <HBars small unit={beat >= 2 ? '%' : '명'} max={beat >= 2 ? 60 : 10000} blank={beat === 0} mark={beat >= 1 ? [0, 4] : []}
      rows={answers.map(([label, value, count, share]) => ({ label, value: beat === 0 ? 0 : beat >= 2 ? share : count, sub: value === label ? undefined : value }))} />
    <CodeSteps codes={countCode} beat={beat} />
    <Note tone="info">{countNotes[beat]}</Note>
  </div>
}

/* ---------- 2. the overall comparison ---------- */

/** Mean monthly pay (만 원) per answer, same order as above. */
const means = [1145, 1198, 1218, 1220, 1247, 1164] as const

const allSteps = ['평균', '중앙값', '지우에게 말한다면?'] as const
const allCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'clean.groupby("AI사용")["월급"].agg(["mean", "count"])', 'clean.groupby("AI사용")["월급"].median()', 'clean.groupby("AI사용")["월급"].median()']
const allNotes = ['AI사용 답마다 평균 월급을 냅니다.',
  '매일 사용 9,507명의 평균은 1,145만 원, 계획 없음 2,592명은 1,247만 원입니다. 매일 사용 그룹이 102만 원 낮아 가설의 방향과 다릅니다.',
  '중앙값은 940만 원과 1,030만 원으로 방향이 같습니다. 평균도 중앙값도 매일 사용 그룹이 낮습니다.',
  '계산은 맞습니다. 이 숫자만 보고 지우에게 말해도 될지 골라 보세요.'] as const

const advice = [
  ['AI를 쓰지 말라고 말한다', false, '아직 이릅니다. 월급이 낮은 까닭이 AI인지 확인하지 않았습니다. 까닭이 다른 데 있다면 지우는 근거 없는 조언을 듣게 됩니다.'],
  ['아직 말하지 않는다', true, '맞습니다. 두 그룹이 AI 사용 말고도 다르다면 AI 때문이라고 말할 수 없습니다. 먼저 비교할 만한 사람들인지 확인합니다.'],
] as const

/** The student decides what to tell 지우 from the overall means alone, before the other conditions are checked. */
function TellJiu() {
  const [pick, setPick] = useState<number | null>(null)
  return <div className="c13-tell">
    <p>매일 사용 <b>1,145만</b> · 계획 없음 <b>1,247만</b><br />지우에게 “AI를 쓰지 마세요”라고 말해도 될까요?</p>
    <div role="group" aria-label="지우에게 할 말">{advice.map(([label, right], i) => <button type="button" key={label} className="quiet" aria-pressed={pick === i} data-right={pick !== null && right || undefined} onClick={() => setPick(i)}>{label}</button>)}</div>
    <span aria-live="polite" data-tone={pick === null ? undefined : advice[pick][1] ? 'good' : 'warn'}>{pick === null ? '하나를 골라 보세요.' : advice[pick][2]}</span>
  </div>
}

function AiOverall() {
  const { beat, controls, stage, code, note } = useSaySteps(allSteps, says.compare)
  return <div className="flow-stack c13-scene">
    {controls}
    {stage(<Swap show={Math.max(0, beat - 1)}>
      {[
        <HBars key="0" small unit="만" max={1300} blank={beat === 0} mark={beat >= 1 ? [0, 4] : []} dim={beat >= 1 ? [1, 2, 3, 5] : []}
          rows={answers.map(([label, , count], i) => ({ label, value: beat >= 1 ? means[i] : 0, sub: beat >= 1 ? `${fmt(count)}명` : undefined }))} />,
        <HBars key="1" small unit="만" max={1300} mark={[0, 1]} rows={[{ label: '매일 사용 · 중앙값', value: 940 }, { label: '계획 없음 · 중앙값', value: 1030 }]} />,
        <TellJiu key="2" />,
      ]}
    </Swap>)}
    {code(allCode)}
    {note(beat >= 1 ? 'warn' : 'info', allNotes[beat])}
  </div>
}

/* ---------- 3. confounding variables ---------- */

/** Concept: daily users look worse paid; they also have fewer years and more people from India. */
function Hidden({ beat }: { beat: number }) {
  return <div className="c13-hid" data-beat={beat}>
    <div className="c13-hid-pair">
      {([['매일 사용', '1,145만'], ['계획 없음', '1,247만']] as const).map(([name, pay]) =>
        <div key={name} className="c13-hid-card"><b>{name}</b><span>평균 월급 {pay}</span>
          {beat >= 1 && <small>평균 연차 <strong>?</strong> · 나라 구성 <strong>?</strong></small>}</div>)}
    </div>
    {beat >= 2 && <svg className="c13-hid-arrows" viewBox="0 0 360 150" aria-hidden="true">
      <defs><marker id="c13-hid-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" /></marker></defs>
      <path className="c13-hid-cause" d="M160 30L80 104" markerEnd="url(#c13-hid-head)" />
      <path className="c13-hid-cause" d="M200 30L280 104" markerEnd="url(#c13-hid-head)" />
      <path className="c13-hid-link" data-cut={beat >= 3 || undefined} d="M110 124H250" />
      <text x="180" y="22" className="c13-hid-box" data-kind="hidden">연차 · 나라 (교란 변수 후보)</text>
      <text x="62" y="130" className="c13-hid-box">AI 매일 사용</text>
      <text x="298" y="130" className="c13-hid-box">월급</text>
      <text x="180" y="146" className="c13-hid-note">{beat >= 3 ? '이 자료로 원인은 알 수 없음' : '함께 나타남'}</text>
    </svg>}
  </div>
}

const hideSteps = ['연차 비교', '나라 비교'] as const
const hideCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'clean.groupby("AI사용")["연차"].mean()', '(clean["거주국"] == "India").groupby(clean["AI사용"]).mean()']
const hideNotes = ['두 그룹의 월급이 달랐습니다. 다른 조건은 비슷했을까요? 연차와 나라를 비교합니다.',
  '매일 사용 그룹의 평균 연차는 12.7년, 계획 없음 그룹은 14.9년입니다. 13-7에서 연차가 긴 응답자일수록 월급도 높은 경향이 있었습니다.',
  '16개국 중 평균 월급이 가장 낮았던 인도의 거주자가 매일 사용 그룹의 6.0%, 계획 없음 그룹의 1.0%입니다. 연차와 나라는 교란 변수의 후보입니다. 원인이라고 확정한 것은 아닙니다.'] as const

function HiddenCheck() {
  const { beat, controls } = useExampleSteps(hideSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <table className="out-table c13-table c13-ai-two">
      <thead><tr><th /><th>매일 사용</th><th>사용 안 함 · 계획 없음</th></tr></thead>
      <tbody>
        <tr><th>인원</th><td>9,507명</td><td>2,592명</td></tr>
        <tr><th>평균 월급</th><td>1,145만</td><td>1,247만</td></tr>
        <tr data-mark={beat === 1 || undefined}><th>평균 연차</th><td>{beat >= 1 ? '12.7년' : '?'}</td><td>{beat >= 1 ? '14.9년' : '?'}</td></tr>
        <tr data-mark={beat === 2 || undefined}><th>인도 거주자 비율</th><td>{beat >= 2 ? '6.0%' : '?'}</td><td>{beat >= 2 ? '1.0%' : '?'}</td></tr>
      </tbody>
    </table>
    <CodeSteps codes={hideCode} beat={beat} />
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
      <thead><tr><th>연차</th><th>매일</th><th>계획 없음</th></tr></thead>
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
    <p className="c13-jp-key"><i data-k="d" /> 매일 <i data-k="o" /> 그 밖 4종 <i data-k="x" /> 계획 없음</p>
  </div>
}

const ctSteps = ['연차 구간 나누기', 'crosstab', 'normalize="index"', '연차 구간별 평균'] as const
const ctCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'band = pd.cut(clean["연차"], [0, 2, 5, 10, 20, 101], right=False)', 'pd.crosstab(band, clean["AI사용"])', 'pd.crosstab(band, clean["AI사용"], normalize="index")',
  'clean.groupby([band, "AI사용"])["월급"].mean().unstack()']
const ctNotes = ['연차가 짧은 사람과 긴 사람의 AI 사용 비율은 비슷할까요?',
  '연차를 다섯 구간으로 나눠 band에 저장했습니다. right=False라서 2 이상 5 미만이 2~4년, 5 이상 10 미만이 5~9년입니다.',
  '구간과 답의 조합마다 인원을 셌습니다. 화면에는 나머지 네 답을 합쳐 놓았습니다. 1년 차 533명 중 매일 사용은 288명입니다.',
  '한 행의 합을 100%로 놓은 비율입니다. 매일 사용의 비율은 1년 차 54%, 20년 이상 44%입니다. 연차가 짧은 구간에서 매일 사용의 비율이 더 높습니다.',
  '같은 연차 구간끼리 비교해도 다섯 구간 중 네 구간에서 매일 사용 그룹의 평균이 낮습니다. 연차만 나눠서는 방향이 거의 바뀌지 않습니다.'] as const

function CrossTab() {
  const { beat, controls } = useExampleSteps(ctSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat === 3 ? 1 : beat === 4 ? 2 : 0}>
      {[
        <table key="0" className="out-table c13-table c13-jp-ct">
          <thead><tr><th>연차</th><th>매일</th><th>그 밖 4종</th><th>계획 없음</th></tr></thead>
          <tbody>{bands.map(([band, d, o, n]) => <tr key={band}><th>{beat >= 1 ? band : '?'}</th>
            <td data-mark={beat >= 2 && band === '1년' || undefined}>{beat >= 2 ? fmt(d) : '?'}</td><td>{beat >= 2 ? fmt(o) : '?'}</td><td>{beat >= 2 ? fmt(n) : '?'}</td></tr>)}</tbody>
        </table>,
        <ShareBars key="1" />,
        <table key="2" className="out-table c13-table c13-jp-ct">
          <thead><tr><th>연차</th><th>매일 사용</th><th>계획 없음</th><th /></tr></thead>
          <tbody>{bands.map(([band], i) => {
            const [d, n] = bandPay[i]
            return <tr key={band}><th>{band}</th><td>{fmt(d)}만</td><td>{fmt(n)}만</td><td className={d > n ? 'c13-jp-ok' : 'c13-ai-low'}>{d > n ? '매일 > 없음' : '매일 < 없음'}</td></tr>
          })}</tbody>
        </table>,
      ]}
    </Swap>
    <CodeSteps codes={ctCode} beat={beat} />
    <Note tone={beat === 4 ? 'warn' : 'info'}>{ctNotes[beat]}</Note>
  </div>
}

/* ---------- 5. the same six countries, pooled and split ---------- */

/** [country, daily mean, daily people, never mean, never people] for the six countries with the most people.
    Pooled over the six: daily 1,514 (4,278) > never 1,454 (1,600), so nothing reverses inside the six.
    All countries: daily 1,145 < never 1,247. The six are 45.0% of daily and 61.7% of never (2026-12-29, SO2025 CSV). */
const six = [['미국', 2174, 1796, 1940, 740], ['영국', 1367, 509, 1198, 278], ['캐나다', 1342, 341, 1166, 119], ['독일', 1158, 745, 993, 256], ['프랑스', 1018, 316, 864, 181], ['인도', 413, 571, 355, 26]] as const

/** Concept (made-up numbers): inside each country the two groups earn the same, yet the pooled means differ. */
const mixes = [['그룹 가', 40, 1100], ['그룹 나', 60, 1400]] as const
function MixPic({ beat }: { beat: number }) {
  return <div className="c13-mix">
    {mixes.map(([name, high, mean]) => <div key={name} className="c13-mix-row">
      <b>{name}</b>
      <span className="c13-mix-bar"><i data-k="hi" style={{ width: `${beat >= 1 ? high : 50}%` }}>A 나라 2,000만{beat >= 1 && ` · ${high}명`}</i><i data-k="lo" style={{ width: `${beat >= 1 ? 100 - high : 50}%` }}>B 나라 500만{beat >= 1 && ` · ${100 - high}명`}</i></span>
      <em data-on={beat >= 2 || undefined}>합친 평균 {fmt(mean)}만</em>
    </div>)}
    <small>연습용 숫자 · 막대의 길이는 인원 비율</small>
  </div>
}

const sixSteps = ['여섯 나라 합쳐 보기', '나라별로 나눠 보기', '전체와 다른 까닭 찾기'] as const
const sixCode = ['top6 = clean["거주국"].value_counts().head(6).index\ntwo = clean["AI사용"].isin([daily, never])    # 비교할 두 답', 'six = clean[clean["거주국"].isin(top6) & two]\nsix.groupby("AI사용")["월급"].agg(["mean", "count"])',
  'six.pivot_table(index="거주국", columns="AI사용", values="월급", aggfunc="mean")', 'compare = clean[two]\nin_six = compare["거주국"].isin(top6)\nin_six.groupby(compare["AI사용"]).mean()']
const sixNotes = ['응답자가 가장 많은 여섯 나라에서 비교할 두 답만 고릅니다. 합치면 어느 그룹의 평균이 높을까요?',
  '여섯 나라를 합쳐도 매일 사용 그룹의 평균이 높습니다. 전체 나라에서는 1,145만 원과 1,247만 원으로 반대였습니다.',
  '같은 사람들을 나라별로 나눠도 여섯 나라 모두 매일 사용 그룹의 평균이 높습니다. 합친 결과와 방향이 같습니다. 인도의 계획 없음은 26명뿐입니다.',
  '평균 월급이 높은 여섯 나라의 거주자가 계획 없음 그룹에 더 많습니다. 나라 구성의 차이가 전체 결과가 달랐던 까닭일 수 있습니다. 유일한 이유라고 확정할 수는 없습니다.'] as const

function SixCountries() {
  const { beat, controls } = useExampleSteps(sixSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat >= 3 ? 2 : beat >= 2 ? 1 : 0}>
      {[
        <HBars key="0" small unit="만" max={1700} blank={beat === 0} mark={[0]} rows={[{ label: '여섯 나라 · 매일 사용', value: beat >= 1 ? 1514 : 0, sub: beat >= 1 ? '4,278명' : undefined }, { label: '여섯 나라 · 계획 없음', value: beat >= 1 ? 1454 : 0, sub: beat >= 1 ? '1,600명' : undefined }]} />,
        <table key="1" className="out-table c13-table c13-jp-ai">
          <thead><tr><th>거주국</th><th>매일 사용</th><th>계획 없음</th><th>인원(매일 · 없음)</th></tr></thead>
          <tbody>{six.map(([name, d, dn, n, nn]) => <tr key={name}><th>{name}</th><td data-mark>{fmt(d)}만</td><td>{fmt(n)}만</td><td>{fmt(dn)} · {fmt(nn)}</td></tr>)}</tbody>
        </table>,
        <div key="2" className="c13-col">
          <span className="c13-tag">여섯 나라 거주자의 비율</span>
          <HBars small unit="%" max={100} mark={[1]} rows={[{ label: '매일 사용', value: 45, sub: '9,507명 중 4,278명' }, { label: '계획 없음', value: 61.7, sub: '2,592명 중 1,600명' }]} />
          <div className="c13-row"><Stat label="여섯 나라의 평균 월급" value="1,507만" /><Stat label="그 밖의 나라" value="855만" /></div>
        </div>,
      ]}
    </Swap>
    <CodeSteps codes={sixCode} beat={beat} />
    <Note tone={beat === 3 ? 'warn' : 'info'}>{sixNotes[beat]}</Note>
  </div>
}

/* ---------- 6. compare like with like ---------- */

/** Concept: narrow to people who share the hidden variables, then compare again. */
const sameRows = [['전체', '9,507', '2,592'], ['미국 거주', '1,796', '740'], ['미국 거주 · 연차 5~9년', '358', '158']] as const
function SameGround({ beat }: { beat: number }) {
  return <table className="c13-same">
    <thead><tr><th>조건</th><th>매일 사용</th><th>계획 없음</th></tr></thead>
    <tbody>{sameRows.map(([cond, d, n], i) => <tr key={cond} data-on={i <= beat || undefined} data-mark={i === beat || undefined} data-few={i === 2 && beat >= 2 || undefined}>
      <th>{cond}</th><td>{d}명</td><td>{n}명</td></tr>)}</tbody>
  </table>
}

/** [label, daily mean, daily people, never mean, never people]. */
const pairs = [['전체', 1145, 9507, 1247, 2592], ['미국만', 2174, 1796, 1940, 740], ['미국 · 5~9년', 2017, 358, 1634, 158]] as const

const usSteps = ['미국만', '미국 · 5~9년'] as const
const usCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'us = clean[clean["거주국"] == "United States of America"]\nus.groupby("AI사용")["월급"].agg(["mean", "count"])',
  'us5 = us[(us["연차"] >= 5) & (us["연차"] < 10)]\nus5.groupby("AI사용")["월급"].agg(["mean", "count"])']
const usNotes = ['나라와 연차를 차례로 맞춰 봅니다. 응답자가 가장 많은 미국부터 고릅니다.',
  '미국 거주 응답자 중 매일 사용 1,796명의 평균은 2,174만 원, 계획 없음 740명은 1,940만 원입니다.',
  '연차를 5년 이상 10년 미만으로 좁히면 2,017만 원(358명)과 1,634만 원(158명)입니다. 인원이 많이 줄었고 직무 같은 다른 조건은 맞추지 않았습니다.'] as const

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
    <p className="c13-jp-key"><i data-k="d" /> 매일 사용 <i data-k="n" /> 사용 안 함 · 계획 없음 · 월급 만 원 · 아래는 인원</p>
    <CodeSteps codes={usCode} beat={beat} />
    <Note tone={beat === 2 ? 'warn' : 'info'}>{usNotes[beat]}</Note>
  </div>
}

/* ---------- 7. Korea and the verdict ---------- */

const korea = [['매일 사용', 16], ['일주일에 몇 번', 5], ['한 달에 몇 번 이하', 5], ['사용 안 함 · 계획 없음', 2]] as const

function Verdict3() {
  const [pick, setPick] = useState<number | null>(null)
  return <div className="c13-jp-judge">
    <p className="c13-jp-judge-h"><span className="c13-tag">가설 3</span>AI 도구를 매일 쓰는 개발자가 월급이 더 많을 것이다.</p>
    <div className="c13-jp-piece" data-shown={pick !== null || undefined}>
      <span className="c13-jp-piece-text">매일 쓰는 개발자가 더 받는다</span>
      <span className="c13-jp-piece-btns" role="group" aria-label="가설 3 판단">
        {['지지', '반대', '근거 부족', '보류'].map((label, v) => <button type="button" key={label} className="quiet" aria-pressed={pick === v}
          data-right={pick !== null && v === 3 || undefined} onClick={() => setPick(v)}>{label}</button>)}
      </span>
      <span className="c13-jp-piece-why" data-tone="warn">보류 — 전체 나라와 여섯 나라의 방향이 다름</span>
    </div>
    <div className="c13-jp-verdict" data-on={pick !== null || undefined}>
      <b className="c13-jp-verdict-stamp">보류</b>
      <ul>
        <li><b>근거</b> 전체는 매일 사용 1,145만, 계획 없음 1,247만입니다. 여섯 나라에서는 합쳐도 나눠도 매일 사용의 평균이 높았습니다.</li>
        <li><b>한계</b> 한 시점의 설문이라 원인을 알 수 없습니다. 한국의 계획 없음은 2명뿐이라 비교할 수 없습니다.</li>
        <li><b>지우에게</b> AI 도구를 매일 쓰면 월급이 오른다고도, 내린다고도 말할 수 없습니다.</li>
      </ul>
    </div>
  </div>
}

const claims = [
  { who: '전체 나라만 보면', d: '1,145만', sign: '<', n: '1,247만', say: '“AI를 쓰면 월급이 적다”' },
  { who: '여섯 나라만 보면', d: '1,514만', sign: '>', n: '1,454만', say: '“AI를 쓰면 월급이 많다”' },
] as const

/** Two correct calculations, two opposite claims: neither can be told to 지우 from this survey. */
function TwoClaims() {
  return <div className="c13-claims">
    <div>{claims.map(item => <section key={item.who}><b>{item.who}</b><p><span>매일 사용<strong>{item.d}</strong></span><i>{item.sign}</i><span>계획 없음<strong>{item.n}</strong></span></p><em>{item.say}</em></section>)}</div>
    <p>같은 자료인데 말이 반대입니다. <b>두 문장 모두 지우에게 말할 수 없습니다.</b></p>
  </div>
}

const judgeSteps = ['한국은?', '두 결론 나란히 보기', '가설 판단하기'] as const
const koreaCount = 'clean.loc[clean["거주국"] == "South Korea", "AI사용"].value_counts()'
const judgeCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', koreaCount, 'ai[[daily, never]]  # 전체 나라\nsix.groupby("AI사용")["월급"].mean()  # 여섯 나라', 'six.groupby("AI사용")["월급"].mean()']
const judgeNotes = ['한국에 사는 응답자끼리 비교할 수 있을까요? 먼저 AI사용 답마다 인원을 셉니다.',
  '한국 거주 응답자 28명 중 매일 사용은 16명, 계획 없음은 2명입니다. 2명의 평균과 비교해 판단할 수는 없습니다.',
  '계산은 둘 다 맞습니다. 하지만 비교할 사람을 확인하지 않고 한쪽만 보면 결론이 틀립니다.',
  '가설 3을 판단해 보세요. 고르면 근거가 나오고 판단 도장이 찍힙니다.'] as const

function KoreaVerdict() {
  const { beat, controls } = useExampleSteps(judgeSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={Math.max(0, beat - 1)}>
      {[
        <HBars key="0" small unit="명" max={20} blank={beat === 0} mark={beat >= 1 ? [3] : []} rows={korea.map(([label, n]) => ({ label, value: beat >= 1 ? n : 0 }))} />,
        <TwoClaims key="1" />,
        <Verdict3 key="2" />,
      ]}
    </Swap>
    <CodeSteps codes={judgeCode} beat={beat} />
    <Note tone={beat === 1 || beat === 2 ? 'warn' : 'info'}>{judgeNotes[beat]}</Note>
  </div>
}

/* ---------- intros ---------- */

const concepts: readonly (Concept | undefined)[] = [
  undefined,
  undefined,
  { title: '교란 변수', definition: '**교란 변수**(Confounding Variable)는 비교하는 두 값에 모두 영향을 주어 관계를 헷갈리게 하는 다른 조건입니다. 처음 비교할 때 빠뜨리기 쉬워 **숨은 변수**라고도 부릅니다.',
    guide: 'AI 도구를 매일 쓰는 응답자 중에 연차가 짧은 사람이 더 많다면, 월급의 차이에는 연차의 차이도 섞여 있을 수 있습니다. 연차처럼 두 값에 모두 관련될 수 있는 조건을 찾아봅니다.',
    takeaway: '월급이 다를 때는 **연차와 나라의 구성도 다른지** 확인합니다.',
    captions: ['두 그룹의 평균 월급이 다릅니다', '연차와 나라의 구성은 비슷할까요?', '연차와 나라는 AI 사용과 월급에 모두 관련될 수 있습니다', '이 자료만으로 원인을 정할 수 없습니다'],
    picture: beat => <Hidden beat={beat} /> },
  { title: 'crosstab', definition: '**crosstab**은 두 열의 값 조합마다 **개수만** 세는 표입니다. `pd.crosstab(행, 열)`은 `pivot_table(aggfunc="count")`와 같은 표를 짧게 만듭니다. `normalize="index"`를 주면 행마다 비율로 바꿉니다.',
    guide: '연차 구간을 행에, AI 사용 답을 열에 놓습니다. 예를 들어 5~9년이면서 매일 사용한다고 답한 2,288명이 한 칸에 들어갑니다.',
    takeaway: '개수만 셀 때는 `crosstab`, 평균 같은 다른 계산이 필요하면 `pivot_table`을 씁니다.',
    captions: ['pivot_table로 개수 세기', 'crosstab으로 개수 세기', '두 표는 같습니다'], picture: beat => <SameTable beat={beat} /> },
  { title: '합친 평균과 인원 구성', definition: '여러 나라를 합친 평균은 **나라별 평균**과 **각 나라의 인원 비율**이 함께 정합니다. 나라별 평균이 같아도 인원 비율이 다르면 합친 평균이 달라집니다.',
    guide: '연습용 두 그룹은 A 나라와 B 나라에서 받는 평균 월급이 똑같습니다. 그런데 그룹 가에는 B 나라 응답자가, 그룹 나에는 A 나라 응답자가 더 많습니다. 합친 평균이 어떻게 달라지는지 보세요.',
    takeaway: '합친 평균이 다르면 **그룹의 인원 구성**도 비교합니다.',
    captions: ['나라별 평균 월급은 두 그룹이 같습니다', '나라별 인원 비율이 다릅니다', '그래서 합친 평균이 달라집니다'], picture: beat => <MixPic beat={beat} /> },
  { title: '조건을 맞춰 비교하기', definition: '교란 변수가 의심되면 그 값이 **비슷한 사람끼리만** 골라 다시 비교합니다. 연차나 나라를 맞추는 식입니다.',
    guide: '연차가 5년인 응답자와 25년인 응답자가 섞여 있으면 AI 사용의 차이만 보기 어렵습니다. 나라와 연차가 비슷한 응답자끼리 비교하고, 그때 남는 인원을 함께 봅니다.',
    takeaway: '조건을 맞출수록 비슷한 사람끼리 비교할 수 있지만, **남는 인원은 줄어듭니다.**',
    captions: ['나라와 연차가 섞인 전체 응답자', '사는 나라를 맞춥니다', '연차도 맞춥니다 · 비교할 인원이 줄어듭니다'],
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
