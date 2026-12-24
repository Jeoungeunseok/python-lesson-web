import type { ChapterScene } from './IntroLesson'
import type { HelpItem } from './help'
import type { Why } from './whyCard'
import type { FnExample } from './pictures08'
import {
  anyNumber, bringOut, builtIn, byName, cafe, chain, changeData, changeRule, countFn, defaultLast, defaults, docs, editCard, finder, fiveParts, groupFn, hints, howMany,
  inOrder, inside, listInside, makeAndCall, manyValues, members, oneBlank, readOut, sameName, sayOrGive, scoreExamples, selectFn, showReport, stopAt, sumFn, takeBack, threeSlips, twice, whatIs, whereReturn,
} from './functions08'

/* Lecture 08 · 함수, the words: scene names, explanations, 왜? cards, exercises and help. The IT
   definition comes first and the comparison after it (CLAUDE.md). The examples are in
   functions08.ts, the concept demos in concept08.tsx. */

export type FnScene = ChapterScene & {
  picture?: 'examples' | 'names' | 'guide' | 'prompt' | 'flow'
  examples?: readonly FnExample[]
  why?: Why
  exercise?: { question: string; steps: readonly string[] }[]
}

export const fnScenes: readonly (readonly FnScene[])[] = [
  [
    { label: '두 번 쓴 계산', title: '같은 네 줄을 또 써야 할까요?', aim: '복사한 코드의 불편함',
      paragraphs: [
        '점심과 저녁의 합계를 구하는 네 줄은 목록 이름만 다릅니다. 같은 처리를 여러 곳에 적은 코드를 **중복 코드**라고 합니다.',
        '같은 안내문을 네 곳에 붙여 두면 시간이 바뀔 때 네 장을 모두 고쳐야 합니다. 한 장을 잊어도 알려 주는 사람은 없습니다.',
      ], takeaway: '고칠 곳이 여러 곳이면 언젠가 하나를 빠뜨립니다.',
      examples: twice },
    { label: '함수란?', title: '한 번 만들고 이름으로 불러요', aim: '함수의 전체 모습 먼저 보기',
      paragraphs: [
        '**함수**는 하는 일에 이름을 붙여 묶어 둔 코드입니다. `def`로 만들고, `calc_total(lunch)`처럼 불러 실행합니다.',
        '카페의 레시피 카드와 같습니다. 만드는 순서를 카드에 한 번 적어 두고, 주문이 오면 이름만 부릅니다.',
      ], takeaway: '계산은 한 번 적고, 부르기는 여러 번.',
      examples: whatIs,
      why: { title: '왜 만들기만 하면 조용할까?', items: [
        { head: '기억하는 일', text: '`def` 셀을 실행하면 파이썬은 이름과 할 일을 기억만 합니다. 본문은 아직 실행하지 않습니다.' },
        { head: '값이 아직 없음', text: '`items`에 무엇이 들어올지 부르기 전에는 모릅니다. 그래서 계산할 수도 없습니다.' },
        { head: '조용하면 정상', text: '출력도 에러도 없으면 잘 만들어진 것입니다. 이제 이름과 괄호로 부릅니다.' },
      ] } },
    { label: '다섯 칸', title: '함수를 다섯 칸으로 나눠 봐요', aim: '8-1부터 8-5까지 배울 자리 확인하기',
      paragraphs: [
        '함수는 **정의와 호출**, **매개변수와 인수**, **반환값**, **지역 변수**, **독스트링**으로 나눠 볼 수 있습니다. 가운데 `for`는 강의 06에서 쓴 그대로입니다.',
        '레시피 카드의 제목, 주문서의 빈칸, 음료가 나오는 창구, 주방의 메모지, 맨 위의 한 줄 설명입니다. 지금은 자리만 익힙니다.',
      ], takeaway: '새로 배우는 것은 바깥 껍데기입니다.',
      examples: fiveParts },
    { label: '만들기와 부르기', title: '카드를 적는 일과 주문은 달라요', aim: 'def와 greet() 구분하기',
      paragraphs: [
        '`def greet():` 아래에 들여쓴 줄이 함수의 **본문**입니다. 이름 뒤에 괄호를 붙인 `greet()`가 **호출**이며, 그때 본문이 위에서부터 실행됩니다.',
        '카드를 벽에 붙이는 일은 한 번, 주문은 몇 번이든 할 수 있습니다. 붙이기만 해서는 음료가 나오지 않습니다.',
      ], takeaway: '만들기는 기억, 부르기는 실행.',
      examples: makeAndCall },
    { label: '이미 쓴 함수', title: 'len()도 print()도 함수였어요', aim: '넣는 것과 받는 것으로 함수 보기',
      paragraphs: [
        '`print()`, `len()`, `sum()`처럼 파이썬이 미리 만들어 둔 함수를 **내장 함수**(built-in function)라고 합니다. `def` 없이 바로 부를 수 있습니다.',
        '속을 볼 수 없는 카드지만 괜찮습니다. 무엇을 넣으면 무엇이 나오는지만 알면 주문할 수 있습니다.',
      ], takeaway: '함수를 볼 때는 넣는 것과 받는 것부터 봅니다.',
      examples: builtIn },
    { label: '세 실수', title: '괄호, 순서, 들여쓰기를 확인해요', aim: '에러가 없는 실수와 있는 실수 구분하기',
      paragraphs: [
        '괄호가 없으면 **함수 자체**를 가리킬 뿐 실행하지 않습니다. 만들기 전에 부르면 `NameError`, 본문을 들여쓰지 않으면 `IndentationError`입니다.',
        '카드를 가리키기만 하기, 아직 없는 카드를 부르기, 제목만 있고 내용이 빈 카드 만들기입니다.',
      ], takeaway: '`<function …>`이 보이면 괄호를 빠뜨린 것입니다.',
      examples: threeSlips,
      why: { title: '왜 먼저 만들어야 할까?', items: [
        { head: '위에서부터 실행', text: '파이썬은 첫 줄부터 차례로 실행합니다. `def`가 있는 줄을 지나야 그 이름을 압니다.' },
        { head: '변수와 같은 규칙', text: '`total`에 값을 담기 전에 `print(total)`을 쓰면 `NameError`였습니다. 함수 이름도 같습니다.' },
        { head: '노트북에서는', text: '셀의 위치가 아니라 **실행한 순서**가 기준입니다. Restart한 뒤에는 `def` 셀부터 다시 실행합니다.' },
      ] } },
    { label: '카드 고치기', title: '분명히 고쳤는데 그대로예요', aim: '고친 뒤 def 셀을 다시 실행하기',
      paragraphs: [
        '같은 이름으로 `def`를 다시 실행하면 함수가 **새 내용으로 바뀝니다**. 글자만 고치고 셀을 실행하지 않으면 커널은 예전 함수를 기억합니다.',
        '새 카드를 써 놓고 벽에 붙이지 않은 것과 같습니다. 주방은 벽에 붙은 카드를 보고 만듭니다.',
      ], takeaway: '고치기 → `def` 셀 실행 → 부르기.',
      examples: editCard,
      exercise: [{ question: '실습 1 · 영업시간 안내', steps: ['`show_hours()`를 만들어 `영업시간: 08:00 ~ 22:00`과 `매주 월요일 휴무` 두 줄을 출력하게 합니다.', '두 번 불러 네 줄이 나오는지 확인합니다.', '휴무일을 바꾸고, 어떤 셀을 다시 실행해야 바뀌는지 먼저 말해 봅니다.'] }] },
  ],
  [
    { label: '빈칸 하나', title: '달라지는 부분만 빈칸으로 뚫어요', aim: '매개변수와 인수 구분하기',
      paragraphs: [
        '`def order(menu_name):`의 `menu_name`이 **매개변수**(parameter), `order("아메리카노")`의 `"아메리카노"`가 **인수**(argument)입니다. 부르면 인수가 매개변수에 담긴 뒤 본문이 실행됩니다.',
        '주문서에 인쇄된 빈칸이 매개변수이고, 손님이 올 때마다 적어 넣는 메뉴가 인수입니다.',
      ], takeaway: '만들 때는 빈칸, 부를 때는 값.',
      examples: oneBlank },
    { label: '순서대로', title: '값은 앞 빈칸부터 차례로 들어가요', aim: '위치 인수와 순서 실수 확인하기',
      paragraphs: [
        '빈칸이 여러 개면 쉼표로 나눕니다. 이름 없이 넣은 값은 **위치 인수**이며, 첫 값은 첫 매개변수에 둘째 값은 둘째 매개변수에 들어갑니다.',
        '주문서의 칸 이름을 보지 않고 위에서부터 채우는 것과 같습니다. 수량 칸에 메뉴를 적어도 말리는 사람이 없습니다.',
      ], takeaway: '순서가 틀려도 에러가 나지 않을 수 있습니다.',
      examples: inOrder,
      why: { title: '왜 에러가 안 날까?', items: [
        { head: '파이썬은 뜻을 모름', text: '`menu_name`이라는 이름은 사람이 읽으려고 지은 것입니다. 파이썬은 2가 메뉴인지 따지지 않습니다.' },
        { head: '실행할 수 있음', text: 'f-string에는 숫자도 글자도 넣을 수 있어서 문장이 그대로 만들어집니다.' },
        { head: '막는 방법', text: '빈칸이 많으면 `qty=2`처럼 이름을 붙여 넣습니다. 다음 장면에서 봅니다.' },
      ] } },
    { label: '이름 붙여 넣기', title: '이름을 붙이면 순서가 상관없어요', aim: '키워드 인수 쓰기',
      paragraphs: [
        '`order(qty=2, menu_name="아메리카노")`처럼 매개변수 이름을 적어 넣는 값을 **키워드 인수**라고 합니다. 위치 인수와 섞어 쓸 때는 위치 인수를 먼저 씁니다.',
        '“수량 칸에 2, 메뉴 칸에 아메리카노”라고 칸 이름을 말하면 어떤 순서로 말해도 제자리에 적힙니다.',
      ], takeaway: '순서대로 넣기는 리스트의 번호, 이름 붙이기는 딕셔너리의 키와 닮았습니다.',
      examples: byName },
    { label: '개수가 다르면', title: '빈칸 수와 값의 수를 맞춰요', aim: 'missing과 takes 읽기',
      paragraphs: [
        '값이 모자라면 `missing`, 남으면 `takes 2 … but 3 were given`이라는 `TypeError`가 납니다. 앞은 **빠진 빈칸의 이름**을, 뒤는 **빈칸 수와 넣은 수**를 알려 줍니다.',
        '수량 칸이 비어 있으면 주방이 되묻고, 칸이 없는 요청은 적을 곳이 없습니다.',
      ], takeaway: '`missing`은 모자람, `takes … but …`은 남음.',
      examples: howMany },
    { label: '기본값', title: '대부분 한 잔이면 미리 적어 둬요', aim: '생략할 수 있는 매개변수 만들기',
      paragraphs: [
        '`qty=1`처럼 정의할 때 적어 둔 값이 **기본값**(default value)입니다. 부를 때 그 자리를 비우면 기본값을, 넣으면 넣은 값을 씁니다.',
        '주문서 수량 칸에 연필로 1이 적혀 있습니다. 아무 말이 없으면 한 잔이고, 다른 수를 말하면 지우고 그 수를 적습니다.',
      ], takeaway: '`menu.get("녹차")`가 돌려준 `None`도 기본값이었습니다.',
      examples: defaults },
    { label: '기본값은 뒤에', title: '생략할 칸은 뒤로 보내요', aim: '매개변수 순서 규칙 확인하기',
      paragraphs: [
        '기본값이 있는 매개변수 뒤에 기본값이 없는 매개변수를 두면 `SyntaxError`입니다. **꼭 넣어야 하는 것이 앞, 생략할 수 있는 것이 뒤**입니다.',
        '필수 칸을 위에 모으고 선택 칸을 아래에 두는 신청서와 같습니다.',
      ], takeaway: '만드는 순간에 멈추므로 부르기 전에 알 수 있습니다.',
      examples: defaultLast,
      why: { title: '왜 기본값은 뒤에 올까?', items: [
        { head: '어느 칸인지 모름', text: '기본값이 앞에 있으면 `order("라테")`의 "라테"가 수량인지 메뉴인지 정할 수 없습니다.' },
        { head: '앞에서부터 채움', text: '이름 없는 값은 앞 칸부터 들어갑니다. 비워도 되는 칸이 뒤에 있어야 꼭 필요한 칸이 먼저 찹니다.' },
        { head: '여러 개여도 같음', text: '기본값이 여러 개면 모두 뒤에 모읍니다. 필요한 것만 이름을 붙여 바꿉니다.' },
      ] } },
    { label: '회원 인사', title: '함수 하나로 세 가지 인사를 해요', aim: '기본값과 두 가지 넣는 법 이어 쓰기',
      paragraphs: [
        '`welcome(name, grade="일반")` 하나를 **생략해서, 순서대로, 이름을 붙여** 세 가지로 부릅니다. 어느 칸에 무엇이 들어가는지 먼저 말해 봅니다.',
        '같은 인사 카드에 이름과 등급만 다르게 적어 건네는 일입니다.',
      ], takeaway: '부르는 모양은 달라도 카드는 한 장입니다.',
      examples: members,
      exercise: [{ question: '실습 2 · 회원 인사', steps: ['`welcome(name, grade="일반")`을 만들어 `김민수님(일반 회원) 환영합니다`가 나오게 합니다.', '이서연은 VIP로, 박지훈은 이름을 붙여 골드로 부릅니다.', '기본값을 `"신규"`로 바꾸면 세 줄 중 어느 줄이 달라질지 예상합니다.'] }] },
  ],
  [
    { label: '돌려받기', title: '계산한 값을 손에 쥐어요', aim: 'return으로 받은 값을 변수에 담기',
      paragraphs: [
        '`return total`은 계산한 값을 **부른 곳으로 돌려줍니다**. 이 값을 **반환값**이라고 하며, `lunch_total = calc_total(lunch)`처럼 변수에 담아 다시 씁니다.',
        '주방이 음료를 창구로 내주는 것과 같습니다. 받은 음료는 마셔도 되고, 다른 사람에게 건네도 됩니다.',
      ], takeaway: '부른 자리가 돌려받은 값으로 바뀝니다.',
      examples: takeBack },
    { label: 'print와 return', title: '보이는 것과 받는 것은 달라요', aim: 'None이 나온 이유 찾기',
      paragraphs: [
        '`print`는 화면에 **보여 주고**, `return`은 값을 **돌려줍니다**. `return`이 없는 함수를 부르면 `None`을 받습니다.',
        '`print`는 주방에서 “14000원!” 하고 외치는 혼잣말입니다. 들리기는 하지만 손에는 아무것도 없습니다. `return`은 계산서를 창구로 건네는 일입니다.',
      ], takeaway: '계산하는 함수는 `return`, 보여 주기는 부른 쪽에서.',
      examples: sayOrGive,
      why: { title: '왜 None이 나올까?', items: [
        { head: '받을 값을 요청함', text: '`a = total_print(lunch)`는 돌려준 값을 `a`에 담으라는 뜻입니다. 담을 것이 필요합니다.' },
        { head: '돌려준 것이 없음', text: '함수가 `return` 없이 끝나면 파이썬이 “값 없음”을 뜻하는 `None`을 대신 돌려줍니다.' },
        { head: '이미 본 모습', text: '강의 05의 `cart = cart.append(…)`도 `None`이었습니다. `append()`가 돌려주는 값이 `None`이기 때문입니다.' },
      ] } },
    { label: '만나면 끝', title: 'return을 만나면 바로 나가요', aim: '실행되지 않는 줄 찾기',
      paragraphs: [
        '`return`이 실행되면 함수는 **그 자리에서 끝납니다**. 아래 줄은 실행되지 않으므로 `elif`나 `else` 없이도 답이 하나만 나옵니다.',
        '복도를 걷다 비상구를 만나면 바로 나가는 것과 같습니다. 이상한 값은 맨 위에서 내보내고, 아래에서는 정상인 경우만 생각합니다.',
      ], takeaway: '강의 03에서 0명으로 나누다 멈춘 문제를 먼저 막습니다.',
      examples: stopAt },
    { label: 'return의 자리', title: '들여쓰기 한 칸이 답을 바꿔요', aim: 'for 안과 밖의 return 비교하기',
      paragraphs: [
        '`return`이 `for` **안쪽에** 들어가면 첫 바퀴에서 함수가 끝납니다. 모두 더한 뒤 돌려주려면 `for`와 **같은 들여쓰기**에 둡니다.',
        '점심 주문 세 잔 중 첫 잔만 만들고 창구를 닫은 셈입니다. 에러가 없어서 결과를 예상해 두지 않으면 지나치기 쉽습니다.',
      ], takeaway: '14,000원을 예상했는데 4,500원이면 `return`의 자리를 봅니다.',
      examples: whereReturn,
      why: { title: '왜 에러로 알려 주지 않을까?', items: [
        { head: '틀린 문법이 아님', text: '`for` 안의 `return`은 올바른 코드입니다. 찾던 것을 발견하면 바로 끝낼 때 일부러 씁니다.' },
        { head: '들여쓰기가 뜻을 정함', text: '한 칸 안쪽이면 “바퀴마다”, 바깥이면 “다 돈 뒤에”입니다. 파이썬은 적힌 대로 실행합니다.' },
        { head: '그래서 값으로 확인', text: '값을 아는 목록 하나와 빈 목록 하나를 넣어 보면 두 경우를 구분할 수 있습니다.' },
      ] } },
    { label: '여러 값', title: '두 값을 한 번에 돌려받아요', aim: '튜플로 받아 풀어 담기',
      paragraphs: [
        '`return per_person, left`처럼 쉼표로 나열하면 값이 **튜플 하나**로 묶여 돌아옵니다. `per, left = …`로 언패킹해 받습니다.',
        '음료 두 잔을 쟁반 하나에 담아 건네는 것과 같습니다. 받는 쪽에서 두 자리에 나눠 놓습니다.',
      ], takeaway: '받는 변수의 수는 돌려주는 값의 수와 같게.',
      examples: manyValues },
    { label: '이어 부르기', title: '받은 값을 다음 함수에 바로 넣어요', aim: '안쪽 괄호부터 읽기',
      paragraphs: [
        '함수 호출은 돌려받은 값으로 바뀌므로 **다른 함수의 인수**로 바로 넣을 수 있습니다. `add_vat(calc_total(lunch))`는 안쪽부터 실행됩니다.',
        '한 주방의 창구에서 나온 접시를 다음 주방의 주문으로 넘깁니다. 앞 주방이 혼잣말만 하면 넘길 접시가 없습니다.',
      ], takeaway: '10% 더하기는 연습용입니다. 이미 낸 돈에는 더하지 않습니다.',
      examples: chain },
    { label: '점수 요약', title: '등급과 세 숫자를 돌려줘요', aim: '바로 나가기와 여러 값 이어 쓰기',
      paragraphs: [
        '`grade()`는 조건마다 `return`으로 바로 나가고, `summary()`는 최고점·최저점·평균 **세 값을 한 번에** 돌려줍니다.',
        '첫 함수는 비상구가 세 개인 복도이고, 둘째 함수는 세 칸짜리 쟁반입니다.',
      ], takeaway: '`summary()`는 비어 있지 않은 목록을 받기로 정합니다.',
      examples: scoreExamples,
      exercise: [{ question: '실습 3 · 점수 요약', steps: ['90 이상 `"A"`, 80 이상 `"B"`, 나머지 `"C"`를 돌려주는 `grade(score)`를 `elif` 없이 만듭니다.', '점수 리스트를 받아 최고점, 최저점, 평균을 돌려주는 `summary(scores)`를 만듭니다.', '`[85, 92, 58, 74]`를 넣어 세 변수로 받고 `92`, `58`, `77.25`를 확인합니다.'] }] },
  ],
  [
    { label: '안에서 만든 변수', title: '분명히 만들었는데 없다고 해요', aim: '지역 변수가 사라지는 때 확인하기',
      paragraphs: [
        '함수 안에서 만든 변수와 매개변수는 **지역 변수**(local variable)입니다. 그 함수 안에서만 쓸 수 있고, 함수가 끝나면 사라집니다.',
        '바리스타가 주방에서 적은 메모지는 음료가 나가면 버립니다. 손님이 받는 것은 창구로 나온 음료뿐입니다.',
      ], takeaway: '밖으로 나오는 것은 `return`한 값뿐입니다.',
      examples: inside,
      why: { title: '왜 남겨 두지 않을까?', items: [
        { head: '이름이 부딪치지 않음', text: '함수마다 `total`을 써도 서로 섞이지 않습니다. 다른 함수의 변수 이름을 외울 필요가 없습니다.' },
        { head: '매번 새로 시작', text: '부를 때마다 `total = 0`부터 시작하므로 두 번 불러도 합계가 두 배가 되지 않습니다.' },
        { head: '필요하면 return', text: '밖에서 쓸 값은 만든 사람이 골라 돌려줍니다. 나머지는 몰라도 됩니다.' },
      ] } },
    { label: '밖의 값 읽기', title: '주방에서도 벽의 메뉴판은 보여요', aim: '전역 변수 읽기와 매개변수 비교하기',
      paragraphs: [
        '함수 밖에서 만든 변수는 **전역 변수**(global variable)이고, 함수 안에서 **읽을 수 있습니다**. `calc_total()`이 밖의 `menu`를 쓴 것도 같습니다.',
        '주방에서 벽에 걸린 메뉴판을 보는 것과 같습니다. 다만 메뉴판이 없는 가게로 카드를 가져가면 일을 할 수 없습니다.',
      ], takeaway: '바뀔 수 있는 값은 빈칸으로 받는 편이 안전합니다.',
      examples: readOut },
    { label: '같은 이름', title: '안에서 바꿔도 밖은 그대로예요', aim: '=가 만드는 새 지역 변수 보기',
      paragraphs: [
        '함수 안에서 `shop_name = …`을 쓰면 밖의 변수를 고치지 않고 **같은 이름의 지역 변수를 새로 만듭니다**.',
        '벽의 간판을 고친 것이 아니라 주방 메모지에 새 이름을 적은 것입니다. 메모지를 버리면 간판만 남습니다.',
      ], takeaway: '바꾸려면 `return`으로 받아 밖에서 다시 담습니다.',
      examples: sameName },
    { label: '목록 고치기 (선택)', title: '목록에 넣는 것은 밖에서도 보여요', aim: 'append와 = 비교하기',
      paragraphs: [
        '`items.append(…)`는 받은 리스트 **자체를 고치므로** 밖에서도 바뀝니다. `items = […]`는 새 리스트를 만들어 안쪽 이름에 담을 뿐입니다.',
        '강의 05에서 기차 하나에 이름표를 하나 더 붙였습니다. 짐을 더 실으면 어느 이름표로 봐도 보이고, 이름표를 다른 기차로 옮기면 원래 기차는 그대로입니다.',
      ], takeaway: '원본을 지키려면 함수 안에서 새 리스트를 만들어 돌려줍니다.',
      examples: listInside },
    { label: '밖으로 꺼내기', title: '필요한 값은 상자에 받아요', aim: 'NameError를 return으로 고치기',
      paragraphs: [
        '`calc_price(5000)`을 부르기만 하면 돌려받은 값을 **담은 변수가 없습니다**. 밖에서 쓰려면 `price_with_vat = calc_price(5000)`으로 받습니다.',
        '창구에 나온 음료를 아무도 집지 않은 상태입니다. 주방 메모지와 내가 받은 상자는 이름이 같아도 서로 다른 것입니다.',
      ], takeaway: '받을 것은 빈칸으로, 내보낼 것은 `return`으로.',
      examples: bringOut,
      exercise: [{ question: '실습 4 · 고쳐서 출력하기', steps: ['`calc_price(5000)` 다음 줄에서 `price_with_vat`를 출력하면 나는 에러 이름을 적습니다.', '함수 안은 그대로 두고 `5500`이 출력되게 고칩니다.', '5000을 8000으로 바꾸기 전에 결과(`8800`)를 예상합니다.'] }] },
  ],
  [
    { label: '독스트링', title: '카드 맨 위에 한 줄 설명을 써요', aim: '주석과 독스트링 구분하기',
      paragraphs: [
        '함수 본문 **첫 줄**에 큰따옴표 세 개로 쓴 문자열이 **독스트링**(docstring)입니다. `help(calc_total)`로 볼 수 있습니다.',
        '레시피 카드 맨 위에 적은 “무엇을 넣으면 무엇이 나온다”입니다. 주석은 카드를 고치는 사람이 보고, 독스트링은 주문하는 사람이 봅니다.',
      ], takeaway: '무엇을 받아 무엇을 돌려주는지 한 줄로 씁니다.',
      examples: docs },
    { label: '타입 힌트', title: '무엇을 넣을지 옆에 적어 둬요', aim: '안내문과 검사의 차이 알기',
      paragraphs: [
        '`price: int`는 정수를 넣어 달라는 뜻이고 `-> int`는 정수를 돌려준다는 뜻입니다. 이 표시를 **타입 힌트**(type hint)라고 합니다.',
        '빈칸 옆에 “숫자로 써 주세요”라고 인쇄한 안내문입니다. 글자를 적어도 종이가 막지는 않습니다.',
      ], takeaway: '파이썬은 실행할 때 타입 힌트를 검사하지 않습니다.',
      examples: hints,
      why: { title: '왜 막지 않을까?', items: [
        { head: '읽는 사람을 위한 표시', text: '파이썬은 타입 힌트를 기억해 두기만 하고 넣은 값과 비교하지 않습니다.' },
        { head: '편집기가 도와줌', text: 'VS Code는 설정에 따라 맞지 않는 값에 밑줄을 그어 줍니다. 실행 전에 알 수 있습니다.' },
        { head: '정말 막으려면', text: '강의 04처럼 `if`로 확인하고 먼저 `return`합니다. 힌트는 검사를 대신하지 않습니다.' },
      ] } },
    { label: '이름 짓기', title: '이름만 보고 하는 일을 알 수 있나요?', aim: '함수 이름을 동사로 시작하기',
      paragraphs: [
        '변수 이름은 `total`, `menu`처럼 무엇인지를, 함수 이름은 `calc_total`, `add_vat`처럼 **무엇을 하는지**를 적습니다. 보통 `calc_`, `add_`, `count_`, `check_`로 시작합니다.',
        '레시피 카드 제목이 “1번 카드”이면 열어 보기 전에는 무엇이 나올지 모릅니다.',
      ], takeaway: '이름에 “그리고”가 필요하면 함수를 둘로 나눕니다.', picture: 'names' },
    { label: '몇 개든 받기', title: '값이 몇 개 올지 몰라도 돼요', aim: '*로 받아 튜플로 다루기',
      paragraphs: [
        '매개변수 앞에 `*`를 붙이면 위치 인수를 **몇 개든 튜플 하나로** 모아 받습니다. `*prices`를 **가변 매개변수**라고 합니다.',
        '칸이 정해진 주문서 대신 바구니를 내미는 것과 같습니다. 주는 대로 모두 담고, 아무것도 없으면 빈 바구니입니다.',
      ], takeaway: '`print()`가 값을 여러 개 받던 것도 같은 방법입니다.',
      examples: anyNumber },
    { label: '없는 메뉴 찾기', title: '메뉴에 없는 이름만 골라요', aim: '*와 거르기, 설명서 이어 쓰기',
      paragraphs: [
        '`*names`로 받은 튜플을 `for`로 돌며 `menu`에 없는 이름만 새 리스트에 담아 돌려줍니다. 비워 두고 불러도 **같은 자료형**인 빈 리스트가 나옵니다.',
        '바구니에 든 이름을 하나씩 꺼내 메뉴판과 맞춰 보고, 없는 것만 따로 적어 건넵니다.',
      ], takeaway: '언제나 리스트를 돌려주면 받은 쪽이 안심하고 `for`를 씁니다.',
      examples: finder,
      exercise: [{ question: '실습 5 · 설명서가 있는 함수', steps: ['앞뒤 공백을 지우고 소문자로 바꿔 돌려주는 `clean_text(text: str) -> str`을 만들고 독스트링을 씁니다.', '이름을 몇 개든 받아 메뉴에 없는 이름만 리스트로 돌려주는 `find_unknown(*names)`를 만듭니다.', '`find_unknown()`의 결과를 예상하고 `total_of()`의 0과 비교합니다.'] }] },
  ],
  [
    { label: '실습 안내', title: '같은 지출 집계를 함수로 옮겨요', aim: '오늘 완성할 보고서 미리 보기',
      paragraphs: [
        '강의 07과 같은 지출 3건을 씁니다. 이미 써 본 반복문을 함수 네 개에 나눠 담고, 네 함수를 부르는 보고서를 만든 뒤 자료와 기준을 바꿔 봅니다.',
        '단계를 하나씩 눌러 질문, 쓰는 도구, 끝나면 보는 결과를 확인하세요. 코드는 노트북에서 직접 씁니다.',
      ], takeaway: '함수 네 개 → 보고서 → 자료 바꾸기 → 기준 바꾸기.', picture: 'guide' },
    { label: '합계 함수', title: '기록을 받아 합계를 돌려줘요', aim: '강의 06의 반복문을 함수에 넣기',
      paragraphs: [
        '`calc_expense_total(records)`는 지출 기록 목록을 **매개변수로 받아** 합계를 돌려줍니다. 새로 붙은 것은 `def` 줄과 `return` 줄뿐입니다.',
        '이미 만들 줄 아는 음료를 레시피 카드에 옮겨 적는 일입니다. 저금통은 부를 때마다 새로 준비합니다.',
      ], takeaway: '몇 번을 불러도 24,500원입니다.',
      examples: sumFn },
    { label: '고르는 함수', title: '분류를 비우면 식비를 골라요', aim: '기본값이 있는 거르기 함수 만들기',
      paragraphs: [
        '`select_expenses(records, category="식비")`는 분류가 같은 기록만 **새 리스트**에 담아 돌려줍니다. 원본은 지우거나 고치지 않습니다.',
        '클립보드에서 필요한 종이만 골라 새 클립보드에 꽂습니다. 없으면 빈 클립보드를 건넵니다.',
      ], takeaway: '없는 분류는 에러가 아니라 빈 목록입니다.',
      examples: selectFn },
    { label: '큰 금액 세기', title: '기준 이상이 몇 건인지 돌려줘요', aim: '기준을 기본값으로 두기',
      paragraphs: [
        '`count_large(records, threshold=15000)`은 **이미 고른 기록**을 받아 기준 이상인 건수를 셉니다. 기준은 코드 안에 묻지 않고 매개변수로 꺼내 둡니다.',
        '놀이공원의 키 재기 막대 높이를 주문서에 적는 칸으로 만든 셈입니다. 비워 두면 늘 쓰던 높이를 씁니다.',
      ], takeaway: '`>=`이므로 기준과 같은 금액도 셉니다.',
      examples: countFn },
    { label: '분류별 집계', title: '건수와 합계를 함께 돌려줘요', aim: '딕셔너리 두 개를 한 번에 받기',
      paragraphs: [
        '`summarize_categories(records)`는 강의 07의 세기 패턴으로 `counts`와 `totals`를 만들고 **두 딕셔너리를 튜플로** 돌려줍니다.',
        '사물함 두 벌을 쟁반 하나에 올려 건넵니다. 받는 쪽은 두 이름으로 나눠 받습니다.',
      ], takeaway: '비어 있어도 `({}, {})`, 언제나 두 개입니다.',
      examples: groupFn },
    { label: '보고서 함수', title: '네 함수를 불러 보고서를 만들어요', aim: '계산과 보여 주기 나누기',
      paragraphs: [
        '`show_expense_report()`는 직접 계산하지 않고 **네 함수를 부른 결과를 출력**합니다. 출력만 하므로 돌려주는 값은 `None`입니다.',
        '매니저가 직원 네 명에게 일을 맡기고, 받은 결과를 한 장에 정리해 읽어 주는 것과 같습니다.',
      ], takeaway: '계산하는 함수와 보여 주는 함수를 나눕니다.',
      examples: showReport,
      exercise: [{ question: '직접 만들기 · 요약 돌려주기', steps: ['`make_expense_summary(records, category="식비")`를 만듭니다. `select_expenses`와 `calc_expense_total`을 다시 씁니다.', "기본 3건의 결과가 `{'category': '식비', 'count': 2, 'total': 23000}`인지 확인합니다.", '빈 목록을 넣으면 건수와 합계가 무엇일지 예상합니다.'] }] },
    { label: '자료 바꾸기', title: '자료가 달라도 함수는 그대로예요', aim: '한 번에 하나씩 바꿔 결과 예상하기',
      paragraphs: [
        '매번 기본 3건에서 시작해 **하나만** 바꾸고 같은 보고서를 부릅니다. 함수를 복사하거나 고치지 않습니다.',
        '재료가 바뀌어도 레시피 카드는 같습니다. 환불은 `-5000`원짜리 기록 한 장이므로 합계에서 또 빼지 않습니다.',
      ], takeaway: '예상 → 실행 → 변경 → 이유 설명.',
      examples: changeData },
    { label: '기준 바꾸기', title: '한 곳을 고치면 두 결과가 바뀌어요', aim: '인수로 바꾸기와 기본값 고치기 비교하기',
      paragraphs: [
        '한 번만 다르게 세려면 `threshold=14000`을 **넣어 부르고**, 앞으로 계속 바꾸려면 **기본값을 고친 뒤 `def` 셀을 다시 실행**합니다.',
        '오늘만 다른 높이로 재는 것과 막대의 기준선을 새로 긋는 것의 차이입니다. 선을 새로 그으면 그 막대를 쓰는 모든 사람의 결과가 바뀝니다.',
      ], takeaway: '식비 합계 38,000원은 기준과 상관없이 그대로입니다.',
      examples: changeRule },
    { label: '카페 할인 (선택)', title: '할인 규칙을 한 곳에 둬요', aim: '영수증과 요약이 같은 함수를 부르게 하기',
      paragraphs: [
        '`apply_discount(total, min_amount=20000, rate=10)`은 **할인액과 낼 돈** 두 값을 돌려줍니다. 영수증과 장바구니 요약이 이 함수를 함께 부릅니다.',
        '가격표를 계산대마다 따로 적지 않고 본사 안내문 한 장을 같이 보는 것과 같습니다.',
      ], takeaway: '같은 규칙이 두 곳에 있으면 함수로 뺍니다.',
      examples: cafe },
    { label: 'AI와 확인하기', title: '받는 것과 돌려줄 것부터 알려 줘요', aim: '입력·출력·규칙을 주고 질문을 받는 프롬프트',
      paragraphs: [
        '함수를 부탁할 때 **무엇을 받아 무엇을 돌려줄지** 말하지 않으면 AI가 `print`로 끝내거나 밖의 변수에 기대는 함수를 만들 수 있습니다.',
        '스위치를 하나씩 켜 보세요. 받는 자료, 돌려줄 값, 질문으로 돕기, 확인할 상황을 넣을 때마다 답이 달라집니다. 답은 미리 만든 예시이며 실제 AI를 부르지 않습니다.',
      ], takeaway: '독스트링 한 줄이 좋은 프롬프트의 시작입니다.', picture: 'prompt' },
    { label: '다시 보기', title: '함수의 다섯 칸을 다시 봐요', aim: '강의 08 정리와 강의 09 예고',
      paragraphs: [
        '카드를 만들고 부르고, 빈칸으로 받고, 창구로 돌려주고, 메모지는 안에 두고, 설명을 붙였습니다. 같은 지출 3건의 집계가 함수 네 개로 정리됐습니다.',
        '함수는 처리 방법을 기억할 뿐 자료를 저장하지는 않습니다. 커널을 다시 시작하면 지출도 사라집니다. 강의 09의 **파일**에서 남겨 둡니다.',
      ], takeaway: '빈칸으로 받고 `return`으로 돌려줍니다.', picture: 'flow' },
  ],
]

