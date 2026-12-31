import type { ChapterScene } from './IntroLesson'
import { FitScene, Note } from './flow'
import { useExampleSteps } from './parts'
import { ConceptDemo, type Concept } from './matplotlib12'
import { Icon } from './icons'
import { CodeSteps, Stat, Swap, fmt } from './data13'
import { HBars } from './start13'
import { KoreaTags } from './inspect13'
import { says, useSaySteps } from './sayIt13'

/* Lecture 13 · chapter 13-3: missing values. Count them, look at the rows, try the common
   textbook way (fill with the mean) and see what it does, check the original answers, fill only
   what has evidence (USD answers), label empty categories, hold the rest, and give one country
   written two ways a single name. */

/* ---------- pictures ---------- */

const ways = [
  { name: '지우기', icon: 'alert', note: '그 행을 분석에서 뺍니다' },
  { name: '채우기', icon: 'calculator', note: '평균 같은 값을 넣습니다' },
  { name: '원자료로 채우기', icon: 'receipt', note: '같은 사람의 다른 답에서 찾습니다' },
  { name: '보류', icon: 'lock', note: '이유를 적고 따로 둡니다' },
] as const

function Ways({ on = 4, mark }: { on?: number; mark?: number }) {
  return <ul className="c13-ways">{ways.map((way, i) => <li key={way.name} data-on={i < on} data-mark={mark === i || undefined}>
    <Icon name={way.icon} size={20} /><b>{way.name}</b><small>{way.note}</small>
  </li>)}</ul>
}

const missingRows = [['연봉', 25244], ['원래금액', 24325], ['AI사용', 15471], ['거주국', 13754], ['통화', 13754], ['연차', 6298], ['코딩기간', 6149], ['직무', 5511], ['학력', 1042], ['고용상태', 852]] as const

/** Salary histogram in 25,000-dollar bins (0 ~ 300,000). The spike is what filling with the mean adds. */
const bins = ['0', '25k', '50k', '75k', '100k', '125k', '150k', '175k', '200k', '225k', '250k', '275k']
const before = [4324, 3465, 4102, 3691, 2627, 1647, 1323, 772, 660, 310, 275, 114]
const after = [4324, 3465, 4102, 3691, 27871, 1647, 1323, 772, 660, 310, 275, 114]

function Histogram({ filled, median, band }: { filled: boolean; median?: 'before' | 'after'; band?: boolean }) {
  const values = filled ? after : before
  const top = Math.max(...values)
  return <div className="c13-hist" aria-label="연봉 분포">
    <div className="c13-hist-bars">{values.map((value, i) => <span key={i} className="c13-hist-bar" data-spike={filled && i === 4 || undefined}>
      <i style={{ height: `${(value / top) * 100}%` }} />{filled && i === 4 && <b>+25,244</b>}
    </span>)}
      {median && <span className="c13-median" style={{ left: median === 'before' ? '25.1%' : '33.9%' }}>중앙값 {median === 'before' ? '75,320' : '101,762'}</span>}
    </div>
    <div className="c13-hist-axis">{bins.map(label => <span key={label}>{label}</span>)}</div>
    {band && <div className="c13-hist-bands">{([['채우기 전', 38171, 120596, '82,425'], ['채운 뒤', 76729, 101762, '25,033']] as const).map(([name, lo, hi, width], i) =>
      <div key={name} className="c13-hist-bandrow" data-after={i === 1 || undefined}><small>{name}</small>
        <span><i style={{ left: `${lo / 3000}%`, width: `${(hi - lo) / 3000}%` }} /><em style={{ left: `${hi / 3000}%` }}>가운데 절반 폭 {width}</em></span></div>)}</div>}
    <small className="c13-chapter">연봉(달러) · 25,000달러 구간 · 30만 달러 이상 637명은 생략</small>
  </div>
}

/* fillna with a Series: values line up by 일련번호, and only empty cells are filled. */
const slots = [[5, 60000, 'USD'], [6, 120000, 'USD'], [49124, null, 'USD'], [49125, null, 'USD'], [99, null, 'EUR · 0'], [14, null, 'INR · 금액 없음']] as const
const usdAmounts = [[5, 60000], [6, 120000], [49124, 175000], [49125, 135000]] as const

