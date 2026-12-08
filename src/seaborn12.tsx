import { useState } from 'react'
import type { ChapterScene } from './IntroLesson'
import { Cell, FitScene, Flow, Note } from './flow'
import { Choice, useExampleSteps } from './parts'
import { PlotFigure, type Axes } from './charts12'
import { ConceptDemo, RunCell, foldSteps, type Concept } from './matplotlib12'

/* Lecture 12 · 12-3-2 Seaborn. Built out of the Notion original's optional Seaborn practice
   (mean vs sum, estimator) plus countplot, hue and lineplot (owner's request, 2026-12-01).
   Values are from the course data (KOBIS 2026-08, 100 rows; marriage 2020.csv), checked with
   pandas 2.2.3 on 2026-12-07. Examples run one statement per press, like 12-3-1. */

const order = ['전체관람가', '12세이상관람가', '15세이상관람가', '청소년관람불가']
const counts = [26, 33, 37, 3]
const sums = [1280710, 7546781, 10484115, 15453]
const means = [49258.08, 228690.33, 283354.46, 5151]
const firstRows = [['오디세이', '15세이상관람가', '9010125'], ['스파이더맨: 브랜드 뉴 데이', '12세이상관람가', '6916620'], ['사랑의 하츄핑: 고래보석의 전설', '전체관람가', '834256'], ['호프', '15세이상관람가', '680033'], ['명탐정 코난: 하이웨이의 타천사', '12세이상관람가', '406167']]
const ages = ['청소년', '청년', '중장년']
const husband = [282, 173116, 39402], wife = [1515, 182470, 29233]
const ageRange = Array.from({ length: 61 }, (_, i) => 15 + i)
const ageTotals = [17, 37, 98, 531, 1114, 1339, 1846, 2834, 4337, 7105, 11221, 17848, 24985, 31450, 35443, 34823, 32665, 29216, 25183, 21630, 17585, 15104, 13301, 10951, 9236, 7484, 5885, 5055, 4281, 3939, 3780, 3628, 3381, 3223, 3216, 3043, 2878, 2559, 2399, 2300, 2217, 1916, 1936, 1784, 1734, 1560, 1305, 1094, 908, 790, 668, 487, 464, 403, 352, 317, 254, 270, 264, 195, 150]

const countAxes: Axes = { bars: { labels: order, values: counts }, xlabel: 'rating', ylabel: 'count' }
const meanAxes: Axes = { bars: { labels: order, values: means }, xlabel: 'rating', ylabel: 'audience' }
const sumAxes: Axes = { bars: { labels: order, values: sums }, xlabel: 'rating', ylabel: 'audience' }
const groupAxes = (hue: boolean): Axes => hue
  ? { bars: { labels: ages, values: [], groups: [{ name: '남편', values: husband }, { name: '아내', values: wife }] }, legend: true, legendTitle: '구분', xlabel: '연령대', ylabel: '건수' }
  : { bars: { labels: ages, values: ages.map((_, i) => (husband[i] + wife[i]) / 2) }, xlabel: '연령대', ylabel: '건수' }
const lineAxes = (mark: boolean): Axes => ({ lines: [{ x: ageRange, y: ageTotals }], xlabel: '나이', ylabel: '건수', highlight: mark ? { x: 29, y: 35443, text: '29세 · 35,443건' } : undefined })

function MovieRows({ mark }: { mark: number }) {
  return <table className="sns-rows" aria-label="movies 표의 앞 다섯 행">
    <thead><tr><th>title</th><th data-on={mark === 1 || undefined}>rating</th><th data-on={mark === 2 || undefined}>audience</th></tr></thead>
    <tbody>{firstRows.map(([title, rating, audience]) => <tr key={title}><td>{title}</td><td data-on={mark === 1 || undefined}>{rating}</td><td data-on={mark === 2 || undefined}>{Number(audience).toLocaleString('ko-KR')}</td></tr>)}
      <tr><td colSpan={3}>… 모두 100행 (2026-08)</td></tr></tbody>
  </table>
}

