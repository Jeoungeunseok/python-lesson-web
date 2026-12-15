import { useState } from 'react'
import type { ChapterScene } from './IntroLesson'
import { FitScene, Note } from './flow'
import { Choice, useExampleSteps } from './parts'
import { ConceptDemo, type Concept } from './matplotlib12'
import { CodeLine, Stat, Swap, fmt } from './data13'
import { HBars } from './start13'

/* Lecture 13 · chapter 13-5: practice — a monthly pay column and group means. A derived column
   (÷ 12 × 1,458), astype only counts when assigned back, the world and Korea, groupby by country
   (small groups float to the top, so keep countries with 300+ people), bars that start at zero,
   and mean by education with the head count next to it. Values: pandas 2.2.3 on SO2025_Salary.csv. */

/* ---------- 1. practice guide ---------- */

const guide = [
  { name: '월급 열', question: '연봉(달러)을 월급(원)으로 바꾸면?', tools: ['/ 12 * 1458', 'astype(int)'],
    result: () => <div className="c13-row"><Stat label="1번 사람 연봉" value="61,256달러" /><Stat label="월급" value="7,442,604원" tone="info" /></div> },
  { name: '전체와 한국', question: '전체와 한국의 평균 월급은 얼마일까?', tools: ['mean', 'median', 'unique'],
    result: () => <div className="c13-row"><Stat label="전체 평균" value="1,144만" /><Stat label="한국 38명" value="805만" tone="warn" /></div> },
  { name: '나라별', question: '어느 나라 개발자가 많이 받을까?', tools: ['groupby', 'agg', 'sort_values'],
    result: () => <div className="c13-row"><Stat label="나라" value="159개국" /><Stat label="300명 이상" value="16개국" tone="info" /></div> },
  { name: '막대', question: '16개 나라를 한눈에 비교하려면?', tools: ['plt.barh'],
    result: () => <HBars small unit="만" rows={[{ label: '미국', value: 2018 }, { label: '독일', value: 1050 }, { label: '인도', value: 380 }]} /> },
  { name: '학력별', question: '학력이 높을수록 월급이 많을까?', tools: ['groupby', 'count'],
    result: () => <HBars small unit="만" rows={[{ label: '고등학교', value: 850 }, { label: '학사', value: 1161 }, { label: '박사·전문', value: 1351 }]} /> },
] as const

function PracticeGuide() {
  const [pick, setPick] = useState(0)
  return <div className="flow-stack c13-scene">
    <Choice label="실습 단계 고르기" value={pick} onChange={setPick} center options={guide.map((item, index) => ({ value: index, label: <>{index + 1} {item.name}</> }))} />
    <Swap show={pick}>
      {guide.map((item, index) => <div className="c13-map" key={index}>
        <div className="c13-map-ask">
          <span className="c13-tag">질문</span>
          <p>{item.question}</p>
          <ul className="c13-tools">{item.tools.map(tool => <li key={tool}><code>{tool}</code></li>)}</ul>
        </div>
        <div className="c13-map-result"><span className="c13-tag">끝나면 보는 결과</span>{item.result()}</div>
      </div>)}
    </Swap>
    <Note tone="info">13-4에서 만든 분석용 표 <code>clean</code>(23,177행)으로 시작합니다. 노트북에서 직접 실행합니다.</Note>
  </div>
}

/* ---------- 2. the monthly pay column ---------- */

const payRows = [[1, '61,256', '5,104.67', '7,442,604.0', '7,442,604'], [2, '104,413', '8,701.08', '12,686,179.5', '12,686,179'], [3, '53,061', '4,421.75', '6,446,911.5', '6,446,911']] as const

