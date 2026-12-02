import { Fragment, useState, type ReactNode } from 'react'
import { Arrow, Card, Cell, FileDoc, Flow, Note, useBeat } from './flow'
import { Choice, ErrorOut } from './parts'
import { DrawerColumn, Frame, type FrameValue } from './frame12'
import { MovingTable, type Band, type TableValue } from './table12'
import { BlockFlow, box, file, pad, tray, type BlockFlowSpec } from './blocks12'
import { ArrayGrid } from './data12'

/* Lecture 12 · part 12-2 pandas scenes (chapters 12-2-1 to 12-2-4). Printed results are the
   notebook outputs from the Notion original, completed with pandas 2.2.3 where Notion cut them
   short ("… 아래 줄 생략"), checked on 2026-12-01. */

function Out({ lines, title }: { lines: readonly string[]; title?: string }) {
  return <div className="nb-cell output-only">{title && <p className="output-title">{title}</p>}<pre className="nb-out">{lines.join('\n')}</pre></div>
}

const blank = (count: number) => Array.from({ length: count }, () => ' ')

/* ---------- 12-2-1 Series ---------- */

const cities = ['서울', '부산', '인천', '광주'] as const
const people = [9668465, 3391946, 2942828, 1450062] as const
const peopleRows = people.map(value => [value])
const populationOut = ['서울    9668465', '부산    3391946', '인천    2942828', '광주    1450062', 'dtype: int64']

export const foodNames = ['치킨', '닭갈비', '삼겹살', '공기밥', '닭가슴살', '아보카도', '우유'] as const
export const foodKcal = [840, 585, 661, 310, 120, 322, 122] as const
const foodRows = foodKcal.map(value => [value])
/** pandas prints each kept name padded to the longest kept name, four spaces, then the value. */
function foodLines(keep: readonly string[]) {
  const kept = keep.map(name => [name, foodKcal[foodNames.indexOf(name as typeof foodNames[number])]] as const)
  const width = Math.max(...kept.map(([name]) => name.length))
  return ['음식명', ...kept.map(([name, kcal]) => name.padEnd(width) + '    ' + kcal), 'Name: 음식 칼로리, dtype: int64']
}

const drawerParts = [
  { thing: '서랍 앞 이름표', means: 'index', code: 'population.index' },
  { thing: '서랍 안 물건', means: 'value', code: 'population.values' },
  { thing: '위에서 몇 번째 서랍', means: '위치 번호', code: 'population.iloc[2]' },
] as const

function SeriesMeaning() {
  const [beat, ref] = useBeat(3, 1800)
  return <div className="flow-stack meaning" ref={ref} role="group" aria-label="Series의 정의와 서랍장 비유">
    <Card title="Series (시리즈)" sub="IT 용어로서의 뜻" icon="book" className="define-card">
      <dl className="define">
        <div><dt>정의</dt><dd><b>index</b>(이름표)와 <b>value</b>(값)로 이루어진 pandas의 <b>1차원 자료형</b></dd></div>
        <div><dt>파이썬에서</dt><dd><code className="inline-code keep">pd.Series(값, index=이름표)</code></dd></div>
        <div><dt>특징</dt><dd>값은 NumPy 배열이라 한 가지 자료형 · 위치 번호와 이름표 둘 다로 찾음</dd></div>
      </dl>
    </Card>
    <div className="analogy">
      <p className="analogy-title">비유 · 서랍장 한 줄</p>
      <DrawerColumn tags={cities} values={['966만', '339만', '294만', '145만']} on={beat} open={2} />
      <div className="analogy-side">
        <ol className="analogy-map">{drawerParts.map(({ thing, means, code }, index) => <li key={thing} data-on={beat === index}>
          <span className="analogy-no">{index + 1}</span><b>{thing}</b><span>→ {means}</span><code>{code}</code>
        </li>)}</ol>
      </div>
    </div>
  </div>
}

const makeFlow: BlockFlowSpec = {
  metrics: [{ label: '값', value: '4개', icon: 'hash' }, { label: '이름표', value: '4개 · 딕셔너리 키', icon: 'tag', tone: 'info' }, { label: '속성', value: 'values · index · dtype', icon: 'search', tone: 'good' }],
  blocks: [
    file('v', 0, -2.6, '값 리스트', '9668465 …'), file('i', 0, 2.6, '이름표 리스트', '서울 · 부산 …'),
    file('d', 3, 6.6, 'dict1', '키 → index', 'amber', 1),
    box('mk', 6, 0, 'pd.Series', '짝짓기', 'grid', 'indigo'), tray('p', 12, 0, 'population', 'index + value', 4, 'teal'),
    pad('a', 17, 0, '속성 세 개', 'values · index · dtype', 'slate', 2),
  ],
  routes: [['v', 'mk'], ['i', 'mk'], ['d', 'mk', 'data', 'x'], ['mk', 'p', 'result'], ['p', 'a']],
  beats: 3, marks: [[0], [1], [2]], outFrom: 2,
  cell: ['population = pd.Series([9668465, …], index=["서울", …])', 'from_dict = pd.Series(dict1)      # 키 → index', 'print(population.dtype)'],
  out: ['int64'],
  note: <>값과 이름표는 순서대로 짝 — 개수가 다르면 <code>ValueError</code></>,
}

function LookInside() {
  return <BlockFlow spec={makeFlow} label="값과 이름표 리스트, 또는 딕셔너리가 pd.Series를 지나 Series가 되고 속성 세 개를 읽는 그림" />
}

const summaryCases = [
  { label: '/ 1000000' },
  { label: 'sum()', result: 2960, code: 'print("음식 칼로리 총합:", food_data.sum())', out: '음식 칼로리 총합: 2960' },
  { label: 'mean()', result: '422.86', code: 'print(f"음식 칼로리 평균: {food_data.mean():.2f}")', out: '음식 칼로리 평균: 422.86' },
  { label: 'max() · min()', rows: [0, 4], code: 'print(food_data.max(), food_data.min())', out: '840 120' },
  { label: 'count()', result: 7, code: 'print("음식 수:", food_data.count())', out: '음식 수: 7' },
  { label: 'describe()', code: 'print(food_data.describe())', lines: ['count      7.000000', 'mean     422.857143', 'std      277.535841', 'min      120.000000', '25%      216.000000', '50%      322.000000', '75%      623.000000', 'max      840.000000', 'Name: 음식 칼로리, dtype: float64'] },
] as const

function Summary() {
  const [pick, setPick] = useState(0)
  const [beat, ref] = useBeat(3, 1900)
  const item = summaryCases[pick]
  const millions = people.map(value => String(value / 1000000))
  return <>
    <Choice label="계산" value={pick} onChange={setPick} options={summaryCases.map((item, index) => ({ value: index, label: <code>{item.label}</code> }))} />
    <div className="flow-stack" ref={ref}>
      <Flow label="값에만 계산하기">
        {pick === 0
          ? <MovingTable key="div" index={[...cities]} columns={['2020년 도시 인구']} values={(beat >= 1 ? millions : people).map(value => [value])} indexName="도시" markIndex={beat >= 1} hitCols={beat >= 1 ? [0] : []} caption={beat >= 1 ? '값만 / 1000000 · 이름표는 그대로' : 'population'} />
          : <MovingTable key={pick} index={[...foodNames]} columns={['음식 칼로리']} values={foodRows} indexName="음식명"
            fold={'result' in item && beat === 1 ? 'rows' : null} hitRows={'rows' in item && beat >= 1 ? [...item.rows] : []}
            extraRow={'result' in item ? { label: item.label, values: [item.result], on: beat >= 2 } : null} caption="food_data" />}
        <div className="flow-col wide">
          {pick === 0
            ? <Cell key="div" n={6} lines={['print(population / 1000000)']} out={beat >= 1 ? ['도시', ...cities.map((city, row) => `${city}    ${millions[row]}`), 'Name: 2020년 도시 인구, dtype: float64'] : [' ']} on />
            : <Cell key={pick} n={pick + 6} lines={['code' in item ? item.code : '']} out={beat >= 2 ? ('lines' in item ? [...item.lines] : ['out' in item ? item.out : '']) : [' ']} on />}
          <Note>{pick === 0 ? '12-1-3 배열 계산처럼 모든 값에 한 번에 · 나누기라 float64' : pick === 3 ? '가장 큰 값과 작은 값이 있는 행' : pick === 5 ? '요약을 한 번에 — 25%·50%·75%는 그 지점의 값, std는 퍼진 정도' : '값 7개가 접혀 하나가 됨'}</Note>
        </div>
      </Flow>
    </div>
  </>
}

const pickCases = [
  { label: 'food_data["삼겹살"]', hit: [2], out: ['661'], how: '이름표로 하나' },
  { label: 'food_data.iloc[2]', hit: [2], out: ['661'], how: '위치 번호로 하나', pos: true },
  { label: 'food_data[1:4]', band: { from: 1, to: 4, end: 'out', note: '위치 4 앞에서 멈춤 (끝 미포함)' }, out: foodLines(['닭갈비', '삼겹살', '공기밥']), how: '위치 슬라이싱', pos: true },
  { label: 'food_data["닭갈비":"공기밥"]', band: { from: 1, to: 4, end: 'in', note: '"공기밥"까지 포함' }, out: foodLines(['닭갈비', '삼겹살', '공기밥']), how: '이름 슬라이싱' },
  { label: 'food_data[["우유", "치킨", "공기밥"]]', hit: [6, 0, 3], out: ['음식명', '우유     122', '치킨     840', '공기밥    310', 'Name: 음식 칼로리, dtype: int64'], how: '이름 여러 개 · 적은 순서대로' },
  { label: 'food_data["마라탕"]', error: ["KeyError: '마라탕'"], how: '없는 이름표' },
] as const

