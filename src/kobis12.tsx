import { useState, type ReactNode } from 'react'
import type { ChapterScene } from './IntroLesson'
import { CodeWindow, FitScene, Flow, Note } from './flow'
import { Choice, useExampleSteps } from './parts'
import { PlotFigure, type Axes } from './charts12'
import { ConceptDemo, RunCell, foldSteps, type Concept } from './matplotlib12'
import { previewCode, previewParts } from './numpy12'
import { sixPartData } from './data12'
import { Icon } from './icons'

/* Lecture 12 · chapter 12-3-3, the Notion original's 12-11: the KOBIS file (2,000 rows, 20 months)
   read, checked, narrowed to 2026-08, counted, grouped, turned into NumPy numbers, drawn and saved.
   Every value below was printed from kobis_monthly_202501_202608.csv with pandas 2.2.3. */

type Row = readonly (string | number)[]


function OutTable({ head, rows, index, mark = [], dim = [], more }: {
  head: readonly string[]; rows: readonly Row[]; index?: readonly (string | number)[]
  mark?: readonly number[]; dim?: readonly number[]; more?: string
}) {
  return <table className="out-table kb-table">
    <thead><tr>{index && <th />}{head.map(name => <th key={name}>{name}</th>)}</tr></thead>
    <tbody>
      {rows.map((row, r) => <tr key={r} data-mark={mark.includes(r) || undefined} data-dim={dim.includes(r) || undefined}>
        {index && <th>{index[r]}</th>}{row.map((cell, c) => <td key={c}>{typeof cell === 'number' ? cell : cell}</td>)}
      </tr>)}
      {more && <tr className="kb-more"><td colSpan={head.length + (index ? 1 : 0)}>{more}</td></tr>}
    </tbody>
  </table>
}

function FileCard({ name, on = true, note }: { name: string; on?: boolean; note?: string }) {
  return <p className="part-file kb-file" data-on={on}><Icon name="file" size={18} />{name}{note && <small>{note}</small>}</p>
}

/* ---------- data ---------- */

const headCols = ['base_month', 'title', 'genre', 'rating', 'audience'] as const
const firstRows: readonly Row[] = [
  ['2025-01', '하얼빈', '드라마', '15세이상관람가', 2068565],
  ['2025-01', '히트맨2', '코미디', '15세이상관람가', 1654428],
  ['2025-01', '검은 수녀들', '미스터리', '15세이상관람가', 1267798],
  ['2025-01', '소방관', '드라마', '12세이상관람가', 533707],
  ['2025-01', '뽀로로 극장판 바닷속 대모험', '애니메이션', '전체관람가', 342639],
]
const augustRows: readonly Row[] = [
  ['오디세이', '액션', '15세이상관람가', 9010125],
  ['스파이더맨: 브랜드 뉴 데이', '액션', '12세이상관람가', 6916620],
  ['사랑의 하츄핑: 고래보석의 전설', '애니메이션', '전체관람가', 834256],
  ['호프', 'SF', '15세이상관람가', 680033],
  ['명탐정 코난: 하이웨이의 타천사', '애니메이션', '12세이상관람가', 406167],
]
const renamed = [['MOVIE_NM', 'title'], ['GENRE_NM', 'genre'], ['GRAD_NM', 'rating'], ['VIEWNG_NMPR_CO', 'audience']] as const
const infoRows: readonly Row[] = [
  [0, 'base_month', '2000 non-null', 'object'],
  [1, 'movie_no', '2000 non-null', 'int64'],
  [2, 'title', '2000 non-null', 'object'],
  [3, 'director', '1672 non-null', 'object'],
  [4, 'producer', '890 non-null', 'object'],
  [5, 'importer', '1018 non-null', 'object'],
]
const months = ['2025-01', '2025-02', '2025-03', '2025-04', '2025-05', '2025-06', '2025-07', '2025-08', '2025-09', '2025-10',
  '2025-11', '2025-12', '2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08']
const countsByMost: readonly Row[] = [['15세이상관람가', 37], ['12세이상관람가', 33], ['전체관람가', 26], ['청소년관람불가', 3], ['15세관람가', 1]]
const order = ['전체관람가', '12세이상관람가', '15세이상관람가', '청소년관람불가']
const countsByAge = [26, 33, 37, 3]
const countries: readonly Row[] = [['한국', 49], ['미국', 20], ['일본', 15], ['영국', 4], ['그 밖', 12]]
const genres = ['애니메이션', 'SF', '액션', '범죄', '드라마', '공연', '스릴러', '다큐멘터리', '사극', '공포(호러)', '코미디', '미스터리', '가족']
const genreSum = [855488, 684177, 334887, 210653, 28047, 10251, 9289, 6075, 4092, 1943, 1237, 236, 148]
const genreRatio = [39.9, 31.9, 15.6, 9.8, 1.3, 0.5, 0.4, 0.3, 0.2, 0.1, 0.1, 0, 0]
const genreMan = genreSum.map(value => value / 10000)
const top5 = [['오디세이', 9010125], ['스파이더맨: 브랜드 뉴 데이', 6916620], ['사랑의 하츄핑: 고래보석의 전설', 834256], ['호프', 680033], ['명탐정 코난: 하이웨이의 타천사', 406167]] as const
const selectedRows: readonly Row[] = [
  ['사랑의 하츄핑: 고래보석의 전설', '애니메이션', '전체관람가', 834256],
  ['호프', 'SF', '15세이상관람가', 680033],
  ['오케이 마담2', '액션', '15세이상관람가', 333629],
  ['경주기행', '범죄', '15세이상관람가', 210481],
]