/** 연봉 column on the left, the new 월급 column filling cell by cell on the right. */
function PayColumn({ stage, typeLabel, op = false }: { stage: 0 | 1 | 2 | 3; typeLabel?: string; op?: boolean }) {
  return <div className="c13-paycol">
    <table className="out-table c13-table">
      <thead><tr><th>일련번호</th><th>연봉</th><th data-mark={stage > 0 || undefined}>월급{op && stage > 0 && stage < 3 && <span className="c13-op" key={stage}>{stage === 2 ? '× 1,458' : '÷ 12'}</span>}</th></tr></thead>
      <tbody>{payRows.map(([no, year, div, mul, int]) => <tr key={no}>
        <th>{no}</th><td>{year}</td>
        <td data-mark={stage > 0 || undefined}><span className="c13-paycell" key={stage}>{['', div, mul, int][stage] || '?'}</span></td>
      </tr>)}</tbody>
      <tfoot><tr><th /><td className="c13-dtype">float64</td><td className="c13-dtype">{stage ? typeLabel ?? 'float64' : ''}</td></tr></tfoot>
    </table>
  </div>
}

const colSteps = ['월급 열 만들기', 'astype만 실행', '다시 담기'] as const
const colCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'clean["월급"] = clean["연봉"] / 12 * 1458', 'clean["월급"].astype(int)', 'clean["월급"] = clean["월급"].astype(int)']
const colNotes = ['13-4에서 만든 분석용 표 clean에 월급 열을 새로 붙입니다.', '연봉 열의 모든 칸에 같은 계산이 한 번에 적용됩니다. 소수점이 남아 float64입니다.',
  '정수로 바꾼 결과가 화면에만 나오고 표의 열은 그대로 float64입니다.', '다시 담아야 열이 int64로 바뀝니다. astype(int)는 반올림이 아니라 소수점 아래를 버립니다(…179.5 → …179).'] as const

function MonthlyColumn() {
  const { beat, controls } = useExampleSteps(colSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <div className="c13-row">
      <PayColumn stage={beat === 0 ? 0 : beat === 3 ? 3 : 2} typeLabel={beat === 3 ? 'int64' : 'float64'} />
      <div className="c13-astype" data-on={beat === 2 || undefined} aria-hidden={beat !== 2}>
        <span className="c13-tag">화면에만 나온 결과</span>
        <code>7442604<br />12686179<br />6446911</code>
        <small>표에는 저장 안 됨</small>
      </div>
    </div>
    <CodeLine code={colCode[beat]} />
    <Note tone={beat === 2 ? 'warn' : 'info'}>{colNotes[beat]}</Note>
  </div>
}

/* ---------- 3. the world and Korea ---------- */

const worldSteps = ['평균 · 중앙값', '한국 이름 확인', '한국만 보기'] as const
const worldCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'clean["월급"].mean(), clean["월급"].median()', 'clean["거주국"].unique()', 'kr = clean.loc[clean["거주국"] == "South Korea", "월급"]']
const worldNotes = ['전체 평균과 한국 평균을 구합니다.', '평균 1,144만 원, 중앙값 936만 원입니다. 많이 받는 사람들이 평균을 끌어올립니다.',
  '13-2에서 Republic of Korea를 South Korea로 합쳤습니다. 이름을 정확히 알아야 고를 수 있습니다.', '한국은 38명뿐입니다. 평균 805만 원, 중앙값 491만 원으로 차이가 큽니다. 38명으로 한국에 사는 개발자 전체를 말하기는 어렵습니다.'] as const

/* Monthly pay in 만 원 on a 0 ~ 4,000 axis. All: 250만-wide bins of the 23,177 people (last bin = 3,750 and up).
   Korea: the 38 people one by one (one at 6,072만 sits past the edge). pandas 2.2.3. */
const allBins = [3129, 2572, 3343, 3440, 2775, 2140, 1426, 1187, 889, 649, 393, 254, 242, 110, 155, 473]
const korea = [18, 18, 27, 45, 89, 111, 122, 225, 286, 304, 313, 321, 357, 357, 402, 402, 438, 446, 446, 536, 536, 536, 536, 554, 589, 625, 648, 729, 763, 786, 893, 1072, 1205, 1701, 1822, 2679, 3572, 6072]
const pos = (v: number) => Math.min(v, 4000) / 4000 * 100

function PayMarks({ median, mean, on }: { median: number; mean: number; on: boolean }) {
  return <>
    <span className="c13-dist-mark" data-on={on || undefined} style={{ left: `${pos(median)}%` }}><i>중앙값 {fmt(median)}</i></span>
    <span className="c13-dist-mark c13-dist-mean" data-on={on || undefined} style={{ left: `${pos(mean)}%` }}><i>평균 {fmt(mean)}</i></span>
  </>
}

