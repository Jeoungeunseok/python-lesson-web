import { useState, type ReactNode } from 'react'
import { Arrow, Card, Cell, FileDoc, Flow, Note, useBeat } from './flow'
import { Choice, ErrorOut } from './parts'
import { DictBox, DrawerColumn, Frame, type FrameValue } from './frame12'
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

function MakeSeries({ named }: { named: boolean }) {
  return <>
    <Flow label="값 리스트와 이름표로 Series 만들기">
      <div className="flow-col wide">
        {named
          ? <Cell key="named" n={1} lines={['population = pd.Series([9668465, 3391946, 2942828, 1450062],', '                       index=["서울", "부산", "인천", "광주"])', 'print(population)']} out={populationOut} on />
          : <Cell key="auto" n={2} lines={['print(pd.Series([100, 200, 300, 400]))']} out={['0    100', '1    200', '2    300', '3    400', 'dtype: int64']} on />}
      </div>
      <Arrow on tone="result" label="출력의 두 열" />
      {named
        ? <Frame index={cities} rows={peopleRows} positions markIndex caption="왼쪽 = index · 오른쪽 = value" />
        : <Frame index={[0, 1, 2, 3]} rows={[[100], [200], [300], [400]]} markIndex caption="이름표가 없으면 0부터 번호" />}
    </Flow>
    <Note tone="info">{named ? <>값 4개와 이름표 4개가 순서대로 짝을 이룹니다. 개수가 다르면 <code>ValueError: Length of values (3) does not match length of index (2)</code></> : '출력의 왼쪽 열이 index, 오른쪽 열이 value, 마지막 줄 dtype이 값의 자료형입니다.'}</Note>
  </>
}

const lookCases = ['리스트 + index', 'index 없이', '딕셔너리로', '값 · 이름표 · 자료형', 'name 붙이기'] as const

function LookInside() {
  const [pick, setPick] = useState(0)
  const [beat, ref] = useBeat(3, 1700)
  return <>
    <Choice label="만들고 살펴보기" value={pick} onChange={setPick} options={lookCases.map((label, index) => ({ value: index, label }))} />
    {pick <= 1 && <MakeSeries named={pick === 0} />}
    {pick === 2 && <Flow label="딕셔너리를 Series로">
      <DictBox pairs={cities.map((city, index) => [city, people[index]] as const)} label={<>dict1 · 딕셔너리 (Chapter 7)</>} />
      <Arrow on tone="result" label="pd.Series(dict1)" />
      <Frame index={cities} rows={peopleRows} markIndex caption="키 → index · 값 → value" />
      <div className="flow-col wide">
        <Cell n={3} lines={['dict1 = {"서울": 9668465, "부산": 3391946, "인천": 2942828, "광주": 1450062}', 'print(pd.Series(dict1))']} out={populationOut} on />
      </div>
    </Flow>}
    {pick === 3 && <div className="flow-stack" ref={ref}>
      <Flow label="values, index, dtype">
        <Frame index={cities} rows={peopleRows} markCols={beat === 0 ? ['value'] : []} markIndex={beat === 1} caption="population" />
        <div className="flow-col wide">
          <Cell n={4} lines={['print(population.values)', 'print(population.index)', 'print(population.dtype)']} mark={[beat]}
            out={['[9668465 3391946 2942828 1450062]', "Index(['서울', '부산', '인천', '광주'], dtype='object')", 'int64']} on />
          <Note>{beat === 0 ? 'values — 값만 담은 NumPy 배열' : beat === 1 ? 'index — 이름표 목록(Index)' : 'dtype — 값의 자료형'} · 셋 다 괄호 없이 읽는 속성</Note>
        </div>
      </Flow>
    </div>}
    {pick === 4 && <Flow label="Series와 이름표 목록에 이름 붙이기">
      <div className="flow-col wide">
        <Cell n={5} lines={['population.name = "2020년 도시 인구"', 'population.index.name = "도시"', 'print(population)']}
          out={['도시', ...populationOut.slice(0, 4), 'Name: 2020년 도시 인구, dtype: int64']} on />
      </div>
      <Arrow on tone="result" />
      <Frame index={cities} rows={peopleRows} indexName="도시" name="2020년 도시 인구" markName />
      <Note tone="info">name은 여러 Series를 표로 합칠 때 <b>열 이름</b>이 됩니다(12-2-4).</Note>
    </Flow>}
  </>
}

const summaryCases = [
  { label: '/ 1000000', code: ['print(population / 1000000)'] },
  { label: 'sum', code: ['print("음식 칼로리 총합:", food_data.sum())'], out: ['음식 칼로리 총합: 2960'], result: '2960' },
  { label: 'mean', code: ['print(f"음식 칼로리 평균: {food_data.mean():.2f}")'], out: ['음식 칼로리 평균: 422.86'], result: '422.86' },
  { label: 'max · min', code: ['print("최댓값:", food_data.max())', 'print("최솟값:", food_data.min())'], out: ['최댓값: 840', '최솟값: 120'], result: '840 · 120', rows: ['치킨', '닭가슴살'] },
  { label: 'count', code: ['print("음식 수:", food_data.count())'], out: ['음식 수: 7'], result: '7' },
  { label: 'describe()', code: ['print(food_data.describe())'], out: ['count      7.000000', 'mean     422.857143', 'std      277.535841', 'min      120.000000', '25%      216.000000', '50%      322.000000', '75%      623.000000', 'max      840.000000', 'Name: 음식 칼로리, dtype: float64'] },
] as const

function Summary() {
  const [pick, setPick] = useState(0)
  const item = summaryCases[pick]
  return <>
    <Choice label="계산" value={pick} onChange={setPick} options={summaryCases.map((item, index) => ({ value: index, label: <code>{item.label}</code> }))} />
    {pick === 0
      ? <Flow label="value에만 계산하고 index는 따라오기">
        <Frame index={cities} rows={peopleRows} indexName="도시" caption="population" />
        <Arrow on tone="result" label="/ 1000000" />
        <Frame index={cities} rows={people.map(value => [String(value / 1000000)])} indexName="도시" hitCols={['value']} caption="value만 바뀜 · index는 그대로" />
        <div className="flow-col wide">
          <Cell key="div" n={6} lines={item.code} out={['도시', '서울    9.668465', '부산    3.391946', '인천    2.942828', '광주    1.450062', 'Name: 2020년 도시 인구, dtype: float64']} on />
          <Note>12-1-3 배열 계산처럼 모든 값에 한 번에 · 나누기라서 float64</Note>
        </div>
      </Flow>
      : <Flow label="요약 통계">
        <Frame index={foodNames} rows={foodRows} indexName="음식명" name="음식 칼로리" mark={'rows' in item ? item.rows : []} caption="food_data" small />
        <Arrow on tone="result" label={item.label} />
        {'result' in item && <div className="big-output">{item.result}</div>}
        <div className="flow-col wide">
          <Cell key={pick} n={pick + 6} lines={item.code} out={'out' in item ? item.out : undefined} on />
          {pick === 2 && <Note><code>:.2f</code> — 소수 둘째 자리까지 보여 주는 f-string 서식</Note>}
          {pick === 5 && <Note>처음 받은 숫자 자료를 훑어볼 때 · 25%·50%·75%는 그 지점의 값(사분위수), std는 퍼진 정도</Note>}
        </div>
      </Flow>}
  </>
}

