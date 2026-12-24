import type { SceneOpener } from './IntroLesson'
import teacher1 from './teacher/07-1-dict.webp'
import teacher2 from './teacher/07-2-dict-edit.webp'

/* Lecture 07 openers, one per chapter, shown before the first scene. python-teacher-57 has no picture for lecture 07,
   so 7-1 and 7-2 use the two that fit from the earlier 50-picture set (07-01 키와 값, 07-03 항목 추가와 수정; 강의 소유자 결정,
   2026-12-24) and 7-3 to 7-6 stay text-only. When a picture arrives, save it as src/teacher/07-N-id.webp and add `image`
   and `alt`. The key and drawer (7-1) and the file box (7-2) are analogies for the opener only; the scenes keep the lockers.
   07-02 (an open drawer with an apple) is not used: before 7-3 it would read as if `for` gave the values.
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
    title: '딕셔너리 돌기란?',
    lead: '검수원이 이번에는 사물함 앞을 걷습니다. 손에 드는 것은 이름표일까요, 안에 든 물건일까요?',
    facts: [['리스트를 돌면', '값이 나온다'], ['딕셔너리를 돌면', '?'], ['투표 여섯 장을 세면', '?']], action: '하나씩 꺼내 보기' },
  { // 7-4
    title: '리스트와 딕셔너리를 함께',
    definition: '같은 모양의 자료가 여러 건이면 **딕셔너리를 리스트에 담습니다**. 리스트는 건수를, 딕셔너리는 한 건의 항목을 맡습니다.',
    lead: '지출 한 건의 2번 칸이 금액이었습니다. 앞에 날짜가 한 칸 더 생기면 2번은 무엇일까요?',
    facts: [['식비 · 누리 카페 · 14000', '2번은 금액'], ['날짜 · 식비 · 누리 카페 · 14000', '2번은 ?']], action: '칸에 이름 붙이기' },
  { // 7-5
    title: '집합이란?',
    lead: '하루 주문이 여섯 건입니다. 사장님은 “몇 잔?”이 아니라 “몇 종류?”를 묻습니다.',
    facts: [['주문', '6건'], ['카페라테', '3번 나옴'], ['종류', '?']], action: '종류만 세어 보기' },
  { // 7-6
    title: '분류별로 집계하기',
    lead: '강의 06에서는 식비 하나만 골라 더했습니다. 분류가 몇 가지인지 몰라도 한 번에 나눠 더할 수 있을까요?',
    facts: [['지출 기록', '3건'], ['식비', '23,000원'], ['분류가 늘어나면', '?']], action: '실습 단계 보기' },
]