/** Everyone as a histogram, Korea as 38 single dots, each with its median and mean. */
function PayDist({ beat }: { beat: number }) {
  const top = Math.max(...allBins)
  const stack: Record<number, number> = {}
  return <div className="c13-dist">
    <div className="c13-dist-row">
      <span className="c13-dist-name">전체<small>23,177명</small></span>
      <div className="c13-dist-plot">
        {allBins.map((n, i) => <b key={i} className="c13-dist-bar" style={{ left: `${i * 6.25}%`, height: `${n / top * 100}%` }} />)}
        <PayMarks median={936} mean={1144} on={beat >= 1} />
      </div>
    </div>
    <div className="c13-dist-row" data-on={beat >= 3 || undefined}>
      <span className="c13-dist-name">한국<small>38명</small></span>
      <div className="c13-dist-plot c13-dist-dots">
        {korea.map((v, i) => { const col = Math.floor(pos(v) / 2); const level = stack[col] = (stack[col] ?? -1) + 1
          return <b key={i} className="c13-dist-dot" data-edge={v > 4000 || undefined} style={{ left: `${pos(v)}%`, bottom: `${level * 7}px`, transitionDelay: `${i * 0.025}s` }} /> })}
        <PayMarks median={491} mean={805} on={beat >= 3} />
        <span className="c13-dist-edge">6,072 →</span>
      </div>
    </div>
    <div className="c13-dist-axis">{[0, 1000, 2000, 3000, 4000].map(v => <small key={v} style={{ left: `${pos(v)}%` }}>{v === 4000 ? '4,000만 원' : fmt(v)}</small>)}</div>
  </div>
}

function WorldKorea() {
  const { beat, controls } = useExampleSteps(worldSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat === 2 ? 1 : 0}>
      {[
        <PayDist beat={beat} key="0" />,
        <div className="c13-tags" key="1">
          {['United States of America', 'Germany', 'India', 'South Korea', 'North Korea', 'Japan', '… 159개'].map(name =>
            <span key={name} className="c13-name-tag" data-kind={name === 'South Korea' ? 'pick' : name === 'North Korea' ? 'nk' : undefined}>{name}</span>)}
        </div>,
      ]}
    </Swap>
    <CodeLine code={worldCode[beat]} />
    <Note tone={beat === 3 ? 'warn' : 'info'}>{worldNotes[beat]}</Note>
  </div>
}

/* ---------- 4. group by country ---------- */

const toy = [['미국', 2100], ['인도', 350], ['미국', 1900], ['독일', 1050], ['인도', 410], ['미국', 2050]] as const
const toyGroups = [['미국', 3, 2017], ['인도', 2, 380], ['독일', 1, 1050]] as const
const tone = (name: string) => ({ 미국: 'a', 인도: 'b', 독일: 'c' } as Record<string, string>)[name]

/** Rows fall into one envelope per country; each envelope then shows its mean and head count. */
function Envelopes({ beat }: { beat: number }) {
  return <div className="c13-env">
    <ul className="c13-env-rows" data-gone={beat >= 1 || undefined}>
      {toy.map(([name, pay], i) => <li key={i} data-c={tone(name)}><b>{name}</b>{fmt(pay)}만</li>)}
    </ul>
    <span className="c13-env-arrow" data-on={beat >= 1 || undefined}>groupby("거주국") →</span>
    <div className="c13-env-boxes">
      {toyGroups.map(([name, count, mean]) => <div key={name} className="c13-env-box" data-c={tone(name)} data-on={beat >= 1 || undefined}>
        <span className="c13-env-name">{name} 봉투</span>
        <span className="c13-env-chips">{toy.filter(row => row[0] === name).map((row, i) => <i key={i}>{fmt(row[1])}</i>)}</span>
        <span className="c13-env-mean" data-on={beat >= 2 || undefined}>평균 <b>{fmt(mean)}만</b> · {count}명</span>
      </div>)}
    </div>
  </div>
}