function NamePosition() {
  const [pick, setPick] = useState(3)
  const [beat, ref] = useBeat(2, 2400)
  const item = pickCases[pick]
  return <>
    <Choice label="고르기" value={pick} onChange={setPick} options={pickCases.map((item, index) => ({ value: index, label: <code>{item.label.replace('food_data', '')}</code> }))} />
    <div className="flow-stack" ref={ref}>
      <Flow label="이름과 위치로 고르기">
        <MovingTable key={pick + '-' + beat} index={[...foodNames]} columns={['음식 칼로리']} values={foodRows} indexName="음식명" positions series
          markIndex={!('pos' in item)} rowBand={'band' in item && beat >= 1 ? item.band as Band : null}
          hitRows={'hit' in item && beat >= 1 ? [...item.hit] : []} dimRows={'error' in item && beat >= 1 ? [0, 1, 2, 3, 4, 5, 6] : []}
          caption={'pos' in item ? '왼쪽 회색 숫자 = 위치' : '이름표가 기준'} tone={'error' in item ? 'warn' : undefined} />
        <div className="flow-col wide">
          <Note tone={'error' in item ? 'warn' : 'info'}>{item.how}</Note>
          <Cell key={pick} n={pick + 12} lines={[`print(${item.label})`]} out={'out' in item ? (beat >= 1 ? [...item.out] : [' ']) : undefined} error={'error' in item && beat >= 1 ? [...item.error] : undefined} on />
        </div>
      </Flow>
    </div>
  </>
}

const kcalMask = foodKcal.map(value => value >= 400)
const passNames = foodNames.filter((_, index) => kcalMask[index])
const passRows = foodNames.flatMap((_, index) => kcalMask[index] ? [index] : [])
const failRows = foodNames.flatMap((_, index) => kcalMask[index] ? [] : [index])

/* The guess is a beat, not a button: the scene opens on the question with the table still, then
   compares and picks on its own, so the class can count first while it plays. */
const sieveNotes = ['400kcal 이상은 몇 개일까요? 표를 보고 먼저 세어 보세요', '① 비교 — 행마다 True·False · True는 1로 세어 sum()이 개수', '② 고르기 — True 행만 남음 · 치킨·닭갈비·삼겹살 3개']

function SeriesSieve() {
  const [beat, ref] = useBeat(3, 2600)
  return <div className="flow-stack" ref={ref}>
    <Flow wrap label="비교로 체를 만들고 체로 거르기">
      <MovingTable index={[...foodNames]} columns={['음식 칼로리']} values={foodRows} indexName="음식명" series
        chips={beat >= 1 ? kcalMask : kcalMask.map(() => null)} chipLabel="bool1" hitRows={beat === 2 ? passRows : []} dimRows={beat === 2 ? failRows : []}
        caption={beat === 0 ? 'food_data' : beat === 1 ? '① 비교 — 행마다 True·False' : '② 고르기 — True 행만'} />
      <Arrow on={beat === 2} tone="result" label="True만" />
      <MovingTable index={beat === 2 ? passNames : ['', '', '']} columns={['음식 칼로리']} values={beat === 2 ? [[840], [585], [661]] : [[''], [''], ['']]} indexName="음식명" series hitRows={beat === 2 ? [0, 1, 2] : []} caption="food_data[bool1]" />
      <div className="flow-col wide">
        <Cell n={18} lines={['bool1 = food_data >= 400    # 1단계: 비교', 'print("통과 개수:", bool1.sum())', 'print(food_data[bool1])     # 2단계: 고르기']} mark={beat >= 1 ? [beat] : []}
          out={beat >= 1 ? ['통과 개수: 3', ...(beat === 2 ? foodLines(passNames) : blank(5))] : blank(6)} on />
        <Note tone={beat === 0 ? 'info' : 'good'}>{sieveNotes[beat]}</Note>
      </div>
    </Flow>
  </div>
}

const condA = foodKcal.map(value => value >= 200)
const condB = foodKcal.map(value => value <= 500)
const ambiguous = 'ValueError: The truth value of a Series is ambiguous. Use a.empty, a.bool(), a.item(), a.any() or a.all().'
const wrongCases = [
  { label: '① and', code: 'food_data[food_data >= 200 and food_data <= 500]', real: 'and가 왼쪽 Series에게 “True야, False야?”를 하나로 물음 — 값이 7개라 정할 수 없음' },
  { label: '② 이어서 비교', code: 'food_data[200 <= food_data <= 500]', real: '파이썬이 속으로 (200 <= food_data) and (food_data <= 500)으로 바꿈 → ①과 같음' },
  { label: '③ 괄호 없는 &', code: 'food_data[food_data >= 200 & food_data <= 500]', real: '& 가 먼저 계산되어 food_data >= (200 & food_data) <= 500 → 다시 이어진 비교' },
  { label: '④ 괄호 없는 ~', code: 'food_data[~food_data >= 400]', real: '~ 가 먼저 계산되어 (~food_data) >= 400 — 840이 -841처럼 모두 음수 → 전부 False', empty: true },
] as const

function CombineConditions() {
  const [pick, setPick] = useState(0)
  const [beat, ref] = useBeat(4, 1700)
  const wrong = pick >= 1 && pick <= 4 ? wrongCases[pick - 1] : undefined
  const both = condA.map((value, index) => value && condB[index])
  const cell = (on: boolean, value: boolean) => on ? value : ''
  return <>
    <Choice label="조건 두 개" value={pick} onChange={setPick} options={[{ value: 0, label: '① & ② 표' }, ...wrongCases.map((item, index) => ({ value: index + 1, label: '틀린 예 ' + item.label })), { value: 5, label: '규칙대로 고친 셀' }]} />
    {pick === 0 && <div className="flow-stack" ref={ref}><Flow label="조건 두 개를 같은 이름표끼리 묶기">
      <MovingTable index={[...foodNames]} columns={['칼로리', '① >= 200', '② <= 500', '③ ① & ②']} indexName="음식명"
        values={foodKcal.map((kcal, row) => [kcal, cell(beat >= 1, condA[row]), cell(beat >= 2, condB[row]), cell(beat >= 3, both[row])])}
        markCols={beat === 1 ? [1] : beat === 2 ? [2] : []} hitRows={beat >= 3 ? [3, 5] : []} hitCols={beat >= 3 ? [3] : []} />
      <div className="flow-col">
        <table className="symbol-table" aria-label="조건을 묶는 기호">
          <thead><tr><th>기호</th><th>뜻</th><th>True가 되는 경우</th></tr></thead>
          <tbody>
            <tr data-on={beat >= 3}><td><code>&amp;</code></td><td>그리고</td><td>두 조건이 모두 True</td></tr>
            <tr><td><code>|</code></td><td>또는</td><td>하나라도 True</td></tr>
            <tr><td><code>~</code></td><td>아니다</td><td>True·False를 뒤집음</td></tr>
          </tbody>
        </table>
        <Cell n={19} lines={['both = (food_data >= 200) & (food_data <= 500)', 'print(food_data[both])']} mark={[beat >= 3 ? 1 : 0]} out={beat >= 3 ? foodLines(['공기밥', '아보카도']) : [' ']} on />
      </div>
    </Flow></div>}
    {wrong && <Flow label="일부러 틀린 예시">
      <div className="flow-col wide wrong-stack">
        <Cell key={pick} n={19 + pick} lines={[`print(${wrong.code})`]} out={'empty' in wrong ? ['Series([], Name: 음식 칼로리, dtype: int64)'] : undefined} error={'empty' in wrong ? undefined : [ambiguous]} on />
        <Note tone={'empty' in wrong ? 'warn' : 'info'}>{'empty' in wrong ? '에러 없음 — 빈 결과. 확인하지 않으면 틀린 줄 모릅니다. 고른 뒤에는 개수가 예상과 맞는지 봅니다.' : '파이썬은 ~·&·|를 비교(>=, <=)보다 먼저 계산하고, and·or·not은 True·False 하나를 원합니다.'}</Note>
        <Card title="파이썬이 실제로 계산하는 모양" icon="search" className="mini-compare"><p className="card-text">{wrong.real}</p></Card>
      </div>
    </Flow>}
    {pick === 5 && <Flow label="규칙 세 가지로 고친 셀">
      <ol className="rule-list">
        <li>조건마다 <b>괄호</b> — 비교를 먼저 끝내게 하는 장치</li>
        <li><code>and</code>·<code>or</code>·<code>not</code> 대신 <code>&amp;</code>·<code>|</code>·<code>~</code></li>
        <li><code>~</code>는 괄호 <b>바깥</b>에: <code>~(food_data &gt;= 400)</code></li>
      </ol>
      <div className="flow-col wide">
        <Cell n={24} lines={['print(food_data[(food_data >= 200) & (food_data <= 500)])', 'print(food_data[(food_data < 200) | (food_data >= 600)])', 'print(food_data[~(food_data >= 400)])']}
          out={[...foodLines(['공기밥', '아보카도']), ...foodLines(['치킨', '삼겹살', '닭가슴살', '우유']), ...foodLines(['공기밥', '닭가슴살', '아보카도', '우유'])]} on />
      </div>
    </Flow>}
  </>
}

const editSteps = [
  { label: '추가', line: 1, note: '없는 이름표에 대입 → 맨 아래에 추가' },
  { label: '수정', line: 2, note: '있는 이름표에 대입 → 값만 바뀜' },
  { label: 'del', line: 4, note: 'del은 menu에서 바로 지움' },
  { label: 'drop', line: 5, note: 'drop은 지운 결과를 새로 돌려줌 · menu는 7개 그대로' },
] as const

