import type { ChapterScene } from './IntroLesson'
import type { HelpItem } from './help'
import type { Tree } from './pictures03'

/** One learner action, drawn as one fold of an expression: `from` is the expression with the part
    computed now wrapped in ⟦ ⟧, `to` is the same line with that part replaced by its value in ⟦ ⟧
    (⟦!Name⟧ for an error that stops the cell). `mark` and `shown` drive the folded notebook cell,
    `part` the numbered part of the comparison picture. */
export type Step = { act: string; from: string; to: string; note?: string; mark?: readonly number[]; shown?: number; part?: number }

export type Example = {
  label: string
  lines: readonly string[]
  out?: readonly string[]
  error?: string
  note?: string
  steps: readonly Step[]
  /** Calculation tree(s) for the 'tree' picture, folded one operator per press. */
  tree?: readonly Tree[]
}

export type ScenePicture = 'pizza' | 'piggy' | 'refund' | 'trap' | 'height' | 'boundary' | 'scale'
  | 'gates' | 'switch' | 'bag' | 'membership' | 'receipt' | 'prompt' | 'guide'
  | 'tree' | 'power' | 'zero' | 'stock' | 'types' | 'strcmp' | 'scan' | 'email' | 'gates19' | 'share' | 'pipeline' | 'pour'

export type OperatorScene = ChapterScene & {
  examples?: readonly Example[]
  picture?: ScenePicture
  exercise?: { question: string; steps: readonly string[] }
}

/** The numbered parts of each comparison picture, paired with the code they stand for. */
export const analogyParts = {
  piggy: [
    { thing: '빈 저금통', means: '변수 만들기', code: 'total = 0' },
    { thing: '돈 넣기', means: '더해서 다시 담기', code: '+=' },
    { thing: '돈 빼기', means: '빼서 다시 담기', code: '-=' },
    { thing: '들어 있는 돈', means: '지금 값', code: 'print(total)' },
  ],
  height: [
    { thing: '재는 키', means: '비교할 값', code: 'total' },
    { thing: '기준선', means: '기준값', code: '15000' },
    { thing: '재 보기', means: '비교 연산자', code: '>=' },
    { thing: '탈 수 있나', means: 'bool 결과', code: 'True / False' },
  ],
  scale: [
    { thing: '상자에 담기', means: '대입', code: 'total = 15000' },
    { thing: '저울에 올리기', means: '같은지 비교', code: '==' },
    { thing: '저울의 답', means: 'bool 결과', code: 'True / False' },
  ],
  gates: [
    { thing: '첫째 문지기', means: '첫 질문의 답', code: 'is_food' },
    { thing: '둘째 문지기', means: '둘째 질문의 답', code: 'is_high_amount' },
    { thing: '문 통과', means: '묶은 결과', code: 'and / or' },
  ],
  gates19: [
    { thing: '첫째 문지기', means: '나이 질문의 답', code: 'age >= 19' },
    { thing: '둘째 문지기', means: '로그인 값', code: 'is_login' },
    { thing: '문 통과', means: '묶은 결과', code: 'can_order' },
  ],
  switch: [
    { thing: '스위치 상태', means: 'bool 값', code: 'is_refund' },
    { thing: '뒤집기', means: '논리 연산자', code: 'not' },
    { thing: '뒤집은 상태', means: '새 bool 값', code: 'not is_refund' },
  ],
  bag: [
    { thing: '가방', means: '찾을 곳', code: 'shop_name' },
    { thing: '찾는 물건', means: '찾을 글자', code: '"카페"' },
    { thing: '안을 살피기', means: '포함 여부 연산자', code: 'in' },
    { thing: '들어 있나', means: 'bool 결과', code: 'True / False' },
  ],
} as const

/** An example that runs in one press: one fold from the whole expression to its value or error. */
const once = (label: string, lines: readonly string[], from: string, to: string, note: string, result: Pick<Example, 'out' | 'error'>): Example =>
  ({ label, lines, ...result, steps: [{ act: '실행', from, to, note, mark: [lines.length - 1], shown: result.out?.length }] })

const py = (value: boolean) => value ? 'True' : 'False'
const op = (sign: string, l: Tree, r: Tree, v: string, bad?: boolean): Tree => ({ op: sign, l, r, v, bad })
const t = (text: string, sub?: string, bad?: boolean): Tree => ({ t: text, sub, bad })

const receiptLines = [
  'americano_price = 4500',
  'americano_qty = 2',
  'latte_price = 5000',
  'latte_qty = 1',
  'refund = 0',
  'amount = americano_price * americano_qty + latte_price * latte_qty',
  'total = amount - refund',
  'print(f"환불 후 합계: {total}원")',
]

const longTotal = ['total = 0', 'total = total + 4500 * 2', 'total = total + 5000', 'total = total - 0', 'print(total)']
const shortTotal = ['total = 0', 'total += 4500 * 2', 'total += 5000', 'refund = 0', 'total -= refund', 'print(f"환불 후 합계: {total}원")']

const totalSteps = (long: boolean): Step[] => [
  { act: '저금통 비우기', from: 'total = ⟦0⟧', to: 'total: ⟦0⟧', note: '빈 저금통에서 시작', mark: [0], part: 0 },
  { act: '9,000원 넣기', from: long ? 'total = ⟦total + 4500 * 2⟧' : 'total ⟦+= 4500 * 2⟧', to: 'total: ⟦9000⟧', note: '지금 값 0 + 9000 → 다시 담기', mark: [1], part: 1 },
  { act: '5,000원 넣기', from: long ? 'total = ⟦total + 5000⟧' : 'total ⟦+= 5000⟧', to: 'total: ⟦14000⟧', note: '지금 값 9000 + 5000 → 다시 담기', mark: [2], part: 1 },
  { act: '환불 0원 빼기', from: long ? 'total = ⟦total - 0⟧' : 'total ⟦-= refund⟧', to: 'total: ⟦14000⟧', note: long ? '14000 - 0 → 다시 담기' : 'refund는 0 · 14000 - 0 → 다시 담기', mark: long ? [3] : [3, 4], part: 2 },
  { act: '합계 출력', from: long ? '⟦print(total)⟧' : '⟦f"환불 후 합계: {total}원"⟧', to: long ? '⟦14000⟧' : '⟦환불 후 합계: 14000원⟧', note: '저금통에 든 돈을 꺼내 봅니다', mark: [long ? 4 : 5], part: 3, shown: 1 },
]