const topByMean = [['Oman', '오만', 3, 3174], ['North Korea', '북한', 2, 2842], ['Andorra', '안도라', 4, 2536], ['Angola', '앙골라', 3, 2427], ['United States of America', '미국', 5158, 2018]] as const
const groupSteps = ['groupby', '평균 높은 순', '300명 이상만'] as const
const groupCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'country = clean.groupby("거주국")["월급"].agg(["mean", "count"])', 'country.sort_values("mean", ascending=False).head()', 'big = country[country["count"] >= 300]']
const groupNotes = ['사는 나라가 같은 사람끼리 봉투에 모아 봉투마다 평균과 인원을 셉니다.', '159개 나라의 봉투가 생겼습니다. 143개국은 300명이 안 되고, 15개국은 1명뿐입니다.',
  '1위부터 4위가 2~4명짜리 나라입니다. 북한 응답자 2명도 있습니다. 몇 명의 값이 그 나라의 평균이 됩니다.', '300명 이상인 16개국만 남깁니다. 17,075명, 분석용 행의 74%입니다. 300이라는 기준도 이유와 함께 적습니다.'] as const

/** 159 countries as squares, most people first: 16 with 300+ people, 15 with a single person. */
function Waffle({ beat }: { beat: number }) {
  return <div className="c13-waffle">
    <div className="c13-waffle-grid" aria-label="나라 159개">
      {Array.from({ length: 159 }, (_, i) => <i key={i} data-big={beat >= 3 && i < 16 || undefined} data-one={beat >= 1 && beat < 3 && i >= 144 || undefined} data-on={beat >= 1 || undefined} style={{ transitionDelay: `${i * 0.004}s` }} />)}
    </div>
    <div className="c13-waffle-key">
      <p data-on={beat >= 1 || undefined}><b>{beat >= 1 ? '159' : '?'}</b>개 나라 봉투</p>
      <p data-on={beat >= 1 && beat < 3 || undefined}><i data-one /> 1명뿐 <b>15</b>개국 · 300명 미만 143개국</p>
      <p data-on={beat >= 3 || undefined}><i data-big /> 300명 이상 <b>16</b>개국 · 17,075명(74%)</p>
    </div>
  </div>
}

function ByCountry() {
  const { beat, controls } = useExampleSteps(groupSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat === 2 ? 1 : 0}>
      {[
        <Waffle beat={beat} key="0" />,
        <table className="out-table c13-table" key="1">
          <thead><tr><th>거주국</th><th>mean(만 원)</th><th>count</th></tr></thead>
          <tbody>{topByMean.map(([en, ko, count, mean]) => <tr key={en}>
            <th>{ko} <small>{en.length > 12 ? 'United States…' : en}</small></th><td>{fmt(mean)}</td><td data-mark={count < 300 || undefined}>{fmt(count)}</td>
          </tr>)}</tbody>
        </table>,
      ]}
    </Swap>
    <CodeLine code={groupCode[beat]} />
    <Note tone={beat === 2 ? 'warn' : 'info'}>{groupNotes[beat]}</Note>
  </div>
}

/* ---------- 5. bars that start at zero ---------- */

const countries = [['미국', 2018, 5158], ['스위스', 1824, 413], ['호주', 1332, 566], ['영국', 1310, 1466], ['캐나다', 1226, 908], ['네덜란드', 1119, 611], ['독일', 1050, 2116], ['프랑스', 905, 1017],
  ['스웨덴', 904, 468], ['스페인', 873, 552], ['체코', 821, 358], ['폴란드', 816, 584], ['이탈리아', 688, 574], ['브라질', 495, 609], ['우크라이나', 467, 626], ['인도', 380, 1049]] as const

function CountryBars() {
  const [from, setFrom] = useState(0)
  return <div className="flow-stack c13-scene">
    <Choice label="가로축 시작" value={from} onChange={setFrom} center options={[{ value: 0, label: '0부터' }, { value: 300, label: '300만부터' }]} />
    <div className="c13-wide"><HBars small unit="만" min={from} rows={countries.map(([label, value]) => ({ label, value }))} mark={[0, 15]} /></div>
    <CodeLine code={'plt.barh(big.index, big["mean"] / 10000)'} />
    <Note tone={from ? 'warn' : 'info'}>{from
      ? '300만부터 그리면 인도 막대가 거의 사라져 미국과 20배 넘게 차이 나 보입니다. 실제로는 약 5.3배입니다.'
      : '막대의 길이가 값이므로 축은 0부터 시작합니다. 미국 2,018만 원은 인도 380만 원의 약 5.3배입니다.'}</Note>
  </div>
}