/* ---------- concept demos ---------- */

function RenameDemo({ beat }: { beat: number }) {
  return <div className="kb-rename">
    {renamed.map(([before, after]) => <div key={before} className="kb-col" data-on={beat >= 2}>
      <code className="kb-name" data-dim={beat >= 2}>{before}</code>
      <span className="kb-arrow" data-on={beat >= 1}>→</span>
      <code className="kb-name kb-new" data-on={beat >= 1}>{after}</code>
    </div>)}
    <p className="kb-values" data-on={beat >= 2}>값: 오디세이 · 액션 · 15세이상관람가 · 9010125 <b>그대로</b></p>
  </div>
}

function MonthStrip({ pick, rows }: { pick: boolean; rows?: string }) {
  return <div className="kb-months">
    <ol>{months.map((month, i) => <li key={month} data-on={pick && i === 19} data-dim={pick && i !== 19}>{month.slice(2)}</li>)}</ol>
    <p className="kb-strip-note">한 칸 = 한 달 100행 · 2025-01 ~ 2026-08</p>
    {rows && <p className="kb-rownos">{rows}</p>}
  </div>
}

function CountDemo({ beat }: { beat: number }) {
  return <div className="mpl-concept-row">
    <OutTable head={['rating', 'count']} rows={countsByMost} mark={beat >= 1 ? [] : [0]} dim={beat >= 1 ? [4] : []} />
    {beat >= 1 && <span className="kb-arrow" data-on>→</span>}
    {beat >= 1 && <div className="kb-stack">
      <OutTable head={['rating', 'count']} rows={order.map((name, i) => [name, countsByAge[i]])} />
      <p className="kb-sum" data-on={beat >= 2}>합계 <b>99</b> / 전체 100 · 15세관람가 1편 빠짐</p>
    </div>}
  </div>
}

function GroupDemo({ beat }: { beat: number }) {
  const cols = ['title', 'genre', 'rating', 'audience']
  return <div className="mpl-concept-row">
    <div className="kb-stack">
      <p className="kb-sieve"><b>{beat === 0 ? 100 : 49}행</b>{beat === 0 ? ' · 2026-08 전체' : ' · country == "한국"'}</p>
      <ul className="kb-cols">{cols.map(col => <li key={col} data-on={beat >= 1 && (col === 'genre' || col === 'audience')} data-dim={beat >= 1 && col !== 'genre' && col !== 'audience'}>{col}</li>)}</ul>
    </div>
    {beat >= 2 && <span className="kb-arrow" data-on>→</span>}
    {beat >= 2 && <OutTable head={['genre', 'audience']} rows={genres.slice(0, 4).map((g, i) => [g, genreSum[i]])} more="… 9개 장르 더" />}
  </div>
}

const lineAxes = (labels: readonly string[], values: readonly number[], title: string): Axes =>
  ({ lines: [{ x: labels.map((_, i) => i), y: values, marker: 'o' }], xcats: labels, title, xrot: 45 })
const genreBars = (title: string): Axes => ({ bars: { labels: genres, values: genreMan }, title, xrot: 45 })
const tight = { l: 0.06, r: 0.01, t: 0.08, b: 0.24 }
const abc = genres.map((g, i) => [g, genreMan[i]] as const).sort((a, b) => a[0].localeCompare(b[0], 'ko'))

function OrderDemo({ beat }: { beat: number }) {
  const axes = beat === 0 ? lineAxes(genres, genreMan, '큰 순으로 놓으면')
    : beat === 1 ? lineAxes(abc.map(item => item[0]), abc.map(item => item[1]), '가나다순으로 놓으면')
      : genreBars('막대 · 순서와 상관없이 비교')
  return <PlotFigure key={beat} figure={{ size: [7.5, 3.4], axes: [axes], margins: { l: 0.09, r: 0.03, t: 0.11, b: 0.26 } }} draw="on" className={beat === 2 ? '' : 'mpl-wrong'} />
}

function SaveDemo({ beat }: { beat: number }) {
  return <div className="mpl-concept-row kb-save">
    <OutTable head={['title', 'audience']} rows={selectedRows.map(row => [row[0], row[3]])} />
    <span className="kb-arrow" data-on={beat >= 1}>→</span>
    <FileCard name="ch12_kobis_selected.csv" on={beat >= 1} note="to_csv" />
    <span className="kb-arrow" data-on={beat >= 2}>→</span>
    <ul className="kb-checks" data-on={beat >= 2}>
      <li><Icon name="check" size={14} />행 수 4 = 4</li>
      <li><Icon name="check" size={14} />관객 합계 2,058,399 = 2,058,399</li>
    </ul>
  </div>
}

