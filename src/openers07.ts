import type { SceneOpener } from './IntroLesson'
import teacher1 from './teacher/07-1-dict.webp'
import teacher2 from './teacher/07-2-dict-edit.webp'
import teacher3 from './teacher/07-3-dict-loop.webp'
import teacher4 from './teacher/07-4-dict-list.webp'
import teacher5 from './teacher/07-5-set.webp'
import teacher6 from './teacher/07-6-expense-dict.webp'

/* Lecture 07 openers, one per chapter, shown before the first scene. 7-1 and 7-2 use the two pictures that fit from the
   earlier 50-picture set (07-01 키와 값, 07-03 항목 추가와 수정); 7-3 to 7-6 were drawn for these chapters
   (python-teacher-07, 2026-12-24). The key and drawer (7-1), the file box (7-2), the sticker board (7-5) and the two
   receipt boxes (7-6) are analogies for the opener only; the scenes keep the lockers and the roll book.
   7-3: the lockers stay shut and he points at a label, because `for` gives the keys, not the values.
   7-5: the board has four stickers so the count is not read as the answer (three kinds).
   7-1, 7-2 and 7-4 carry a `definition` because their first concept demo explains one part, not the chapter topic. */
export const openers07: readonly SceneOpener[] = [
  { // 7-1
    image: teacher1, alt: '열쇠를 들고 별이 붙은 서랍 옆에서 웃는 강사', title: '딕셔너리란?',
    definition: '**딕셔너리**는 값마다 찾을 이름을 붙여 함께 보관하는 자료형입니다.',
    lead: '열쇠로 별이 붙은 서랍을 바로 엽니다. 가격도 몇 번 칸인지 세지 않고 메뉴 이름으로 바로 꺼낼 수 있을까요?',
    facts: [['찾는 메뉴', '바닐라라테'], ['번호로 찾기', '2번 칸, 5,500원'], ['이름으로 찾기', '?']], action: '가격 찾아 보기' },
  { // 7-2
    image: teacher2, alt: '칸마다 파일이 꽂힌 나무 상자에 빈 이름표를 끼우는 강사', title: '넣고, 빼고, 묻기',
    definition: '딕셔너리는 만든 뒤에도 키와 값의 쌍을 **추가·수정·삭제**할 수 있고, 키가 있는지 물을 수 있습니다.',
    lead: '파일 상자에 새 이름표를 끼웁니다. 이미 있는 이름표로 또 넣으면 어떻게 될까요?',
    facts: [['없던 이름표로 넣으면', '추가'], ['있는 이름표로 넣으면', '?'], ['없는 이름표를 물으면', '?']], action: '가격표 고쳐 보기' },
  { // 7-3
    image: teacher3, alt: '문이 닫힌 사물함 세 칸 앞에서 가운데 케이크 이름표를 가리키는 강사', title: '딕셔너리 돌기란?',
    lead: '사물함 앞을 지나며 한 칸씩 확인합니다. `for`로 돌 때 나오는 것은 이름표일까요, 안에 든 물건일까요?',
    facts: [['리스트를 돌면', '값이 나온다'], ['딕셔너리를 돌면', '?'], ['투표 여섯 장을 세면', '?']], action: '하나씩 꺼내 보기' },
  { // 7-4
    image: teacher4, alt: '같은 양식의 종이가 여러 장 꽂힌 클립보드를 들고 한 장을 넘기는 강사', title: '리스트와 딕셔너리를 함께',
    definition: '같은 모양의 자료가 여러 건이면 **딕셔너리를 리스트에 담습니다**. 리스트는 건수를, 딕셔너리는 한 건의 항목을 맡습니다.',
    lead: '클립보드에 같은 양식의 종이가 여러 장 있습니다. 칸을 번호로만 읽는다면, 앞에 날짜 칸이 하나 더 생겼을 때 2번은 무엇일까요?',
    facts: [['식비 · 누리 카페 · 14000', '2번은 금액'], ['날짜 · 식비 · 누리 카페 · 14000', '2번은 ?']], action: '칸에 이름 붙이기' },
  { // 7-5
    image: teacher5, alt: '별이 이미 붙은 스티커 판을 들고 별 스티커를 하나 더 든 채 놀란 강사', title: '집합이란?',
    lead: '별 스티커를 더 붙이려는데 판에 이미 별이 있습니다. 같은 것을 한 번만 붙인다면, 주문 여섯 건은 몇 종류일까요?',
    facts: [['주문', '6건'], ['카페라테', '3번 나옴'], ['종류', '?']], action: '종류만 세어 보기' },
  { // 7-6
    image: teacher6, alt: '영수증을 포크 상자와 버스 상자에 나눠 넣는 강사', title: '분류별로 집계하기',
    lead: '영수증을 포크 상자와 버스 상자에 나눠 넣습니다. 분류가 몇 가지인지 몰라도 코드로 한 번에 나눠 더할 수 있을까요?',
    facts: [['지출 기록', '3건'], ['식비', '23,000원'], ['분류가 늘어나면', '?']], action: '실습 단계 보기' },
]
