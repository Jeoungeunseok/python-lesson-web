import { useState } from 'react'
import type { ChapterScene } from './IntroLesson'
import { FitScene, Note } from './flow'
import { Choice, useExampleSteps } from './parts'
import { ConceptDemo, type Concept } from './matplotlib12'
import { CodeLine, CodeSteps, Stat, Swap, fmt } from './data13'
import { HBars } from './start13'

/* Lecture 13 · chapter 13-5: practice — a monthly pay column and group means. A derived column
   (÷ 12 × 1,458), astype only counts when assigned back, min-max and standard scaling (the last preprocessing step), the world and Korea, groupby by country
   (small groups float to the top, so keep countries with 300+ people), bars that start at zero,
   and mean by education with the head count next to it. Values: pandas 2.2.3 on SO2025_Salary.csv. */

/* ---------- 1. practice guide ---------- */

/** The shape of the finished table: the numbers stay '?' until the student fills them in the notebook. */
function Shape({ head, rows }: { head: readonly string[]; rows: readonly (readonly string[])[] }) {
  return <table className="out-table c13-table"><thead><tr>{head.map(h => <th key={h}>{h}</th>)}</tr></thead>
    <tbody>{rows.map(row => <tr key={row[0]}>{row.map((cell, i) => i ? <td key={i}>{cell}</td> : <th key={i}>{cell}</th>)}</tr>)}</tbody></table>
}

const guide = [
  { name: '월급 열', question: '연봉(달러)을 월급(원)으로 바꾸면?', tools: ['/ 12 * 1458', 'astype(int)'],
    result: () => <Shape head={['일련번호', '연봉', '월급']} rows={[['1', '61256', '?'], ['2', '104413', '?'], ['3', '53061', '?']]} /> },
  { name: '스케일링', question: '단위가 다른 연봉과 연차를 비슷한 크기로 맞추면?', tools: ['min · max', 'mean · std'],
    result: () => <Shape head={['일련번호', '연봉', '연차']} rows={[['1', '?', '?'], ['2', '?', '?'], ['3', '?', '?']]} /> },
  { name: '전체와 한국', question: '전체와 한국 거주 응답자의 평균 월급은 얼마일까?', tools: ['mean', 'median', 'unique'],
    result: () => <Shape head={['대상', '평균', '중앙값', '인원']} rows={[['전체', '?', '?', '?'], ['한국 거주', '?', '?', '?']]} /> },
  { name: '나라별', question: '나라별 평균 월급은 얼마나 다를까?', tools: ['groupby', 'agg', 'sort_values'],
    result: () => <Shape head={['거주국', 'mean', 'count']} rows={[['미국', '?', '?'], ['독일', '?', '?'], ['…', '…', '…']]} /> },
  { name: '막대', question: '나라별 평균을 한눈에 비교하려면?', tools: ['plt.barh'],
    result: () => <Shape head={['가로 막대그래프', '축']} rows={[['나라별 평균 월급(만 원)', '0부터 시작']]} /> },
  { name: '학력별', question: '학력별 평균과 인원은 어떻게 될까?', tools: ['groupby', 'agg'],
    result: () => <Shape head={['학력', 'mean', 'count']} rows={[['학사', '?', '?'], ['석사', '?', '?'], ['…', '…', '…']]} /> },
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
        <div className="c13-map-result"><span className="c13-tag">완성할 모양</span>{item.result()}</div>
      </div>)}
    </Swap>
    <Note tone="info">13-4에서 만든 분석용 표 <code>clean</code>(19,024행)으로 시작합니다. 노트북에서 직접 실행합니다.</Note>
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

