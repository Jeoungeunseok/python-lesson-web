import type { ReactNode } from 'react'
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

/* 2-5 · ask AI why the receipt stops on the sum line (the int() line was removed). Besides the code,
   the error and the goal, the student can ask the AI to trace where each value came from, or to
   ask questions instead of handing over the fixed code. */
const receiptRules: readonly PromptRule[] = [
  { id: 'code', label: '실행한 코드', sentence: '[코드] americano_qty = input("아메리카노는 몇 잔인가요? ") / americano_amount = americano_price * americano_qty / amount = americano_amount + latte_amount', assumption: '어떤 코드를 실행했는지 몰라요.' },
  { id: 'error', label: '에러 전문', sentence: '[에러] 13번째 줄 TypeError: can only concatenate str (not "int") to str', assumption: '어떤 에러가 어느 줄에서 났는지 몰라요.' },
  { id: 'goal', label: '하려던 것', sentence: '수량을 입력받아 영수증 합계를 계산하려고 합니다.', assumption: '무엇을 계산하려던 것인지 몰라요.' },
  { id: 'trace', label: '값 추적', sentence: '에러 줄에 쓰인 변수가 어느 줄에서 만들어졌고 그때 자료형이 무엇이었는지 줄마다 표로 보여 주세요.', assumption: '설명 방식을 정하지 않아 결론만 말해요.' },
  { id: 'coach', label: '정답 대신 질문', sentence: '정답 코드는 먼저 주지 말고, 제가 원인을 찾도록 질문해 주세요.', assumption: '고친 코드를 바로 줘서 내가 생각할 틈이 없어요.' },
]

const receiptTrace = <table className="answer-table"><tbody>
  <tr><td>8</td><td>americano_qty</td><td>"2" · str</td></tr>
  <tr><td>11</td><td>americano_amount</td><td>"222…2" · str</td></tr>
  <tr><td>12</td><td>latte_amount</td><td>5000 · int</td></tr>
  <tr className="answer-sum"><td>13</td><td>amount</td><td>str + int → TypeError</td></tr>
</tbody></table>

function receiptAnswer(on: ReadonlySet<string>): PromptAnswer {
  const code = on.has('code'), error = on.has('error'), goal = on.has('goal'), trace = on.has('trace'), coach = on.has('coach')
  if (code && error && coach) return {
    verdict: trace ? '질문으로 안내 · 값 추적' : '질문으로 안내', tone: 'good',
    text: <><p>원인을 함께 찾아볼게요. 아래 질문에 먼저 답해 보세요.</p><ol className="answer-questions">
      <li><code className="inline-code keep">americano_qty</code>에는 <code className="inline-code keep">input()</code>이 돌려준 값이 들어 있어요. 그 값의 자료형은 무엇일까요?</li>
      <li>그 값에 4500을 곱하면 어떤 값이 될까요?</li>
      <li>13번째 줄에서 <code className="inline-code keep">+</code> 양쪽의 자료형은 각각 무엇일까요?</li>
    </ol>{trace && <p>답을 적은 뒤 아래 표와 비교해 보세요.</p>}</>,
    detail: trace ? receiptTrace : undefined,
  }
  if (code && error) return {
    verdict: goal ? '정확한 해결' : '해결', tone: goal ? 'good' : 'info',
    text: <p>13번째 줄에서 문자열과 정수를 더해 <code className="inline-code keep">TypeError</code>가 났지만, 원인은 위쪽입니다. <code className="inline-code keep">input()</code>은 문자열을 돌려주므로 <code className="inline-code keep">americano_qty</code>는 <code className="inline-code keep">"2"</code>이고, 4500을 곱하면 계산이 아니라 <code className="inline-code keep">"2"</code>를 4,500번 반복한 글자가 됩니다. {goal ? '합계를 계산하려면 입력 바로 다음 줄에서 정수로 바꾸세요.' : '아마 계산을 하려던 것 같아 정수로 바꾸는 줄을 넣었어요.'}</p>,
    detail: <>{trace && receiptTrace}<Cell n={1} lines={['americano_qty = input("아메리카노는 몇 잔인가요? ")', 'americano_qty = int(americano_qty)']} /></>,
  }
  if (code) return { verdict: '추측', tone: 'warn', text: <p><code className="inline-code keep">input()</code>으로 받은 값을 <code className="inline-code keep">int()</code>로 바꾸지 않은 것 같아요. 에러 메시지가 없어서 어느 줄에서 멈췄는지는 확인하지 못했어요.</p> }
  if (error) return { verdict: '추측', tone: 'warn', text: <p>문자열과 정수를 <code className="inline-code keep">+</code>로 더한 곳이 있어요. 입력값을 숫자로 바꾸지 않았을 가능성이 높아요. 코드를 보여 주시면 정확히 확인할게요.</p> }
  return { verdict: '되물음', tone: 'warn', text: <p>{goal ? '영수증 합계를 계산하려다 에러가 났군요. ' : ''}어떤 코드를 실행했고 어떤 에러가 났는지 보여 주세요. 그래야 원인을 찾을 수 있어요.</p> }
}

