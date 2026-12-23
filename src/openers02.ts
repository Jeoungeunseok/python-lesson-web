import type { SceneOpener } from './IntroLesson'
import teacher1 from './teacher/02-1-variable.webp'
import teacher2 from './teacher/02-2-types.webp'
import teacher3 from './teacher/02-3-strings.webp'
import teacher4 from './teacher/02-4-convert.webp'
import teacher5 from './teacher/02-5-receipt-tool.webp'

/* Lecture 02 openers, one per chapter, shown before the first scene. The picture is the one made for that chapter
   (python-teacher-57, named by chapter id). 2-1 and 2-4 carry a `definition` because their first concept demo explains
   another term (hard-coding, TypeError); 2-2 and 2-3 open with a question because their first demo starts with the
   same definition. 2-5's first scene (실습 안내) has no demo, so its opener leads straight to the guide.
   2-4: the machine in the picture is used as the analogy (강의 소유자 결정, 2026-12-23); the scenes keep cup and bottle. */
export const openers02: readonly SceneOpener[] = [
  { // 2-1
    image: teacher1, alt: '이름표가 달린 파란 상자에 노란 블록을 넣으며 웃는 강사', title: '변수란?',
    definition: '**변수**(variable)는 값을 저장해 두고 이름으로 불러 쓰는 것입니다.',
    lead: '그림처럼 상자에 이름표를 붙여 두면 열어 보지 않아도 무엇이 들었는지 압니다. 지난 영수증의 수량 2도 이름표 상자에 담을 수 있습니다.',
    facts: [['문구', '아메리카노 2잔'], ['계산식', '4500 * 2 + 5000'], ['3잔으로 바꿀 때 고칠 곳', '?']], action: '변수가 필요한 이유 보기' },
  { // 2-2
    image: teacher2, alt: '한 손에 주사위 세 개, 다른 손에 색 구슬 줄을 든 강사', title: '자료형이란?',
    lead: '주사위는 개수를 세고, 구슬 줄은 한 알씩 이어 붙입니다. `4500`과 `"4500"`도 모양은 닮았는데, 파이썬은 둘을 같은 값으로 볼까요?',
    facts: [['4500 + 5000', '9500'], ['"4500" + "5000"', '?'], ['두 값의 자료형', '?']], action: '자료형 알아보기' },
  { // 2-3
    image: teacher3, alt: 'C · A · T 글자 카드를 들고, 아래에 이어진 CAT이 빛나는 강사', title: '문자열이란?',
    lead: '그림처럼 글자가 한 칸씩 줄지어 서면 문자열이 됩니다. 영수증 날짜에서 월과 일만 꺼내려면 어떻게 해야 할까요?',
    facts: [['가게 이름', '"누리 카페"'], ['날짜', '"2026-09-25"'], ['09월 25일로 바꾸기', '?']], action: '문자열 다뤄 보기' },
  { // 2-4
    image: teacher4, alt: '노란 블록을 기계 깔때기에 넣자 컨베이어로 노란 공이 나오고, 옆에서 웃는 강사', title: '형변환이란?',
    definition: '**형변환**은 `"10000"` 같은 문자열을 계산할 수 있는 숫자로, 또는 숫자를 문자열로 바꾸는 것입니다.',
    lead: '그림의 기계처럼 넣은 값을 다른 종류로 바꿔 내보내는 것이 형변환입니다. 준비 셀의 금액 `"10000"`에 500을 더하려면 무엇을 먼저 해야 할까요?',
    facts: [['amount_text', '"10000"'], ['더할 금액', '500'], ['amount_text + 500', '?']], action: '더해 보기' },
  { // 2-5
    image: teacher5, alt: '영수증이 나오는 주문 단말기의 노란 버튼을 누르며 생각하는 강사', title: '입력받는 영수증 도구 만들기',
    lead: '그림처럼 수량만 넣으면 영수증이 나오는 도구를 만듭니다. 2잔을 입력하면 합계는 얼마일까요?',
    facts: [['아메리카노', '4,500원 × 입력 수량'], ['카페라테', '5,000원 × 1잔'], ['2잔 입력 시 합계', '?']], action: '실습 단계 보기' },
]