const colSteps = ['12로 나누기', '환율 곱하기', 'astype만 실행', '열에 다시 저장하기'] as const
const colCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'clean["월급"] = clean["연봉"] / 12', 'clean["월급"] = clean["월급"] * 1458', 'clean["월급"].astype(int)', 'clean["월급"] = clean["월급"].astype(int)']
const colNotes = ['13-4에서 만든 분석용 표 clean에 월급 열을 새로 만듭니다.', '연봉 열의 모든 값을 한 번에 12로 나눴습니다. 한 달치 달러 금액입니다.', '1달러를 1,458원으로 놓고 곱했습니다. 소수점이 남아 float64입니다.',
  '정수로 바꾼 결과가 화면에만 나옵니다. 표의 월급 열은 그대로 float64입니다.', '월급 열에 다시 저장해 int64가 되었습니다. astype(int)는 반올림하지 않고 소수점 아래를 버립니다. 이 금액은 환산한 월급이며 실수령액이 아닙니다.'] as const

function MonthlyColumn() {
  const { beat, controls } = useExampleSteps(colSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <div className="c13-row">
      <PayColumn stage={([0, 1, 2, 2, 3] as const)[beat]} typeLabel={beat === 4 ? 'int64' : 'float64'} />
      <div className="c13-astype" data-on={beat === 3 || undefined} aria-hidden={beat !== 3}>
        <span className="c13-tag">화면에만 나온 결과</span>
        <code>7442604<br />12686179<br />6446911</code>
        <small>표에는 저장 안 됨</small>
      </div>
    </div>
    <CodeSteps codes={colCode} beat={beat} />
    <Note tone={beat === 3 ? 'warn' : 'info'}>{colNotes[beat]}</Note>
  </div>
}

/* ---------- 3. scaling: the last preprocessing step ---------- */

/* 연봉 and 연차 of respondents 1 ~ 3 as they are, min-max scaled and standardized over the 19,024 rows of clean
   (연차: 18,870 values). min 1,000 · max 988,273 · mean 97,179.8 · std 83,014.4 / 1 · 60 · 13.4 · 9.5. pandas 2.2.3. */
const scaled = [
  { name: '원래 값', cols: ['연봉(달러)', '연차(년)'], rows: [['61,256', '8'], ['104,413', '2'], ['53,061', '10']], range: ['1,000 ~ 988,273', '1 ~ 60'] },
  { name: '정규화', cols: ['연봉', '연차'], rows: [['0.061', '0.119'], ['0.105', '0.017'], ['0.053', '0.153']], range: ['0 ~ 1', '0 ~ 1'] },
  { name: '표준화', cols: ['연봉', '연차'], rows: [['−0.433', '−0.574'], ['0.087', '−1.207'], ['−0.531', '−0.363']], range: ['평균 0', '평균 0'] },
] as const

function ScaleTable({ kind }: { kind: 0 | 1 | 2 }) {
  const item = scaled[kind]
  return <table className="out-table c13-table c13-scale">
    <thead><tr><th>일련번호</th>{item.cols.map(col => <th key={col} data-mark={kind > 0 || undefined}>{col}</th>)}</tr></thead>
    <tbody>{item.rows.map((row, i) => <tr key={i}><th>{i + 1}</th>{row.map((cell, c) => <td key={c} data-mark={kind > 0 || undefined}>{cell}</td>)}</tr>)}</tbody>
    <tfoot><tr><th>{kind === 2 ? '기준' : '전체 범위'}</th>{item.range.map((text, c) => <td key={c}>{text}</td>)}</tr></tfoot>
  </table>
}

const scaleSteps = ['두 열 나란히 보기', '정규화: 0부터 1까지', '표준화: 평균을 0으로', '우리 가설에도 필요할까?', '언제 스케일링할까?'] as const
const scaleCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'two = clean[["연봉", "연차"]]', '(two - two.min()) / (two.max() - two.min())', '(two - two.mean()) / two.std()',
  'standard = (two - two.mean()) / two.std()\ntwo["연봉"].corr(two["연차"])\nstandard["연봉"].corr(standard["연차"])',
  '(two.loc[1] - two.loc[2]).abs()\n(standard.loc[1] - standard.loc[2]).abs()']