export function ReceiptPromptScene() {
  return <PromptLab label="코드, 에러, 하려던 것, 값 추적, 질문 방식을 넣을 때마다 AI의 답이 바뀌는 실험" request="이 코드를 실행하면 에러가 나요. 왜 그런가요?" rules={receiptRules}
    assumptionTitle="AI가 모르거나 대신 정한 것" answer={receiptAnswer} />
}

/* 3-6 · Notion "AI와 함께 확인하기": describe your own data and rules first, and ask the AI to
   question you instead of handing over the code. Each rule removes one thing the AI decided alone. */
const operatorRules: readonly PromptRule[] = [
  { id: 'data', label: '자료', sentence: '아메리카노 4500원, 카페라테 5000원, 수량과 환불로 합계를 계산하고 3명이 나누려 합니다.', assumption: '가격·수량·인원을 임의의 값으로 정했어요.' },
  { id: 'rule', label: '판단 규칙', sentence: '식비이고 합계가 15000원 이상인지도 확인합니다.', assumption: '확인할 조건을 몰라서 계산만 했어요.' },
  { id: 'coach', label: '정답 대신 질문', sentence: '정답 코드는 먼저 주지 말고, 수량 2·3과 환불 0·5000일 때 제가 결과를 예상하도록 질문해 주세요.', assumption: '완성 코드를 바로 줘서 예상해 볼 틈이 없어요.' },
  { id: 'edge', label: '경계값', sentence: '15000원 바로 아래·같은 값·바로 위도 물어봐 주세요.', assumption: '기준과 같은 값에서 >=와 >가 다른지는 묻지 않았어요.' },
]

function operatorAnswer(on: ReadonlySet<string>): PromptAnswer {
  const data = on.has('data'), rule = on.has('rule'), coach = on.has('coach'), edge = on.has('edge')
  if (coach && !data) return { verdict: '되물음', tone: 'warn', text: <p>좋아요, 질문으로 도와 드릴게요. 먼저 가격·수량·환불·인원처럼 계산에 쓸 자료를 알려 주세요.</p> }
  if (coach) return {
    verdict: rule && edge ? '질문으로 안내 · 경계값까지' : '질문으로 안내', tone: rule && edge ? 'good' : 'info',
    text: <><p>코드를 쓰기 전에 결과를 먼저 예상해 볼까요?</p><ol className="answer-questions">
      <li>수량 2, 환불 0원이면 합계는 얼마일까요?</li>
      <li>그 합계를 3명이 나누면 한 사람당 얼마이고, 몇 원이 남을까요?</li>
      <li>수량 3, 환불 5,000원이면 합계는 얼마일까요?</li>
      {rule && <li>각 경우에 “식비이고 15,000원 이상인가?”의 답은 <code className="inline-code keep">True</code>일까요, <code className="inline-code keep">False</code>일까요?</li>}
      {edge && <li>합계가 14,999원·15,000원·15,001원일 때 <code className="inline-code keep">total &gt;= 15000</code>과 <code className="inline-code keep">total &gt; 15000</code>은 각각 무엇일까요?</li>}
    </ol><p>답을 적은 뒤 직접 실행해 비교해 보세요.</p></>,
  }
  if (data) return {
    verdict: rule ? '완성 코드부터 줌' : '계산만 한 코드', tone: 'warn',
    text: <p>요청하신 영수증 계산 코드입니다. 실행하면 결과가 바로 나옵니다.</p>,
    detail: <Cell n={1} lines={[...(rule ? ['category = "식비"'] : []), 'total = 4500 * 2 + 5000 - 0', ...(rule ? ['matches_rule = category == "식비" and total >= 15000'] : []), 'print(total, total // 3, total % 3' + (rule ? ', matches_rule)' : ')')]}
      out={[rule ? '14000 4666 2 False' : '14000 4666 2']} />,
  }
  return {
    verdict: 'AI가 다 정함', tone: 'warn',
    text: <p>가격과 수량을 정해서 영수증 코드를 만들었어요.</p>,
    detail: <Cell n={1} lines={['price = 3000', 'qty = 2', 'print(price * qty)']} out={['6000']} />,
  }
}

export function OperatorPromptScene() {
  return <PromptLab label="자료, 판단 규칙, 질문 방식, 경계값을 넣을 때마다 AI의 답이 바뀌는 실험" request="영수증 계산 코드 짜 줘." rules={operatorRules}
    answer={operatorAnswer} />
}

/* 12-3-3 · Notion "📌 AI와 함께 확인하기": the genre chart of Korean films in 2026-08 looks odd
   (the y axis runs to 800000, people rather than 10,000s). With no context the AI guesses the data
   is dirty and deletes what it should keep; each rule gives back one decision. */
