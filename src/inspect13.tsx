import { useState } from 'react'
import type { ChapterScene } from './IntroLesson'
import { FitScene, Note } from './flow'
import { Choice, useExampleSteps } from './parts'
import { ConceptDemo, type Concept } from './matplotlib12'
import { CodeLine, CodeSteps, Stat, Swap, fmt, jobKo } from './data13'
import { HBars } from './start13'
import { Doubts, LowestPay, prepConcept } from './odd13'

/* Lecture 13 · chapter 13-2: look at the data before computing. head/tail and what each column
   means, info for the blanks, describe for odd numbers, the one-dollar answers, value_counts, countries written two
   ways, and what preprocessing is. */

/* ---------- column meanings ---------- */

const columns = [
  { name: '나이', means: '나이 구간', unit: '구간 7개', example: '25-34 years old' },
  { name: '학력', means: '최종 학력', unit: '8종', example: 'Bachelor’s degree (B.A., …)' },
  { name: '직무', means: '하는 일', unit: '32종 · 대응표', example: 'Developer, back-end' },
  { name: '연차', means: '개발 일을 한 해 수', unit: '년', example: '8.0' },
  { name: '코딩기간', means: '코딩을 한 해 수', unit: '년', example: '14.0' },
  { name: '거주국', means: '지금 사는 나라(국적 아님)', unit: '177개', example: 'Ukraine' },
  { name: '통화', means: '연봉을 적은 돈의 단위', unit: '142종', example: 'EUR European Euro' },
  { name: '원래금액', means: '그 통화로 적은 연봉', unit: '통화 단위', example: '52800.0' },
  { name: '연봉', means: '달러로 바꾼 1년 급여', unit: '달러', example: '61256.0' },
  { name: 'AI사용', means: 'AI 도구 사용 빈도', unit: '5종', example: 'Yes, I use AI tools daily' },
  { name: '개발자구분', means: '코딩과의 관계(직업 개발자인지)', unit: '6종', example: 'I am a developer by profession' },
  { name: '고용상태', means: '지금 일하는 상태', unit: '6종', example: 'Employed' },
] as const

const headRows = [
  [1, '25-34 years old', 'Developer, mobile', 8, 'Ukraine', 61256],
  [2, '25-34 years old', 'Developer, back-end', 2, 'Netherlands', 104413],
  [3, '35-44 years old', 'Developer, front-end', 10, 'Ukraine', 53061],
] as const
const tailRows = [
  [49189, '35-44 years old', 'Architect, software or s…', 17, 'Italy', 'NaN'],
  [49190, '25-34 years old', 'NaN', 'NaN', 'NaN', 'NaN'],
  [49191, '18-24 years old', 'Student', 'NaN', 'NaN', 'NaN'],
] as const
const showCols = ['나이', '직무', '연차', '거주국', '연봉']
const jobSample = ['Developer, full-stack', 'Developer, back-end', 'Developer, front-end', 'AI/ML engineer', 'Student'] as const