const scaleNotes = ['1번 응답자의 연봉과 연차 중 어느 쪽이 더 큰 편일까요? 예상한 뒤 눌러 보세요.',
  '연봉은 1,000부터 988,273까지, 연차는 1부터 60까지입니다. 단위와 범위가 달라 숫자를 바로 비교할 수 없습니다.',
  '가장 작은 값을 0, 가장 큰 값을 1로 맞췄습니다. 1번의 연봉은 0.061, 연차는 0.119입니다. 연봉은 988,273달러 같은 큰 값 때문에 91%가 0.2보다 작은 쪽에 몰립니다.',
  '평균을 0, 표준편차를 1로 맞췄습니다. 1번은 연봉과 연차가 모두 평균보다 작고(−), 연봉이 평균에 더 가깝습니다.',
  '두 열의 상관계수는 스케일링 전과 후가 모두 0.30입니다. 가설 세 개는 원래 값으로 확인하므로 결과가 바뀌지 않습니다.',
  '1번과 2번의 차이를 원래 값으로 재면 연봉만 보입니다. 두 열을 함께 재는 일이라면 먼저 크기를 맞춥니다.'] as const
const whenScale = [
  { need: true, title: '크기를 맞춥니다', items: ['비슷한 사람 찾기 · 묶기 (거리를 잴 때)', '여러 열을 함께 배우는 모델 (신경망 등)'] },
  { need: false, title: '보통 원래 값을 씁니다', items: ['그룹 평균 비교 · 상관계수 (우리 가설)', '기준값으로 나누는 모델 (결정 트리)'] },
] as const

function Scaling() {
  const { beat, controls } = useExampleSteps(scaleSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat <= 1 ? 0 : beat - 1}>
      {[
        <ScaleTable kind={0} key="0" />, <ScaleTable kind={1} key="1" />, <ScaleTable kind={2} key="2" />,
        <div className="c13-row" key="3">
          <Stat label="연봉–연차 상관계수 · 원래 값" value="0.30" />
          <Stat label="연봉–연차 상관계수 · 표준화한 값" value="0.30" tone="good" sub="달라지지 않음" />
        </div>,
        <div className="c13-when" key="4">
          <div className="c13-row">
            <Stat label="1번과 2번의 차이 · 원래 값" value="43,157 · 6" sub="연봉(달러) · 연차(년)" />
            <Stat label="1번과 2번의 차이 · 표준화한 값" value="0.52 · 0.63" tone="good" sub="연봉 · 연차" />
          </div>
          <div className="c13-when-cards">{whenScale.map(card => <div key={card.title} data-need={card.need}><b>{card.title}</b><ul>{card.items.map(item => <li key={item}>{item}</li>)}</ul></div>)}</div>
        </div>,
      ]}
    </Swap>
    <CodeSteps codes={scaleCode} beat={beat} />
    <Note tone={beat === 2 ? 'warn' : beat >= 4 ? 'good' : 'info'}>{scaleNotes[beat]}</Note>
  </div>
}

/** Concept: five practice values on their own ruler, then on 0 ~ 1, then around the mean. */
const rulerPay = [20, 30, 40, 50, 60], rulerYears = [1, 2, 3, 4, 5]
function Rulers({ beat }: { beat: number }) {
  const line = (name: string, values: readonly number[], unit: string) => {
    const lo = Math.min(...values), hi = Math.max(...values), mean = values.reduce((a, b) => a + b) / values.length
    const sd = Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / (values.length - 1))
    const text = (v: number) => beat === 0 ? `${v}` : beat === 1 ? `${(v - lo) / (hi - lo)}` : ((v - mean) / sd).toFixed(1).replace('-0.0', '0').replace('-', '−')
    const at = (v: number) => beat === 0 ? v / 60 * 100 : 8 + (v - lo) / (hi - lo) * 84
    return <div className="c13-ruler"><b>{name}<small>{beat === 0 ? unit : beat === 1 ? '0 ~ 1' : '평균 0'}</small></b>
      <div>{values.map((v, i) => <span key={v} style={{ left: `${at(v)}%` }} data-small={beat === 0 && unit === '년' || undefined}><i />{(!(beat === 0 && unit === '년') || i === 4) && <em>{beat === 0 && unit === '년' ? '1 ~ 5' : text(v)}</em>}</span>)}</div></div>
  }
  return <div className="c13-rulers">{line('연봉', rulerPay, '천 달러')}{line('연차', rulerYears, '년')}</div>
}

