import type { SceneOpener } from './IntroLesson'
import teacher1 from './teacher/06-1-while.webp'
import teacher2 from './teacher/06-2-break-continue.webp'
import teacher3 from './teacher/06-3-for.webp'
import teacher4 from './teacher/06-4-loop-patterns.webp'
import teacher5 from './teacher/06-5-expense-total.webp'

/* Lecture 06 openers, one per chapter, shown before the first scene. The picture is the one made for that chapter
   (python-teacher-57, named by chapter id). 6-2 and 6-4 carry a `definition`: their first concept demo explains only
   `break` and 누적, not the whole chapter topic. 6-1 and 6-3 open with a question because their first demo starts with
   the definition of 반복문 and `for`. 6-5's first scene (실습 안내) has no demo, so its opener leads straight to the guide.
   6-2 spinning wheel and 6-3 flower pots are analogies for the opener only (강의 소유자 결정, 2026-12-23); the scenes keep
   the drawers and the inspector. 6-1: the picture shows two cookies and the 쿠키 판매 scene starts with three, so the
   opener gives no count. 6-3: the pots look like one plant growing, so the opener says there are three pots. */
export const openers06: readonly SceneOpener[] = [
  { // 6-1
    image: teacher1, alt: '쟁반의 쿠키를 집게로 집어 접시에 옮기는 강사', title: 'while이란?',
    lead: '쟁반에 쿠키가 있는 동안 하나씩 접시에 옮겨 담습니다. 이 일은 언제 멈춰야 할까요?',
    facts: [['쿠키가 있다', '하나 옮긴다'], ['옮긴 뒤', '다시 확인한다'], ['쿠키가 없다', '?']], action: '반복문 알아보기' },
  { // 6-2
    image: teacher2, alt: '빠르게 도는 돌림판 앞에서 정지 표시가 있는 손바닥을 내민 강사', title: 'break와 continue란?',
    definition: '`break`와 `continue`는 돌고 있는 반복의 흐름을 중간에 바꾸는 명령입니다.',
    lead: '빠르게 도는 돌림판을 손으로 멈춰 세웁니다. 명단에서 찾던 손님이 나왔다면 남은 손님도 확인해야 할까요?',
    facts: [['대기 명단', '김 · 이 · 박 · 최'], ['찾는 손님', '박'], ['찾은 뒤 남은 손님', '?']], action: '반복 멈춰 보기' },
  { // 6-3
    image: teacher3, alt: '나란히 놓인 화분 세 개 중 가운데 화분에 물을 주는 강사', title: 'for란?',
    lead: '화분 세 개에 하나씩 차례로 물을 줍니다. 화분이 몇 개인지 몰라도 빠짐없이 줄 수 있을까요?',
    facts: [['한 잔 담은 손님', '출력 1줄'], ['세 잔 담은 손님', '출력 3줄'], ['몇 잔인지 모를 때', '?']], action: '하나씩 처리해 보기' },
  { // 6-4
    image: teacher4, alt: '여러 색 구슬을 체에 올려 노란 구슬만 그릇에 거르는 강사', title: '세 가지 패턴이란?',
    definition: '**세 가지 패턴**은 반복문으로 결과를 만드는 대표적인 방법입니다. 값을 하나로 모으거나, 맞는 값만 거르거나, 값마다 바꿉니다.',
    lead: '체로 노란 구슬만 걸러 그릇에 담았습니다. 아래 일에는 어떤 패턴이 맞을까요?',
    facts: [['세 잔 가격 더하기', '모으기'], ['라테 메뉴만 고르기', '?'], ['이메일 글자 다듬기', '?']], action: '모으기부터 보기' },
  { // 6-5
    image: teacher5, alt: '햄버거와 영수증 더미를 앞에 두고 계산기를 든 강사', title: '식비 합계 구하기',
    lead: '영수증 더미에서 식비만 골라 더하려고 합니다. 눈으로 찾은 값과 코드로 구한 값이 같을까요?',
    facts: [['지출 기록', '3건'], ['눈으로 찾은 식비', '23,000원'], ['코드로 구한 식비', '?']], action: '실습 단계 보기' },
]