const concepts: readonly Concept[] = [
  {
    title: 'Seaborn', definition: 'Matplotlib 위에 만든 시각화 라이브러리입니다. DataFrame과 열 이름을 주면 세기·평균 같은 계산을 하고 그립니다.',
    guide: '`import seaborn as sns`로 가져옵니다. plt가 도화지와 붓이라면 Seaborn은 스스로 세고 평균 내는 자동 붓입니다.',
    takeaway: '표와 열 이름을 주면 Seaborn이 세고 그립니다.',
    captions: ['표 · 영화마다 관람등급이 적힌 100행', '세기 · 등급마다 몇 편인지 Seaborn이 셉니다', '그리기 · 센 결과를 막대로'],
    /* Two things at a time: table → table + counts → counts + chart. */
    picture: beat => <div className="mpl-concept-row sns-row">
      {beat < 2 && <MovieRows mark={1} />}
      {beat >= 1 && <ol className="sns-counts">{order.map((rating, i) => <li key={rating}><b>{rating}</b><span>{counts[i]}편</span></li>)}</ol>}
      {beat >= 2 && <PlotFigure figure={{ size: [4.8, 3.2], axes: [countAxes] }} draw="on" />}
    </div>,
  },
  {
    title: 'barplot은 평균을 그려요', definition: 'sns.barplot은 x의 같은 값이 여러 행이면, 그 행들의 y 평균을 막대 높이로 씁니다.',
    guide: '전체관람가 영화는 26편, 즉 26행입니다. 막대 하나에 26편의 관객 수 평균 49,258명이 그려집니다.',
    takeaway: '같은 분류가 여러 행이면 → 평균',
    captions: ['전체관람가 행이 26개 있습니다.', '26편의 관객 수를 평균 내면 49,258명', '막대 높이 = 한 편당 평균'],
    picture: beat => <div className="mpl-concept-row sns-row">
      <div className="sns-stack" aria-label="전체관람가 26행">{Array.from({ length: 26 }, (_, i) => <span key={i} data-on={beat >= 1 || undefined} />)}<small>전체관람가 26행</small></div>
      <div className="sns-arrow" data-on={beat >= 1 || undefined}>평균 → <b>49,258</b></div>
      {beat >= 2 && <PlotFigure figure={{ size: [5.2, 3.6], axes: [meanAxes] }} draw="on" />}
    </div>,
  },
  {
    title: 'estimator', definition: '묶음에서 막대에 쓸 값을 정하는 인자입니다. 기본은 평균(mean)이고, "sum"이면 합계입니다.',
    guide: '같은 표, 같은 열이라도 estimator가 바뀌면 막대가 답하는 질문이 바뀝니다.',
    takeaway: '평균은 “한 편당 몇 명?”, 합계는 “모두 몇 명?”',
    captions: ['기본(평균) · 한 편당 몇 명?', 'estimator="sum" · 모두 몇 명?'],
    picture: beat => <PlotFigure figure={{ size: [5.2, 3.6], axes: [beat ? sumAxes : meanAxes] }} draw="on" key={beat} />,
  },
  {
    title: 'hue', definition: '범주에 따라 막대의 색을 나누는 인자입니다. hue에 준 열의 값마다 다른 색 막대가 나란히 서고 범례가 붙습니다.',
    guide: '연령대마다 남편·아내 두 행이 있는 긴 표입니다. hue가 없으면 두 행의 평균이 막대 하나로 그려집니다.',
    takeaway: 'hue="구분" → 남편·아내가 색으로 나뉜 막대',
    captions: ['hue 없음 · 남편·아내 두 행의 평균 막대 하나', 'hue="구분" · 색으로 나뉜 두 막대와 범례'],
    picture: beat => <PlotFigure figure={{ size: [5.2, 3.6], axes: [groupAxes(beat === 1)] }} draw="on" key={beat} />,
  },
  {
    title: 'lineplot', definition: '나이·시간처럼 순서가 있는 값의 변화를 선으로 그립니다.',
    guide: '12-3-1에서 본 것처럼 순서가 있는 변화는 선입니다. 2020년 나이별 결혼 건수(남편+아내)를 15세부터 75세까지 잇습니다.',
    takeaway: '순서가 있는 값 → lineplot',
    captions: ['나이 15 → 75, 61개의 점을 순서대로 잇습니다.', '가장 많은 나이는 29세(35,443건)'],
    picture: beat => <PlotFigure figure={{ size: [6, 3.4], axes: [lineAxes(beat === 1)] }} draw={beat ? 'still' : 'on'} />,
  },
]