const pickCases = [
  { label: 'food_data["삼겹살"]', rows: ['삼겹살'], out: ['661'], how: '이름표로 하나' },
  { label: 'food_data.iloc[2]', rows: ['삼겹살'], out: ['661'], how: '위치 번호로 하나' },
  { label: 'food_data[1:4]', rows: ['닭갈비', '삼겹살', '공기밥'], out: foodLines(['닭갈비', '삼겹살', '공기밥']), how: '위치 1~3 · 끝(4) 포함하지 않음', end: 'no' },
  { label: 'food_data["닭갈비":"공기밥"]', rows: ['닭갈비', '삼겹살', '공기밥'], out: foodLines(['닭갈비', '삼겹살', '공기밥']), how: '이름 닭갈비~공기밥 · 끝(공기밥) 포함', end: 'yes' },
  { label: 'food_data[["우유", "치킨", "공기밥"]]', rows: ['우유', '치킨', '공기밥'], out: ['음식명', '우유     122', '치킨     840', '공기밥    310', 'Name: 음식 칼로리, dtype: int64'], how: '이름 여러 개 · 적은 순서대로' },
  { label: 'food_data["마라탕"]', rows: [], error: ["KeyError: '마라탕'"], how: '없는 이름표' },
] as const

function NamePosition() {
  const [pick, setPick] = useState(3)
  const item = pickCases[pick]
  return <>
    <Choice label="고르기" value={pick} onChange={setPick} options={pickCases.map((item, index) => ({ value: index, label: <code>{item.label}</code> }))} />
    <Flow label="이름과 위치로 고르기">
      <Frame index={foodNames} rows={foodRows} indexName="음식명" positions hit={item.rows} markIndex={pick === 0 || pick === 3 || pick === 4} caption="food_data" small />
      <Arrow on tone={'error' in item ? 'error' : 'result'} label={item.how} />
      <div className="flow-col wide">
        <Cell key={pick} n={pick + 12} lines={[`print(${item.label})`]} out={'out' in item ? item.out : undefined} error={'error' in item ? item.error : undefined} on />
        {'end' in item && <Note tone={item.end === 'yes' ? 'good' : 'info'}>{item.end === 'yes' ? '이름 슬라이싱은 끝을 포함 — 이름에는 “그다음 번호”가 없음' : '위치 슬라이싱은 리스트처럼 끝을 포함하지 않음'}</Note>}
        {pick === 5 && <Note tone="warn">이름표 목록에 없는 이름은 KeyError — 철자와 띄어쓰기를 확인</Note>}
      </div>
    </Flow>
  </>
}

const kcalMask = foodKcal.map(value => value >= 400)
const passNames = foodNames.filter((_, index) => kcalMask[index])

function SeriesSieve() {
  const [guess, setGuess] = useState(0)
  const [beat, ref] = useBeat(3, 1800)
  const shown = guess > 0
  return <>
    <Choice label="400kcal 이상은 몇 개?" value={guess} onChange={setGuess} options={[{ value: 0, label: '먼저 세어 보기' }, { value: 2, label: '2개' }, { value: 3, label: '3개' }, { value: 4, label: '4개' }]} />
    <div className="flow-stack" ref={ref}>
      <Flow label="비교로 체를 만들고 체로 거르기">
        <Frame index={foodNames} rows={foodRows} indexName="음식명" mark={shown && beat === 0 ? [...foodNames] : []} caption="food_data" small />
        <Arrow on={shown && beat >= 1} tone="data" label="① 비교" />
        <Frame index={foodNames} rows={kcalMask.map(value => [shown && beat >= 1 ? value : ''])} indexName="음식명" valueLabel="bool1" hit={shown && beat >= 1 ? passNames : []} caption={<>체 · <code>food_data &gt;= 400</code></>} small />
        <Arrow on={shown && beat === 2} tone="result" label="② 고르기" />
        <Frame index={shown && beat === 2 ? passNames : ['', '', '']} rows={shown && beat === 2 ? [[840], [585], [661]] : [[''], [''], ['']]} indexName="음식명" hit={shown && beat === 2 ? passNames : []} caption={<>통과 · <code>food_data[bool1]</code></>} small />
      </Flow>
      <Flow label="불리언 색인 셀">
        <div className="flow-col wide">
          <Cell n={18} lines={['bool1 = food_data >= 400    # 1단계: 비교', 'print("통과 개수:", bool1.sum())', 'print(food_data[bool1])     # 2단계: 고르기']} mark={shown ? [beat === 2 ? 2 : beat === 1 ? 1 : 0] : []}
            out={shown && beat >= 1 ? ['통과 개수: 3', ...(beat === 2 ? foodLines(passNames) : [])] : [' ']} on />
        {shown && <Note tone={guess === 3 ? 'good' : 'warn'}>{guess === 3 ? '맞았어요 — 치킨·닭갈비·삼겹살 3개' : '다시 세어 보세요 — 400 이상은 840·585·661, 3개'} </Note>}
        </div>
      </Flow>
    </div>
  </>
}

const condA = foodKcal.map(value => value >= 200)
const condB = foodKcal.map(value => value <= 500)
const condRows: FrameValue[][] = foodKcal.map((_, index) => [condA[index], condB[index], condA[index] && condB[index]])
const ambiguous = 'ValueError: The truth value of a Series is ambiguous. Use a.empty, a.bool(), a.item(), a.any() or a.all().'
const wrongCases = [
  { label: '① and', code: 'food_data[food_data >= 200 and food_data <= 500]', real: '`and`가 왼쪽 Series에게 “True야, False야?”를 하나로 물음 — 값이 7개라 정할 수 없음' },
  { label: '② 이어서 비교', code: 'food_data[200 <= food_data <= 500]', real: '파이썬이 속으로 (200 <= food_data) and (food_data <= 500)으로 바꿈 → ①과 같음' },
  { label: '③ 괄호 없는 &', code: 'food_data[food_data >= 200 & food_data <= 500]', real: '& 가 먼저 계산되어 food_data >= (200 & food_data) <= 500 → 다시 이어진 비교' },
  { label: '④ 괄호 없는 ~', code: 'food_data[~food_data >= 400]', real: '~ 가 먼저 계산되어 (~food_data) >= 400 — 840이 -841처럼 모두 음수 → 전부 False', empty: true },
] as const

