import { Fragment, useState } from 'react'
import { Arrow, Card, Cell, FileDoc, Flow, Note, useBeat } from './flow'
import { Choice, ErrorOut } from './parts'
import { DrawerColumn, type FrameValue } from './frame12'
import { MovingTable, type Band, type TableValue } from './table12'
import { BlockFlow, box, file, pad, tray, type BlockFlowSpec } from './blocks12'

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
const years2 = years3.slice(0, 2)

const frameParts = [
  { label: '표로 모으기', caption: '2020년과 2015년 Series를 같은 행 이름표에 맞춰 하나의 표로 만듭니다.' },
  { label: 'df.index', caption: '왼쪽의 네 도시가 각 행의 이름표입니다.' },
  { label: 'df.columns', caption: '딕셔너리의 키인 "2020"과 "2015"가 열 이름표가 됩니다.' },
  { label: 'df.values', caption: '이름표 안쪽의 인구 숫자들이 표의 값입니다.' },
] as const

function FrameMeaning() {
  const [pick, setPick] = useState(-1)
  return <div className="df-pilot df-preview df-meaning" data-joined={pick >= 0}>
    <Choice label="DataFrame 구성 살펴보기" value={pick} onChange={setPick} options={frameParts.map(({ label }, value) => ({
      value, label: value === 0 ? label : <code>{label}</code>,
    }))} center />
    <div className="df-pilot-table">
      <MovingTable index={cities} columns={years2} values={two}
        caption={pick < 0 ? 'Series 두 개' : 'DataFrame'} markIndex={pick === 1}
        markCols={pick === 2 ? [0, 1] : []} hitCols={pick === 3 ? [0, 1] : []} />
    </div>
    <PilotResult code={pick === 0 ? 'pd.DataFrame(dict1, index=["서울", "부산", "인천", "광주"])' : undefined}
      caption={frameParts[pick]?.caption ?? 'Series 두 개의 도시 이름표를 맞춰 표로 모아 보세요.'} />
  </div>
}

const listRows = [[10, 20, 30], [40, 50, 60]]
const listIndex = ['1번째 행', '2번째 행']
const listColumns = ['1번째 열', '2번째 열', '3번째 열']
const listSteps = [
  '첫 행 놓기',
  '둘째 행 놓기',
  '이름표 붙이기',
]

function FromList() {
  const [mode, setMode] = useState('make')
  const [step, setStep] = useState(0)
  const bad = mode === 'error'
  const rowsShown = bad ? 2 : Math.min(step, 2)
  const named = bad || step === 3
  const caption = bad ? '값은 한 행에 3개인데 열 이름은 2개라서 표가 만들어지지 않습니다.'
    : step === 3 ? '행 이름표와 열 이름표를 붙였습니다.'
    : step > 0 ? '안쪽 리스트 하나가 표의 한 행이 됩니다.'
    : '안쪽 리스트 두 개를 표에 차례로 놓아 보세요.'
  return <div className="df-pilot df-preview df-list" data-named={named} data-bad={bad}>
    <Choice label="리스트로 표 만들기 예시" value={mode} onChange={value => { setMode(value); setStep(0) }}
      options={[{ value: 'make', label: '표 만들기' }, { value: 'error', label: '틀린 예' }]} center />
    <div className="df-pilot-actions" role="group" aria-label="표 만들기 단계">
      <button type="button" className="quiet" disabled={bad || step === 0} onClick={() => setStep(step - 1)}>이전 단계</button>
      <button type="button" className="primary df-pilot-next" disabled={bad || step === 3} onClick={() => setStep(step + 1)}>{listSteps[step] ?? '표 완성'}</button>
    </div>
    <div className="df-pilot-table">
      <div className="df-list-source" role="group" aria-label="안쪽 리스트 두 개">
        {listRows.map((row, i) => <code key={i} data-placed={i < rowsShown}>[{row.join(', ')}]</code>)}
      </div>
      <MovingTable index={listIndex} columns={bad ? [...listColumns.slice(0, 2), '?'] : listColumns}
        values={listRows.map((row, i) => i < rowsShown ? row : row.map(() => ''))} measureValues={[...listRows, listColumns]}
        hitRows={!bad && step > 0 && step < 3 ? [step - 1] : []}
        markIndex={!bad && named} markCols={bad ? [2] : named ? [0, 1, 2] : []}
        tone={bad ? 'warn' : undefined} />
    </div>
    <PilotResult code={bad ? 'columns=["1번째 열", "2번째 열"]\nValueError: 2 columns passed, passed data had 3 columns'
      : named ? 'index=["1번째 행", "2번째 행"]\ncolumns=["1번째 열", "2번째 열", "3번째 열"]' : undefined}
      caption={caption} />
  </div>
}