/* ---------- 4. the world and Korea ---------- */

const worldSteps = ['평균 · 중앙값', '한국 이름 확인', '한국만 보기'] as const
const worldCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'clean["월급"].mean(), clean["월급"].median()', 'clean["거주국"].unique()', 'kr = clean.loc[clean["거주국"] == "South Korea", "월급"]']
const worldNotes = ['전체 평균과 한국 평균을 구합니다.', '19,024명의 평균은 1,181만 원, 중앙값은 987만 원입니다. 월급이 아주 높은 사람들이 있어 평균이 중앙값보다 큽니다.',
  '한국은 South Korea로 적혀 있습니다. 13-2에서 두 이름을 하나로 맞췄습니다. 표에 적힌 이름과 똑같이 써야 고를 수 있습니다.', '한국 거주 응답자는 28명입니다. 평균 721만 원, 중앙값 536만 원입니다. 인원이 적어 한국에 사는 개발자 전체의 월급으로 말하기 어렵습니다.'] as const

/* Monthly pay in 만 원 on a 0 ~ 4,000 axis. All: 250만-wide bins of the 19,024 people (last bin = 3,750 and up).
   Korea: the 28 people one by one. pandas 2.2.3. */
const allBins = [2156, 1979, 2787, 2947, 2386, 1807, 1263, 1038, 745, 543, 341, 218, 194, 92, 133, 395]
const korea = [225, 286, 304, 313, 321, 357, 357, 402, 402, 438, 446, 446, 536, 536, 536, 536, 554, 589, 625, 648, 729, 763, 786, 893, 1072, 1701, 1822, 3572]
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
      <span className="c13-dist-name">전체<small>19,024명</small></span>
      <div className="c13-dist-plot">
        {allBins.map((n, i) => <b key={i} className="c13-dist-bar" style={{ left: `${i * 6.25}%`, height: `${n / top * 100}%` }} />)}
        <PayMarks median={987} mean={1181} on={beat >= 1} />
      </div>
    </div>
    <div className="c13-dist-row" data-on={beat >= 3 || undefined}>
      <span className="c13-dist-name">한국<small>28명</small></span>
      <div className="c13-dist-plot c13-dist-dots">
        {korea.map((v, i) => { const col = Math.floor(pos(v) / 2); const level = stack[col] = (stack[col] ?? -1) + 1
          return <b key={i} className="c13-dist-dot" data-edge={v > 4000 || undefined} style={{ left: `${pos(v)}%`, bottom: `${level * 7}px`, transitionDelay: `${i * 0.025}s` }} /> })}
        <PayMarks median={536} mean={721} on={beat >= 3} />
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
          {['United States of America', 'Germany', 'India', 'South Korea', 'North Korea', 'Japan', '… 151개'].map(name =>
            <span key={name} className="c13-name-tag" data-kind={name === 'South Korea' ? 'pick' : name === 'North Korea' ? 'nk' : undefined}>{name}</span>)}
        </div>,
      ]}
    </Swap>
    <CodeSteps codes={worldCode} beat={beat} />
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
        <span className="c13-env-name">{name} 그룹</span>
        <span className="c13-env-chips">{toy.filter(row => row[0] === name).map((row, i) => <i key={i}>{fmt(row[1])}</i>)}</span>
        <span className="c13-env-mean" data-on={beat >= 2 || undefined}>평균 <b>{fmt(mean)}만</b> · {count}명</span>
      </div>)}
    </div>
  </div>
}