function CombineConditions() {
  const [pick, setPick] = useState(0)
  const wrong = pick >= 1 && pick <= 4 ? wrongCases[pick - 1] : undefined
  return <>
    <Choice label="조건 두 개" value={pick} onChange={setPick} options={[{ value: 0, label: '① & ② 표' }, ...wrongCases.map((item, index) => ({ value: index + 1, label: '틀린 예 ' + item.label })), { value: 5, label: '규칙대로 고친 셀' }]} />
    {pick === 0 && <Flow label="조건 두 개를 같은 이름표끼리 묶기">
      <Frame index={foodNames} rows={condRows} columns={['① 200 이상', '② 500 이하', '③ ① & ②']} indexName="음식명" hit={['공기밥', '아보카도']} hitCols={['③ ① & ②']} small />
      <div className="flow-col">
        <table className="symbol-table" aria-label="조건을 묶는 기호">
          <thead><tr><th>기호</th><th>뜻</th><th>True가 되는 경우</th></tr></thead>
          <tbody>
            <tr><td><code>&amp;</code></td><td>그리고</td><td>두 조건이 모두 True</td></tr>
            <tr><td><code>|</code></td><td>또는</td><td>하나라도 True</td></tr>
            <tr><td><code>~</code></td><td>아니다</td><td>True·False를 뒤집음</td></tr>
          </tbody>
        </table>
        <Cell n={19} lines={['both = (food_data >= 200) & (food_data <= 500)', 'print(food_data[both])']} out={foodLines(['공기밥', '아보카도'])} on />
      </div>
    </Flow>}
    {wrong && <Flow label="일부러 틀린 예시">
      <div className="flow-col wide">
        <Cell key={pick} n={19 + pick} lines={[`print(${wrong.code})`]} out={'empty' in wrong ? ['Series([], Name: 음식 칼로리, dtype: int64)'] : undefined} error={'empty' in wrong ? undefined : [ambiguous]} on />
        <Note tone={'empty' in wrong ? 'warn' : 'info'}>{'empty' in wrong ? '에러 없음 — 빈 결과. 확인하지 않으면 틀린 줄 모릅니다. 고른 뒤에는 개수가 예상과 맞는지 봅니다.' : '파이썬은 ~·&·|를 비교(>=, <=)보다 먼저 계산하고, and·or·not은 True·False 하나를 원합니다.'}</Note>
      </div>
      <Card title="파이썬이 실제로 계산하는 모양" icon="search" className="mini-compare"><p className="card-text">{wrong.real}</p></Card>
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
  { label: '추가', line: 1, note: '없는 이름표에 대입 → 추가' },
  { label: '수정', line: 2, note: '있는 이름표에 대입 → 수정' },
  { label: 'del', line: 4, note: 'del은 menu에서 바로 지움' },
  { label: 'drop', line: 5, note: 'drop은 지운 결과를 새로 돌려줌 · menu는 그대로' },
] as const

function EditSeries() {
  const [beat, ref] = useBeat(4, 2000)
  const egg = beat === 0 ? 500 : 450
  const names: string[] = [...foodNames, ...(beat <= 1 ? ['계란말이'] : [])]
  const rows: FrameValue[][] = [...foodRows, ...(beat <= 1 ? [[egg]] : [])]
  return <div className="flow-stack" ref={ref}>
    <Flow label="복사본에 추가, 수정, 삭제">
      <Frame index={names} rows={rows} indexName="음식명" hit={beat <= 1 ? ['계란말이'] : []} dim={beat === 3 ? ['치킨'] : []} caption={<>menu · {beat <= 1 ? 8 : 7}개</>} small />
      {beat === 3 && <>
        <Arrow on tone="result" label='menu.drop("치킨")' />
        <Frame index={foodNames.slice(1)} rows={foodRows.slice(1)} indexName="음식명" caption="no_chicken · 6개 (새 결과)" small />
      </>}
      <div className="flow-col wide">
        <Cell n={25} lines={['menu = food_data.copy()', 'menu["계란말이"] = 500        # 추가', 'menu["계란말이"] = 450        # 수정', 'print(menu.tail(2))', 'del menu["계란말이"]           # 삭제 (원본에서 바로)', 'no_chicken = menu.drop("치킨")   # 지운 결과를 새로 받음', 'print("drop 결과 음식 수:", no_chicken.count())', 'print("menu 음식 수:", menu.count())']}
          mark={[editSteps[beat].line]} out={beat === 3 ? ['음식명', '우유      122', '계란말이    450', 'Name: 음식 칼로리, dtype: int64', 'drop 결과 음식 수: 6', 'menu 음식 수: 7'] : blank(1)} on />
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
  { label: '열 추가', code: ['df["2010"] = [9762546, 3512547, 2517680, 1456016]'] },
  { label: '값 3개로 추가', code: ['temp = df.copy()', 'temp["2005"] = [9820171, 3523582, 2531280]'], error: 'ValueError: Length of values (3) does not match length of index (4)' },
  { label: 'del', code: ['temp = df.copy()', 'del temp["2010"]', 'print("원본 df의 열:", list(df.columns))'], out: ["원본 df의 열: ['2020', '2015', '2010']"] },
  { label: 'drop axis=0', code: ['print(df.drop("인천", axis=0))'] },
  { label: 'drop axis=1', code: ['print(df.drop("2015", axis=1))'] },
  { label: 'axis 없이 열 지우기', code: ['df.drop("2015")'], error: `KeyError: "['2015'] not found in axis"` },
] as const

function AddDrop() {
  const [pick, setPick] = useState(0)
  const item = editCases[pick]
  const columns = pick === 4 ? ['2020', '2010'] : pick === 2 ? ['2020', '2015'] : years3
  const shownRows = pick === 3 ? cities.filter(city => city !== '인천') : cities
  const rows = shownRows.map(city => {
    const row = cities.indexOf(city)
    return columns.map(year => year === '2020' ? y2020[row] : year === '2015' ? y2015[row] : y2010[row])
  })
  return <>
    <Choice label="추가 · 삭제" value={pick} onChange={setPick} options={editCases.map((item, index) => ({ value: index, label: item.label }))} />
    <div className="flow-stack">
    <Flow label="열 추가와 삭제 코드">
      <div className="flow-col wide">
        <Cell key={pick} n={pick + 10} lines={item.code} out={'out' in item ? item.out : undefined} error={'error' in item ? [item.error] : undefined} on />
        {pick >= 3 && <div className="axis-card" aria-label="axis 방향">
          <p data-on={pick === 3}><b>axis=0</b> → 행 이름표(index)에서 찾기</p>
          <p data-on={pick === 4}><b>axis=1</b> → 열 이름표(columns)에서 찾기</p>
          <p data-on={pick === 5}><b>axis 없음</b> → axis=0(행)에서 “2015” 찾기 → 없음</p>
        </div>}
      </div>
    </Flow>
    <Flow label="열 추가와 삭제 결과">
      {'error' in item
        ? <Frame index={cities} rows={three} columns={years3} markIndex={pick === 5} markCols={pick === 5 ? ['2015'] : []} tone="warn" caption={pick === 1 ? '행은 4개인데 값은 3개' : '행 이름표에 “2015”가 없음'} small />
        : <Shown><Frame index={shownRows} rows={rows} columns={columns} hitCols={pick === 0 ? ['2010'] : []} caption={pick === 0 ? 'df · 2010 열 추가 (값 4개 = 행 수)' : pick === 2 ? 'temp · 2010 열을 지움 · df는 그대로' : '새 결과 · 원본 모양 (4, 3) 그대로'} small /></Shown>}
    </Flow>
    </div>
  </>
}

const pickColCases = [
  { label: 'df["2020"]', type: "<class 'pandas.core.series.Series'>", cols: ['2020'], result: 'series', note: '한 겹 → Series(한 줄)' },
  { label: 'df[["2020"]]', type: "<class 'pandas.core.frame.DataFrame'>", cols: ['2020'], result: 'frame', note: '두 겹 → 열 하나짜리 DataFrame' },
  { label: 'df[["2010", "2020"]]', cols: ['2010', '2020'], result: 'frame', note: '적은 순서대로 두 열' },
  { label: 'df["서울":"부산"]', rows: ['서울', '부산'], result: 'rows', note: '대괄호 하나에 범위 → 행이 잘림' },
  { label: 'df["2020":"2015"]', error: "KeyError: '2020'", note: '열 범위를 자르려 함 → 행 이름표에서 찾다가 실패' },
] as const

function OneTwoBrackets() {
  const [pick, setPick] = useState(0)
  const item = pickColCases[pick]
  const cols = 'cols' in item ? item.cols : []
  return <>
    <Choice label="대괄호" value={pick} onChange={setPick} options={pickColCases.map((item, index) => ({ value: index, label: <code>{item.label}</code> }))} />
    <div className="flow-stack">
    <Flow label="한 겹과 두 겹, 대괄호 하나의 범위">
      <Frame index={cities} rows={three} columns={years3} markCols={cols} mark={'rows' in item ? item.rows : []} tone={'error' in item ? 'warn' : undefined} caption="df" small />
      <Arrow on tone={'error' in item ? 'error' : 'result'} label={item.note} />
      {'error' in item
        ? <ErrorOut lines={[item.error]} />
        : item.result === 'series'
          ? <Frame index={cities} rows={y2020.map(value => [value])} name="2020, dtype: int64" caption="Series · 메모장 한 줄" small />
          : item.result === 'rows'
            ? <Frame index={['서울', '부산']} rows={three.slice(0, 2)} columns={years3} hit={['서울', '부산']} caption="행 두 개" small />
            : <Frame index={cities} rows={cities.map((_, row) => cols.map(col => col === '2020' ? y2020[row] : y2010[row]))} columns={[...cols]} hitCols={[...cols]} caption={cols.length === 1 ? 'DataFrame · 1칸짜리 표' : 'DataFrame'} small />}
      </Flow>
    <Flow label="코드 셀">
      <div className="flow-col wide">
        <Cell key={pick} n={pick + 16} lines={'type' in item ? [`print(type(${item.label}))`] : [`print(${item.label})`]} out={'type' in item ? [item.type] : undefined} error={'error' in item ? [item.error] : undefined} on />
        {'type' in item && <Note>출력의 끝 단어 — <b>{item.result === 'series' ? 'Series' : 'DataFrame'}</b></Note>}
      </div>
    </Flow>
    </div>
  </>
}

const locCases = [
  { label: 'df.loc["서울":"부산", "2020":"2015"]', rows: ['서울', '부산'], cols: ['2020', '2015'], note: 'loc · 이름 · 끝(부산, 2015) 포함' },
  { label: 'df.iloc[0:2, 0:2]', rows: ['서울', '부산'], cols: ['2020', '2015'], note: 'iloc · 위치 · 끝(2) 포함하지 않음', pos: true },
  { label: 'df.iloc[2:, 1]', rows: ['인천', '광주'], cols: ['2015'], out: ['인천    2758296', '광주    1454636', 'Name: 2015, dtype: int64'], note: '2번 행부터 끝까지, 1번 열', pos: true },
  { label: 'df.loc["광주"]', rows: ['광주'], cols: years3, out: ['2020    1450062', '2015    1454636', '2010    1456016', 'Name: 광주, dtype: int64'], note: '광주 행 전체 → Series' },
  { label: 'df.loc[:, "2020"]', rows: [...cities], cols: ['2020'], out: ['서울    9668465', '부산    3391946', '인천    2942828', '광주    1450062', 'Name: 2020, dtype: int64'], note: '모든 행의 2020 열' },
  { label: 'df.loc["서울", 0]', error: 'KeyError: 0', note: '틀린 예 ① loc에 열 번호' },
  { label: 'df.iloc["서울", 0]', error: 'ValueError: Location based indexing can only have [integer, integer slice (START point is INCLUDED, END point is EXCLUDED), listlike of integers, boolean array] types', note: '틀린 예 ② iloc에 행 이름' },
] as const

function LocIloc() {
  const [pick, setPick] = useState(0)
  const item = locCases[pick]
  const cells = 'rows' in item ? item.rows.flatMap(row => item.cols.map(col => row + '|' + col)) : []
  return <>
    <Choice label="loc · iloc" value={pick} onChange={setPick} options={locCases.map((item, index) => ({ value: index, label: <code>{item.label.replace('df.', '')}</code> }))} />
    <div className="flow-stack">
    <Flow label="loc은 이름, iloc은 위치">
      <Frame index={cities} rows={three} columns={years3} positions colPositions hitCells={cells} markIndex={'error' in item && pick === 6} tone={'error' in item ? 'warn' : undefined} caption={'pos' in item ? 'df · 회색 숫자가 위치(iloc)' : 'df · 이름표가 기준(loc)'} />
      </Flow>
    <Flow label="코드 셀">
      <div className="flow-col wide">
        <Note tone={'error' in item ? 'warn' : 'info'}>{item.note}</Note>
        <Cell key={pick} n={pick + 21} lines={[`print(${item.label})`]} out={'out' in item ? item.out : undefined} error={'error' in item ? [item.error] : undefined} on />
        {'error' in item
          ? <Note tone="info">고친 코드: <code>{pick === 5 ? 'df.loc["서울", "2020"]' : 'df.iloc[0, 0]'}</code> → 9668465 · loc은 이름끼리, iloc은 번호끼리</Note>
          : !('out' in item) && <Note tone="good">결과는 초록 칸 · 행 [ , ] 열 순서</Note>}
      </div>
    </Flow>
    </div>
  </>
}

const keyCases = [
  { label: '기준 열 2020 ≥ 300만', code: ['bool1 = df["2020"] >= 3000000', 'print(df[bool1])'], mask: [true, true, false, false], col: '2020' },
  { label: '기준 열 2015 ≥ 1000만', code: ['bool2 = df["2015"] >= 10000000', 'print(df[bool2])'], mask: [true, false, false, false], col: '2015' },
  { label: '기준 열 없이', code: ['print(df[df > 3400000])'] },
  { label: '두 열 묶기', code: ['bool3 = (df["2020"] >= 3000000) & (df["2010"] < 5000000)', 'print(df[bool3])'], mask: [false, true, false, false], col: '2020 & 2010' },
] as const

const nanRows: FrameValue[][] = [['9668465.0', '10312545.0', '9762546.0'], [null, '3567910.0', '3512547.0'], [null, null, null], [null, null, null]]

function KeyColumn() {
  const [pick, setPick] = useState(0)
  const item = keyCases[pick]
  const picked = 'mask' in item ? cities.filter((_, row) => item.mask[row]) : []
  return <>
    <Choice label="조건" value={pick} onChange={setPick} options={keyCases.map((item, index) => ({ value: index, label: item.label }))} />
    <div className="flow-stack">
    <Flow label="기준 열로 행 전체 고르기">
      {'mask' in item
        ? <>
          <Frame index={cities} rows={cities.map((_, row) => [...three[row], item.mask[row]])} columns={[...years3, '체']} markCols={item.col.includes('&') ? ['2020', '2010'] : [item.col]} hitCols={['체']} small caption="df · 행마다 칩 하나" />
          <Arrow on tone="result" label="True 행 전체" />
          <Frame index={picked} rows={picked.map(city => three[cities.indexOf(city)])} columns={years3} hit={picked} small caption={`${picked.length}행`} />
        </>
        : <>
          <Frame index={cities} rows={cities.map((_, row) => three[row].map(value => (value as number) > 3400000))} columns={years3} small caption="df > 3400000 · 칸마다 비교" tone="warn" />
          <Arrow on tone="error" label="행이 아니라 칸을 거름" />
          <Frame index={cities} rows={nanRows} columns={years3} small caption="False 칸이 NaN인 표" tone="warn" />
        </>}
      </Flow>
    <Flow label="코드 셀">
      <div className="flow-col wide">
        <Cell key={pick} n={pick + 28} lines={item.code} on />
        <Note tone={'mask' in item ? 'good' : 'warn'}>{'mask' in item ? '기준 열 하나를 비교하면 행마다 True·False 하나 → 행 전체를 고름' : '에러 없음 — 행을 고르지 않고 칸마다 걸러 NaN 표가 됨. 기준 열을 정합니다.'}</Note>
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

function ReadCsv() {
  const [indexed, setIndexed] = useState(true)
  return <>
    <Choice label="index_col" value={indexed ? 1 : 0} onChange={value => setIndexed(value === 1)} options={[{ value: 1, label: 'index_col=0' }, { value: 0, label: 'index_col 없이' }]} />
    <div className="flow-stack">
      <Flow label="CSV 텍스트를 표로 읽기">
        <FileDoc name="score.csv" sub="쉼표로 나눈 텍스트"><pre className="file-text">{csvText.join('\n')}</pre></FileDoc>
        <Arrow on tone="result" label="pd.read_csv" />
        {indexed
          ? <Shown><Frame index={subjects} rows={marks} columns={classes} indexName="과목" markIndex caption="과목이 행 이름표 · (5, 4)" small /></Shown>
          : <Shown><Frame index={[0, 1, 2, 3, 4]} rows={marks.map((row, index) => [subjects[index], ...row])} columns={['과목', ...classes]} markCols={['과목']} caption="과목은 그냥 열 · 이름표는 0~4 · (5, 5)" small /></Shown>}
        <table className="symbol-table" aria-label="read_csv 옵션">
          <thead><tr><th>옵션</th><th>뜻</th></tr></thead>
          <tbody>
            <tr><td><code>index_col=0</code></td><td>0번 열(과목)을 행 이름표로</td></tr>
            <tr><td><code>encoding="utf-8-sig"</code></td><td>이 파일의 한글 저장 방식</td></tr>
            <tr><td><code>encoding="euc-kr"</code></td><td>공공기관 파일에 많음(12-2-4)</td></tr>
          </tbody>
        </table>
      </Flow>
      <Flow label="read_csv 셀">
        <Cell key={String(indexed)} n={1} lines={[indexed ? 'score = pd.read_csv(data_path, index_col=0, encoding="utf-8-sig")' : 'score = pd.read_csv(data_path, encoding="utf-8-sig")', 'print(score.shape)']} out={[indexed ? '(5, 4)' : '(5, 5)']} on />
      </Flow>
    </div>
  </>
}

function ByColumn() {
  const [guess, setGuess] = useState(0)
  const [sorted, setSorted] = useState(false)
  const [beat, ref] = useBeat(2, 1800)
  const shown = guess > 0
  const order = sorted ? [1, 2, 0, 3] : [0, 1, 2, 3]
  const sums = [271, 388, 295, 243]
  return <>
    <Choice label="score.sum() 결과는 몇 개?" value={guess} onChange={value => { setGuess(value); setSorted(false) }} options={[{ value: 0, label: '먼저 예상' }, { value: 4, label: '4개' }, { value: 5, label: '5개' }]} />
    <div className="flow-stack" ref={ref}>
      <Flow label="열마다 접어서 합계">
        <Frame index={subjects} rows={marks} columns={classes} indexName="과목" markCols={shown && beat === 0 ? classes : []} small caption="score" />
        <Arrow on={shown} tone="result" label="위 → 아래로 접기" />
        <Frame index={order.map(i => classes[i])} rows={shown && beat === 1 ? order.map(i => [sums[i]]) : order.map(() => [''])} hit={shown && beat === 1 ? classes : []} small caption={sorted ? '많은 순 정렬' : '반별 합계'} />
      </Flow>
      <Flow label="열마다 합계 셀">
        <div className="flow-col wide">
          <Cell n={2} lines={['class_sum = score.sum()', sorted ? 'print(class_sum.sort_values(ascending=False))' : 'print(class_sum)']}
            out={shown ? order.map(i => `${classes[i]}    ${sums[i]}`).concat('dtype: int64') : [' ']} on />
          {shown && <Note tone={guess === 4 ? 'good' : 'warn'}>{guess === 4 ? '맞았어요 — 표의 계산 함수는 기본이 열마다' : '열마다 계산하므로 반 수만큼 4개'}</Note>}
          {shown && <button type="button" className="quiet small-button" onClick={() => setSorted(!sorted)}>{sorted ? '원래 순서' : 'sort_values(ascending=False)'}</button>}
        </div>
      </Flow>
    </div>
  </>
}

function ByRow() {
  const [axis, setAxis] = useState(1)
  return <>
    <Choice label="접는 방향" value={axis} onChange={setAxis} options={[{ value: 0, label: 'axis=0 (기본)' }, { value: 1, label: 'axis=1' }]} />
    <div className="flow-stack">
      <Flow label="접는 방향에 따라 남는 결과">
        <div className={'fold-pic axis-' + axis} aria-hidden="true"><span>{axis === 0 ? '↓' : '→'}</span></div>
        <Frame index={subjects} rows={axis === 1 ? marks.map((row, index) => [...row, rowSum[index]]) : marks} columns={axis === 1 ? [...classes, '과목별 합계'] : classes} indexName="과목" hitCols={axis === 1 ? ['과목별 합계'] : []} markCols={axis === 0 ? classes : []} small caption={axis === 1 ? '행마다 하나 → 과목별 5개가 새 열로' : '열마다 하나 → 반별 4개'} />
      </Flow>
      <Flow label="방향 표와 셀">
        <table className="symbol-table" aria-label="axis와 결과 개수">
          <thead><tr><th>코드</th><th>접는 방향</th><th>남는 결과</th></tr></thead>
          <tbody>
            <tr data-on={axis === 0}><td><code>score.sum()</code></td><td>위 → 아래</td><td>열마다 → 반별 4개</td></tr>
            <tr data-on={axis === 1}><td><code>score.sum(axis=1)</code></td><td>왼 → 오른쪽</td><td>행마다 → 과목별 5개</td></tr>
          </tbody>
        </table>
        <Cell key={axis} n={3} lines={axis === 1 ? ['score["과목별 합계"] = score.sum(axis=1)'] : ['print(score.sum(axis=0))']} out={axis === 0 ? ['1반    271', '2반    388', '3반    295', '4반    243', 'dtype: int64'] : undefined} on />
      </Flow>
    </div>
    <Note tone="info">방향은 결과 개수로 고릅니다 — 접히는 쪽이 사라집니다.</Note>
  </>
}

function SomeColumns() {
  const [fixed, setFixed] = useState(false)
  const wrong = rowSum.map(total => (total * 2 / 5).toFixed(1))
  return <>
    <Choice label="평균 범위" value={fixed ? 1 : 0} onChange={value => setFixed(value === 1)} options={[{ value: 0, label: 'mean(axis=1) 그대로' }, { value: 1, label: 'loc[:, "1반":"4반"]로 범위 정하기' }]} />
    <div className="flow-stack">
      <Flow label="일부 열만 평균">
        <Frame index={subjects} rows={marks.map((row, index) => [...row, rowSum[index], fixed ? rowAvg[index] : wrong[index]])} columns={[...classes, '과목별 합계', '과목별 평균']} indexName="과목"
          markCols={fixed ? classes : [...classes, '과목별 합계']} hitCols={fixed ? ['과목별 평균'] : []} tone={fixed ? undefined : 'warn'} small caption={fixed ? '네 반만 평균 → 파이썬 50.25' : '합계 열까지 섞여 → 파이썬 80.4'} />
      </Flow>
      <Flow label="평균 셀">
        <div className="flow-col wide">
          <Cell key={String(fixed)} n={4} lines={fixed ? ['class_avg = score.loc[:, "1반":"4반"].mean(axis=1)', 'score["과목별 평균"] = class_avg'] : ['score["과목별 평균"] = score.mean(axis=1)']} on />
        <Note tone={fixed ? 'good' : 'warn'}>{fixed ? 'loc 이름 범위는 끝(4반) 포함 · 합계 열은 빠짐' : '에러 없음 — (45+44+73+39+201) ÷ 5 = 80.4. 새로 붙인 합계 열이 평균에 들어감'}</Note>
        </div>
      </Flow>
    </div>
  </>
}

function NewRow() {
  const [extra, setExtra] = useState(false)
  const base = marks.map((row, index) => [...row.map(value => value.toFixed(1)), rowSum[index].toFixed(1), rowAvg[index]])
  const rows: FrameValue[][] = [...base, [...classMean, null, null], ...(extra ? [['92.0', '92.0', '85.0', '69.0', '298.0', '74.50']] : [])]
  return <>
    <Choice label="새 행" value={extra ? 1 : 0} onChange={value => setExtra(value === 1)} options={[{ value: 0, label: '반별 평균 행' }, { value: 1, label: '+ 최고점 행 (선택)' }]} />
    <div className="flow-stack">
      <Flow label="새 행을 붙이고 NaN 만나기">
        <Frame index={[...subjects, '반별 평균', ...(extra ? ['최고점'] : [])]} rows={rows} columns={[...classes, '과목별 합계', '과목별 평균']} indexName="과목" hit={extra ? ['최고점'] : ['반별 평균']} small caption="정수 열이 실수(45.0)로 바뀜 · 값이 없는 칸은 NaN" />
      </Flow>
      <Flow label="새 행 셀">
        <div className="flow-col wide">
          <Cell key={String(extra)} n={5} lines={extra ? ['score.loc["반별 평균"] = score.loc[:, "1반":"4반"].mean()', 'score.loc["최고점"] = score.max()'] : ['score.loc["반별 평균"] = score.loc[:, "1반":"4반"].mean()']} on />
        <Note tone="warn">NaN = 값이 없음 · 한 열에 실수 평균(54.2)이 들어오면 그 열 전체가 실수로 맞춰짐</Note>
        </div>
      </Flow>
    </div>
  </>
}

function SaveReload() {
  const [beat, ref] = useBeat(3, 1800)
  return <div className="flow-stack" ref={ref}>
    <Flow label="저장하고 다시 읽기">
      <Frame index={[...subjects, '반별 평균', '최고점']} rows={[...marks.map(() => ['…']), ['…'], ['…']]} valueLabel="1반 … 과목별 평균" caption="score · (7, 6)" small on={beat === 0} />
      <Arrow on={beat >= 1} tone="data" label="to_csv" />
      <FileDoc name="ch12_score_list.csv" sub="행 이름표도 함께 저장" on={beat >= 1}><pre className="file-text">{'과목,1반,2반,…\n파이썬,45.0,44.0,…\n…'}</pre></FileDoc>
      <Arrow on={beat === 2} tone="result" label="read_csv" />
      <div className="big-output" data-on={beat === 2}>{beat === 2 ? '(7, 6) ✓' : ''}</div>
    </Flow>
    <Flow label="저장 셀">
      <Cell n={6} lines={['score.to_csv("ch12_score_list.csv", encoding="utf-8-sig")', 'reloaded = pd.read_csv("ch12_score_list.csv", index_col=0, encoding="utf-8-sig")', 'print(reloaded.shape)', 'print("저장 전 모양과 같은가:", reloaded.shape == score.shape)']} mark={[beat === 0 ? 0 : beat === 1 ? 1 : 2]}
        out={beat === 2 ? ['(7, 6)', '저장 전 모양과 같은가: True'] : [' ', ' ']} on />
    </Flow>
  </div>
}

export function CsvScene({ step }: { step: number }) {
  if (step === 0) return <ReadCsv />
  if (step === 1) return <ByColumn />
  if (step === 2) return <ByRow />
  if (step === 3) return <SomeColumns />
  if (step === 4) return <NewRow />
  return <SaveReload />
}

/* ---------- 12-2-4 pandas 실습 — 결혼 건수 증감률 ---------- */

const toyRows: FrameValue[][] = [['청년', 10], ['중장년', 4], ['청년', 7], ['청소년', 1], ['중장년', 3]]
const bands = ['청소년', '청년', '중장년'] as const
const bandTone = { 청소년: 'teen', 청년: 'young', 중장년: 'middle' } as const

function Envelope({ name, items, total, on }: { name: string; items: readonly number[]; total?: number; on: boolean }) {
  return <div className="envelope" data-band={bandTone[name as keyof typeof bandTone]} data-on={on}>
    <b>{name}</b>
    <span className="envelope-items">{items.length ? items.join(' + ') : ' '}</span>
    <span className="envelope-total">{total !== undefined ? '= ' + total : ''}</span>
  </div>
}

function GroupbyToy() {
  const [beat, ref] = useBeat(toyRows.length + 1, 1300)
  const into = (band: string) => toyRows.flatMap((row, index) => index < beat && row[0] === band ? [row[1] as number] : [])
  const done = beat === toyRows.length
  return <div className="flow-stack" ref={ref}>
    <Flow label="같은 값끼리 봉투에 묶기">
      <Frame index={[0, 1, 2, 3, 4]} rows={toyRows} columns={['연령대', '건수']} mark={beat < toyRows.length ? [String(beat)] : []} small caption="toy" />
      <Arrow on tone="data" label='groupby("연령대")' />
      <div className="envelopes">{['중장년', '청년', '청소년'].map(band => <Envelope key={band} name={band} items={into(band)} total={done ? into(band).reduce((a, b) => a + b, 0) : undefined} on={!done && toyRows[beat]?.[0] === band} />)}</div>
    </Flow>
    <Flow label="groupby 셀">
      <Cell n={1} lines={['toy.groupby("연령대")["건수"].sum()']} out={done ? ['연령대', '중장년     7', '청년     17', '청소년     1', 'Name: 건수, dtype: int64'] : [' ']} on />
      <Note tone="info">groupby = 같은 값끼리 봉투에 모아 봉투마다 계산 · 결과는 이름 순서</Note>
    </Flow>
  </div>
}

const yearFiles = [
  { year: '2020', shape: '(61, 2)', dtype: 'int64', tail: '73 74 75' },
  { year: '2021', shape: '(62, 2)', dtype: 'object', tail: "'74' '75' '미상'", odd: true },
  { year: '2022', shape: '(61, 2)', dtype: 'int64', tail: '73 74 75' },
] as const

function FindProblem() {
  const [beat, ref] = useBeat(3, 1800)
  return <div className="flow-stack" ref={ref}>
    <Flow label="세 해 파일 읽기">
      {yearFiles.map(file => <FileDoc key={file.year} name={file.year + '.csv'} sub="euc-kr · 연령별, 남편, 아내" on={beat === 0} />)}
    </Flow>
    <table className="data-table" aria-label="세 표의 모양과 이름표 자료형">
      <caption>계산 전에 모양과 이름표</caption>
      <thead><tr><th scope="col"><b>파일</b></th><th scope="col"><b>shape</b></th><th scope="col"><b>index.dtype</b></th><th scope="col"><b>끝 세 이름표</b></th></tr></thead>
      <tbody>{yearFiles.map(file => <tr key={file.year}>
        <td>{file.year}.csv</td>
        <td data-on={'odd' in file && beat >= 1}>{file.shape}</td>
        <td data-on={'odd' in file && beat >= 1}>{file.dtype}</td>
        <td data-on={'odd' in file && beat === 2}>{file.tail}</td>
      </tr>)}</tbody>
    </table>
    <Flow label="확인 셀">
      <Cell n={3} lines={['data2021 = pd.read_csv(data_dir + "2021.csv", encoding="euc-kr", index_col="연령별")', 'print(data2020.shape, data2021.shape, data2022.shape)', 'print(data2020.index.dtype, data2021.index.dtype, data2022.index.dtype)', 'print(data2021.index[-3:])']} mark={[beat === 0 ? 0 : beat === 1 ? 2 : 3]}
        out={beat >= 1 ? ['(61, 2) (62, 2) (61, 2)', 'int64 object int64', ...(beat === 2 ? ["Index(['74', '75', '미상'], dtype='object', name='연령별')"] : [])] : [' ']} on />
    </Flow>
    <Note tone="warn">2021만 한 행이 더 있고 이름표가 글자(object) — 원인은 맨 끝의 ‘미상’ 행</Note>
  </div>
}

const cleanSteps = [
  { label: '① 무엇을 지우는지 보기', code: ['print(data2021.loc["미상"])'], out: ['남편    0', '아내    0', 'Name: 미상, dtype: int64'], note: '남편·아내 모두 0건 — 지워도 합계가 바뀌지 않음' },
  { label: '② drop', code: ['data2021 = data2021.drop("미상", axis=0)', 'print("정리 후 모양:", data2021.shape)'], out: ['정리 후 모양: (61, 2)'], note: 'drop은 새 결과 → 같은 변수에 다시 담음' },
  { label: '③ astype', code: ['data2021.index = data2021.index.astype("int64")'], note: '글자 이름표 "15" → 숫자 15' },
  { label: '④ 세 해 이름표 비교', code: ['print(np.unique(data2020.index == data2021.index))', 'print(np.unique(data2020.index == data2022.index))'], out: ['[ True]', '[ True]'], note: '칸마다 비교한 True·False를 unique로 → True 하나뿐이면 모두 같음' },
] as const

function CleanMatch() {
  const [beat, ref] = useBeat(4, 2200)
  const step = cleanSteps[beat]
  return <div className="flow-stack" ref={ref}>
    <ol className="step-strip" aria-label="정리 순서">{cleanSteps.map((item, index) => <li key={item.label} data-on={beat === index} data-done={index < beat}>{item.label}</li>)}</ol>
    <Flow label="정리하고 맞추기">
      <Frame index={['…', '73', '74', '75', ...(beat === 0 ? ['미상'] : [])]} rows={[['…', '…'], [184, 95], [152, 97], [114, 59], ...(beat === 0 ? [[0, 0]] : [])]} columns={['남편', '아내']} indexName={beat >= 2 ? '연령별 (int64)' : '연령별 (object)'} mark={beat === 0 ? ['미상'] : []} markIndex={beat >= 2} small caption={`data2021 · ${beat === 0 ? '(62, 2)' : '(61, 2)'}`} />
      <div className="flow-col wide">
        <Cell key={beat} n={beat + 4} lines={step.code} out={'out' in step ? step.out : undefined} on />
        <Note tone={beat === 3 ? 'good' : 'info'}>{step.note}</Note>
      </div>
    </Flow>
  </div>
}

const ages = Array.from({ length: 61 }, (_, index) => index + 15)

function AgeBands() {
  const [wide, setWide] = useState(false)
  const [sumWay, setSumWay] = useState(0)
  const band = (age: number) => age <= 19 ? 'teen' : age <= 40 ? 'young' : age <= 100 ? 'middle' : 'none'
  return <>
    <Choice label="나이" value={wide ? 1 : 0} onChange={value => setWide(value === 1)} options={[{ value: 0, label: '15~75세' }, { value: 1, label: '+ 101세라면?' }]} />
    <div className="flow-stack">
      <div className="age-line" aria-label="나이 줄을 경계 -1, 19, 40, 100으로 나눈 상자">
        {[['teen', '청소년', '(-1, 19]', '15~19세'], ['young', '청년', '(19, 40]', '20~40세'], ['middle', '중장년', '(40, 100]', '41~75세']].map(([tone, name, range, real]) => <div key={tone} className="age-box" data-band={tone}>
          <b>{name}</b><small>{range}</small><span className="age-real">{real} · {ages.filter(age => band(age) === tone).length}개</span>
          <span className="age-dots">{ages.filter(age => band(age) === tone).map(age => <i key={age} title={String(age)} />)}</span>
        </div>)}
        {wide && <div className="age-box" data-band="none"><b>NaN</b><small>상자 밖</small><span className="age-real">101세</span><span className="age-dots"><i title="101" /></span></div>}
      </div>
      <Flow label="pd.cut 셀">
        <div className="flow-col wide">
          <Cell n={8} lines={['cuts = pd.cut(data2020.index, bins=[-1, 19, 40, 100],', '              labels=["청소년", "청년", "중장년"])', 'data2020["연령대"] = cuts']} on />
          <Note tone={wide ? 'warn' : 'info'}>{wide ? '경계 밖의 값은 어느 상자에도 들어가지 않아 NaN — 경계가 자료 범위를 덮는지 확인' : '상자 = 앞 경계 초과 ~ 뒤 경계 이하 · 19세는 청소년, 20세부터 청년'}</Note>
        </div>
      </Flow>
      <Flow label="합계 열 두 방법">
        <Choice label="합계 열" value={sumWay} onChange={setSumWay} options={[{ value: 0, label: 'sum(axis=1)' }, { value: 1, label: '남편 + 아내' }]} />
        <Cell key={sumWay} n={9} lines={[sumWay === 0 ? 'data2020["합계"] = data2020.sum(axis=1)' : 'data2020["합계"] = data2020["남편"] + data2020["아내"]']} out={['15세 17 · 16세 37 · 17세 98 (같은 결과)']} on />
      </Flow>
    </div>
  </>
}

const sums = { 2020: [1797, 355586, 68635], 2021: [1030, 317026, 65932], 2022: [1252, 312035, 69001] } as const
const rate2021 = ['-42.68', '-10.84', '-3.94']
const rate2022 = ['21.55', '-1.57', '4.65']

function GroupRate() {
  const [beat, ref] = useBeat(3, 2000)
  return <div className="flow-stack" ref={ref}>
    <Flow label="연도별 봉투 합계">
      {(['2020', '2021'] as const).map((year, index) => <Frame key={year} index={[...bands]} rows={sums[year].map(value => [value])} valueLabel={year + ' 합계'} indexName="연령대" mark={beat === 1 ? [bands[0]] : []} small caption={`s${year}`} on={beat >= index} />)}
      <Arrow on={beat >= 1} tone="result" label="(올해 − 작년) ÷ 작년 × 100" />
      <Frame index={[...bands]} rows={rate2021.map(value => [beat === 2 || beat === 1 ? value : ''])} valueLabel="증감률(%)" indexName="연령대" hit={beat === 2 ? [...bands] : beat === 1 ? [bands[0]] : []} small caption="같은 이름표끼리 계산" />
    </Flow>
    <Flow label="증감률 셀">
      <div className="flow-col wide">
        <Cell n={10} lines={['s2020 = data2020.groupby("연령대", observed=True).sum()["합계"]', 's2021 = data2021.groupby("연령대", observed=True).sum()["합계"]', 'married_2020_2021 = (s2021 - s2020) / s2020 * 100', 'print(married_2020_2021.round(2))']} mark={[beat === 0 ? 0 : beat === 1 ? 2 : 3]}
          out={beat === 2 ? ['연령대', '청소년   -42.68', '청년    -10.84', '중장년    -3.94', 'Name: 합계, dtype: float64'] : [' ']} on />
        <Note>{beat === 1 ? '청소년: (1030 − 1797) ÷ 1797 × 100 = −42.68' : 'observed=True — 실제로 있는 연령대만 묶음'}</Note>
      </div>
    </Flow>
  </div>
}

const resultColumns = ['2020년도 합계', '2020_2021 결혼 증감률', '2021년도 합계', '2021_2022 결혼 증감률', '2022년도 합계']
const resultRows: FrameValue[][] = bands.map((_, row) => [sums[2020][row], rate2021[row], sums[2021][row], rate2022[row], sums[2022][row]])

function ConcatSave() {
  const [view, setView] = useState(0)
  return <>
    <Choice label="결과 읽기" value={view} onChange={setView} options={[{ value: 0, label: 'concat 결과 표' }, { value: 1, label: '비율과 건수' }, { value: 2, label: '증감률을 더하면?' }, { value: 3, label: '저장하고 다시 읽기' }]} />
    <div className="flow-stack">
      <Flow label="다섯 Series를 옆으로 붙인 표">
        <Frame index={[...bands]} rows={resultRows} columns={resultColumns} indexName="연령대" hitCells={view === 1 ? ['청소년|2021_2022 결혼 증감률'] : view === 2 ? ['청소년|2020_2021 결혼 증감률', '청소년|2021_2022 결혼 증감률'] : []}
          markCols={view === 0 ? resultColumns : view === 1 ? ['2021년도 합계', '2022년도 합계'] : []} small caption={view === 3 ? 'result · 저장 후 다시 읽어 (3, 5) ✓' : 'result · name이 열 이름'} />
      </Flow>
      <Flow label="결과 셀">
        <div className="flow-col wide">
          {view === 0 && <Cell key="c" n={13} lines={['s2020.name = "2020년도 합계"   # … 다섯 개 모두 name', 'result = pd.concat([s2020, married_2020_2021, s2021,', '                    married_2021_2022, s2022], axis=1)']} on />}
          {view === 1 && <Note tone="warn">청소년 +21.55%는 1030건 → 1252건, 222건 늘어난 것입니다. 청년 −1.57%는 4,991건 줄었습니다. <b>비율과 건수는 따로 봅니다.</b></Note>}
          {view === 2 && <Note tone="warn">−42.68 + 21.55 = −21.13이지만 실제 2020→2022는 (1252 − 1797) ÷ 1797 × 100 = <b>−30.33%</b>. 증감률은 기준(작년)이 달라 더할 수 없습니다.</Note>}
          {view === 3 && <Cell key="s" n={14} lines={['result.to_csv("ch12_marriage_change.csv", encoding="utf-8-sig")', 'check = pd.read_csv("ch12_marriage_change.csv", index_col=0, encoding="utf-8-sig")', 'print(check.shape)']} out={['(3, 5)']} on />}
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