const checkCases = [
  { label: 'df.shape', result: '(4, 2)', caption: '행 4개, 열 2개입니다.' },
  { label: 'df.index', result: "Index(['서울', '부산', '인천', '광주'], dtype='object')", caption: '왼쪽 행 이름표를 읽습니다.' },
  { label: 'df.columns', result: "Index(['2020', '2015'], dtype='object')", caption: '위쪽 열 이름표를 읽습니다.' },
  { label: 'df.values', caption: '이름표를 빼고 값만 담은 4행 2열 NumPy 배열입니다.' },
  { label: 'df.dtypes', result: '2020    int64\n2015    int64', caption: '두 연도의 인구 열은 모두 정수형입니다.' },
  { label: 'mixed.dtypes', result: '도시      object\n인구       int64\n광역시       bool', caption: '한 표에서 글자, 정수, 참·거짓을 열별로 담을 수 있습니다.' },
] as const

const mixedRows = [['서울', 9668465, false], ['부산', 3391946, true], ['광주', 1450062, true]] as const

function CheckFrame() {
  const [pick, setPick] = useState(-1)
  const item = checkCases[pick]
  const mixed = item?.label === 'mixed.dtypes'
  return <div className="df-pilot df-preview df-check">
    <Choice label="확인할 코드" value={pick} onChange={setPick} center
      options={checkCases.map(({ label }, value) => ({ value, label: <code>{label}</code> }))} />
    <div className="df-pilot-table">
      {mixed ? <MovingTable index={[0, 1, 2]} columns={['도시', '인구', '광역시']} values={mixedRows} markCols={[0, 1, 2]} caption="mixed" />
        : <MovingTable index={cities} indexName="도시" columns={years2} values={two} caption="df"
          markIndex={item?.label === 'df.index'} markCols={item?.label === 'df.columns' || item?.label === 'df.dtypes' ? [0, 1] : []}
          hitCols={item?.label === 'df.values' ? [0, 1] : []} />}
    </div>
    <PilotResult code={item && 'result' in item ? item.result : undefined} caption={item?.caption ?? '확인할 코드를 하나 골라 보세요.'} />
  </div>
}

const editModes = [
  { value: 'add', label: '열 추가' },
  { value: 'delete', label: '삭제' },
  { value: 'error', label: '틀린 예' },
] as const

const editActions = [
  { value: 'del', label: <code>del temp["2010"]</code> },
  { value: 'row', label: <code>df.drop("인천", axis=0)</code> },
  { value: 'column', label: <code>df.drop("2015", axis=1)</code> },
] as const

const editErrors = [
  { value: 'short', label: '값 3개로 추가' },
  { value: 'axis', label: <code>df.drop("2015")</code> },
] as const

const editResults = {
  add: { code: 'df["2010"] = [9762546, 3512547, 2517680, 1456016]', caption: '값 네 개가 행 네 개에 하나씩 들어갑니다.' },
  del: { caption: '복사본 temp에서 2010 열을 바로 지웁니다. df에는 2010 열이 남아 있습니다.' },
  row: { caption: 'axis=0은 행 이름표에서 인천을 찾습니다. 원본 df는 4행 3열 그대로입니다.' },
  column: { caption: 'axis=1은 열 이름표에서 2015를 찾습니다. 원본 df는 4행 3열 그대로입니다.' },
  short: { code: 'temp["2005"] = [9820171, 3523582, 2531280]\nValueError: Length of values (3) does not match length of index (4)', caption: '행은 4개인데 넣으려는 값은 3개입니다.' },
  axis: { code: `KeyError: "['2015'] not found in axis"`, caption: 'axis를 빼면 행 이름표에서 2015를 찾습니다.' },
} as const