export function seabornIntros(scenes: readonly ChapterScene[]) {
  return concepts.map((concept, index) => ({
    content: <FitScene key={index} min={0.7} probe><ConceptDemo concept={concept} /></FitScene>,
    guide: { title: scenes[index].title, paragraphs: [concept.guide], takeaway: concept.takeaway },
  }))
}

/* ---------- 1 · Seaborn이란? ---------- */

const pltSteps = [
  { action: '등급마다 세기', lines: ['rating_counts = movies["rating"].value_counts()'] },
  { action: '나이 순으로 맞추기', lines: ['rating_counts = rating_counts[order]'] },
  { action: '막대 그리기', lines: ['plt.bar(rating_counts.index, rating_counts.values)'] },
  { action: '화면에 보이기', lines: ['plt.show()'] },
] as const
const snsSteps = [
  { action: 'Seaborn 가져오기', lines: ['import seaborn as sns'] },
  { action: '세고 그리기', lines: ['sns.countplot(data=movies, x="rating", order=order)'] },
  { action: '화면에 보이기', lines: ['plt.show()'] },
] as const

function CountWays() {
  const [pick, setPick] = useState(0)
  return <div className="flow-stack mpl-scene mpl-stack">
    <Choice label="그리는 방법" value={pick} onChange={setPick} center options={[{ value: 0, label: 'plt로 세고 그리기' }, { value: 1, label: <code>sns.countplot</code> }]} />
    <CountCase key={pick} sns={pick === 1} />
  </div>
}

function CountCase({ sns }: { sns: boolean }) {
  const steps = sns ? snsSteps : pltSteps
  const { beat, controls } = useExampleSteps(steps.map(step => step.action))
  const lines = steps.slice(0, beat).flatMap(step => step.lines)
  const drawn = sns ? beat >= 2 : beat >= 3
  const done = beat === steps.length
  const axes: Axes = sns ? countAxes : { bars: { labels: order, values: counts } }
  return <>
    {controls}
    <Flow wrap label="관람등급별 편수 막대">
      <div className="flow-col wide">
        <RunCell n={sns ? 2 : 1} lines={steps.flatMap(step => step.lines)} run={lines.length} />
        <Note tone={done ? 'good' : 'info'}>{done ? (sns ? '세는 일은 Seaborn이 했습니다. 줄 수가 줄었어요.' : '세기(value_counts)와 그리기(plt.bar)를 따로 했습니다.') : sns ? 'value_counts 없이 표와 열 이름만 줍니다.' : '26 · 33 · 37 · 3편 — 15세관람가 1편은 order에 없어 빠집니다.'}</Note>
      </div>
      <PlotFigure key={drawn ? 'on' : 'off'} figure={{ size: [5.2, 3.6], axes: [axes] }} empty={!drawn} draw="on" className={done ? 'mpl-shown' : 'mpl-hidden-canvas'} />
    </Flow>
  </>
}

/* ---------- 2 · 평균을 그린다 ---------- */

const summaryOut = ['     rating  audience', '0  12세이상관람가   7546781', '1    15세관람가       716', '2  15세이상관람가  10484115', '3     전체관람가   1280710', '4   청소년관람불가     15453']
const meanSumSteps = [
  { action: '원본 표로 막대', lines: ['plt.figure(figsize=(11, 4))', 'plt.subplot(1, 2, 1)', 'sns.barplot(data=movies, x="rating", y="audience",', '            order=order, errorbar=None)'] },
  { action: '집계 표 만들기', lines: ['summary = movies.groupby("rating", as_index=False)["audience"].sum()', 'print(summary)'] },
  { action: '집계 표로 막대', lines: ['plt.subplot(1, 2, 2)', 'sns.barplot(data=summary, x="rating", y="audience",', '            order=order, errorbar=None)', 'plt.show()'] },
] as const

