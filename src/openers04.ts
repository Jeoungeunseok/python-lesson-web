import type { SceneOpener } from './IntroLesson'
import teacher1 from './teacher/04-1-if.webp'
import teacher2 from './teacher/04-2-else.webp'
import teacher3 from './teacher/04-3-elif.webp'
import teacher4 from './teacher/04-4-condition-patterns.webp'
import teacher5 from './teacher/04-5-receipt-if.webp'

/* Lecture 04 openers, one per chapter, shown before the first scene. The picture is the one made for that chapter
   (python-teacher-57, named by chapter id). Only 4-4 carries a `definition`: its first concept demo explains 중첩 조건문,
   not the chapter's topic. The others open with a question because their first demo starts with the same definition.
   4-5's first scene (실습 안내) has no demo, so its opener leads straight to the guide.
   4-3 traffic light and 4-4 tangled cables are analogies for the opener only (강의 소유자 결정, 2026-12-23); the scenes
   keep the sorting rail and the door inside a door. 4-5: the warning sign on the receipt goes with the wrong input
   "두잔", never with the normal 2-cup receipt. */
export const openers04: readonly SceneOpener[] = [
  { // 4-1
    image: teacher1, alt: '비구름 아래에서 노란 우산을 펴 든 강사', title: '조건문이란?',
    lead: '비가 오면 우산을 챙기고 현관문을 나섭니다. 비가 오지 않는 날에는 어떤 일을 건너뛸까요?',
    facts: [['비가 온다', '우산을 챙긴다'], ['비가 오지 않는다', '?'], ['현관문', '항상 나선다']], action: '조건문 알아보기' },
  { // 4-2
    image: teacher2, alt: '왼쪽 파란 화살표와 오른쪽 노란 화살표가 있는 갈림길 앞에서 고민하는 강사', title: 'else란?',
    lead: '갈림길 앞에 섰습니다. 입장 기준이 19세 이상이면, 17세 손님은 어느 길로 가야 할까요?',
    facts: [['입장 기준', '19세 이상'], ['손님 나이', '17세'], ['가야 할 길', '?']], action: '갈림길 살펴보기' },
  { // 4-3
    image: teacher3, alt: '가운데 노란불이 켜진 신호등을 가리키며 수첩을 든 강사', title: 'elif란?',
    lead: '신호등은 불이 세 개이고 한 번에 하나만 켜집니다. 배송비도 세 가지 중 하나입니다. 35,000원을 주문하면 배송비는 얼마일까요?',
    facts: [['50,000원 이상', '무료'], ['30,000원 이상', '1,500원'], ['그 밖', '3,000원']], action: '배송비 골라 보기' },
  { // 4-4
    image: teacher4, alt: '엉킨 전선 더미에서 파란 선과 노란 선을 골라 정리한 강사', title: '조건 다듬기란?',
    definition: '**조건 다듬기**는 겹친 조건을 읽기 쉽게 정리하고, 잘못된 입력을 계산하기 전에 막도록 조건문을 고쳐 쓰는 일입니다.',
    lead: '엉킨 선은 하나씩 풀어야 어디로 이어지는지 보입니다. 로그인과 나이를 모두 확인해야 한다면 무엇부터 물어볼까요?',
    facts: [['주문 조건', '로그인 · 19세 이상'], ['손님', '로그인함 · 17세'], ['보여 줄 안내', '?']], action: '조건 풀어 보기' },
  { // 4-5
    image: teacher5, alt: '빨간 경고 표시가 있는 영수증을 돋보기로 살펴보는 강사', title: '입력을 검사하는 영수증 만들기',
    lead: '돋보기로 살피듯 계산하기 전에 입력부터 확인합니다. 수량에 “두잔”이라고 쓰면 영수증은 무엇을 해야 할까요?',
    facts: [['아메리카노', '4,500원 × 입력 수량'], ['입력한 수량', '"두잔"'], ['영수증의 안내', '?']], action: '실습 단계 보기' },
]