const kobisRules: readonly PromptRule[] = [
  { id: 'data', label: '자료', sentence: 'KOBIS 통합 CSV 2,000행(20개월 × 100편)에서 기준월 2026-08의 100행을 골랐습니다.', assumption: '같은 제목이 여러 번 나오는 것을 중복 오류로 보고 지웠어요.' },
  { id: 'did', label: '한 일', sentence: '한국 영화 49편을 고르고 groupby("genre")["audience"].sum()을 plt.bar로 그렸습니다.', assumption: '어떤 조건으로 고르고 어느 열을 더했는지 몰라 코드를 새로 짰어요.' },
  { id: 'result', label: '실제 결과', sentence: '세로축이 0~800000이라 읽기 어렵고 애니메이션과 SF 막대만 유난히 높습니다.', assumption: '무엇이 이상한지 몰라 색과 글꼴만 바꿨어요.' },
  { id: 'check', label: '확인할 것', sentence: '기준월·고른 조건·더한 열·축 단위가 맞는지 확인해 주세요.', assumption: '확인할 범위를 몰라 “코드는 잘 실행됩니다”라고만 했어요.' },
  { id: 'keep', label: '지킬 것', sentence: '다른 월 기록과 관객이 많은 영화는 지우지 말고, 빈칸을 0으로 채우거나 경고를 숨기지 마세요.', assumption: '관객 수가 큰 영화를 이상값으로 빼고, 경고를 숨기는 코드를 넣었어요.' },
]

function kobisAnswer(on: ReadonlySet<string>): PromptAnswer {
  const data = on.has('data'), did = on.has('did'), result = on.has('result'), check = on.has('check'), keep = on.has('keep')
  const count = [data, did, result, check, keep].filter(Boolean).length
  const fix = <Cell n={1} lines={['y_man = y / 10000', 'plt.bar(x, y_man)', 'plt.ylabel("관객 수 (만 명)")', 'plt.xticks(rotation=45)']} />
  /* Without the data described, the AI writes generic df code that deletes rows. */
  const risky = <Cell n={1} lines={[...(data ? [] : ['df = df.drop_duplicates("title")']), ...(keep ? [] : ['top = df["audience"].quantile(0.99)', 'df = df[df["audience"] < top]', 'warnings.filterwarnings("ignore")'])]} />
  if (count === 0) return {
    verdict: 'AI가 다 정해서 고침', tone: 'warn',
    text: <p>자료에 중복과 이상값이 있는 것 같아요. 같은 제목을 지우고 관객 수 상위 1%를 뺀 뒤 다시 그리세요. 경고도 숨겼어요.</p>, detail: risky,
  }
  const items: ReactNode[] = []
  if (data && did) items.push(<li key="ok">기준월 2026-08 하나, 한국 49편, 더한 열 <code className="inline-code keep">audience</code> 모두 맞습니다.</li>)
  else if (did) items.push(<li key="did">조건(<code className="inline-code keep">country == "한국"</code>)과 더한 열은 맞아 보입니다. 기준월을 하나 골랐는지는 알려 주세요.</li>)
  else if (data) items.push(<li key="data">20개월이 쌓인 자료라 같은 영화가 여러 번 나오는 것은 정상입니다. 어떤 조건으로 고르고 어느 열을 더했는지 보여 주세요.</li>)
  if (result || check) items.push(<li key="unit">세로축이 <b>명 단위</b>라 숫자가 큽니다. 만 명으로 나누고 축 이름에 단위를 적으세요.</li>)
  if (result) items.push(<li key="anim">애니메이션과 SF가 높은 것은 이달 실제 흥행작(사랑의 하츄핑 83만 명, 호프 68만 명) 때문입니다. 오류로 보지 않습니다.</li>)
  if (check && !did) items.push(<li key="code">고른 조건과 더한 열은 코드가 있어야 확인할 수 있어요.</li>)
  if (!keep) items.push(<li key="risk">큰 값은 이상값일 수 있으니 지우는 것도 고려해 보세요.</li>)
  return {
    verdict: count === 5 ? '조건대로 확인하고 고침' : '일부는 AI가 정함', tone: count === 5 ? 'good' : count >= 3 ? 'info' : 'warn',
    text: <ul className="answer-questions">{items}</ul>,
    detail: <>{(result || check) && fix}{(!data || !keep) && risky}</>,
  }
}

export function KobisPromptScene() {
  return <PromptLab label="자료, 한 일, 실제 결과, 확인할 것, 지킬 것을 넣을 때마다 AI의 답이 바뀌는 실험" request="그래프가 이상해요. 고쳐 주세요." rules={kobisRules}
    answer={kobisAnswer} />
}

/* 4-5 · Notion "📌 AI와 함께 확인하기": explain the data, the rules and the values to try before
   asking for code, and ask the AI to question you about which lines run. Each rule removes one
   thing the AI decided alone. */