function AddDrop() {
  const [mode, setMode] = useState<typeof editModes[number]['value']>('add')
  const [pick, setPick] = useState<keyof typeof editResults | ''>('')
  const adding = mode === 'add'
  const deleting = pick === 'del' || pick === 'row' || pick === 'column'
  const result = pick ? editResults[pick] : undefined
  return <div className="df-pilot df-preview df-edit">
    <Choice label="표 바꾸기 예시" value={mode} onChange={value => { setMode(value); setPick('') }} options={editModes} center />
    <div className="df-preview-options">
      {adding ? <div className="df-pilot-actions">
        <button type="button" className="primary df-pilot-next" aria-pressed={pick === 'add'} onClick={() => setPick('add')}>2010 열 추가</button>
      </div> : <Choice label={mode === 'delete' ? '삭제 코드' : '틀린 예 선택'} value={pick}
        onChange={setPick} options={mode === 'delete' ? editActions : editErrors} center />}
    </div>
    <div className="df-pilot-table">
      <MovingTable key={mode} index={cities} indexName="도시" columns={adding ? years2 : years3} values={adding ? two : three}
        caption={pick === 'del' ? '복사본 temp' : deleting ? '새 결과' : 'df'} keepSize
        extraCol={adding ? { label: '2010', values: y2010, on: pick === 'add' } : null}
        removeRow={pick === 'row' ? 2 : null} removeCol={pick === 'column' ? 1 : pick === 'del' ? 2 : null}
        markIndex={pick === 'axis'} dimRows={pick === 'short' ? [3] : []} tone={pick === 'axis' || pick === 'short' ? 'warn' : undefined} />
    </div>
    <PilotResult code={result && 'code' in result ? result.code : undefined} caption={result?.caption ?? (adding
      ? '2010년 인구를 담을 열을 추가해 보세요.' : mode === 'delete' ? '지울 행 또는 열을 고르는 코드를 눌러 보세요.' : '실행하면 어떤 오류가 나올지 예상해 보세요.')} />
  </div>
}

const pickColCases = [
  { label: 'df["2020"]', type: "<class 'pandas.core.series.Series'>", cols: [0], result: 'series', caption: '이름 하나를 넣으면 2020 열이 Series로 나옵니다.' },
  { label: 'df[["2020"]]', type: "<class 'pandas.core.frame.DataFrame'>", cols: [0], result: 'frame', caption: '이름 목록을 넣으면 열 하나도 DataFrame입니다.' },
  { label: 'df[["2010", "2020"]]', cols: [2, 0], result: 'frame', caption: '열이 목록에 적힌 2010년, 2020년 순서로 나옵니다.' },
  { label: 'df["서울":"부산"]', band: { from: 0, to: 2, end: 'in' }, result: 'rows', caption: '범위를 하나 넣으면 서울부터 부산까지 행을 고릅니다.' },
  { label: 'df["2020":"2015"]', error: "KeyError: '2020'", caption: '행 이름표에서 "2020"을 찾을 수 없습니다.' },
] as const

function OneTwoBrackets() {
  const [pick, setPick] = useState(-1)
  const item = pickColCases[pick]
  const cols = item && 'cols' in item ? item.cols : []
  const result = item && 'result' in item ? item.result : undefined
  const error = item && 'error' in item ? item.error : undefined
  return <div className="df-pilot df-preview df-brackets">
    <Choice label="대괄호 예시 코드" value={pick} onChange={setPick} center
      options={pickColCases.map(({ label }, value) => ({ value, label: <code>{label}</code> }))} />
    <div className="df-pilot-table">
      <MovingTable index={cities} columns={years3} values={three} indexName="도시" hitCols={cols}
        rowBand={item && 'band' in item ? item.band : null} markIndex={!!error} tone={error ? 'warn' : undefined} caption="원본 df" />
      <div className="df-bracket-output" data-result={result}>
        {result && <MovingTable key={pick}
          index={result === 'rows' ? cities.slice(0, 2) : cities}
          columns={result === 'rows' ? years3 : cols.map(col => years3[col])}
          values={result === 'rows' ? three.slice(0, 2) : three.map(row => cols.map(col => row[col]))}
          indexName="도시" series={result === 'series'}
          caption={result === 'series' ? '결과 · Series' : '결과 · DataFrame'} />}
      </div>
    </div>
    <PilotResult code={error ?? (item && 'type' in item ? item.type : undefined)}
      caption={item?.caption ?? '대괄호 안에 무엇을 넣는지에 따라 어떤 결과가 나올까요?'} />
  </div>
}