function SeriesFill({ beat }: { beat: number }) {
  return <div className="c13-sfill" data-beat={beat}>
    <div className="c13-col">
      <span className="c13-tag">data["연봉"]</span>
      <ul className="c13-slots">{slots.map(([no, value, note]) => {
        const match = usdAmounts.find(item => item[0] === no)
        const fill = value === null && match && beat >= 2
        return <li key={no} data-empty={value === null || undefined} data-fill={fill || undefined}>
          <span className="c13-slot-no">{no}</span>
          <b>{value !== null ? value : fill ? match[1] : 'NaN'}</b>
          <small>{note}</small>
        </li>
      })}</ul>
    </div>
    <span className="c13-arrow" data-on={beat >= 1}><code>fillna</code>←</span>
    <div className="c13-col" data-on={beat >= 1}>
      <span className="c13-tag">USD 원래금액 Series</span>
      <ul className="c13-slots c13-usd">{usdAmounts.map(([no, value]) => <li key={no} data-hit={beat >= 1 && (no === 49124 || no === 49125) || undefined}>
        <span className="c13-slot-no">{no}</span><b>{value}</b>
      </li>)}</ul>
    </div>
  </div>
}

/* ---------- 1. what a missing value is ---------- */

/** The four people of 13-1 whose pay is real: isna() marks each cell, sum() adds the marks. */
const markRows = [[1, '61256', false], [4, '36197', false], [14, 'NaN', true], [99, 'NaN', true]] as const
const countSteps = ['isna()로 표시하기', 'sum()으로 세기', '열마다 세기'] as const
const countCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'data["연봉"].isna()', 'data["연봉"].isna().sum()', 'data.isna().sum().sort_values(ascending=False)']
const countNotes = ['네 응답의 연봉입니다. 빈칸은 NaN으로 보입니다.', '빈칸은 True, 값이 있는 칸은 False로 표시되었습니다. 전체 49,191칸에 같은 일을 합니다.',
  'True를 1로 더하면 이 네 칸에서는 2입니다. 전체 연봉 열에서는 25,244칸으로 51%가 비었습니다.', '표 전체에 적용하면 열마다 빈칸의 수가 나옵니다. 연봉에 빈칸이 가장 많습니다.']

function MissingCount() {
  const { beat, controls } = useExampleSteps(countSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat >= 3 ? 1 : 0}>
      {[
        <div className="c13-row" key="0">
          <table className="out-table c13-table">
            <thead><tr><th>일련번호</th><th>연봉</th><th>isna()</th></tr></thead>
            <tbody>{markRows.map(([no, pay, blank]) => <tr key={no}><th>{no}</th><td data-nan={blank || undefined}>{pay}</td><td data-mark={beat >= 1 && blank || undefined}>{beat >= 1 ? (blank ? 'True' : 'False') : '?'}</td></tr>)}</tbody>
          </table>
          <div className="c13-col"><Stat label="이 네 칸의 합" value={beat >= 2 ? '2' : '?'} /><Stat label="전체 연봉 열" value={beat >= 2 ? '25,244칸' : '?'} sub={beat >= 2 ? '49,191칸 중 51%' : undefined} tone={beat >= 2 ? 'warn' : undefined} /></div>
        </div>,
        <HBars key="1" rows={missingRows.map(([label, value]) => ({ label, value }))} unit="칸" mark={[0]} />,
      ]}
    </Swap>
    <CodeSteps codes={countCode} beat={beat} />
    <Note tone={beat >= 2 ? 'warn' : 'info'}>{countNotes[beat]}</Note>
  </div>
}

/* ---------- 2. rows with blanks ---------- */

const blankRows = [[14, 'Developer, full-stack', 'India', 'INR Indian rupee', 'NaN', 'NaN'], [99, 'Student', 'Germany', 'EUR European Euro', '0.0', 'NaN'],
  [7127, 'Student', 'NaN', 'NaN', 'NaN', 'NaN'], [7129, 'Developer, full-stack', 'NaN', 'NaN', 'NaN', 'NaN']] as const
const reasons = [['거주국부터 비었음', 13754, 'none'], ['나라는 있고 금액이 빔', 10571, 'amount'], ['금액은 있는데 달러만 빔', 919, 'dollar']] as const