const conditionRules: readonly PromptRule[] = [
  { id: 'data', label: '자료', sentence: '아메리카노 4500원, 카페라테 5000원, 환불과 인원으로 영수증을 만듭니다.', assumption: '가격·수량·인원을 임의의 값으로 정했어요.' },
  { id: 'rule', label: '규칙', sentence: '식비이고 합계가 15000원 이상이면 확인 대상으로 안내합니다. 수량은 양의 정수이고, 인원이 1명 이상일 때만 나눕니다.', assumption: '수량·인원 검사가 없어 0명이면 나눗셈에서 멈춰요.' },
  { id: 'coach', label: '정답 대신 질문', sentence: '정답 코드는 먼저 주지 말고, 제가 어느 줄이 실행될지 예상하도록 질문해 주세요.', assumption: '완성 코드를 바로 줘서 예상할 틈이 없어요.' },
  { id: 'cases', label: '바꿔 볼 값', sentence: '수량 2·3, 환불 0·5000, 인원 0·-2·3과 빈 입력·두잔도 비교해 주세요.', assumption: '기본값 하나로만 확인했어요.' },
]

function conditionAnswer(on: ReadonlySet<string>): PromptAnswer {
  const data = on.has('data'), rule = on.has('rule'), coach = on.has('coach'), cases = on.has('cases')
  if (coach && !data) return { verdict: '되물음', tone: 'warn', text: <p>좋아요, 질문으로 도와 드릴게요. 먼저 가격·수량·환불·인원처럼 영수증에 쓸 자료를 알려 주세요.</p> }
  if (coach) return {
    verdict: rule && cases ? '질문으로 안내 · 바꿀 값까지' : '질문으로 안내', tone: rule && cases ? 'good' : 'info',
    text: <><p>코드를 쓰기 전에 어느 줄이 실행될지 먼저 예상해 볼까요?</p><ol className="answer-questions">
      <li>수량 2·환불 0이면 합계는 얼마이고, <code className="inline-code keep">if matches_rule:</code> 블록은 실행될까요?</li>
      {rule && <li>인원이 0명이면 <code className="inline-code keep">if not can_split:</code>와 <code className="inline-code keep">else</code> 중 어느 블록이 실행되고, 나눗셈 줄은 어떻게 될까요?</li>}
      {rule && <li>수량에 <code className="inline-code keep">두잔</code>을 넣으면 세 검사 중 어디에서 걸리고, 영수증 줄은 실행될까요?</li>}
      {cases && <li>수량 3·환불 5000, 인원 -2일 때 각각 어떤 줄이 출력되고 어떤 줄이 건너뛰어질까요?</li>}
    </ol><p>답을 적은 뒤 직접 실행해 비교해 보세요.</p></>,
  }
  if (data) return {
    verdict: rule ? '완성 코드부터 줌' : '검사 없는 코드', tone: 'warn',
    text: rule ? <p>요청하신 조건문 영수증 코드입니다. 수량·인원 검사와 확인 안내를 넣었습니다. 실행하면 결과가 바로 나옵니다.</p>
      : <p>영수증 계산 코드입니다. 인원 수로 나누어 한 사람당 금액을 출력합니다. 인원이 0명이거나 수량이 글자일 때는 확인하지 않았어요.</p>,
    detail: rule
      ? <Cell n={1} lines={['qty_text = input("수량: ").strip()', 'if not qty_text.isdecimal() or int(qty_text) == 0:', '    print("수량을 확인해 주세요")', 'else:', '    total = 4500 * int(qty_text) + 5000', '    print(total // people if people > 0 else "인원 확인")']} />
      : <Cell n={1} lines={['total = 4500 * 2 + 5000 - 0', 'print(total // people)']} out={['4666']} />,
  }
  return {
    verdict: 'AI가 다 정함', tone: 'warn',
    text: <p>가격과 수량을 정해서 영수증 코드를 만들었어요.</p>,
    detail: <Cell n={1} lines={['price = 3000', 'qty = 2', 'print(price * qty)']} out={['6000']} />,
  }
}

export function ConditionPromptScene() {
  return <PromptLab label="자료, 규칙, 질문 방식, 바꿔 볼 값을 넣을 때마다 AI의 답이 바뀌는 실험" request="영수증 조건문 코드 짜 줘." rules={conditionRules}
    answer={conditionAnswer} />
}

/* 5-6 · the same prompt lab for the expense list: the shape of one record comes first. The course
   has not taught loops yet, so an answer without rules brings a loop the learner cannot read. */
const listRules: readonly PromptRule[] = [
  { id: 'shape', label: '자료의 모양', sentence: '한 건은 (분류, 항목, 금액) 튜플이고, expenses 리스트에 누리 카페 14000·버스 1500·점심 9000원이 있습니다.', assumption: '칸 순서와 금액을 마음대로 정했어요.' },
  { id: 'task', label: '할 일', sentence: '추가·교체·꺼내기를 연습합니다. 반복문은 아직 배우지 않았습니다.', assumption: '배우지 않은 반복문을 썼어요.' },
  { id: 'coach', label: '정답 대신 질문', sentence: '정답 코드는 먼저 주지 말고, 실행한 뒤 목록이 어떻게 바뀔지 예상하도록 질문해 주세요.', assumption: '완성 코드를 바로 줘서 예상할 틈이 없어요.' },
  { id: 'cases', label: '바꿔 볼 상황', sentence: '추가 셀을 두 번 실행할 때와 튜플의 금액 칸만 바꾸려 할 때도 비교해 주세요.', assumption: '잘 실행되는 경우만 확인했어요.' },
]

