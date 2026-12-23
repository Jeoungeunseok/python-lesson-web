import type { SceneOpener } from './IntroLesson'

/* Lecture 07 openers, one per chapter, shown before the first scene. The teacher pictures
   (python-teacher-57) have none for lecture 07, so these are the text-only kind lecture 13 uses in
   the middle of a chapter. When a picture arrives, save it as src/teacher/07-N-id.webp and add
   `image` and `alt` here. 7-2 and 7-4 carry a `definition` because their first concept demo explains
   one part of the chapter, not the whole topic. */
export const openers07: readonly SceneOpener[] = [
  { // 7-1
    title: '딕셔너리란?',
    lead: '메뉴 이름은 아는데 몇 번 칸인지는 모릅니다. 이름만으로 가격을 바로 꺼낼 수 있을까요?',
    facts: [['리스트에서', '번호를 찾고 → 꺼낸다'], ['번호가 어긋나면', '틀린 가격이 나온다'], ['이름으로 바로', '?']], action: '이름으로 찾아 보기' },
  { // 7-2
    title: '넣고, 빼고, 묻기',
    definition: '딕셔너리는 만든 뒤에도 키와 값의 쌍을 **추가·수정·삭제**할 수 있고, 키가 있는지 물을 수 있습니다.',
    lead: '손님이 메뉴에 없는 녹차를 물었습니다. 프로그램이 멈추지 않게 답하려면 어떻게 해야 할까요?',
    facts: [['신메뉴가 생기면', '넣기'], ['가격이 오르면', '고치기'], ['없는 메뉴를 물으면', '?']], action: '가격표 고쳐 보기' },
  { // 7-3
    title: '사물함 앞을 걸으면?',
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