function MeanVsSum() {
  const { beat, controls } = useExampleSteps(meanSumSteps.map(step => step.action))
  /* Ten lines plus a chart do not fit one screen, so steps already run fold into one comment line each. */
  const folded = foldSteps(meanSumSteps, beat)
  return <div className="flow-stack mpl-scene">
    {controls}
    <div className="flow-col wide mpl-wide">
      <PlotFigure figure={{ size: [11, 4], grid: [1, 2], axes: [beat >= 1 ? { ...meanAxes, title: '원본 movies · 한 편당 평균' } : null, beat >= 3 ? { ...sumAxes, title: '집계 표 summary · 합계' } : null] }} empty={beat === 0} draw="on" />
      <Flow wrap label="코드와 결과">
        <div className="flow-col wide"><RunCell n={3} lines={folded} run={folded.length ? folded.length : 0} out={beat === 2 ? summaryOut : undefined} /></div>
        <Note tone={beat === 3 ? 'warn' : 'info'}>{beat === 3 ? '왼쪽은 0~30만, 오른쪽은 1e7(천만) 단위입니다. 같은 등급이어도 다른 질문에 답합니다.' : beat >= 1 ? '원본 표에는 등급마다 행이 여러 개 — 막대는 평균입니다.' : '같은 영화 자료로 막대 두 개를 그립니다.'}</Note>
      </Flow>
    </div>
  </div>
}

/* ---------- 3 · estimator와 질문 ---------- */

const questions = [
  { q: '등급마다 영화 한 편이 평균 몇 명을 모았나?', estimator: '', answer: '기본(평균) 막대 · 12세 22.9만 · 15세 28.3만 · 전체 4.9만 · 청불 5,151명' },
  { q: '등급별로 모두 몇 명이 봤나?', estimator: ', estimator="sum"', answer: 'estimator="sum" 막대 · 15세이상관람가 1,048만 명이 가장 많음' },
] as const

function Estimator() {
  const [pick, setPick] = useState(-1)
  const item = questions[pick]
  return <div className="flow-stack mpl-scene mpl-stack">
    <Choice label="질문 고르기" value={pick} onChange={setPick} center options={questions.map(({ q }, value) => ({ value, label: q }))} />
    <Flow wrap label="질문에 맞는 막대그래프">
      <div className="flow-col wide">
        <Cell n={4} lines={['sns.barplot(data=movies, x="rating", y="audience",', `            order=order, errorbar=None${item?.estimator ?? ''})`, 'plt.show()']} mark={item ? [1] : []} on={Boolean(item)} />
        <Note tone={item ? 'good' : 'info'}>{item ? item.answer : '질문을 먼저 고르세요. 질문이 막대에 쓸 값을 정합니다.'}</Note>
      </div>
      <PlotFigure key={pick} figure={{ size: [5.2, 3.6], axes: [pick === 1 ? sumAxes : meanAxes] }} empty={!item} draw="on" />
    </Flow>
  </div>
}

/* ---------- 4 · hue로 나누기 ---------- */

const longTable = ['   연령대  구분      건수', '0   청소년  남편     282', '1   청소년  아내    1515', '2    청년  남편  173116', '3    청년  아내  182470', '4   중장년  남편   39402', '5   중장년  아내   29233']
const hueSteps = [
  { action: '긴 표 보기', lines: ['print(long)'] },
  { action: 'hue 없이 그리기', lines: ['sns.barplot(data=long, x="연령대", y="건수", errorbar=None)'] },
  { action: 'hue="구분" 넣기', lines: ['sns.barplot(data=long, x="연령대", y="건수", hue="구분",', '            errorbar=None)'] },
  { action: '제목 붙이고 보이기', lines: ['plt.title("2020년 연령대별 결혼 건수")', 'plt.show()'] },
] as const

