import type { SceneOpener } from './IntroLesson'

/* Lecture 10 openers, one per chapter, shown before the first scene. There is no teacher picture yet: add
   `image: teacherN` and `alt` when the six pictures are ready (docs/chapters/chapter-10.md). What the next screens will
   answer stays as `?`. 10-1 to 10-5 carry a `definition` because the chapter name is a new word or their first concept demo
   explains something else; 10-6 leads straight to the practice guide. */
export const openers10: readonly SceneOpener[] = [
  { // 10-1
    title: '모듈이란?',
    definition: '**모듈**은 함수와 변수를 모아 다른 코드에서 가져다 쓸 수 있게 한 묶음입니다.',
    lead: '강의 09의 저장 함수를 다른 노트북에서도 쓰려면 정의를 또 복사해야 할까요?',
    facts: [['복사한 곳', '노트북 3개'], ['한 곳만 고치면', '?'], ['복사하지 않고 쓰는 방법', '?']], action: '복사한 함수 보기' },
  { // 10-2
    title: '내 함수도 모듈이 될까?',
    definition: '**내 모듈**은 내가 만든 함수와 변수를 담아 저장한 `.py` 파일입니다.',
    lead: '강의 08의 카페 함수 세 개를 파일로 옮깁니다. 노트북에서 만든 메뉴판을 모듈도 볼 수 있을까요?',
    facts: [['파일 이름', 'cafe_tools.py'], ['가져올 때 쓰는 이름', '?'], ['파일을 고친 뒤 할 일', '?']], action: '파일로 만들기' },
  { // 10-3
    title: '클래스란?',
    definition: '**클래스**는 담을 자료와 할 수 있는 일을 함께 정해 둔 설계입니다.',
    lead: '이름과 가격을 가진 음료가 100개라면 이름표를 100번 적어야 할까요?',
    facts: [['type("아메리카노")', "<class 'str'>"], ['음료를 만드는 틀', '?'], ['한 음료의 가격을 바꾸면', '?']], action: '이미 본 class 보기' },
  { // 10-4
    title: '메서드란?',
    definition: '**메서드**는 클래스 안에 정의해 인스턴스로 부르는 함수입니다.',
    lead: '음료에게 라벨을 말해 달라고 하면 이름과 가격을 따로 건네야 할까요?',
    facts: [['부르는 모양', 'americano.label()'], ['괄호가 비었는데 넣은 값', '?'], ['테이블 두 개의 장바구니', '?']], action: '틀 안의 함수 보기' },
  { // 10-5
    title: '상속이란?',
    definition: '**상속**은 있는 클래스의 속성과 메서드를 물려받아 새 클래스를 만드는 일입니다.',
    lead: '배지만 하나 더 있는 시그니처 음료를 위해 음료 틀을 처음부터 다시 만들어야 할까요?',
    facts: [['보통 음료의 기능', 'label()'], ['시그니처에 새로 적을 것', '?'], ['보통 음료도 배지를 쓸까', '?']], action: '물려받은 틀 보기' },
  { // 10-6
    title: '사람마다 지출 장부를',
    lead: '함수는 모듈에 모으고, 장부는 사람마다 한 권씩 만듭니다. 코드의 자리가 바뀌어도 합계가 같을까요?',
    facts: [['민수의 전체 지출', '24,500원'], ['민수의 식비', '2건 23,000원'], ['서연이 간식을 사면 민수의 합계는', '?']], action: '실습 단계 보기' },
]
