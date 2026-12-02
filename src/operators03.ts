import type { ChapterScene } from './IntroLesson'

export type Example = {
  label: string
  lines: readonly string[]
  out?: readonly string[]
  error?: string
  note?: string
}

type ScenePicture = 'pizza' | 'total' | 'boundary' | 'logic' | 'membership' | 'receipt'

type OperatorScene = ChapterScene & {
  examples?: readonly Example[]
  picture?: ScenePicture
  exercise?: { question: string; steps: readonly string[] }
}

export const practiceFiles = [
  '3-1_산술_연산자.ipynb',
  '3-2_복합_대입_연산자.ipynb',
  '3-3_비교_연산자.ipynb',
  '3-4_논리_연산자.ipynb',
  '3-5_in.ipynb',
  '3-6_종합_실습.ipynb',
] as const

const receiptLines = [
  'americano_price, americano_qty = 4500, 2',
  'latte_price, latte_qty = 5000, 1',
  'refund = 0',
  'amount = americano_price * americano_qty',
  'amount = amount + latte_price * latte_qty',
  'total = amount - refund',
  'print(total)',
]

export const operatorScenes: readonly (readonly OperatorScene[])[] = [
  [
    {
      label: '영수증부터', title: '영수증의 금액을 계산해요', aim: '연산자가 하는 일',
      paragraphs: ['**연산자**는 값에 계산이나 비교를 적용하는 기호입니다. 앞 강의의 누리 카페 영수증에서 `*`는 가격에 잔 수를 곱합니다.', '아메리카노 두 잔과 카페라테 한 잔의 합계를 먼저 예상해 보세요.'],
      takeaway: '곱셈으로 메뉴별 금액을 구하고, 더해서 합계를 구합니다.',
      examples: [{ label: '기본 영수증', lines: receiptLines, out: ['14000'] }],
    },
    {
      label: '몫과 나머지', title: '세 사람이 똑같이 나누면?', aim: '몫과 나머지 구분',
      paragraphs: ['피자 7조각을 세 명에게 똑같이 나누면 2조각씩 받고 1조각이 남습니다. 영수증도 원 단위로 같은 금액을 나눠 볼 수 있습니다.', '`/`의 결과는 소수점이 있는 `float`입니다. `//`는 나눈 결과를 내리고, `%`는 나머지를 구합니다.'],
      takeaway: '4,666원씩 세 명이 내면 2원이 부족합니다. 남은 2원을 누가 낼지는 규칙으로 정합니다.',
      picture: 'pizza',
      exercise: { question: '실습 1 · 페이지와 시간은 어떻게 나눌까요?', steps: ['글 23개를 10개씩 보여 줄 때 꽉 찬 페이지 수와 남는 글 수를 구합니다.', '135분을 시간과 분으로 바꿉니다. 글을 20개, 시간을 120분으로 바꾸고 나머지를 설명합니다.'] },
    },
    {
      label: '계산 순서', title: '괄호를 어디에 넣을까요?', aim: '괄호와 계산 순서',
      paragraphs: ['곱셈과 나눗셈은 덧셈과 뺄셈보다 먼저 계산합니다. 괄호가 있으면 괄호 안부터 계산합니다.', '같은 숫자를 써도 먼저 계산하는 부분이 바뀌면 결과가 달라집니다.'],
      takeaway: '괄호로 먼저 계산할 부분을 정합니다.',
      examples: [
        { label: '곱셈 먼저', lines: ['print(10 - 2 * 3)'], out: ['4'], note: '2 × 3 = 6 → 10 − 6 = 4' },
        { label: '괄호 먼저', lines: ['print((10 - 2) * 3)'], out: ['24'], note: '10 − 2 = 8 → 8 × 3 = 24' },
      ],
    },
    {
      label: '거듭제곱', title: '같은 수를 여러 번 곱해요', aim: '거듭제곱 연산자',
      paragraphs: ['`**`는 거듭제곱입니다. `2 ** 3`은 2를 세 번 곱한 값입니다.'],
      takeaway: '복잡한 식에서는 괄호로 계산 순서를 드러냅니다.',
      examples: [{ label: '거듭제곱', lines: ['print(2 ** 3)', 'print(10 ** 6)'], out: ['8', '1000000'], note: '2 × 2 × 2 = 8' }],
    },
    {
      label: '0으로 나누면', title: '어느 줄에서 멈출까요?', aim: 'ZeroDivisionError 읽기',
      paragraphs: ['`/`, `//`, `%`에서 나누는 수가 0이면 `ZeroDivisionError`가 납니다.', '에러의 맨 아래 줄에서 종류를 보고, 그 위에서 문제 줄을 찾습니다. 실습 노트북에서는 한 셀씩 실행합니다.'],
      takeaway: '나누는 값이 0인지 확인합니다.',
      examples: [
        { label: '/', lines: ['print(14000 / 0)'], error: 'ZeroDivisionError: division by zero' },
        { label: '//', lines: ['print(14000 // 0)'], error: 'ZeroDivisionError: integer division or modulo by zero' },
        { label: '%', lines: ['print(14000 % 0)'], error: 'ZeroDivisionError: integer modulo by zero' },
      ],
      exercise: { question: '한 걸음 더 · 음수의 몫은?', steps: ['-7 // 2는 -4입니다. int(-7 / 2)는 -3입니다.', '내림은 더 작은 정수로 내려가고, int()는 소수 부분을 버립니다.'] },
    },
  ],
  [
    {
      label: '다시 담기', title: '지금 값에 더해 같은 곳에 담아요', aim: '복합 대입과 누적',
      paragraphs: ['`total += 9000`은 이 정수 예제에서 `total = total + 9000`과 결과가 같습니다.', '이름표가 붙은 상자처럼 같은 `total`에 새 합계를 담습니다.'],
      takeaway: '다시 실행할 때도 같은 값에서 시작하도록 `total = 0`을 함께 둡니다.',
      picture: 'total',
    },
    {
      label: '환불 반영', title: '합계에서 환불을 빼요', aim: '합계 누적과 환불',
      paragraphs: ['아메리카노가 세 잔이면 환불 전 합계는 18,500원입니다.', '`-=`로 환불 금액을 뺀 뒤 결과를 같은 `total`에 담습니다.'],
      takeaway: '환불액만 바꾸면 앞에서 더한 메뉴 금액은 그대로입니다.',
      examples: [
        { label: '환불 없음', lines: ['total = 0', 'total += 4500 * 3', 'total += 5000', 'total -= 0', 'print(total)'], out: ['18500'] },
        { label: '5,000원 환불', lines: ['total = 0', 'total += 4500 * 3', 'total += 5000', 'total -= 5000', 'print(total)'], out: ['13500'] },
      ],
      exercise: { question: '실습 2 · 환불이 0원이면?', steps: ['가격·수량·환불을 변수에 담고 +=와 -=로 합계를 작성합니다.', '환불을 5,000원에서 0원으로 바꾼 뒤 어떤 줄이 합계를 바꿨는지 설명합니다.'] },
    },
    {
      label: '=+ 함정', title: '에러 없이 값이 달라져요', aim: '+=와 =+의 차이',
      paragraphs: ['`total =+ 5000`은 양수 5000을 새로 담습니다. `+=`는 기존 값에 더합니다.'],
      takeaway: '에러가 없어도 출력이 예상과 같은지 확인합니다.',
      examples: [
        { label: '=+', lines: ['total = 9000', 'total =+ 5000', 'print(total)'], out: ['5000'], note: '양수 5000을 새로 담습니다.' },
        { label: '+=', lines: ['total = 9000', 'total += 5000', 'print(total)'], out: ['14000'], note: '9000에 5000을 더하고 다시 담습니다.' },
      ],
    },
    {
      label: '다른 값에 쓰기', title: '재고를 줄이고 문장을 이어요', aim: '자료형에 따른 복합 대입',
      paragraphs: ['정수에는 뺄셈을 할 수 있고, 문자열에 문자열을 더하면 글자가 이어집니다.'],
      takeaway: '자료형을 먼저 보고 어떤 계산이 적용되는지 읽습니다.',
      examples: [
        { label: '재고', lines: ['stock = 10', 'stock -= 1', 'print(stock)'], out: ['9'] },
        { label: '인사말', lines: ['message = "안녕"', 'message += "하세요"', 'print(message)'], out: ['안녕하세요'] },
      ],
    },
  ],
  [
    {
      label: '기준과 비교', title: '합계가 기준 이상인가요?', aim: '비교와 bool 결과',
      paragraphs: ['**비교 연산자**는 두 값을 비교해 `True` 또는 `False`를 돌려줍니다.', '놀이공원에서 키를 기준과 비교하듯, 여기서는 합계가 연습 기준인 15,000원 이상인지 묻습니다.'],
      takeaway: '비교 결과도 값입니다. 변수에 담을 수 있습니다.',
      examples: [{ label: '기준 비교', lines: ['total = 14000', 'is_high_amount = total >= 15000', 'print(is_high_amount)', 'print(type(is_high_amount))'], out: ['False', "<class 'bool'>"] }],
    },
    {
      label: '경계값', title: '경계값을 포함하나요?', aim: '이상과 초과의 경계',
      paragraphs: ['합계가 기준과 같은 15,000원입니다. `>=`에서 `>`로 바꾸기 전에 결과를 예상하세요.', '채운 점은 기준을 포함하고, 빈 점은 기준을 제외합니다.'],
      takeaway: '이상·이하는 기준값을 포함합니다. 초과·미만은 기준값을 제외합니다.',
      picture: 'boundary',
      exercise: { question: '실습 3 · 비교 기호 여섯 개로 바꾸면?', steps: ['15,000원에서 ==, !=, >, <, >=, <=의 순서대로 예상합니다.', '합계를 14,999원과 15,001원으로 바꿔 >=와 >가 언제 다른지 설명합니다.'] },
    },
    {
      label: '=와 ==', title: '등호 하나와 두 개를 구분해요', aim: '대입과 같음 비교',
      paragraphs: ['`total = 15000`은 값을 담습니다. `==`는 같은지, `!=`는 다른지 묻습니다.', '`print(total = 15000)`에서 파이썬은 `total`을 인자 이름으로 읽습니다. `print()`가 받는 이름이 아니어서 `TypeError`가 납니다.'],
      takeaway: '값을 담은 뒤, 같음을 확인할 때는 `==`를 씁니다.',
      examples: [
        { label: '== 같다', lines: ['total = 15000', 'print(total == 15000)', 'print(total == 14000)'], out: ['True', 'False'] },
        { label: '!= 다르다', lines: ['total = 15000', 'print(total != 15000)', 'print(total != 14000)'], out: ['False', 'True'] },
        { label: '= 하나', lines: ['print(total = 15000)'], error: "TypeError: 'total' is an invalid keyword argument for print()" },
      ],
    },
    {
      label: '자료형', title: '금액의 모양이 같아 보여요', aim: '문자열과 정수 비교',
      paragraphs: ['따옴표가 있는 `"15000"`은 문자열이고 `15000`은 정수입니다. 같음 비교와 크기 비교가 어떻게 다른지 확인하세요.', '앞 강의에서처럼 `input()` 값은 문자열입니다. 금액으로 비교하려면 먼저 `int()`로 변환합니다.'],
      takeaway: '비교에 쓰는 값이 어떤 자료형인지 확인합니다.',
      examples: [
        { label: '같은가', lines: ['print("15000" == 15000)'], out: ['False'] },
        { label: '크기는', lines: ['print("15000" >= 15000)'], error: "TypeError: '>=' not supported between instances of 'str' and 'int'" },
        { label: '정수로 바꿔', lines: ['print(int("15000") == 15000)'], out: ['True'] },
      ],
    },
    {
      label: '문자열', title: '분류 이름이 같은지 물어요', aim: '문자열의 같은 값 비교',
      paragraphs: ['지출 분류를 `"식비"`와 비교합니다. 값이 달라지면 비교 결과도 달라집니다.'],
      takeaway: '`==`는 문자의 전체 값이 같은지 묻습니다.',
      examples: [
        { label: '식비', lines: ['category = "식비"', 'print(category == "식비")'], out: ['True'] },
        { label: '교통비', lines: ['category = "교통비"', 'print(category == "식비")'], out: ['False'] },
      ],
    },
  ],
  [
    {
      label: '질문 둘', title: '질문을 하나씩 확인해요', aim: '비교 두 개의 결과',
      paragraphs: ['“식비인가?”와 “15,000원 이상인가?”를 먼저 따로 묻습니다. 각 결과를 예상하고 셀을 보세요.'],
      takeaway: '각 비교의 결과를 알면 묶었을 때의 답도 설명할 수 있습니다.',
      examples: [{ label: '질문 둘', lines: ['category = "식비"', 'total = 14000', 'is_food = category == "식비"', 'is_high_amount = total >= 15000', 'print(is_food, is_high_amount)'], out: ['True False'] }],
    },
    {
      label: 'and와 or', title: '둘 다 필요한가요, 하나면 되나요?', aim: 'and와 or 비교',
      paragraphs: ['**논리 연산자**는 비교 결과를 묶거나 뒤집습니다. `and`는 모든 조건을 확인하는 두 문지기와 같습니다.', '`or`에서는 둘 중 하나만 `True`여도 통과합니다. 둘 다 `True`여도 통과합니다.'],
      takeaway: '같은 두 답이라도 묶는 규칙에 따라 전체 결과가 달라집니다.',
      picture: 'logic',
      exercise: { question: '실습 4 · 어떤 질문의 답이 바뀔까요?', steps: ['18,500원 식비에서 두 질문을 and로 묶고 결과를 예상합니다.', '금액만 14,000원으로 바꿉니다. 다음에는 금액을 복원하고 분류만 교통비로 바꿔 각각 설명합니다.'] },
    },
    {
      label: 'not', title: '참과 거짓을 뒤집어요', aim: 'not으로 결과 뒤집기',
      paragraphs: ['`not`은 질문의 답을 반대로 바꿉니다. “환불이 아닌가?”에는 `not is_refund`를 씁니다.'],
      takeaway: '`not False`는 `True`, `not True`는 `False`입니다.',
      examples: [
        { label: '환불 없음', lines: ['is_refund = False', 'print(not is_refund)'], out: ['True'] },
        { label: '환불 있음', lines: ['is_refund = True', 'print(not is_refund)'], out: ['False'] },
      ],
    },
    {
      label: '19세와 로그인', title: '다른 규칙에도 적용해요', aim: '조건에 값 바꿔 적용',
      paragraphs: ['“19세 이상이면서 로그인했는가?”도 비교와 논리를 묶은 질문입니다. 18세와 19세, 로그인 여부를 각각 바꿔 보세요.', '`is_`, `has_`, `can_`으로 시작하는 이름은 어떤 참·거짓을 들고 있는지 보여 줍니다.'],
      takeaway: '기준값과 로그인 여부 중 어떤 답이 바뀌었는지 먼저 설명합니다.',
      examples: [
        { label: '19세·로그인', lines: ['age = 19', 'is_login = True', 'can_order = age >= 19 and is_login', 'print(can_order)'], out: ['True'] },
        { label: '18세', lines: ['age = 18', 'is_login = True', 'can_order = age >= 19 and is_login', 'print(can_order)'], out: ['False'] },
        { label: '로그아웃', lines: ['age = 19', 'is_login = False', 'can_order = age >= 19 and is_login', 'print(can_order)'], out: ['False'] },
      ],
    },
    {
      label: '완전한 질문', title: '두 비교를 각각 완성해요', aim: '논리 연산의 문법과 묶음',
      paragraphs: ['`and` 뒤에도 무엇을 비교하는지 적습니다. 파이썬의 논리 연산에는 `and`, `or`, `not`을 씁니다.', '`and`가 `or`보다 먼저 계산되지만, 괄호를 써서 어느 질문을 묶는지 보여 줍니다.'],
      takeaway: '완전한 질문을 만들고, 함께 평가할 질문을 괄호로 묶습니다.',
      examples: [
        { label: '비교 두 개', lines: ['age = 19', 'print(age >= 19 and age <= 65)'], out: ['True'] },
        { label: '비교 생략', lines: ['print(age >= 19 and <= 65)'], error: 'SyntaxError: invalid syntax' },
        { label: '&& 사용', lines: ['print(age >= 19 && is_login)'], error: 'SyntaxError: invalid syntax' },
        { label: '괄호', lines: ['is_vip, age, is_login = False, 19, True', 'adult = age >= 19', 'print(is_vip or (adult and is_login))'], out: ['True'] },
      ],
      exercise: { question: '한 걸음 더 · 항상 bool일까요?', steps: ['이 강의에서는 bool 값을 묶습니다. 일반적으로 and와 or는 피연산자 중 하나를 돌려줍니다.', 'and는 왼쪽이 거짓이면, or는 왼쪽이 참이면 오른쪽 값을 평가하지 않습니다.'] },
    },
  ],
  [
    {
      label: '포함과 같은 값', title: '가게 이름 안에 카페가 있나요?', aim: '포함 검사와 전체 값 비교',
      paragraphs: ['`in`은 가방에서 물병을 찾듯 문자열 안에 특정 글자가 있는지 묻습니다. `not in`은 없는지 확인합니다.', '가게 이름에서 찾은 글자와 지출 분류는 별개의 자료입니다.'],
      takeaway: '`in`은 일부 글자의 포함 여부, `==`는 전체 값의 같음을 묻습니다.',
      picture: 'membership',
    },
    {
      label: '대소문자와 자료형', title: '어떤 글자를 찾는지 확인해요', aim: '문자열 안에서 찾기',
      paragraphs: ['파이썬은 대문자와 소문자를 다른 글자로 봅니다. 숫자 모양이어도 따옴표가 있어야 문자열로 찾을 수 있습니다.'],
      takeaway: '문자열 안에서는 문자열을 찾습니다.',
      examples: [
        { label: '대소문자', lines: ['print("a" in "Apple")'], out: ['False'] },
        { label: '정수 3', lines: ['print(3 in "a3")'], error: "TypeError: 'in <string>' requires string as left operand, not int" },
        { label: '문자열 "3"', lines: ['print("3" in "a3")'], out: ['True'] },
      ],
    },
    {
      label: '이메일 조건', title: '다듬은 값에 조건을 붙여요', aim: '포함 검사 두 개 묶기',
      paragraphs: ['앞 강의에서처럼 `strip()`과 `lower()`로 문자열을 다듬습니다.', '다듬은 값에 `@`가 있고 일반 공백이 없는지를 각각 확인한 뒤 두 답을 묶습니다.'],
      takeaway: '결과는 이 실습에서 정한 두 조건의 통과 여부입니다.',
      examples: emailExamples(false),
      exercise: { question: '실습 5 · 어느 질문에서 탈락했을까요?', steps: ['앞뒤 공백을 없애고 소문자로 바꿉니다. @ 포함과 일반 공백 없음 조건을 passes_rule에 담습니다.', 'nuri.example.com과 nuri @example.com을 비교해 어느 질문의 결과가 다른지 설명합니다.'] },
    },
    {
      label: '조건 하나 더', title: '길이 조건을 더해요', aim: '검사 규칙이 보장하는 범위',
      paragraphs: ['이 실습에서는 길이가 6 이상이어야 한다는 조건을 추가합니다.', '`a@b`는 길이에서 실패하지만 `x@@abc`는 주어진 조건을 통과합니다. 결과는 실제 주소의 형식이나 존재까지 확인해 주지는 않습니다.'],
      takeaway: '출력된 `True`가 어떤 질문에 대한 답인지 설명합니다.',
      examples: emailExamples(true),
    },
  ],
  [
    {
      label: '예상하고 실행', title: '영수증 결과를 먼저 예상해요', aim: '합계·몫·나머지·조건 예측',
      paragraphs: ['아메리카노 두 잔, 카페라테 한 잔을 주문하고 세 명이 나눕니다. 합계, 한 사람당 낼 돈, 나머지와 식비 조건을 예상하세요.', '예상한 뒤 결과를 공개하고, 어느 코드가 어떤 값을 만들었는지 확인합니다.'],
      takeaway: '계산한 값과 조건을 판단한 값을 각각 읽습니다.',
      picture: 'receipt',
    },
    {
      label: '코드 한눈에', title: '영수증 코드에서 어떤 일을 하나요?', aim: '입력·계산·판단·분담 연결',
      paragraphs: ['입력에서 수량을 준비하고, 합계와 환불을 계산합니다. 이어서 식비와 금액 기준, 가게 이름을 확인합니다.', '탭마다 쓰는 값에 주목하세요. 노트북 종합 실습에서는 이 과정이 위에서부터 이어집니다.'],
      takeaway: '계산에서 만든 `total`을 비교와 나눗셈에 다시 씁니다.',
      examples: [
        { label: '입력', lines: ['qty_text = "2"  # input()에서 받은 값', 'americano_qty = int(qty_text)', 'print(americano_qty)'], out: ['2'] },
        { label: '합계', lines: ['americano_qty = 2', 'total = 0', 'total += 4500 * americano_qty', 'total += 5000', 'total -= 0', 'print(total)'], out: ['14000'] },
        { label: '판단', lines: ['total, category = 14000, "식비"', 'shop_name = "누리 카페"', 'is_food = category == "식비"', 'is_high_amount = total >= 15000', 'print(is_food and is_high_amount)', 'print("카페" in shop_name)'], out: ['False', 'True'] },
        { label: '나누기', lines: ['total, people = 14000, 3', 'per_person = total // people', 'left = total % people', 'print(per_person, left)'], out: ['4666 2'] },
      ],
    },
    {
      label: '수량과 환불', title: '금액을 바꾸면 답도 달라질까요?', aim: '자료 변경과 결과 설명',
      paragraphs: ['수량을 세 잔으로 바꾸고, 다음에는 5,000원을 환불합니다. 그때마다 합계와 15,000원 이상인지 먼저 예상합니다.'],
      takeaway: '합계가 달라지면 합계를 쓰는 비교와 나눗셈도 다시 확인합니다.',
      picture: 'receipt',
    },
    {
      label: '분류 바꾸기', title: '합계를 그대로 두고 분류만 바꿔요', aim: '계산과 조건 변화 구분',
      paragraphs: ['금액을 고정하고 분류만 바꿉니다. 식비인지에 대한 답과, 두 조건을 묶은 답을 비교하세요.', '기본 14,000원에서는 금액 조건이 이미 `False`이므로, 분류를 바꿔도 전체 결과는 `False`입니다. 18,500원에서는 분류가 전체 결과를 바꿉니다.'],
      takeaway: '두 질문을 따로 보면 어떤 값이 전체 결과를 바꿨는지 알 수 있습니다.',
      examples: [
        { label: '14,000·식비', lines: ['is_food = True', 'is_high_amount = 14000 >= 15000', 'print(is_food, is_high_amount)', 'print(is_food and is_high_amount)'], out: ['True False', 'False'] },
        { label: '14,000·교통비', lines: ['is_food = False', 'is_high_amount = 14000 >= 15000', 'print(is_food, is_high_amount)', 'print(is_food and is_high_amount)'], out: ['False False', 'False'] },
        { label: '18,500·식비', lines: ['is_food = True', 'is_high_amount = 18500 >= 15000', 'print(is_food, is_high_amount)', 'print(is_food and is_high_amount)'], out: ['True True', 'True'] },
        { label: '18,500·교통비', lines: ['is_food = False', 'is_high_amount = 18500 >= 15000', 'print(is_food, is_high_amount)', 'print(is_food and is_high_amount)'], out: ['False True', 'False'] },
      ],
    },
    {
      label: '0명으로 나누면', title: '판단은 했는데 왜 멈췄나요?', aim: '판단과 실행 흐름 구분',
      paragraphs: ['`people > 0`의 답은 `False`이고 그 값은 출력됩니다. 그 다음 줄의 나눗셈은 계속 실행을 시도합니다.', '오류가 일어난 뒤의 줄에서는 나머지를 구하거나 출력하지 못합니다.'],
      takeaway: '비교 결과를 담는 것만으로 다음 줄의 실행이 바뀌지는 않습니다.',
      examples: [
        { label: '3명', lines: ['total, people = 14000, 3', 'can_split = people > 0', 'print(can_split)', 'print(total // people, total % people)'], out: ['True', '4666 2'] },
        { label: '0명', lines: ['total, people = 14000, 0', 'can_split = people > 0', 'print(can_split)', 'print(total // people, total % people)'], out: ['False'], error: 'ZeroDivisionError: integer division or modulo by zero' },
      ],
    },
    {
      label: '입력과 다음 강의', title: '어디에서 실행이 멈추는지 확인해요', aim: 'ValueError와 다음 챕터 연결',
      paragraphs: ['`input()`에서 받은 `"2"`는 정수로 바꿀 수 있습니다. `"두잔"`을 넣으면 정수로 바꾸는 줄에서 `ValueError`가 납니다.', '실습에서는 `people = 3`과 수량 2로 복원한 뒤 저장합니다. 다음 강의에서는 `if`로 조건이 맞을 때 실행할 줄을 고릅니다.'],
      takeaway: '입력값을 바꾸고, 어느 줄이 실행됐는지 설명할 수 있습니다.',
      examples: [
        { label: '2 입력', lines: ['americano_qty_text = "2"', 'americano_qty = int(americano_qty_text)', 'print(americano_qty)'], out: ['2'] },
        { label: '두잔 입력', lines: ['americano_qty_text = "두잔"', 'americano_qty = int(americano_qty_text)', 'print(americano_qty)'], error: "ValueError: invalid literal for int() with base 10: '두잔'" },
      ],
      exercise: { question: 'AI와 함께 확인하기', steps: ['코드와 에러 전문, 입력값, 예상한 결과를 함께 전달합니다.', '고친 코드부터 받기 전에 실행이 멈춘 줄과 이유를 설명해 달라고 요청합니다.'] },
    },
  ],
]

function emailExamples(withLength: boolean): Example[] {
  const inputs = withLength
    ? [{ label: '짧은 값', value: 'a@b' }, { label: '@가 두 개', value: 'x@@abc' }]
    : [{ label: '기본', value: '  Nuri@Example.COM ' }, { label: '@ 없음', value: 'nuri.example.com' }, { label: '중간 공백', value: 'nuri @example.com' }]
  return inputs.map(({ label, value }) => {
    const clean = value.trim().toLowerCase()
    const passes = clean.includes('@') && !clean.includes(' ') && (!withLength || clean.length >= 6)
    return {
      label,
      lines: [
        `email = "${value}"`,
        'clean_email = email.strip().lower()',
        'has_at = "@" in clean_email',
        'has_space = " " in clean_email',
        ...(withLength ? ['long_enough = len(clean_email) >= 6'] : []),
        'passes_rule = has_at and not has_space',
        ...(withLength ? ['passes_rule = passes_rule and long_enough'] : []),
        'print(clean_email, passes_rule)',
      ],
      out: [`${clean} ${passes ? 'True' : 'False'}`],
    }
  })
}