export const operatorScenes: readonly (readonly OperatorScene[])[] = [
  [
    {
      label: '영수증부터', title: '영수증의 금액을 계산해요', aim: '산술 연산자로 합계 구하기',
      paragraphs: ['`+`, `-`, `*`, `/`는 더하기·빼기·곱하기·나누기를 하는 **산술 연산자**입니다. 곱하기는 더하기·빼기보다 먼저 계산합니다.', '강의 02의 누리 카페 영수증 식에 변수 대신 담긴 값을 넣었습니다. 버튼을 누를 때마다 상자 친 부분이 값으로 접힙니다. 누르기 전에 합계를 예상해 보세요.'],
      takeaway: '곱하기로 메뉴별 금액을 구하고, 더하고 빼서 합계를 구합니다.',
      picture: 'tree',
      examples: [{
        label: '기본 영수증', lines: receiptLines, out: ['환불 후 합계: 14000원'],
        tree: [op('-', op('+', op('*', t('4500', '아메리카노'), t('2', '잔'), '9000'), op('*', t('5000', '카페라테'), t('1', '잔'), '5000'), '14000'), t('0', '환불'), '14000')],
        steps: [
          { act: '아메리카노 금액', from: '⟦4500 * 2⟧ + 5000 * 1 - 0', to: '⟦9000⟧ + 5000 * 1 - 0', note: '곱하기는 더하기보다 먼저', mark: [5] },
          { act: '카페라테 금액', from: '9000 + ⟦5000 * 1⟧ - 0', to: '9000 + ⟦5000⟧ - 0', note: '남은 곱하기 먼저', mark: [5] },
          { act: '더하기', from: '⟦9000 + 5000⟧ - 0', to: '⟦14000⟧ - 0', note: '이제 왼쪽부터 차례로', mark: [5] },
          { act: '환불 빼기', from: '⟦14000 - 0⟧', to: '⟦14000⟧', note: '출력: 환불 후 합계: 14000원', mark: [6, 7], shown: 1 },
        ],
      }],
    },
    {
      label: '몫과 나머지', title: '세 사람이 똑같이 나누면?', aim: '몫과 나머지 구분',
      paragraphs: ['`//`는 나눈 **몫**을, `%`는 나누고 남은 **나머지**를 구합니다. `/`는 소수점까지 나누고, 정수끼리 나누어 떨어져도 결과가 `float`입니다.', '피자 7조각을 세 명이 똑같이 나누면 2조각씩 받고 1조각이 남습니다. 몫은 똑같이 나눈 양, 나머지는 남은 양입니다.', '`%`는 퍼센트가 아니라 나머지입니다. 10% 계산은 `amount * 0.1`처럼 0.1을 곱합니다.'],
      takeaway: '14,000원을 세 명이 나누면 4,666원씩이고 2원이 남습니다. 남은 2원을 누가 낼지는 따로 정하는 규칙입니다.',
      picture: 'pizza',
      exercise: { question: '실습 1 · 페이지와 시간은 어떻게 나눌까요?', steps: ['글 23개를 10개씩 보여 줄 때 꽉 찬 페이지 수와 남는 글 수를 구합니다. 전체 페이지 수(3)와 꽉 찬 페이지 수(2)는 다릅니다.', '135분을 `2 시간 15 분`으로 출력합니다.', '글을 20개, 시간을 120분으로 바꾸면 나머지가 왜 0인지 설명합니다.'] },
    },
    {
      label: '계산 순서', title: '무엇을 먼저 계산할까요?', aim: '괄호와 계산 순서',
      paragraphs: ['곱하기·나누기 계열(`*`, `/`, `//`, `%`)은 더하기·빼기보다 먼저 계산합니다. 괄호가 있으면 괄호 안부터 계산합니다.', '영수증의 두 식은 처리 규칙 자체가 다릅니다. 괄호를 넣을 때는 원하는 계산 순서인지 확인합니다.'],
      takeaway: '괄호의 위치가 바뀌면 먼저 계산하는 부분과 결과가 달라집니다.',
      picture: 'tree',
      examples: [
        { label: '영수증 식', lines: ['print(4500 * 2 + 5000 - 5000)'], out: ['9000'], tree: [op('-', op('+', op('*', t('4500'), t('2'), '9000'), t('5000'), '14000'), t('5000'), '9000')], steps: [
          { act: '곱하기 먼저', from: '⟦4500 * 2⟧ + 5000 - 5000', to: '⟦9000⟧ + 5000 - 5000', note: '곱하기는 더하기보다 먼저', mark: [0] },
          { act: '왼쪽부터 더하기', from: '⟦9000 + 5000⟧ - 5000', to: '⟦14000⟧ - 5000', note: '더하기·빼기는 왼쪽부터', mark: [0] },
          { act: '빼기', from: '⟦14000 - 5000⟧', to: '⟦9000⟧', note: '값 하나가 남으면 출력', mark: [0], shown: 1 },
        ] },
        { label: '괄호 영수증', lines: ['print(4500 * (2 + 1))'], out: ['13500'], tree: [op('*', t('4500'), op('+', t('2'), t('1'), '3'), '13500')], steps: [
          { act: '괄호 먼저', from: '4500 * ⟦(2 + 1)⟧', to: '4500 * ⟦3⟧', note: '괄호 안을 가장 먼저', mark: [0] },
          { act: '곱하기', from: '⟦4500 * 3⟧', to: '⟦13500⟧', note: '아메리카노 3잔 값', mark: [0], shown: 1 },
        ] },
        { label: '곱셈 먼저', lines: ['print(10 - 2 * 3)'], out: ['4'], tree: [op('-', t('10'), op('*', t('2'), t('3'), '6'), '4')], steps: [
          { act: '곱하기 먼저', from: '10 - ⟦2 * 3⟧', to: '10 - ⟦6⟧', note: '곱하기는 빼기보다 먼저', mark: [0] },
          { act: '빼기', from: '⟦10 - 6⟧', to: '⟦4⟧', mark: [0], shown: 1 },
        ] },
        { label: '괄호 먼저', lines: ['print((10 - 2) * 3)'], out: ['24'], tree: [op('*', op('-', t('10'), t('2'), '8'), t('3'), '24')], steps: [
          { act: '괄호 먼저', from: '⟦(10 - 2)⟧ * 3', to: '⟦8⟧ * 3', note: '괄호 안을 가장 먼저', mark: [0] },
          { act: '곱하기', from: '⟦8 * 3⟧', to: '⟦24⟧', mark: [0], shown: 1 },
        ] },
      ],
    },
    {
      label: '거듭제곱', title: '같은 수를 여러 번 곱해요', aim: '거듭제곱 연산자',
      paragraphs: ['`**`는 같은 수를 여러 번 곱하는 거듭제곱입니다. `2 ** 3`은 `2 × 2 × 2`입니다.', '거듭제곱은 곱하기보다 먼저 계산합니다. 순서표를 외우기보다 괄호로 의도를 드러냅니다.'],
      takeaway: '`2 ** 3`은 8, `10 ** 6`은 1000000입니다.',
      picture: 'power',
      examples: [{ label: '거듭제곱', lines: ['print(2 ** 3)', 'print(10 ** 6)'], out: ['8', '1000000'], steps: [
        { act: '2 ** 3 계산', from: '⟦2 ** 3⟧', to: '⟦8⟧', note: '2 × 2 × 2', mark: [0], shown: 1 },
        { act: '10 ** 6 계산', from: '⟦10 ** 6⟧', to: '⟦1000000⟧', note: '10을 6번 곱하기 · 백만', mark: [1], shown: 2 },
      ] }],
    },
    {
      label: '0으로 나누면', title: '어디에서 멈출까요?', aim: 'ZeroDivisionError 읽기',
      paragraphs: ['`/`, `//`, `%`에서 나누는 수가 0이면 `ZeroDivisionError`가 납니다.', '에러는 맨 아래 줄에서 종류를 보고, 줄 번호로 문제 줄을 찾습니다. 실습 노트북에서는 에러 셀을 한 칸씩 실행합니다.'],
      takeaway: '나누기 전에 나누는 값이 0인지 확인합니다. 0일 때 다르게 실행하는 방법은 강의 04에서 배웁니다.',
      picture: 'zero',
      examples: [
        once('/', ['print(14000 / 0)'], '⟦14000 / 0⟧', '⟦!ZeroDivisionError⟧', 'division by zero · 값이 나오지 않고 멈춥니다', { error: 'ZeroDivisionError: division by zero' }),
        once('//', ['print(14000 // 0)'], '⟦14000 // 0⟧', '⟦!ZeroDivisionError⟧', 'integer division or modulo by zero', { error: 'ZeroDivisionError: integer division or modulo by zero' }),
        once('%', ['print(14000 % 0)'], '⟦14000 % 0⟧', '⟦!ZeroDivisionError⟧', 'integer modulo by zero', { error: 'ZeroDivisionError: integer modulo by zero' }),
      ],
    },
  ],
  [
    {
      label: '다시 담기', title: '지금 값에 더해 다시 담아요', aim: '복합 대입의 뜻과 저금통 비유',
      paragraphs: ['**복합 대입 연산자**는 변수의 지금 값에 계산을 적용하고, 그 결과를 같은 변수에 다시 담는 기호입니다. `total += 5000`은 `total = total + 5000`을 줄여 쓴 것입니다.', '저금통에 돈을 넣으면 들어 있던 돈에 새 돈이 더해집니다. `total`이라는 저금통에 메뉴 금액을 차례로 넣는다고 생각합니다.', '두 방식으로 써도 결과는 같습니다. 버튼으로 바꿔 비교해 보세요.'],
      takeaway: '다시 실행해도 같은 값에서 시작하도록 `total = 0`을 함께 둡니다.',
      picture: 'piggy',
      examples: [
        { label: '길게 쓰기', lines: longTotal, out: ['14000'], steps: totalSteps(true) },
        { label: '줄여 쓰기', lines: shortTotal, out: ['환불 후 합계: 14000원'], steps: totalSteps(false) },
      ],
    },
    {
      label: '환불 반영', title: '합계에서 환불을 빼요', aim: '합계 누적과 환불',
      paragraphs: ['아메리카노가 세 잔이면 환불 전 합계는 18,500원입니다.', '`-=`로 환불 금액을 뺀 뒤 결과를 같은 `total`에 담습니다. 환불이 0원이면 합계는 그대로입니다.'],
      takeaway: '환불액만 바꾸면 앞에서 더한 메뉴 금액은 그대로입니다.',
      picture: 'refund',
      examples: [5000, 0].map(refund => ({
        label: refund ? '5,000원 환불' : '환불 없음',
        lines: ['americano_price = 4500', 'americano_qty = 3', 'latte_price = 5000', 'latte_qty = 1', `refund = ${refund}`, 'total = 0',
          'total += americano_price * americano_qty', 'total += latte_price * latte_qty', 'total -= refund', 'print(f"환불 후 합계: {total}원")'],
        out: [`환불 후 합계: ${18500 - refund}원`],
        steps: [
          { act: '아메리카노 넣기', from: 'total ⟦+= 4500 * 3⟧', to: 'total: ⟦13500⟧', note: '0 + 13500', mark: [6] },
          { act: '카페라테 넣기', from: 'total ⟦+= 5000 * 1⟧', to: 'total: ⟦18500⟧', note: '13500 + 5000', mark: [7] },
          { act: `환불 ${refund ? '5,000' : '0'}원 빼기`, from: `total ⟦-= ${refund}⟧`, to: `total: ⟦${18500 - refund}⟧`, note: `18500 - ${refund}`, mark: [8] },
          { act: '합계 출력', from: '⟦f"환불 후 합계: {total}원"⟧', to: `⟦환불 후 합계: ${18500 - refund}원⟧`, mark: [9], shown: 1 },
        ],
      })),
      exercise: { question: '실습 2 · 환불이 0원이면?', steps: ['가격·수량·환불을 변수에 담고 `+=`와 `-=`로 합계를 작성합니다. 결과는 `환불 후 합계: 13500원`입니다.', '환불을 5,000원에서 0원으로 바꾸기 전에 합계를 예상하고, 어떤 줄이 합계를 바꿨는지 설명합니다.'] },
    },
    {
      label: '=+ 함정', title: '에러 없이 값이 달라져요', aim: '+=와 =+의 차이',
      paragraphs: ['`total =+ 5000`은 에러가 나지 않습니다. `=+ 5000`은 양수 `5000`을 새로 담으라는 뜻이어서 들어 있던 9,000원이 사라집니다.', '`+=`는 기존 값에 더한 뒤 다시 담습니다. 기호의 순서가 바뀌면 다른 일을 합니다.'],
      takeaway: '에러가 없어도 출력이 예상과 같은지 확인합니다.',
      picture: 'trap',
      examples: [
        { label: '=+', lines: ['total = 9000', 'total =+ 5000', 'print(total)'], out: ['5000'], note: '양수 5000을 새로 담았습니다. 9,000원은 사라졌습니다.', steps: [
          { act: '9,000원 담기', from: 'total = ⟦9000⟧', to: 'total: ⟦9000⟧', mark: [0] },
          { act: '=+ 실행', from: 'total = ⟦+5000⟧', to: 'total: ⟦5000⟧', note: '+5000은 양수 5000 · 새로 담기', mark: [1] },
          { act: '출력', from: '⟦print(total)⟧', to: '⟦5000⟧', note: '14000을 예상했다면 기호를 확인합니다', mark: [2], shown: 1 },
        ] },
        { label: '+=', lines: ['total = 9000', 'total += 5000', 'print(total)'], out: ['14000'], note: '9,000원에 5,000원을 더하고 다시 담았습니다.', steps: [
          { act: '9,000원 담기', from: 'total = ⟦9000⟧', to: 'total: ⟦9000⟧', mark: [0] },
          { act: '+= 실행', from: 'total ⟦+= 5000⟧', to: 'total: ⟦14000⟧', note: '9000 + 5000 → 다시 담기', mark: [1] },
          { act: '출력', from: '⟦print(total)⟧', to: '⟦14000⟧', mark: [2], shown: 1 },
        ] },
      ],
    },
    {
      label: '다른 값에 쓰기', title: '재고를 줄이고 문장을 이어요', aim: '자료형에 따른 복합 대입',
      paragraphs: ['정수에 `-=`를 쓰면 빼서 다시 담고, 문자열에 `+=`를 쓰면 글자를 이어 붙여 다시 담습니다.', '같은 `+=`라도 값의 자료형에 따라 하는 일이 다릅니다. 강의 02의 `+`와 같은 규칙입니다.'],
      takeaway: '자료형을 먼저 보고 어떤 계산이 적용되는지 읽습니다.',
      picture: 'stock',
      examples: [
        { label: '재고', lines: ['stock = 10', 'stock -= 1', 'print(f"남은 재고: {stock}")'], out: ['남은 재고: 9'], steps: [
          { act: '-= 실행', from: 'stock ⟦-= 1⟧', to: 'stock: ⟦9⟧', note: '지금 값 10 - 1 → 다시 담기', mark: [0, 1] },
          { act: '출력', from: '⟦f"남은 재고: {stock}"⟧', to: '⟦남은 재고: 9⟧', mark: [2], shown: 1 },
        ] },
        { label: '인사말', lines: ['message = "안녕"', 'message += "하세요"', 'print(message)'], out: ['안녕하세요'], steps: [
          { act: '+= 실행', from: 'message ⟦+= "하세요"⟧', to: 'message: ⟦"안녕하세요"⟧', note: '문자열은 이어 붙여 다시 담기', mark: [0, 1] },
          { act: '출력', from: '⟦print(message)⟧', to: '⟦안녕하세요⟧', mark: [2], shown: 1 },
        ] },
      ],
    },
  ],
  [
    {
      label: '기준과 비교', title: '합계가 기준 이상인가요?', aim: '비교의 뜻과 bool 결과',
      paragraphs: ['**비교 연산자**는 두 값을 비교해 `True` 또는 `False`를 돌려주는 연산자입니다. 결과의 자료형은 `bool`이고, 변수에 담을 수 있습니다.', '놀이공원의 키 재기 막대처럼 값이 기준을 넘는지 묻습니다. “합계가 15,000원 이상인가?”는 이번 실습을 위해 정한 규칙입니다.'],
      takeaway: '비교 결과도 값입니다. 변수에 담아 다시 쓸 수 있습니다.',
      picture: 'height',
      examples: [{
        label: '기준 비교', lines: ['total = 14000', 'is_high_amount = total >= 15000', 'print(is_high_amount)', 'print(type(is_high_amount))'], out: ['False', "<class 'bool'>"],
        steps: [
          { act: '합계 담기', from: 'total = ⟦14000⟧', to: 'total: ⟦14000⟧', mark: [0], part: 0 },
          { act: '기준과 비교', from: 'is_high_amount = ⟦14000 >= 15000⟧', to: 'is_high_amount: ⟦False⟧', note: '14000은 15000보다 작음', mark: [1], part: 2 },
          { act: '결과 출력', from: '⟦print(is_high_amount)⟧', to: '⟦False⟧', mark: [2], part: 3, shown: 1 },
          { act: '자료형 확인', from: '⟦type(is_high_amount)⟧', to: "⟦<class 'bool'>⟧", note: '비교 결과는 bool', mark: [3], part: 3, shown: 2 },
        ],
      }],
    },
    {
      label: '경계값', title: '기준과 같으면 어떻게 될까요?', aim: '이상·초과·이하·미만의 경계',
      paragraphs: ['비교 기호는 여섯 개입니다. `==` 같다, `!=` 다르다, `>` 크다, `<` 작다, `>=` 크거나 같다, `<=` 작거나 같다를 묻습니다.', '이상·이하(`>=`, `<=`)는 기준값을 포함하고, 초과·미만(`>`, `<`)은 포함하지 않습니다. 채운 점은 포함, 빈 점은 제외입니다.', '기호를 고른 뒤 기준 바로 아래·같은 값·바로 위를 차례로 재 보세요.'],
      takeaway: '15,000원은 “이상”에 포함되고 “초과”에는 포함되지 않습니다.',
      picture: 'boundary',
      exercise: { question: '실습 3 · 비교 기호 여섯 개로 바꾸면?', steps: ['`total = 15000`에서 `==`, `!=`, `>`, `<`, `>=`, `<=`의 결과를 순서대로 예상합니다. 답은 `True`, `False`, `False`, `False`, `True`, `True`입니다.', '같은 원리를 나이에 적용합니다. `age = 19`에서 `age >= 19`는 `True`, `age > 19`는 `False`입니다.'] },
    },
    {
      label: '=와 ==', title: '담기와 묻기를 구분해요', aim: '대입과 같음 비교',
      paragraphs: ['`=`는 오른쪽 값을 왼쪽 변수에 담는 대입이고, `==`는 두 값이 같은지 묻는 비교입니다. `!=`는 다른지 묻습니다.', '`=`는 상자에 담기, `==`는 저울에 올려 비교하기입니다.', '`print(total = 15000)`의 `=`는 비교가 아닙니다. `print()`에 `total`이라는 이름으로 값을 전달하는 다른 문법으로 읽혀 `TypeError`가 납니다.'],
      takeaway: '값을 담을 때는 `=`, 같은지 물을 때는 `==`를 씁니다.',
      picture: 'scale',
      examples: [
        ...(['==', '!='] as const).map(sign => ({
          label: sign === '==' ? '== 같다' : '!= 다르다',
          lines: ['total = 15000', `print(total ${sign} 15000)`, `print(total ${sign} 14000)`], out: sign === '==' ? ['True', 'False'] : ['False', 'True'],
          steps: [
            { act: '상자에 담기', from: 'total = ⟦15000⟧', to: 'total: ⟦15000⟧', note: '= 는 담기', mark: [0], part: 0 },
            { act: '15000과 비교', from: `⟦15000 ${sign} 15000⟧`, to: `⟦${py(sign === '==')}⟧`, note: `${sign} 는 ${sign === '==' ? '같은지' : '다른지'} 묻기`, mark: [1], part: 1, shown: 1 },
            { act: '14000과 비교', from: `⟦15000 ${sign} 14000⟧`, to: `⟦${py(sign !== '==')}⟧`, mark: [2], part: 2, shown: 2 },
          ],
        })),
        once('= 하나', ['print(total = 15000)'], 'print(⟦total = 15000⟧)', '⟦!TypeError⟧', 'print()에 total이라는 이름의 값을 넘긴 것으로 읽힘', { error: "TypeError: print() got an unexpected keyword argument 'total'" }),
      ],
    },
    {
      label: '자료형', title: '금액의 모양이 같아 보여요', aim: '문자열과 정수 비교',
      paragraphs: ['따옴표가 있는 `"15000"`은 문자열이고 `15000`은 정수입니다. 같은 모양의 숫자라도 자료형이 다르면 같지 않습니다.', '`input()` 결과도 문자열이므로 금액을 비교하려면 먼저 `int()`로 바꿉니다. 숫자가 아닌 글자는 바꿀 수 없습니다(`ValueError`).'],
      takeaway: '비교에 쓰는 두 값의 자료형을 먼저 확인합니다.',
      picture: 'types',
      examples: [
        once('같은가', ['print("15000" == 15000)'], '⟦"15000" == 15000⟧', '⟦False⟧', '문자열과 정수는 다른 값', { out: ['False'] }),
        once('크기는', ['print("15000" >= 15000)'], '⟦"15000" >= 15000⟧', '⟦!TypeError⟧', '문자열과 정수는 크기를 비교할 수 없음', { error: "TypeError: '>=' not supported between instances of 'str' and 'int'" }),
        { label: '정수로 바꿔', lines: ['print(int("15000") == 15000)'], out: ['True'], steps: [
          { act: 'int()로 바꾸기', from: '⟦int("15000")⟧ == 15000', to: '⟦15000⟧ == 15000', note: '문자열을 정수로', mark: [0] },
          { act: '같은지 비교', from: '⟦15000 == 15000⟧', to: '⟦True⟧', note: '이제 둘 다 정수', mark: [0], shown: 1 },
        ] },
        once('글자는', ['print(int("금액 미입력"))'], '⟦int("금액 미입력")⟧', '⟦!ValueError⟧', '숫자가 아닌 글자는 정수로 바꿀 수 없음', { error: "ValueError: invalid literal for int() with base 10: '금액 미입력'" }),
      ],
    },
    {
      label: '문자열', title: '글자가 같은지 물어요', aim: '문자열의 같은 값 비교',
      paragraphs: ['문자열도 `==`, `!=`로 비교합니다. 글자가 하나라도 다르면 같지 않습니다.', '파이썬은 대문자와 소문자를 다른 글자로 봅니다. 이메일을 소문자로 맞춰 비교하는 것은 이번 실습에서 정한 규칙이며, 실제 서비스의 처리 정책과는 구분합니다.'],
      takeaway: '`==`는 문자열 전체가 글자 하나까지 같은지 묻습니다.',
      picture: 'strcmp',
      examples: [
        { label: '분류', lines: ['category = "식비"', 'print(category == "식비")', 'print(category != "교통비")'], out: ['True', 'True'], steps: [
          { act: '식비와 같은가', from: '⟦"식비" == "식비"⟧', to: '⟦True⟧', note: 'category에 담긴 값은 "식비"', mark: [1], shown: 1 },
          { act: '교통비와 다른가', from: '⟦"식비" != "교통비"⟧', to: '⟦True⟧', note: '다른지 물었으므로 True', mark: [2], shown: 2 },
        ] },
        { label: '이메일', lines: ['saved = "nuri@example.com"', 'typed = "Nuri@Example.COM"', 'print(saved == typed)', 'print(saved == typed.lower())'], out: ['False', 'True'], steps: [
          { act: '그대로 비교', from: '⟦"nuri@example.com" == "Nuri@Example.COM"⟧', to: '⟦False⟧', note: '대문자와 소문자는 다른 글자', mark: [2], shown: 1 },
          { act: '소문자로 바꾸기', from: '"nuri@example.com" == ⟦"Nuri@Example.COM".lower()⟧', to: '"nuri@example.com" == ⟦"nuri@example.com"⟧', note: 'lower()는 소문자로 바꾼 새 값', mark: [3] },
          { act: '다시 비교', from: '⟦"nuri@example.com" == "nuri@example.com"⟧', to: '⟦True⟧', mark: [3], shown: 2 },
        ] },
      ],
    },
  ],
  [
    {
      label: '질문 둘', title: '질문을 하나씩 확인해요', aim: '비교 두 개의 결과',
      paragraphs: ['규칙을 “식비이면서 합계가 15,000원 이상인가?”로 정합니다. 이 규칙에는 질문이 두 개 들어 있습니다.', '두 질문의 답을 먼저 따로 구합니다. 버튼을 누르기 전에 각 답을 예상해 보세요.'],
      takeaway: '각 질문의 답을 알면 묶었을 때의 답도 설명할 수 있습니다.',
      picture: 'tree',
      examples: [{
        label: '질문 둘',
        tree: [op('==', t('"식비"', 'category'), t('"식비"'), 'True'), op('>=', t('14000', 'total'), t('15000'), 'False')], lines: ['category = "식비"', 'total = 14000', 'is_food = category == "식비"', 'is_high_amount = total >= 15000', 'print(is_food)', 'print(is_high_amount)'], out: ['True', 'False'],
        steps: [
          { act: '식비인가?', from: 'is_food = ⟦"식비" == "식비"⟧', to: 'is_food: ⟦True⟧', mark: [2], shown: 1 },
          { act: '15,000원 이상인가?', from: 'is_high_amount = ⟦14000 >= 15000⟧', to: 'is_high_amount: ⟦False⟧', mark: [3], shown: 2 },
        ],
      }],
    },
    {
      label: 'and와 or', title: '둘 다 필요한가요, 하나면 되나요?', aim: 'and와 or 비교',
      paragraphs: ['**논리 연산자**는 `True`·`False` 값을 묶거나 뒤집어 하나의 `True`·`False`를 만듭니다. `and`는 모두 `True`일 때만, `or`는 하나 이상 `True`이면 `True`입니다.', '`and`는 문지기 두 명을 차례로 모두 통과해야 열리는 문입니다. `or`는 문지기가 지키는 길 두 개 중 하나만 통과해도 열리는 문입니다.', '둘 다 `True`이면 `and`와 `or` 모두 `True`입니다. `or`는 결과를 뒤집는 연산이 아닙니다.'],
      takeaway: '같은 두 답이라도 묶는 규칙에 따라 전체 결과가 달라집니다.',
      picture: 'gates',
      examples: (['and', 'or'] as const).map(kind => ({
        label: kind === 'and' ? 'and · 모두' : 'or · 하나 이상',
        lines: ['is_food = True', 'is_high_amount = False', `print(is_food ${kind} is_high_amount)`],
        out: [py(kind === 'or')],
        steps: [
          { act: '첫째 문지기', from: `⟦is_food⟧ ${kind} is_high_amount`, to: `⟦True⟧ ${kind} is_high_amount`, note: '첫째 질문의 답', mark: [0], part: 0 },
          { act: '둘째 문지기', from: `True ${kind} ⟦is_high_amount⟧`, to: `True ${kind} ⟦False⟧`, note: '둘째 질문의 답', mark: [1], part: 1 },
          { act: `${kind}로 묶기`, from: `⟦True ${kind} False⟧`, to: `⟦${py(kind === 'or')}⟧`, note: kind === 'and' ? '하나가 False라 문이 닫힘' : '하나가 True라 문이 열림', mark: [2], part: 2, shown: 1 },
        ],
      })),
      exercise: { question: '실습 4 · 어떤 질문의 답이 바뀔까요?', steps: ['18,500원 식비에서 두 질문을 `and`로 묶어 `matches_rule`에 담고 결과를 예상합니다. 출력은 `True True True`입니다.', '금액만 14,000원으로 바꾸면 `True False False`, 금액을 되돌리고 분류만 교통비로 바꾸면 `False True False`입니다.', '`and`를 `or`로 바꾸면 규칙이 어떻게 달라지는지 말합니다.'] },
    },
    {
      label: 'not', title: '참과 거짓을 뒤집어요', aim: 'not으로 결과 뒤집기',
      paragraphs: ['`not`은 `True`를 `False`로, `False`를 `True`로 뒤집는 논리 연산자입니다.', '스위치를 반대쪽으로 넘기듯 답을 반대로 바꿉니다. `not is_refund`는 “환불이 아닌가?”만 묻습니다.'],
      takeaway: '`not False`는 `True`, `not True`는 `False`입니다.',
      picture: 'switch',
      examples: [false, true].map(value => ({
        label: value ? '환불 있음' : '환불 없음',
        lines: [`is_refund = ${py(value)}`, 'print(not is_refund)'],
        out: [py(!value)],
        steps: [
          { act: '스위치 상태', from: 'not ⟦is_refund⟧', to: `not ⟦${py(value)}⟧`, note: 'is_refund에 담긴 값', mark: [0], part: 0 },
          { act: 'not으로 뒤집기', from: `⟦not ${py(value)}⟧`, to: `⟦${py(!value)}⟧`, note: '반대쪽으로 넘기기', mark: [1], part: 2, shown: 1 },
        ],
      })),
    },
    {
      label: '19세와 로그인', title: '다른 규칙에도 적용해요', aim: '조건에 값 바꿔 적용',
      paragraphs: ['“19세 이상이면서 로그인한 상태인가?”도 비교와 논리를 묶은 질문입니다. 이번 실습에서 정한 조건입니다.', '`is_`, `has_`, `can_`으로 시작하는 이름은 `bool` 값의 뜻을 알아보기 쉽게 하는 이름 관례입니다.'],
      takeaway: '나이와 로그인 중 어떤 답이 바뀌었는지 먼저 설명합니다.',
      picture: 'gates19',
      examples: ([[18, true], [19, true], [20, true], [19, false]] as const).map(([age, login]) => ({
        label: login ? `${age}세` : `${age}세·로그아웃`,
        lines: [`age = ${age}`, `is_login = ${py(login)}`, 'can_order = age >= 19 and is_login', 'print(can_order)'],
        out: [py(age >= 19 && login)],
        steps: [
          { act: '나이 질문', from: `⟦${age} >= 19⟧ and is_login`, to: `⟦${py(age >= 19)}⟧ and is_login`, note: `age는 ${age}`, mark: [2] },
          { act: '로그인 값', from: `${py(age >= 19)} and ⟦is_login⟧`, to: `${py(age >= 19)} and ⟦${py(login)}⟧`, mark: [2] },
          { act: 'and로 묶기', from: `⟦${py(age >= 19)} and ${py(login)}⟧`, to: `can_order: ⟦${py(age >= 19 && login)}⟧`, mark: [2, 3], shown: 1 },
        ],
      })),
    },
    {
      label: '완전한 질문', title: '두 비교를 각각 완성해요', aim: '논리 연산의 문법과 묶음',
      paragraphs: ['파이썬의 논리 연산자는 소문자 `and`, `or`, `not`입니다. 다른 언어의 `&&`나 대문자 `AND`는 `SyntaxError`입니다.', '`and` 뒤에도 무엇을 비교하는지 완전한 질문을 적습니다. `and`는 `or`보다 먼저 계산하지만, 괄호로 묶음을 드러냅니다.'],
      takeaway: '완전한 질문을 만들고, 함께 평가할 질문을 괄호로 묶습니다.',
      picture: 'tree',
      examples: [
        { label: '비교 두 개', lines: ['age = 19', 'print(age >= 19 and age <= 65)'], out: ['True'], tree: [op('and', op('>=', t('19', 'age'), t('19'), 'True'), op('<=', t('19', 'age'), t('65'), 'True'), 'True')], steps: [
          { act: '첫 비교', from: '⟦19 >= 19⟧ and 19 <= 65', to: '⟦True⟧ and 19 <= 65', note: 'age는 19', mark: [1] },
          { act: '둘째 비교', from: 'True and ⟦19 <= 65⟧', to: 'True and ⟦True⟧', mark: [1] },
          { act: 'and로 묶기', from: '⟦True and True⟧', to: '⟦True⟧', mark: [1], shown: 1 },
        ] },
        { ...once('비교 생략', ['print(age >= 19 and <= 65)'], 'age >= 19 and ⟦<= 65⟧', '⟦!SyntaxError⟧', 'and 뒤에 무엇을 비교할지 없음', { error: 'SyntaxError: invalid syntax' }),
          tree: [op('and', op('>=', t('age'), t('19'), 'True'), op('<=', t('?', undefined, true), t('65'), '', true), '')] },
        { ...once('&& 사용', ['print(age >= 19 && is_login)'], 'age >= 19 ⟦&&⟧ is_login', '⟦!SyntaxError⟧', '파이썬은 && 대신 and', { error: 'SyntaxError: invalid syntax' }),
          tree: [op('&&', op('>=', t('age'), t('19'), 'True'), t('is_login'), '', true)] },
        { label: '괄호', lines: ['age = 19', 'is_login = True', 'is_vip = False', 'can_enter = is_vip or (age >= 19 and is_login)', 'print(can_enter)'], out: ['True'],
          tree: [op('or', t('is_vip', 'False'), op('and', op('>=', t('age', '19'), t('19'), 'True'), t('is_login', 'True'), 'True'), 'True')], steps: [
          { act: '나이 비교', from: 'is_vip or (⟦age >= 19⟧ and is_login)', to: 'is_vip or (⟦True⟧ and is_login)', note: 'age는 19', mark: [3] },
          { act: '괄호 안 and', from: 'is_vip or ⟦(True and is_login)⟧', to: 'is_vip or ⟦True⟧', note: '괄호 안을 먼저 · is_login은 True', mark: [3] },
          { act: 'or로 묶기', from: '⟦is_vip or True⟧', to: 'can_enter: ⟦True⟧', note: 'is_vip는 False · 하나가 True', mark: [3, 4], shown: 1 },
        ] },
      ],
    },
  ],
  [
    {
      label: '가방 안에', title: '가방 안에 들어 있나요?', aim: 'in의 뜻과 가방 비유',
      paragraphs: ['**`in`**은 왼쪽 값이 오른쪽 값 안에 들어 있는지 확인해 `True` 또는 `False`를 돌려주는 연산자입니다. `not in`은 들어 있지 않은지 확인합니다.', '가방 안에 물병이 있는지 찾듯, 문자열 안에 특정 글자가 있는지 묻습니다.'],
      takeaway: '`in`은 일부 글자가 들어 있는지 묻습니다.',
      picture: 'bag',
      examples: [{
        label: '카페 찾기', lines: ['shop_name = "누리 카페"', 'print("카페" in shop_name)'], out: ['True'],
        steps: [
          { act: '가방 준비', from: 'shop_name = ⟦"누리 카페"⟧', to: 'shop_name: ⟦"누리 카페"⟧', mark: [0], part: 0 },
          { act: '가방 열기', from: '"카페" in ⟦shop_name⟧', to: '"카페" in ⟦"누리 카페"⟧', note: '찾을 글자는 "카페"', mark: [1], part: 1 },
          { act: 'in으로 찾기', from: '⟦"카페" in "누리 카페"⟧', to: '⟦True⟧', mark: [1], part: 3, shown: 1 },
        ],
      }],
    },
    {
      label: '포함과 같은 값', title: '일부와 전체를 구분해요', aim: '포함 검사와 전체 값 비교',
      paragraphs: ['`in`은 문자열 안을 앞에서부터 살펴 일부 글자가 있는지 묻습니다. `==`는 전체 값이 같은지 한 번에 묻습니다.', '가게 이름에 `카페`가 있다고 모든 지출이 식비가 되지는 않습니다. 분류 규칙은 따로 정합니다.'],
      takeaway: '`in`은 일부 글자의 포함 여부, `==`는 전체 값의 같음을 묻습니다.',
      picture: 'membership',
    },
    {
      label: '대소문자와 자료형', title: '어떤 글자를 찾는지 확인해요', aim: '문자열 안에서 찾기',
      paragraphs: ['파이썬은 대문자와 소문자를 다른 글자로 봅니다. `"a"`는 `"Apple"` 안에 없습니다.', '문자열 안에서는 문자열을 찾습니다. 숫자 `3`을 찾으면 `TypeError`이고, 따옴표를 붙인 `"3"`은 찾을 수 있습니다.'],
      takeaway: '문자열 안에서는 문자열을 찾습니다.',
      picture: 'scan',
      examples: [
        once('대소문자', ['print("a" in "Apple")'], '⟦"a" in "Apple"⟧', '⟦False⟧', '소문자 a는 없음 · A는 대문자', { out: ['False'] }),
        once('정수 3', ['print(3 in "a3")'], '⟦3 in "a3"⟧', '⟦!TypeError⟧', '문자열 안에서는 문자열을 찾음', { error: "TypeError: 'in <string>' requires string as left operand, not int" }),
        once('문자열 "3"', ['print("3" in "a3")'], '⟦"3" in "a3"⟧', '⟦True⟧', '따옴표를 붙이면 찾을 수 있음', { out: ['True'] }),
      ],
    },
    {
      label: '이메일 조건', title: '다듬은 값에 조건을 붙여요', aim: '포함 검사 두 개 묶기',
      paragraphs: ['강의 02에서처럼 `strip()`과 `lower()`로 이메일을 다듬습니다.', '다듬은 값에 `@`가 있고 일반 공백 `" "`이 없는지를 묶어 `passes_rule`에 담습니다. 이 결과는 이번 실습에서 정한 두 조건의 통과 여부입니다.'],
      takeaway: '어느 질문 때문에 결과가 달라졌는지 설명합니다.',
      picture: 'email',
      examples: emailExamples(false),
      exercise: { question: '실습 5 · 어느 질문에서 탈락했을까요?', steps: ['앞뒤 공백을 없애고 소문자로 바꿉니다. `@` 포함과 일반 공백 없음 조건을 `passes_rule`에 담습니다.', '`nuri.example.com`과 `nuri @example.com`으로 바꿔 어느 질문의 결과가 다른지 설명합니다.'] },
    },
    {
      label: '조건 하나 더', title: '길이 조건을 더해요', aim: '검사 규칙이 보장하는 범위',
      paragraphs: ['이번 실습에서는 길이가 6 이상이어야 한다는 조건을 더합니다. 길이 6글자도 실습에서 임의로 정한 규칙입니다.', '`a@b`는 길이에서 탈락하지만 `x@@abc`는 세 조건을 모두 통과합니다. 이 코드는 일반 공백 한 종류만 검사하며 이메일 형식을 완전히 검증하지 않습니다.'],
      takeaway: '출력된 `True`가 어떤 질문에 대한 답인지 설명합니다.',
      picture: 'email',
      examples: emailExamples(true),
      exercise: { question: '추가 실습 · admin을 막으려면?', steps: ['`admin`이 들어 있으면 연습 조건을 통과하지 않도록 마지막 조건식에 붙입니다. ``passes_rule = has_at and not has_space and len(clean_email) >= 6 and "admin" not in clean_email``', '`admin@cafe.com`으로 바꿔 결과가 `False`인지 확인합니다.'] },
    },
  ],
  [
    {
      label: '실습 안내', title: '이번 실습에서 무엇을 하나요?', aim: '실습의 네 단계와 결과',
      paragraphs: ['강의 02에서 만든 누리 카페 영수증에 계산과 판단을 붙입니다. 코드는 입력 → 합계 → 판단 → 나누기 네 부분으로 이어집니다.', '단계 버튼을 눌러 그 단계에서 묻는 질문, 쓰는 연산자, 끝나면 보는 결과를 먼저 확인하세요.'],
      takeaway: '노트북에서는 이 네 단계를 위에서부터 직접 씁니다.',
      picture: 'guide',
    },
    {
      label: '예상하고 실행', title: '영수증 결과를 먼저 예상해요', aim: '합계·몫·나머지·조건 예측',
      paragraphs: ['아메리카노 두 잔, 카페라테 한 잔을 주문하고 세 명이 나눕니다. 합계, 한 사람당 낼 돈, 나머지, 식비·금액 조건을 먼저 예상하세요.', '버튼을 누를 때마다 코드 한 묶음이 값으로 접히고 영수증의 `?`가 채워집니다. 어느 계산이 어떤 값을 만들었는지 확인합니다.'],
      takeaway: '`matches_rule`은 정한 두 조건의 통과 여부입니다. 승인이나 거절을 실행하는 코드는 아직 없습니다.',
      picture: 'receipt',
    },
    {
      label: '코드 한눈에 (선택)', title: '영수증 코드는 어떤 일을 하나요?', aim: '입력·계산·판단·분담 연결',
      paragraphs: ['영수증 코드는 입력 → 합계 누적 → 판단 → 나누기 순서로 이어집니다.', '버튼으로 부분을 고르고, 그 부분이 앞에서 만든 어떤 값을 다시 쓰는지 살펴보세요.'],
      takeaway: '계산에서 만든 `total`을 비교와 나눗셈에 다시 씁니다.',
      picture: 'pipeline',
      examples: [
        once('입력', ['americano_qty_text = "2"  # input()에서 받은 값', 'americano_qty = int(americano_qty_text)', 'print(americano_qty)'], 'americano_qty = ⟦int("2")⟧', 'americano_qty: ⟦2⟧', 'input()이 준 문자열 "2"를 정수로', { out: ['2'] }),
        { label: '합계', lines: ['total = 0', 'total += 4500 * 2', 'total += 5000 * 1', 'total -= 0', 'print(total)'], out: ['14000'], steps: [
          { act: '아메리카노 더하기', from: 'total ⟦+= 4500 * 2⟧', to: 'total: ⟦9000⟧', note: '0 + 9000', mark: [0, 1] },
          { act: '카페라테 더하기', from: 'total ⟦+= 5000 * 1⟧', to: 'total: ⟦14000⟧', note: '9000 + 5000', mark: [2] },
          { act: '환불 빼기', from: 'total ⟦-= 0⟧', to: 'total: ⟦14000⟧', mark: [3, 4], shown: 1 },
        ] },
        { label: '판단', lines: ['total = 14000', 'category = "식비"', 'shop_name = "누리 카페"', 'is_food = category == "식비"', 'is_high_amount = total >= 15000', 'matches_rule = is_food and is_high_amount', 'print(matches_rule)', 'print("카페" in shop_name)'], out: ['False', 'True'], steps: [
          { act: '식비 질문', from: '⟦"식비" == "식비"⟧ and 14000 >= 15000', to: '⟦True⟧ and 14000 >= 15000', mark: [3] },
          { act: '금액 질문', from: 'True and ⟦14000 >= 15000⟧', to: 'True and ⟦False⟧', mark: [4] },
          { act: 'and로 묶기', from: '⟦True and False⟧', to: 'matches_rule: ⟦False⟧', mark: [5, 6], shown: 1 },
          { act: '포함 검사', from: '⟦"카페" in "누리 카페"⟧', to: '⟦True⟧', note: '가게 이름에 카페가 있음', mark: [7], shown: 2 },
        ] },
        { label: '나누기', lines: ['total = 14000', 'people = 3', 'per_person = total // people', 'left = total % people', 'print(per_person, left)'], out: ['4666 2'], steps: [
          { act: '몫 구하기', from: 'per_person = ⟦14000 // 3⟧', to: 'per_person: ⟦4666⟧', mark: [2] },
          { act: '나머지 구하기', from: 'left = ⟦14000 % 3⟧', to: 'left: ⟦2⟧', mark: [3, 4], shown: 1 },
        ] },
      ],
    },
    {
      label: '수량과 환불', title: '금액을 바꾸면 답도 달라질까요?', aim: '자료 변경과 결과 설명',
      paragraphs: ['수량을 세 잔으로 바꾸고, 다음에는 5,000원을 환불합니다. 그때마다 합계와 15,000원 이상인지 먼저 예상합니다.', '어떤 계산이 어느 판단 결과를 바꿨는지 설명해 보세요.'],
      takeaway: '합계가 달라지면 합계를 쓰는 비교와 나눗셈도 다시 확인합니다.',
      picture: 'receipt',
    },
    {
      label: '분류 바꾸기', title: '합계를 그대로 두고 분류만 바꿔요', aim: '계산과 조건 변화 구분',
      paragraphs: ['금액을 고정하고 분류만 바꿉니다. 식비인지에 대한 답과, 두 조건을 묶은 답을 비교하세요.', '기본 14,000원에서는 금액 조건이 이미 `False`이므로, 분류를 바꿔도 전체 결과는 `False`입니다. 18,500원에서는 분류가 전체 결과를 바꿉니다.'],
      takeaway: '두 질문을 따로 보면 어떤 값이 전체 결과를 바꿨는지 알 수 있습니다.',
      picture: 'tree',
      examples: ([[14000, '식비'], [14000, '교통비'], [18500, '식비'], [18500, '교통비']] as const).map(([total, category]) => {
        const food = category === '식비', high = total >= 15000
        return {
          label: `${total === 14000 ? '14,000' : '18,500'}·${category}`,
          lines: [`category = "${category}"`, `total = ${total}`, 'is_food = category == "식비"', 'is_high_amount = total >= 15000', 'print(is_food, is_high_amount)', 'print(is_food and is_high_amount)'],
          out: [`${py(food)} ${py(high)}`, py(food && high)],
          tree: [op('and', op('==', t(`"${category}"`, 'category'), t('"식비"'), py(food)), op('>=', t(String(total), 'total'), t('15000'), py(high)), py(food && high))],
          steps: [
            { act: '식비 질문', from: `⟦"${category}" == "식비"⟧ and ${total} >= 15000`, to: `⟦${py(food)}⟧ and ${total} >= 15000`, mark: [2] },
            { act: '금액 질문', from: `${py(food)} and ⟦${total} >= 15000⟧`, to: `${py(food)} and ⟦${py(high)}⟧`, mark: [3, 4], shown: 1 },
            { act: 'and로 묶기', from: `⟦${py(food)} and ${py(high)}⟧`, to: `⟦${py(food && high)}⟧`, note: food && high ? '둘 다 True' : '하나라도 False면 False', mark: [5], shown: 2 },
          ],
        }
      }),
    },
    {
      label: '0명으로 나누면', title: '판단은 했는데 왜 멈췄나요?', aim: '판단과 실행 흐름 구분',
      paragraphs: ['`can_split = people > 0`의 답은 `False`이고 그 값은 출력됩니다. 그런데 다음 줄의 나눗셈은 계속 실행을 시도합니다.', '에러가 난 줄 아래는 실행되지 않습니다. 이미 출력된 내용과 실행되지 않은 줄을 구분해 보세요.'],
      takeaway: '질문을 변수에 담는 것만으로 다음 줄의 실행이 바뀌지는 않습니다.',
      picture: 'share',
      examples: [3, 0].map(people => ({
        label: `${people}명`,
        lines: ['total = 14000', `people = ${people}`, 'can_split = people > 0', 'print(f"인원이 양수인가: {can_split}")', 'per_person = total // people', 'left = total % people', 'print(f"한 사람당 {per_person}원, 추가 부담할 돈 {left}원")'],
        out: people ? ['인원이 양수인가: True', '한 사람당 4666원, 추가 부담할 돈 2원'] : ['인원이 양수인가: False'],
        error: people ? undefined : 'ZeroDivisionError: integer division or modulo by zero',
        steps: [
          { act: '인원 질문', from: `can_split = ⟦${people} > 0⟧`, to: `can_split: ⟦${py(people > 0)}⟧`, note: '판단 결과는 출력됩니다', mark: [2, 3], shown: 1 },
          { act: '나누기', from: `per_person = ⟦14000 // ${people}⟧`, to: people ? 'per_person: ⟦4666⟧' : '⟦!ZeroDivisionError⟧', note: people ? '한 사람당 4666원, 나머지 2원' : 'can_split이 False여도 이 줄은 실행됩니다', mark: people ? [4, 5, 6] : [4], shown: people ? 2 : 1 },
        ],
      })),
    },
    {
      label: 'AI와 확인하기', title: 'AI에게 정답 대신 질문을 받아요', aim: '예상을 먼저 하게 돕는 프롬프트',
      paragraphs: ['AI에게 정답 코드부터 받으면 예상하고 확인하는 과정을 건너뛰게 됩니다. 내 자료와 규칙을 먼저 설명하고, 정답 대신 질문을 해 달라고 요청합니다.', '규칙을 하나씩 켜면 프롬프트에 문장이 붙고 AI의 답이 바뀝니다. 답은 수업마다 같도록 미리 준비한 예시입니다.'],
      takeaway: 'AI의 질문에 답한 뒤 직접 실행해 비교합니다. 에러가 나면 코드·기대한 결과·에러 전문을 함께 전달합니다.',
      picture: 'prompt',
    },
    {
      label: '입력과 다음 강의', title: '어디에서 실행이 멈추는지 확인해요', aim: 'ValueError와 다음 강의 연결',
      paragraphs: ['`input()`에서 받은 `"2"`는 정수로 바꿀 수 있습니다. `"두잔"`을 넣으면 정수로 바꾸는 줄에서 `ValueError`가 납니다.', '실습에서는 `people = 3`과 수량 2로 복원한 뒤 저장합니다. 다음 강의에서는 `if`로 “인원이 양수일 때만 나누고, 아니면 안내하기”처럼 판단 결과에 따라 실행할 줄을 고릅니다.'],
      takeaway: '입력값을 바꾸고, 어느 줄이 실행됐는지 설명할 수 있습니다.',
      picture: 'pour',
      examples: [
        once('2 입력', ['americano_qty_text = "2"  # input()에서 받은 값', 'americano_qty = int(americano_qty_text)', 'print(americano_qty)'], 'americano_qty = ⟦int("2")⟧', 'americano_qty: ⟦2⟧', '숫자 글자는 정수로 바뀜', { out: ['2'] }),
        once('두잔 입력', ['americano_qty_text = "두잔"  # input()에서 받은 값', 'americano_qty = int(americano_qty_text)', 'print(americano_qty)'], 'americano_qty = ⟦int("두잔")⟧', '⟦!ValueError⟧', '정수로 바꿀 수 없는 글자 · 이 줄에서 멈춤', { error: "ValueError: invalid literal for int() with base 10: '두잔'" }),
      ],
    },
  ],
]