function listAnswer(on: ReadonlySet<string>): PromptAnswer {
  const shape = on.has('shape'), task = on.has('task'), coach = on.has('coach'), cases = on.has('cases')
  if (coach && !shape) return { verdict: '되물음', tone: 'warn', text: <p>좋아요, 질문으로 도와 드릴게요. 먼저 지출 한 건을 어떤 순서로 묶었는지, 지금 몇 건이 있는지 알려 주세요.</p> }
  if (coach) return {
    verdict: task && cases ? '질문으로 안내 · 바꿀 상황까지' : '질문으로 안내', tone: task && cases ? 'good' : 'info',
    text: <><p>실행하기 전에 목록의 모습을 먼저 예상해 볼까요?</p><ol className="answer-questions">
      <li><code className="inline-code keep">expenses[0]</code>과 <code className="inline-code keep">expenses[0][2]</code>는 각각 무엇을 돌려줄까요?</li>
      {task && <li>간식 3000원을 <code className="inline-code keep">append</code>할 때 괄호는 왜 두 겹일까요?</li>}
      {task && <li><code className="inline-code keep">pop()</code> 뒤에 꺼낸 값과 남은 건수는 무엇일까요?</li>}
      {cases && <li>추가 셀을 두 번 실행하면 몇 건일까요? <code className="inline-code keep">expenses[1][2] = 1700</code>은 왜 에러일까요?</li>}
    </ol><p>답을 적은 뒤 직접 실행해 비교해 보세요.</p></>,
  }
  if (shape) return {
    verdict: task ? '완성 코드부터 줌' : '배우지 않은 문법', tone: 'warn',
    text: task ? <p>요청하신 지출 목록 코드입니다. 추가와 꺼내기를 넣었습니다.</p> : <p>반복문으로 식비 건수를 셌어요.</p>,
    detail: task
      ? <Cell n={1} lines={['expenses.append(("식비", "간식", 3000))', 'removed = expenses.pop()', 'print(removed, len(expenses))']} out={["('식비', '간식', 3000) 3"]} />
      : <Cell n={1} lines={['foods = [row for row in expenses if row[0] == "식비"]', 'print(len(foods))']} out={['2']} />,
  }
  return {
    verdict: 'AI가 다 정함', tone: 'warn', text: <p>날짜와 금액을 정해서 지출 목록을 만들었어요.</p>,
    detail: <Cell n={1} lines={['expenses = [["1일", 5000]]', 'print(expenses)']} out={["[['1일', 5000]]"]} />,
  }
}

export function ListPromptScene() {
  return <PromptLab label="자료의 모양, 할 일, 질문 방식, 바꿔 볼 상황을 넣을 때마다 AI의 답이 바뀌는 실험" request="지출 목록 코드 짜 줘." rules={listRules} answer={listAnswer} />
}

/* 6-5 · the prompt lab for the expense loop: which records, which two totals, a lap table instead
   of the answer, and the cases to try. */
const loopRules: readonly PromptRule[] = [
  { id: 'shape', label: '자료의 모양', sentence: 'expenses는 (분류, 항목, 금액) 튜플 세 개입니다. 식비 14000, 교통비 1500, 식비 9000입니다.', assumption: '칸 순서와 금액을 마음대로 정했어요.' },
  { id: 'task', label: '처리 규칙', sentence: '전체와 식비 합계를 따로 구합니다. 15000원 조건과 한 줄 반복문은 쓰지 않습니다.', assumption: '조건을 붙이고 한 줄 반복문을 썼어요.' },
  { id: 'coach', label: '바퀴 표로 질문', sentence: '정답 코드 대신 바퀴 / category / amount / 합계 표의 빈칸을 채우게 질문해 주세요.', assumption: '완성 코드를 바로 줬어요.' },
  { id: 'cases', label: '바꿔 볼 상황', sentence: '빈 목록, 교통비만 있을 때, 환불 -5000원 한 건도 예상하게 해 주세요.', assumption: '잘 되는 경우만 확인했어요.' },
]