const concepts: readonly (Concept | undefined)[] = [
  undefined,
  { title: 'rename', definition: '`rename(columns=사전)`은 열 이름표만 바꾼 새 표를 돌려줍니다. 값은 그대로입니다.',
    guide: 'KOBIS 원본의 열 이름은 `VIEWNG_NMPR_CO`처럼 긴 영문 약어입니다. 원래 이름 → 새 이름 사전을 주면 서랍장의 이름표만 바꿔 붙입니다.',
    takeaway: '이름표만 바뀌고 값은 그대로입니다.',
    captions: ['원본 열 이름은 영문 약어', '사전: 원래 이름 → 짧은 새 이름', '이름표만 바뀌고 값은 그대로'], picture: beat => <RenameDemo beat={beat} /> },
  { title: '기준월 하나', definition: '`reset_index(drop=True)`는 행 번호를 0부터 다시 매기고 이전 번호는 버립니다.',
    guide: '이 파일에는 20개월이 100행씩 쌓여 있습니다. 그대로 세면 같은 영화가 여러 달에 걸쳐 여러 번 세어지므로 한 달을 고릅니다.',
    takeaway: '같은 영화의 다른 달 기록은 중복 오류가 아닙니다. 한 달을 골라 셉니다.',
    captions: ['20개월 × 100행 = 2,000행', '2026-08 하나를 고르면 행 번호는 1900~1999', 'reset_index(drop=True) → 0~99'],
    picture: beat => <MonthStrip pick={beat >= 1} rows={beat === 0 ? undefined : beat === 1 ? '행 번호 1900 · 1901 · … · 1999' : '행 번호 0 · 1 · … · 99'} /> },
  { title: 'value_counts', definition: '`value_counts()`는 값마다 몇 번 나오는지 세어 많은 순으로 돌려줍니다.',
    guide: '많은 순보다 나이 순이 읽기 편해서 순서 리스트로 다시 고릅니다. 리스트에 없는 값은 빠집니다.',
    takeaway: '합계가 99인 이유: 표기가 다른 `15세관람가` 1편. 출처의 정의를 확인하기 전에는 합치지 않습니다.',
    captions: ['많은 순으로 센 결과 5줄', '나이 순 리스트로 다시 고르기', '합계 99 · 리스트에 없는 15세관람가가 빠짐'], picture: beat => <CountDemo beat={beat} /> },
  { title: 'groupby — 더할 열 먼저', definition: '`groupby("genre")["audience"].sum()`은 장르끼리 묶고 관객 수 열만 더합니다.',
    guide: '한국 영화 49편만 남긴 뒤, 묶을 열(genre)과 더할 열(audience)만 씁니다. 제목 같은 글자 열은 더하지 않습니다.',
    takeaway: '더할 열을 먼저 고른 뒤 `sum()`합니다.',
    captions: ['2026-08 영화 100행', '한국 49행 · 묶을 열과 더할 열만', '장르마다 관객 수 합계'], picture: beat => <GroupDemo beat={beat} /> },
  { title: '순서 없는 항목', definition: '장르처럼 순서가 없는 항목은 막대로 비교합니다. 선은 월·연도처럼 순서가 있는 변화에 씁니다.',
    guide: '같은 장르별 합계를 순서만 바꿔 선으로 그리면 모양이 달라집니다. 선이 보여 준 “흐름”은 자료가 아니라 놓은 순서에서 생긴 것입니다.',
    takeaway: '순서를 바꿔도 같은 그림이면 막대가 맞습니다.',
    captions: ['큰 순 선 · 점점 줄어드는 흐름처럼 보임', '가나다순 선 · 같은 값인데 오르내림', '막대 · 항목끼리 크기 비교'], picture: beat => <OrderDemo beat={beat} /> },
  { title: '저장 후 다시 읽기', definition: '`to_csv`로 저장한 파일을 `read_csv`로 다시 읽어 행 수와 합계가 같은지 확인합니다.',
    guide: '저장이 끝났다는 것과 제대로 저장됐다는 것은 다릅니다. 다시 읽어 숫자로 비교합니다.',
    takeaway: '저장 → 다시 읽기 → 행 수·합계 비교',
    captions: ['한국 · 10만 명 이상 4편', 'CSV 파일로 저장', '다시 읽어 행 수와 합계 비교'], picture: beat => <SaveDemo beat={beat} /> },
  undefined,
  undefined,
]

export function kobisIntros(scenes: readonly ChapterScene[]) {
  return concepts.map((concept, index) => concept && {
    content: <FitScene key={index} min={0.7} probe><ConceptDemo concept={concept} /></FitScene>,
    guide: { title: scenes[index].title, paragraphs: [concept.guide], takeaway: concept.takeaway },
  })
}

/* ---------- examples ---------- */

