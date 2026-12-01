import { won } from './course'
import { Cell } from './flow'
import { PromptLab, type PromptAnswer, type PromptRule } from './promptLab'

/* 0-3 · ask AI for the food total. The data extends the 0-3 example (8,000 and 12,000 won, one blank
   amount) with rows that each rule changes: a café visit in October, a bus fare and a refund. */
type Row = { date: string; item: string; kind: '카페' | '식비' | '교통' | '환불'; amount: number | null }
const expenseRows: readonly Row[] = [
  { date: '10/31', item: '카페', kind: '카페', amount: 4500 },
  { date: '11/03', item: '점심', kind: '식비', amount: 8000 },
  { date: '11/12', item: '저녁', kind: '식비', amount: 12000 },
  { date: '11/15', item: '버스', kind: '교통', amount: 1500 },
  { date: '11/20', item: '점심 환불', kind: '환불', amount: -3000 },
  { date: '11/28', item: '간식', kind: '식비', amount: null },
]

const expenseRules: readonly PromptRule[] = [
  { id: 'period', label: '기간', sentence: '11월 1일부터 30일까지만 계산해 줘.', assumption: '기간을 몰라서 파일 전체(10/31~11/28)를 계산했어요.' },
  { id: 'kind', label: '분류', sentence: '카페도 식비에 포함해 줘.', assumption: '‘식비’라고 적힌 줄만 더하고 카페는 뺐어요.' },
  { id: 'refund', label: '환불', sentence: '환불은 식비에서 빼 줘.', assumption: '환불 줄은 식비가 아니라고 보고 무시했어요.' },
  { id: 'missing', label: '누락', sentence: '금액이 빈 내역은 합계에서 빼고 따로 알려 줘.', assumption: '11/28 간식의 빈 금액을 0원으로 계산했어요.' },
  { id: 'output', label: '출력', sentence: '날짜별 표와 합계를 함께 보여 줘.', assumption: '합계 숫자 한 줄로만 답했어요.' },
]

/** Which rows the AI adds up under the chosen rules, and the total. */
export function foodTotal(on: ReadonlySet<string>) {
  const rows = expenseRows.filter(row =>
    (!on.has('period') || row.date.startsWith('11/')) &&
    (row.kind === '식비' || (row.kind === '카페' && on.has('kind')) || (row.kind === '환불' && on.has('refund'))))
  return { rows, total: rows.reduce((sum, row) => sum + (row.amount ?? 0), 0) }
}

function expenseAnswer(on: ReadonlySet<string>): PromptAnswer {
  const { rows, total } = foodTotal(on)
  const marked = on.has('missing')
  const text = marked
    ? <p>확인된 식비 합계는 <b>{won(total)}</b>입니다. 금액이 빈 내역 1건(11/28 간식)은 합계에서 뺐으니 금액을 확인해 주세요.</p>
    : <p>식비 합계는 <b>{won(total)}</b>입니다.</p>
  const detail = on.has('output') && <table className="answer-table"><tbody>
    {rows.map(row => <tr key={row.date + row.item}><td>{row.date}</td><td>{row.item}</td><td>{row.amount === null ? (marked ? '확인 필요' : '0원') : won(row.amount)}</td></tr>)}
    <tr className="answer-sum"><td colSpan={2}>{marked ? '확인된 합계' : '합계'}</td><td>{won(total)}</td></tr>
  </tbody></table>
  const decided = expenseRules.filter(rule => on.has(rule.id)).length
  return { text, detail, verdict: decided === 5 ? '내 규칙대로 계산' : decided === 0 ? 'AI가 다 정해서 계산' : '일부는 AI가 정함', tone: decided === 5 ? 'good' : 'warn' }
}

export function ExpensePromptScene() {
  return <PromptLab label="규칙을 켤 때마다 프롬프트와 AI의 답이 바뀌는 실험" request="지출 내역으로 식비 합계 구해 줘." rules={expenseRules}
    attachment={{ name: '지출내역.csv', lines: ['날짜,내역,분류,금액', ...expenseRows.map(row => [row.date, row.item, row.kind, row.amount ?? ''].join(','))] }}
    answer={expenseAnswer} />
}