const rowSteps = ['연봉이 빈 행 보기', '빈칸 모양으로 나눠 세기'] as const
const rowCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'data[data["연봉"].isna()]', 'data.loc[data["연봉"].isna(), ["거주국", "원래금액"]].isna().value_counts()']
const rowNotes = ['세기만 하지 말고 어떤 행이 비었는지 직접 봅니다.', '비어 있는 모양이 다릅니다. 14번은 나라·통화는 있는데 금액을 안 적었고, 99번은 0을 적었고, 7127번은 나라부터 비었습니다.',
  '연봉 빈칸은 세 가지 모양으로 나뉩니다. 왜 적지 않았는지는 알 수 없습니다. 다만 원래금액이 있는 919칸은 다음 장면에서 대조해 볼 수 있습니다.']

function BlankRows() {
  const { beat, controls } = useExampleSteps(rowSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <div className="c13-scroll"><table className="out-table c13-table">
      <thead><tr><th>일련번호</th><th>직무</th><th>거주국</th><th>통화</th><th>원래금액</th><th>연봉</th></tr></thead>
      <tbody>{blankRows.map(row => <tr key={row[0]}>
        {row.map((cell, c) => c === 0 ? <th key={c}>{cell}</th> : <td key={c} data-nan={beat >= 1 && cell === 'NaN' || undefined}>{beat >= 1 ? cell : c === 5 ? 'NaN' : cell}</td>)}
      </tr>)}</tbody>
    </table></div>
    <div className="c13-split" data-on={beat >= 2 || undefined}>{reasons.map(([name, count, kind]) => <span key={kind} data-kind={kind} style={{ flexGrow: count }}>
      <b>{fmt(count)}</b><small>{name}</small></span>)}</div>
    <CodeSteps codes={rowCode} beat={beat} />
    <Note tone="info">{rowNotes[beat]}</Note>
  </div>
}

/* ---------- 3. the common way: fill with the mean ---------- */

const meanSteps = ['평균 계산', '복사본에 채우기', '중앙값 비교', '퍼짐 비교'] as const
const meanCode = ['# 복사본에서 실행만 합니다', 'data["연봉"].mean()', 'book = data["연봉"].fillna(data["연봉"].mean())', 'print(data["연봉"].median(), book.median())', 'print(data["연봉"].quantile([0.25, 0.75]))\nprint(book.quantile([0.25, 0.75]))']
const meanNotes = ['비교 실험입니다. 원본은 두고 복사본 book의 빈칸만 평균으로 채웁니다.', '연봉 평균은 101,762달러입니다.',
  '빈칸 25,244칸이 모두 101,762달러가 되었습니다. 한 구간에 막대가 솟았습니다.', '중앙값이 75,320에서 101,762로 바뀌었습니다. 빈칸이 절반이라 가운데 값이 평균 자체가 되었습니다.',
  '가운데 절반(25% ~ 75%)이 퍼진 폭이 82,425에서 25,033으로 좁아집니다. 전체의 51.3%가 같은 값이 되어 응답자 사이의 차이가 줄었습니다. 분석에는 쓰지 않습니다.']

function MeanFill() {
  const { beat, controls } = useExampleSteps(meanSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <div className="c13-row">
      <Histogram filled={beat >= 2} median={beat === 3 ? 'after' : beat < 3 ? 'before' : undefined} band={beat >= 4} />
      <div className="c13-col">
        <Stat label="평균" value={beat >= 1 ? '101,762' : '?'} />
        <Stat label="빈칸" value={beat >= 2 ? '0' : '25,244'} tone={beat >= 2 ? 'warn' : undefined} />
        <Stat label="중앙값" value={beat >= 3 ? '75,320 → 101,762' : '75,320'} tone={beat >= 3 ? 'bad' : undefined} />
        {beat >= 4 && <Stat label="가운데 절반의 폭" value="82,425 → 25,033" tone="bad" />}
      </div>
    </div>
    <CodeSteps codes={meanCode} beat={beat} />
    <Note tone={beat >= 3 ? 'warn' : 'info'}>{meanNotes[beat]}</Note>
    {beat === 3 && <p className="c13-key">빈칸이 없어지는 것과 값이 정확해지는 것은 다릅니다.</p>}
  </div>
}

/* ---------- 4. can the original answers tell us? ---------- */

const checkSteps = ['원래금액은 있는데 연봉이 빈 사람', '그중 0을 적은 사람', 'USD 행에서 두 열 비교'] as const
const checkCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'both = data["원래금액"].notna() & data["연봉"].isna()', '(data.loc[both, "원래금액"] == 0).sum()',
  'usd = data[data["통화"] == "USD United States dollar"]\nboth_usd = usd.dropna(subset=["원래금액", "연봉"])\n(both_usd["원래금액"] == both_usd["연봉"]).mean()']
const checkNotes = ['채우기 전에 “진짜 값을 알 방법은 없을까?”부터 묻습니다. 원래금액(자기 나라 돈으로 적은 연봉)을 봅니다.',
  '919명은 원래금액을 적었는데 달러 연봉이 비었습니다.', '그중 751명은 원래금액에 0을 적었습니다. 0이 실제 급여인지 이 답만으로 알 수 없어 근거로 쓰지 않습니다.',
  '두 값이 모두 있는 달러 응답 6,319명은 원래금액과 연봉이 100% 같습니다. 그래서 통화가 USD이고 0보다 큰 원래금액은 연봉 빈칸을 채울 근거가 됩니다.']

function CheckSource() {
  const { beat, controls } = useExampleSteps(checkSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat === 3 ? 1 : 0}>
      {[
        <div className="c13-row" key="0">
          <Stat label="원래금액 ○ · 연봉 ×" value={beat >= 1 ? '919' : '?'} />
          <Stat label="그중 원래금액 0" value={beat >= 2 ? '751' : '?'} tone={beat >= 2 ? 'warn' : undefined} sub={beat >= 2 ? '채울 근거 없음' : undefined} />
        </div>,
        <div className="c13-pair" key="1">
          <table className="out-table c13-table">
            <thead><tr><th>일련번호</th><th>통화</th><th>원래금액</th><th /><th>연봉</th></tr></thead>
            <tbody>{[[5, 60000], [6, 120000], [7, 6240], [8, 72000]].map(([no, value]) => <tr key={no}><th>{no}</th><td>USD</td><td>{value}</td><td className="c13-eq">=</td><td>{value}</td></tr>)}</tbody>
          </table>
          <Stat label="USD 6,319행" value="100% 같음" tone="good" />
        </div>,
      ]}
    </Swap>
    <CodeSteps codes={checkCode} beat={beat} />
    <Note tone={beat === 3 ? 'good' : beat === 2 ? 'warn' : 'info'}>{checkNotes[beat]}</Note>
  </div>
}

/* ---------- 5. fill only where there is evidence ---------- */

const filled = [[49178, '미국', 17000], [49127, 'Costa Rica', 84000], [49162, 'Costa Rica', 84000], [49126, '미국', 100000], [49125, '미국', 135000], [49124, '미국', 175000], [49128, '미국', 200000], [49146, '미국', 230000],
  [21400, 'Malaysia', '1.4e+08'], [47649, 'Viet Nam', '1.0e+09'], [36753, 'Mexico', '1.8e+09'], [33069, '미국', '6.1e+09'], [18755, '미국', '1.0e+15'], [22733, 'Philippines', '1.0e+17'], [28546, 'Micronesia', '9.2e+18'], [44527, 'Nepal', '8.0e+23'], [4934, '미국', '5.6e+74']] as const

const fillSteps = ['USD 금액 고르기', 'fillna(Series)', '채운 칸 세기', '채운 값 보기'] as const
const fillCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'usd = (data["통화"] == "USD United States dollar") & (data["원래금액"] > 0)\nfilled = data["연봉"].isna() & usd',
  'data["연봉"] = data["연봉"].fillna(data.loc[usd, "원래금액"])', 'filled.sum()    # 비어 있었고 근거가 있는 칸', 'data.loc[filled, "연봉"].sort_values()']