function StepScene({ label, n, steps, beat, controls, children, note, tone, chartTop = false, side = false }: {
  label: string; n: number; steps: readonly { action: string; lines: readonly string[] }[]; beat: number; controls: ReactNode
  children?: ReactNode; note: ReactNode; tone?: 'good' | 'warn' | 'info'
  /** A chart with a long cell: the chart goes above the code instead of beside it. */
  chartTop?: boolean
  /** Keep the chart beside the code (no wrapping) and let it take the rest of the row. */
  side?: boolean
}) {
  const lines = foldSteps(steps, beat)
  if (chartTop) return <div className="flow-stack mpl-scene kb-scene">
    {controls}
    <div className="flow-col wide mpl-wide kb-top">
      {children}
      <RunCell n={n} lines={lines} run={lines.length} />
      <Note tone={tone ?? (beat === steps.length ? 'good' : 'info')}>{note}</Note>
    </div>
  </div>
  return <div className="flow-stack mpl-scene kb-scene">
    {controls}
    <Flow wrap={!side} label={label}>
      <div className="flow-col wide">
        <RunCell n={n} lines={lines} run={lines.length} />
        <Note tone={tone ?? (beat === steps.length ? 'good' : 'info')}>{note}</Note>
      </div>
      {children && <div className={'kb-out' + (side ? ' kb-side' : '')}>{children}</div>}
    </Flow>
  </div>
}

const readSteps = [
  { action: 'CSV 읽기', lines: ['raw_movies = pd.read_csv(data_path, encoding="utf-8-sig")'] },
  { action: '열 이름 바꾸기', lines: ['all_movies = raw_movies.rename(columns=column_names)', 'print(all_movies.shape)'] },
  { action: '앞부분 보기', lines: ['cols = ["base_month", "title", "genre", "rating", "audience"]', 'print(all_movies[cols].head(5))'] },
  { action: '열 정보 보기', lines: ['all_movies.info()', 'print("기준월 목록:", sorted(all_movies["base_month"].unique()))'] },
] as const
const readNotes = [
  '`column_names` 사전은 먼저 실행한 사전 셀에 있습니다.',
  '2,000행을 읽었습니다. 열 이름은 아직 `VIEWNG_NMPR_CO` 같은 원래 이름입니다.',
  '(2000, 20) · 열 이름이 짧아졌습니다. 값은 그대로입니다.',
  '열이 많으면 필요한 열만 골라 앞부분을 봅니다.',
  '2,000보다 적은 열에는 빈칸이 있습니다. 고치는 일은 Chapter 13에서 합니다.',
]

function ReadCheck() {
  const { beat, controls } = useExampleSteps(readSteps.map(step => step.action))
  return <StepScene label="읽고 확인하기" n={2} steps={readSteps} beat={beat} controls={controls} note={readNotes[beat]}>
    {beat === 1 && <p className="kb-sieve"><b>raw_movies</b> · 2,000행 × 20열</p>}
    {beat === 2 && <div className="kb-rename kb-small">{renamed.map(([before, after]) => <div key={before} className="kb-col" data-on>
      <code className="kb-name" data-dim>{before}</code><span className="kb-arrow" data-on>→</span><code className="kb-name kb-new" data-on>{after}</code>
    </div>)}<pre className="nb-out">(2000, 20)</pre></div>}
    {beat === 3 && <OutTable head={headCols} rows={firstRows} index={[0, 1, 2, 3, 4]} />}
    {beat === 4 && <div className="kb-stack">
      <OutTable head={['Column', 'Non-Null Count', 'Dtype']} rows={infoRows.map(row => row.slice(1))} index={infoRows.map(row => row[0])} mark={[3, 4, 5]} more="… 14개 열 더 · 모두 2000 non-null" />
      <p className="kb-sum" data-on>기준월 목록: 2025-01 ~ 2026-08 · <b>20개</b></p>
    </div>}
  </StepScene>
}

const monthSteps = [
  { action: '한 달 고르기', lines: ['target_month = "2026-08"', 'movies = all_movies.loc[all_movies["base_month"] == target_month].copy()'] },
  { action: '번호 다시 매기기', lines: ['movies = movies.reset_index(drop=True)'] },
  { action: '확인하기', lines: ['print("선택한 기준월:", target_month)', 'print("선택한 행·열:", movies.shape)', 'print(movies[["title", "genre", "rating", "audience"]].head())'] },
] as const
const monthNotes = [
  '20개월이 100행씩 쌓여 있습니다. 2026-08 하나를 고릅니다.',
  '고른 100행은 원래 행 번호 1900~1999를 그대로 갖고 있습니다.',
  '행 번호를 0부터 다시 매기고 이전 번호는 버렸습니다.',
  '(100, 20) · 2026-08 한 달의 영화 100편입니다.',
]

function OneMonth() {
  const { beat, controls } = useExampleSteps(monthSteps.map(step => step.action))
  return <StepScene label="기준월 하나 고르기" n={4} steps={monthSteps} beat={beat} controls={controls} note={monthNotes[beat]}>
    <div className="kb-stack">
      <MonthStrip pick={beat >= 1} />
      {beat >= 1 && <OutTable head={['title', 'genre', 'rating', 'audience']} rows={augustRows} index={beat === 1 ? [1900, 1901, 1902, 1903, 1904] : [0, 1, 2, 3, 4]} />}
      {beat >= 3 && <pre className="nb-out">선택한 기준월: 2026-08{'\n'}선택한 행·열: (100, 20)</pre>}
    </div>
  </StepScene>
}

