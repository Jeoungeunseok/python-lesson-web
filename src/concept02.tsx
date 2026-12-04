import { conceptIntro, type Concept } from './conceptScene'

const concepts = [
  {
    title: '변수',
    definition: '파이썬에서 변수는 실행 중에 값을 저장해 두고 필요할 때 그 값을 꺼내 쓰는 이름입니다.',
    takeaway: '영수증 문구와 계산에서 같은 수량 이름을 사용해 보세요.',
    parts: [
      { title: '저장할 값', icon: 'hash', example: '`2`', caption: '기억해 둘 수량은 2입니다.' },
      { title: '이름표 붙이기', icon: 'tag', example: '`qty = 2`', caption: '오른쪽 값 2를 왼쪽 이름 qty에 담습니다.' },
      { title: '이름으로 꺼내기', icon: 'terminal', example: '`print(qty)` → `2`', caption: '이름을 부르면 보관한 값을 꺼낼 수 있습니다.' },
    ],
  },
  {
    title: '자료형',
    definition: '자료형은 값의 종류입니다. 값의 종류에 따라 같은 연산 기호도 다른 일을 합니다.',
    takeaway: '예시에서 숫자와 글자에 각각 더하기 기호를 써 봅니다.',
    parts: [
      { title: '모양이 닮은 값', icon: 'search', example: '`2`와 `"2"`', caption: '두 값은 모양이 닮았지만 따옴표 유무에 따라 종류가 달라집니다.' },
      { title: '정수끼리 더하기', icon: 'calculator', example: '`2 + 3` → `5`', caption: '정수끼리 더하면 합계를 계산합니다.' },
      { title: '문자열끼리 잇기', icon: 'text', example: '`"2" + "3"` → `"23"`', caption: '문자열끼리 더하면 두 글자를 이어 붙입니다.' },
    ],
  },
  {
    title: '문자열',
    definition: '문자열은 글자가 순서대로 이어진 값입니다. 파이썬 코드에서는 따옴표로 글자의 범위를 표시합니다.',
    takeaway: '예시에서 문자열을 만들고 필요한 글자를 꺼내 봅니다.',
    parts: [
      { title: '원하는 글자', icon: 'text', example: '라테', caption: '영수증에 쓸 메뉴 이름을 준비합니다.' },
      { title: '변수에 담기', icon: 'tag', example: '`menu = "라테"`', caption: '따옴표로 묶어서 메뉴 이름 전체를 문자열 값으로 담습니다.' },
      { title: '화면에 출력', icon: 'terminal', example: '`print(menu)` → 라테', caption: '실행 결과에는 문자열 안에 담긴 글자가 나옵니다.' },
    ],
  },
  {
    title: '형변환',
    definition: '형변환은 값을 다른 자료형으로 바꾼 새 값을 얻는 작업입니다.',
    takeaway: '계산 전에 자료형을 확인하고 어떤 값이 변환되는지 살펴보세요.',
    parts: [
      { title: '입력받은 문자열', icon: 'text', example: '`"3000"`', caption: '처음 받은 값은 숫자처럼 보이는 문자열입니다.' },
      { title: '정수로 바꾸기', icon: 'loop', example: '`int("3000")` → `3000`', caption: 'int()가 계산에 쓸 수 있는 정수 값을 돌려줍니다.' },
      { title: '숫자로 계산', icon: 'calculator', example: '`3000 + 500` → `3500`', caption: '새로 얻은 정수로 합계를 계산합니다.' },
    ],
  },
  {
    title: '입력받는 영수증',
    definition: '수량을 입력받아 계산할 수 있는 값으로 바꾼 뒤 영수증을 만드는 프로그램입니다.',
    takeaway: '예시에서 원하는 수량을 직접 입력하고 영수증 합계를 확인합니다.',
    parts: [
      { title: '수량 입력', icon: 'notebook', example: '`input()` → `"1"`', caption: '손님이 입력한 수량은 문자열로 들어옵니다.' },
      { title: '변환하고 계산', icon: 'calculator', example: '`4500 * int("1") + 5000`', caption: '수량을 정수로 바꾸고 아메리카노와 카페라테 값을 더합니다.' },
      { title: '영수증 결과', icon: 'receipt', example: '합계 9,500원', caption: '입력한 수량에 맞춰 두 메뉴의 합계를 표시합니다.' },
    ],
  },
] as const satisfies readonly Concept[]

export function chapterTwoIntro(index: number) {
  return conceptIntro(concepts[index])
}