/* ---------- 6. education: mean with head count ---------- */

const education = [['초등학교', 'Primary/elementary school', 945, 108], ['고등학교', 'Secondary school', 850, 1155], ['대학 중퇴', 'Some college/university', 1045, 2756], ['전문학사', 'Associate degree', 1047, 771],
  ['학사', 'Bachelor’s degree', 1161, 10102], ['석사', 'Master’s degree', 1191, 6761], ['박사·전문', 'Professional degree', 1351, 1314], ['기타', 'Other', 833, 193]] as const
const eduSteps = ['학력별 평균', '인원 함께 보기', '초등학교 108명'] as const
const eduCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'edu = clean.groupby("학력")["월급"].mean()', 'edu = clean.groupby("학력")["월급"].agg(["mean", "count"])', 'edu.sort_values("count").head(2)']
const eduNotes = ['학력이 높을수록 월급이 많을까요? 학력 값은 영어 8종이고 그림에는 한글로 적었습니다.', '고등학교 850만 → 학사 1,161만 → 석사 1,191만 → 박사·전문 1,351만 원으로 오릅니다. 그런데 초등학교가 고등학교보다 높습니다.',
  '평균 옆에 인원을 함께 놓으면 학사는 10,102명, 초등학교는 108명입니다.', '108명은 평균이 몇 사람에게 크게 흔들릴 수 있는 인원입니다. 평균을 볼 때는 항상 인원을 함께 봅니다.'] as const

