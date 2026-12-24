import type { SceneOpener } from './IntroLesson'
import teacher1 from './teacher/09-1-file-write.webp'
import teacher2 from './teacher/09-2-file-with.webp'
import teacher3 from './teacher/09-3-file-read.webp'
import teacher4 from './teacher/09-4-file-append.webp'
import teacher5 from './teacher/09-5-json.webp'
import teacher6 from './teacher/09-6-expense-file.webp'

/* Lecture 09 openers, one per chapter, shown before the first scene. 9-1, 9-3 and 9-4 use three pictures from the
   earlier 50-picture set (09-02, 09-01, 09-03); 9-2, 9-5 and 9-6 use pictures made for these chapters (강의 소유자,
   2026-12-24). The clipboard, the folder, the scroll and the drawer belong to the opener only; the scenes keep the
   whiteboard and the notebook. What the next screens will answer stays as `?`. 9-1, 9-2 and 9-5 carry a `definition`
   because their first concept demo explains one part, or because the chapter name itself is a new word; 9-6 leads
   straight to the practice guide. */
export const openers09: readonly SceneOpener[] = [
  { // 9-1
    image: teacher1, alt: '큰 펜으로 종이에 글을 적으며 웃는 강사', title: '파일이란?',
    definition: '**파일**은 자료에 이름을 붙여 디스크에 저장해 둔 것입니다.',
    lead: '펜으로 종이에 적듯 자료를 적어 둡니다. 강의 08의 지출 3건도 커널을 끈 뒤에 다시 볼 수 있을까요?',
    facts: [['커널을 끄면 변수는', '사라짐'], ['커널을 끄면 파일은', '?'], ['파일을 만드는 데 필요한 줄', '?']], action: '사라진 지출 보기' },
  { // 9-2
    image: teacher2, alt: '두 손을 떼자 저절로 덮이는 공책을 보고 웃는 강사', title: 'with란?',
    definition: '**with**는 블록이 끝날 때 파일 닫기 같은 뒷정리를 자동으로 해 주는 문장입니다.',
    lead: '손을 떼면 저절로 덮이는 공책이 있습니다. 파일 닫기를 잊으면 적은 글은 어떻게 될까요?',
    facts: [['open()을 쓰면', '열림'], ['close()를 잊으면', '?'], ['중간에 에러가 나면', '?']], action: '안 닫은 파일 보기' },
  { // 9-3
    image: teacher3, alt: '노란 폴더에서 종이를 꺼내는 강사', title: '저장한 5000은 숫자일까, 글자일까?',
    lead: '폴더에서 종이를 꺼내 보듯, 파일에 적은 가격을 다시 읽습니다. 읽은 5000에 500을 바로 더할 수 있을까요?',
    facts: [['파일에 쓴 줄', '카페라테,5000'], ['읽은 값의 자료형', '?'], ['500을 더하면', '?']], action: '파일 읽어 보기' },
  { // 9-4
    image: teacher4, alt: '네 줄이 적힌 두루마리 끝에 종이를 한 장 덧붙이는 강사', title: '주문이 올 때마다 지워지면?',
    lead: '두루마리 끝에 종이를 덧붙이면 앞줄은 그대로입니다. `"w"`는 열 때마다 예전 내용을 지우는데, 장부는 어떻게 적을까요?',
    facts: [['첫 주문', '아메리카노 2잔'], ['다음 주문', '카페라테 1잔'], ['장부에 남은 줄', '?']], action: '장부에 이어 쓰기' },
  { // 9-5
    image: teacher5, alt: '전화를 받으며 칸이 나뉜 주문서에 표시하는 강사', title: 'JSON이란?',
    definition: '**JSON**은 딕셔너리와 리스트 모양의 자료를 글자로 적는 공통 양식입니다. 여러 언어와 프로그램이 함께 읽습니다.',
    lead: '전화로 부른 주문을 정해진 칸에 받아 적습니다. 메뉴 이름에 쉼표가 있어도 이름과 가격을 제대로 나눌 수 있을까요?',
    facts: [['한 줄씩 되돌리기', 'strip · split · int'], ['이름에 쉼표가 있으면', '?'], ['JSON으로 되돌리기', '?']], action: '쉼표 문제 보기' },
  { // 9-6
    image: teacher6, alt: '화면이 꺼진 노트북 옆에서 영수증 세 장을 서랍에 넣는 강사', title: '지출 기록을 꺼도 남게',
    lead: '영수증 세 장을 서랍에 넣어 둡니다. 커널을 껐다 켠 뒤에도 같은 지출을 다시 집계할 수 있을까요?',
    facts: [['전체 지출', '24,500원'], ['식비', '2건 23,000원'], ['Restart한 뒤에는', '?']], action: '실습 단계 보기' },
]