const fillNotes = ['근거가 있는 USD 행만 채웁니다. 0은 빼고 0보다 큰 금액만 고릅니다.', 'USD로 0보다 큰 금액을 적은 6,336행을 골랐습니다. 그중 연봉이 비어 있던 칸을 filled로 표시해 둡니다.',
  'fillna에 Series를 넣으면 일련번호가 같은 칸끼리 맞춰 채웁니다. 이미 값이 있는 칸은 건드리지 않습니다.', '17칸을 채웠습니다. 빈칸 25,244칸 중 근거가 있는 칸은 이만큼입니다.',
  '채운 값도 바로 봅니다. 8개는 17,000~230,000달러이고, 9개는 1억 달러가 넘습니다. 근거가 있다고 모두 맞는 값은 아닙니다. 9개는 13-4에서 확인합니다.']

function FillEvidence() {
  const { beat, controls, stage, code, note } = useSaySteps(fillSteps, says.blank)
  return <div className="flow-stack c13-scene">
    {controls}
    {stage(<Swap show={beat === 4 ? 1 : 0}>
      {[
        <div className="c13-col" key="0"><SeriesFill beat={Math.min(beat, 2)} /><Stat label="채운 칸" value={beat >= 3 ? '17' : '?'} tone={beat >= 3 ? 'good' : undefined} /></div>,
        <ol className="c13-filled" key="1">{filled.map(([no, country, value], i) => <li key={no} data-tone={i < 8 ? 'good' : 'bad'}><span>{no}</span><span>{country}</span><b>{typeof value === 'number' ? fmt(value) : value}</b></li>)}</ol>,
      ]}
    </Swap>)}
    {code(fillCode)}
    {note(beat === 4 ? 'warn' : beat >= 2 ? 'good' : 'info', fillNotes[beat])}
  </div>
}