const topByMean = [['North Korea', '북한', 1, 5400], ['Angola', '앙골라', 3, 2427], ['United States of America', '미국', 4167, 2110], ['Switzerland', '스위스', 324, 1893], ['Nomadic', '정착하지 않음', 7, 1832]] as const
const groupSteps = ['거주국으로 묶기', '평균과 인원 구하기', '평균 높은 순', '300명 이상만'] as const
const groupCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'grouped = clean.groupby("거주국")["월급"]', 'country = grouped.agg(["mean", "count"])', 'country = country.sort_values("mean", ascending=False)\ncountry.head()', 'big = country[country["count"] >= 300]']
const groupNotes = ['19,024명을 사는 나라별로 나눕니다. 작은 네모 하나가 한 나라입니다.', '151개 나라의 그룹으로 나눴습니다. 아직 평균은 구하지 않았습니다.', '그룹마다 평균과 인원을 구했습니다. 135개국은 300명이 안 되고, 18개국은 1명뿐입니다.',
  '맨 위는 응답자가 1명이고, 그다음은 3명입니다. 몇 사람의 답을 그 나라의 평균으로 보기는 어렵습니다.', '300명 이상인 16개국만 남깁니다. 13,956명으로 분석용 응답의 73%입니다. 300명은 이번 실습에서 정한 기준입니다.'] as const

/** 151 countries as squares, most people first: 16 with 300+ people, 18 with a single person. */
function Waffle({ beat }: { beat: number }) {
  return <div className="c13-waffle">
    <div className="c13-waffle-grid" aria-label="나라 151개">
      {Array.from({ length: 151 }, (_, i) => <i key={i} data-big={beat >= 4 && i < 16 || undefined} data-one={beat === 2 && i >= 133 || undefined} data-on={beat >= 1 || undefined} style={{ transitionDelay: `${i * 0.004}s` }} />)}
    </div>
    <div className="c13-waffle-key">
      <p data-on={beat >= 1 || undefined}><b>{beat >= 1 ? '151' : '?'}</b>개 나라 그룹</p>
      <p data-on={beat === 2 || undefined}><i data-one /> 1명뿐 <b>18</b>개국 · 300명 미만 135개국</p>
      <p data-on={beat >= 4 || undefined}><i data-big /> 300명 이상 <b>16</b>개국 · 13,956명(73%)</p>
    </div>
  </div>
}

function ByCountry() {
  const { beat, controls } = useExampleSteps(groupSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat === 3 ? 1 : 0}>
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
    <CodeSteps codes={groupCode} beat={beat} />
    <Note tone={beat === 3 ? 'warn' : 'info'}>{groupNotes[beat]}</Note>
  </div>
}

/* ---------- 5. bars that start at zero ---------- */

const countries = [['미국', 2110, 4167], ['스위스', 1893, 324], ['호주', 1375, 461], ['영국', 1343, 1232], ['캐나다', 1267, 746], ['네덜란드', 1115, 499], ['독일', 1086, 1658], ['프랑스', 950, 822],
  ['스웨덴', 935, 411], ['스페인', 915, 453], ['체코', 870, 303], ['폴란드', 861, 498], ['이탈리아', 701, 470], ['브라질', 520, 503], ['우크라이나', 474, 531], ['인도', 399, 878]] as const

function CountryBars() {
  const [from, setFrom] = useState(0)
  return <div className="flow-stack c13-scene">
    <Choice label="가로축 시작" value={from} onChange={setFrom} center options={[{ value: 0, label: '0부터' }, { value: 300, label: '300만부터' }]} />
    <div className="c13-wide"><HBars small unit="만" min={from} rows={countries.map(([label, value]) => ({ label, value }))} mark={[0, 15]} /></div>
    <CodeLine code={'bars = big.sort_values("mean")\nplt.barh(bars.index, bars["mean"] / 10000)    # 만 원 단위'} />
    <Note tone={from ? 'warn' : 'info'}>{from
      ? '300만부터 그리면 인도 막대가 거의 사라져 미국과 20배 넘게 차이 나 보입니다. 실제로는 약 5.3배입니다.'
      : '막대의 길이가 값이므로 축은 0부터 시작합니다. 미국 2,110만 원은 인도 399만 원의 약 5.3배입니다.'}</Note>
  </div>
}

