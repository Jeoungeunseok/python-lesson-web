import type { SceneOpener } from './IntroLesson'
import {
  AnswerJiwoo, BareNumbers, CodeTrust, FilledCells, MixedCountries, MyGuess, PayGap, PaySteps, SameFill, SameJob,
  StartAge, ThreeCuts, TwoAnswers, TwoClaims, TwoFiles, TwoNames, TwoTables, TwoUnits, WhereToCut, WhichHigher, WithPay,
} from './openerArt13'
import teacher1 from './teacher/13-1-real-data.webp'
import teacher2 from './teacher/13-2-inspect.webp'
import teacher3 from './teacher/13-3-missing.webp'
import teacher4 from './teacher/13-4-outliers.webp'
import teacher5 from './teacher/13-5-monthly-pay.webp'
import teacher6 from './teacher/13-6-job-pay.webp'
import teacher7 from './teacher/13-7-language-count.webp'
import teacher8 from './teacher/13-8-ai-use.webp'
import teacher9 from './teacher/13-9-insight.webp'

/* Lecture 13 openers, keyed by chapter index, then scene index. A chapter's first scene has the teacher picture made
   for that chapter (python-teacher-57, named by chapter id) and says what the chapter is about: 13-1 defines it in the
   concept that follows, the others in `definition`. Later openers ask one question beside a drawn
   picture of it (openerArt13), before a long concept.
   A first scene with no concept demo goes from its opener straight to the example. An opener never gives the answer
   the concept is about to show. */