const countSteps = [
  { action: '등급별로 세기', lines: ['rating_counts = movies["rating"].value_counts()', 'print(rating_counts)'] },
  { action: '나이 순으로 다시', lines: ['order = ["전체관람가", "12세이상관람가", "15세이상관람가", "청소년관람불가"]', 'rating_counts = rating_counts[order]', 'print("합계:", rating_counts.sum(), "/ 전체:", len(movies))'] },
  { action: '막대그래프', lines: ['plt.figure(figsize=(6, 3))', 'plt.bar(rating_counts.index, rating_counts.values, color="#4F83CC")', 'plt.title(target_month + " 관람등급별 영화 수")', 'plt.xlabel("관람등급")', 'plt.ylabel("영화 수 (편)")', 'plt.ylim(0, 40)', 'plt.show()'] },
] as const
const countNotes = [
  '관람등급마다 영화가 몇 편인지 셉니다.',
  '많은 순으로 5줄 · 맨 아래에 표기가 다른 15세관람가 1편이 있습니다.',
  '합계 99 / 전체 100 · 순서 리스트에 없는 15세관람가가 빠졌습니다. 출처의 정의를 확인하기 전에는 합치지 않습니다.',
  '등급끼리 크기 비교라 막대입니다. 세로축은 0부터 시작합니다.',
]
const ratingAxes = (ylim: readonly [number, number], title: string): Axes =>
  ({ bars: { labels: order, values: countsByAge, color: '#4F83CC' }, title, xlabel: '관람등급', ylabel: '영화 수 (편)', ylim })

function RatingCount() {
  const { beat, controls } = useExampleSteps(countSteps.map(step => step.action))
  return <StepScene label="등급별 편수 세기" n={5} steps={countSteps} beat={beat} controls={controls} note={countNotes[beat]} chartTop={beat === 3}>
    {beat === 1 && <OutTable head={['rating', 'count']} rows={countsByMost} mark={[4]} />}
    {beat === 2 && <div className="kb-stack">
      <OutTable head={['rating', 'count']} rows={order.map((name, i) => [name, countsByAge[i]])} />
      <p className="kb-sum" data-on>합계: <b>99</b> / 전체: 100</p>
    </div>}
    {beat === 3 && <PlotFigure figure={{ size: [6, 3], axes: [ratingAxes([0, 40], '2026-08 관람등급별 영화 수')] }} draw="on" />}
  </StepScene>
}

function ZeroOrMiddle() {
  const [from, setFrom] = useState(0)
  return <div className="flow-stack mpl-scene kb-scene">
    <Choice label="세로축 시작" value={from} onChange={setFrom} center options={[{ value: 0, label: 'plt.ylim(0, 40)' }, { value: 20, label: 'plt.ylim(20, 40)' }]} />
    <PlotFigure key={from} figure={{ size: [6, 3], axes: [ratingAxes([from, 40], from ? '세로축 20부터' : '세로축 0부터')] }} draw="on" className={from ? 'mpl-wrong' : ''} />
    <Note tone={from ? 'warn' : 'good'}>{from ? '26편과 37편이 몇 배 차이처럼 보이고, 3편인 청소년관람불가는 사라집니다.' : '막대 길이가 편수에 비례합니다. 37편은 26편의 약 1.4배입니다.'}</Note>
  </div>
}

const genreSteps = [
  { action: '한국 영화 고르기', lines: ['bool1 = movies["country"] == "한국"', 'korean = movies.loc[bool1]', 'print("한국 영화:", korean.shape)'] },
  { action: '장르별 합계', lines: ['genre_audience = korean.groupby("genre")["audience"].sum().sort_values(ascending=False)', 'print(genre_audience)'] },
  { action: 'NumPy로 꺼내기', lines: ['x = genre_audience.index', 'y = genre_audience.values', 'print(type(y))', 'print("모양:", y.shape, "자료형:", y.dtype)'] },
  { action: '비율 계산', lines: ['y_man = y / 10000', 'ratio = np.round(y / np.sum(y) * 100, 1)', 'print(pd.Series(ratio, index=x))'] },
] as const
const genreNotes = [
  '국적이 한국인 영화만 골라 장르별 관객 수를 더합니다.',
  '(49, 20) · country는 영화의 국적입니다. 관객의 국적이 아닙니다.',
  '더할 열(audience)을 먼저 고른 뒤 더했습니다. 13개 장르, 큰 순입니다.',
  '`values`로 꺼낸 y는 NumPy 배열 · (13,) int64',
  '애니메이션 39.9% · SF 31.9% · 두 장르가 70% 이상입니다.',
]

