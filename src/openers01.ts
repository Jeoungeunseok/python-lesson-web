import type { SceneOpener } from './IntroLesson'
import teacher1 from './teacher/01-1-language.webp'
import teacher2 from './teacher/01-2-python.webp'
import teacher3 from './teacher/01-3-setup.webp'
import teacher4 from './teacher/01-4-run.webp'
import teacher5 from './teacher/01-5-receipt.webp'

/* Lecture 01 openers, one per chapter, shown before the first scene's concept demo. The picture is the one made for
   that chapter (python-teacher-57, named by chapter id). The concept demo right after opens with the definition, so
   these openers carry no `definition`: they ask a question and leave its answer as `?` for the demo or first example.
   1-2: the snake in the picture is used as the question; the first example shows the name comes from Monty Python. */
export const openers01: readonly SceneOpener[] = [
  { // 1-1
    image: teacher1, alt: '코드 기호 말풍선을 띄우고 태블릿을 든 채 로봇에게 말을 거는 강사', title: '프로그래밍 언어란?',
    lead: '컴퓨터에게 “3과 7을 더해 주세요”라고 말하면 알아들을까요? 사람의 말을 컴퓨터가 실행할 수 있는 지시로 바꿔야 합니다.',
    facts: [['사람의 말', '3과 7을 더해 주세요'], ['파이썬 코드', 'print(3 + 7)'], ['실행 결과', '?']], action: '프로그래밍 언어 알아보기' },
  { // 1-2
    image: teacher2, alt: '파이썬 로고가 뜬 노트북을 들고 웃는 강사, 노트북 위에 노란 뱀', title: '파이썬이란?',
    lead: '그림 속 뱀을 보면 이름이 뱀에서 온 것 같습니다. 정말 그럴까요?',
    facts: [['만든 사람', '귀도 반 로섬'], ['처음 공개', '1991년'], ['이름의 유래', '?']], action: '파이썬 알아보기' },
  { // 1-3
    image: teacher3, alt: '노트북 옆에서 렌치로 톱니바퀴를 조이는 강사', title: '개발 환경이란?',
    lead: '그림처럼 공구를 갖추는 단계입니다. 코드를 쓰고 실행하려면 무엇이 필요할지 먼저 떠올려 보세요.',
    facts: [['코드를 쓰는 곳', '?'], ['코드와 결과를 담는 곳', '?'], ['코드를 실행하는 것', '?']], action: '개발 환경 알아보기' },
  { // 1-4
    image: teacher4, alt: '모니터의 초록 실행 버튼을 누르며 환호하는 강사', title: '노트북 셀과 커널이란?',
    lead: '노트북은 칸이 나뉜 연습장입니다. 한 칸에 식을 적고 실행하면 결과는 어디에 나올까요?',
    facts: [['셀에 적은 식', '2 * 3'], ['실행 키', 'Shift + Enter'], ['결과가 나오는 곳', '?']], action: '셀 실행 알아보기' },
  { // 1-5
    image: teacher5, alt: '영수증 프린터에서 영수증을 뽑으며 커피 컵을 가리키는 강사', title: '누리 카페 영수증 만들기',
    lead: '아메리카노 2잔과 카페라테 1잔을 주문했습니다. 영수증 합계를 먼저 예상해 보세요.',
    facts: [['아메리카노', '4,500원 × 2잔'], ['카페라테', '5,000원 × 1잔'], ['합계', '?']], action: '계산부터 해 보기' },
]