function emailExamples(withLength: boolean): Example[] {
  const inputs = withLength
    ? [{ label: '짧은 값', value: 'a@b' }, { label: '@가 두 개', value: 'x@@abc' }]
    : [{ label: '기본', value: '  Nuri@Example.COM ' }, { label: '@ 없음', value: 'nuri.example.com' }, { label: '중간 공백', value: 'nuri @example.com' }]
  return inputs.map(({ label, value }) => {
    const clean = value.trim().toLowerCase()
    const hasAt = clean.includes('@'), hasSpace = clean.includes(' '), long = clean.length >= 6
    const passes = hasAt && !hasSpace && (!withLength || long)
    const lines = [
      `email = "${value}"`,
      'clean_email = email.strip().lower()',
      'has_at = "@" in clean_email',
      'has_space = " " in clean_email',
      withLength ? 'passes_rule = has_at and not has_space and len(clean_email) >= 6' : 'passes_rule = has_at and not has_space',
      'print(f"{clean_email} → 연습 조건 통과: {passes_rule}")',
    ]
    const combined = withLength ? `${py(hasAt)} and not ${py(hasSpace)} and ${py(long)}` : `${py(hasAt)} and not ${py(hasSpace)}`
    return {
      label, lines, out: [`${clean} → 연습 조건 통과: ${py(passes)}`],
      steps: [
        { act: '다듬기', from: `⟦"${value}".strip().lower()⟧`, to: `clean_email: ⟦"${clean}"⟧`, note: value === clean ? '바뀔 것이 없음' : '앞뒤 공백 지우고 소문자로', mark: [1] },
        { act: '@ 찾기', from: `has_at = ⟦"@" in "${clean}"⟧`, to: `has_at: ⟦${py(hasAt)}⟧`, mark: [2] },
        { act: '공백 찾기', from: `has_space = ⟦" " in "${clean}"⟧`, to: `has_space: ⟦${py(hasSpace)}⟧`, mark: [3] },
        ...(withLength ? [{ act: '길이 세기', from: `⟦len("${clean}") >= 6⟧`, to: `⟦${py(long)}⟧`, note: `${clean.length}글자`, mark: [4] }] : []),
        { act: '조건 묶기', from: `⟦${combined}⟧`, to: `passes_rule: ⟦${py(passes)}⟧`, note: passes ? '모든 조건 통과' : '하나라도 False면 탈락', mark: [4, 5], shown: 1 },
      ],
    }
  })
}

