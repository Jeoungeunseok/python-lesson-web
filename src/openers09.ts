import type { SceneOpener } from './IntroLesson'

/* Lecture 09 openers, one per chapter, shown before the first scene. There is no teacher picture yet: add
   `image: teacherN` and `alt` when the six pictures are ready (docs/chapters/chapter-09.md). What the next screens will
   answer stays as `?`. 9-1, 9-2 and 9-5 carry a `definition` because their first concept demo explains one part, or because the
   chapter name itself is a new word; 9-6 leads straight to the practice guide. */
export const openers09: readonly SceneOpener[] = [
  { // 9-1
    title: '파일이란?',
    definition: '**파일**은 프로그램이 끝나도 남도록 디스크에 이름을 붙여 저장한 자료입니다.',
    lead: '강의 08에서 만든 함수는 자료를 저장하지 않았습니다.',
    facts: [['커널을 끄면 변수는', '사라짐'], ['커널을 끄면 파일은', '?'], ['파일을 만드는 데 필요한 줄', '?']], action: '사라진 지출 보기' },
  { // 9-2
    title: 'with란?',
    definition: '**with**는 블록이 끝날 때 파일 닫기 같은 뒷정리를 자동으로 해 주는 문장입니다.',
    lead: '닫기를 잊으면 어떤 일이 생길까요?',
    facts: [['open()을 쓰면', '열림'], ['close()를 잊으면', '?'], ['중간에 에러가 나면', '?']], action: '안 닫은 파일 보기' },
  { // 9-3
    title: '저장한 5000은 숫자일까, 글자일까?',
    lead: '파일에 적은 가격을 다시 읽어 계산해 봅니다.',
    facts: [['파일에 쓴 줄', '카페라테,5000'], ['읽은 값의 자료형', '?'], ['500을 더하면', '?']], action: '파일 읽어 보기' },
  { // 9-4
    title: '주문이 올 때마다 지워지면?',
    lead: '"w"는 열 때마다 예전 내용을 지웁니다. 장부는 어떻게 적을까요?',
    facts: [['첫 주문', '아메리카노 2잔'], ['다음 주문', '카페라테 1잔'], ['장부에 남은 줄', '?']], action: '장부에 이어 쓰기' },
  { // 9-5
    title: 'JSON이란?',
    definition: '**JSON**은 딕셔너리와 리스트 모양의 자료를 글자로 적는 공통 양식입니다. 여러 언어와 프로그램이 함께 읽습니다.',
    lead: '자르고 바꾸는 코드 없이 되돌릴 수 있을까요?',
    facts: [['한 줄씩 되돌리기', 'strip · split · int'], ['이름에 쉼표가 있으면', '?'], ['JSON으로 되돌리기', '?']], action: '쉼표 문제 보기' },
  { // 9-6
    title: '지출 기록을 꺼도 남게',
    lead: '강의 08의 지출 3건을 저장하고, 커널을 껐다 켠 뒤 다시 집계합니다.',
    facts: [['전체 지출', '24,500원'], ['식비', '2건 23,000원'], ['Restart한 뒤에는', '?']], action: '실습 단계 보기' },
]