function EducationPay() {
  const { beat, controls } = useExampleSteps(eduSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <div className="c13-edu" data-on={beat >= 1 || undefined}>
      <HBars small unit="만" max={1400} rows={education.map(([ko, en, value, count]) => ({ label: ko, value: beat >= 1 ? value : 0, sub: beat >= 2 ? fmt(count) + '명' : en }))}
        mark={beat >= 3 ? [0] : []} dim={beat >= 3 ? [1, 2, 3, 4, 5, 6, 7] : []} />
    </div>
    <CodeLine code={eduCode[beat]} />
    <Note tone={beat === 3 ? 'warn' : 'info'}>{eduNotes[beat]}</Note>
  </div>
}

/* ---------- intros ---------- */

/* One person changes a 3-person average a lot and a 300-person average hardly at all.
   Then the plausible range of the mean: Korea 38명 805만 ± 369만, US 5,158명 2,018만 ± 35만
   (about 2 standard errors; notebooks-src/lecture13 13-5). */
function SmallGroup({ beat }: { beat: number }) {
  const swap = beat >= 1
  const small = [800, 900, swap ? 4000 : 1000], smallMean = Math.round(small.reduce((a, b) => a + b) / 3)
  if (beat <= 2) return <div className="c13-small">
    {([['3명 봉투', 3, smallMean], ['300명 봉투', 300, swap ? 910 : 900]] as const).map(([name, n, mean]) =>
      <div key={name} className="c13-small-box" data-big={n > 3 || undefined}>
        <span className="c13-tag">{name}</span>
        <div className="c13-small-dots">{Array.from({ length: n === 3 ? 3 : 60 }, (_, i) => <i key={i} data-hot={swap && i === (n === 3 ? 2 : 0) || undefined} />)}{n > 3 && <small>… 300명</small>}</div>
        {n === 3 && <div className="c13-small-vals">{small.map((v, i) => <b key={i} data-hot={swap && i === 2 || undefined}>{fmt(v)}만</b>)}</div>}
        <div className="c13-small-mean" data-moved={swap && n === 3 || undefined}>평균 <b>{fmt(mean)}만</b>{swap && <em>{n === 3 ? '+1,000만' : '+10만'}</em>}</div>
      </div>)}
  </div>
  const x = (v: number) => `${v / 2500 * 100}%`
  return <div className="c13-range">
    {([['한국 · 38명', 805, 369], ['미국 · 5,158명', 2018, 35]] as const).map(([name, mean, half]) => <div key={name} className="c13-range-row">
      <span>{name}</span>
      <div className="c13-range-track"><i style={{ left: x(mean - half), width: x(half * 2) }} /><b style={{ left: x(mean) }} />
        <em style={{ left: x(mean) }}>{fmt(mean - half)} ~ {fmt(mean + half)}만</em></div>
    </div>)}
    <div className="c13-range-axis">{[0, 500, 1000, 1500, 2000, 2500].map(v => <span key={v} style={{ left: x(v) }}>{fmt(v)}</span>)}</div>
    <small>월급 평균(만 원) · 막대 = 다른 사람들을 뽑았다면 평균이 나올 만한 범위</small>
  </div>
}

const concepts: readonly (Concept | undefined)[] = [
  undefined,
  { title: '파생 열', definition: '**파생 열**은 이미 있는 열로 계산해 새로 만든 열입니다. `clean["월급"] = clean["연봉"] / 12 * 1458`처럼 열 전체에 한 번에 계산합니다.',
    guide: '엑셀에서 한 칸에 수식을 넣고 아래로 끌어 채우는 것과 같습니다. pandas는 끌어 내리지 않아도 모든 행에 같은 계산을 적용합니다.',
    takeaway: '열 이름에 `=`로 담으면 새 열이 생기고, 계산은 모든 행에 한 번에 적용됩니다.',
    captions: ['연봉 열(달러, 1년)', '칸마다 ÷ 12 → 한 달 치', '칸마다 × 1,458 → 원'], picture: beat => <PayColumn op stage={beat as 0 | 1 | 2} /> },
  { title: '작은 묶음은 흔들린다', definition: '평균은 사람 수가 적을수록 **한두 사람의 값에 크게 흔들립니다.** 그래서 평균 옆에 인원을 함께 적습니다.',
    guide: '동전을 세 번 던져 앞면이 세 번 나와도 이상하지 않지만, 300번 던져 모두 앞면이 나오면 이상합니다. 적게 모은 결과일수록 우연이 크게 섞입니다.',
    takeaway: '한국 38명의 평균 805만 원은 **436만 ~ 1,174만 원 사이 어디든** 나올 수 있었던 값입니다. 참고로만 봅니다.',
    captions: ['평균이 같은 3명 봉투와 300명 봉투', '한 사람을 많이 받는 사람으로 바꾸면', '3명 평균은 크게 뛰고 300명 평균은 거의 그대로', '한국 38명은 범위가 넓고, 미국 5,158명은 좁음'],
    picture: beat => <SmallGroup beat={beat} /> },
  { title: 'groupby', definition: '**groupby**는 같은 값을 가진 행끼리 묶어 묶음마다 계산합니다. `groupby("거주국")["월급"].mean()`은 나라마다 월급 평균을 냅니다.',
    guide: '우편물을 동네별 봉투에 나눠 담고 봉투마다 개수를 세는 것과 같습니다. 12-2에서 연령대별로 묶었던 것과 같은 방법입니다.',
    takeaway: '묶음마다 **평균과 인원을 함께** 봐야 몇 명짜리 묶음에 속지 않습니다.',
    captions: ['여섯 사람의 거주국과 월급', '같은 나라끼리 봉투에 모음', '봉투마다 평균과 인원'], picture: beat => <Envelopes beat={beat} /> },
  undefined,
  undefined,
]

export function monthlyIntros(scenes: readonly ChapterScene[]) {
  return concepts.map((concept, index) => concept && {
    content: <FitScene key={index} min={0.7} probe><ConceptDemo concept={concept} /></FitScene>,
    guide: { title: scenes[index].title, paragraphs: [concept.guide], takeaway: concept.takeaway },
  })
}

export function MonthlyScene({ step }: { step: number }) {
  return [<PracticeGuide />, <MonthlyColumn />, <WorldKorea />, <ByCountry />, <CountryBars />, <EducationPay />][step]
}