/* ---------------------------------------------------------------- help */

export const stuck: readonly (readonly HelpItem[])[] = [
  [
    { q: '(에러 없이) 아무것도 안 나와요', at: [1, 3], steps: ['`def` 셀만 실행했는지 봅니다. 만들기만 하면 출력이 없는 것이 정상입니다.', '새 셀에서 `greet()`처럼 이름과 괄호로 부릅니다.'] },
    { q: '<function greet …>가 보여요', at: [3, 4, 5], steps: ['이름 뒤에 괄호를 붙였는지 봅니다.', '`print(greet)`가 아니라 `greet()`로 부릅니다.'] },
    { q: "NameError: name 'say_bye' is not defined", at: [1, 3, 5], steps: ['`def` 셀을 먼저 실행했는지, Restart하지 않았는지 봅니다.', '만든 이름과 부른 이름의 글자가 같은지 비교합니다.'] },
    { q: "SyntaxError: expected ':'", at: [3, 5], steps: ['`def greet()` 줄 끝에 콜론 `:`이 있는지 봅니다.', '괄호 `()`도 빠지지 않았는지 확인합니다.'] },
    { q: '(에러 없이) 고친 내용이 안 나와요', at: [6], steps: ['고친 뒤 `def` 셀을 다시 실행했는지 봅니다.', '`def` 셀 실행 → 부르는 셀 실행 순서로 다시 합니다.'] },
  ],
  [
    { q: "TypeError: … missing 1 required positional argument: 'qty'", at: [1, 3], steps: ['에러가 알려 준 빈칸 이름을 확인합니다.', '그 자리에 값을 넣거나, 자주 쓰는 값이 있으면 기본값을 정합니다.'] },
    { q: 'TypeError: … takes 2 positional arguments but 3 were given', at: [1, 3], steps: ['`def` 줄의 빈칸 수와 넣은 값의 수를 셉니다.', '글자 안의 쉼표가 따옴표 밖으로 나오지 않았는지 봅니다.'] },
    { q: "TypeError: … got an unexpected keyword argument 'menu'", at: [2], steps: ['`def` 줄에 적힌 매개변수 이름과 글자를 비교합니다.', '`menu_name=`처럼 정의한 이름을 그대로 씁니다.'] },
    { q: "TypeError: … got multiple values for argument 'menu_name'", at: [2], steps: ['같은 빈칸에 순서로 한 번, 이름으로 또 한 번 넣었는지 봅니다.', '둘 중 하나만 남깁니다.'] },
    { q: '(에러 없이) 문장이 뒤죽박죽이에요', at: [0, 1, 6], steps: ['넣은 값의 순서와 `def` 줄의 순서를 비교합니다.', '`qty=2`처럼 이름을 붙이면 순서와 상관없습니다.'] },
    { q: 'SyntaxError: parameter without a default follows parameter with a default', at: [4, 5, 6], steps: ['기본값이 있는 빈칸이 앞에 있는지 봅니다.', '기본값이 있는 빈칸을 모두 뒤로 옮깁니다.'] },
  ],
  [
    { q: "TypeError: unsupported operand type(s) for +: 'NoneType' and 'int'", at: [0, 1, 5], steps: ['값을 돌려줘야 할 함수에 `return`이 있는지 봅니다.', '`print(total)`로 끝났다면 `return total`로 바꾸고 `def` 셀을 다시 실행합니다.'] },
    { q: '(에러 없이) None이 출력돼요', at: [0, 1, 3], steps: ['`print(함수())`에서 함수 안에 `return`이 없는지 봅니다.', '`if` 안에만 `return`이 있어 지나치는 경우가 없는지도 봅니다.'] },
    { q: '(에러 없이) 첫 번째 값만 계산돼요', at: [3], steps: ['`return`이 `for` 안쪽에 들여쓰여 있는지 봅니다.', '`for`와 같은 들여쓰기로 옮깁니다.'] },
    { q: 'ValueError: not enough values to unpack (expected 3, got 2)', at: [4, 6], steps: ['`return` 줄의 값이 몇 개인지 셉니다.', '받는 변수의 수를 같게 맞춥니다.'] },
    { q: "SyntaxError: 'return' outside function", at: [0, 2, 3], steps: ['`return`이 `def` 안쪽에 들여쓰여 있는지 봅니다.', '함수 밖에서는 `print()`나 변수에 담기를 씁니다.'] },
  ],
  [
    { q: "NameError: name 'recipe_note' is not defined", at: [0, 4], steps: ['함수 안에서 만든 이름을 밖에서 썼는지 봅니다.', '`return`으로 돌려주고 `이름 = 함수()`로 받습니다.'] },
    { q: "UnboundLocalError: cannot access local variable 'total' where it is not associated with a value", at: [1, 2], steps: ['함수 안에서 밖의 `total`에 `total += 1`을 했는지 봅니다. 안에서 담는 이름은 안쪽 변수로 보기 때문에 아직 값이 없습니다.', '`total`을 매개변수로 받고 계산한 값을 `return`합니다.'] },
    { q: '(에러 없이) 밖의 값이 안 바뀌어요', at: [2, 3], steps: ['함수 안에서 `=`로 담았는지 봅니다. 안쪽 변수가 새로 생긴 것입니다.', '`shop_name = new_name(shop_name)`처럼 밖에서 다시 담습니다.'] },
    { q: '(에러 없이) 원본 목록이 바뀌었어요', at: [3], steps: ['함수 안에서 `append()`나 `del`로 받은 목록을 고쳤는지 봅니다.', '빈 리스트를 만들어 담은 뒤 그 리스트를 돌려줍니다.'] },
  ],
  [
    { q: '(에러 없이) help()에 설명이 안 나와요', at: [0], steps: ['독스트링이 본문의 첫 줄인지 봅니다. `total = 0` 아래에 있으면 독스트링이 아닙니다.', '첫 줄로 옮기고 `def` 셀을 다시 실행합니다.'] },
    { q: "TypeError: unsupported operand type(s) for //: 'str' and 'int'", at: [1], steps: ['`add_vat("5000")`처럼 문자열을 넣었는지 봅니다. 타입 힌트는 막아 주지 않습니다.', '`int()`로 바꿔 넣습니다.'] },
    { q: "TypeError: 'int' object is not callable", at: [2], steps: ['`calc_total = 14000`처럼 함수 이름에 값을 담았는지 봅니다. 함수가 숫자로 바뀐 것입니다.', '변수 이름을 `total`로 바꾸고 `def` 셀을 다시 실행합니다.'] },
    { q: "TypeError: unsupported operand type(s) for +: 'int' and 'list'", at: [3], steps: ['`total_of([4500, 5000])`처럼 리스트를 통째로 넣었는지 봅니다.', '값을 하나씩 넣거나 `total_of(*목록)`으로 풀어 넣습니다.'] },
    { q: "NameError: name 'menu' is not defined", at: [4], steps: ['`find_unknown()`은 밖의 `menu`를 읽습니다. `menu`를 만드는 셀을 먼저 실행합니다.'] },
  ],
  [
    { q: "TypeError: unsupported operand type(s) for +: 'NoneType' and 'int'", at: [1], steps: ['`calc_expense_total`의 마지막 줄에 `return total`이 있는지 봅니다.', '고친 뒤 `def` 셀을 다시 실행합니다.'] },
    { q: '(에러 없이) 합계가 14000이에요', at: [1, 5], steps: ['`return total`이 `for` 안에 들어갔는지 봅니다. 첫 기록에서 끝난 것입니다.', '`for`와 같은 들여쓰기로 옮깁니다.'] },
    { q: "TypeError: 'function' object is not iterable", at: [2, 3, 5], steps: ['`count_large(select_expenses)`처럼 괄호 없이 함수를 넣었는지 봅니다.', '`count_large(select_expenses(expenses))`로 부른 결과를 넣습니다.'] },
    { q: "NameError: name 'select_expenses' is not defined", at: [5], steps: ['보고서 함수가 부르는 네 함수의 `def` 셀을 모두 실행했는지 봅니다.', 'Restart했다면 자료 셀과 `def` 셀부터 차례로 실행합니다.'] },
    { q: '(에러 없이) 기록이 두 건씩 늘어요', at: [6], steps: ['`expenses.append(…)` 셀을 두 번 실행했는지 봅니다.', '기본 3건을 만드는 셀을 다시 실행한 뒤 한 번만 추가합니다.'] },
    { q: '(에러 없이) 기준을 고쳤는데 그대로예요', at: [7, 8], steps: ['`def` 셀을 다시 실행했는지 봅니다.', '부를 때 `threshold=15000`을 직접 넣었다면 기본값을 쓰지 않습니다.'] },
  ],
]