function EditSeries() {
  const [beat, ref] = useBeat(4, 2200)
  return <div className="flow-stack" ref={ref}>
    <Flow label="복사본에 추가, 수정, 삭제">
      <MovingTable key={beat === 3 ? 'drop' : 'menu'} index={[...foodNames]} columns={['음식 칼로리']} values={foodRows} indexName="음식명" series
        extraRow={{ label: '계란말이', values: [beat === 0 ? 500 : 450], on: beat <= 1, tone: beat === 1 ? 'result' : 'new' }} removeRow={beat === 3 ? 0 : null}
        caption={beat === 3 ? <>no_chicken · 6개 (새 결과)</> : <>menu · {beat <= 1 ? 8 : 7}개</>} />
      <div className="flow-col wide">
        <Cell n={25} lines={['menu = food_data.copy()', 'menu["계란말이"] = 500     # 추가', 'menu["계란말이"] = 450     # 수정', 'print(menu.tail(2))', 'del menu["계란말이"]        # 원본에서 삭제', 'no_chicken = menu.drop("치킨")  # 새 결과', 'print(no_chicken.count(), menu.count())']}
          mark={[editSteps[beat].line]} out={beat === 3 ? ['6 7'] : blank(1)} on />
        <Note tone={beat === 3 ? 'good' : undefined}>{editSteps[beat].label} — {editSteps[beat].note}</Note>
      </div>
    </Flow>
  </div>
}

export function SeriesScene({ step }: { step: number }) {
  if (step === 0) return <SeriesMeaning />
  if (step === 1) return <LookInside />
  if (step === 2) return <Summary />
  if (step === 3) return <NamePosition />
  if (step === 4) return <SeriesSieve />
  if (step === 5) return <CombineConditions />
  return <EditSeries />
}

/* ---------- 12-2-2 DataFrame ---------- */

const y2020 = [9668465, 3391946, 2942828, 1450062]
const y2015 = [10312545, 3567910, 2758296, 1454636]
const y2010 = [9762546, 3512547, 2517680, 1456016]
const two: FrameValue[][] = cities.map((_, row) => [y2020[row], y2015[row]])
const three: FrameValue[][] = cities.map((_, row) => [y2020[row], y2015[row], y2010[row]])
const years3 = ['2020', '2015', '2010']

/** One line of DataFrame output shown as a table, because Korean labels break pandas' text alignment. */
function Shown({ children }: { children: ReactNode }) {
  return <div className="flow-col">{children}<p className="shown-note">출력 · 같은 값을 표로</p></div>
}


function FrameMeaning() {
  const [beat, ref] = useBeat(3, 1800)
  return <div className="flow-stack meaning" ref={ref} role="group" aria-label="DataFrame의 정의와 서랍장 비유">
    <Card title="DataFrame (데이터프레임)" sub="IT 용어로서의 뜻" icon="book" className="define-card">
      <dl className="define">
        <div><dt>정의</dt><dd><b>index</b>(행 이름표)·<b>columns</b>(열 이름표)·<b>values</b>로 이루어진 pandas의 <b>2차원 표</b></dd></div>
        <div><dt>파이썬에서</dt><dd><code className="inline-code keep">pd.DataFrame(딕셔너리, index=…)</code></dd></div>
        <div><dt>특징</dt><dd>열 하나하나가 Series · 모든 열이 같은 index · 열마다 자료형이 달라도 됨</dd></div>
      </dl>
    </Card>
    <div className="analogy">
      <p className="analogy-title">비유 · 서랍장(엑셀 시트)</p>
      <Flow label="Series 두 줄이 나란히 서서 표가 되기">
        <Frame index={cities} rows={y2020.map(value => [value])} valueLabel="2020" markCols={beat === 0 ? ['2020'] : []} caption="Series 한 줄" small />
        <Frame index={cities} rows={y2015.map(value => [value])} valueLabel="2015" markCols={beat === 1 ? ['2015'] : []} caption="또 한 줄" small />
        <Arrow on={beat === 2} tone="result" label="나란히" />
        <Frame index={cities} rows={two} columns={['2020', '2015']} markCols={beat === 2 ? ['2020', '2015'] : []} markIndex={beat === 2} caption="df · 같은 index를 함께 씀" small />
      </Flow>
    </div>
  </div>
}

function FromList() {
  const [bad, setBad] = useState(false)
  return <>
    <Choice label="열 이름" value={bad ? 1 : 0} onChange={value => setBad(value === 1)} options={[{ value: 0, label: '열 이름 3개' }, { value: 1, label: '열 이름 2개만' }]} />
    <div className="flow-stack">
      <Flow label="2차원 리스트로 DataFrame 만들기">
        {bad
          ? <Cell key="bad" n={2} lines={['pd.DataFrame([[10, 20, 30], [40, 50, 60]],', '             columns=["1번째 열", "2번째 열"])']} error={['ValueError: 2 columns passed, passed data had 3 columns']} on />
          : <Cell key="ok" n={2} lines={['table = pd.DataFrame([[10, 20, 30], [40, 50, 60]],', '                     index=["1번째 행", "2번째 행"],', '                     columns=["1번째 열", "2번째 열", "3번째 열"])', 'print(table)']} on />}
      </Flow>
      <Flow label="안쪽 리스트가 행이 되기">
        <ArrayGrid data={[[10, 20, 30], [40, 50, 60]]} label="[[10, 20, 30], [40, 50, 60]]" caption="안쪽 리스트 하나 = 한 행" />
        <Arrow on tone={bad ? 'error' : 'result'} label={bad ? '열은 3칸, 이름은 2개' : '이름표 붙이기'} />
        {bad
          ? <Frame index={['0', '1']} rows={[[10, 20, 30], [40, 50, 60]]} columns={['1번째 열', '2번째 열', '?']} markCols={['?']} tone="warn" caption="이름이 모자란 열" />
          : <Shown><Frame index={['1번째 행', '2번째 행']} rows={[[10, 20, 30], [40, 50, 60]]} columns={['1번째 열', '2번째 열', '3번째 열']} markIndex markCols={['1번째 열', '2번째 열', '3번째 열']} /></Shown>}
      </Flow>
    </div>
    <Note tone={bad ? 'warn' : 'info'}>{bad ? '이름표 개수는 행 수·열 수와 같아야 합니다.' : 'index=는 행 이름표, columns=는 열 이름표 · 딕셔너리로 만들면 키가 열 이름이 됩니다.'}</Note>
  </>
}

const checkCases = [
  { label: 'shape', out: ['(4, 2)'], note: '(행 수, 열 수)' },
  { label: 'index', out: ["Index(['서울', '부산', '인천', '광주'], dtype='object')"], note: '행 이름표', index: true },
  { label: 'columns', out: ["Index(['2020', '2015'], dtype='object')"], note: '열 이름표', cols: true },
  { label: 'values', out: ['[[ 9668465 10312545]', ' [ 3391946  3567910]', ' [ 2942828  2758296]', ' [ 1450062  1454636]]'], note: '값만 담은 2차원 NumPy 배열', values: true },
  { label: 'dtypes', out: ['2020    int64', '2015    int64', 'dtype: object'], note: '열마다 자료형 — 끝에 s', cols: true },
  { label: 'mixed.dtypes', out: ['도시     object', '인구      int64', '광역시      bool', 'dtype: object'], note: '열마다 자료형이 달라도 됨 · 글자 열은 object' },
] as const

function CheckFrame() {
  const [pick, setPick] = useState(0)
  const item = checkCases[pick]
  const mixed = pick === 5
  return <>
    <Choice label="먼저 확인" value={pick} onChange={setPick} options={checkCases.map((item, index) => ({ value: index, label: <code>{item.label}</code> }))} />
    <div className="flow-stack">
    <Flow label="표를 받으면 먼저 확인하기">
      {mixed
        ? <Frame index={[0, 1, 2]} rows={[['서울', 9668465, false], ['부산', 3391946, true], ['광주', 1450062, true]]} columns={['도시', '인구', '광역시']} markCols={['도시', '인구', '광역시']} caption="mixed · object · int64 · bool" />
        : <Frame index={cities} rows={two} columns={['2020', '2015']} markIndex={'index' in item} markCols={'cols' in item || 'values' in item ? ['2020', '2015'] : []} caption={pick === 0 ? 'df · 4행 × 2열' : 'df'} />}
      </Flow>
    <Flow label="코드 셀">
      <div className="flow-col wide">
        <Note tone="info">{item.note}</Note>
        <Cell key={pick} n={pick + 4} lines={mixed ? ['mixed = pd.DataFrame({"도시": ["서울", "부산", "광주"],', '                      "인구": [9668465, 3391946, 1450062],', '                      "광역시": [False, True, True]})', 'print(mixed.dtypes)'] : [`print(df.${item.label})`]} out={item.out} on />
      </div>
    </Flow>
    </div>
  </>
}

const editCases = [
  { label: '열 추가', code: ['df["2010"] = [9762546, 3512547, 2517680, 1456016]'], note: '없는 열 이름에 대입 → 열 추가 · 값 4개 = 행 수' },
  { label: '값 3개로 추가', code: ['temp["2005"] = [9820171, 3523582, 2531280]'], error: 'ValueError: Length of values (3) does not match length of index (4)', note: '행은 4개인데 값은 3개' },
  { label: 'drop axis=0', code: ['print(df.drop("인천", axis=0))'], note: 'axis=0 → 행 이름표에서 “인천”을 찾아 행을 지움' },
  { label: 'drop axis=1', code: ['print(df.drop("2015", axis=1))'], note: 'axis=1 → 열 이름표에서 “2015”를 찾아 열을 지움' },
  { label: 'axis 없이 열 지우기', code: ['df.drop("2015")'], error: `KeyError: "['2015'] not found in axis"`, note: 'axis 없음 → 행 이름표에서 “2015”를 찾다가 실패' },
] as const