function HeadTail() {
  const [end, setEnd] = useState<'head' | 'tail'>('head')
  const [col, setCol] = useState(2)
  const rows = end === 'head' ? headRows : tailRows
  const picked = columns[col]
  return <div className="flow-stack c13-scene">
    <Choice label="앞 또는 뒤" value={end} onChange={setEnd} center options={[{ value: 'head', label: 'head(3)' }, { value: 'tail', label: 'tail(3)' }]} />
    <div className="c13-row">
      <table className="out-table c13-table">
        <thead><tr><th>일련번호</th>{showCols.map(name => <th key={name} data-mark={name === picked.name || undefined}>{name}</th>)}</tr></thead>
        <tbody>{rows.map(row => <tr key={row[0]}>{row.map((cell, c) => c === 0 ? <th key={c}>{cell}</th>
          : <td key={c} data-mark={showCols[c - 1] === picked.name || undefined} data-nan={cell === 'NaN' || undefined}>{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
    <Choice label="열 고르기" value={col} onChange={setCol} center options={columns.map((item, i) => ({ value: i, label: item.name }))} />
    <Swap show={col}>
      {columns.map((item, i) => <div className="c13-colinfo" key={i}>
        <Stat label="뜻" value={item.means} />
        <Stat label="단위·종류" value={item.unit} />
        <Stat label="예" value={<code>{item.example}</code>} />
        {item.name === '직무' && <ul className="c13-ko">{jobSample.map(name => <li key={name}><code>{name}</code><span>{jobKo[name]}</span></li>)}<li className="c13-more">… 32종 대응표</li></ul>}
      </div>)}
    </Swap>
    <Note tone={end === 'tail' ? 'warn' : 'info'}>{end === 'tail' ? '뒤쪽 세 사람은 연봉이 NaN입니다. 49190번은 나이·학력·코딩기간만 적었습니다.' : picked.name === '원래금액' ? '응답자가 고른 통화로 적은 금액입니다. 같은 100이라도 100엔과 100달러는 다릅니다.' : picked.name === '연봉' ? '원래금액을 달러로 바꾼 1년 급여입니다. 나라가 달라도 같은 단위로 비교할 수 있습니다.' : '열이 12개라 표에는 다섯 열만 골라 보여 줍니다. 열을 누르면 뜻과 단위가 나옵니다.'}</Note>
  </div>
}

/* ---------- info: how many values each column has ---------- */

const infoRows = [['나이', 49191], ['학력', 48149], ['직무', 43680], ['연차', 42893], ['코딩기간', 43042], ['거주국', 35437], ['통화', 35437], ['원래금액', 24866], ['연봉', 23947], ['AI사용', 33720], ['개발자구분', 49191], ['고용상태', 48339]] as const
const total = 49191

function FillBars({ sorted = false, show = true }: { sorted?: boolean; show?: boolean }) {
  const rows = sorted ? [...infoRows].sort((a, b) => a[1] - b[1]) : infoRows
  return <ul className="c13-fill">{rows.map(([name, count]) => <li key={name}>
    <span className="c13-fill-name">{name}</span>
    <span className="c13-fill-track"><span className="c13-fill-have" style={{ width: show ? `${(count / total) * 100}%` : '0%' }} /></span>
    <span className="c13-fill-count">{show ? fmt(count) : ''}</span>
  </li>)}</ul>
}

const infoSteps = ['행 수 보기', 'info() 실행', '빈칸 많은 순으로'] as const
const infoCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'print(data.shape)', 'data.info()', 'data.isna().sum().sort_values(ascending=False)']
const infoNotes = [
  '열마다 값이 몇 개 들었는지 봅니다. 행은 49,191개입니다.',
  '49,191행 × 12열 · 일련번호를 인덱스로 옮겨 13열에서 12열이 되었습니다.',
  '나이와 개발자구분만 49,191개가 꽉 찼습니다. 연봉은 23,947개로 절반이 넘게 비었습니다. 처리 방법은 13-3에서 정합니다.',
  '빈칸이 많은 열부터 봅니다. 연봉·원래금액·거주국·통화가 함께 비어 있습니다.',
]

function InfoScene() {
  const { beat, controls } = useExampleSteps(infoSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <div className="c13-row">
      <Stat label="행" value={beat >= 1 ? '49,191' : '?'} />
      <Stat label="열" value={beat >= 1 ? '12' : '?'} />
    </div>
    <FillBars show={beat >= 2} sorted={beat >= 3} />
    <CodeSteps codes={infoCode} beat={beat} />
    <Note tone={beat >= 2 ? 'warn' : 'info'}>{infoNotes[beat]}</Note>
  </div>
}

/* ---------- describe: odd numbers ---------- */

const descCols = ['연차', '코딩기간', '원래금액', '연봉'] as const
const descRows: readonly (readonly [string, ...string[]])[] = [
  ['count', '42893', '43042', '24866', '23947'],
  ['mean', '13.4', '16.6', '2.2e+70', '101761.5'],
  ['std', '10.8', '11.8', '3.5e+72', '461756.9'],
  ['min', '1.0', '1.0', '0.0', '1.0'],
  ['25%', '5.0', '8.0', '55000.0', '38171.0'],
  ['50%', '10.0', '14.0', '105000.0', '75320.0'],
  ['75%', '20.0', '24.0', '240000.0', '120596.0'],
  ['max', '100.0', '100.0', '5.6e+74', '50000000.0'],
]
const odd = [
  { label: '연봉 최솟값', cells: [[3, 4]], text: '연봉 1달러 · 1년 급여가 맞을까요? 다음 장면에서 원래 응답을 확인합니다.' },
  { label: '연봉 최댓값', cells: [[7, 4]], text: '연봉 5천만 달러 · 정말일까요?' },
  { label: '연차 최댓값', cells: [[7, 1], [7, 2]], text: '연차 100년, 코딩 100년 · 사람이 일할 수 있는 기간일까요?' },
  { label: '원래금액', cells: [[1, 3], [7, 3]], text: '5.6 × 10^74 · 74자리 숫자를 적은 사람이 있습니다.' },
  { label: '평균 vs 중앙값', cells: [[1, 4], [5, 4]], text: '평균 101,762가 중앙값 75,320보다 큽니다. 어떤 값이 평균을 크게 만들었을까요? 13-4에서 확인합니다.' },
  { label: '25% · 50% · 75%', cells: [[4, 4], [5, 4], [6, 4]], text: '연봉을 작은 순으로 줄 세웠을 때 25% 자리 38,171, 가운데(50%) 75,320, 75% 자리 120,596입니다. 가운데 절반이 이 사이에 있습니다.' },
  { label: '표준편차', cells: [[2, 4]], text: '연봉 표준편차(std) 461,757은 평균보다도 큽니다. 아주 큰 값 몇 개가 퍼진 정도까지 크게 만듭니다.' },
] as const

const textRows = [
  ['count', '49191', '43680', '35437', '33720'],
  ['unique', '7', '32', '177', '5'],
  ['top', '25-34세', '풀스택', '미국', '매일'],
  ['freq', '16519', '12351', '7233', '15883'],
] as const

function Describe() {
  const [pick, setPick] = useState(0)
  const text = pick === odd.length
  const marks = (text ? [] : odd[pick].cells) as readonly (readonly number[])[]
  const on = (r: number, c: number) => marks.some(([mr, mc]) => mr === r && mc === c) || undefined
  return <div className="flow-stack c13-scene">
    <Choice label="이상한 숫자 찾기" value={pick} onChange={setPick} center options={[...odd.map((item, i) => ({ value: i, label: item.label })), { value: odd.length, label: '글자 열' }]} />
    <div className="c13-scroll"><table className="out-table c13-table c13-describe">
      <thead><tr><th />{(text ? ['나이', '직무', '거주국', 'AI사용'] : descCols).map(name => <th key={name}>{name}</th>)}</tr></thead>
      <tbody>{(text ? textRows : descRows).map((row, r) => <tr key={row[0]}><th>{row[0]}</th>{row.slice(1).map((cell, c) => <td key={c} data-mark={on(r, c + 1)}>{cell}</td>)}</tr>)}</tbody>
    </table></div>
    <CodeLine code={text ? 'print(data.describe(exclude="number"))' : 'print(data.describe().round(1))'} />
    <Note tone={text ? 'info' : 'warn'}>{text ? '글자 열은 평균 대신 값이 있는 칸(count), 종류 수(unique), 가장 많은 값(top), 그 횟수(freq)를 보여 줍니다. 거주국은 35,437칸만 있어 13,754칸이 비어 있습니다.' : odd[pick].text}</Note>
  </div>
}

/* ---------- value_counts ---------- */

const ages = [['25-34', 16519, 0.336], ['35-44', 13241, 0.269], ['18-24', 9210, 0.187], ['45-54', 6275, 0.128], ['55-64', 2626, 0.053], ['65+', 942, 0.019], ['응답 안 함', 378, 0.008]] as const

function ValueCounts() {
  const [ratio, setRatio] = useState(false)
  return <div className="flow-stack c13-scene">
    <Choice label="개수 또는 비율" value={ratio ? 1 : 0} onChange={v => setRatio(v === 1)} center options={[{ value: 0, label: 'value_counts()' }, { value: 1, label: 'normalize=True' }]} />
    <HBars rows={ages.map(([label, count, share]) => ({ label: label + '세', value: ratio ? Math.round(share * 1000) / 10 : count }))} unit={ratio ? '%' : '명'} />
    <CodeLine code={ratio ? 'data["나이"].value_counts(normalize=True)' : 'data["나이"].value_counts()'} />
    <Note tone="info">{ratio ? '분모는 전체 응답자 49,191명입니다. 이 설문의 응답자 중 33.6%가 25~34세입니다.' : '많은 순으로 셉니다. 25~34세가 16,519명입니다. 나이 열에는 빈칸이 없어 모두 더하면 49,191명입니다.'}</Note>
  </div>
}

/* ---------- countries ---------- */

const topCountries = [['미국', 7233], ['독일', 3025], ['인도', 2547], ['영국', 2042], ['프랑스', 1409], ['캐나다', 1305]] as const
const koreaNames = [['South Korea', 48, 'kr'], ['Republic of Korea', 38, 'kr'], ['North Korea', 6, 'nk'], ["Democratic People's Republic of Korea", 4, 'nk']] as const

function KoreaTags({ merged }: { merged: boolean }) {
  return <div className="c13-tags" data-merged={merged || undefined}>
    {koreaNames.map(([name, count, kind]) => <span key={name} className="c13-name-tag" data-kind={kind}>
      <code>{merged && name === 'Republic of Korea' ? <><s>{name}</s> → South Korea</> : name}</code><b>{count}</b>
    </span>)}
    {merged && <span className="c13-merge-total"><code>South Korea</code><b>86</b></span>}
  </div>
}

const ctySteps = ['거주국 세기', 'Korea가 들어간 이름 찾기', 'replace로 합치기', '한국 다시 세기'] as const
const ctyCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'data["거주국"].value_counts()', '[name for name in data["거주국"].dropna().unique() if "Korea" in name]',
  'data["거주국"] = data["거주국"].replace({"Republic of Korea": "South Korea"})', '(data["거주국"] == "South Korea").sum()']
const ctyNotes = [
  '나라마다 응답자 수가 비슷할까요? 한국은 몇 명일까요?',
  '177개 나라 · 미국 7,233명이 가장 많습니다. 13,754명은 거주국이 비어 있습니다.',
  '한국을 가리키는 이름이 두 가지입니다. 나머지 두 이름은 북한입니다. Korea가 들어간다고 모두 합치면 안 됩니다.',
  '같은 나라를 다르게 적은 값은 하나로 맞춥니다. 북한 표기는 다른 나라라 그대로 둡니다.',
  '48명 + 38명 = 86명입니다. 직무별로 나누면 그룹마다 몇 명이 남을까요? 13-6에서 확인합니다.',
]

function Countries() {
  const { beat, controls } = useExampleSteps(ctySteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat === 0 ? 0 : beat === 1 ? 1 : 2}>
      {[
        <div className="c13-row" key="0"><Stat label="거주국" value="?" /><Stat label="한국" value="?" /></div>,
        <div className="c13-col" key="1"><HBars rows={topCountries.map(([label, value]) => ({ label, value }))} unit="명" /><span className="c13-chapter">… 171개 나라 더 · 빈칸 13,754</span></div>,
        <KoreaTags key="2" merged={beat >= 3} />,
      ]}
    </Swap>
    <CodeSteps codes={ctyCode} beat={beat} />
    <Note tone={beat === 2 ? 'warn' : beat === 4 ? 'good' : 'info'}>{ctyNotes[beat]}</Note>
  </div>
}

/* ---------- concept demos ---------- */

function MergeDemo({ beat }: { beat: number }) {
  return <div className="c13-merge-demo" data-beat={beat}>
    <span className="c13-name-tag" data-kind="kr"><code>South Korea</code><b>48</b></span>
    <span className="c13-name-tag" data-kind="kr"><code>Republic of Korea</code><b>38</b></span>
    <span className="c13-envelope"><code>South Korea</code><b>{beat >= 1 ? '?' : ''}</b></span>
  </div>
}

/* Two classes with the same mean, a narrow and a wide hill; then the salary histogram (0 ~ 300,000,
   25,000-dollar bins, values as in 13-3) with its quartiles and the mean pulled to the right. */
const hill = (sd: number) => Array.from({ length: 41 }, (_, i) => { const x = i / 40; return [x, Math.exp(-((x - 0.5) ** 2) / (2 * sd * sd))] })
const hillPath = (sd: number) => {
  const pts = hill(sd), top = Math.max(...pts.map(p => p[1]))
  return 'M' + pts.map(([x, y]) => `${(8 + x * 184).toFixed(1)} ${(92 - y / top * 70 * (0.09 / sd) ** 0.5).toFixed(1)}`).join('L')
}
const salaryBins = [4324, 3465, 4102, 3691, 2627, 1647, 1323, 772, 660, 310, 275, 114]

function Spread({ beat }: { beat: number }) {
  if (beat <= 1) return <div className="c13-spread">
    {([[0.09, 'A 그룹 · 월급이 비슷함', '표준편차 작음'], [0.2, 'B 그룹 · 월급이 흩어짐', '표준편차 큼']] as const).map(([sd, name, std]) =>
      <figure key={name} className="c13-spread-fig">
        <svg viewBox="0 0 200 110" aria-hidden="true">
          <path className="c13-spread-hill" d={hillPath(sd) + 'L192 92L8 92Z'} />
          <path className="c13-lc-axis" d="M4 92H196" />
          <path className="c13-spread-mean" d="M100 14V96" />
          {beat >= 1 && <g className="c13-spread-sd"><path d={`M${100 - sd * 184} 102H${100 + sd * 184}`} /><path d={`M${100 - sd * 184} 98V106M${100 + sd * 184} 98V106`} /></g>}
        </svg>
        <figcaption>{name}<span>평균 900만 원</span>{beat >= 1 && <b>{std}</b>}</figcaption>
      </figure>)}
  </div>
  const top = Math.max(...salaryBins), x = (v: number) => `${v / 3000}%`
  return <div className="c13-skew">
    <div className="c13-skew-bars">{salaryBins.map((v, i) => <i key={i} style={{ height: `${v / top * 100}%` }} />)}
      {beat === 2 && ([[38171, '25%'], [75320, '50%'], [120596, '75%']] as const).map(([v, t]) => <span key={t} className="c13-skew-q" style={{ left: x(v) }}><em>{t}</em></span>)}
      {beat >= 3 && <><span className="c13-skew-line" data-kind="median" style={{ left: x(75320) }}><em>중앙값 75,320</em></span>
        <span className="c13-skew-line" data-kind="mean" style={{ left: x(101762) }}><em>평균 101,762</em></span></>}
    </div>
    <div className="c13-skew-axis">{['0', '10만', '20만', '30만 달러'].map((t, i) => <span key={t} style={{ left: `${i / 3 * 100}%` }}>{t}</span>)}</div>
    {beat >= 3 && <small className="c13-skew-tail">큰 값이 오른쪽에 길게 이어짐</small>}
  </div>
}

/* The survey's answerers are a sample of all developers, and not a random one. */
const dots = Array.from({ length: 90 }, (_, i) => { const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 90); return [50 + Math.cos(a) * r * 44, 50 + Math.sin(a) * r * 44] })
function Sample({ beat }: { beat: number }) {
  const inside = ([x, y]: readonly number[]) => (x - 64) ** 2 + (y - 40) ** 2 < 24 ** 2
  return <div className="c13-sample" data-beat={beat}>
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle className="c13-sample-all" cx="50" cy="50" r="48" />
      {dots.map((p, i) => <circle key={i} className="c13-sample-dot" data-in={beat >= 1 && inside(p) || undefined} cx={p[0]} cy={p[1]} r="1.8" />)}
      {beat >= 1 && <circle className="c13-sample-ring" cx="64" cy="40" r="24" />}
    </svg>
    <ul className="c13-sample-legend">
      <li data-on><i data-kind="all" /><b>모집단</b><span>알고 싶은 전체 · 세상의 모든 개발자</span></li>
      <li data-on={beat >= 1 || undefined}><i data-kind="in" /><b>표본</b><span>실제로 답한 49,191명</span></li>
      <li data-on={beat >= 2 || undefined}><i data-kind="bias" /><b>응답자 편향</b><span>Stack Overflow를 쓰고, 설문을 보고, 답할 시간이 있는 사람</span></li>
      <li data-on={beat >= 3 || undefined}><i data-kind="say" /><b>말하는 법</b><span>“응답자의 33.6%가 25~34세” · 모든 개발자로 넓히지 않음</span></li>
    </ul>
  </div>
}

const concepts: readonly (Concept | undefined)[] = [
  undefined,
  { title: 'info', definition: '`info()`는 열마다 값이 들어 있는 개수(non-null)와 자료형을 한 번에 보여 줍니다.',
    guide: '행 수와 열마다 값의 개수를 비교하면 빈칸이 있는 열이 보입니다. 숫자로 계산할 열의 자료형도 함께 확인합니다.',
    takeaway: '행 수보다 적은 열에는 빈칸이 있습니다.',
    captions: ['열마다 칸이 49,191개', '값이 있는 만큼 채워집니다', '주황색으로 남은 부분이 빈칸입니다'],
    picture: beat => <div className="c13-fill-demo" data-beat={beat}><FillBars show={beat >= 1} /></div> },
  { title: '표준편차와 분포 모양', definition: '**표준편차(std)**는 값들이 평균에서 얼마나 떨어져 퍼져 있는지를 나타냅니다. **사분위수**는 값을 작은 순으로 줄 세웠을 때 25% · 50% · 75% 자리의 값입니다.',
    guide: '연습용으로 만든 두 그룹은 평균 월급이 900만 원으로 같습니다. 한 그룹은 모두 비슷하게 받고, 다른 그룹은 사람마다 크게 다릅니다. 평균 하나로는 이 차이가 보이지 않습니다. 이어서 실제 연봉의 분포를 봅니다.',
    takeaway: '평균 옆에 **퍼진 정도(표준편차, 사분위수)**를 함께 봅니다. 아주 큰 값이 있으면 평균이 중앙값보다 커질 수 있습니다.',
    captions: ['평균이 같은 두 그룹 · 퍼진 모양이 다름', '표준편차 = 평균에서 떨어진 정도 · 넓게 퍼질수록 큼', '연봉을 줄 세운 25% · 50% · 75% 자리', '큰 값이 길게 이어지면 평균이 중앙값보다 커짐'],
    picture: beat => <Spread beat={beat} /> },
  undefined,
  { title: '표본과 응답자', definition: '**모집단**은 알고 싶은 전체이고, **표본**은 실제로 조사한 일부입니다. 이 설문은 답한 사람만 담고 있습니다.',
    guide: '개발자라도 Stack Overflow를 쓰지 않거나 설문을 보지 못했다면 이 자료에 없습니다. 답한 사람이 전 세계 개발자를 고르게 대표한다고 볼 수 없습니다.',
    takeaway: '결과는 **“응답자의 몇 %”**로 말합니다. 모든 개발자에 대한 말로 넓히지 않습니다.',
    captions: ['모집단 = 알고 싶은 전체', '표본 = 실제로 답한 사람', '답하는 사람은 한쪽에 몰려 있을 수 있음 = 응답자 편향', '“응답자의 33.6%가 25~34세”라고 말합니다'],
    picture: beat => <Sample beat={beat} /> },
  { title: '같은 대상, 다른 이름', definition: '같은 대상을 여러 방식으로 적은 값을 하나로 맞추는 일을 **표기 통일**이라고 합니다. `replace({바꿀 값: 새 값})`은 열 안의 값을 사전에 적은 대로 바꾼 새 Series를 돌려줍니다.',
    guide: '표에는 한국이 두 이름으로 적혀 있습니다. 이름이 다르면 pandas는 다른 나라로 셉니다. 세기 전에 하나로 맞추고, 이름이 비슷한 다른 나라는 합치지 않습니다.',
    takeaway: '세기 전에 같은 대상이 여러 이름으로 적혀 있지 않은지 봅니다.',
    captions: ['같은 나라, 두 이름', '하나의 이름으로 맞춥니다', '이름을 맞춘 뒤 다시 셉니다'], picture: beat => <MergeDemo beat={beat} /> },
  prepConcept,
]

export function inspectIntros(scenes: readonly ChapterScene[]) {
  return concepts.map((concept, index) => concept && {
    content: <FitScene key={index} min={0.7} probe><ConceptDemo concept={concept} /></FitScene>,
    guide: { title: scenes[index].title, paragraphs: [concept.guide], takeaway: concept.takeaway },
  })
}

export function InspectScene({ step }: { step: number }) {
  return [<HeadTail />, <InfoScene />, <Describe />, <LowestPay />, <ValueCounts />, <Countries />, <Doubts />][step]
}
