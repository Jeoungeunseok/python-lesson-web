import { conceptIntro, type Concept } from './conceptScene'

/* Lecture 03 · the concept each chapter opens with: the term's programming definition, then
   one short demonstration played once before the learner-controlled examples. */
const concepts = [
  {
    title: '산술 연산자',
    definition: '산술 연산자는 숫자 값으로 더하기·빼기·곱하기·나누기 같은 계산을 해서 새 숫자 값을 만드는 기호입니다.',
    takeaway: '예시에서 영수증 합계를 계산하고, 몫·나머지·계산 순서를 버튼으로 하나씩 확인합니다.',
    parts: [
      { title: '계산할 두 값', icon: 'hash', example: '`14000`과 `3`', caption: '영수증 합계 14,000원과 인원 3명을 준비합니다.' },
      { title: '연산자 고르기', icon: 'calculator', example: '`14000 // 3` · `14000 % 3`', caption: '//는 몫을, %는 나머지를 구하는 산술 연산자입니다.' },
      { title: '새 값', icon: 'terminal', example: '`4666` · `2`', caption: '계산 결과로 새 숫자 값이 나옵니다. 4,666원씩 내면 2원이 남습니다.' },
    ],
  },
  {
    title: '복합 대입 연산자',
    definition: '복합 대입 연산자는 변수의 지금 값에 계산을 적용하고, 그 결과를 같은 변수에 다시 담는 기호입니다.',
    takeaway: '예시에서 메뉴 금액을 합계에 차례로 더하고 환불을 빼 봅니다.',
    parts: [
      { title: '지금 값', icon: 'tag', example: '`total` → `9000`', caption: 'total에는 아메리카노 두 잔 값 9,000원이 들어 있습니다.' },
      { title: '계산하기', icon: 'calculator', example: '`total += 5000`', caption: '지금 값 9,000에 카페라테 5,000을 더합니다.' },
      { title: '다시 담기', icon: 'check', example: '`total` → `14000`', caption: '계산 결과 14,000이 같은 이름 total에 다시 담깁니다.' },
    ],
  },
  {
    title: '비교 연산자',
    definition: '비교 연산자는 두 값을 비교해 결과로 `True` 또는 `False`를 돌려주는 연산자입니다. 이 결과의 자료형은 `bool`입니다.',
    takeaway: '예시에서 합계를 기준과 비교하고, 기준과 같은 값에서 결과가 어떻게 달라지는지 확인합니다.',
    parts: [
      { title: '비교할 두 값', icon: 'hash', example: '`14000`과 `15000`', caption: '합계 14,000원과 연습용 기준 15,000원을 준비합니다.' },
      { title: '질문하기', icon: 'search', example: '`14000 >= 15000`', caption: '>=는 왼쪽 값이 오른쪽 값보다 크거나 같은지 묻습니다.' },
      { title: '답', icon: 'check', example: '`False`', caption: '14,000원은 기준보다 작으므로 답은 False입니다.' },
    ],
  },
  {
    title: '논리 연산자',
    definition: '논리 연산자는 `True`·`False` 값을 묶거나 뒤집어 하나의 `True`·`False`를 만드는 연산자입니다. `and`, `or`, `not`이 있습니다.',
    takeaway: '예시에서 두 질문의 답을 and와 or로 묶고, not으로 뒤집어 봅니다.',
    parts: [
      { title: '질문 두 개의 답', icon: 'list', example: '식비인가? `True` · 15,000원 이상? `False`', caption: '각 질문의 답을 먼저 따로 구합니다.' },
      { title: '묶기', icon: 'fork', example: '`True and False`', caption: 'and는 두 답이 모두 True일 때만 True입니다.' },
      { title: '하나의 답', icon: 'check', example: '`False`', caption: '금액 조건이 False이므로 묶은 결과도 False입니다.' },
    ],
  },
  {
    title: '포함 여부 연산자',
    definition: '`in`은 왼쪽 값이 오른쪽 값 안에 들어 있는지 확인해 `True` 또는 `False`를 돌려주는 연산자입니다. `not in`은 들어 있지 않은지 확인합니다.',
    takeaway: '예시에서 가게 이름 안에 특정 글자가 들어 있는지 확인하고, 전체 값 비교와 구분합니다.',
    parts: [
      { title: '찾을 글자', icon: 'text', example: '`"카페"`', caption: '찾을 글자는 카페입니다.' },
      { title: '안에서 찾기', icon: 'search', example: '`"카페" in "누리 카페"`', caption: '가게 이름 안을 앞에서부터 살펴봅니다.' },
      { title: '답', icon: 'check', example: '`True`', caption: '누리 카페 안에 카페가 들어 있으므로 True입니다.' },
    ],
  },
  {
    title: '계산과 판단을 붙인 영수증',
    definition: '입력받은 수량으로 합계를 계산하고, 비교·논리·포함 검사로 판단한 결과를 함께 출력하는 프로그램입니다.',
    takeaway: '예시에서 결과를 먼저 예상한 뒤 버튼으로 계산과 판단을 한 단계씩 확인합니다.',
    parts: [
      { title: '입력 변환', icon: 'notebook', example: '`int("2")` → `2`', caption: '입력받은 수량 글자를 정수로 바꿉니다.' },
      { title: '합계와 나누기', icon: 'calculator', example: '`14000` · `4666` · `2`', caption: '합계를 누적하고, 3명이 나눈 몫과 나머지를 구합니다.' },
      { title: '판단 결과', icon: 'receipt', example: '식비이고 15,000원 이상: `False`', caption: '정한 조건을 만족하는지 True 또는 False로 출력합니다.' },
    ],
  },
] as const satisfies readonly Concept[]

export function chapterThreeIntro(index: number) {
  return conceptIntro(concepts[index])
}