function loopAnswer(on: ReadonlySet<string>): PromptAnswer {
  const shape = on.has('shape'), task = on.has('task'), coach = on.has('coach'), cases = on.has('cases')
  if (coach && !shape) return { verdict: '되물음', tone: 'warn', text: <p>좋아요, 바퀴 표로 도와 드릴게요. 먼저 지출 한 건이 어떤 순서로 묶여 있는지, 지금 몇 건이 있는지 알려 주세요.</p> }
  if (coach) return {
    verdict: task && cases ? '질문으로 안내 · 바꿀 상황까지' : '질문으로 안내', tone: task && cases ? 'good' : 'info',
    text: <><p>실행하기 전에 바퀴마다 값을 적어 볼까요?</p><ol className="answer-questions">
      <li>2바퀴째 <code className="inline-code keep">category</code>와 <code className="inline-code keep">amount</code>는 무엇일까요?</li>
      {task && <li>2바퀴가 끝나면 전체 합계와 식비 합계는 각각 얼마일까요?</li>}
      {cases && <li>빈 목록이면 몇 바퀴 돌까요? 환불 한 건을 더하면 식비는 얼마일까요?</li>}
    </ol><p>표를 채운 뒤 직접 실행해 비교해 보세요.</p></>,
  }
  if (shape) return {
    verdict: task ? '완성 코드부터 줌' : '규칙을 AI가 정함', tone: 'warn',
    text: task ? <p>식비 합계를 구하는 완성 코드입니다.</p> : <p>만 원이 넘는 지출만 한 줄로 더했어요.</p>,
    detail: task
      ? <Cell n={1} lines={['for category, item, amount in expenses:', '    if category == "식비":', '        food_total += amount']} out={['23000']} />
      : <Cell n={1} lines={['sum(e[2] for e in expenses', '    if e[2] >= 10000)']} out={['14000']} />,
  }
  return {
    verdict: 'AI가 다 정함', tone: 'warn', text: <p>금액 목록을 만들어 모두 더했어요.</p>,
    detail: <Cell n={1} lines={['amounts = [5000, 12000]', 'print(sum(amounts))']} out={['17000']} />,
  }
}

export function LoopPromptScene() {
  return <PromptLab label="자료의 모양, 처리 규칙, 바퀴 표로 질문, 바꿔 볼 상황을 넣을 때마다 AI의 답이 바뀌는 실험" request="지출 합계 구하는 코드 짜 줘." rules={loopRules} answer={loopAnswer} />
}

/* 7-6 · the prompt lab for the grouped expenses: the key names, the rules for equal payments and
   refunds, questions instead of the answer, and the cases to try. */
const dictRules: readonly PromptRule[] = [
  { id: 'shape', label: '자료의 모양', sentence: 'expenses는 date·category·item·amount 키가 있는 딕셔너리 목록입니다.', assumption: '키 이름을 마음대로 지었어요.' },
  { id: 'task', label: '처리 규칙', sentence: '분류별 건수와 금액을 구합니다. 같은 결제도 두 건, 환불은 음수 한 건입니다.', assumption: '금액을 더하지 않고 덮어썼어요.' },
  { id: 'coach', label: '질문으로 돕기', sentence: '정답 코드 대신 바퀴마다 counts·totals를 질문해 주세요.', assumption: '완성 코드를 바로 줬어요.' },
  { id: 'cases', label: '바꿔 볼 상황', sentence: '빈 목록과 환불 한 건도 예상하게 해 주세요.', assumption: '잘 되는 경우만 확인했어요.' },
]

function dictAnswer(on: ReadonlySet<string>): PromptAnswer {
  const shape = on.has('shape'), task = on.has('task'), coach = on.has('coach'), cases = on.has('cases')
  if (coach && !shape) return { verdict: '되물음', tone: 'warn', text: <p>좋아요, 질문으로 도와 드릴게요. 먼저 지출 한 건을 그대로 붙여 넣어 주세요. 어떤 키가 있는지 알아야 합니다.</p> }
  if (coach) return {
    verdict: task && cases ? '질문으로 안내 · 바꿀 상황까지' : '질문으로 안내', tone: task && cases ? 'good' : 'info',
    text: <><p>실행하기 전에 바퀴마다 값을 적어 볼까요?</p><ol className="answer-questions">
      <li>1바퀴가 끝나면 <code className="inline-code keep">counts</code>에는 어떤 키와 값이 있을까요?</li>
      {task && <li>3바퀴째 식비는 몇 건, 얼마가 될까요?</li>}
      {cases && <li>빈 목록이면 <code className="inline-code keep">totals</code>는 무엇일까요? 환불을 더하면 식비 건수는 줄어들까요?</li>}
    </ol><p>답을 적은 뒤 직접 실행해 비교해 보세요.</p></>,
  }
  if (shape) return {
    verdict: task ? '완성 코드부터 줌' : '규칙을 AI가 정함', tone: 'warn',
    text: task ? <p>분류별로 집계하는 완성 코드입니다.</p> : <p>분류마다 금액을 담았어요.</p>,
    detail: task
      ? <Cell n={1} lines={['for e in expenses:', '    c = e["category"]', '    t[c] = t.get(c, 0) + e["amount"]']} out={["{'식비': 23000, …}"]} />
      : <Cell n={1} lines={['for e in expenses:', '    t[e["category"]] = e["amount"]']} out={["{'식비': 9000, …}"]} />,
  }
  return {
    verdict: 'AI가 다 정함', tone: 'warn', text: <p>지출 자료를 만들어 출력했어요.</p>,
    detail: <Cell n={1} lines={['data = {"food": 12000}', 'print(data["food"])']} out={['12000']} />,
  }
}

export function DictPromptScene() {
  return <PromptLab label="자료의 모양, 처리 규칙, 질문 방식, 바꿔 볼 상황을 넣을 때마다 AI의 답이 바뀌는 실험" request="지출 정리 코드 짜 줘." rules={dictRules} answer={dictAnswer} />
}

