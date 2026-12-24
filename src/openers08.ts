import type { SceneOpener } from './IntroLesson'
import teacher1 from './teacher/08-1-function.webp'
import teacher2 from './teacher/08-2-parameter.webp'
import teacher3 from './teacher/08-3-return.webp'

/* Lecture 08 openers, one per chapter, shown before the first scene. 8-1 to 8-3 use three pictures from the earlier
   50-picture set (08-02, 08-03, 08-04; 강의 소유자 결정, 2026-12-24) and 8-4 to 8-6 stay text-only. When a picture arrives,
   save it as src/teacher/08-N-id.webp (512px) and add `image` and `alt`. The robot button, the shape board and the machine
   are analogies for the opener only; the scenes keep the recipe card. What the next screens will answer stays as `?`.
   8-1, 8-3 and 8-4 carry a `definition` because their first concept demo explains one part, or because the chapter name
   itself is a new word; 8-6 leads straight to the practice guide. */
export const openers08: readonly SceneOpener[] = [
  { // 8-1
    image: teacher1, alt: '로봇 가슴의 빨간 버튼을 누르며 웃는 강사', title: '함수란?',
    definition: '**함수**는 하는 일에 이름을 붙여 묶어 두고, 필요할 때 이름으로 불러 실행하는 코드입니다.',
    lead: '버튼 하나를 누르면 로봇이 정해 둔 일을 합니다. 점심과 저녁 합계처럼 같은 네 줄도 이름 하나로 시킬 수 있을까요?',
    facts: [['점심 합계', '네 줄'], ['저녁 합계', '같은 네 줄'], ['아침 합계', '?']], action: '두 코드 비교하기' },
  { // 8-2
    image: teacher2, alt: '세모와 동그라미 조각을 모양이 같은 홈에 끼우는 강사', title: '주문마다 다른 값은 어디에 적을까?',
    lead: '홈마다 들어갈 조각이 정해져 있습니다. 주문은 손님마다 메뉴가 다른데, 메뉴마다 함수를 하나씩 만들어야 할까요?',
    facts: [['아메리카노 주문', '함수 1개'], ['카페라테 주문', '함수 1개 더?'], ['메뉴가 100개면', '?']], action: '빈칸 뚫어 보기' },
  { // 8-3
    image: teacher3, alt: '기계에서 나온 별을 보고 기뻐하는 강사', title: 'return이란?',
    definition: '**return**은 함수가 계산한 값을 부른 곳으로 돌려주고 함수를 끝내는 문장입니다.',
    lead: '기계가 만든 별이 밖으로 나왔습니다. 함수가 화면에 14000을 찍기만 했다면, 그 결과에 배달비 3,000원을 더할 수 있을까요?',
    facts: [['화면에 보이는 값', '14000'], ['변수에 담긴 값', '?'], ['3,000원을 더하면', '?']], action: '결과 받아 보기' },
  { // 8-4
    title: '함수 안과 밖',
    definition: '함수 안에서 만든 변수와 밖에서 만든 변수는 **쓸 수 있는 곳**이 다릅니다.',
    lead: '함수 안에서 분명히 변수를 만들었습니다. 함수가 끝난 뒤 그 이름을 출력하면 무엇이 나올까요?',
    facts: [['안에서 만든 변수를 안에서', '쓸 수 있음'], ['안에서 만든 변수를 밖에서', '?'], ['밖에서 만든 변수를 안에서', '?']], action: '주방 들여다보기' },
  { // 8-5
    title: '다른 사람도 이 함수를 쓸 수 있을까?',
    lead: '일주일 뒤의 나도 다른 사람입니다. 코드를 다 읽지 않고도 무엇을 넣고 무엇을 받는지 알 수 있을까요?',
    facts: [['넣을 것', '?'], ['돌려받는 것', '?'], ['하는 일', '이름만 보고?']], action: '설명서 붙이기' },
  { // 8-6
    title: '지출 집계를 함수로',
    lead: '강의 07에서 지출 3건을 분류별로 집계했습니다. 다음 달 지출에도 같은 코드를 복사하지 않고 쓸 수 있을까요?',
    facts: [['전체 지출', '24,500원'], ['식비', '2건 23,000원'], ['새 자료를 넣으면', '?']], action: '실습 단계 보기' },
]
