import type { SceneOpener } from './IntroLesson'
import teacher1 from './teacher/05-1-list.webp'
import teacher2 from './teacher/05-2-list-pick.webp'
import teacher3 from './teacher/05-3-list-edit.webp'
import teacher4 from './teacher/05-4-list-tools.webp'
import teacher5 from './teacher/05-5-tuple.webp'
import teacher6 from './teacher/05-6-expense-list.webp'

/* Lecture 05 openers, one per chapter, shown before the first scene. The picture is the one made for that chapter
   (python-teacher-57, named by chapter id). 5-2, 5-3 and 5-4 carry a `definition`: their first concept demo explains
   인덱싱, 가변과 불변 and the list `in`, not the chapter's topic. 5-1 and 5-5 open with a question because their first demo
   starts with the same definition. 5-6's first scene (실습 안내) has no demo, so its opener leads straight to the guide.
   5-1 fruit tray, 5-4 buttons and 5-6 clip are analogies for the opener only (강의 소유자 결정, 2026-12-23); the scenes
   keep the freight train and the record book. 5-2: the picture leaves a gap where the blocks were, but indexing and
   slicing never change the list, so the opener asks whether the values disappear. 5-4: the teacher holds up three
   fingers, so the opener never asks for a count. */
export const openers05: readonly SceneOpener[] = [
  { // 5-1
    image: teacher1, alt: '과일 다섯 개를 나란히 담은 쟁반에서 오렌지를 짚은 강사', title: '리스트란?',
    lead: '쟁반 하나에 과일 다섯 개를 나란히 담았습니다. 메뉴 네 개도 이름 하나에 담을 수 있을까요?',
    facts: [['메뉴', '4개'], ['변수로 만들면', '이름 4개'], ['리스트로 만들면', '?']], action: '리스트 알아보기' },
  { // 5-2
    image: teacher2, alt: '한 줄로 놓인 블록에서 가운데 세 개를 들어 올린 강사', title: '꺼내기란?',
    definition: '**꺼내기**는 리스트의 값을 번호로 골라 가져오는 일입니다. 번호 하나로 한 칸을, 시작과 끝 번호로 여러 칸을 가져옵니다.',
    lead: '가운데 블록만 골라 들었습니다. 리스트에서 값을 꺼내면 원래 목록에서도 사라질까요?',
    facts: [['메뉴 목록', '4칸'], ['가져올 값', '2칸'], ['원래 목록에 남는 값', '?']], action: '번호로 꺼내 보기' },
  { // 5-3
    image: teacher3, alt: '한 줄로 놓인 블록에서 빨간 블록을 빼고 그 자리에 초록 블록을 넣는 강사', title: '리스트 고치기란?',
    definition: '**리스트 고치기**는 이미 만든 리스트의 값을 바꾸거나, 새 값을 넣거나, 있던 값을 빼는 일입니다.',
    lead: '화물칸의 짐을 내리고 다른 짐을 싣는 것과 같습니다. 한 칸만 바꾸면 나머지 칸은 어떻게 될까요?',
    facts: [['지금 값', '카페라테'], ['새 값', '카푸치노'], ['나머지 세 칸', '?']], action: '한 칸 바꿔 보기' },
  { // 5-4
    image: teacher4, alt: '색깔별로 쌓은 단추 더미에 노란 단추를 올리며 손가락 세 개를 편 강사', title: '찾고 세고 정리하기란?',
    definition: '**찾고 세고 정리하기**는 값을 하나씩 꺼내지 않고, 목록 전체에 한 번에 묻고 계산하고 순서를 맞추는 일입니다.',
    lead: '단추를 색깔별로 모아 두면 찾기도 세기도 쉽습니다. 메뉴가 30개로 늘어나면 가격의 합계를 어떻게 구할까요?',
    facts: [['메뉴 가격', '4개'], ['가격의 합계', '?'], ['가장 비싼 가격', '?']], action: '목록에 물어보기' },
  { // 5-5
    image: teacher5, alt: '자물쇠를 채운 투명한 구슬 상자를 두 손으로 든 강사', title: '튜플이란?',
    lead: '투명한 상자에 자물쇠를 채웠습니다. 안은 보이지만 손은 닿지 않습니다. 이렇게 담은 영업시간을 바꿀 수 있을까요?',
    facts: [['여는 시간', '09:00'], ['닫는 시간', '22:00'], ['여는 시간 바꾸기', '?']], action: '튜플 알아보기' },
  { // 5-6
    image: teacher6, alt: '노란 집게로 묶은 영수증 여러 장을 든 강사', title: '지출 목록 만들기',
    lead: '영수증 한 장은 지출 한 건입니다. 집게로 묶듯 세 건을 한 목록에 모으려면 어떻게 담을까요?',
    facts: [['누리 카페', '14,000원'], ['버스', '1,500원'], ['점심', '9,000원']], action: '실습 단계 보기' },
]