function AddDrop() {
  const [pick, setPick] = useState(0)
  const [beat, ref] = useBeat(2, 2400)
  const item = editCases[pick]
  const on = beat === 1
  const base = pick === 0 ? two : three
  const cols = pick === 0 ? ['2020', '2015'] : years3
  return <>
    <Choice label="추가 · 삭제" value={pick} onChange={setPick} options={editCases.map((item, index) => ({ value: index, label: item.label }))} />
    <div className="flow-stack" ref={ref}>
      <Flow wrap label="열 추가와 삭제, axis">
        <MovingTable key={pick} index={[...cities]} columns={cols} values={base} indexName="도시"
          extraCol={pick === 0 ? { label: '2010', values: y2010, on } : null}
          removeRow={pick === 2 && on ? 2 : null} removeCol={pick === 3 && on ? 1 : null}
          markIndex={pick === 4 && on} markCols={pick === 4 && on ? [1] : pick === 3 && !on ? [1] : []} hitRows={pick === 2 && !on ? [] : []}
          dimRows={pick === 1 && on ? [3] : []} tone={'error' in item && on ? 'warn' : undefined}
          caption={pick === 0 ? 'df' : pick === 1 ? 'temp · 행 4개' : on && !('error' in item) ? '새 결과 · df는 (4, 3) 그대로' : 'df'} />
        <div className="flow-col wide">
          <div className="axis-card" aria-label="axis 방향">
            <p data-on={pick === 2}><b>axis=0</b> → 행 이름표(index)에서 찾기</p>
            <p data-on={pick === 3}><b>axis=1</b> → 열 이름표(columns)에서 찾기</p>
            <p data-on={pick === 4}><b>axis 없음</b> → axis=0과 같음</p>
          </div>
          <Cell key={pick} n={pick + 10} lines={item.code} error={'error' in item && on ? [item.error] : undefined} on />
          <Note tone={'error' in item ? 'warn' : 'info'}>{item.note}</Note>
        </div>
      </Flow>
    </div>
  </>
}

/* Why one layer gives a Series and two give a DataFrame: the outer [ ] means "pick", and what goes
   inside decides the shape (one name → that column; a list of names → a table of those columns). */
const bracketParts = [
  { inner: '"2020"', kind: '이름 하나', does: '그 열 하나를 꺼냄', gives: 'Series · 한 줄' },
  { inner: '["2020"]', kind: '리스트 = 열 이름 목록', does: '목록대로 열을 모아 표로', gives: 'DataFrame · 하나만 적어도 표' },
  { inner: '["2010", "2020"]', kind: '리스트 = 열 이름 목록', does: '적은 순서대로 모아 표로', gives: 'DataFrame · 열 두 개' },
  { inner: '"서울":"부산"', kind: '범위', does: '대괄호 하나의 범위는 행을 자름', gives: '행 두 개 · DataFrame' },
  { inner: '"2020":"2015"', kind: '범위', does: '행 이름표에서 “2020”을 찾음', gives: 'KeyError' },
] as const

function BracketAnatomy({ pick }: { pick: number }) {
  const part = bracketParts[pick]
  return <div className="bracket-anatomy" role="group" aria-label="대괄호 읽기">
    <p className="ba-code"><code><span className="ba-outer">df[</span><span className="ba-inner">{part.inner}</span><span className="ba-outer">]</span></code></p>
    <dl>
      <div><dt><span className="ba-outer">바깥 [ ]</span></dt><dd>골라 줘</dd></div>
      <div><dt><span className="ba-inner">안에 넣은 것</span></dt><dd>{part.kind}</dd></div>
      <div><dt>그래서</dt><dd>{part.does}</dd></div>
      <div><dt>결과</dt><dd><b>{part.gives}</b></dd></div>
    </dl>
  </div>
}

const pickColCases = [
  { label: 'df["2020"]', type: "<class 'pandas.core.series.Series'>", cols: [0], result: 'series', note: '한 겹 → Series(한 줄)' },
  { label: 'df[["2020"]]', type: "<class 'pandas.core.frame.DataFrame'>", cols: [0], result: 'frame', note: '두 겹 → 열 하나짜리 DataFrame' },
  { label: 'df[["2010", "2020"]]', cols: [2, 0], result: 'frame', note: '적은 순서대로 두 열' },
  { label: 'df["서울":"부산"]', band: { from: 0, to: 2, end: 'in', note: '대괄호 하나에 범위 → 행이 잘림' }, result: 'rows', note: '대괄호 하나에 범위 → 행' },
  { label: 'df["2020":"2015"]', error: "KeyError: '2020'", note: '행 이름표에서 “2020”을 찾다 실패' },
] as const

function OneTwoBrackets() {
  const [pick, setPick] = useState(0)
  const [beat, ref] = useBeat(2, 2400)
  const item = pickColCases[pick]
  const on = beat === 1
  const cols = 'cols' in item ? item.cols : []
  return <>
    <Choice label="대괄호" value={pick} onChange={setPick} options={pickColCases.map((item, index) => ({ value: index, label: <code>{item.label.replace(/^df/, '')}</code> }))} />
    <div className="flow-stack" ref={ref}>
      <Flow label="한 겹과 두 겹, 대괄호 하나의 범위">
        <MovingTable key={pick + '-' + beat} index={[...cities]} columns={years3} values={three} indexName="도시" hitCols={on ? [...cols] : []}
          rowBand={'band' in item && on ? item.band as Band : null} markIndex={'error' in item && on} tone={'error' in item && on ? 'warn' : undefined} caption="df" />
        <Arrow on={on} tone={'error' in item ? 'error' : 'result'} label={item.note} />
        {'error' in item
          ? (on ? <ErrorOut lines={[item.error]} /> : <div />)
          : item.result === 'series'
            ? <MovingTable index={[...cities]} columns={['2020']} values={on ? y2020.map(value => [value]) : cities.map(() => [''])} series name={on ? '2020, dtype: int64' : undefined} caption="Series · 이름표 + 값 한 줄" />
            : item.result === 'rows'
              ? <MovingTable index={['서울', '부산']} columns={years3} values={on ? three.slice(0, 2) : [['', '', ''], ['', '', '']]} hitRows={on ? [0, 1] : []} caption="행 두 개" />
              : <MovingTable index={[...cities]} columns={cols.map(c => years3[c])} values={cities.map((_, row) => cols.map(c => on ? three[row][c] : ''))} hitCols={on ? cols.map((_, k) => k) : []} caption={cols.length === 1 ? 'DataFrame · 열 하나짜리 표' : 'DataFrame'} />}
      </Flow>
      <Flow wrap label="type 셀과 대괄호 읽기">
        <Cell key={pick} n={pick + 16} lines={'type' in item ? [`print(type(${item.label}))`] : [`print(${item.label})`]} out={'type' in item && on ? [item.type] : undefined} error={'error' in item && on ? [item.error] : undefined} on />
        <BracketAnatomy pick={pick} />
      </Flow>
    </div>
  </>
}

const locCases = [
  { label: 'df.loc["서울":"부산", "2020":"2015"]', rows: { from: 0, to: 2, end: 'in', note: '행 끝 "부산" 포함' }, cols: { from: 0, to: 2, end: 'in', note: '열 끝 "2015" 포함' }, cells: [[0, 0], [0, 1], [1, 0], [1, 1]] },
  { label: 'df.iloc[0:2, 0:2]', rows: { from: 0, to: 2, end: 'out', note: '2번 행 앞에서 멈춤' }, cols: { from: 0, to: 2, end: 'out', note: '2번 열 앞에서 멈춤' }, cells: [[0, 0], [0, 1], [1, 0], [1, 1]], pos: true },
  { label: 'df.iloc[2:, 1]', rows: { from: 2, to: 4 }, cols: { from: 1, to: 2 }, cells: [[2, 1], [3, 1]], pos: true, out: ['인천    2758296', '광주    1454636', 'Name: 2015, dtype: int64'] },
  { label: 'df.loc["광주"]', rows: { from: 3, to: 4 }, cells: [[3, 0], [3, 1], [3, 2]], out: ['2020    1450062', '2015    1454636', '2010    1456016', 'Name: 광주, dtype: int64'] },
  { label: 'df.loc[:, "2020"]', cols: { from: 0, to: 1 }, cells: [[0, 0], [1, 0], [2, 0], [3, 0]], out: ['서울    9668465', '부산    3391946', '인천    2942828', '광주    1450062', 'Name: 2020, dtype: int64'] },
  { label: 'df.loc["서울", 0]', error: 'KeyError: 0', fix: 'df.loc["서울", "2020"]' },
  { label: 'df.iloc["서울", 0]', error: 'ValueError: Location based indexing can only have [integer, integer slice …] types', fix: 'df.iloc[0, 0]', pos: true },
] as const

/* The reason for two tools, drawn: a table made without index= has number labels 0~3. Sorting by
   2020 moves each row (its label goes with it) while the gray positions stay 0~3, so loc[0] and
   iloc[0] land on different rows. One number in the brackets picks a whole row. */
const rankCities = ['서울', '부산', '인천', '광주']
const rankPop = [9668465, 3391946, 2942828, 1450062]
const rankOrder = [3, 2, 1, 0]
const rankOut = {
  loc: ['도시           서울', '2020    9668465', 'Name: 0, dtype: object'],
  iloc: ['도시           광주', '2020    1450062', 'Name: 3, dtype: object'],
}

// Output lines kept empty until their beat, so the cells hold their size while the scene plays.
const blankOut = ['\u00a0', '\u00a0', '\u00a0']

function SortedWhy() {
  return <div className="bracket-anatomy loc-why" role="group" aria-label="정렬한 표에서 loc[0]과 iloc[0]">
    <p className="ba-code"><code><span className="ba-outer">[0]</span></code> <small>번호가 하나면 행 하나 전체</small></p>
    <dl>
      <div><dt>loc[0]</dt><dd>이름표가 0인 행 → 서울 (맨 아래)</dd></div>
      <div><dt>iloc[0]</dt><dd>위에서 0번째 행 → 광주 (맨 위)</dd></div>
      <div><dt>한 칸만</dt><dd><code>iloc[0, 1]</code> — 0번 행 · 1번 열 → 1450062</dd></div>
    </dl>
  </div>
}