function Hue() {
  const { beat, controls } = useExampleSteps(hueSteps.map(step => step.action))
  /* print(long) runs in its own cell [5]; the drawing cell [6] keeps one barplot line, the hue
     version replacing the one without it. */
  const lines = [...(beat === 2 ? hueSteps[1].lines : []), ...(beat >= 3 ? hueSteps[2].lines : []), ...(beat >= 4 ? hueSteps[3].lines : [])]
  const axes: Axes | null = beat >= 3 ? { ...groupAxes(true), title: beat >= 4 ? '2020년 연령대별 결혼 건수' : undefined } : beat === 2 ? groupAxes(false) : null
  return <div className="flow-stack mpl-scene mpl-stack">
    {controls}
    <Flow wrap label="hue로 색을 나눈 막대">
      <div className="flow-col wide">
        {beat <= 1
          ? <Cell n={beat ? 5 : undefined} lines={beat ? hueSteps[0].lines : ['# 위 버튼을 눌러 한 줄씩 실행하세요']} out={beat ? longTable : undefined} mark={beat ? [0] : []} on={beat > 0} />
          : <Cell n={6} lines={lines} mark={[lines.length - 1]} on />}
        <Note tone={beat === 2 ? 'warn' : beat >= 3 ? 'good' : 'info'}>{beat === 2 ? '청소년 막대 898.5 = 남편 282와 아내 1,515의 평균입니다.' : beat >= 3 ? '구분마다 색이 나뉘고 범례가 붙었습니다. 제목은 그대로 plt.title' : '연령대마다 남편·아내 두 행 — 긴 표입니다.'}</Note>
      </div>
      <PlotFigure key={beat >= 3 ? 'hue' : beat} figure={{ size: [5.2, 3.6], axes: [axes] }} empty={!axes} draw="on" className={beat === 4 ? 'mpl-shown' : undefined} />
    </Flow>
  </div>
}

/* ---------- 5 · lineplot ---------- */

const lineSteps = [
  { action: '나이별 합계 표', lines: ['age_total = data2020.sum(axis=1).reset_index()', 'age_total.columns = ["나이", "건수"]'] },
  { action: '선 그리기', lines: ['sns.lineplot(data=age_total, x="나이", y="건수")'] },
  { action: '가장 많은 나이 찾기', lines: ['top = age_total.loc[age_total["건수"].idxmax()]', 'print(top["나이"], top["건수"])'] },
  { action: '화면에 보이기', lines: ['plt.show()'] },
] as const

function Line() {
  const { beat, controls } = useExampleSteps(lineSteps.map(step => step.action))
  const lines = lineSteps.slice(0, beat).flatMap(step => step.lines)
  return <div className="flow-stack mpl-scene">
    {controls}
    <div className="flow-col wide mpl-wide">
      <PlotFigure key={beat >= 2 ? 'line' : 'none'} figure={{ size: [8, 3.2], axes: [beat >= 2 ? lineAxes(beat >= 3) : null] }} empty={beat < 2} draw="on" className={beat === 4 ? 'mpl-shown' : undefined} />
      <Flow wrap label="코드와 결과">
        <div className="flow-col wide"><RunCell n={6} lines={lineSteps.flatMap(step => step.lines)} run={lines.length} out={beat >= 3 ? ['29 35443'] : undefined} /></div>
        <Note tone={beat >= 3 ? 'good' : 'info'}>{beat >= 3 ? '29세가 35,443건으로 가장 많습니다. 나이는 순서가 있어 선으로 잇습니다.' : '15세부터 75세까지 61행 · 남편+아내 합계'}</Note>
      </Flow>
    </div>
  </div>
}

export function SeabornScene({ step }: { step: number }) {
  if (step === 0) return <CountWays />
  if (step === 1) return <MeanVsSum />
  if (step === 2) return <Estimator />
  if (step === 3) return <Hue />
  return <Line />
}