const locCases = [
  { label: 'df.loc["서울":"부산", "2020":"2015"]', caption: '마지막 이름표인 부산·2015까지 포함해 네 칸을 고릅니다.', rows: { from: 0, to: 2, end: 'in' }, cols: { from: 0, to: 2, end: 'in' }, cells: [[0, 0], [0, 1], [1, 0], [1, 1]] },
  { label: 'df.loc["광주"]', caption: '이름표가 광주인 행 전체를 고릅니다.', rows: { from: 3, to: 4 }, cells: [[3, 0], [3, 1], [3, 2]] },
  { label: 'df.loc[:, "2020"]', caption: '콜론은 모든 행이고, "2020"은 열 이름표입니다.', cols: { from: 0, to: 1 }, cells: [[0, 0], [1, 0], [2, 0], [3, 0]] },
  { label: 'df.iloc[0:2, 0:2]', caption: '위치 2인 행·열 앞에서 멈춰 loc 범위와 같은 네 칸을 고릅니다.', rows: { from: 0, to: 2, end: 'out' }, cols: { from: 0, to: 2, end: 'out' }, cells: [[0, 0], [0, 1], [1, 0], [1, 1]] },
  { label: 'df.iloc[3]', caption: '위치 3인 네 번째 행, 광주 행 전체를 고릅니다.', rows: { from: 3, to: 4 }, cells: [[3, 0], [3, 1], [3, 2]] },
  { label: 'df.iloc[:, 0]', caption: '모든 행에서 위치 0인 첫 번째 열을 고릅니다.', cols: { from: 0, to: 1 }, cells: [[0, 0], [1, 0], [2, 0], [3, 0]] },
  { choice: 'loc에 번호', label: 'df.loc["서울", 0]', caption: 'KeyError · 열 이름표 0이 없으므로 "2020"으로 고칩니다.', error: true },
  { choice: 'iloc에 이름', label: 'df.iloc["서울", 0]', caption: 'ValueError · "서울"을 행 위치 0으로 고칩니다.', error: true },
] as const

type PilotMode = 'sorted' | 'ranges' | 'errors'

const pilotModes = [
  { value: 'ranges', label: '범위·행·열' },
  { value: 'errors', label: '틀린 예' },
  { value: 'sorted', label: '왜 둘로 나눌까?' },
] as const

const naturalOrder = [0, 1, 2, 3]
const rankOrder = [3, 2, 1, 0]
const rankedRows = cities.map((city, row) => [city, people[row]])

function PilotResult({ code, caption }: { code?: string; caption: string }) {
  return <p className="df-pilot-result" aria-live="polite" aria-atomic="true">
    <code>{code}</code><span>{caption}</span>
  </p>
}

function SortedLoc() {
  const [sorted, setSorted] = useState(false)
  const [picked, setPicked] = useState<'loc' | 'iloc' | null>(null)
  const hit = picked === 'loc' ? [0] : picked === 'iloc' ? [3] : []
  const code = picked === 'loc' ? 'ranked.loc[0]' : picked === 'iloc' ? 'ranked.iloc[0]' : sorted ? 'ranked = df2.sort_values("2020")' : undefined
  const caption = picked === 'loc' ? 'loc은 이름표 0을 읽어 맨 아래 서울 행을 고릅니다.'
    : picked === 'iloc' ? 'iloc은 정수 위치 0을 세어 맨 위 광주 행을 고릅니다.'
    : sorted ? '같은 0도 이름표라면 서울, 위치라면 맨 위입니다.'
    : '정렬한 뒤에도 이름표 0과 맨 위 0번째는 같은 행일까요?'
  return <>
    <div className="df-pilot-actions" role="group" aria-label="정렬하고 0으로 행 고르기">
      <button type="button" className={(sorted ? 'quiet' : 'primary') + ' df-pilot-sort'} onClick={() => { setSorted(!sorted); setPicked(null) }}>
        {sorted ? '원래 순서' : '정렬하기'}
      </button>
      <button type="button" className="quiet" disabled={!sorted} aria-pressed={picked === 'loc'} onClick={() => setPicked('loc')}><code>loc[0]</code></button>
      <button type="button" className="quiet" disabled={!sorted} aria-pressed={picked === 'iloc'} onClick={() => setPicked('iloc')}><code>iloc[0]</code></button>
    </div>
    <div className="df-pilot-table" role="group" aria-label="도시와 2020년 인구">
      <MovingTable index={naturalOrder} columns={['도시', '2020']} values={rankedRows} indexName="이름표" positions positionLabel="위치"
        order={sorted ? rankOrder : naturalOrder} hitRows={hit} hitPosition={picked === 'iloc' ? 0 : undefined} />
    </div>
    <PilotResult code={code} caption={caption} />
  </>
}