function GenreSum() {
  const { beat, controls } = useExampleSteps(genreSteps.map(step => step.action))
  return <StepScene label="장르별 관객 수" n={8} steps={genreSteps} beat={beat} controls={controls} note={genreNotes[beat]}>
    {beat === 1 && <div className="kb-stack">
      <OutTable head={['country', '편수']} rows={countries} mark={[0]} />
      <pre className="nb-out">한국 영화: (49, 20)</pre>
    </div>}
    {beat === 2 && <OutTable head={['genre', 'audience']} rows={genres.slice(0, 6).map((g, i) => [g, genreSum[i]])} more="… 7개 장르 더" />}
    {beat === 3 && <pre className="nb-out">{"<class 'numpy.ndarray'>"}{'\n'}모양: (13,) 자료형: int64</pre>}
    {beat === 4 && <ul className="kb-ratio">{genres.slice(0, 6).map((g, i) => <li key={g}>
      <b>{g}</b><span className="kb-ratio-bar" style={{ width: `${genreRatio[i] * 2.4}px` }} /><span>{genreRatio[i]}%</span>
    </li>)}<li className="kb-more">… 7개 장르 합쳐 2.9%</li></ul>}
  </StepScene>
}

const lineBarSteps = [
  { action: '선 그래프', lines: ['plt.figure(figsize=(12, 4))', 'plt.subplot(1, 2, 1)', 'plt.plot(x, y_man, marker="o")', 'plt.title("선 그래프")', 'plt.ylabel("관객 수 (만 명)")', 'plt.xticks(rotation=45)'] },
  { action: '막대그래프', lines: ['plt.subplot(1, 2, 2)', 'plt.bar(x, y_man)', 'plt.title("막대그래프")', 'plt.xticks(rotation=45)'] },
  { action: '여백 정리 · 보이기', lines: ['plt.tight_layout()', 'plt.show()'] },
] as const
const lineBarNotes = [
  '같은 장르별 합계(만 명)를 선과 막대로 그려 비교합니다.',
  '장르 이름이 길어서 `xticks(rotation=45)`로 기울였습니다.',
  '오른쪽 칸에 같은 값을 막대로 그렸습니다.',
  '장르에는 순서가 없습니다. 선으로 이으면 없는 흐름이 보입니다. 항목끼리 비교는 막대입니다.',
]

function LineVsBar() {
  const { beat, controls } = useExampleSteps(lineBarSteps.map(step => step.action))
  const axes: (Axes | null)[] = [
    beat >= 1 ? { ...lineAxes(genres, genreMan, '선 그래프'), ylabel: '관객 수 (만 명)' } : null,
    beat >= 2 ? genreBars('막대그래프') : null,
  ]
  return <div className="flow-stack mpl-scene kb-scene">
    {controls}
    <div className="flow-col wide mpl-wide">
      <PlotFigure key={beat >= 1 ? 'on' : 'off'} figure={{ size: [12, 4], grid: [1, 2], axes, margins: tight }} empty={beat === 0} draw="on" className={'kb-wide-fig ' + (beat === 3 ? 'mpl-shown' : 'mpl-hidden-canvas')} />
      <RunCell n={10} lines={foldSteps(lineBarSteps, beat)} run={foldSteps(lineBarSteps, beat).length} />
      <Note tone={beat === 3 ? 'good' : 'info'}>{lineBarNotes[beat]}</Note>
    </div>
  </div>
}

const topSteps = [
  { action: '상위 5편 고르기', lines: ['top5 = movies.sort_values("audience", ascending=False).head(5)'] },
  { action: '그대로 barh', lines: ['plt.figure(figsize=(7, 3))', 'plt.barh(top5["title"], top5["audience"] / 10000, color="#3B9C88")'] },
  { action: '순서 뒤집기', lines: ['plt.figure(figsize=(7, 3))', 'plt.barh(top5["title"].iloc[::-1],', '         top5["audience"].iloc[::-1] / 10000, color="#3B9C88")'] },
  { action: '제목 · 저장 · 보이기', lines: ['plt.title(target_month + " 관객 수 상위 5편")', 'plt.xlabel("관객 수 (만 명)")', 'plt.tight_layout()', 'plt.savefig("ch12_kobis_top5.png", dpi=150)', 'plt.show()'] },
] as const
const topNotes = [
  '제목이 긴 항목은 가로 막대가 읽기 편합니다.',
  '관객 수가 큰 순으로 5편을 골랐습니다.',
  'barh는 첫 항목을 맨 아래에 그립니다. 1위 오디세이가 맨 아래에 있습니다.',
  '`iloc[::-1]`로 순서를 뒤집어 넣으면 1위가 맨 위에 옵니다.',
  '긴 제목이 잘리지 않게 `tight_layout()`으로 여백을 정리한 뒤 저장했습니다.',
]

function TopFive() {
  const { beat, controls } = useExampleSteps(topSteps.map(step => step.action))
  const names = top5.map(item => item[0] as string), values = top5.map(item => (item[1] as number) / 10000)
  const flip = beat >= 3
  const axes: Axes = {
    bars: { labels: flip ? [...names].reverse() : names, values: flip ? [...values].reverse() : values, color: '#3B9C88', horizontal: true },
    title: beat >= 4 ? '2026-08 관객 수 상위 5편' : undefined, xlabel: beat >= 4 ? '관객 수 (만 명)' : undefined,
  }
  return <StepScene label="상위 5편 가로 막대" n={11} steps={topSteps} beat={beat} controls={controls} note={topNotes[beat]} side>
    {beat === 1 && <OutTable head={['title', 'audience']} rows={top5.map(item => [item[0], item[1]])} index={[0, 1, 2, 3, 4]} />}
    {beat >= 2 && <div className="kb-stack kb-top5">
      <PlotFigure key={flip ? 'flip' : 'raw'} figure={{ size: [7, 3], axes: [axes], margins: { l: 0.36, r: 0.03, t: 0.12, b: 0.2 } }} draw="on" className={beat === 4 ? 'mpl-shown' : 'mpl-hidden-canvas'} />
      {beat === 4 && <FileCard name="ch12_kobis_top5.png" note="savefig · show보다 먼저" />}
    </div>}
  </StepScene>
}