function SortedLoc({ beat }: { beat: number }) {
  const sorted = beat >= 1
  const hit = beat === 2 ? [0] : beat === 3 ? [3] : []
  return <Flow wrap label="정렬하면 이름표와 위치가 어긋남">
    <MovingTable index={[0, 1, 2, 3]} columns={['도시', '2020']} values={rankCities.map((city, r) => [city, rankPop[r]])} positions
      order={sorted ? rankOrder : null} hitRows={hit} markIndex={beat === 2}
      caption={sorted ? '굵은 숫자 = 이름표(loc) · 회색 숫자 = 위치(iloc)' : 'index= 없이 만든 표 · 이름표 = 위치'} />
    <div className="flow-col wide">
      <Note tone="info">{beat === 0 ? '지금은 이름표와 위치가 같아요' : beat === 1 ? '정렬: 이름표는 행을 따라가고, 회색 위치는 그대로' : beat === 2 ? 'loc[0] → 이름표가 0인 행 → 서울' : 'iloc[0] → 위에서 0번째 행 → 광주'}</Note>
      <Cell n={28} lines={['ranked = df2.sort_values("2020")', 'print(ranked.loc[0])']} out={beat >= 2 ? rankOut.loc : blankOut} on />
      <Cell n={29} lines={['print(ranked.iloc[0])']} out={beat >= 3 ? rankOut.iloc : blankOut} on={beat >= 3} />
      <SortedWhy />
    </div>
  </Flow>
}

/* Why there are two tools: a table can point at a cell by name (index·columns) or by position, and
   names can be numbers too, so pandas keeps them apart — loc takes only names, iloc only integers. */
function LocWhy({ pos, error, onSort }: { pos: boolean; error?: string; onSort?: () => void }) {
  return <div className="bracket-anatomy loc-why" role="group" aria-label="loc과 iloc이 받는 것">
    <p className="ba-code"><code><span className="ba-outer">{pos ? 'iloc' : 'loc'}</span></code> <small>{pos ? 'integer location · 정수 위치' : 'location · 이름표 위치'}</small></p>
    <dl>
      <div><dt>받는 것</dt><dd>{pos ? '0부터 센 번호만' : '이름표(index·columns)만'}</dd></div>
      <div><dt>범위의 끝</dt><dd>{pos ? '미포함 — 리스트 슬라이싱과 같음' : '포함 — 적은 마지막 이름까지'}</dd></div>
      <div><dt>{error ? '오류 이유' : '왜 따로?'}</dt><dd>{error ?? <>숫자 이름표(0, 1, 2…)는 정렬하면 자리와 어긋남{onSort && <> <button type="button" className="loc-sort" onClick={onSort}>정렬하면? ▸</button></>}</>}</dd></div>
    </dl>
  </div>
}

function LocIloc() {
  const [pick, setPick] = useState(0)
  const [beat, ref] = useBeat(4, 1700)
  // pick === locCases.length is the sorted-table demo, opened from the '정렬하면?' button in LocWhy.
  const sorted = pick === locCases.length
  const item = locCases[sorted ? 0 : pick]
  const done = beat === 3
  return <>
    <Choice label="loc · iloc" value={pick} onChange={setPick} options={locCases.map((item, index) => ({ value: index, label: 'error' in item ? `틀린 예 ${'①②'[index - 5]}` : <code>{item.label.replace('df.', '')}</code> }))} />
    <div className="flow-stack" ref={ref}>
      {sorted ? <SortedLoc beat={beat} /> : <Flow wrap label="loc은 이름, iloc은 위치">
        <MovingTable key={pick + '-' + Math.min(beat, 2)} index={[...cities]} columns={years3} values={three} indexName="도시" positions colPositions
          markIndex={!('pos' in item)} markCols={!('pos' in item) && !('error' in item) ? [0, 1, 2] : []}
          rowBand={'rows' in item && beat >= 1 ? item.rows as Band : null} colBand={'cols' in item && beat >= 2 ? item.cols as Band : null}
          hitCells={'cells' in item && done ? item.cells.map(([r, c]) => [r, c] as const) : []} tone={'error' in item && beat >= 1 ? 'warn' : undefined}
          caption={'pos' in item ? '회색 숫자 = 위치(iloc)' : '이름표 = 기준(loc)'} />
        <div className="flow-col wide">
          <Note tone="info">{'error' in item ? 'loc은 이름끼리, iloc은 번호끼리' : beat === 0 ? '[행, 열] — 행 범위가 먼저' : beat === 1 ? '① 행 범위' : beat === 2 ? '② 열 범위' : '③ 겹친 칸만 남음'}</Note>
          <Cell key={pick} n={pick + 21} lines={[`print(${item.label})`]} out={'out' in item && done ? [...item.out] : undefined} error={'error' in item && beat >= 1 ? [item.error] : undefined} on />
          {'error' in item && <Note tone="good">고친 코드: <code>{item.fix}</code> → 9668465</Note>}
          <LocWhy pos={'pos' in item} error={'error' in item ? ('pos' in item ? '"서울"은 번호가 아님' : '0이라는 열 이름이 없음') : undefined} onSort={() => setPick(locCases.length)} />
          {'cells' in item && !('out' in item) && done && <MovingTable index={['서울', '부산']} columns={['2020', '2015']} values={[[9668465, 10312545], [3391946, 3567910]]} hitRows={[0, 1]} caption="결과 · 2 × 2" />}
        </div>
      </Flow>}
    </div>
  </>
}

const keyCases = [
  { label: '기준 열 2020 ≥ 300만', code: ['bool1 = df["2020"] >= 3000000', 'print(df[bool1])'], mask: [true, true, false, false], cols: [0] },
  { label: '기준 열 2015 ≥ 1000만', code: ['bool2 = df["2015"] >= 10000000', 'print(df[bool2])'], mask: [true, false, false, false], cols: [1] },
  { label: '기준 열 없이', code: ['print(df[df > 3400000])'] },
  { label: '두 열 묶기', code: ['bool3 = (df["2020"] >= 3000000) & (df["2010"] < 5000000)', 'print(df[bool3])'], mask: [false, true, false, false], cols: [0, 2] },
] as const

const nanRows: FrameValue[][] = [['9668465.0', '10312545.0', '9762546.0'], [null, '3567910.0', '3512547.0'], [null, null, null], [null, null, null]]

/* What goes wrong if the NaN table is used as if rows were chosen: no error, but the row count
   stays 4, mean() skips NaN so a column average covers fewer cities, and the question (which
   year decides?) was never fixed. */
const wideOut = ['4', '2020    9668465.0', '2015    6940227.5', '2010    6637546.5', 'dtype: float64']

function NanWhy() {
  return <div className="bracket-anatomy loc-why" role="group" aria-label="NaN 표를 그대로 쓰면">
    <p className="ba-code"><code><span className="ba-outer">NaN 표</span></code> <small>에러 없이 나와서 그대로 쓰면 조용히 틀려요 → 기준 열을 정합니다</small></p>
    <dl>
      <div><dt>행 수</dt><dd>4 그대로 — 고른 도시가 줄지 않음</dd></div>
      <div><dt>평균</dt><dd>NaN을 빼고 계산 — 2015 평균은 서울·부산 2곳 평균</dd></div>
      <div><dt>자료형</dt><dd>정수 → 실수 (9668465 → 9668465.0)</dd></div>
      <div><dt>기준</dt><dd>부산은 2015·2010만 340만 초과 — 어느 연도로 고를지 안 정함</dd></div>
    </dl>
  </div>
}

function KeyColumn() {
  const [pick, setPick] = useState(0)
  const [beat, ref] = useBeat(3, 2000)
  const item = keyCases[pick]
  const rows = 'mask' in item ? item.mask.flatMap((value, row) => value ? [row] : []) : []
  const others = 'mask' in item ? item.mask.flatMap((value, row) => value ? [] : [row]) : []
  const choice = <Choice label="조건" value={pick} onChange={setPick} options={keyCases.map((item, index) => ({ value: index, label: item.label }))} />
  if (!('mask' in item)) return <>
    {choice}
    <div className="flow-stack" ref={ref}>
      <Flow wrap label="기준 열 없이 표 전체 비교">
        <MovingTable key={pick + '-' + beat} index={[...cities]} columns={years3} values={beat === 2 ? nanRows : beat === 1 ? three.map(row => row.map(value => (value as number) > 3400000)) : three} indexName="도시" tone={beat >= 1 ? 'warn' : undefined}
          caption={beat === 0 ? 'df' : beat === 1 ? '칸마다 비교 — 기준 열이 없음' : 'False 칸이 NaN인 표 (에러 없음)'} />
        <div className="flow-col wide">
          <Cell key={pick} n={pick + 28} lines={item.code} on />
          <Cell n={pick + 29} lines={['wide = df[df > 3400000]', 'print(len(wide))', 'print(wide.mean())']} out={beat === 2 ? wideOut : wideOut.map(() => '\u00a0')} on={beat === 2} />
        </div>
      </Flow>
      <Flow label="NaN 표를 그대로 쓰면">
        <NanWhy />
      </Flow>
    </div>
  </>
  return <>
    {choice}
    <div className="flow-stack" ref={ref}>
      <Flow label="기준 열로 행 전체 고르기">
        <MovingTable key={pick} index={[...cities]} columns={years3} values={three} indexName="도시" markCols={beat >= 1 ? [...item.cols] : []}
          chips={beat >= 1 ? item.mask : null} hitRows={beat === 2 ? rows : []} dimRows={beat === 2 ? others : []}
          caption={beat === 0 ? 'df' : beat === 1 ? '① 기준 열 비교 → 행마다 칩 하나' : '② True 행 전체'} />
      </Flow>
      <Flow label="조건 셀">
        <div className="flow-col wide">
          <Cell key={pick} n={pick + 28} lines={item.code} on />
          <Note tone="good">기준 열 하나를 비교하면 행마다 True·False 하나 → 행 전체를 고름</Note>
        </div>
      </Flow>
    </div>
  </>
}

