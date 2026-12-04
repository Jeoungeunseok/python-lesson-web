import { Fragment, useEffect, useState, type CSSProperties } from 'react'
import { Choice } from './parts'
import { DrawerColumn, Frame, type FrameValue } from './frame12'
import { useBeat } from './flow'
import { MovingTable } from './table12'
import { BlockFlowDiagram, box, pad, tray, type BlockFlowSpec } from './blocks12'

/* Lecture 12 · part 12-2 pandas scenes (chapters 12-2-1 to 12-2-4). Printed results are the
   notebook outputs from the Notion original, completed with pandas 2.2.3 where Notion cut them
   short ("… 아래 줄 생략"), checked on 2026-12-01. */

type ResultCode = string | readonly [string, string]

function PilotResult({ code, caption }: { code?: ResultCode; caption: string }) {
  return <p className="df-pilot-result" aria-live="polite" aria-atomic="true">
    <code>{typeof code === 'string' || !code ? code : <><span>{code[0]}</span>{/[([]$/.test(code[0]) ? <wbr /> : ' '}<span>{code[1]}</span></>}</code>
    <span>{caption}</span>
  </p>
}

function SceneSteps({ actions, step, onChange }: { actions: readonly string[]; step: number; onChange: (step: number) => void }) {
  return <div className="df-pilot-actions scene-steps" role="group" aria-label="시연 단계">
    <button type="button" className="quiet" disabled={step === 0} onClick={() => onChange(step - 1)}>이전 단계</button>
    <button type="button" className="primary" disabled={step === actions.length} onClick={() => onChange(step + 1)}>{actions[step] ?? '확인 완료'}</button>
  </div>
}

/* ---------- 12-2-1 Series ---------- */

const cities = ['서울', '부산', '인천', '광주'] as const
const people = [9668465, 3391946, 2942828, 1450062] as const
const peopleRows = people.map(value => [value])
const citySlots = [0, 1, 2, 3] as const
const urbanColumns = ['인구']

export const foodNames = ['치킨', '닭갈비', '삼겹살', '공기밥', '닭가슴살', '아보카도', '우유'] as const
export const foodKcal = [840, 585, 661, 310, 120, 322, 122] as const
const foodRows = foodKcal.map(value => [value])
const kcalColumns = ['칼로리']

const drawerParts = [
  { label: '이름표', code: 'population.index', caption: '서랍 앞에 붙은 도시 이름이 index입니다.' },
  { label: '값', code: 'population.values', caption: '서랍 안에 든 도시 인구가 값입니다.' },
  { label: '위치 번호', code: 'population.iloc[2]', caption: '위에서 0부터 세면 위치 2인 서랍은 인천입니다.' },
] as const

function SeriesMeaning() {
  const [pick, setPick] = useState(-1)
  const item = drawerParts[pick]
  return <div className="df-pilot series-demo">
    <Choice label="서랍에서 확인할 부분" value={pick} onChange={setPick} center
      options={drawerParts.map(({ label }, value) => ({ value, label }))} />
    <div className="series-stage series-drawer">
      <DrawerColumn tags={cities} values={['966만', '339만', '294만', '145만']} on={pick} open={pick >= 1 ? 2 : -1} />
    </div>
    <PilotResult code={item?.code} caption={item?.caption ?? '이름표가 달린 서랍에서 이름표, 값, 위치 번호를 각각 살펴보세요.'} />
  </div>
}

const makeSeries = [
  { label: '리스트로 만들기', code: ['pd.Series(people,', 'index=cities)'], caption: '인구와 도시 이름을 같은 순서대로 짝짓습니다.' },
  { label: '딕셔너리로 만들기', code: 'pd.Series(dict1)', caption: 'dict1의 키가 이름표, 값은 도시 인구가 됩니다.' },
  { label: '이름표 생략', code: 'pd.Series([100, 200, 300, 400])', caption: '이름표를 생략하면 0부터 번호를 붙입니다.' },
  { label: '개수가 다른 예', code: ['pd.Series([10, 20, 30],', 'index=["A", "B"])'], caption: 'ValueError · 값은 3개인데 이름표는 2개입니다.' },
  { label: 'values', code: 'population.values', caption: '도시 이름을 제외한 인구 값 네 개를 NumPy 배열로 읽습니다.' },
  { label: 'index', code: 'population.index', caption: '서울·부산·인천·광주가 이름표입니다.' },
  { label: 'dtype', code: 'population.dtype', caption: '인구 값 네 개의 자료형은 int64입니다.' },
  { label: 'name', code: ['population.name =', '"2020년 도시 인구"'], caption: 'Series 전체의 이름은 출력 아래 Name 줄에 표시됩니다.' },
  { label: 'index.name', code: 'population.index.name = "도시"', caption: '이름표 묶음의 제목은 출력 맨 위에 표시됩니다.' },
] as const

function LookInside() {
  const [pick, setPick] = useState(-1)
  const item = makeSeries[pick]
  const unnamed = pick === 2, mismatch = pick === 3
  return <div className="df-pilot series-demo series-create">
    <Choice label="Series 만들기와 속성" value={pick} onChange={setPick} center
      options={makeSeries.map(({ label }, value) => ({ value, label: value >= 4 ? <code>{label}</code> : label }))} />
    <div className="series-stage">
      <MovingTable compact series index={unnamed ? citySlots : mismatch ? ['A', 'B', '?'] : cities} columns={urbanColumns}
        indexName={pick === 8 || pick === 0 || pick === 1 ? '도시' : undefined}
        values={unnamed ? [[100], [200], [300], [400]] : mismatch ? [[10], [20], [30]] : peopleRows}
        markIndex={pick === 0 || pick === 1 || pick === 2 || pick === 5 || pick === 8} hitCols={pick === 4 || pick === 6 ? [0] : []}
        tone={mismatch ? 'warn' : undefined} caption={mismatch ? '짝을 맞추지 못한 값' : 'Series'}
        name={pick === 7 ? '2020년 도시 인구' : undefined} />
    </div>
    <PilotResult code={item?.code} caption={item?.caption ?? 'Series를 만드는 방법과 만들어진 자료의 속성을 하나씩 확인해 보세요.'} />
  </div>
}

const summaryCases = [
  { label: '백만 명 단위', code: 'population / 1000000', caption: '값만 백만 명 단위로 바뀌고 도시 이름표는 그대로입니다.' },
  { label: 'sum()', code: 'food_data.sum()', caption: '음식 7가지의 합계는 2960kcal입니다.' },
  { label: 'mean()', code: 'food_data.mean()', caption: '음식 한 가지당 평균은 약 422.86kcal입니다.' },
  { label: 'max() · min()', code: 'food_data.max(), food_data.min()', caption: '치킨이 840kcal로 가장 높고, 닭가슴살이 120kcal로 가장 낮습니다.' },
  { label: 'count()', code: 'food_data.count()', caption: '비어 있지 않은 음식 칼로리가 7개입니다.' },
  { label: 'describe()', code: 'food_data.describe()', caption: '개수부터 사분위수·최댓값까지 한 번에 봅니다.' },
] as const

const millionRows = people.map(value => [String(value / 1000000)])
const summaryStats = ['count', 'mean', 'std', 'min', '25%', '50%', '75%', 'max']
const statRows = [[7], ['422.86'], ['277.54'], [120], [216], [322], [623], [840]]

function Summary() {
  const [pick, setPick] = useState(-1)
  const item = summaryCases[pick]
  const population = pick === 0, allStats = pick === 5
  return <div className="df-pilot series-demo series-summary">
    <Choice label="계산할 값" value={pick} onChange={setPick} center
      options={summaryCases.map(({ label }, value) => ({ value, label: value === 0 ? label : <code>{label}</code> }))} />
    <div className="series-stage" aria-label="계산 결과">
      <MovingTable compact series rowHeight={26} index={population ? cities : allStats ? summaryStats : foodNames}
        columns={population ? urbanColumns : kcalColumns} indexName={population ? '도시' : allStats ? '통계' : '음식명'}
        values={population ? millionRows : allStats ? statRows : foodRows} markIndex={population}
        hitCols={population || allStats || pick === 1 || pick === 2 || pick === 4 ? [0] : []}
        hitRows={pick === 3 ? [0, 4] : []} caption={population ? 'population · 백만 명' : allStats ? '요약 통계 · 소수 둘째 자리' : 'food_data'} />
    </div>
    <PilotResult code={item?.code} caption={item?.caption ?? '값만 바꾸는 계산과 값들을 하나로 요약하는 계산을 비교해 보세요.'} />
  </div>
}

const pickCases = [
  { label: '["삼겹살"]', code: 'food_data["삼겹살"]', rows: [2], caption: '삼겹살이라는 이름표의 값은 661kcal입니다.' },
  { label: '.iloc[2]', code: 'food_data.iloc[2]', rows: [2], pos: true, caption: '0부터 세면 위치 2는 삼겹살입니다. 값은 661kcal입니다.' },
  { label: '[1:4]', code: 'food_data[1:4]', band: { from: 1, to: 4, end: 'out' }, pos: true, caption: '끝 위치 4 앞에서 멈춥니다. 닭갈비·삼겹살·공기밥이 남습니다.' },
  { label: '["닭갈비":"공기밥"]', code: 'food_data["닭갈비":"공기밥"]', band: { from: 1, to: 4, end: 'in' }, caption: '끝 이름표인 공기밥까지 포함해 같은 세 음식이 남습니다.' },
  { label: '이름 여러 개', code: ['food_data[["우유", "치킨",', '"공기밥"]]'], rows: [6, 0, 3], caption: '이름을 적은 순서대로 우유 → 치킨 → 공기밥을 고릅니다.' },
  { label: '["마라탕"]', code: 'food_data["마라탕"]', error: true, caption: "KeyError · '마라탕'이라는 이름표가 없습니다." },
] as const

function NamePosition() {
  const [pick, setPick] = useState(-1)
  const item = pickCases[pick]
  const rows = item && 'rows' in item ? item.rows : []
  const error = item && 'error' in item
  return <div className="df-pilot series-demo series-select">
    <Choice label="고르는 예시" value={pick} onChange={setPick} center
      options={pickCases.map(({ label }, value) => ({ value, label: <code>{label}</code> }))} />
    <div className="series-stage">
      <MovingTable compact series positions rowHeight={26} index={foodNames} columns={kcalColumns} values={foodRows}
        indexName="음식명" markIndex={!!item && !('pos' in item)} rowBand={item && 'band' in item ? item.band : null}
        hitRows={rows} selectedRows={pick === 4 ? rows : undefined} tone={error ? 'warn' : undefined} />
    </div>
    <PilotResult code={item?.code} caption={item?.caption ?? '이름표와 왼쪽 위치 번호 중 어떤 것으로 고르는지 확인해 보세요.'} />
  </div>
}

const kcalMask = foodKcal.map(value => value >= 400)
const passRows = foodNames.flatMap((_, index) => kcalMask[index] ? [index] : [])

function SeriesSieve() {
  const [step, setStep] = useState(0)
  const caption = ['400kcal 이상은 몇 개일까요? 표를 보고 먼저 세어 보세요.', '비교하면 음식마다 True 또는 False가 붙습니다. True는 3개입니다.',
    'True인 치킨·닭갈비·삼겹살만 남았습니다.'][step]
  return <div className="df-pilot series-demo series-select">
    <SceneSteps actions={['조건 확인', 'True만 고르기']} step={step} onChange={setStep} />
    <div className="series-stage">
      <MovingTable compact series rowHeight={26} index={foodNames} columns={kcalColumns} values={foodRows} indexName="음식명"
        reserveChips chips={step === 1 ? kcalMask : null} chipLabel="bool1" selectedRows={step === 2 ? passRows : undefined}
        hitRows={step === 2 ? passRows : []} caption={step === 2 ? '고른 음식 3개' : 'food_data'} />
    </div>
    <PilotResult code={step === 1 ? 'bool1 = food_data >= 400' : step === 2 ? 'food_data[bool1]' : undefined} caption={caption} />
  </div>
}

const condA = foodKcal.map(value => value >= 200)
const condB = foodKcal.map(value => value <= 500)
const both = condA.map((value, index) => value && condB[index])
const bothRows = foodNames.flatMap((_, index) => both[index] ? [index] : [])
const wrongCases = [
  { label: 'and 사용', code: ['food_data[food_data >= 200', 'and food_data <= 500]'], caption: 'ValueError · and는 Series 전체에 대해 True 또는 False 하나를 요구합니다.' },
  { label: '이어서 비교', code: ['food_data[200 <= food_data', '<= 500]'], caption: 'ValueError · 연속된 비교는 두 결과를 and로 연결합니다.' },
  { label: '괄호 없는 &', code: ['food_data[food_data >= 200', '& food_data <= 500]'], caption: 'ValueError · &가 >=·<=보다 먼저 계산됩니다.' },
  { label: '괄호 없는 ~', code: 'food_data[~food_data >= 400]', caption: '오류 없이 빈 결과입니다. ~가 먼저 적용돼 840이 -841이 됩니다.' },
] as const
const rightCases = [
  { label: '& 그리고', code: ['food_data[(food_data >= 200)', '& (food_data <= 500)]'], rows: bothRows, caption: '두 조건을 모두 만족하는 공기밥과 아보카도를 고릅니다.' },
  { label: '| 또는', code: ['food_data[(food_data < 200)', '| (food_data >= 600)]'], rows: [0, 2, 4, 6], caption: '두 조건 중 하나라도 맞는 치킨·삼겹살·닭가슴살·우유를 고릅니다.' },
  { label: '~ 아니다', code: 'food_data[~(food_data >= 400)]', rows: [3, 4, 5, 6], caption: '400kcal 이상 조건을 뒤집어 400kcal 미만인 네 음식을 고릅니다.' },
] as const
const combineModes = [{ value: 'compare', label: '조건 비교' }, { value: 'wrong', label: '틀린 예' }, { value: 'right', label: '고친 예' }] as const

function CombineConditions() {
  const [mode, setMode] = useState<typeof combineModes[number]['value']>('compare')
  const [step, setStep] = useState(0)
  const [pick, setPick] = useState(-1)
  const cases = mode === 'wrong' ? wrongCases : rightCases
  const item = cases[pick]
  const comparing = mode === 'compare'
  const activeRows = comparing ? step === 3 ? bothRows : [] : item && 'rows' in item ? item.rows : []
  const visible = (from: number, value: boolean) => comparing && step >= from ? value : ''
  const steps = ['200 이상 확인', '500 이하 확인', '&로 묶기']
  const code = [undefined, 'cond_a = food_data >= 200', 'cond_b = food_data <= 500', 'both = cond_a & cond_b'] as const
  const captions = ['두 조건을 따로 비교한 뒤 같은 음식끼리 묶어 보세요.', '왼쪽 조건은 200kcal 이상인지 봅니다.',
    '오른쪽 조건은 500kcal 이하인지 봅니다.', '두 조건이 모두 True인 공기밥과 아보카도가 남습니다.']
  return <div className="df-pilot series-demo series-combine">
    <Choice label="조건 묶기 예시 종류" value={mode} options={combineModes} center
      onChange={value => { setMode(value); setStep(0); setPick(-1) }} />
    <div className="series-options">
      {comparing ? <SceneSteps actions={steps} step={step} onChange={setStep} />
        : <Choice label={mode === 'wrong' ? '틀린 조건 예시' : '고친 조건 예시'} options={cases.map(({ label }, value) => ({ value, label }))}
          value={pick} onChange={setPick} center />}
    </div>
    <div className="series-stage">
      <MovingTable compact rowHeight={26} index={foodNames} columns={comparing ? ['칼로리', '≥ 200', '≤ 500', '&'] : kcalColumns} indexName="음식명"
        values={foodKcal.map((kcal, row) => comparing ? [kcal, visible(1, condA[row]), visible(2, condB[row]), visible(3, both[row])] : [kcal])}
        measureValues={comparing ? [[840, false, false, false]] : []}
        markCols={comparing && step > 0 ? [step] : []} hitRows={activeRows}
        selectedRows={mode === 'right' && item && 'rows' in item ? item.rows : mode === 'wrong' && pick === 3 ? [] : undefined}
        tone={mode === 'wrong' && item ? 'warn' : undefined} />
    </div>
    <PilotResult code={comparing ? code[step] : item?.code} caption={comparing ? captions[step] : item?.caption ?? '예시를 골라 결과를 확인해 보세요.'} />
  </div>
}

const seriesEdits = [
  { label: '복사본 만들기', code: 'menu = food_data.copy()', caption: '원본 음식 7개는 그대로 두고 복사본 menu에서 시작합니다.' },
  { label: '계란말이 추가', code: 'menu["계란말이"] = 500', caption: '없는 이름표에 대입해 계란말이 500을 추가합니다.' },
  { label: '450으로 수정', code: 'menu["계란말이"] = 450', caption: '이미 있는 이름표에 대입해 값만 450으로 바꿉니다.' },
  { label: 'del로 삭제', code: 'del menu["계란말이"]', caption: 'del은 복사본 menu에서 계란말이를 바로 지웁니다.' },
  { label: 'drop 결과 보기', code: 'no_chicken = menu.drop("치킨")', caption: '치킨을 뺀 새 결과는 6개이고, menu에는 음식 7개가 그대로 있습니다.' },
] as const

function EditSeries() {
  const [step, setStep] = useState(0)
  const item = seriesEdits[step - 1]
  return <div className="df-pilot series-demo">
    <SceneSteps actions={seriesEdits.map(({ label }) => label)} step={step} onChange={setStep} />
    <div className="series-stage">
      <MovingTable compact series keepSize rowHeight={26} index={foodNames} columns={kcalColumns} values={foodRows} indexName="음식명"
        extraRow={{ label: '계란말이', values: [step < 3 ? 500 : 450], on: step === 2 || step === 3, tone: step === 3 ? 'result' : 'new' }}
        removeRow={step === 5 ? 0 : null} caption={step === 0 ? 'food_data · 원본 7개' : step === 5 ? 'no_chicken · 새 결과 6개' : 'menu · 복사본'} />
    </div>
    <PilotResult code={item?.code} caption={item?.caption ?? '원본을 복사한 뒤 추가·수정·삭제를 차례대로 확인해 보세요.'} />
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
    <PilotResult code={pick === 0 ? ['pd.DataFrame(dict1, index=[', '"서울", "부산", "인천", "광주"])'] : undefined}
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
  const caption = bad ? 'ValueError · 한 행의 값은 3개인데 열 이름은 2개입니다.'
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
    <PilotResult code={bad ? 'columns=["1번째 열", "2번째 열"]'
      : named ? ['index=["1번째 행", "2번째 행"],', 'columns=["1번째 열", "2번째 열", "3번째 열"]'] : undefined}
      caption={caption} />
  </div>
}

const checkCases = [
  { label: 'df.shape', result: '(4, 2)', caption: '행 4개, 열 2개입니다.' },
  { label: 'df.index', result: ["Index(['서울', '부산',", "'인천', '광주'], dtype='object')"], caption: '왼쪽 행 이름표를 읽습니다.' },
  { label: 'df.columns', result: ["Index(['2020', '2015'],", "dtype='object')"], caption: '위쪽 열 이름표를 읽습니다.' },
  { label: 'df.values', caption: '이름표를 빼고 값만 담은 4행 2열 NumPy 배열입니다.' },
  { label: 'df.dtypes', result: '2020 int64 · 2015 int64', caption: '두 연도의 인구 열은 모두 정수형입니다.' },
  { label: 'mixed.dtypes', result: ['도시 object, 인구 int64,', '광역시 bool'], caption: '한 표에서 글자, 정수, 참·거짓을 열별로 담을 수 있습니다.' },
] as const

const mixedRows = [['서울', 9668465, false], ['부산', 3391946, true], ['광주', 1450062, true]] as const

function CheckFrame() {
  const [pick, setPick] = useState(-1)
  const item = checkCases[pick]
  const mixed = item?.label === 'mixed.dtypes'
  return <div className="df-pilot df-preview">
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
  add: { code: ['df["2010"] = [9762546, 3512547,', '2517680, 1456016]'], caption: '값 네 개가 행 네 개에 하나씩 들어갑니다.' },
  del: { caption: '복사본 temp에서 2010 열을 바로 지웁니다. df에는 2010 열이 남아 있습니다.' },
  row: { caption: 'axis=0은 행 이름표에서 인천을 찾습니다. 원본 df는 4행 3열 그대로입니다.' },
  column: { caption: 'axis=1은 열 이름표에서 2015를 찾습니다. 원본 df는 4행 3열 그대로입니다.' },
  short: { code: ['temp["2005"] = [9820171,', '3523582, 2531280]'], caption: 'ValueError · 행은 4개인데 넣으려는 값은 3개입니다.' },
  axis: { code: ['KeyError:', `"['2015'] not found in axis"`], caption: 'axis를 빼면 행 이름표에서 2015를 찾습니다.' },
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
  { label: 'df["2020"]', type: ['<class', "'pandas.core.series.Series'>"], cols: [0], result: 'series', caption: '2020은 결과 Series의 이름이 되어 아래에 표시됩니다.' },
  { label: 'df[["2020"]]', type: ['<class', "'pandas.core.frame.DataFrame'>"], cols: [0], result: 'frame', caption: '이름 목록을 넣으면 열 하나도 DataFrame입니다.' },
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
      <MovingTable compact index={cities} columns={years3} values={three} indexName="도시" hitCols={cols}
        rowBand={item && 'band' in item ? item.band : null} markIndex={!!error} tone={error ? 'warn' : undefined} caption="원본 df" />
      <div className="df-bracket-output" data-result={result}>
        {result && <MovingTable compact key={pick}
          index={result === 'rows' ? cities.slice(0, 2) : cities}
          columns={result === 'rows' ? years3 : cols.map(col => years3[col])}
          values={result === 'rows' ? three.slice(0, 2) : three.map(row => cols.map(col => row[col]))}
          indexName="도시" series={result === 'series'} showHeader={result !== 'series'} name={result === 'series' ? years2[0] : undefined}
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

const orderedRows = rankOrder.map(row => rankedRows[row])
const indexingConcepts = {
  loc: {
    expansion: 'location',
    definition: 'pandas 표에서 행과 열의 이름표를 기준으로 고릅니다.',
    row: 0,
    captions: ['코드에 이름표 0을 넣습니다.', '표에서 이름표 열을 봅니다.', '이름표 0을 찾습니다.', '이름표 0인 서울 행을 고릅니다.'],
  },
  iloc: {
    expansion: 'integer location',
    definition: 'pandas 표에서 0부터 센 행과 열의 위치를 기준으로 고릅니다.',
    row: rankOrder[0],
    captions: ['코드에 위치 0을 넣습니다.', '표에서 위치 열을 봅니다.', '맨 위에 있는 위치 0을 찾습니다.', '위치 0인 광주 행을 고릅니다.'],
  },
} as const

function IndexingExample({ method }: { method: keyof typeof indexingConcepts }) {
  const concept = indexingConcepts[method]
  const [started, setStarted] = useState(false)
  const [beat, example] = useBeat(started ? concept.captions.length : 1, 1150, 'once')

  useEffect(() => {
    const element = example.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.45) return
      setStarted(true)
      observer.disconnect()
    }, { threshold: 0.45 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [example])

  const finished = beat === concept.captions.length - 1
  return <section className="indexing-concept" aria-labelledby={`indexing-${method}`}>
    <h2 id={`indexing-${method}`}><code>{method}</code> <span>({concept.expansion})</span></h2>
    <p>{concept.definition}</p>
    <div className="indexing-example" ref={example} data-method={method} data-beat={beat}>
      <div className="indexing-expression"><code>ranked.{method}[<b>0</b>]</code></div>
      <Frame index={rankOrder} columns={['도시', '2020년 인구']} rows={orderedRows} indexName="이름표" positions
        mark={beat === 2 ? [String(concept.row)] : []} hit={finished ? [String(concept.row)] : []} />
      <p className="indexing-result" aria-live={finished ? 'polite' : 'off'}>{concept.captions[beat]}</p>
    </div>
  </section>
}

function LocIlocConcept() {
  return <div className="indexing-overview">
    <IndexingExample method="loc" />
    <IndexingExample method="iloc" />
  </div>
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
      <MovingTable compact index={cities} columns={years3} values={three} indexName="도시" positions colPositions
        rowBand={item && 'rows' in item ? item.rows : null}
        colBand={item && 'cols' in item ? item.cols : null}
        hitCells={item && 'cells' in item ? item.cells.map(([r, c]) => [r, c] as const) : []}
        tone={item && 'error' in item ? 'warn' : undefined} />
    </div>
    <PilotResult code={errors ? item?.label : undefined} caption={item?.caption ?? (errors
      ? '예시를 골라 이름표와 위치를 섞으면 어떤 오류가 나는지 보세요.'
      : 'loc으로 이름표를, iloc으로 0부터 센 위치를 골라 보세요.')} />
  </>
}

function LocIloc() {
  const [mode, setMode] = useState<PilotMode>('ranges')
  return <div className="df-pilot df-loc" data-mode={mode}>
    <Choice label="loc과 iloc 예시 종류" value={mode} onChange={setMode} options={pilotModes} center />
    <div className="df-pilot-panel">
      {mode === 'sorted' ? <SortedLoc /> : <LocExamples key={mode} errors={mode === 'errors'} />}
    </div>
  </div>
}

const keyCases = [
  { label: '2020 ≥ 300만', question: '2020년에 인구가 300만 명 이상인 도시는 어디일까요?', code: ['bool1 = df["2020"] >= 3000000', 'df[bool1]'], mask: [true, true, false, false], cols: [0] },
  { label: '2015 ≥ 1000만', question: '2015년에 인구가 1,000만 명 이상인 도시는 어디일까요?', code: ['bool2 = df["2015"] >= 10000000', 'df[bool2]'], mask: [true, false, false, false], cols: [1] },
  { label: '두 열 조건', question: '2020년 300만 명 이상이면서 2010년 500만 명 미만인 도시는 어디일까요?', code: [['bool3 = (df["2020"] >= 3000000)', '& (df["2010"] < 5000000)'], 'df[bool3]'], mask: [false, true, false, false], cols: [0, 2] },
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
      <MovingTable compact index={cities} columns={years3} values={values} measureValues={mask ? undefined : nanRows} indexName="도시"
        reserveChips={Boolean(mask)} chips={step === 1 ? mask : null} chipLabel="조건"
        markCols={'cols' in item && step === 1 ? item.cols : []}
        hitRows={step === 2 ? picked : []} selectedRows={mask && step === 2 ? picked : undefined}
        hitCells={!mask && step === 1 ? [[1, 0], [1, 1], [1, 2]] : []}
        tone={!mask && step > 0 ? 'warn' : undefined} />
    </div>
    <PilotResult code={step === 0 ? undefined : item.code[step - 1]} caption={caption} />
  </div>
}

const populationColumns = two.map(([value]) => [value])

function DataFrameConceptExample({ step, beat }: { step: number; beat: number }) {
  if (step === 0) {
    return <div className="concept-merge df-meaning" data-joined={beat > 0}>
      <MovingTable index={cities} columns={years2} values={two} compact
        caption={beat === 0 ? 'Series 두 개' : 'DataFrame'} markIndex={beat === 1} markCols={beat === 2 ? [0, 1] : []} />
    </div>
  }
  if (step === 1) {
    const named = beat === 3
    return <>
      <div className="df-list-source" role="group" aria-label="안쪽 리스트 두 개">
        {listRows.map((row, index) => <code key={index} data-placed={index < beat}>[{row.join(', ')}]</code>)}
      </div>
      <Frame index={named ? listIndex : [0, 1]} columns={named ? listColumns : ['0', '1', '2']}
        rows={listRows.map((row, index) => index < beat ? row : ['', '', ''])}
        hit={beat === 1 ? ['0'] : beat === 2 ? ['1'] : []} markIndex={named} markCols={named ? listColumns : []} />
    </>
  }
  if (step === 2) {
    return <Frame index={cities} indexName="도시" columns={years2} rows={two}
      markIndex={beat === 1} markCols={beat === 2 || beat === 4 ? years2 : []} hitCols={beat === 3 ? years2 : []} />
  }
  if (step === 3) {
    return <MovingTable index={cities} indexName="도시" columns={years2} values={two} compact keepSize
      removeRow={beat === 1 ? 2 : null} removeCol={beat === 2 ? 1 : null} />
  }
  if (step === 4) {
    return <div className="concept-bracket-results">
      <div data-revealed={beat >= 1}>
        <code>{pickColCases[0].label}</code>
        <Frame index={cities} rows={populationColumns} name={years2[0]} showHeader={false} caption="Series" on />
      </div>
      <div data-revealed={beat >= 2}>
        <code>{pickColCases[1].label}</code>
        <Frame index={cities} columns={years2.slice(0, 1)} rows={populationColumns} caption="DataFrame" on />
      </div>
    </div>
  }
  const { mask } = keyCases[0]
  const selected = mask.flatMap((keep, row) => keep ? [row] : [])
  return <MovingTable index={cities} indexName="도시" columns={years2} values={two} compact reserveChips chipLabel="2020년 조건"
    chips={beat === 1 ? mask : null} markCols={beat === 0 ? [0] : []}
    hitRows={beat === 2 ? selected : []} selectedRows={beat === 2 ? selected : undefined} />
}

type ConceptDemo = {
  title: string
  definition: string
  code?: readonly string[]
  captions: readonly string[]
}

const dataframeConcepts: readonly (ConceptDemo | null)[] = [
  { title: 'DataFrame', definition: '행과 열에 이름표가 붙은 2차원 표입니다.',
    captions: ['2020년과 2015년 인구를 담은 Series 두 개입니다.', '같은 도시 이름표에 값이 나란히 놓입니다.', '딕셔너리의 키인 2020과 2015가 열 이름표가 됩니다.'] },
  { title: '2차원 리스트', definition: '리스트 안에 리스트가 들어 있습니다. 안쪽 리스트 하나가 표의 한 행이 됩니다.',
    code: ['pd.DataFrame([[10, 20, 30], [40, 50, 60]])'],
    captions: ['안쪽 리스트 두 개가 행 두 개를 만듭니다.', '10, 20, 30이 첫 행에 들어갑니다.', '40, 50, 60이 둘째 행에 들어갑니다.', 'index=로 행 이름표, columns=로 열 이름표를 붙입니다.'] },
  { title: '표의 속성', definition: '속성은 이미 만들어진 표의 모양, 이름표, 값, 자료형을 알려 줍니다.',
    code: checkCases.slice(0, 5).map(({ label }) => label),
    captions: ['shape는 행 4개와 열 2개를 (4, 2)로 알려 줍니다.', 'index는 왼쪽 행 이름표입니다.', 'columns는 위쪽 열 이름표입니다.', 'values는 숫자 칸만 담은 배열입니다.', 'dtypes는 열마다 자료형을 알려 줍니다. 두 열 모두 int64입니다.'] },
  { title: 'axis', definition: '표에서 어느 방향의 이름표를 찾을지 정합니다. drop은 그 이름표를 뺀 새 표를 돌려줍니다.',
    code: ['df', 'df.drop("인천", axis=0)', 'df.drop("2015", axis=1)'],
    captions: ['같은 원본 표에서 행 하나와 열 하나를 각각 지워 봅니다.', 'axis=0은 행 이름표에서 찾아 인천 행을 뺍니다.', 'axis=1은 열 이름표에서 찾아 2015 열을 뺍니다.'] },
  { title: '열 이름 하나와 이름 목록', definition: '열 이름 하나를 넣으면 Series, 이름 목록을 넣으면 DataFrame을 고릅니다.',
    captions: ['같은 2020년 인구 열을 두 방식으로 골라 봅니다.', 'Series의 2020은 아래에 Name으로 표시됩니다.', 'DataFrame의 2020은 위에 열 이름으로 표시됩니다.'] },
  null,
  { title: '기준 열', definition: '어떤 행을 남길지 판단할 때 비교하는 열입니다.',
    code: ['2020년 인구가 300만 명 이상인 도시는?', keyCases[0].code[0], keyCases[0].code[1]],
    captions: ['2020년 인구 열을 기준으로 정합니다.', '2020년 인구를 비교해 도시마다 True 또는 False가 하나 생깁니다.', 'True인 서울과 부산의 행 전체가 남습니다.'] },
]

function DataFrameConceptDemo({ step, concept }: { step: number; concept: ConceptDemo }) {
  const [beat, example] = useBeat(concept.captions.length, 1050, 'once')
  const code = concept.code?.[beat] ?? concept.code?.[0]
  return <section className="indexing-overview dataframe-concept" aria-label={concept.title + ' 개념 시연'}>
    <div className="indexing-concept">
      <h2>{concept.title}</h2>
      <p>{concept.definition}</p>
      <div className="indexing-example" ref={example} data-beat={beat}>
        {code && <div className="indexing-expression"><code>{code}</code></div>}
        <DataFrameConceptExample step={step} beat={beat} />
        <p className="indexing-result" aria-live={beat === concept.captions.length - 1 ? 'polite' : 'off'}>{concept.captions[beat]}</p>
      </div>
    </div>
  </section>
}

export function DataFrameConcept({ step }: { step: number }) {
  const concept = dataframeConcepts[step]
  return concept ? <DataFrameConceptDemo key={step} step={step} concept={concept} /> : <LocIlocConcept />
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

function CsvViews() {
  const [step, setStep] = useState(0)
  const split = step >= 1, filled = step >= 2, named = step === 3
  return <div className="df-pilot csv-demo">
    <SceneSteps actions={['경계 표시', '표로 열기', '이름표 보기']} step={step} onChange={setStep} />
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
    <PilotResult caption={csvNotes[step]} />
  </div>
}

function ReadCsv() {
  const [mode, setMode] = useState(-1)
  const named = mode === 1
  const code: ResultCode = ['pd.read_csv("data/score.csv",', named ? 'index_col=0, encoding="utf-8-sig")' : 'encoding="utf-8-sig")']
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
    <PilotResult code={mode < 0 ? undefined : code} caption={mode < 0 ? '과목이 어디에 놓이는지 두 방법을 비교해 보세요.'
      : named ? '과목이 행 이름표가 되어 5행 4열입니다.' : '과목이 값 열에 남아 5행 5열입니다.'} />
  </div>
}

const sumOrder = [2, 0, 1, 3]

function ByColumn() {
  const [step, setStep] = useState(0)
  return <div className="df-pilot csv-demo">
    <SceneSteps actions={['합계 구하기', '큰 값부터 정렬']} step={step} onChange={setStep} />
    <div className="csv-table csv-sums">
      <MovingTable compact index={subjects} columns={classes} values={marks} indexName="과목"
        caption="score" fold={step === 1 ? 'rows' : null} />
      <div className="csv-appear" data-visible={step >= 1}>
        <MovingTable compact index={classes} columns={['합계']} values={classSums.map(value => [value])}
          indexName="반" order={step === 2 ? sumOrder : undefined} hitRows={step === 2 ? [1] : []} caption="반별 합계" />
      </div>
    </div>
    <PilotResult code={step === 1 ? 'class_sum = score.sum()' : step === 2 ? ['class_sum.sort_values(', 'ascending=False)'] : undefined}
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
    <PilotResult code={step === 2 ? ['score["과목별 합계"] = score.sum(', 'axis=1)'] : undefined}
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
    <PilotResult code={fixed ? ['score.loc[:, "1반":"4반"].mean(', 'axis=1)'] : undefined}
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
    <SceneSteps actions={['반별 평균 구하기', '새 행 붙이기']} step={step} onChange={setStep} />
    <div className="csv-table">
      <MovingTable compact index={subjects} columns={[...classes, '합계', '평균']} values={step === 2 ? floatMarks : finalMarks}
        measureValues={floatMarks} indexName="과목" markCols={step === 1 ? [0, 1, 2, 3] : []}
        extraRow={{ label: '반별 평균', values: [...classMean, null, null], on: step === 2, tone: 'new' }} caption="score" />
    </div>
    <PilotResult code={step === 1 ? 'score.loc[:, "1반":"4반"].mean()'
      : step === 2 ? ['score.loc["반별 평균"] = (', 'score.loc[:, "1반":"4반"].mean())'] : undefined}
      caption={['반마다 평균을 낸 뒤 새 행에 붙여 보세요.', '1~4반 평균은 54.2, 77.6, 59.0, 48.6입니다.', '새 행의 합계·평균은 NaN입니다. 정수 열은 실수 열로 바뀝니다.'][step]} />
  </div>
}

function SaveReload() {
  const [optional, setOptional] = useState(0)
  const [step, setStep] = useState(0)
  const shape = optional ? '(7, 6)' : '(6, 6)'
  const code: (ResultCode | undefined)[] = [undefined, ['score.to_csv("ch12_score_list.csv",', 'encoding="utf-8-sig")'],
    ['pd.read_csv("ch12_score_list.csv",', 'index_col=0, encoding="utf-8-sig")'],
    'reloaded.shape == score.shape']
  const captions = ['현재 표를 CSV에 저장해 보세요.', '과목 이름표까지 파일에 저장했습니다.',
    '첫 열을 행 이름표로 읽고 reloaded에 담았습니다.', '저장 전과 다시 읽은 표의 모양이 모두 ' + shape + '입니다. 결과는 True입니다.']
  return <div className="df-pilot csv-demo">
    <Choice label="저장하는 표" value={optional} onChange={value => { setOptional(value); setStep(0) }} center options={[
      { value: 0, label: '반별 평균까지' }, { value: 1, label: '최고점 포함' },
    ]} />
    <SceneSteps actions={['CSV로 저장', '다시 읽기', '모양 비교']} step={step} onChange={setStep} />
    <div className="csv-flow-strip csv-save" aria-label="표를 파일에 저장하고 다시 표로 읽기">
      <span className="csv-flow-card"><strong>score</strong><code>{shape}</code></span>
      <span className="csv-transfer" data-active={step >= 1} aria-hidden="true">→</span>
      <span className="csv-flow-card" data-active={step >= 1}><strong>ch12_score_list.csv</strong><code>{step >= 1 ? '행 이름표 포함' : '저장 대기'}</code></span>
      <span className="csv-transfer" data-active={step >= 2} aria-hidden="true">→</span>
      <span className="csv-flow-card" data-active={step >= 2}><strong>reloaded</strong><code>{step >= 2 ? shape : '읽기 대기'}</code></span>
    </div>
    <PilotResult code={code[step]} caption={captions[step]} />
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

const bands = ['청소년', '청년', '중장년'] as const
const years = [2020, 2021, 2022] as const
const sums = { 2020: [1797, 355586, 68635], 2021: [1030, 317026, 65932], 2022: [1252, 312035, 69001] } as const
const rate2021 = ['-42.68', '-10.84', '-3.94']
const rate2022 = ['21.55', '-1.57', '4.65']

type Bucket = { label: string; detail?: string }
type BucketItem = { label: string; bucket: number; arriving?: boolean }

function PracticeBuckets({ label, buckets, items, placed }: {
  label: string; buckets: readonly Bucket[]; items: readonly BucketItem[]; placed: boolean
}) {
  return <figure className="practice-buckets" data-placed={placed} aria-label={label}
    style={{ '--buckets': buckets.length } as CSSProperties}>
    <div className="practice-bucket-grid">
      {buckets.map((bucket, index) => <div className="practice-bucket" data-bucket={index} key={index}>
        <strong>{bucket.label}</strong>
        <span key={bucket.detail}>{bucket.detail}</span>
      </div>)}
    </div>
    {items.map((item, index) => {
      const members = items.filter(({ bucket }) => bucket === item.bucket)
      const offset = (members.indexOf(item) - (members.length - 1) / 2) * 28
      return <span className="practice-token" data-bucket={placed ? item.bucket : undefined} key={index}
        data-arriving={item.arriving}
        aria-label={placed ? item.label + ' · ' + buckets[item.bucket].label : item.label}
        style={{ '--start': (index + .5) * 100 / items.length + '%',
          '--end': `calc(${(item.bucket + .5) * 100 / buckets.length}% + ${offset}px)` } as CSSProperties}>
        {item.label}
      </span>
    })}
  </figure>
}

const groupFlow: Pick<BlockFlowSpec, 'blocks' | 'routes' | 'beats'> = {
  blocks: [
    tray('t', 0, 0, 'toy', '연령대 · 건수 5행', 10), box('g', 6, 0, 'groupby', '"연령대"', 'grid', 'indigo'),
    { ...box('m', 11, -3.2, '중장년', '4 + 3', 'folder', 'teal', 1), h: 1 },
    { ...box('y', 11, 0, '청년', '10 + 7', 'folder', 'blue', 1), h: 1 },
    { ...box('n', 11, 3.2, '청소년', '1', 'folder', 'amber', 1), h: 1 },
    pad('pm', 15.5, -3.2, '7', 'sum()', 'teal', 2), pad('py', 15.5, 0, '17', 'sum()', 'blue', 2), pad('pn', 15.5, 3.2, '1', 'sum()', 'amber', 2),
  ],
  routes: [['t', 'g'], ['g', 'm', 'data', 'x'], ['g', 'y'], ['g', 'n', 'data', 'x'], ['m', 'pm', 'result'], ['y', 'py', 'result'], ['n', 'pn', 'result']],
  beats: 3,
}

function GroupbyToy() {
  const [step, setStep] = useState(0)
  return <div className="df-pilot marriage-demo marriage-groupby">
    <SceneSteps actions={['같은 연령대끼리 묶기', '묶음마다 더하기']} step={step} onChange={setStep} />
    <div className="marriage-visual">
      <BlockFlowDiagram spec={groupFlow} label="toy의 다섯 행이 groupby를 지나 연령대 상자 셋으로 모이고 상자마다 합계가 나오는 그림" step={step} once rotate />
    </div>
    <PilotResult code={step === 1 ? 'groups = toy.groupby("연령대")' : step === 2 ? 'groups["건수"].sum()' : undefined}
      caption={['toy의 다섯 행을 연령대별 봉투에 나눠 넣어 보세요.', '청년 값 10과 7처럼 같은 이름표의 행이 한 봉투에 모입니다.',
        '합계는 청소년 1, 청년 17, 중장년 7입니다. pandas 출력은 이름순입니다.'][step]} />
  </div>
}

function FindProblem() {
  const [step, setStep] = useState(0)
  const year = years[step - 1]
  const code: ResultCode | undefined = year
    ? [`data${year} = pd.read_csv("data/${year}.csv",`, 'encoding="euc-kr", index_col="연령별")']
    : step === 4 ? 'data2021.shape, data2021.index.dtype'
    : step === 5 ? 'data2021.index[-3:]' : undefined
  const caption = step === 0 ? '세 파일을 차례로 읽고 이름표를 비교해 보세요.'
    : year ? `${year}년 파일을 euc-kr로 읽고 나이를 행 이름표로 씁니다.`
    : step === 4 ? '2021년만 행이 하나 더 있고 이름표 자료형이 object입니다.'
    : '마지막 이름표가 미상입니다. 숫자 나이도 글자로 읽혔습니다.'
  return <div className="df-pilot marriage-demo">
    <SceneSteps actions={['2020년 읽기', '2021년 읽기', '2022년 읽기', '모양·자료형 보기', '2021년 끝 보기']} step={step} onChange={setStep} />
    <div className="marriage-visual">
      <div className="marriage-years" role="group" aria-label="세 해 CSV 파일">
        {years.map((year, i) => <div key={year} className="csv-flow-card" data-active={step > i}>
          <strong>{year}.csv</strong>
          <code>{step > i ? `data${year}` : '읽기 전'}</code>
          <span className="marriage-year-shape" data-visible={step >= 4}>
            <code>{i === 1 ? '(62, 2) · object' : '(61, 2) · int64'}</code>
          </span>
          <span className="marriage-year-tail" data-visible={step === 5 && i === 1}><code>'74' '75' '미상'</code></span>
        </div>)}
      </div>
    </div>
    <PilotResult code={code} caption={caption} />
  </div>
}

const cleanCodes = [undefined, 'data2021.loc["미상"]', 'data2021 = data2021.drop("미상")',
  ['data2021.index = (', 'data2021.index.astype("int64"))'],
  ['np.unique(data2020.index ==', 'data2021.index)'], ['np.unique(data2020.index ==', 'data2022.index)']] as const

function CleanMatch() {
  const [step, setStep] = useState(0)
  const caption = ['미상 행을 확인한 뒤 세 해의 이름표를 맞춰 보세요.', '남편·아내 모두 0건입니다.', '미상 행을 지우면 61행이 남습니다.',
    '글자였던 나이 이름표를 정수로 바꿉니다.', '2020년과 2021년을 비교하면 [ True ]입니다.',
    '2020년과 2022년도 [ True ]입니다. 세 해의 이름표 순서가 같습니다.'][step]
  return <div className="df-pilot marriage-demo">
    <SceneSteps actions={['미상 행 확인', '미상 행 삭제', '정수로 변환', '2020·2021 비교', '2020·2022 비교']} step={step} onChange={setStep} />
    <div className="df-pilot-table">
      <MovingTable compact keepSize index={step >= 3 ? [74, 75, '미상'] : ['"74"', '"75"', '미상']}
        columns={['남편', '아내']} values={[[152, 97], [114, 59], step > 0 ? [0, 0] : ['', '']]} indexName="연령별"
        hitRows={step === 1 ? [2] : []} removeRow={step >= 2 ? 2 : undefined} markIndex={step >= 3}
        caption={step >= 4 ? (step === 4 ? '2020년 · 2021년' : '2020년 · 2022년') : '2021년 마지막 행'} />
    </div>
    <PilotResult code={cleanCodes[step]} caption={caption} />
  </div>
}

const ageExamples = [19, 20, 40, 41]
const ageRows = [[193, 921], [269, 1070], [4541, 2943], [3571, 2314]] as const
const ageRanges = ['(-1, 19]', '(19, 40]', '(40, 100]']
const ageItems = [{ label: '19', bucket: 0 }, { label: '20', bucket: 1 }, { label: '40', bucket: 1 }, { label: '41', bucket: 2 }]
const ageCodes = [undefined, undefined, 'bins = [-1, 19, 40, 100]', 'labels = ["청소년", "청년", "중장년"]',
  'cuts = pd.cut(data2020.index, bins, labels=labels)', 'data2020["연령대"] = cuts', 'pd.cut([101], bins, labels=labels)'] as const

function AgeBands() {
  const [step, setStep] = useState(0)
  const [method, setMethod] = useState(0)
  const addAge = step === 6
  const useBuckets = (step >= 2 && step <= 4) || addAge
  const code = step === 1 ? (method === 0
    ? ['data2020["합계"] = data2020[', '["남편", "아내"]].sum(axis=1)'] as const
    : ['data2020["합계"] = (', 'data2020["남편"] + data2020["아내"])'] as const) : ageCodes[step]
  const caption = ['먼저 숫자 열 두 개를 행마다 더해 합계를 구하세요.', '두 방법 모두 19세 합계는 1114입니다. 2021년과 2022년에도 같은 방법을 씁니다.',
    '각 구간은 앞 경계를 빼고 뒤 경계를 포함합니다.', '세 구간에 청소년·청년·중장년 이름을 붙입니다.',
    '19세는 청소년, 20세와 40세는 청년, 41세는 중장년입니다.', '세 해의 이름표와 순서가 같아 2021년과 2022년에도 같은 cuts를 붙입니다.',
    '101세는 마지막 경계인 100보다 커서 NaN이 됩니다.'][step]
  return <div className="df-pilot marriage-demo marriage-age">
    <Choice label="합계 열 계산 방법" value={method} onChange={value => { setMethod(value); setStep(0) }} center
      options={[{ value: 0, label: <code>sum(axis=1)</code> }, { value: 1, label: '남편 + 아내' }]} />
    <SceneSteps actions={['합계 열 붙이기', '나이 경계 정하기', '구간 이름 붙이기', '나이를 구간으로 나누기', '연령대 열 붙이기', '101세 넣어 보기']} step={step} onChange={setStep} />
    <div className="marriage-visual">
      {useBuckets ? <PracticeBuckets label="나이가 pd.cut 구간에 들어가는 모습" placed={step >= 4}
        items={addAge ? [...ageItems, { label: '101', bucket: 3, arriving: true }] : ageItems}
        buckets={[...bands.map((band, i) => ({ label: step >= 3 ? band : ageRanges[i], detail: step >= 3 ? ageRanges[i] : undefined })),
          ...(addAge ? [{ label: '경계 밖', detail: 'NaN' }] : [])]} />
        : <MovingTable compact index={ageExamples} indexName="나이" columns={['남편', '아내', '합계', ...(step === 5 ? ['연령대'] : [])]}
          values={ageRows.map(([husband, wife], i) => [husband, wife, step > 0 ? husband + wife : '', ...(step === 5 ? [bands[ageItems[i].bucket]] : [])])}
          measureValues={[[0, 0, 7484, '중장년']]} markCols={step === 1 ? [2] : step === 5 ? [3] : []} caption="2020년 · 경계 나이 네 개" />}
    </div>
    <PilotResult code={code} caption={caption} />
  </div>
}

function GroupRate() {
  const [step, setStep] = useState(0)
  const comparing = step >= 4
  const later = step === 5
  const year = years[step - 1]
  const previous = later ? 2021 : 2020
  const current = later ? 2022 : 2021
  const code: ResultCode | undefined = comparing
    ? [`married_${previous}_${current} = (`, `(s${current} - s${previous}) / s${previous} * 100)`]
    : year ? [`s${year} = data${year}.groupby(`, '"연령대", observed=True)["합계"].sum()'] : undefined
  const caption = comparing
    ? (later ? '청소년은 1030건에서 1252건으로 21.55% 늘었습니다.' : '같은 이름표인 청소년끼리 계산하면 (1030 − 1797) ÷ 1797 × 100 = −42.68%입니다.')
    : year ? `${year}년 자료를 연령대별로 묶어 합계를 냅니다. observed=True는 자료가 있는 묶음만 고릅니다.`
    : '해마다 연령대별 합계를 낸 뒤 같은 이름표끼리 증감률을 계산하세요.'
  return <div className="df-pilot marriage-demo">
    <SceneSteps actions={['2020년 묶기', '2021년 묶기', '2022년 묶기', '2020→2021 증감률', '2021→2022 증감률']} step={step} onChange={setStep} />
    <div className="df-pilot-table">
      <MovingTable compact index={bands} indexName="연령대" columns={comparing ? [String(previous), String(current), '증감률(%)'] : years.map(String)}
        values={bands.map((_, row) => comparing ? [sums[previous][row], sums[current][row], (later ? rate2022 : rate2021)[row]]
          : years.map((year, col) => col < step ? sums[year][row] : ''))}
        measureValues={[[355586, 355586, 355586]]} markCols={year ? [step - 1] : []}
        hitRows={comparing ? [0] : []} caption={comparing ? '같은 연령대끼리 비교' : '연령대별 합계'} />
    </div>
    <PilotResult code={code} caption={caption} />
  </div>
}

const resultColumns = ['2020 합계', '20→21 (%)', '2021 합계', '21→22 (%)', '2022 합계']
const resultRows = bands.map((_, row) => [sums[2020][row], rate2021[row], sums[2021][row], rate2022[row], sums[2022][row]])
const resultCodes = [undefined, 's2020.name = "2020년도 합계"',
  ['result = pd.concat([s2020, married_2020_2021,', 's2021, married_2021_2022, s2022], axis=1)'], undefined,
  '((s2022 - s2020) / s2020 * 100).round(2)',
  ['path = (', '"ch12_marriage_change.csv")'],
  ['result.to_csv(path,', 'encoding="utf-8-sig")'],
  ['check = pd.read_csv(path,', 'index_col=0, encoding="utf-8-sig")']] as const

function ConcatSave() {
  const [step, setStep] = useState(0)
  const caption = ['다섯 Series를 이름 있는 열로 준비하세요.', '다섯 Series에 각각 name을 붙이면 합친 표의 열 이름이 됩니다.',
    'axis=1로 같은 연령대끼리 맞춰 옆으로 붙입니다.', '청소년은 21.55% 늘었지만 증가량은 222건입니다. 청년은 1.57%, 4991건 줄었습니다.',
    '두 증감률을 더하면 −21.13%지만, 1797건에서 1252건으로 변한 실제 증감률은 −30.33%입니다.',
    '저장할 파일 이름을 path에 담아 두고, 다시 읽을 때도 같은 이름을 씁니다.',
    '연령대 이름표를 포함한 결과를 CSV에 저장했습니다.', '첫 열을 이름표로 읽으면 다시 불러온 표도 3행 5열입니다.'][step]
  return <div className="df-pilot marriage-demo">
    <SceneSteps actions={['Series 이름 붙이기', '옆으로 합치기', '비율과 건수 보기', '두 해를 한 번에 비교', '파일 이름 정하기', 'CSV로 저장', '저장한 표 읽기']} step={step} onChange={setStep} />
    <div className="marriage-visual">
      {step < 2 ? <div className="marriage-series" aria-label="합치기 전 Series 다섯 개">
        {(step === 0 ? ['s2020', 'married_2020_2021', 's2021', 'married_2021_2022', 's2022'] : resultColumns).map((label, i) =>
          <span className="csv-flow-card" key={i} data-active={step === 1}><strong>{label}</strong></span>)}
      </div> : <>
        <div className="marriage-result-wide" key="wide">
          <MovingTable compact index={bands} indexName="연령대" columns={resultColumns} values={resultRows}
            hitRows={step === 3 || step === 4 ? [0] : []} markCols={step === 2 ? [0, 1, 2, 3, 4] : []}
            caption={step === 7 ? '다시 읽은 표 · (3, 5)' : 'result · 전체 표'} />
        </div>
        <div className="marriage-result-narrow" key="narrow">
          {[0, 2].map((start, i) => <MovingTable compact key={start} index={bands} indexName="연령대"
            columns={[String(years[i]), '증감률(%)', String(years[i + 1])]} values={resultRows.map(row => row.slice(start, start + 3))}
            hitRows={step === 3 || step === 4 ? [0] : []} caption={start === 0 ? '2020→2021' : '2021→2022'} />)}
        </div>
      </>}
    </div>
    <PilotResult code={resultCodes[step]} caption={caption} />
  </div>
}

export function MarriageScene({ step }: { step: number }) {
  if (step === 0) return <GroupbyToy />
  if (step === 1) return <FindProblem />
  if (step === 2) return <CleanMatch />
  if (step === 3) return <AgeBands />
  if (step === 4) return <GroupRate />
  return <ConcatSave />
}