/* Notion "이번 챕터에서 자주 만나는 에러" and "📎 더 알아보기", split by chapter. `at` = 0-based scenes. */
export const stuck: readonly (readonly HelpItem[])[] = [
  [
    { q: '결과가 하나만 나와요', at: [1, 3], steps: ['셀은 **마지막 줄의 값만** 자동으로 보여 줍니다. `7 // 3`, `7 % 3` 두 줄이면 `1`만 나옵니다.', '모두 보려면 줄마다 `print()`로 감쌉니다. ``print(7 // 3)``'] },
    { q: 'ZeroDivisionError', at: [4], steps: ['맨 아래 줄에서 0으로 나눴다는 뜻을 확인합니다.', '나누는 값이 0인지 확인합니다. 0일 때 다르게 실행하는 방법은 강의 04의 조건문에서 배웁니다.'] },
    { q: "NameError: name '...' is not defined", at: [0], steps: ['노트북의 커널은 **실행한 셀만** 기억합니다. 필요한 변수를 만드는 위 셀을 실행했는지 확인합니다.', '커널을 다시 시작했다면 준비 셀부터 한 칸씩 다시 실행합니다.'] },
  ],
  [
    { q: '에러 없이 값이 5000이 돼요', at: [2], steps: ['`+=`를 `=+`로 거꾸로 썼는지 봅니다.', '`total += 5000`처럼 `+`를 `=` 앞에 씁니다.'] },
    { q: "NameError: name 'count' is not defined", at: [0], steps: ['상자를 만들기 전에 `count += 1`부터 실행했는지 봅니다.', '먼저 처음 값을 담습니다. ``count = 0``'] },
    { q: '다시 실행할 때마다 합계가 커져요', at: [0, 1], steps: ['`total = 0` 줄 없이 `+=` 셀만 다시 실행했는지 봅니다.', '처음 값을 담는 줄을 같은 셀에 두면 다시 실행해도 같은 값에서 시작합니다.'] },
  ],
  [
    { q: "TypeError: '>=' not supported between instances of 'str' and 'int'", at: [3], steps: ['글자와 숫자의 크기를 비교했는지 봅니다(`"10" > 9`, `input()` 값 `>= 19`).', '`int()`로 자료형을 맞춘 뒤 비교합니다.'] },
    { q: '에러 없이 False가 나와요', at: [3, 4], steps: ['`"3" == 3`처럼 자료형이 다른지 `type()`으로 확인합니다.', '대소문자가 다른지 봅니다. 이메일 비교라면 양쪽을 `lower()`로 맞춥니다.'] },
    { q: 'TypeError: print() got an unexpected keyword argument', at: [2], steps: ['`print(total = 15000)`처럼 비교하려던 곳에 `=` 하나를 썼는지 봅니다.', '같은지 물을 때는 `==`를 씁니다.'] },
    { q: 'SyntaxError: invalid syntax', at: [1], steps: ['`age =< 19`, `age => 19`처럼 기호 순서를 거꾸로 썼는지 봅니다.', '`<=`, `>=`처럼 `=`를 **뒤**에 씁니다.'] },
  ],
  [
    { q: 'SyntaxError: invalid syntax', at: [4], steps: ['`and` 뒤의 질문이 불완전한지 봅니다(`age >= 19 and <= 65`). ``age >= 19 and age <= 65``', '`&&`, `AND`처럼 다른 언어 문법이나 대문자를 썼는지 봅니다. 파이썬은 소문자 `and`, `or`, `not`을 씁니다.'] },
    { q: "NameError: name 'age' is not defined", at: [3, 4], steps: ['위 셀의 `age = 19`를 아직 실행하지 않았는지 봅니다.', '필요한 처음 값 셀부터 한 칸씩 실행합니다.'] },
  ],
  [
    { q: "TypeError: 'in <string>' requires string as left operand", at: [2], steps: ['문자열 안에서 숫자를 찾았는지 봅니다(`3 in "a3"`).', '찾을 값도 문자열로 씁니다. ``"3" in "a3"``'] },
    { q: '분명히 있는데 False가 나와요', at: [2, 3], steps: ['대문자와 소문자가 다른지 봅니다.', '양쪽을 `lower()`로 맞춘 뒤 찾습니다.'] },
  ],
  [
    { q: 'ZeroDivisionError', at: [5], steps: ['`people = 0`이면 `can_split`이 `False`여도 나눗셈 줄이 실행됩니다.', '`people = 3`으로 되돌리고 다시 실행합니다. 0명일 때 나누지 않게 하는 방법은 강의 04에서 배웁니다.'] },
    { q: 'ValueError: invalid literal for int()', at: [7], steps: ['수량에 숫자만 넣었는지 확인합니다. `두잔`, `2잔`은 정수로 바꿀 수 없습니다.'] },
    { q: '셀이 [*]인 채로 끝나지 않아요', at: [1, 3], steps: ['`input()`이 입력을 기다리는 중입니다.', 'VS Code는 창 **맨 위 가운데** 입력 칸에, Colab과 Jupyter Notebook은 셀 바로 아래 입력 칸에 값을 넣고 Enter를 누릅니다.'] },
  ],
]

export const deeper: readonly (readonly HelpItem[])[] = [
  [{ q: '음수의 몫은 어떻게 되나요?', at: [1], steps: ['`-7 // 2`는 `-4`이고 `int(-7 / 2)`는 `-3`입니다.', '`//`는 더 작은 쪽 정수로 내리고, `int()`는 소수 부분을 버리므로 음수에서 차이가 납니다.'] }],
  [],
  [],
  [{ q: 'and와 or는 항상 bool을 돌려주나요?', at: [4], steps: ['이번 예제처럼 bool끼리 묶으면 결과도 bool입니다. 일반적으로 `and`, `or`는 두 값 중 하나를 돌려줍니다.', '`name = ""`일 때 `name or "손님"`은 문자열 `"손님"`입니다.', '`and`는 왼쪽이 거짓이면, `or`는 왼쪽이 참이면 오른쪽을 평가하지 않습니다(단축 평가).'] }],
  [],
  [],
]