export function DataFrameScene({ step }: { step: number }) {
  if (step === 0) return <FrameMeaning />
  if (step === 1) return <FromList />
  if (step === 2) return <CheckFrame />
  if (step === 3) return <AddDrop />
  if (step === 4) return <OneTwoBrackets />
  if (step === 5) return <LocIloc />
  return <KeyColumn />
}

/* ---------- 12-2-3 CSV ---------- */

const subjects = ['파이썬', 'DB', '자바', '크롤링', 'HTML/CSS']
const classes = ['1반', '2반', '3반', '4반']
const marks = [[45, 44, 73, 39], [76, 92, 45, 69], [47, 92, 45, 69], [92, 81, 85, 40], [11, 79, 47, 26]]
const csvText = ['과목,1반,2반,3반,4반', '파이썬,45,44,73,39', 'DB,76,92,45,69', '자바,47,92,45,69', '크롤링,92,81,85,40', 'HTML/CSS,11,79,47,26']
const rowSum = marks.map(row => row.reduce((a, b) => a + b, 0))
const rowAvg = rowSum.map(total => (total / 4).toFixed(2))
const classMean = ['54.2', '77.6', '59.0', '48.6']

const readFlow: BlockFlowSpec = {
  metrics: [{ label: '파일', value: 'score.csv', icon: 'file' }, { label: 'index_col=0', value: '과목 → 행 이름표', icon: 'tag', tone: 'info' }, { label: 'shape', value: '(5, 4)', icon: 'grid', tone: 'good' }],
  blocks: [file('f', 0, 0, 'score.csv', '쉼표로 나눈 텍스트'), box('r', 6, 0, 'read_csv', 'index_col=0 · utf-8-sig', 'download', 'indigo'),
    { id: 't', kind: 'tray', x: 12, y: 0, w: 3.4, d: 3, slots: 20, filled: 20, tone: 'teal', label: 'score', sub: '과목 5 × 반 4', from: 1 }],
  routes: [['f', 'r'], ['r', 't', 'result']],
  bubbles: [{ id: 'e', at: 'f', side: 'top', text: '공공기관 파일은 encoding="euc-kr"', tone: 'info', width: 150 }],
  beats: 2, marks: [[0], [1]], outFrom: 1,
  cell: ['score = pd.read_csv(data_path, index_col=0, encoding="utf-8-sig")', 'print(score.shape)'], out: ['(5, 4)'],
  note: <><code>index_col=0</code>을 빼면 과목이 값 열로 남아 열이 5개 → <code>(5, 5)</code>. 이름표 자리에는 0~4 번호가 대신 붙음(shape에는 안 셈)</>,
}

/* The same score.csv opened two ways: a text editor shows lines of comma-separated text, a
   spreadsheet cuts the text at each comma (column) and each line break (row) and shows a grid.
   That shared rule is why any program, read_csv included, gets the same table. */
const csvRows = csvText.map(line => line.split(','))
const sheetCols = ['A', 'B', 'C', 'D', 'E']
const csvNotes = ['메모장: 줄마다 쉼표로 나눈 글자', '쉼표 = 칸 경계 · 줄바꿈 = 행 경계', '엑셀: 같은 규칙으로 잘라 칸에 넣어 표로 보여 줌', '첫 줄 = 열 이름 · A열 과목 = read_csv의 index_col=0']

function CsvViews() {
  const [beat, ref] = useBeat(4, 2000)
  const split = beat >= 1, filled = beat >= 2, named = beat === 3
  return <div className="flow-stack" ref={ref}>
    <Flow label="같은 score.csv를 메모장과 엑셀로 열기">
      <div className="csv-win" data-app="text">
        <div className="csv-bar"><b>score.csv</b> — 메모장</div>
        <pre className="csv-text">{csvRows.map((cells, r) => <span key={r} className="csv-line" data-send={filled} style={{ animationDelay: filled ? `${r * 160}ms` : undefined }}>
          {cells.map((cell, c) => <Fragment key={c}>{c > 0 && <span className="csv-comma" data-on={split}>,</span>}<span>{cell}</span></Fragment>)}
          <span className="csv-break" data-on={split}>↵</span>{'\n'}
        </span>)}</pre>
      </div>
      <Arrow on={filled} label="같은 파일" />
      <div className="csv-win" data-app="sheet">
        <div className="csv-bar"><b>score.csv</b> — 엑셀</div>
        <div className="csv-grid">
          <span className="csv-corner" />
          {sheetCols.map(col => <span key={col} className="csv-colhead">{col}</span>)}
          {csvRows.map((cells, r) => <Fragment key={r}>
            <span className="csv-rowhead">{r + 1}</span>
            {cells.map((cell, c) => <span key={c} className="csv-cell" data-on={filled} data-num={r > 0 && c > 0} data-head={named && r === 0} data-index={named && r > 0 && c === 0}
              ><i style={{ transitionDelay: filled && !named ? `${r * 160 + c * 50}ms` : undefined }}>{cell}</i></span>)}
          </Fragment>)}
        </div>
      </div>
    </Flow>
    <Note tone={named ? 'good' : 'info'}>{csvNotes[beat]}</Note>
  </div>
}

function ReadCsv() {
  return <BlockFlow spec={readFlow} label="score.csv 텍스트가 read_csv를 지나 과목이 행 이름표인 표가 되는 그림" />
}

const classSums = [271, 388, 295, 243]
const sumOrder = [2, 0, 1, 3]   // display slot of 1반~4반 after sort_values(ascending=False): 388, 295, 271, 243
const byColumnNotes = ['score.sum() 결과는 몇 개일까요? 먼저 예상해 보세요', '위 → 아래로 접어 열마다 하나', '반 수만큼 4개 — 표의 계산은 기본이 열마다']

function ByColumn() {
  const [sorted, setSorted] = useState(0)
  const [beat, ref] = useBeat(3, 2400)
  return <>
    <Choice label="열마다 합계" value={sorted} onChange={setSorted} options={[{ value: 0, label: <code>score.sum()</code> }, { value: 1, label: <code>sort_values(ascending=False)</code> }]} />
    <div className="flow-stack" ref={ref}>
      {sorted === 0
        ? <Flow label="열마다 접어서 합계">
          <MovingTable key="sum" index={subjects} columns={classes} values={marks} indexName="과목" fold={beat === 1 ? 'rows' : null}
            extraRow={{ label: 'sum()', values: classSums, on: beat === 2 }} caption={beat === 0 ? 'score' : '위 → 아래로 접기'} />
          <div className="flow-col wide">
            <Cell n={2} lines={['class_sum = score.sum()', 'print(class_sum)']} out={beat === 2 ? classes.map((name, c) => `${name}    ${classSums[c]}`).concat('dtype: int64') : blank(5)} on />
            <Note tone={beat === 2 ? 'good' : 'info'}>{byColumnNotes[beat]}</Note>
          </div>
        </Flow>
        : <Flow label="합계를 큰 순서로 정렬">
          <MovingTable key="sort" index={classes} columns={['합계']} values={classSums.map(value => [value])} indexName="반" series order={beat >= 1 ? sumOrder : null} hitRows={beat === 2 ? [1] : []}
            caption={beat === 0 ? 'class_sum' : '큰 값이 위로'} />
          <div className="flow-col wide">
            <Cell n={3} lines={['print(class_sum.sort_values(ascending=False))']} out={beat === 2 ? [1, 2, 0, 3].map(c => `${classes[c]}    ${classSums[c]}`).concat('dtype: int64') : blank(5)} on />
            <Note tone={beat === 2 ? 'good' : 'info'}>{beat === 0 ? 'ascending=False — 오름차순이 아니라 내림차순' : beat === 1 ? '값을 따라 이름표(반)도 함께 움직임' : '2반이 388점으로 가장 높음'}</Note>
          </div>
        </Flow>}
    </div>
  </>
}

function ByRow() {
  const [axis, setAxis] = useState(1)
  const [beat, ref] = useBeat(3, 2000)
  return <>
    <Choice label="접는 방향" value={axis} onChange={setAxis} options={[{ value: 0, label: 'score.sum() — axis=0' }, { value: 1, label: 'score.sum(axis=1)' }]} />
    <div className="flow-stack" ref={ref}>
      <Flow label="접는 방향에 따라 남는 결과">
        <MovingTable key={axis} index={subjects} columns={classes} values={marks} indexName="과목" fold={beat === 1 ? (axis === 0 ? 'rows' : 'cols') : null}
          extraRow={axis === 0 ? { label: 'sum()', values: [271, 388, 295, 243], on: beat === 2 } : null}
          extraCol={axis === 1 ? { label: '과목별 합계', values: rowSum, on: beat === 2 } : null}
          caption={beat === 0 ? 'score' : axis === 0 ? '위 → 아래로 접기 → 반별 4개' : '왼 → 오른쪽으로 접기 → 과목별 5개'} />
      </Flow>
      <Flow label="axis와 결과 개수">
        <div className="flow-col wide">
          <table className="symbol-table" aria-label="axis와 결과 개수">
            <thead><tr><th>코드</th><th>접는 방향</th><th>남는 결과</th></tr></thead>
            <tbody>
              <tr data-on={axis === 0}><td><code>score.sum()</code></td><td>위 → 아래</td><td>반별 4개</td></tr>
              <tr data-on={axis === 1}><td><code>score.sum(axis=1)</code></td><td>왼 → 오른쪽</td><td>과목별 5개 → 새 열</td></tr>
            </tbody>
          </table>
          <Cell key={axis} n={3} lines={axis === 1 ? ['score["과목별 합계"] = score.sum(axis=1)'] : ['print(score.sum(axis=0))']} on />
          <Note tone="info">방향은 결과 개수로 고릅니다 — 접히는 쪽이 사라집니다.</Note>
        </div>
      </Flow>
    </div>
  </>
}