/* ---------- 6. categories and holding ---------- */

const holdSteps = ['AI사용 빈칸을 무응답으로', '남은 연봉 빈칸은 보류', '통화·원래금액 빼기'] as const
const holdCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'data["AI사용"] = data["AI사용"].fillna("무응답")', 'data["연봉"].isna().sum()', 'data = data.drop(columns=["통화", "원래금액"])']
const holdNotes = ['남은 빈칸을 정리합니다.', 'AI사용의 빈칸 15,471칸에 "무응답"이라고 적습니다. 응답자가 고른 답이 아니라 분석할 때 구분하려고 우리가 붙인 표시입니다.',
  '근거가 없는 연봉 빈칸 25,227칸은 그대로 둡니다. 행을 지우지 않고, 월급을 계산할 때만 뺍니다.', '통화와 원래금액은 확인에 다 썼으므로 열을 표에서 뺍니다. 값을 보류하는 것과 달리 열이 사라집니다. 12열 → 10열.']

function HoldRest() {
  const { beat, controls } = useExampleSteps(holdSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <div className="c13-row">
      <div className="c13-cat">
        <span className="c13-tag">AI사용</span>
        <ul>{[['매일', 15883], ['빈칸', 15471], ['매주', 5958], ['안 씀', 5454]].map(([name, count]) => <li key={name} data-blank={name === '빈칸' || undefined} data-named={beat >= 1 && name === '빈칸' || undefined}>
          <span>{beat >= 1 && name === '빈칸' ? '무응답' : name}</span><b>{fmt(count as number)}</b></li>)}</ul>
      </div>
      <div className="c13-hold" data-on={beat >= 2 || undefined}><Icon name="lock" size={22} /><b>보류</b><span>연봉 빈칸 25,227</span></div>
      <div className="c13-cols" data-on={beat >= 3 || undefined}>{['나이', '학력', '직무', '연차', '코딩기간', '거주국', '통화', '원래금액', '연봉', 'AI사용', '개발자구분', '고용상태'].map(name =>
        <span key={name} data-out={beat >= 3 && (name === '통화' || name === '원래금액') || undefined}>{name}</span>)}</div>
    </div>
    <CodeSteps codes={holdCode} beat={beat} />
    <Note tone={beat >= 2 ? 'good' : 'info'}>{holdNotes[beat]}</Note>
  </div>
}

/* ---------- concept demos ---------- */

/* Why a cell is empty decides what deleting it does. Rates and shares: pandas 2.2.3 on SO2025_Salary.csv. */
const kinds = [
  { name: '우연히 빠짐', note: '누가 비울지 정해져 있지 않음', ok: '지워도 결과가 비슷' },
  { name: '다른 답 따라 빠짐', note: '나라 · 나이에 따라 비운 비율이 다름', ok: '지우면 그 그룹의 비율이 줄어듦' },
  { name: '값 때문에 빠짐', note: '아주 많이 · 적게 받는 사람이 안 적음', ok: '자료로는 확인이 어려움' },
] as const
const blankRates = [['미국', 27.5], ['독일', 29.2], ['인도', 57], ['35-44세', 42.7], ['18-24세', 71.8]] as const
const shareShift = [['미국', 20.4, 21.9], ['인도', 7.2, 4.6], ['18-24세', 18.7, 10.9]] as const

/** A number column can be averaged; a category column is a set of name tags you count.
    An empty tag can be named honestly ('무응답'); an empty number has no honest stand-in. */
function ColumnKinds({ beat }: { beat: number }) {
  const num = ['120,000', '85,000', 'NaN'], cat = ['매일', '매주', 'NaN']
  return <div className="c13-ckinds" data-beat={beat}>
    {([['연봉', '숫자', num, 'mean() → 102,500', beat >= 3 ? '0?  평균?' : 'NaN'], ['AI사용', '범주(종류)', cat, 'value_counts() → 매일 1 · 매주 1', beat >= 2 ? '무응답' : 'NaN']] as const).map(([name, kind, cells, op, last], c) =>
      <div key={name} className="c13-ckind" data-cat={c === 1 || undefined}>
        <span className="c13-tag">{name} · {kind}</span>
        <ul>{cells.map((cell, i) => <li key={i} data-nan={i === 2 || undefined}
          data-named={i === 2 && c === 1 && beat >= 2 || undefined} data-bad={i === 2 && c === 0 && beat >= 3 || undefined}>{i === 2 ? last : cell}</li>)}</ul>
        <code data-on={beat >= 1 || undefined}>{op}</code>
        {colNote(c, beat)}
      </div>)}
  </div>
}
const colNote = (c: number, beat: number) => c === 1
  ? <small data-on={beat >= 2 || undefined}>분석할 때 구분하려고 붙인 <b>표시</b></small>
  : <small data-on={beat >= 3 || undefined}>응답자가 말하지 않은 금액을 <b>만들게</b> 됩니다 → 보류</small>

function BlankKinds({ beat }: { beat: number }) {
  return <div className="c13-kinds" data-beat={beat}>
    <ul className="c13-kinds-cards">{kinds.map((kind, i) => <li key={kind.name} data-on={beat >= i || undefined} data-mark={beat === i || beat >= 3 && i === 1 || undefined}>
      <b>{kind.name}</b><small>{kind.note}</small><em>{kind.ok}</em></li>)}</ul>
    {beat === 3 && <div className="c13-kinds-data"><span className="c13-tag">연봉 빈칸 비율 (%)</span>
      <HBars small unit="%" max={100} mark={[2, 4]} rows={blankRates.map(([label, value]) => ({ label, value }))} /></div>}
    {beat >= 4 && <div className="c13-kinds-data"><span className="c13-tag">빈칸 행을 지우면 · 전체에서 차지하는 비율</span>
      <ul className="c13-shift">{shareShift.map(([label, from, to]) => <li key={label} data-down={to < from || undefined}>
        <span>{label}</span><b>{from}%</b><i>→</i><b>{to}%</b></li>)}</ul></div>}
  </div>
}

/** Made-up pays in thousand dollars: two blanks take the mean, and the median moves with them. */
function MeanDemo({ beat }: { beat: number }) {
  const cells = beat >= 1 ? ['10', '20', '60', '30', '30'] : ['10', '20', '60', '빈칸', '빈칸']
  return <div className="c13-five">
    <ol>{cells.map((v, i) => <li key={i} data-new={i > 2 || undefined}>{v}</li>)}</ol>
    <div className="c13-row"><Stat label="평균" value="30" /><Stat label="중앙값" value={beat >= 2 ? '20 → 30' : '20'} tone={beat >= 2 ? 'warn' : undefined} /></div>
  </div>
}

/* ---------- one name for one country ---------- */

const joinSteps = ['두 이름 세기', 'replace로 합치기', '한국 다시 세기'] as const
const joinCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'data["거주국"].value_counts().loc[["South Korea", "Republic of Korea"]]',
  'data["거주국"] = data["거주국"].replace({"Republic of Korea": "South Korea"})', '(data["거주국"] == "South Korea").sum()']