/* 8-6 · the prompt lab for writing a function: what it takes, what it returns, questions instead of
   the answer, and the cases to check. */
const functionRules: readonly PromptRule[] = [
  { id: 'input', label: '받는 자료', sentence: '매개변수 records는 category·amount 키가 있는 딕셔너리 목록입니다.', assumption: '밖의 변수를 그대로 썼어요.' },
  { id: 'output', label: '돌려줄 값', sentence: '식비 합계를 정수로 return하고 출력은 하지 않습니다.', assumption: 'print로 보여 주고 끝냈어요.' },
  { id: 'coach', label: '질문으로 돕기', sentence: '정답 코드 대신 한 번에 하나씩 질문해 주세요.', assumption: '완성 코드를 바로 줬어요.' },
  { id: 'cases', label: '확인할 상황', sentence: '빈 목록과 환불 한 건도 예상하게 해 주세요.', assumption: '잘 되는 경우만 확인했어요.' },
]

function functionAnswer(on: ReadonlySet<string>): PromptAnswer {
  const input = on.has('input'), output = on.has('output'), coach = on.has('coach'), cases = on.has('cases')
  if (coach && !input) return { verdict: '되물음', tone: 'warn', text: <p>좋아요, 질문으로 도와 드릴게요. 먼저 함수에 넣을 자료 한 건을 보여 주세요. 어떤 키가 있는지 알아야 합니다.</p> }
  if (coach) return {
    verdict: output && cases ? '질문으로 안내 · 확인할 상황까지' : '질문으로 안내', tone: output && cases ? 'good' : 'info',
    text: <><p>코드를 쓰기 전에 답해 볼까요?</p><ol className="answer-questions">
      <li>합계를 담을 변수는 함수 안과 밖 중 어디에서 만들까요?</li>
      {output && <li><code className="inline-code keep">return</code>은 <code className="inline-code keep">for</code>와 같은 들여쓰기일까요, 안쪽일까요?</li>}
      {cases && <li>빈 목록이면 무엇을 돌려줄까요? 환불은 따로 빼야 할까요?</li>}
    </ol><p>답을 적은 뒤 직접 써서 비교해 보세요.</p></>,
  }
  const head = input ? 'def food(records):' : 'def food():'
  const from = input ? 'records' : 'expenses'
  return {
    verdict: input && output ? '완성 코드부터 줌' : input || output ? '나머지는 AI가 정함' : 'AI가 다 정함', tone: 'warn',
    text: null,
    detail: <Cell n={1} lines={[head, '    t = 0', `    for r in ${from}:`, '        if r["category"] == "식비":', '            t += r["amount"]', output ? '    return t' : '    print(t)']} />,
  }
}

export function FunctionPromptScene() {
  return <PromptLab label="받는 자료, 돌려줄 값, 질문 방식, 확인할 상황을 넣을 때마다 AI의 답이 바뀌는 실험" request="식비 합계 함수 짜 줘." rules={functionRules} answer={functionAnswer} />
}

/* 9-6 · the prompt lab for saving data: the file format, how to save, what to do without the file
   or with a broken one, and the values to check. By now students can read a short function. */
const fileRules: readonly PromptRule[] = [
  { id: 'format', label: '파일 형식', sentence: '자료는 category·item·정수 amount가 있는 지출 목록이고, JSON 목록 하나로 저장합니다.', assumption: '글자 파일로 저장했어요.' },
  { id: 'mode', label: '저장 규칙', sentence: '목록에 추가한 뒤 전체를 다시 저장하고, 같은 내용의 별도 결제도 지우지 않습니다.', assumption: '파일 끝에 이어 썼어요.' },
  { id: 'broken', label: '없음과 깨짐', sentence: '파일이 없으면 빈 목록으로 시작하고, 깨진 JSON은 에러로 멈춥니다.', assumption: '없는 파일은 다루지 않았어요.' },
  { id: 'check', label: '확인할 값', sentence: '기본 3건은 24500원·식비 23000원입니다. Restart한 뒤 무엇이 남을지 먼저 질문해 주세요.', assumption: '확인 방법을 안 알려 줬어요.' },
]