export const openers13: readonly Readonly<Record<number, SceneOpener>>[] = [
  { // 13-1
    0: { image: teacher1, alt: '물음표를 떠올리며 자료 폴더를 든 강사', title: '직무, 사용 언어, AI 사용에 따라 개발자의 월급이 다를까요?', lead: '어떤 직무의 개발자가 평균적으로 가장 높은 연봉을 받을까요? 사용하는 프로그래밍 언어가 많을수록 연봉도 높을까요? AI 도구를 매일 쓰는 사람의 월급이 더 많을까요?\n\nStack Overflow의 2025년 개발자 설문으로 세 질문을 살펴보겠습니다.',
      facts: [['설문 응답자', '49,191명'], ['응답자의 거주 국가', '177개국'], ['데이터 출처', 'Stack Overflow 2025']], action: '데이터 분석 알아보기' },
    1: { picture: <CodeTrust />, title: '파이썬만 잘하면 데이터 분석도 잘할 수 있을까요?',
      lead: '직무별 평균 연봉은 파이썬으로 빠르게 계산할 수 있습니다. 그런데 계산이 정확하다면 그 결과를 그대로 믿어도 될까요?',
      facts: [['분석할 자료', '개발자 설문'], ['비교할 항목', '직무별 평균 연봉'], ['결과를 믿어도 될까요?', '?']], action: '분석에 필요한 지식 알아보기' },
    3: { picture: <MyGuess />, title: '결과를 보기 전에 답을 적어 볼까요?', lead: '지우의 질문 세 개입니다. 내 예상을 노트에 먼저 적어 보세요.',
      facts: [['많이 받는 직무', '?'], ['사용하는 언어가 많으면', '?'], ['AI를 매일 쓰면', '?']], action: '가설로 바꾸기' },
    5: { picture: <TwoFiles />, title: '두 파일을 같은 방법으로 읽어도 될까요?', lead: '같은 응답자의 답이 파일 두 개로 나뉘어 있습니다. 글자를 저장한 방식이 서로 다릅니다.',
      facts: [['연봉 표', 'utf8'], ['기술 표', 'euc-kr']], action: '읽는 방법 보기' },
  },
  { // 13-2
    0: { image: teacher2, alt: '표를 돋보기로 살펴보는 강사', title: '데이터 확인이란?',
      definition: '**데이터 확인**은 계산하기 전에 행과 열의 수, 열의 뜻과 단위, 빈칸과 이상한 숫자를 살펴보는 일입니다.',
      lead: '지우의 질문에 답하려면 직무, 연봉, 사용 언어, AI 사용 열이 필요합니다. 이 챕터에서는 값을 바꾸지 않고, 필요한 열에 무엇이 들어 있는지 먼저 봅니다.',
      facts: [['빈칸 찾기', 'info'], ['이상한 숫자 찾기', 'describe'], ['몇 명인지 세기', 'value_counts']], action: '확인 시작하기' },
    1: { picture: <FilledCells />, title: '모든 칸이 채워져 있을까요?', lead: '49,191명이 모든 질문에 답했을지 예상해 보세요.',
      facts: [['전체 행', '49,191개'], ['연봉 값', '?'], ['거주국 값', '?']], action: 'info로 세어 보기' },
    5: { picture: <TwoNames />, title: '한국에 사는 응답자는 몇 명일까요?', lead: '나라 열에 한국이 이렇게 두 줄로 나옵니다. 몇 명이라고 답하면 될까요?',
      facts: [['South Korea', '48명'], ['Republic of Korea', '38명'], ['한국', '?']], action: '나라 이름 살펴보기' },
    6: { picture: <TwoAnswers />, title: '빈칸과 1달러, 둘 다 잘못된 값일까요?', lead: '확인하면서 찾은 두 응답입니다. 하나는 값이 없고, 하나는 값이 아주 작습니다. 오류인지 판단하려면 무엇을 더 알아야 할까요?',
      facts: [['한 응답의 연봉', '빈칸'], ['다른 응답의 연봉', '1달러'], ['더 확인할 정보', '?']], action: '확인하는 방법 보기' },
  },
  { // 13-3
    0: { image: teacher3, alt: '빈칸이 있는 표를 들고 고민하는 강사', title: '결측치란?',
      definition: '**결측치**(Missing Value)는 자리는 있는데 값이 빠진 칸입니다. 답하지 않았거나 기록이 빠져서 생기고, pandas는 `NaN`으로 표시합니다.',
      lead: '연봉 질문에 답하지 않은 사람의 연봉 칸은 비어 있습니다. 0달러를 받는다는 뜻이 아닙니다. 채우기 전에 어떤 칸이 얼마나 비었는지 봅니다.',
      facts: [['연봉이 빈 응답', '?'], ['가장 많이 빈 열', '?'], ['pandas 표시', 'NaN']], action: '결측치 알아보기' },
    2: { picture: <SameFill />, title: '빈칸을 모두 평균으로 채워도 될까요?', lead: '가장 쉬운 방법입니다. 이렇게 채운 뒤의 자료를 믿을 수 있을지 생각해 보세요.',
      facts: [['채울 칸', '25,244칸'], ['넣을 값', '평균 연봉'], ['믿을 수 있을까', '?']], action: '채워서 확인하기' },
  },
  { // 13-4
    0: { image: teacher4, alt: '돋보기로 혼자 떨어진 점을 찾는 강사', title: '이상치란?',
      definition: '**이상치**(Outlier)는 다른 값들과 유난히 멀리 떨어진 값입니다. 잘못 적은 값일 수도 있고 드물지만 실제 값일 수도 있어서, 지우기 전에 먼저 확인합니다.',
      lead: '연차 45년은 드물지만 실제일 수 있습니다. 25~34세인데 연차가 100년이라면 두 답이 서로 맞지 않습니다. 둘 다 눈에 띄지만 처리는 다릅니다.',
      facts: [['유난히 큰 연봉', '5.6 × 10^74달러'], ['유난히 작은 연봉', '1달러'], ['유난히 긴 연차', '100년']], action: '이상치 찾아보기' },
    1: { picture: <WhereToCut />, title: '어디부터 튀는 값일까요?', lead: '연봉을 작은 순으로 줄 세웠습니다. 어디에 선을 그으면 좋을지 생각해 보세요.',
      facts: [['가장 작은 연봉', '1달러'], ['가운데 연봉', '75,410달러'], ['가장 큰 연봉', '5.6 × 10^74']], action: '선 긋는 방법 보기' },
    3: { picture: <StartAge />, title: '이 답은 가능할까요?', lead: '한 사람이 적은 답입니다. 몇 살에 일을 시작한 셈인지 계산해 보세요.',
      facts: [['나이', '25~34세'], ['연차', '40년'], ['일을 시작한 나이', '?']], action: '함께 계산하기' },
    7: { picture: <ThreeCuts />, title: '기준을 바꾸면 평균도 바뀔까요?', lead: '연봉이 이 금액보다 적으면 보류합니다. 금액을 바꾸면 평균 월급이 얼마나 달라질지 예상해 보세요.',
      facts: [['100달러', '?'], ['1,000달러', '?'], ['10,000달러', '?']], action: '기준 바꿔 보기' },
    9: { picture: <TwoUnits />, title: '연봉과 연차, 어느\u00a0쪽이 더 큰 편일까요?', lead: '1번 응답자의 두 답입니다. 숫자는 연봉이 훨씬 큽니다. 그런데 다른 응답자와 비교하면 어느 쪽이 더 큰 편일까요?',
      facts: [['연봉', '61,256달러'], ['연차', '8년'], ['더 큰 편', '?']], action: '크기 맞춰 보기' },
  },
  { // 13-5
    0: { image: teacher5, alt: '연봉 동전 더미를 달력 위에 나누는 강사', title: '지우의 가설을 확인하려면 무엇이 필요할까요?',
      definition: '가설 세 개는 모두 개발자의 **월급**을 비교합니다. 그런데 정리한 표에는 **연봉(달러)**만 있습니다. 비교하기 전에 세 가지를 준비합니다.',
      lead: '이 챕터에서는 아직 가설의 답을 내지 않습니다. 나라와 학력으로 비교하는 방법을 먼저 연습하고, 13-6에서 직무에 똑같이 씁니다.',
      facts: [['월급 열', '연봉으로 계산'], ['그룹별 평균', '같은 사람끼리 묶기'], ['인원', '평균 옆에 함께']], action: '준비 순서 보기' },
    1: { picture: <PaySteps />, title: '연봉으로 월급을 어떻게 만들까요?', lead: '표에는 월급 열이 없습니다. 있는 값으로 계산하는 순서를 말해 보세요.',
      facts: [['있는 값', '연봉 · 달러'], ['필요한 값', '월급 · 원'], ['환율', '1,458원']], action: '월급 열 만들기' },
    3: { picture: <MixedCountries />, title: '나라마다 평균을 하나씩 구해야 할까요?', lead: '19,024명의 나라가 섞여 있습니다. 한 번에 나누어 계산할 방법을 떠올려 보세요.',
      facts: [['분석 대상', '19,024명'], ['구할 값', '나라별 평균'], ['계산은 몇 번', '?']], action: '한 번에 묶어 보기' },
  },
  { // 13-6
    0: { image: teacher6, alt: '서로 다른 두 직무와 동전 더미를 비교하는 강사', title: '가설 1 — 직무와 월급',
      definition: '**가설 1**은 직무에 따라 월급이 다르고, AI/ML 엔지니어가 가장 많이 받을 것이라는 예상입니다. **직무**는 회사에서 맡는 일의 종류입니다.',
      lead: '지우의 첫 번째 질문입니다. 결과를 보기 전에 어느 직무가 가장 많이 받을지 하나를 골라 보세요.',
      facts: [['지우의 질문', 'AI/ML로 가야 할까?'], ['비교할 값', '직무별 평균 월급'], ['쓰는 도구', 'groupby · pivot_table']], action: '가설 1 확인하기' },
    2: { picture: <SameJob />, title: '같은 직무면 월급도 비슷할까요?', lead: '두 응답자 그룹은 모두 AI/ML 엔지니어입니다. 사는 나라만 다를 때 얼마나 차이 날지 예상해 보세요.',
      facts: [['미국 거주 AI/ML 엔지니어', '?'], ['인도 거주 AI/ML 엔지니어', '?']], action: '나라까지 나눠 보기' },
    4: { picture: <TwoClaims />, title: '가설 1은 맞았을까요?', lead: '가설 1에는 주장이 두 개 있습니다. 지금까지 본 숫자로 하나씩 판단해 보세요.',
      facts: [['직무마다 월급이 다르다', '?'], ['AI/ML이 가장 많이 받는다', '?']], action: '판단하는 방법 보기' },
  },
  { // 13-7
    0: { image: teacher7, alt: '프로그래밍 언어 여러 개와 동전을 보며 궁금해하는 강사', title: '가설 2 — 언어 수와 월급',
      definition: '**가설 2**는 사용하는 언어가 많을수록 월급이 많을 것이라는 예상입니다. 두 값이 함께 커지거나 작아지는 관계를 **상관관계**라고 합니다.',
      lead: '지우의 두 번째 질문입니다. 응답자가 적은 언어의 수와 월급을 비교합니다. 언어가 많은 응답자일수록 월급도 많은지 봅니다.',
      facts: [['지우의 질문', '언어가 많으면 월급도 많을까?'], ['비교할 값', '언어 개수와 월급'], ['쓰는 도구', 'merge · corr']], action: '가설 2 확인하기' },
    1: { picture: <TwoTables />, title: '두 표를 어떻게 이을까요?', lead: '월급과 언어가 서로 다른 표에 있습니다. 같은 사람끼리 이으려면 무엇이 필요할까요?',
      facts: [['월급이 있는 표', '19,024명'], ['언어가 있는 표', '49,191명'], ['둘을 잇는 열', '?']], action: '두 표 합치기' },
    3: { picture: <WithPay />, title: '관계를 숫자 하나로 말할 수 있을까요?', lead: '월급과 가장 함께 움직이는 것은 무엇일지 하나를 골라 보세요.',
      facts: [['언어 개수', '?'], ['연차', '?'], ['코딩 기간', '?']], action: '숫자로 확인하기' },
  },
  { // 13-8
    0: { image: teacher8, alt: '로봇과 함께 AI를 쓴 날을 달력에 표시한 강사', title: '가설 3 — AI 사용과 월급',
      definition: '**가설 3**은 AI 도구를 매일 쓰는 개발자가 월급이 더 많을 것이라는 예상입니다. 두 그룹의 평균을 비교한 뒤, 두 그룹의 다른 조건도 비슷한지 확인합니다.',
      lead: '지우의 세 번째 질문입니다. 지우는 AI 도구를 매일 씁니다. 도움이 될지 먼저 예상해 보세요.',
      facts: [['지우의 질문', '매일 쓰면 도움이 될까?'], ['비교할 그룹', '매일 사용 · 계획도 없음'], ['쓰는 도구', 'crosstab · pivot_table']], action: '가설 3 확인하기' },
    2: { picture: <PayGap />, title: 'AI 도구 때문에 월급이 다를까요?', lead: '방금 본 두 그룹의 평균 월급입니다. 이 숫자만으로 AI 도구 때문이라고 말해도 될까요?',
      facts: [['매일 사용', '1,145만 원'], ['사용 안 함 · 계획 없음', '1,247만 원'], ['차이의 이유', '?']], action: '다른 이유 찾아보기' },
    4: { picture: <WhichHigher />, title: '나라별로 나눠도 같은 결과일까요?', lead: '전체에서는 매일 사용 그룹의 평균이 더 낮았습니다. 응답자가 많은 여섯 나라만 보면 어떨지 예상해 보세요.',
      facts: [['전체 나라', '매일 사용 그룹이 낮음'], ['여섯 나라를 합치면', '?'], ['나라별로 나누면', '?']], action: '나라별로 나눠 보기' },
  },
  { // 13-9
    0: { image: teacher9, alt: '결과 그래프를 가리키며 설명하는 강사', title: '결과 종합과 인사이트란?',
      definition: '**결과 종합**은 흩어진 결과를 한 표에 모으는 일입니다. **인사이트**는 결과에 근거와 한계를 붙여, 듣는 사람이 판단에 쓸 수 있게 만든 문장입니다.',
      lead: '지우의 질문 세 개를 모두 확인했습니다. 알게 된 사실과 아직 알 수 없는 점을 나눠 적고, 지우가 다음에 무엇을 확인할지 정합니다.',
      facts: [['모을 것', '세 가설의 결과'], ['붙일 것', '근거와 한계'], ['답할 사람', '지우']], action: '결과 모으기' },
    1: { picture: <BareNumbers />, title: '숫자만 보여\u00a0주면 충분할까요?', lead: '세 가설에서 나온 숫자입니다. 처음 보는 사람에게 무엇을 더 알려 줘야 할까요?',
      facts: [['가설 1 · AI/ML 순위', '5위'], ['가설 2 · 상관계수', '0.05'], ['가설 3 · 전체와 여섯 나라', '방향이 다름']], action: '종합 표 만들기' },
    3: { picture: <AnswerJiwoo />, title: '지우에게 뭐라고 답할까요?', lead: '세 가설의 판단입니다. 지우에게 해 줄 말을 한 문장으로 만들어 보세요.',
      facts: [['직무', '일부 지지'], ['언어 개수', '근거 부족'], ['AI 사용', '보류']], action: '지우에게 답하기' },
  },
]