const joinNotes = ['13-2에서 찾은 문제가 하나 남았습니다. 한국이 두 이름으로 적혀 있습니다.',
  '48명과 38명입니다. 두 이름은 모두 한국을 가리킵니다. 이것이 하나로 맞추는 근거입니다.',
  'Republic of Korea만 South Korea로 바꿔 다시 저장합니다. 북한 표기 두 개는 다른 나라라 그대로 둡니다.',
  '48명 + 38명 = 86명입니다. 이름을 맞춰도 세 가설의 판단은 바뀌지 않습니다. 한국 응답자가 적어 어떻게 다룰지는 13-5에서 정합니다.']

function JoinNames() {
  const { beat, controls, stage, code, note } = useSaySteps(joinSteps, says.korea)
  return <div className="flow-stack c13-scene">
    {controls}
    {stage(<KoreaTags counted={beat >= 1} merged={beat >= 2} total={beat >= 3 ? '86' : '?'} />)}
    {code(joinCode)}
    {note(beat >= 3 ? 'good' : beat === 2 ? 'warn' : 'info', joinNotes[beat])}
  </div>
}

function MergeDemo({ beat }: { beat: number }) {
  return <div className="c13-merge-demo" data-beat={beat}>
    <span className="c13-name-tag" data-kind="kr"><code>South Korea</code><b>48</b></span>
    <span className="c13-name-tag" data-kind="kr"><code>Republic of Korea</code><b>38</b></span>
    <span className="c13-envelope"><code>South Korea</code><b>{beat >= 1 ? '?' : ''}</b></span>
  </div>
}