export const deeper: readonly (readonly HelpItem[])[] = [
  [
    { q: '몸통을 나중에 쓰고 싶으면?', at: [3, 5], steps: ['본문 자리에 `pass` 한 줄을 적으면 아무 일도 하지 않는 함수가 됩니다.', '이름과 매개변수를 먼저 정하고 내용을 나중에 채울 때 씁니다.'] },
    { q: '함수 이름은 어떤 규칙을 따르나요?', at: [3], steps: ['변수 이름과 같습니다. 영문자·숫자·밑줄을 쓰고 숫자로 시작하지 않습니다.', '`print`, `sum` 같은 내장 함수의 이름은 쓰지 않습니다. 원래 함수를 부를 수 없게 됩니다.'] },
  ],
  [
    { q: '기본값으로 빈 리스트를 써도 되나요?', at: [4], steps: ['`def add(item, bag=[]):`의 리스트는 함수를 만들 때 한 번만 생겨 다음 호출에도 남습니다.', '`bag=None`으로 두고 함수 안에서 `if bag is None: bag = []`로 새로 만듭니다.'] },
    { q: '꼭 이름을 붙여 넣게 할 수 있나요?', at: [2], steps: ['`def order(menu_name, *, qty):`처럼 `*`를 두면 그 뒤는 이름을 붙여야 합니다.', '순서를 헷갈리기 쉬운 숫자 매개변수에 씁니다.'] },
  ],
  [
    { q: 'return만 쓰면 무엇을 돌려주나요?', at: [2], steps: ['값 없이 `return`만 쓰면 `None`을 돌려주고 끝납니다.', '더 할 일이 없을 때 일찍 나가는 용도로 씁니다.'] },
    { q: 'return 아래 줄이 흐리게 보여요', at: [2], steps: ['`return` 바로 아래, 같은 들여쓰기의 줄은 절대 실행되지 않습니다.', 'VS Code가 그 줄을 흐리게 표시해 알려 줍니다.'] },
    { q: '필요한 값이 하나뿐이면?', at: [4], steps: ['`per, _ = split_bill(14000, 3)`처럼 쓰지 않을 값은 밑줄 하나에 받는 관례가 있습니다.', '`split_bill(14000, 3)[0]`처럼 번호로 꺼낼 수도 있습니다.'] },
  ],
  [
    { q: 'global은 무엇인가요?', at: [2], steps: ['함수 안에서 `global shop_name`이라고 쓰면 밖의 변수에 직접 담을 수 있습니다.', '어디서 값이 바뀌었는지 찾기 어려워 이 강의에서는 쓰지 않습니다. AI 코드에 보이면 매개변수와 `return`으로 바꿔 달라고 합니다.'] },
    { q: '범위(scope)라는 말은?', at: [0, 1], steps: ['이름을 쓸 수 있는 구역을 범위라고 합니다. 함수 안은 지역 범위, 파일이나 노트북의 바깥은 전역 범위입니다.', '파이썬은 안쪽에서 먼저 찾고, 없으면 바깥에서 찾습니다.'] },
  ],
  [
    { q: '독스트링을 길게 써도 되나요?', at: [0], steps: ['첫 줄에 요약을 쓰고, 한 줄 비운 뒤 매개변수와 돌려주는 값을 설명합니다.', '이름과 타입 힌트로 알 수 있는 내용은 되풀이하지 않습니다.'] },
    { q: 'lambda가 있는 코드는 어떻게 읽나요?', at: [1, 2], steps: ['`lambda x: x * 2`는 이름 없는 한 줄 함수입니다. 콜론 왼쪽이 매개변수, 오른쪽이 돌려줄 값입니다.', '읽기 어려우면 `def`로 풀어 써 달라고 합니다.'] },
    { q: '별 두 개가 붙은 것은 무엇인가요?', at: [3], steps: ['`def show(**info):`는 이름을 붙여 넣은 값을 **딕셔너리**로 모읍니다. `show(name="김민수", age=27)`이면 이름과 나이 두 쌍이 담깁니다.', '관례로 `*args`, `**kwargs`라는 이름을 자주 쓰지만 `*prices`처럼 뜻이 보이는 이름도 됩니다.'] },
  ],
  [
    { q: '금액이 빠진 기록이 있으면?', at: [1, 6], steps: ['`record.get("amount", 0)`으로 조용히 0을 더하지 않습니다. 지출이 실제보다 작아집니다.', '먼저 확인할지, 빼고 알릴지 규칙을 정한 뒤 함수에 넣습니다.'] },
    { q: '함수가 맞는지 자동으로 확인하려면?', at: [5, 6], steps: ['`assert calc_expense_total([]) == 0`은 결과가 다르면 `AssertionError`로 멈춥니다.', '값을 아는 자료와 빈 자료를 하나씩 적어 두면 고친 뒤에 다시 확인하기 쉽습니다.'] },
  ],
]