function SomeColumns() {
  const [fixed, setFixed] = useState(false)
  const [beat, ref] = useBeat(3, 2000)
  const wrong = rowSum.map(total => (total * 2 / 5).toFixed(1))
  return <>
    <Choice label="평균 범위" value={fixed ? 1 : 0} onChange={value => setFixed(value === 1)} options={[{ value: 0, label: 'mean(axis=1) 그대로' }, { value: 1, label: 'loc[:, "1반":"4반"]로 범위 정하기' }]} />
    <div className="flow-stack" ref={ref}>
      <Flow label="일부 열만 평균">
        <MovingTable key={String(fixed) + Math.min(beat, 1)} index={subjects} columns={[...classes, '과목별 합계']} values={marks.map((row, index) => [...row, rowSum[index]])} indexName="과목"
          colBand={beat >= 1 ? { from: 0, to: fixed ? 4 : 5, end: fixed ? 'in' : 'out', note: fixed ? '"4반"까지 · 합계 열은 빠짐' : '합계 열까지 덮음' } : null}
          extraCol={{ label: '과목별 평균', values: fixed ? rowAvg : wrong, on: beat === 2 }} tone={!fixed && beat === 2 ? 'warn' : undefined} caption="score" />
      </Flow>
      <Flow label="평균 셀">
        <div className="flow-col wide">
          <Cell key={String(fixed)} n={4} lines={fixed ? ['class_avg = score.loc[:, "1반":"4반"].mean(axis=1)', 'score["과목별 평균"] = class_avg'] : ['score["과목별 평균"] = score.mean(axis=1)']} on />
          <Note tone={fixed ? 'good' : 'warn'}>{fixed ? '파이썬 50.25 — loc 이름 범위는 끝(4반) 포함' : '에러 없음 — (45+44+73+39+201) ÷ 5 = 80.4. 새로 붙인 합계 열이 평균에 들어감'}</Note>
        </div>
      </Flow>
    </div>
  </>
}

function NewRow() {
  const [beat, ref] = useBeat(2, 2600)
  const base: TableValue[][] = marks.map((row, index) => [...row.map(value => beat === 1 ? value.toFixed(1) : value), beat === 1 ? rowSum[index].toFixed(1) : rowSum[index], rowAvg[index]])
  return <div className="flow-stack" ref={ref}>
    <Flow label="새 행을 붙이고 NaN 만나기">
      <MovingTable index={subjects} columns={[...classes, '과목별 합계', '과목별 평균']} values={base} indexName="과목"
        extraRow={{ label: '반별 평균', values: [...classMean, null, null], on: beat === 1, tone: 'new' }}
        markCols={beat === 1 ? [0, 1, 2, 3, 4] : []} caption={beat === 1 ? '정수 45 → 45.0 · 값이 없는 칸은 NaN' : 'score'} />
    </Flow>
    <Flow label="새 행 셀">
      <div className="flow-col wide">
        <Cell n={5} lines={['score.loc["반별 평균"] = score.loc[:, "1반":"4반"].mean()']} on />
        <Note tone="warn">NaN = 값이 없음 · 실수 평균(54.2)이 들어온 열은 전체가 실수로 맞춰짐</Note>
      </div>
    </Flow>
  </div>
}

const saveFlow: BlockFlowSpec = {
  metrics: [{ label: '저장', value: 'to_csv', icon: 'download' }, { label: '다시 읽기', value: 'index_col=0', icon: 'file', tone: 'info' }, { label: '모양', value: '(7, 6) ✓', icon: 'check', tone: 'good' }],
  blocks: [{ id: 't', kind: 'tray', x: 0, y: 0, w: 3.4, d: 3, slots: 30, filled: 30, tone: 'slate', label: 'score', sub: '(7, 6)' }, box('w', 5.5, 0, 'to_csv', 'utf-8-sig', 'download'),
    file('f', 11, 0, 'ch12_score_list.csv', '행 이름표 포함', 'slate', 1), box('r', 11, 5, 'read_csv', 'index_col=0', 'file', 'indigo', 2), pad('ok', 16, 5, '(7, 6)', '같음 ✓', 'teal', 2)],
  routes: [['t', 'w'], ['w', 'f'], ['f', 'r', 'data', 'y'], ['r', 'ok', 'result']],
  beats: 3, marks: [[0], [0], [1, 2, 3]], outFrom: 2,
  cell: ['score.to_csv("ch12_score_list.csv", encoding="utf-8-sig")', 'reloaded = pd.read_csv("ch12_score_list.csv",', '                       index_col=0, encoding="utf-8-sig")', 'print(reloaded.shape == score.shape)'], out: ['True'],
  note: '저장한 뒤 다시 읽어 모양 확인 — 읽을 때도 index_col=0',
}

function SaveReload() {
  return <BlockFlow spec={saveFlow} label="score 표를 to_csv로 저장하고 read_csv로 다시 읽어 모양을 확인하는 그림" />
}

export function CsvScene({ step }: { step: number }) {
  if (step === 0) return <CsvViews />
  if (step === 1) return <ReadCsv />
  if (step === 2) return <ByColumn />
  if (step === 3) return <ByRow />
  if (step === 4) return <SomeColumns />
  if (step === 5) return <NewRow />
  return <SaveReload />
}

/* ---------- 12-2-4 pandas 실습 — 결혼 건수 증감률 ---------- */

/* groupby: 행들이 같은 값 상자로 모이고(beat 1), 상자마다 합계(beat 2). 결과는 이름 순서라 위에서부터 중장년 · 청년 · 청소년. */
const groupFlow: BlockFlowSpec = {
  metrics: [{ label: '행', value: '5개', icon: 'table' }, { label: '묶는 열', value: '연령대', icon: 'grid', tone: 'info' }, { label: '상자', value: '3개 → 합계', icon: 'folder', tone: 'good' }],
  blocks: [
    tray('t', 0, 0, 'toy', '연령대 · 건수 5행', 10), box('g', 6, 0, 'groupby', '"연령대"', 'grid', 'indigo'),
    { ...box('m', 11, -3.2, '중장년', '4 + 3', 'folder', 'teal', 1), h: 1 }, { ...box('y', 11, 0, '청년', '10 + 7', 'folder', 'blue', 1), h: 1 }, { ...box('n', 11, 3.2, '청소년', '1', 'folder', 'amber', 1), h: 1 },
    pad('pm', 15.5, -3.2, '7', 'sum()', 'teal', 2), pad('py', 15.5, 0, '17', 'sum()', 'blue', 2), pad('pn', 15.5, 3.2, '1', 'sum()', 'amber', 2),
  ],
  routes: [['t', 'g'], ['g', 'm', 'data', 'x'], ['g', 'y'], ['g', 'n', 'data', 'x'], ['m', 'pm', 'result'], ['y', 'py', 'result'], ['n', 'pn', 'result']],
  beats: 3, marks: [[0], [0], [0]], outFrom: 2,
  cell: ['toy.groupby("연령대")["건수"].sum()'], out: ['연령대', '중장년     7', '청년     17', '청소년     1'],
  note: <>groupby = 같은 값끼리 한 상자에 모아 상자마다 계산 · 결과는 이름 순서</>,
}

function GroupbyToy() {
  return <BlockFlow spec={groupFlow} label="toy 표의 다섯 행이 groupby를 지나 연령대 상자 셋으로 모이고 상자마다 합계가 나오는 그림" />
}

const yearFlow: BlockFlowSpec = {
  metrics: [{ label: '2020 · 2022', value: '(61, 2) · int64', icon: 'grid' }, { label: '2021', value: '(62, 2) · object', icon: 'alert', tone: 'warn' }, { label: '원인', value: '맨 끝 ‘미상’ 행', icon: 'search', tone: 'info' }],
  blocks: [
    file('a', 0, -3.6, '2020.csv', 'euc-kr'), file('b', 0, 0, '2021.csv', 'euc-kr', 'amber'), file('c', 0, 3.6, '2022.csv', 'euc-kr'),
    box('r', 6, 0, 'read_csv', 'index_col="연령별"', 'download', 'indigo'),
    pad('pa', 12, -3.6, '(61, 2)', 'int64', 'teal', 1), pad('pb', 12, 0, '(62, 2)', 'object', 'amber', 1), pad('pc', 12, 3.6, '(61, 2)', 'int64', 'teal', 1),
  ],
  routes: [['a', 'r', 'data', 'x'], ['b', 'r'], ['c', 'r', 'data', 'x'], ['r', 'pa', 'result', 'x'], ['r', 'pb', 'unknown'], ['r', 'pc', 'result', 'x']],
  bubbles: [{ id: 'u', at: 'pb', side: 'right', text: "끝 세 이름표 '74' '75' '미상'", tone: 'warn', width: 150 }],
  beats: 3, marks: [[0], [1, 2], [3]], outFrom: 1,
  cell: ['data2021 = pd.read_csv(data_dir + "2021.csv",', '                       encoding="euc-kr", index_col="연령별")', 'print(data2020.shape, data2021.shape, data2022.shape)', 'print(data2021.index[-3:])'],
  out: ['(61, 2) (62, 2) (61, 2)', "Index(['74', '75', '미상'], dtype='object', …)"],
  tone: 'warn', note: <>계산 전에 모양과 이름표부터 — 2021만 한 행이 더 있고 이름표가 글자(object)</>,
}

