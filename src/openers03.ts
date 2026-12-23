import type { SceneOpener } from './IntroLesson'
import teacher1 from './teacher/03-1-operators.webp'
import teacher2 from './teacher/03-2-augmented-assignment.webp'
import teacher3 from './teacher/03-3-comparison.webp'
import teacher4 from './teacher/03-4-logic.webp'
import teacher5 from './teacher/03-5-membership.webp'
import teacher6 from './teacher/03-6-receipt-operators.webp'

/* Lecture 03 openers, one per chapter, shown before the first scene. The picture is the one made for that chapter
   (python-teacher-57, named by chapter id). Only 3-4 carries a `definition`: its first concept demo explains 질문 두 개,
   not the logical operators. The others open with a question because their first demo starts with the same definition.
   3-6's first scene (실습 안내) has no demo, so its opener leads straight to the guide.
   3-3 scale and 3-4 levers are analogies for the opener only (강의 소유자 결정, 2026-12-23); the scenes keep the height
   bar and the gatekeepers. 3-3: the left pan is the heavier one, so the left is always the 15,000 limit, never the total.
   3-6: the green check must not read as "조건 만족" (2 cups → False), so the opener does not ask about the condition. */
export const openers03: readonly SceneOpener[] = [
  { // 3-1
    image: teacher1, alt: '동전 더미 옆에서 계산기의 노란 + 버튼을 누르며 윙크하는 강사', title: '산술 연산자란?',
    lead: '계산기는 + 버튼으로 두 수를 더합니다. 파이썬에서는 어떤 기호로 영수증 합계를 계산할까요?',
    facts: [['아메리카노', '4,500원 × 2잔'], ['카페라테', '5,000원 × 1잔'], ['합계', '?']], action: '영수증 계산해 보기' },
  { // 3-2
    image: teacher2, alt: '둥근 화살표가 도는 파란 저금통에 금색 동전을 넣으며 웃는 강사', title: '복합 대입 연산자란?',
    lead: '저금통에 동전을 더 넣어도 저금통은 하나입니다. 9,000원이 든 `total`에 5,000원을 더 넣으면 얼마가 될까요?',
    facts: [['지금 total', '9000'], ['더 넣을 금액', '5000'], ['다시 담은 total', '?']], action: '저금통에 넣어 보기' },
  { // 3-3
    image: teacher3, alt: '왼쪽 추가 더 커서 왼쪽으로 기운 금색 저울을 보며 생각하는 강사', title: '비교 연산자란?',
    lead: '저울 왼쪽에 기준 15,000원, 오른쪽에 합계 14,000원을 올렸다고 생각해 보세요. “합계가 기준 이상인가?”라고 물으면 파이썬은 어떤 값으로 답할까요?',
    facts: [['기준', '15,000원'], ['합계', '14,000원'], ['합계가 기준 이상인가?', '?']], action: '합계 비교해 보기' },
  { // 3-4
    image: teacher4, alt: '빨간 레버 두 개를 양손으로 잡고, 가운데 켜진 전구 뒤에서 웃는 강사', title: '논리 연산자란?',
    definition: '**논리 연산자**(`and`, `or`, `not`)는 `True`·`False` 답을 묶거나 뒤집어 새 답을 만듭니다.',
    lead: '레버 두 개를 모두 내려야 켜지는 전구가 있습니다. 하나만 내리면 켜질까요? 조건 두 개도 이렇게 묶을 수 있습니다.',
    facts: [['첫째 질문', '식비인가?'], ['둘째 질문', '15,000원 이상인가?'], ['둘 다 만족하나?', '?']], action: '질문 나눠 보기' },
  { // 3-5
    image: teacher5, alt: 'C · A · T 글자 카드 위에 돋보기를 대고 빨간 A를 찾은 강사', title: '포함 여부 연산자란?',
    lead: '돋보기로 CAT에서 A를 찾듯, 가게 이름 안에 “카페”가 들어 있는지 파이썬에게 어떻게 물어볼까요?',
    facts: [['가게 이름', '"누리 카페"'], ['찾을 글자', '"카페"'], ['들어 있나?', '?']], action: '글자 찾아보기' },
  { // 3-6
    image: teacher6, alt: '계산기를 들고 주먹을 쥔 강사와 초록 체크, 커피 영수증, 동전 더미', title: '계산하고 판단하는 영수증 만들기',
    lead: '계산기와 영수증을 하나로 합칩니다. 2잔을 입력하고 3명이 나누면 한 사람당 얼마일까요?',
    facts: [['아메리카노', '4,500원 × 입력 수량'], ['나눌 사람', '3명'], ['한 사람당 금액', '?']], action: '실습 단계 보기' },
]