function LocExamples({ errors }: { errors: boolean }) {
  const [pick, setPick] = useState(-1)
  const item = pick < 0 ? undefined : locCases[pick]
  return <>
    <Choice label={errors ? '틀린 예 선택' : '범위·행·열 예시 선택'} value={pick} onChange={setPick}
      options={locCases.flatMap((example, value) => {
        const wrong = 'error' in example
        return wrong === errors ? [{ value, label: wrong ? example.choice : <code>{example.label}</code> }] : []
      })} center />
    <div className="df-pilot-table" role="group" aria-label="도시별 연도 인구 표">
      <MovingTable index={cities} columns={years3} values={three} indexName="도시" positions colPositions
        rowBand={item && 'rows' in item ? item.rows : null}
        colBand={item && 'cols' in item ? item.cols : null}
        hitCells={item && 'cells' in item ? item.cells.map(([r, c]) => [r, c] as const) : []}
        tone={item && 'error' in item ? 'warn' : undefined} />
    </div>
    <PilotResult code={errors ? item?.label : undefined} caption={item?.caption ?? (errors
      ? '예시를 골라 이름표와 위치를 섞으면 어떤 오류가 나는지 보세요.'
      : 'loc부터 범위·행·열을 하나씩 골라 보세요.')} />
  </>
}

function LocIloc() {
  const [mode, setMode] = useState<PilotMode>('ranges')
  return <div className="df-pilot" data-mode={mode}>
    <Choice label="loc과 iloc 예시 종류" value={mode} onChange={setMode} options={pilotModes} center />
    <div className="df-pilot-panel">
      {mode === 'sorted' ? <SortedLoc /> : <LocExamples key={mode} errors={mode === 'errors'} />}
    </div>
  </div>
}

const keyCases = [
  { label: '2020 ≥ 300만', question: '2020년에 인구가 300만 명 이상인 도시는 어디일까요?', code: ['bool1 = df["2020"] >= 3000000', 'df[bool1]'], mask: [true, true, false, false], cols: [0] },
  { label: '2015 ≥ 1000만', question: '2015년에 인구가 1,000만 명 이상인 도시는 어디일까요?', code: ['bool2 = df["2015"] >= 10000000', 'df[bool2]'], mask: [true, false, false, false], cols: [1] },
  { label: '두 열 조건', question: '2020년 300만 명 이상이면서 2010년 500만 명 미만인 도시는 어디일까요?', code: ['bool3 = (df["2020"] >= 3000000) & (df["2010"] < 5000000)', 'df[bool3]'], mask: [false, true, false, false], cols: [0, 2] },
  { label: '기준 열 없이', question: '어느 연도인지 정하지 않고 표 전체를 비교하면 도시를 고를 수 있을까요?', code: ['df > 3400000', 'df[df > 3400000]'] },
] as const

const nanRows: FrameValue[][] = [['9668465.0', '10312545.0', '9762546.0'], [null, '3567910.0', '3512547.0'], [null, null, null], [null, null, null]]
const comparisonRows = three.map(row => row.map(value => Number(value) > 3400000))

function KeyColumn() {
  const [pick, setPick] = useState(0)
  return <div className="df-pilot" data-mode="filter">
    <Choice label="행을 고르는 조건" value={pick} onChange={setPick} options={keyCases.map((item, value) => ({ value, label: item.label }))} center />
    <FilterRun key={pick} item={keyCases[pick]} />
  </div>
}