const concepts: readonly (Concept | undefined)[] = [
  { title: '결측치', definition: '**결측치**는 자리는 있는데 값이 없는 칸입니다. pandas는 `NaN`으로 표시하고, `isna()`로 찾습니다.',
    guide: '연봉이 빈 응답을 처리하는 방법은 네 가지입니다. 같은 사람의 다른 답에 근거가 있는지 먼저 보고 방법을 고릅니다.',
    takeaway: '빈칸을 없애기 전에 **채울 근거가 있는지** 묻습니다.',
    captions: ['연봉 칸에 값이 없습니다', '처리 방법은 네 가지입니다', '같은 사람의 다른 답에 근거가 있는지 먼저 봅니다'],
    picture: beat => <Ways on={beat === 0 ? 0 : 4} mark={beat >= 2 ? 2 : undefined} /> },
  { title: '빈칸이 생기는 세 가지 경우', definition: '빈칸은 **우연히**, **다른 답에 따라**, **그 값 때문에** 생깁니다. 어느 쪽이냐에 따라 지우거나 채웠을 때 결과가 달라집니다.',
    guide: '연봉이 적은 사람만 답하지 않았다면, 남은 답으로 구한 평균은 실제보다 높아집니다. 하지만 비어 있는 연봉이 얼마인지 모르므로 이 자료만으로 어느 경우인지 정할 수 없습니다. 나라와 나이에 따라 빈칸의 비율이 다른지는 확인할 수 있습니다.',
    takeaway: '빈칸 행을 지우면 **빈칸이 많은 그룹이 결과에서 줄어듭니다.** 그래서 지우기 전에 어떤 응답자의 칸이 비었는지 봅니다.',
    captions: ['① 우연히 빠짐 · 지워도 결과가 비슷', '② 다른 답 따라 빠짐 · 나라 · 나이마다 비율이 다름', '③ 값 때문에 빠짐 · 자료로는 확인이 어려움', '연봉 빈칸 비율은 나라와 나이마다 다름 · 까닭은 알 수 없음', '빈칸 행을 지우면 인도와 18-24세가 결과에서 줄어듦'],
    picture: beat => <BlankKinds beat={beat} /> },
  { title: '평균으로 채우면?', definition: '`fillna(값)`은 빈칸을 그 값으로 채운 새 Series를 돌려줍니다. 평균으로 채우면 빈칸만큼 같은 값이 쌓입니다.',
    guide: '연봉 빈칸에 모두 같은 평균을 넣으면 분포가 어떻게 달라질까요? 복사본으로 하는 비교 실험입니다. 먼저 연습용 숫자 다섯 개로 봅니다(단위: 천 달러).',
    takeaway: '빈칸이 없어지는 것과 값이 정확해지는 것은 다릅니다.',
    captions: ['다섯 응답의 연봉 · 값이 있는 세 응답의 평균은 30', '빈칸 두 개에 평균 30을 넣습니다', '평균은 그대로지만 중앙값이 바뀝니다'], picture: beat => <MeanDemo beat={beat} /> },
  undefined,
  { title: 'fillna에 Series', definition: '`fillna(Series)`는 인덱스(일련번호)가 같은 칸끼리 맞춰 **빈칸만** 채웁니다.',
    guide: '달러로 답한 사람의 원래금액만 Series로 고릅니다. 일련번호 49124번의 금액은 49124번의 연봉 빈칸에 들어갑니다. 짝이 없는 빈칸은 그대로 남습니다.',
    takeaway: '근거가 있는 빈칸만 채우고, 나머지는 그대로 둡니다.',
    captions: ['연봉 열과 USD 원래금액 Series', '같은 일련번호끼리 짝을 짓습니다', '빈칸 중 짝이 있는 칸만 채워집니다'], picture: beat => <SeriesFill beat={beat} /> },
  { title: '숫자 열과 범주 열', definition: '**숫자 열**(연봉, 연차)은 더하고 평균을 낼 수 있습니다. **범주 열**(AI사용, 직무, 거주국)은 종류를 적은 열이라서 개수를 셉니다.',
    guide: '연봉은 평균을 낼 수 있고, AI사용은 답마다 몇 명인지 셉니다. AI사용의 빈칸에는 “무응답”이라고 표시할 수 있습니다. 연봉의 빈칸에 숫자를 적으면 응답자가 말하지 않은 금액을 만들게 됩니다.',
    takeaway: '범주 빈칸에는 **무응답이라고 표시**하고, 근거 없는 숫자 빈칸은 **보류**합니다.',
    captions: ['숫자 열과 범주(종류) 열', '숫자는 평균 · 범주는 개수 세기', '범주 빈칸 → 무응답 · 답하지 않았다는 사실', '숫자 빈칸에 0이나 평균 → 말하지 않은 금액 · 그래서 보류'],
    picture: beat => <ColumnKinds beat={beat} /> },
  { title: '같은 대상, 다른 이름', definition: '같은 대상을 여러 방식으로 적은 값을 하나로 맞추는 일을 **표기 통일**이라고 합니다. `replace({바꿀 값: 새 값})`은 열 안의 값을 사전에 적은 대로 바꾼 새 Series를 돌려줍니다.',
    guide: '표에는 한국이 두 이름으로 적혀 있습니다. 이름이 다르면 pandas는 다른 나라로 셉니다. 세기 전에 하나로 맞추고, 이름이 비슷한 다른 나라는 합치지 않습니다.',
    takeaway: '세기 전에 같은 대상이 여러 이름으로 적혀 있지 않은지 봅니다.',
    captions: ['같은 나라, 두 이름', '하나의 이름으로 맞춥니다', '이름을 맞춘 뒤 다시 셉니다'], picture: beat => <MergeDemo beat={beat} /> },
]

export function missingIntros(scenes: readonly ChapterScene[]) {
  return concepts.map((concept, index) => concept && {
    content: <FitScene key={index} min={0.7} probe><ConceptDemo concept={concept} /></FitScene>,
    guide: { title: scenes[index].title, paragraphs: [concept.guide], takeaway: concept.takeaway },
  })
}

export function MissingScene({ step }: { step: number }) {
  if (step === 0) return <MissingCount />
  if (step === 1) return <BlankRows />
  if (step === 2) return <MeanFill />
  if (step === 3) return <CheckSource />
  if (step === 4) return <FillEvidence />
  if (step === 5) return <HoldRest />
  return <JoinNames />
}