function FindProblem() {
  return <BlockFlow spec={yearFlow} label="세 해 CSV 파일이 read_csv를 지나 표가 되고, 2021만 모양과 이름표 자료형이 다른 그림" />
}

const cleanFlow: BlockFlowSpec = {
  metrics: [{ label: '미상', value: '남편 0 · 아내 0', icon: 'search' }, { label: '이름표', value: 'object → int64', icon: 'tag', tone: 'info' }, { label: '세 해 비교', value: '[ True]', icon: 'check', tone: 'good' }],
  blocks: [
    { ...tray('d', 0, 0, 'data2021', '(62, 2)', 6), tone: 'amber' }, box('see', 5, 0, '① 보기', 'loc["미상"]', 'search', 'slate'),
    box('drop', 9.5, 0, '② drop', '(61, 2)', 'alert', 'amber', 1), box('as', 14, 0, '③ astype', '"int64"', 'tag', 'indigo', 2), pad('ok', 18.5, 0, '④ [ True]', '세 해 같음', 'teal', 3),
  ],
  routes: [['d', 'see'], ['see', 'drop'], ['drop', 'as'], ['as', 'ok', 'result']],
  beats: 4, marks: [[0], [1], [2], [3]], outFrom: 3,
  cell: ['print(data2021.loc["미상"])        # 남편 0 · 아내 0', 'data2021 = data2021.drop("미상", axis=0)', 'data2021.index = data2021.index.astype("int64")', 'print(np.unique(data2020.index == data2021.index))'], out: ['[ True]'],
  note: <>지우기 전에 무엇을 지우는지 봅니다 · <code>drop</code>은 새 결과라 같은 변수에 다시 담습니다</>,
}

function CleanMatch() {
  return <BlockFlow spec={cleanFlow} label="data2021이 미상 행 보기, drop, astype을 차례로 지나 세 해 이름표가 같아지는 그림" />
}

const ageFlow = (wide: boolean, sumWay: number): BlockFlowSpec => ({
  metrics: [{ label: '경계', value: '-1 · 19 · 40 · 100', icon: 'target' }, { label: '상자', value: '앞 초과 ~ 뒤 이하', icon: 'grid', tone: 'info' }, wide ? { label: '101세', value: 'NaN', icon: 'alert', tone: 'warn' } : { label: '15~75세', value: '61개 모두 상자 안', icon: 'check', tone: 'good' }],
  blocks: [
    tray('ages', 0, 0, wide ? '나이 15~75 + 101' : '나이 15~75', wide ? '62개' : '61개', 8), box('cut', 6, 0, 'pd.cut', 'bins · labels', 'grid', 'indigo'),
    { ...box('t', 12, -4, '청소년', '(-1, 19] · 5개', 'folder', 'amber', 1), h: 1 }, { ...box('y', 12, 0, '청년', '(19, 40] · 21개', 'folder', 'blue', 1), h: 1 }, { ...box('m', 12, 4, '중장년', '(40, 100] · 35개', 'folder', 'teal', 1), h: 1 },
    ...(wide ? [pad('nan', 6, 6, 'NaN', '101세 · 상자 밖', 'amber', 1)] : []),
  ],
  routes: [['ages', 'cut'], ['cut', 't', 'result', 'x'], ['cut', 'y', 'result'], ['cut', 'm', 'result', 'x'], ...(wide ? [['cut', 'nan', 'error'] as BlockFlowSpec['routes'][number]] : [])],
  beats: 2, marks: [[0, 1], [2, 3]],
  cell: ['cuts = pd.cut(data2020.index, bins=[-1, 19, 40, 100],', '              labels=["청소년", "청년", "중장년"])', 'data2020["연령대"] = cuts', sumWay === 0 ? 'data2020["합계"] = data2020.sum(axis=1)' : 'data2020["합계"] = data2020["남편"] + data2020["아내"]'],
  tone: wide ? 'warn' : 'info',
  note: wide ? <>경계 밖의 값은 어느 상자에도 들어가지 않아 <code>NaN</code> — 경계가 자료 범위를 덮는지 확인</> : <>19세는 청소년, 20세부터 청년 · 합계 열은 두 방법 모두 15세 17 · 16세 37 · 17세 98</>,
})

function AgeBands() {
  const [wide, setWide] = useState(false)
  const [sumWay, setSumWay] = useState(0)
  return <>
    <div className="choice-pair">
      <Choice label="나이" value={wide ? 1 : 0} onChange={value => setWide(value === 1)} options={[{ value: 0, label: '15~75세' }, { value: 1, label: '+ 101세라면?' }]} />
      <Choice label="합계 열" value={sumWay} onChange={setSumWay} options={[{ value: 0, label: 'sum(axis=1)' }, { value: 1, label: '남편 + 아내' }]} />
    </div>
    <BlockFlow key={String(wide)} spec={ageFlow(wide, sumWay)} label="나이 61개가 pd.cut의 경계를 지나 청소년, 청년, 중장년 상자로 나뉘는 그림" />
  </>
}

const bands = ['청소년', '청년', '중장년'] as const
const sums = { 2020: [1797, 355586, 68635], 2021: [1030, 317026, 65932], 2022: [1252, 312035, 69001] } as const
const rate2021 = ['-42.68', '-10.84', '-3.94']
const rate2022 = ['21.55', '-1.57', '4.65']

function GroupRate() {
  const [beat, ref] = useBeat(3, 2000)
  return <div className="flow-stack" ref={ref}>
    <Flow label="같은 이름표끼리 계산">
      <MovingTable key="rate" index={[...bands]} columns={['s2020', 's2021']} values={bands.map((_, row) => [sums[2020][row], sums[2021][row]])} indexName="연령대" markIndex
        hitCells={beat === 1 ? [[0, 0], [0, 1]] : []} hitCols={beat === 0 ? [0, 1] : []}
        extraCol={{ label: '증감률(%)', values: rate2021.map((value, row) => beat === 2 || row === 0 ? value : ''), on: beat >= 1 }}
        caption={beat === 0 ? '연도별 groupby 합계 두 Series' : beat === 1 ? '청소년: (1030 − 1797) ÷ 1797 × 100' : 'married_2020_2021 · 이름표가 같은 행끼리'} />
    </Flow>
    <Flow label="증감률 셀">
      <div className="flow-col wide">
        <Cell n={10} lines={['s2020 = data2020.groupby("연령대", observed=True).sum()["합계"]', 's2021 = data2021.groupby("연령대", observed=True).sum()["합계"]', 'married_2020_2021 = (s2021 - s2020) / s2020 * 100', 'print(married_2020_2021.round(2))']} mark={[beat === 0 ? 0 : beat === 1 ? 2 : 3]}
          out={beat === 2 ? ['연령대', '청소년   -42.68', '청년    -10.84', '중장년    -3.94', 'Name: 합계, dtype: float64'] : [' ']} on />
        <Note>{beat === 1 ? '(올해 − 작년) ÷ 작년 × 100 — 같은 이름표(청소년)끼리 짝지어 계산' : 'observed=True — 실제로 있는 연령대만 묶음'}</Note>
      </div>
    </Flow>
  </div>
}

const resultColumns = ['2020년도 합계', '2020_2021 결혼 증감률', '2021년도 합계', '2021_2022 결혼 증감률', '2022년도 합계']
const resultRows: TableValue[][] = bands.map((_, row) => [sums[2020][row], rate2021[row], sums[2021][row], rate2022[row], sums[2022][row]])

function ConcatSave() {
  const [view, setView] = useState(0)
  return <>
    <Choice label="결과 읽기" value={view} onChange={setView} options={[{ value: 0, label: 'concat 결과 표' }, { value: 1, label: '비율과 건수' }, { value: 2, label: '증감률을 더하면?' }, { value: 3, label: '저장하고 다시 읽기' }]} />
    <div className="flow-stack">
      <Flow label="다섯 Series를 옆으로 붙인 표">
        <MovingTable index={[...bands]} columns={resultColumns} values={resultRows} indexName="연령대" markIndex
          hitCells={view === 1 ? [[0, 3]] : view === 2 ? [[0, 1], [0, 3]] : []} markCols={view === 0 ? [0, 1, 2, 3, 4] : view === 1 ? [2, 4] : []}
          caption={view === 3 ? 'result · 저장 후 다시 읽어 (3, 5) ✓' : 'result · name이 열 이름'} />
      </Flow>
      <Flow label="결과 셀">
        <div className="flow-col wide">
          {view === 0 && <Cell key="c" n={13} lines={['s2020.name = "2020년도 합계"   # … 다섯 개 모두 name', 'result = pd.concat([s2020, married_2020_2021, s2021,', '                    married_2021_2022, s2022], axis=1)']} on />}
          {view === 1 && <Note tone="warn">청소년 +21.55%는 1030건 → 1252건, 222건 늘어난 것입니다. 청년 −1.57%는 4,991건 줄었습니다. <b>비율과 건수는 따로 봅니다.</b></Note>}
          {view === 2 && <Note tone="warn">−42.68 + 21.55 = −21.13이지만 실제 2020→2022는 (1252 − 1797) ÷ 1797 × 100 = <b>−30.33%</b>. 증감률은 기준(작년)이 달라 더할 수 없습니다.</Note>}
          {view === 3 && <Cell key="s" n={14} lines={['result.to_csv("ch12_marriage_change.csv", encoding="utf-8-sig")', 'check = pd.read_csv("ch12_marriage_change.csv", index_col=0,', '                    encoding="utf-8-sig")', 'print(check.shape)']} out={['(3, 5)']} on />}
        </div>
      </Flow>
    </div>
  </>
}

export function MarriageScene({ step }: { step: number }) {
  if (step === 0) return <GroupbyToy />
  if (step === 1) return <FindProblem />
  if (step === 2) return <CleanMatch />
  if (step === 3) return <AgeBands />
  if (step === 4) return <GroupRate />
  return <ConcatSave />
}
