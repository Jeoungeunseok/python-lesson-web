import { Note } from './flow'
import { useExampleSteps } from './parts'
import type { Concept } from './matplotlib12'
import { CodeSteps, Stat, Swap } from './data13'

/* Lecture 13 · chapter 13-4, scene 10: scaling, the last preprocessing step. It runs on a separate
   comparison table (two), so the analysis table clean and the three hypotheses do not change. */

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
  '두 사람의 차이를 더할 때 원래 값(43,157 + 6)이면 연봉만 보입니다. 표준화하면(0.52 + 0.63) 두 열이 함께 보입니다.'] as const
const whenScale = [
  { need: true, title: '섞는다 → 스케일링', items: ['연봉과 연차가 둘 다 비슷한 사람 찾기', '여러 열을 함께 배우는 모델 (신경망 등)'] },
  { need: false, title: '안 섞는다 → 원래 값', items: ['가설 1 · 3: 월급은 월급끼리 비교', '가설 2: 상관계수는 스스로 크기를 맞춤'] },
] as const

export function Scaling() {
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
          <p className="c13-when-ask">단위가 다른 열의 숫자를 <b>한데 섞어서</b> 계산하나요?</p>
          <div className="c13-row">
            <Stat label="1번과 2번의 차이 · 원래 값" value="43,157 · 6" sub="연봉(달러) · 연차(년)" />
            <Stat label="1번과 2번의 차이 · 표준화한 값" value="0.52 · 0.63" tone="good" sub="연봉 · 연차" />
          </div>
          <div className="c13-when-cards">{whenScale.map(card => <div key={card.title} data-need={card.need}><b>{card.title}</b><ul>{card.items.map(item => <li key={item}>{item}</li>)}</ul></div>)}</div>
          <p className="c13-when-now"><b>이번 분석 · 사용 안 함</b> 세 가설 모두 단위가 다른 숫자를 섞지 않습니다.</p>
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

export const scalingConcept: Concept = { title: '스케일링', definition: '**스케일링**(Scaling)은 단위와 크기가 다른 숫자 열을 비슷한 크기로 맞추는 전처리입니다. **정규화**(Min-Max)는 가장 작은 값을 0, 가장 큰 값을 1로 맞추고, **표준화**(Standardization)는 평균을 0, 표준편차를 1로 맞춥니다.',
    guide: '연습용 다섯 응답자의 연봉은 20 ~ 60천 달러, 연차는 1 ~ 5년입니다. 같은 눈금에 놓으면 연차는 왼쪽 끝에 몰려 차이가 잘 보이지 않습니다. 두 열의 크기를 맞추면 어떻게 달라지는지 보세요.',
    takeaway: '값의 **순서와 사이 간격의 비율은 그대로**이고, 눈금만 바뀝니다.',
    captions: ['같은 눈금에 놓으면 연차가 한쪽에 몰립니다', '정규화 · 가장 작은 값 0, 가장 큰 값 1', '표준화 · 평균 0, 표준편차 1'], picture: beat => <Rulers beat={beat} /> }