const saveSteps = [
  { action: '두 조건으로 고르기', lines: ['selected = movies.loc[(movies["country"] == "한국") & (movies["audience"] >= 100000)]', 'selected = selected.sort_values("audience", ascending=False)', 'print(selected[["title", "genre", "rating", "audience"]])'] },
  { action: '파일로 저장', lines: ['selected.to_csv("ch12_kobis_selected.csv", index=False, encoding="utf-8-sig")'] },
  { action: '다시 읽기', lines: ['reloaded = pd.read_csv("ch12_kobis_selected.csv", encoding="utf-8-sig")', 'print("저장한 행 수:", len(reloaded))'] },
  { action: '합계 비교', lines: ['print("관객 수 합계가 같은가:", reloaded["audience"].sum() == selected["audience"].sum())'] },
] as const
const saveNotes = [
  '한국 국적이면서 관객 10만 명 이상인 영화를 골라 저장하고, 다시 읽어 확인합니다.',
  '두 조건을 각각 괄호로 묶고 `&`로 이었습니다. 4편입니다.',
  '현재 작업 폴더에 CSV 파일이 생겼습니다. 화면 출력은 없습니다.',
  '다시 읽은 파일도 4행입니다.',
  '관객 수 합계도 같습니다(2,058,399명). 저장이 제대로 됐습니다.',
]

function SaveReload() {
  const { beat, controls } = useExampleSteps(saveSteps.map(step => step.action))
  return <StepScene label="저장하고 다시 읽기" n={12} steps={saveSteps} beat={beat} controls={controls} note={saveNotes[beat]}>
    {beat >= 1 && <div className="kb-stack">
      <OutTable head={['title', 'genre', 'rating', 'audience']} rows={selectedRows} index={[2, 3, 5, 6]} />
      {beat >= 2 && <FileCard name="ch12_kobis_selected.csv" note="index=False · utf-8-sig" />}
      {beat >= 3 && <pre className="nb-out">저장한 행 수: 4{beat >= 4 ? '\n관객 수 합계가 같은가: True' : ''}</pre>}
    </div>}
  </StepScene>
}

/* ---------- the map: what the practice does and what it ends with ---------- */

const mapSteps: readonly { name: string; question: string; tools: readonly string[]; result: () => ReactNode }[] = [
  { name: '읽고 확인', question: '자료는 몇 행 몇 열이고, 빈칸이 있는 열은 어디일까요?', tools: ['read_csv', 'rename', 'head', 'info'],
    result: () => <div className="kb-stack">
      <pre className="nb-out">(2000, 20)</pre>
      <OutTable head={['#', 'Column', 'Non-Null Count']} rows={infoRows.slice(3).map(row => row.slice(0, 3))} more="… 빈칸이 있는 열 3개" />
    </div> },
  { name: '기준월 하나', question: '20개월 중 2026년 8월 100편만 고르면?', tools: ['loc', 'copy', 'reset_index'],
    result: () => <div className="kb-stack"><MonthStrip pick rows="(100, 20) · 행 번호 0 ~ 99" /></div> },
  { name: '등급별 편수', question: '관람등급마다 영화가 몇 편일까요?', tools: ['value_counts', 'plt.bar', 'ylim'],
    result: () => <PlotFigure figure={{ size: [6, 3], axes: [ratingAxes([0, 40], '2026-08 관람등급별 영화 수')] }} draw="still" /> },
  { name: '장르별 관객', question: '한국 영화는 어느 장르에 관객이 몰렸을까요?', tools: ['groupby', 'values', 'np.round'],
    result: () => <OutTable head={['genre', 'audience', '비율(%)']} rows={genres.slice(0, 4).map((g, i) => [g, genreSum[i], genreRatio[i]])} more="… 9개 장르 더 · 한국 영화 49편" /> },
  { name: '선과 막대', question: '장르와 상위 5편은 어떤 그래프로 그릴까요?', tools: ['plt.bar', 'plt.barh', 'iloc[::-1]', 'savefig'],
    result: () => <PlotFigure figure={{ size: [7, 3], margins: { l: 0.36, r: 0.03, t: 0.12, b: 0.2 }, axes: [{
      bars: { labels: top5.map(item => item[0] as string).reverse(), values: top5.map(item => (item[1] as number) / 10000).reverse(), color: '#3B9C88', horizontal: true },
      title: '2026-08 관객 수 상위 5편', xlabel: '관객 수 (만 명)' }] }} draw="still" /> },
  { name: '저장과 확인', question: '고른 결과가 파일에 제대로 저장됐을까요?', tools: ['to_csv', 'read_csv'],
    result: () => <div className="kb-stack">
      <FileCard name="ch12_kobis_selected.csv" note="한국 · 10만 명 이상 4편" />
      <ul className="kb-checks" data-on><li><Icon name="check" size={14} />행 수 4 = 4</li><li><Icon name="check" size={14} />관객 합계가 같은가: True</li></ul>
    </div> },
]