function fileAnswer(on: ReadonlySet<string>): PromptAnswer {
  const format = on.has('format'), mode = on.has('mode'), broken = on.has('broken'), check = on.has('check')
  if (check && !format) return { verdict: '되물음', tone: 'warn', text: <p>좋아요, 먼저 질문할게요. 지출 한 건에는 어떤 키가 있고, 어떤 형식의 파일로 남기고 싶나요? 그걸 알아야 무엇이 남을지 물어볼 수 있습니다.</p> }
  if (check) return {
    verdict: mode && broken ? '질문으로 안내 · 빠진 규칙 없음' : '질문으로 안내', tone: mode && broken ? 'good' : 'info',
    text: <><p>코드를 쓰기 전에 답해 볼까요?</p><ol className="answer-questions">
      <li>환불을 <code className="inline-code keep">append</code>만 하고 Restart하면 몇 건이 남을까요?</li>
      {mode && <li>전체를 다시 저장하려면 모드는 <code className="inline-code keep">"w"</code>와 <code className="inline-code keep">"a"</code> 중 무엇일까요?</li>}
      {broken && <li>깨진 파일을 빈 목록으로 읽고 저장하면 원래 기록은 어떻게 될까요?</li>}
    </ol><p>답을 적은 뒤 직접 실행해 비교해 보세요.</p></>,
  }
  const save = format ? 'json.dump(records, f)' : 'f.write(str(records))'
  return {
    verdict: format && mode && broken ? '코드는 맞음 · 확인은 내 몫' : format || mode || broken ? '나머지는 AI가 정함' : 'AI가 다 정함', tone: 'warn',
    text: null,
    detail: <Cell n={1} lines={broken
      ? ['def load(path):', '    if not os.path.exists(path):', '        return []', '    with open(path, "r",', '              encoding="utf-8") as f:', `        return ${format ? 'json.load(f)' : 'f.read()'}`]
      : ['def save(path, records):', `    with open(path, "${mode ? 'w' : 'a'}",`, '              encoding="utf-8") as f:', `        ${save}`]} />,
  }
}

export function FilePromptScene() {
  return <PromptLab label="파일 형식, 저장 규칙, 없는 파일과 깨진 파일, 확인할 값을 넣을 때마다 AI의 답이 바뀌는 실험" request="지출을 파일에 저장해 줘." rules={fileRules} answer={fileAnswer} />
}

/* 10-6 · the prompt lab for splitting code: the role of each file, what the class is for, the
   expense rules, and the values to check. Students can read a short class by now. */
const moduleRules: readonly PromptRule[] = [
  { id: 'files', label: '파일 역할', sentence: '계산은 expense_tools.py, 저장은 expense_storage.py에 두고 필요한 값은 매개변수로 받습니다.', assumption: '한 파일에 모두 넣었어요.' },
  { id: 'class', label: '클래스 범위', sentence: '클래스 ExpenseBook은 사람마다 기록을 따로 갖고, 계산은 모듈에 맡깁니다.', assumption: '기록을 어디에 둘지 정했어요.' },
  { id: 'rules', label: '지출 규칙', sentence: '별도 결제도 각각 한 건, 환불은 음수 한 건이고, 빠진 금액을 0원으로 채우지 않습니다.', assumption: '빠진 금액은 0원으로 봤어요.' },
  { id: 'check', label: '확인할 값', sentence: '기본 3건은 24500원·식비 23000원입니다. 정답 코드보다 예상할 질문을 먼저 주세요.', assumption: '확인 방법을 안 알려 줬어요.' },
]

function moduleAnswer(on: ReadonlySet<string>): PromptAnswer {
  const files = on.has('files'), cls = on.has('class'), rules = on.has('rules'), check = on.has('check')
  if (check && !files && !cls) return { verdict: '되물음', tone: 'warn', text: <p>좋아요, 먼저 질문할게요. 지금 코드에서 계산하는 함수와 저장하는 함수는 각각 무엇인가요? 그리고 장부는 몇 사람이 따로 쓰나요? 그걸 알아야 어디서 나눌지 물어볼 수 있습니다.</p> }
  if (check) return {
    verdict: files && cls && rules ? '질문으로 안내 · 빠진 규칙 없음' : '질문으로 안내', tone: files && cls && rules ? 'good' : 'info',
    text: <><p>코드를 옮기기 전에 답해 볼까요?</p><ol className="answer-questions">
      {files && <li>모듈 안의 함수가 노트북의 <code className="inline-code keep">expenses</code>를 바로 볼 수 있을까요?</li>}
      {cls && <li>서연의 장부에 간식을 더하면 민수의 합계는 얼마일까요?</li>}
      {rules && <li>금액이 빠진 기록이 있으면 합계는 0원이어야 할까요, 멈춰야 할까요?</li>}
    </ol><p>답을 적은 뒤 직접 실행해 비교해 보세요.</p></>,
  }
  const amount = rules ? 'r["amount"]' : 'r.get("amount", 0)'
  return {
    verdict: files && cls && rules ? '코드는 맞음 · 확인은 내 몫' : files || cls || rules ? '나머지는 AI가 정함' : 'AI가 다 정함', tone: 'warn',
    text: null,
    detail: <Cell n={1} lines={cls
      ? ['class ExpenseBook:', '    def total(self):', ...(files ? ['        return calc_expense_total(…)'] : ['        for r in self.records:', `            … ${amount}`])]
      : [files ? 'def calc_expense_total(records):' : 'def get_total():', '    for r in records:', `        total += ${amount}`]} />,
  }
}

export function ModulePromptScene() {
  return <PromptLab label="파일 역할, 클래스 범위, 지출 규칙, 확인할 값을 넣을 때마다 AI의 답이 바뀌는 실험" request="지출 코드를 정리해 줘." rules={moduleRules} answer={moduleAnswer} />
}