function FilterRun({ item }: { item: typeof keyCases[number] }) {
  const [step, setStep] = useState(0)
  const mask = 'mask' in item ? item.mask : null
  const picked = mask ? mask.flatMap((value, row) => value ? [row] : []) : []
  const nextLabel = step === 0 ? '조건 확인' : mask ? '행 고르기' : 'NaN 표 보기'
  const caption = step === 0 ? item.question
    : step === 1 ? (mask ? '기준 열을 비교해 도시마다 판정 하나를 붙였습니다.' : '부산은 2020년에는 False, 2015년과 2010년에는 True입니다.')
    : mask ? picked.map(row => cities[row]).join('·') + ' ' + picked.length + '행이 결과 표에 남았습니다.'
      : '오류 없이 NaN이 생기고 네 행이 그대로 남아, 도시를 고른 결과로 쓰면 틀립니다.'
  const values = mask || step === 0 ? three : step === 1 ? comparisonRows : nanRows
  return <div className="df-pilot-panel" data-filter-step={step}>
    <div className="df-pilot-actions" role="group" aria-label="조건 확인 단계">
      <button type="button" className="quiet" disabled={step === 0} onClick={() => setStep(step - 1)}>이전 단계</button>
      <button type="button" className="primary df-pilot-next" disabled={step === 2} onClick={() => setStep(step + 1)}>{nextLabel}</button>
    </div>
    <div className="df-pilot-table" role="group" aria-label={mask && step === 2 ? '조건을 만족하는 행의 결과 표' : '도시별 연도 인구 표'}>
      <MovingTable index={cities} columns={years3} values={values} measureValues={nanRows} indexName="도시"
        reserveChips chips={step === 1 ? mask : null} chipLabel="조건"
        markCols={'cols' in item && step === 1 ? item.cols : []}
        hitRows={step === 2 ? picked : []} selectedRows={mask && step === 2 ? picked : undefined}
        hitCells={!mask && step === 1 ? [[1, 0], [1, 1], [1, 2]] : []}
        tone={!mask && step > 0 ? 'warn' : undefined} />
    </div>
    <PilotResult code={step === 0 ? undefined : item.code[step - 1]} caption={caption} />
  </div>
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
const csvRows = [['과목', ...classes], ...marks.map((row, i) => [subjects[i], ...row.map(String)])]
const rowSum = marks.map(row => row.reduce((total, value) => total + value, 0))
const rowAvg = rowSum.map(total => (total / classes.length).toFixed(2))
const classSums = classes.map((_, col) => marks.reduce((total, row) => total + row[col], 0))
const classMean = classSums.map(total => (total / subjects.length).toFixed(1))
const marksWithTotals = marks.map((row, i) => [...row, rowSum[i]])
const sheetCols = ['A', 'B', 'C', 'D', 'E']
const csvNotes = ['메모장에서 연 score.csv입니다.', '쉼표는 칸의 경계, 줄바꿈은 행의 경계입니다.', '같은 파일을 엑셀에서 열면 값이 칸에 들어갑니다.', '이 파일의 첫 줄은 열 이름입니다. A열에는 과목이 있습니다.']

type CsvCode = string | readonly [string, string]

function CsvResult({ code, caption }: { code?: CsvCode; caption: string }) {
  return <p className="df-pilot-result" aria-live="polite" aria-atomic="true">
    <code>{typeof code === 'string' || !code ? code : <><span>{code[0]}</span>{code[0].endsWith(',') ? ' ' : <wbr />}<span>{code[1]}</span></>}</code>
    <span>{caption}</span>
  </p>
}

function CsvSteps({ actions, step, onChange }: { actions: readonly string[]; step: number; onChange: (step: number) => void }) {
  return <div className="df-pilot-actions csv-steps" role="group" aria-label="시연 단계">
    <button type="button" className="quiet" disabled={step === 0} onClick={() => onChange(step - 1)}>이전 단계</button>
    <button type="button" className="primary" disabled={step === actions.length} onClick={() => onChange(step + 1)}>{actions[step] ?? '확인 완료'}</button>
  </div>
}

function CsvViews() {
  const [step, setStep] = useState(0)
  const split = step >= 1, filled = step >= 2, named = step === 3
  return <div className="df-pilot csv-demo">
    <CsvSteps actions={['경계 표시', '표로 열기', '이름표 보기']} step={step} onChange={setStep} />
    <div className="csv-windows" role="group" aria-label="같은 score.csv를 메모장과 엑셀에서 본 모습">
      <div className="csv-win" data-app="text">
        <div className="csv-bar"><b>score.csv</b> — 메모장</div>
        <pre className="csv-text">{csvRows.map((cells, r) => <span key={r} className="csv-line" data-send={step === 2} style={{ animationDelay: filled ? r * 100 + 'ms' : undefined }}>
          {cells.map((cell, c) => <Fragment key={c}>{c > 0 && <span className="csv-comma" data-on={split}>,</span>}<span>{cell}</span></Fragment>)}
          <span className="csv-break" data-on={split} aria-hidden="true">↵</span>{'\n'}
        </span>)}</pre>
      </div>
      <span className="csv-transfer" data-active={filled} aria-hidden="true">→</span>
      <div className="csv-win" data-app="sheet">
        <div className="csv-bar"><b>score.csv</b> — 엑셀</div>
        <div className="csv-grid" aria-hidden={!filled}>
          <span className="csv-corner" />
          {sheetCols.map(col => <span key={col} className="csv-colhead">{col}</span>)}
          {csvRows.map((cells, r) => <Fragment key={r}>
            <span className="csv-rowhead">{r + 1}</span>
            {cells.map((cell, c) => <span key={c} className="csv-cell" data-on={filled} data-num={r > 0 && c > 0}
              data-head={named && r === 0} data-index={named && r > 0 && c === 0}>
              <i style={{ transitionDelay: step === 2 ? r * 100 + c * 45 + 'ms' : undefined }}>{cell}</i>
            </span>)}
          </Fragment>)}
        </div>
      </div>
    </div>
    <CsvResult caption={csvNotes[step]} />
  </div>
}

function ReadCsv() {
  const [mode, setMode] = useState(-1)
  const named = mode === 1
  const code: CsvCode = ['pd.read_csv("data/score.csv",', named ? 'index_col=0, encoding="utf-8-sig")' : 'encoding="utf-8-sig")']
  return <div className="df-pilot csv-demo">
    <Choice label="CSV를 읽는 방법" value={mode} onChange={setMode} center options={[
      { value: 0, label: '기본으로 읽기' }, { value: 1, label: <code>index_col=0</code> },
    ]} />
    <div className="csv-flow-strip" aria-label="파일에서 pandas 표로">
      <span className="csv-flow-card"><strong>score.csv</strong><code>{csvRows[0].join(',')}</code></span>
      <span className="csv-transfer" data-active={mode >= 0} aria-hidden="true">→</span>
      <span className="csv-flow-card" data-active={mode >= 0}><strong>DataFrame</strong><code>{mode < 0 ? '대기 중' : named ? '(5, 4)' : '(5, 5)'}</code></span>
    </div>
    <div className="csv-table csv-read-table">
      <div key={mode} className="csv-appear" data-visible={mode >= 0}>
        <MovingTable compact index={named ? subjects : subjects.map((_, i) => i)} columns={named ? classes : ['과목', ...classes]}
          indexName={named ? '과목' : 'index'} values={named ? marks : marks.map((row, i) => [subjects[i], ...row])}
          markIndex={named} markCols={named ? [] : [0]} />
      </div>
    </div>
    <CsvResult code={mode < 0 ? undefined : code} caption={mode < 0 ? '과목이 어디에 놓이는지 두 방법을 비교해 보세요.'
      : named ? '과목이 행 이름표가 되어 5행 4열입니다.' : '과목이 값 열에 남아 5행 5열입니다.'} />
  </div>
}

const sumOrder = [2, 0, 1, 3]

function ByColumn() {
  const [step, setStep] = useState(0)
  return <div className="df-pilot csv-demo">
    <CsvSteps actions={['합계 구하기', '큰 값부터 정렬']} step={step} onChange={setStep} />
    <div className="csv-table csv-sums">
      <MovingTable compact index={subjects} columns={classes} values={marks} indexName="과목"
        caption="score" fold={step === 1 ? 'rows' : null} />
      <div className="csv-appear" data-visible={step >= 1}>
        <MovingTable compact index={classes} columns={['합계']} values={classSums.map(value => [value])}
          indexName="반" order={step === 2 ? sumOrder : undefined} hitRows={step === 2 ? [1] : []} caption="반별 합계" />
      </div>
    </div>
    <CsvResult code={step === 1 ? 'class_sum = score.sum()' : step === 2 ? ['class_sum.sort_values(', 'ascending=False)'] : undefined}
      caption={['합계는 과목 수만큼 나올까요, 반 수만큼 나올까요?', '위에서 아래로 더해 반별 합계 4개를 얻습니다.', '합계가 큰 순서로 이동해 2반 388점이 맨 위에 옵니다.'][step]} />
  </div>
}

function ByRow() {
  const [step, setStep] = useState(-1)
  return <div className="df-pilot csv-demo">
    <Choice label="계산 방향" value={step === 2 ? 1 : step} onChange={setStep} center options={[
      { value: 0, label: <code>score.sum(axis=0)</code> }, { value: 1, label: <code>score.sum(axis=1)</code> },
    ]} />
    <div className="df-pilot-actions">
      <button type="button" className="primary" disabled={step !== 1} onClick={() => setStep(2)}>합계 열 붙이기</button>
    </div>
    <div className="csv-table">
      <MovingTable compact index={subjects} columns={classes} values={marks} indexName="과목"
        fold={step === 0 ? 'rows' : step === 1 ? 'cols' : null}
        extraRow={{ label: '반별 합계', values: classSums, on: step === 0 }}
        extraCol={{ label: '합계', values: rowSum, on: step >= 1 }}
        caption={step === 1 ? '행마다 계산한 결과' : 'score'} />
    </div>
    <CsvResult code={step === 2 ? ['score["과목별 합계"] = score.sum(', 'axis=1)'] : undefined}
      caption={step < 0 ? '두 방향으로 더했을 때 합계 개수가 어떻게 달라질까요?'
        : step === 0 ? '위에서 아래로 접으면 반별 합계 4개가 남습니다.'
        : step === 1 ? '왼쪽에서 오른쪽으로 접으면 과목별 합계 5개가 남습니다.'
        : '과목별 합계 5개를 원래 표의 새 열로 붙였습니다.'} />
  </div>
}

const wrongAvg = rowSum.map(total => (total * 2 / 5).toFixed(1))

function SomeColumns() {
  const [mode, setMode] = useState(-1)
  const fixed = mode === 1
  return <div className="df-pilot csv-demo">
    <Choice label="평균을 낼 열" value={mode} onChange={setMode} center options={[
      { value: 0, label: <code>score.mean(axis=1)</code> }, { value: 1, label: '1반~4반만 평균' },
    ]} />
    <div className="csv-table">
      <MovingTable compact index={subjects} columns={[...classes, '합계']} values={marksWithTotals} indexName="과목"
        colBand={mode < 0 ? null : { from: 0, to: fixed ? 4 : 5, end: fixed ? 'in' : undefined }}
        extraCol={{ label: '평균', values: fixed ? rowAvg : wrongAvg, on: mode >= 0 }}
        tone={mode === 0 ? 'warn' : undefined} caption="score" />
    </div>
    <CsvResult code={fixed ? ['score.loc[:, "1반":"4반"].mean(', 'axis=1)'] : undefined}
      caption={mode < 0 ? '합계 열을 붙인 표에서 어떤 열을 평균에 넣어야 할까요?'
        : fixed ? '1반부터 4반까지만 포함하면 파이썬 평균은 50.25점입니다.'
        : '합계 201까지 다시 평균에 들어가 80.4점이 됩니다. 오류 메시지는 뜨지 않습니다.'} />
  </div>
}

const finalMarks = marksWithTotals.map((row, i) => [...row, rowAvg[i]])
const floatMarks = marksWithTotals.map((row, i) => [...row.map(value => value.toFixed(1)), rowAvg[i]])

function NewRow() {
  const [step, setStep] = useState(0)
  return <div className="df-pilot csv-demo">
    <CsvSteps actions={['반별 평균 구하기', '새 행 붙이기']} step={step} onChange={setStep} />
    <div className="csv-table">
      <MovingTable compact index={subjects} columns={[...classes, '합계', '평균']} values={step === 2 ? floatMarks : finalMarks}
        measureValues={floatMarks} indexName="과목" markCols={step === 1 ? [0, 1, 2, 3] : []}
        extraRow={{ label: '반별 평균', values: [...classMean, null, null], on: step === 2, tone: 'new' }} caption="score" />
    </div>
    <CsvResult code={step === 1 ? 'score.loc[:, "1반":"4반"].mean()'
      : step === 2 ? ['score.loc["반별 평균"] = (', 'score.loc[:, "1반":"4반"].mean())'] : undefined}
      caption={['반마다 평균을 낸 뒤 새 행에 붙여 보세요.', '1~4반 평균은 54.2, 77.6, 59.0, 48.6입니다.', '새 행의 합계·평균은 NaN입니다. 정수 열은 실수 열로 바뀝니다.'][step]} />
  </div>
}

function SaveReload() {
  const [optional, setOptional] = useState(0)
  const [step, setStep] = useState(0)
  const shape = optional ? '(7, 6)' : '(6, 6)'
  const code: (CsvCode | undefined)[] = [undefined, ['score.to_csv("ch12_score_list.csv",', 'encoding="utf-8-sig")'],
    ['pd.read_csv("ch12_score_list.csv",', 'index_col=0, encoding="utf-8-sig")'],
    'reloaded.shape == score.shape']
  const captions = ['현재 표를 CSV에 저장해 보세요.', '과목 이름표까지 파일에 저장했습니다.',
    '첫 열을 행 이름표로 읽고 reloaded에 담았습니다.', '저장 전과 다시 읽은 표의 모양이 모두 ' + shape + '입니다. 결과는 True입니다.']
  return <div className="df-pilot csv-demo">
    <Choice label="저장하는 표" value={optional} onChange={value => { setOptional(value); setStep(0) }} center options={[
      { value: 0, label: '반별 평균까지' }, { value: 1, label: '최고점 포함' },
    ]} />
    <CsvSteps actions={['CSV로 저장', '다시 읽기', '모양 비교']} step={step} onChange={setStep} />
    <div className="csv-flow-strip csv-save" aria-label="표를 파일에 저장하고 다시 표로 읽기">
      <span className="csv-flow-card"><strong>score</strong><code>{shape}</code></span>
      <span className="csv-transfer" data-active={step >= 1} aria-hidden="true">→</span>
      <span className="csv-flow-card" data-active={step >= 1}><strong>ch12_score_list.csv</strong><code>{step >= 1 ? '행 이름표 포함' : '저장 대기'}</code></span>
      <span className="csv-transfer" data-active={step >= 2} aria-hidden="true">→</span>
      <span className="csv-flow-card" data-active={step >= 2}><strong>reloaded</strong><code>{step >= 2 ? shape : '읽기 대기'}</code></span>
    </div>
    <CsvResult code={code[step]} caption={captions[step]} />
  </div>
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