/* ---------- 6. education: mean with head count ---------- */

const education = [['초등학교', 'Primary/elementary school', 1059, 80], ['고등학교', 'Secondary school', 962, 820], ['대학 중퇴', 'Some college/university', 1118, 2175], ['전문학사', 'Associate degree', 1084, 619],
  ['학사', 'Bachelor’s degree', 1190, 8729], ['석사', 'Master’s degree', 1206, 5609], ['박사·전문', 'Professional degree', 1417, 841], ['기타', 'Other', 873, 139]] as const
const eduSteps = ['학력별 평균', '인원 함께 보기', '초등학교 80명'] as const
const eduCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'edu = clean.groupby("학력")["월급"].mean()', 'edu = clean.groupby("학력")["월급"].agg(["mean", "count"])', 'edu.sort_values("count").head(2)']
const eduNotes = ['학력별 평균 월급은 어떤 순서일지 예상해 보세요. 학력은 영어로 8가지이고 그림에는 한글로 적었습니다.', '고등학교 962만 원, 학사 1,190만 원, 석사 1,206만 원입니다. 그런데 초등학교가 고등학교보다 높게 나왔습니다. 무엇을 확인해야 할까요?',
  '인원을 붙이면 학사는 8,729명, 초등학교는 80명입니다. 그룹의 크기가 많이 다릅니다.', '80명의 평균은 몇 사람의 값에 크게 달라질 수 있습니다. 나라와 연차도 맞추지 않았으므로 학력 때문에 생긴 차이라고 말할 수 없습니다.'] as const