/* The first scene: the data, then six steps. Picking a step shows its question, tools and the result it ends with. */
export function KobisMap() {
  const [pick, setPick] = useState(0)
  const step = mapSteps[pick]
  return <div className="flow-stack kb-scene kb-map">
    <div className="kb-map-data">
      <FileCard name="kobis_monthly_202501_202608.csv" />
      <span>KOBIS 월별 박스오피스 · 2025-01 ~ 2026-08 · 달마다 100편 · <b>2,000행 × 20열</b></span>
    </div>
    <Choice label="실습 단계 고르기" value={pick} onChange={setPick} center
      options={mapSteps.map((item, index) => ({ value: index, label: <>{index + 1} {item.name}</> }))} />
    <div className="flow kb-map-panel" key={pick}>
      <div className="flow-card kb-map-ask">
        <span className="kb-map-tag">질문</span>
        <p className="kb-map-q">{step.question}</p>
        <ul className="kb-map-tools" aria-label="쓰는 도구">{step.tools.map(tool => <li key={tool}><code>{tool}</code></li>)}</ul>
      </div>
      <div className="kb-map-result">
        <span className="kb-map-tag">끝나면 보는 결과</span>
        {step.result()}
      </div>
    </div>
  </div>
}

/* ---------- six parts again ---------- */

const kobisCode = [
  'import numpy as np',
  'import pandas as pd',
  'import matplotlib.pyplot as plt',
  'all_movies = pd.read_csv(data_path, encoding="utf-8-sig").rename(columns=column_names)',
  'movies = all_movies.loc[all_movies["base_month"] == "2026-08"].reset_index(drop=True)',
  'korean = movies.loc[movies["country"] == "한국"]',
  'rating_counts = movies["rating"].value_counts()[order]',
  'genre_audience = korean.groupby("genre")["audience"].sum()',
  'y = genre_audience.values',
  'y_man = y / 10000',
  'ratio = np.round(y / np.sum(y) * 100, 1)',
  'plt.bar(genre_audience.index, y_man)',
  'plt.barh(top5["title"].iloc[::-1], top5["audience"].iloc[::-1] / 10000)',
  'selected.to_csv("ch12_kobis_selected.csv", index=False, encoding="utf-8-sig")',
  'reloaded = pd.read_csv("ch12_kobis_selected.csv", encoding="utf-8-sig")',
]
const kobisParts = [[0, 1, 2], [8, 9, 10], [4, 5], [3, 13, 14], [6, 7], [11, 12]]

/* Picking a part opens that part's lines from both programs, one above the other. */
export function SixAgain() {
  const [pick, setPick] = useState(0)
  return <div className="flow-stack kb-scene kb-six">
    <Choice label="여섯 칸 고르기" value={pick} onChange={setPick} center
      options={sixPartData.map((part, index) => ({ value: index, label: <>{part.no} {part.name}</> }))} />
    <div className="kb-six-code" key={pick}>
      <div className="dense-code"><CodeWindow file="12-1-1 미리 보기 · 영화 4편" lines={previewParts[pick].map(line => previewCode[line])} compact on /></div>
      <div className="dense-code"><CodeWindow file="12-3-3 종합실습 · 영화 2,000행" lines={kobisParts[pick].map(line => kobisCode[line])} compact on /></div>
    </div>
    <Note tone="good">{sixPartData[pick].no} {sixPartData[pick].name} · 자료가 4편에서 2,000행으로 늘어도 쓰는 칸은 같습니다. 바뀐 것은 자료와 질문입니다.</Note>
  </div>
}

export function KobisScene({ step }: { step: number }) {
  if (step === 0) return <ReadCheck />
  if (step === 1) return <OneMonth />
  if (step === 2) return <RatingScene />
  if (step === 3) return <GenreSum />
  if (step === 4) return <ChartScene />
  return <SaveReload />
}

function RatingScene() {
  const [pick, setPick] = useState(0)
  return <div className="flow-stack mpl-scene">
    <Choice label="등급별 편수" value={pick} onChange={setPick} center options={[{ value: 0, label: '세고 그리기' }, { value: 1, label: '세로축 중간부터?' }]} />
    {pick === 0 ? <RatingCount /> : <ZeroOrMiddle />}
  </div>
}

function ChartScene() {
  const [pick, setPick] = useState(0)
  return <div className="flow-stack mpl-scene">
    <Choice label="그래프 고르기" value={pick} onChange={setPick} center options={[{ value: 0, label: '선 vs 막대' }, { value: 1, label: '상위 5편 가로 막대' }]} />
    {pick === 0 ? <LineVsBar /> : <TopFive />}
  </div>
}