/* 1-4 · ask AI about the NameError read in the scene before (Print). What the AI can say depends on what it was given. */
const errorRules: readonly PromptRule[] = [
  { id: 'code', label: '실행한 코드', sentence: '실행한 코드: Print("안녕하세요")', assumption: '어떤 코드를 실행했는지 몰라요.' },
  { id: 'expected', label: '기대한 결과', sentence: '기대한 결과: 안녕하세요가 출력되어야 해요.', assumption: '무엇을 하려던 것인지 몰라요.' },
  { id: 'error', label: '에러 전문', sentence: "에러 전문: NameError: name 'Print' is not defined", assumption: '어떤 에러가 났는지 몰라요.' },
]

function errorAnswer(on: ReadonlySet<string>): PromptAnswer {
  const code = on.has('code'), expected = on.has('expected'), error = on.has('error')
  if (code && expected && error) return {
    verdict: '정확한 해결', tone: 'good',
    text: <p>파이썬은 대문자와 소문자를 다른 글자로 봐서 <code className="inline-code keep">Print</code>를 모르는 이름으로 판단했습니다(<code className="inline-code keep">NameError</code>). 아래처럼 소문자로 고치면 기대한 대로 <b>안녕하세요</b>가 출력됩니다.</p>,
    detail: <Cell n={1} lines={['print("안녕하세요")']} out={['안녕하세요']} />,
  }
  if (code && error) return { verdict: '해결, 의도는 추측', tone: 'info', text: <p><code className="inline-code keep">Print</code>는 파이썬이 모르는 이름이라 <code className="inline-code keep">NameError</code>가 났어요. 소문자 <code className="inline-code keep">print</code>로 고치면 됩니다. 무엇을 출력하려던 것인지는 짐작했어요.</p> }
  if (code && expected) return { verdict: '추측', tone: 'warn', text: <p><b>안녕하세요</b>를 출력하려면 <code className="inline-code keep">Print</code>를 소문자 <code className="inline-code keep">print</code>로 고쳐 보세요. 에러 메시지가 없어서 다른 원인은 확인하지 못했어요.</p> }
  if (error && expected) return { verdict: '추측', tone: 'warn', text: <p><code className="inline-code keep">Print</code>라는 이름을 찾지 못했다는 에러예요. 소문자 <code className="inline-code keep">print</code>를 대문자로 쓴 것일 가능성이 높아요. 코드를 보여 주시면 정확히 확인할게요.</p> }
  if (code) return { verdict: '추측', tone: 'warn', text: <p><code className="inline-code keep">Print</code>의 P가 대문자인 것이 문제처럼 보여요. <code className="inline-code keep">print</code>를 쓰려던 것인지 확인해 주세요. 어떤 에러가 났는지도 알려 주세요.</p> }
  if (error) return { verdict: '되물음', tone: 'warn', text: <p>코드 어딘가에서 <code className="inline-code keep">Print</code>라는 이름을 썼는데 파이썬이 모르는 이름이에요. 실행한 코드를 보여 주세요.</p> }
  if (expected) return { verdict: '되물음', tone: 'warn', text: <p>출력이 안 된 이유를 찾으려면 실행한 코드와 에러 메시지가 필요해요. 둘 다 붙여 주세요.</p> }
  return { verdict: '되물음', tone: 'warn', text: <p>어떤 코드를 실행했고 어떤 에러가 났는지 알려 주세요. 그래야 원인을 찾을 수 있어요.</p> }
}

export function ErrorPromptScene() {
  return <PromptLab label="코드, 기대한 결과, 에러 전문을 넣을 때마다 AI의 답이 바뀌는 실험" request="에러가 났어요. 고쳐 주세요." rules={errorRules}
    assumptionTitle="AI가 모르는 것" answer={errorAnswer} />
}