function EducationPay() {
  const { beat, controls } = useExampleSteps(eduSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <div className="c13-edu" data-on={beat >= 1 || undefined}>
      <HBars small unit="만" max={1500} rows={education.map(([ko, en, value, count]) => ({ label: ko, value: beat >= 1 ? value : NaN, sub: beat >= 2 ? fmt(count) + '명' : en }))}
        mark={beat >= 3 ? [0] : []} dim={beat >= 3 ? [1, 2, 3, 4, 5, 6, 7] : []} />
    </div>
    <CodeSteps codes={eduCode} beat={beat} />
    <Note tone={beat === 3 ? 'warn' : 'info'}>{eduNotes[beat]}</Note>
  </div>
}

/* ---------- intros ---------- */

/* One person changes a 3-person average a lot and a 300-person average hardly at all.
   (The ± range of the Korean mean is in the help item of 13-5.) */
function SmallGroup({ beat }: { beat: number }) {
  const swap = beat >= 1
  const small = [800, 900, swap ? 4000 : 1000], smallMean = Math.round(small.reduce((a, b) => a + b) / 3)
  return <div className="c13-small">
    {([['3명 그룹', 3, smallMean], ['300명 그룹', 300, swap ? 910 : 900]] as const).map(([name, n, mean]) =>
      <div key={name} className="c13-small-box" data-big={n > 3 || undefined}>
        <span className="c13-tag">{name}</span>
        <div className="c13-small-dots">{Array.from({ length: n === 3 ? 3 : 60 }, (_, i) => <i key={i} data-hot={swap && i === (n === 3 ? 2 : 0) || undefined} />)}{n > 3 && <small>… 300명</small>}</div>
        {n === 3 && <div className="c13-small-vals">{small.map((v, i) => <b key={i} data-hot={swap && i === 2 || undefined}>{fmt(v)}만</b>)}</div>}
        <div className="c13-small-mean" data-moved={swap && n === 3 || undefined}>평균 <b>{fmt(mean)}만</b>{swap && <em>{n === 3 ? '+1,000만' : '+10만'}</em>}</div>
      </div>)}
  </div>
}

const concepts: readonly (Concept | undefined)[] = [
  undefined,
  { title: '파생 열', definition: '**파생 열**은 이미 있는 열로 계산해 새로 만든 열입니다. `clean["월급"] = clean["연봉"] / 12 * 1458`처럼 열 전체에 한 번에 계산합니다.',
    guide: '1번 응답자의 연봉은 61,256달러입니다. 12로 나누면 한 달치 달러 금액이 되고, 1,458을 곱하면 원화 금액이 됩니다. pandas는 이 계산을 모든 응답자에게 한 번에 적용합니다.',
    takeaway: '열 이름에 `=`로 담으면 새 열이 생기고, 계산은 모든 행에 한 번에 적용됩니다.',
    captions: ['연봉 열(달러, 1년)', '칸마다 ÷ 12 → 한 달 치', '칸마다 × 1,458 → 원'], picture: beat => <PayColumn op stage={beat as 0 | 1 | 2} /> },
  { title: '스케일링', definition: '**스케일링**(Scaling)은 단위와 크기가 다른 숫자 열을 비슷한 크기로 맞추는 전처리입니다. **정규화**(Min-Max)는 가장 작은 값을 0, 가장 큰 값을 1로 맞추고, **표준화**(Standardization)는 평균을 0, 표준편차를 1로 맞춥니다.',
    guide: '연습용 다섯 응답자의 연봉은 20 ~ 60천 달러, 연차는 1 ~ 5년입니다. 같은 눈금에 놓으면 연차는 왼쪽 끝에 몰려 차이가 잘 보이지 않습니다. 두 열의 크기를 맞추면 어떻게 달라지는지 보세요.',
    takeaway: '값의 **순서와 사이 간격의 비율은 그대로**이고, 눈금만 바뀝니다.',
    captions: ['같은 눈금에 놓으면 연차가 한쪽에 몰립니다', '정규화 · 가장 작은 값 0, 가장 큰 값 1', '표준화 · 평균 0, 표준편차 1'], picture: beat => <Rulers beat={beat} /> },
  { title: '인원이 적으면 평균이 크게 달라진다', definition: '평균은 사람 수가 적을수록 **한두 사람의 값에 크게 흔들립니다.** 그래서 평균 옆에 인원을 함께 적습니다.',
    guide: '연습용 두 그룹에서 응답자 한 사람을 월급이 4,000만 원인 사람으로 바꿔 봅니다. 3명 그룹과 300명 그룹의 평균이 얼마나 달라지는지 비교하세요.',
    takeaway: '인원이 적은 그룹의 평균은 **범위와 인원**을 함께 보고 참고로만 씁니다.',
    captions: ['평균이 같은 3명 그룹와 300명 그룹', '한 사람을 많이 받는 사람으로 바꾸면', '3명 평균은 크게 뛰고 300명 평균은 거의 그대로'],
    picture: beat => <SmallGroup beat={beat} /> },
  { title: 'groupby', definition: '**groupby**는 같은 값을 가진 행끼리 묶어 그룹마다 계산합니다. `groupby("거주국")["월급"].mean()`은 나라마다 월급 평균을 냅니다.',
    guide: '여섯 응답자를 사는 나라별로 나눕니다(연습용 숫자). 미국 3명, 인도 2명, 독일 1명입니다. 나눈 다음 그룹마다 평균과 인원을 구합니다.',
    takeaway: '그룹마다 **평균과 인원을 함께** 봐야 인원이 적은 그룹을 알아볼 수 있습니다.',
    captions: ['여섯 사람의 거주국과 월급', '같은 나라끼리 한 그룹으로', '그룹마다 평균과 인원'], picture: beat => <Envelopes beat={beat} /> },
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
  return [<PracticeGuide />, <MonthlyColumn />, <Scaling />, <WorldKorea />, <ByCountry />, <CountryBars />, <EducationPay />][step]
}
