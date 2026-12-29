import type { SceneOpener } from './IntroLesson'
import teacher1 from './teacher/10-1-module.webp'
import teacher2 from './teacher/10-2-my-module.webp'
import teacher3 from './teacher/10-3-class.webp'
import teacher4 from './teacher/10-4-method.webp'
import teacher5 from './teacher/10-5-inherit.webp'
import teacher6 from './teacher/10-6-expense-book.webp'

/* Lecture 10 openers, one per chapter, shown before the first scene. The six pictures were made for these chapters
   (강의 소유자, 2026-12-26, python-teacher-10-v2). They use the same card box, mould and account books as the scenes.
   What the next screens will answer stays as `?`. 10-1 to 10-5 carry a `definition` because the chapter name is a new word
   or their first concept demo explains something else; 10-6 leads straight to the practice guide. */
export const openers10: readonly SceneOpener[] = [
  { // 10-1
    image: teacher1, alt: '카드 상자에서 크루아상 레시피 카드를 꺼내 들고 웃는 강사', title: '모듈이란?',
    definition: '**모듈**은 함수와 변수를 모아 다른 코드에서 가져다 쓸 수 있게 한 묶음입니다.',
    lead: '상자에서 필요한 카드를 꺼내 씁니다. 강의 09의 저장 함수도 정의를 또 복사하지 않고 꺼내 쓸 수 있을까요?',
    facts: [['복사한 곳', '노트북 3개'], ['한 곳만 고치면', '?'], ['복사하지 않고 쓰는 방법', '?']], action: '복사한 함수 보기' },
  { // 10-2
    image: teacher2, alt: '카드가 가득한 상자를 힘껏 선반에 올리는 강사', title: '내 함수도 모듈이 될까?',
    definition: '**내 모듈**은 내가 만든 함수와 변수를 담아 저장한 `.py` 파일입니다.',
    lead: '카드 상자를 만들어 선반에 올리듯, 카페 함수 세 개를 파일로 옮깁니다. 노트북에서 만든 메뉴판을 모듈도 볼 수 있을까요?',
    facts: [['파일 이름', 'cafe_tools.py'], ['가져올 때 쓰는 이름', '?'], ['파일을 고친 뒤 할 일', '?']], action: '파일로 만들기' },
  { // 10-3
    image: teacher3, alt: '붕어빵 틀을 열고 똑같은 붕어빵 두 개를 보며 놀라는 강사', title: '클래스란?',
    definition: '**클래스**는 담을 자료와 할 수 있는 일을 함께 정해 둔 설계입니다.',
    lead: '틀 하나로 붕어빵을 여러 개 굽습니다. 이름과 가격을 가진 음료가 100개라면 이름표를 100번 적어야 할까요?',
    facts: [['type("아메리카노")', "<class 'str'>"], ['음료를 만드는 틀', '?'], ['한 음료의 가격을 바꾸면', '?']], action: '이미 본 class 보기' },
  { // 10-4
    image: teacher4, alt: '접시 위 붕어빵이 하는 말에 귀를 기울이는 강사', title: '메서드란?',
    definition: '**메서드**는 클래스 안에 정의해 인스턴스로 부르는 함수입니다.',
    lead: '붕어빵이 자기 속을 스스로 말합니다. 음료에게 라벨을 말해 달라고 하면 이름과 가격을 따로 건네야 할까요?',
    facts: [['부르는 모양', 'americano.label()'], ['괄호가 비었는데 넣은 값', '?'], ['테이블 두 개의 장바구니', '?']], action: '틀 안의 함수 보기' },
  { // 10-5
    image: teacher5, alt: '나란한 붕어빵 틀 두 개 중 하나에 별을 다는 강사', title: '상속이란?',
    definition: '**상속**은 있는 클래스의 속성과 메서드를 물려받아 새 클래스를 만드는 일입니다.',
    lead: '틀 하나에 별 도장만 더 답니다. 배지만 하나 더 있는 시그니처 음료를 위해 음료 틀을 처음부터 다시 만들어야 할까요?',
    facts: [['보통 음료의 기능', 'label()'], ['시그니처에 새로 적을 것', '?'], ['보통 음료도 배지를 쓸까', '?']], action: '물려받은 틀 보기' },
  { // 10-6
    image: teacher6, alt: '표가 그려진 주황색 장부와 초록색 장부를 들고 윙크하는 강사', title: '사람마다 지출 장부를',
    lead: '장부를 사람마다 한 권씩 만들고, 함수는 모듈에 모읍니다. 코드의 자리가 바뀌어도 합계가 같을까요?',
    facts: [['민수의 전체 지출', '24,500원'], ['민수의 식비', '2건 23,000원'], ['서연이 간식을 사면 민수의 합계는', '?']], action: '실습 단계 보기' },
]
