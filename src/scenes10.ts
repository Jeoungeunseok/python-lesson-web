import type { ChapterScene } from './IntroLesson'
import type { HelpItem } from './help'
import type { Why } from './whyCard'
import type { ModExample } from './pictures10'
import {
  apart, books, byDict, cafe, carts, changes, copied, coupon, failures, fromMine, inherit, initOrder, inMold, large, member, mold, nickname, noSelf, oneCard, oneWay, override, ownFile, readOnce,
  refunds, restart, roundUp, seenClass, seenMethods, selfSlot, shopInfo, stamps, twoModules, twoSlips, useMine, vip, whatIsBox, wholeBox, writeFile, wrongName,
} from './modules10'

/* Lecture 10 · 모듈과 클래스, the words: scene names, explanations, 왜? cards, exercises and help. The
   IT definition comes first and the comparison after it (CLAUDE.md). The examples are in
   modules10.ts, the concept demos in concept10.tsx. */

export type ModScene = ChapterScene & {
  picture?: 'examples' | 'guide' | 'prompt' | 'flow'
  examples?: readonly ModExample[]
  why?: Why
  exercise?: { question: string; steps: readonly string[] }[]
}

export const modScenes: readonly (readonly ModScene[])[] = [
  [
    { label: '복사한 함수', title: '노트북마다 함수를 복사하면?', aim: '정의를 복사할 때 생기는 문제 알기',
      paragraphs: [
        '다른 노트북에서 함수를 쓰려고 정의 셀을 복사하면 **같은 코드가 여러 곳**에 생깁니다. 한 곳만 고쳐도 에러가 나지 않습니다.',
        '레시피 카드를 가게마다 베껴 둔 것과 같습니다. 본점의 카드를 고쳐도 다른 가게의 카드는 그대로입니다.',
      ], takeaway: '함수는 한 파일에 두고 가져다 씁니다.',
      examples: copied },
    { label: '상자째', title: '미리 만들어 둔 상자를 가져와요', aim: 'import로 모듈 전체 가져오기',
      paragraphs: [
        '`import random`은 `random` **모듈**을 읽어 이 노트북에서 쓸 수 있게 합니다. 안의 함수는 `모듈.함수()` 모양으로 부릅니다.',
        '선반에서 레시피 카드 상자를 통째로 가져와 작업대에 놓습니다. 부를 때는 어느 상자의 카드인지 앞에 붙입니다.',
      ], takeaway: '강의 09의 `json.dump()`도 같은 모양입니다.',
      examples: wholeBox,
      why: { title: '왜 필요할 때 가져올까?', items: [
        { head: '모두 켜 두면 느림', text: '파이썬에는 기본 모듈만 200개가 넘습니다. 쓰지 않을 것까지 읽으면 시작이 느려지고 메모리도 더 씁니다.' },
        { head: '이름이 겹침', text: '서로 다른 모듈에 같은 이름의 함수가 있을 수 있습니다. 가져온 것만 쓰면 어느 것인지 분명합니다.' },
        { head: '무엇을 쓰는지 보임', text: '파일 맨 위의 `import` 줄만 읽어도 이 코드가 무엇을 쓰는지 알 수 있습니다.' },
      ] } },
    { label: '올림', title: '테이블은 몇 개 필요할까요?', aim: 'math.ceil로 올림하기',
      paragraphs: [
        '`math`는 수학 함수를 모은 기본 모듈입니다. `math.ceil()`은 소수를 **올림**한 정수를 돌려주고, `//`는 내림한 몫을 줍니다.',
        '3개 반이 필요한데 3개만 놓으면 누군가 서 있어야 합니다. 테이블은 남더라도 하나 더 놓습니다.',
      ], takeaway: '모자라면 안 되는 수는 올림합니다.',
      examples: roundUp },
    { label: '하나만', title: '카드 한 장만 꺼내 와요', aim: 'from … import로 함수만 가져오기',
      paragraphs: [
        '`from random import choice`는 모듈에서 **그 이름 하나만** 가져옵니다. 부를 때 `random.`을 붙이지 않습니다.',
        '상자는 선반에 두고 카드 한 장만 작업대로 가져옵니다. 가져오지 않은 카드는 쓸 수 없습니다.',
      ], takeaway: '가져온 이름만 쓸 수 있습니다.',
      examples: oneCard },
    { label: '별명', title: '긴 이름은 줄여 불러요', aim: 'as로 별명 붙이고 세 모양 비교하기',
      paragraphs: [
        '`import 모듈 as 별명`은 모듈을 **다른 이름**으로 쓰게 합니다. 이때 원래 이름은 만들어지지 않습니다.',
        '상자에 짧은 이름표를 새로 붙이는 일입니다. 작업대에서는 새 이름표로만 찾습니다.',
      ], takeaway: '강의 12의 `pd`, `np`가 이 모양입니다.',
      examples: nickname,
      why: { title: '왜 다들 같은 별명을 쓸까?', items: [
        { head: '정해진 규칙은 아님', text: '`import pandas as p`로 써도 코드는 돌아갑니다. 파이썬이 정한 것이 아니라 쓰는 사람들의 관례입니다.' },
        { head: '읽기 쉬움', text: '`pd.read_csv()`를 보면 누구나 pandas라고 압니다. 별명이 다르면 맨 위까지 올라가 확인해야 합니다.' },
        { head: '짧은 이름은 그대로', text: '`random`, `math`처럼 짧은 이름은 별명 없이 씁니다.' },
      ] } },
    { label: '이름 틀리면', title: '어디를 틀렸는지 에러가 알려 줘요', aim: '세 가지 이름 오타의 에러 구분하기',
      paragraphs: [
        '모듈 이름을 틀리면 `ModuleNotFoundError`, `from`으로 꺼낼 이름을 틀리면 `ImportError`, 점 뒤를 틀리면 `AttributeError`입니다.',
        '그런 상자가 없는 것, 상자에 그런 카드가 없는 것, 작업대의 상자를 뒤졌지만 없는 것의 차이입니다.',
      ], takeaway: '에러 이름을 보면 고칠 자리를 압니다.',
      examples: wrongName },
    { label: '상자의 정체', title: '모듈은 파이썬 파일이에요', aim: '모듈과 .py 파일의 관계 알기',
      paragraphs: [
        '이 수업에서 만드는 **모듈**은 함수와 변수를 담은 `.py` 파일입니다. `random`도 파이썬과 함께 설치된 `random.py`입니다.',
        '상자를 열어 보면 누군가 미리 적어 둔 레시피 카드가 들어 있습니다. 우리도 상자를 만들 수 있습니다.',
      ], takeaway: '`.py` 파일을 만들면 내 모듈이 됩니다.',
      examples: whatIsBox },
    { label: '쿠폰 번호', title: '쿠폰 번호와 테이블 수를 구해요', aim: 'random과 math를 혼자 쓰기',
      paragraphs: [
        '`random.randint()`로 네 자리 **쿠폰 번호**를 뽑고, `math.ceil()`로 손님 27명이 앉을 6인 테이블 수를 구합니다.',
        '어느 상자의 어떤 카드가 필요한지 먼저 말한 뒤 가져옵니다.',
      ], takeaway: '`import`는 셀 맨 위에 모아 둡니다.',
      examples: coupon,
      exercise: [{ question: '실습 1 · 쿠폰 번호와 테이블', steps: ['`random`으로 1000부터 9999까지에서 쿠폰 번호 하나를 뽑아 출력합니다.', '손님 27명이 6인 테이블에 앉을 때 필요한 테이블 수를 `math.ceil()`로 구합니다. `5`가 나와야 합니다.', '손님이 24명이면 몇 개일지 먼저 예상하고 실행합니다.'] }] },
  ],
  [
    { label: '파일로 만들기', title: '셀 내용을 .py 파일로 저장해요', aim: '%%writefile로 모듈 만들기',
      paragraphs: [
        '셀 맨 첫 줄의 `%%writefile 파일이름`은 셀 내용을 **실행하지 않고** 파일로 저장하는 노트북 명령입니다. 파이썬 문법이 아니라 Jupyter의 기능입니다.',
        '레시피 카드를 상자에 담아 선반에 올려 두는 일입니다. 아직 작업대에 가져오지는 않았습니다.',
      ], takeaway: '저장하기와 가져오기는 다른 일입니다.',
      examples: writeFile,
      why: { title: '왜 .py 파일로 옮길까?', items: [
        { head: '노트북은 가져오기 어려움', text: '`.ipynb`에는 코드와 함께 설명과 출력도 들어 있습니다. `import`는 코드만 담긴 `.py` 파일을 읽습니다.' },
        { head: '한 곳만 고침', text: '계산 규칙이 파일 하나에 있으면 그 파일만 고치면 됩니다. 노트북이 몇 개든 같습니다.' },
        { head: '실험과 도구를 나눔', text: '노트북은 이것저것 해 보는 곳, `.py` 파일은 다 된 도구를 두는 곳으로 나눕니다.' },
      ] } },
    { label: '꺼내 쓰기', title: '내 상자도 똑같이 가져와요', aim: 'import로 내 모듈 쓰기',
      paragraphs: [
        '현재 작업 폴더에 `cafe_tools.py`가 있으면 `import cafe_tools`로 가져옵니다. `.py`는 **쓰지 않습니다**.',
        '기본 상자든 내 상자든 가져오는 말은 같습니다. 상자가 다른 선반에 있으면 찾지 못합니다.',
      ], takeaway: '파일 이름에서 `.py`를 뺀 것이 모듈 이름입니다.',
      examples: useMine },
    { label: '자기 파일만', title: '분명히 만든 menu가 없대요', aim: '모듈이 볼 수 있는 이름 구분하기',
      paragraphs: [
        '모듈 안의 함수는 **자기 파일에 있는 이름**만 찾습니다. 노트북에서 만든 `menu`는 보이지 않으므로 매개변수로 건넵니다.',
        '강의 08에서 함수 안은 주방이었습니다. 모듈은 다른 건물의 주방입니다. 우리 가게 벽에 붙인 메뉴판은 보이지 않으니 주문서에 적어 보냅니다.',
      ], takeaway: '모듈의 함수가 쓸 값은 매개변수로 건넵니다.',
      examples: ownFile,
      why: { title: '왜 서로 안 보이게 했을까?', items: [
        { head: '이름이 섞이지 않음', text: '노트북과 모듈에 똑같이 `total`이 있어도 서로 바꾸지 않습니다.' },
        { head: '어디서나 같은 결과', text: '받은 값으로만 계산하면 어느 노트북에서 불러도 결과가 같습니다.' },
        { head: '필요한 것이 보임', text: '빈칸 `items, menu`만 읽어도 무엇을 준비할지 알 수 있습니다.' },
      ] } },
    { label: '한 번만 읽기', title: '파일을 고쳤는데 그대로예요', aim: 'import가 다시 읽지 않는 것 확인하기',
      paragraphs: [
        '파이썬은 같은 커널에서 한 번 가져온 모듈을 **다시 읽지 않습니다**. `import`를 또 실행해도 처음 읽은 내용을 씁니다. 수업에서는 Restart한 뒤 다시 가져옵니다.',
        '작업대에 상자가 이미 있으면 선반에 또 가지 않습니다. 작업대를 치워야 새 상자를 가져옵니다.',
      ], takeaway: '모듈을 고친 뒤에는 Restart합니다.',
      examples: readOnce,
      why: { title: '왜 한 번만 읽을까?', items: [
        { head: '빠르게 하려고', text: '여러 파일이 같은 모듈을 가져와도 한 번만 읽고 함께 씁니다.' },
        { head: '실행 중에 바뀌지 않게', text: '일하는 도중에 함수가 바뀌면 앞 결과와 뒤 결과가 달라질 수 있습니다.' },
        { head: '모를 수 있어서 주의', text: '에러 없이 옛 내용으로 일하므로, 고친 것이 반영되지 않으면 이것부터 의심합니다.' },
      ] } },
    { label: '함수만 꺼내기', title: '자리만 바뀌고 값은 같아요', aim: 'from으로 내 함수 꺼내 쓰기',
      paragraphs: [
        '`from cafe_tools import calc_total, apply_discount`처럼 내 모듈에서도 **필요한 함수만** 꺼낼 수 있습니다.',
        '카드가 다른 상자에 있을 뿐 적힌 조리법은 같습니다. 그래서 강의 08과 같은 22,050원이 나옵니다.',
      ], takeaway: '옮긴 뒤에는 같은 값이 나오는지 확인합니다.',
      examples: fromMine },
    { label: '영업 상태', title: '가게 정보를 모듈로 만들어요', aim: '변수와 함수를 담은 모듈 만들기',
      paragraphs: [
        '`shop_info.py`에 변수 `SHOP_NAME`과 함수 `open_status(hour)`를 담습니다. 모듈에는 **함수와 변수**를 함께 둘 수 있습니다.',
        '카드 상자 안에 가게 이름표도 같이 넣어 둡니다. `shop_info.SHOP_NAME`으로 꺼냅니다.',
      ], takeaway: '8시는 영업 중, 22시는 준비 중입니다.',
      examples: shopInfo,
      exercise: [{ question: '실습 2 · 영업 상태 모듈', steps: ['`%%writefile shop_info.py`로 `SHOP_NAME = "누리 카페"`와 `open_status(hour)`를 담은 모듈을 만듭니다. 8시 이상 22시 미만이면 `"영업 중"`, 아니면 `"준비 중"`을 돌려줍니다.', '`import shop_info`로 가져와 9시와 23시의 상태를 가게 이름과 함께 출력합니다.', '7시, 8시, 22시를 예상하고 확인합니다. 모듈을 고쳤다면 Restart합니다.'] }] },
  ],
  [
    { label: '이미 본 class', title: '값마다 만들어진 틀이 있어요', aim: 'type()에 나오던 class의 뜻 알기',
      paragraphs: [
        '**클래스**(class)는 값이 어떤 자료를 담고 무슨 일을 할 수 있는지 정해 둔 설계입니다. `type()`은 값이 어느 클래스에서 나왔는지 알려 줍니다.',
        '클래스는 붕어빵 틀, 값은 틀에서 나온 붕어빵입니다. `"아메리카노"`는 `str` 틀에서, `4500`은 `int` 틀에서 나왔습니다.',
      ], takeaway: '오늘은 틀을 직접 만듭니다.',
      examples: seenClass },
    { label: '딕셔너리로', title: '음료가 100개면 이름표도 100번?', aim: '딕셔너리와 클래스로 만드는 방법 비교하기',
      paragraphs: [
        '딕셔너리로 같은 모양의 자료를 여러 개 만들면 **키를 매번 손으로** 적습니다. 키를 잘못 적어도 만들 때는 에러가 없습니다.',
        '사물함마다 이름표를 손으로 써 붙이는 일입니다. 틀을 쓰면 칸 이름은 틀에 한 번만 새깁니다.',
      ], takeaway: '모양이 같은 것을 여러 개 만들 때 클래스를 씁니다.',
      examples: byDict },
    { label: '틀과 붕어빵', title: '틀은 하나, 붕어빵은 여러 개예요', aim: '클래스와 인스턴스 구분하기',
      paragraphs: [
        '`class Drink:`로 클래스를 정의하고 `Drink("아메리카노", 4500)`으로 **인스턴스**(instance)를 만듭니다. 인스턴스에 담긴 값은 **속성**이며 `d1.name`으로 꺼냅니다.',
        '틀을 만들었다고 붕어빵이 나오지는 않습니다. 반죽과 속을 넣어 찍을 때마다 하나씩 나옵니다.',
      ], takeaway: '만들기는 `class`, 찍기는 `Drink(…)`.',
      examples: mold,
      why: { title: '왜 이름을 대문자로 시작할까?', items: [
        { head: '함수와 구분', text: '`Drink(…)`와 `drink(…)`는 부르는 모양이 같습니다. 대문자로 시작하면 틀에서 하나를 찍는다는 것을 바로 압니다.' },
        { head: '문법이 아닌 관례', text: '소문자로 써도 에러는 없습니다. `str`, `int`처럼 파이썬에 들어 있는 오래된 클래스는 소문자입니다.' },
        { head: '두 낱말이면', text: '`SignatureDrink`처럼 낱말마다 대문자로 시작하고 밑줄은 쓰지 않습니다.' },
      ] } },
    { label: '만드는 순서', title: '찍을 때 무슨 일이 일어날까요?', aim: '__init__과 self 따라가기',
      paragraphs: [
        '`__init__`은 인스턴스를 만들 때 **저절로 한 번 실행되는 메서드**입니다. `self`는 지금 만들고 있는 인스턴스이고, `self.name = name`은 받은 값을 속성으로 담습니다.',
        '빈 붕어빵 하나를 놓고, 속을 받아, 이 붕어빵의 칸에 담은 다음 건네줍니다. `self`는 “지금 굽고 있는 이 붕어빵”입니다.',
      ], takeaway: '`self.`이 붙어야 붕어빵에 남습니다.',
      examples: initOrder,
      why: { title: '왜 self를 적어야 할까?', items: [
        { head: '틀은 하나뿐', text: '같은 코드로 여러 붕어빵을 만듭니다. 지금 어느 붕어빵에 담는지 가리킬 이름이 필요합니다.' },
        { head: '메모지와 구분', text: '`name`은 함수가 끝나면 버리는 지역 변수이고, `self.name`은 인스턴스에 남는 속성입니다.' },
        { head: '이름은 관례', text: '첫 빈칸의 이름을 바꿔도 돌아가지만 모두 `self`로 씁니다. 다른 이름이면 읽는 사람이 헷갈립니다.' },
      ] } },
    { label: '저마다 따로', title: '하나를 바꾸면 옆 것도 바뀔까요?', aim: '인스턴스의 속성이 따로인 것 확인하기',
      paragraphs: [
        '인스턴스마다 **속성을 따로** 가집니다. `d1.price`를 바꿔도 `d2.price`는 그대로입니다. 다만 `d3 = d1`은 새 인스턴스를 만들지 않습니다.',
        '붕어빵 하나에 시럽을 뿌려도 옆 붕어빵은 그대로입니다. 한 붕어빵에 이름표를 두 개 붙이면 둘 다 같은 붕어빵입니다.',
      ], takeaway: '새로 만들려면 `Drink(…)`를 다시 부릅니다.',
      examples: apart },
    { label: '두 실수', title: '빠뜨린 값과 없는 이름', aim: 'TypeError와 AttributeError 구분하기',
      paragraphs: [
        '값을 빠뜨리면 **만드는 순간** `TypeError`, 없는 속성을 읽으면 `AttributeError`입니다. 하지만 없는 이름에 값을 담으면 새 속성이 생기고 에러가 없습니다.',
        '속이 모자라면 굽기 전에 알려 줍니다. 그러나 붕어빵에 엉뚱한 이름의 쪽지를 붙이는 것까지 막지는 않습니다.',
      ], takeaway: '클래스가 모든 오타를 잡아 주지는 않습니다.',
      examples: twoSlips,
      why: { title: '왜 오타를 막아 주지 않을까?', items: [
        { head: '나중에 더할 수 있음', text: '파이썬은 만든 뒤에도 속성을 더할 수 있게 했습니다. 그래서 `d1.prise = 4800`이 오타인지 새 칸인지 모릅니다.' },
        { head: '자료형도 보지 않음', text: '가격 자리에 글자를 넣어도 만들어집니다. 검사가 필요하면 `__init__` 안에 직접 적습니다.' },
        { head: '값을 바꿨으면 확인', text: '바꾼 뒤 같은 이름으로 한 번 꺼내 보면 오타를 바로 찾습니다.' },
      ] } },
    { label: '회원 틀', title: '회원 틀을 만들어 두 명을 찍어요', aim: '클래스를 혼자 정의하기',
      paragraphs: [
        '이름 `name`과 등급 `grade`를 가진 `Member` **클래스**를 만들고 회원 두 명을 찍습니다. `Drink`의 칸 이름만 바꾸면 됩니다.',
        '새 모양의 붕어빵 틀을 만드는 일입니다. 어떤 칸이 필요한지부터 정합니다.',
      ], takeaway: '한 명의 등급을 바꿔도 다른 회원은 그대로입니다.',
      examples: member,
      exercise: [{ question: '실습 3 · 회원 틀', steps: ['`name`과 `grade`를 받는 클래스 `Member`를 만듭니다.', '김민수(일반)와 이서연(VIP)을 만들어 `김민수님 (일반)`처럼 한 줄씩 출력합니다.', '김민수의 등급만 `"골드"`로 바꾸고 두 명을 다시 출력합니다. 누가 바뀔지 먼저 예상합니다.'] }] },
  ],
  [
    { label: '틀 안의 함수', title: '붕어빵이 스스로 일을 해요', aim: '메서드를 만들고 부르기',
      paragraphs: [
        '**메서드**(method)는 클래스 안에 정의한 함수입니다. `인스턴스.메서드()`로 부르며, 안에서 `self.name`처럼 그 인스턴스의 속성을 씁니다.',
        '붕어빵에게 “네 라벨을 말해 봐”라고 시키면 자기 속을 보고 대답합니다. 값을 따로 건네지 않아도 됩니다.',
      ], takeaway: '메서드는 하나여도 대답은 저마다 다릅니다.',
      examples: inMold },
    { label: 'self 자리', title: 'self는 누가 넣어 줄까요?', aim: '점 앞의 값이 self로 가는 것 확인하기',
      paragraphs: [
        '`americano.label()`을 부르면 파이썬이 **점 앞의 인스턴스**를 첫 매개변수 `self`에 넣습니다. `Drink.label(americano)`와 같은 일입니다.',
        '주문서의 첫 칸에는 주문한 사람의 이름이 저절로 적힙니다. 손님은 그다음 칸부터 적습니다.',
      ], takeaway: '괄호 안의 값은 `self` 다음 칸부터 들어갑니다.',
      examples: selfSlot,
      why: { title: '왜 저절로 들어갈까?', items: [
        { head: '두 번 쓰지 않게', text: '`Drink.label(americano)`는 틀 이름까지 적어야 합니다. 점으로 부르면 누구의 메서드인지 한 번만 쓰면 됩니다.' },
        { head: '틀을 몰라도 됨', text: '`americano`가 어느 클래스에서 나왔는지 파이썬이 알고 있어 알맞은 메서드를 찾아 줍니다.' },
        { head: '그래서 하나 많음', text: '값을 하나 줬는데 에러에서 2개라고 하면 `self`까지 센 것입니다.' },
      ] } },
    { label: '장바구니', title: '테이블마다 장바구니를 찍어요', aim: '인스턴스마다 따로인 목록 만들기',
      paragraphs: [
        '`Cart`의 `__init__`에서 `self.items = []`로 **새 빈 목록**을 만듭니다. `add()`와 `total()`은 `self`의 목록만 다룹니다.',
        '테이블마다 새 주문서를 한 장씩 뽑아 줍니다. 1번 테이블에 적은 것이 2번 주문서에 나타나지 않습니다.',
      ], takeaway: '같은 모양을 여러 개 따로 관리할 때 클래스를 씁니다.',
      examples: carts,
      why: { title: '왜 __init__ 안에서 만들까?', items: [
        { head: '찍을 때마다 새로', text: '`__init__`은 인스턴스마다 실행됩니다. 그 안에서 만든 `[]`는 매번 새 목록입니다.' },
        { head: '밖에 두면 하나를 함께', text: '`class` 바로 아래에 `items = []`를 두면 모든 장바구니가 목록 하나를 같이 써서 주문이 섞입니다.' },
        { head: '에러가 없음', text: '섞여도 에러가 나지 않습니다. 두 개를 만들어 한쪽에만 담아 보면 확인할 수 있습니다.' },
      ] } },
    { label: 'self 빼면', title: '하나를 줬는데 두 개라고요?', aim: 'self를 빠뜨린 두 에러 읽기',
      paragraphs: [
        '메서드의 첫 매개변수 `self`를 빼면 `TypeError: … takes 1 positional argument but 2 were given`이 납니다. `self.items`에서 `self.`을 **빼면** `AttributeError`입니다.',
        '첫 칸이 없는 주문서에 이름과 메뉴가 함께 들어온 것, 그리고 주문서가 아니라 메모지에 적고 버린 것입니다.',
      ], takeaway: '메서드의 첫 칸은 언제나 `self`입니다.',
      examples: noSelf },
    { label: '이미 쓴 메서드', title: '점 뒤의 이름()은 모두 메서드였어요', aim: 'strip, append, items를 메서드로 다시 보기',
      paragraphs: [
        '`" Latte ".strip()`은 `str` 클래스의 메서드를 부른 것입니다. `append()`는 `list`, `items()`는 `dict`의 **메서드**입니다.',
        '값마다 달린 기능 버튼이라고 배웠던 것이 틀에 새겨진 기능이었습니다. `self` 자리에는 점 앞의 값이 들어갔습니다.',
      ], takeaway: '우리가 만든 `label()`도 같은 방식입니다.',
      examples: seenMethods },
    { label: '도장 카드', title: '도장 열 개면 무료 음료예요', aim: '속성을 바꾸고 물어보는 메서드 만들기',
      paragraphs: [
        '`StampCard`에 도장을 하나 더하는 `stamp()`와 10개 이상인지 알려 주는 `can_reward()` **메서드**를 만듭니다.',
        '카드마다 주인과 도장 수가 따로 있습니다. 한 사람의 카드에 찍어도 다른 카드는 그대로입니다.',
      ], takeaway: '`self.count += 1`이 이 카드의 수를 바꿉니다.',
      examples: stamps,
      exercise: [{ question: '실습 4 · 도장 카드', steps: ['주인 `owner`를 받고 `count`를 0으로 시작하는 `StampCard`를 만듭니다.', '도장 하나를 더하는 `stamp()`와 10개 이상이면 `True`를 돌려주는 `can_reward()`를 넣습니다.', '김민수는 10번, 이서연은 3번 찍고 `김민수 10 True`, `이서연 3 False`가 나오는지 봅니다.', '9개일 때와 10개일 때를 비교합니다.'] }] },
  ],
  [
    { label: '물려받기', title: '있는 틀에 기능 하나를 더해요', aim: 'class 자식(부모)로 상속하기',
      paragraphs: [
        '**상속**(inheritance)은 있는 클래스의 속성과 메서드를 물려받아 새 클래스를 만드는 일입니다. `class SignatureDrink(Drink):`의 괄호 안이 **부모 클래스**입니다.',
        '기본 붕어빵 틀을 그대로 쓰면서 별 도장만 하나 더 단 새 틀입니다. 모양과 굽는 법은 다시 만들지 않습니다.',
      ], takeaway: '자식 클래스에는 새로 필요한 것만 적습니다.',
      examples: inherit,
      why: { title: '왜 복사하지 않고 물려받을까?', items: [
        { head: '고칠 곳이 하나', text: '`Drink`를 복사하면 라벨 모양을 바꿀 때 두 틀을 모두 고쳐야 합니다. 물려받으면 부모만 고칩니다.' },
        { head: '무엇이 다른지 보임', text: '자식 클래스에는 `badge()` 하나만 있습니다. 보통 음료와 다른 점이 바로 보입니다.' },
        { head: '억지로 쓰지 않음', text: '“시그니처 음료는 음료다”처럼 말이 될 때만 씁니다. 장바구니는 음료가 아니므로 물려받지 않습니다.' },
      ] } },
    { label: '한 방향', title: '부모는 자식의 기능을 몰라요', aim: '상속의 방향 확인하기',
      paragraphs: [
        '상속은 **부모에서 자식으로** 한 방향입니다. 부모 클래스의 인스턴스로 자식의 메서드를 부르면 `AttributeError`입니다.',
        '새 틀에 별 도장을 달았다고 예전 틀에서 나온 붕어빵에 별이 생기지는 않습니다.',
      ], takeaway: '부모를 고치면 자식도 함께 바뀝니다.',
      examples: oneWay },
    { label: '덮어쓰기 (선택)', title: '같은 이름이면 자식 것을 써요', aim: '오버라이딩과 super() 읽기',
      paragraphs: [
        '자식 클래스에 부모와 같은 이름의 메서드를 만들면 자식 것이 쓰입니다. 이것을 **오버라이딩**(overriding)이라고 합니다. `super().label()`은 부모의 메서드를 부릅니다.',
        '물려받은 조리법 위에 우리 가게의 조리법을 덮어 붙입니다. `super()`는 아래에 깔린 원래 조리법을 읽는 방법입니다.',
      ], takeaway: '다른 사람이 쓴 코드를 읽을 때 알아 두면 충분합니다.',
      examples: override },
    { label: 'VIP 회원', title: 'VIP 회원에게만 쿠폰을 줘요', aim: '상속으로 메서드 하나 더하기',
      paragraphs: [
        '실습 3의 `Member`를 물려받아 `coupon()`이 있는 `VipMember`를 만듭니다. `__init__`은 다시 적지 않습니다.',
        '회원 틀에 쿠폰 도장만 하나 더 답니다. 일반 회원에게는 쿠폰 도장이 없습니다.',
      ], takeaway: '`VipMember("이서연", "VIP")`는 부모의 `__init__`을 씁니다.',
      examples: vip,
      exercise: [{ question: '실습 5 · VIP 회원', steps: ['준비 셀의 `Member`를 물려받아 `VipMember`를 만듭니다.', '`이서연님 20% 쿠폰`처럼 돌려주는 메서드 `coupon()`을 넣습니다.', '이름과 등급, 쿠폰을 출력합니다.', '일반 회원에게 `coupon()`을 부르면 어떤 에러일지 예상합니다.'] }] },
  ],
  [
    { label: '실습 안내', title: '사람마다 지출 장부를 만들어요', aim: '오늘 완성할 모듈과 클래스 미리 보기',
      paragraphs: [
        '강의 08의 집계 함수와 강의 09의 저장 함수를 그대로 씁니다. 달라지는 것은 **놓인 파일**과 **사람별로 묶는 방법**입니다.',
        '단계를 하나씩 눌러 질문, 쓰는 도구, 끝나면 보는 결과를 확인하세요. 코드는 노트북에서 직접 씁니다.',
      ], takeaway: '모듈 두 개 → 사람별 장부 → 다시 켜기 → 자료 바꾸기.', picture: 'guide' },
    { label: '두 모듈', title: '계산과 저장을 나눠 담아요', aim: '역할별로 모듈 만들고 가져오기',
      paragraphs: [
        '계산 함수는 `expense_tools.py`, 저장 함수는 `expense_storage.py`에 둡니다. 저장 모듈이 쓰는 `json`과 `os`는 **저장 모듈 안에서** 가져옵니다.',
        '계산 카드 상자와 저장 카드 상자를 따로 둡니다. 각 상자에 필요한 도구는 그 상자 안에 넣어 둡니다.',
      ], takeaway: '코드를 옮겨도 합계는 24,500원입니다.',
      examples: twoModules,
      why: { title: '왜 둘로 나눌까?', items: [
        { head: '고치는 이유가 다름', text: '집계 규칙이 바뀌면 계산 모듈만, 파일 형식이 바뀌면 저장 모듈만 엽니다.' },
        { head: '따로 쓸 수 있음', text: '저장하지 않고 합계만 구할 때는 계산 모듈만 가져오면 됩니다.' },
        { head: '너무 잘게는 말고', text: '함수마다 파일을 만들면 찾기 어렵습니다. 같은 일을 하는 함수끼리 모읍니다.' },
      ] } },
    { label: '사람별 장부', title: '민수와 서연의 기록이 섞이지 않아요', aim: 'ExpenseBook으로 사람마다 장부 만들기',
      paragraphs: [
        '`ExpenseBook`은 주인 `owner`와 기록 목록 `records`를 **속성**으로 가집니다. `total()`은 계산을 직접 하지 않고 모듈의 함수에 `self.records`를 건넵니다.',
        '사람마다 장부를 한 권씩 찍어 줍니다. 장부를 정리할 때는 계산 카드에 맡깁니다.',
      ], takeaway: '민수 24,500원, 서연 3,000원입니다.',
      examples: books },
    { label: '환불과 저장', title: '환불은 한 번, 저장은 따로 해요', aim: '메모리와 파일에서 장부 나누기',
      paragraphs: [
        '환불은 -5,000원 기록 **한 건**입니다. `add()`는 메모리의 장부만 바꾸므로 `save()`를 불러야 파일에 남습니다. 장부마다 다른 파일에 저장합니다.',
        '장부에 한 줄을 적는 일과 공책에 옮겨 적는 일은 다릅니다. 두 사람이 공책 한 권에 번갈아 새로 쓰면 앞사람의 기록이 사라집니다.',
      ], takeaway: '4건 · 19,500원 · 식비 18,000원.',
      examples: refunds },
    { label: '다시 켜기', title: 'Restart하면 틀도 다시 준비해요', aim: '모듈, 클래스, 자료를 차례로 복원하기',
      paragraphs: [
        'Restart하면 인스턴스도 클래스도 사라집니다. **가져오기 → 클래스 정의 → 새 장부 → 불러오기** 순서로 되살립니다. JSON에는 기록 목록만 있습니다.',
        '공책에는 장부의 내용만 적혀 있고 장부 틀은 없습니다. 틀을 다시 꺼내 새 장부를 찍은 다음 내용을 옮겨 적습니다.',
      ], takeaway: '기본 3건 셀과 환불 셀은 실행하지 않습니다.',
      examples: restart,
      why: { title: '왜 클래스는 저장되지 않을까?', items: [
        { head: 'JSON은 자료 양식', text: 'JSON에는 글자, 숫자, 목록, 딕셔너리만 적습니다. 메서드 같은 코드는 담지 않습니다.' },
        { head: '코드는 코드 파일에', text: '클래스 정의는 노트북이나 `.py` 파일에 있습니다. 다시 실행하면 되므로 자료와 함께 둘 필요가 없습니다.' },
        { head: '나눠 두면 좋은 점', text: '틀에 메서드를 더해도 예전 자료 파일을 그대로 읽을 수 있습니다.' },
      ] } },
    { label: '자료 바꾸기', title: '하나씩 바꾸고 새 장부로 확인해요', aim: '저장하고 다시 읽은 결과 예상하기',
      paragraphs: [
        '매번 기본 3건의 새 장부에서 시작해 **하나만** 바꾸고 저장합니다. 다른 장부 `check`로 읽어 건수, 전체, 식비를 비교합니다.',
        '적은 사람이 아닌 다른 사람이 공책을 펴서 다시 더해 보는 것과 같습니다.',
      ], takeaway: '예상 → 실행 → 변경 → 이유 설명.',
      examples: changes,
      exercise: [{ question: '직접 만들기 · 간식 장부', steps: ['기본 3건의 새 장부를 만들고 간식 3,000원을 추가합니다.', '`ch10_snack.json`에 저장합니다.', '새 장부로 읽어 `4 27500 26000`이 나오는지 확인합니다.'] }] },
    { label: '큰 금액', title: '장부를 물려받아 기능을 더해요', aim: 'ReviewBook으로 상속 연습하기',
      paragraphs: [
        '`ExpenseBook`을 물려받은 `ReviewBook`에 `large_count()`만 더합니다. 기준 15,000원은 **한 건의 금액**마다 비교합니다.',
        '장부 틀에 큰 금액을 세는 도장 하나를 답니다. 적고 더하고 저장하는 기능은 이미 있습니다.',
      ], takeaway: '기준을 바꾸면 1건 → 2건 → 0건, 합계는 그대로입니다.',
      examples: large,
      exercise: [{ question: '직접 만들기 · ReviewBook', steps: ['`large_count(category="식비", threshold=15000)`를 가진 `ReviewBook`을 만듭니다. `select_expenses()`와 `count_large()`를 다시 씁니다.', '기본 3건에 장보기 15,000원을 넣습니다.', '기준 15000, 14000, 15001에서 `1`, `2`, `0`이 나오는지 봅니다.'] }] },
    { label: '실패 구분', title: '모두 에러지만 원인이 달라요', aim: '빠진 금액, 깨진 파일, 없는 모듈 구분하기',
      paragraphs: [
        '금액이 없으면 `KeyError`, JSON이 깨지면 `JSONDecodeError`, 모듈 이름을 틀리면 `ModuleNotFoundError`입니다. **맨 아래 줄 → 파일과 줄 번호** 순서로 읽습니다.',
        '영수증에 금액이 안 적힌 것, 공책이 젖은 것, 상자 이름을 잘못 부른 것입니다. 고치는 방법이 모두 다릅니다.',
      ], takeaway: '모르는 금액을 0원으로 채우지 않습니다.',
      examples: failures,
      why: { title: '왜 0원으로 채우지 않을까?', items: [
        { head: '다른 뜻', text: '0원은 “돈을 쓰지 않았다”이고, 빠진 금액은 “얼마인지 모른다”입니다.' },
        { head: '합계가 조용히 틀림', text: '0으로 채우면 에러 없이 실제보다 적은 합계가 나옵니다.' },
        { head: '먼저 정하기', text: '확인해서 고칠지, 빼고 계산할지 정한 뒤 뺀 건수도 함께 알립니다.' },
      ] } },
    { label: '카페 주문서 (선택)', title: '주문서는 따로, 장부는 하나예요', aim: 'Order 틀과 모듈을 함께 쓰기',
      paragraphs: [
        '`Order`는 테이블마다 주문을 따로 담고, 계산은 `cafe_tools`, 저장은 `storage` **모듈**에 맡깁니다. 주문 장부 파일은 가게에 하나입니다.',
        '테이블마다 주문서를 뽑아 주고, 결제가 끝나면 계산대의 장부 한 권에 차례로 적습니다.',
      ], takeaway: '클래스를 모듈로 옮겨도 자기 파일 안만 봅니다.',
      examples: cafe },
    { label: 'AI와 확인', title: '파일의 역할부터 알려 줘요', aim: '역할과 확인할 값을 주는 프롬프트',
      paragraphs: [
        '“코드를 정리해 줘”라고만 하면 AI가 **파일을 나누는 기준**과 클래스의 모양을 대신 정합니다. 배우지 않은 도구가 섞일 수도 있습니다.',
        '스위치를 하나씩 켜 보세요. 파일 역할, 클래스의 범위, 지출 규칙, 확인할 값을 넣을 때마다 답이 달라집니다. 답은 미리 만든 예시이며 실제 AI를 부르지 않습니다.',
      ], takeaway: '나누기 전과 후의 합계가 같은지 직접 확인합니다.', picture: 'prompt' },
    { label: '다시 보기', title: '코드를 나누고 자료를 묶었어요', aim: '강의 10 정리와 강의 11 예고',
      paragraphs: [
        '함수를 모듈에 모아 가져오고, 클래스로 틀을 만들어 사람마다 장부를 찍었습니다. 자리가 바뀌어도 24,500원과 23,000원은 그대로였습니다.',
        '깨진 파일을 만나면 프로그램은 아직 그 자리에서 멈춥니다. 강의 11의 **예외 처리**에서 에러를 알리고 이어 가는 방법을 배웁니다.',
      ], takeaway: '함수는 모듈로 모으고, 자료와 기능은 클래스로 묶습니다.', picture: 'flow' },
  ],
]

/* ---------------------------------------------------------------- help */

const colab: HelpItem = { q: 'Colab에서 만든 .py 파일은 어디에 있나요?', at: [0], steps: ['왼쪽 `파일` 창에 노트북 파일과 나란히 보입니다. 안 보이면 새로 고침을 누릅니다.', '커널을 Restart하면 파일이 남지만, 런타임이 삭제되면 함께 사라집니다. 남길 파일은 내려받습니다.'] }

export const stuck: readonly (readonly HelpItem[])[] = [
  [
    { q: "ModuleNotFoundError: No module named 'radnom'", at: [1, 5], steps: ['모듈 이름의 철자를 확인합니다.', '맞다면 설치하지 않은 모듈일 수 있습니다. `%pip install 이름`으로 설치합니다. `random`과 `math`는 설치하지 않습니다.'] },
    { q: "NameError: name 'random' is not defined", at: [1, 4, 7], steps: ['`import random` 셀을 실행했는지 봅니다. Restart했다면 다시 실행합니다.', '`as rd`로 가져왔다면 `rd.`으로 부릅니다.'] },
    { q: "NameError: name 'randint' is not defined", at: [3], steps: ['`from random import choice`는 `choice`만 가져옵니다.', '`from random import choice, randint`로 함께 꺼내거나 `import random` 뒤 `random.randint()`로 씁니다.'] },
    { q: "ImportError: cannot import name 'choise' from 'random'", at: [3, 5], steps: ['모듈은 찾았고 꺼낼 이름이 틀렸습니다.', '철자를 고칩니다. `dir(random)`으로 안에 든 이름을 볼 수 있습니다.'] },
    { q: "TypeError: 'module' object is not callable", at: [1], steps: ['`random()`처럼 모듈을 함수로 부른 것입니다.', '`random.choice(…)`처럼 안의 함수를 부릅니다.'] },
    { q: '(에러 없이) 화면과 결과가 달라요', at: [1, 7], steps: ['무작위로 뽑으므로 달라도 정상입니다.', '1000부터 9999 사이인지처럼 범위가 맞는지 확인합니다.'] },
  ],
  [
    { q: 'UsageError: Line magic function `%%writefile` not found.', at: [0], steps: ['`%%writefile`이 셀의 맨 첫 줄인지 봅니다. 위에 주석이나 빈 줄도 두지 않습니다.', '한 셀에 하나만 씁니다.'] },
    { q: "ModuleNotFoundError: No module named 'cafe_tools'", at: [1, 5], steps: ['`%%writefile` 셀을 실행했는지, 파일 이름의 철자가 같은지 봅니다.', '`import os` 다음 `print(os.getcwd())`로 현재 작업 폴더를 확인합니다. 파일이 그 폴더에 있어야 합니다.'] },
    { q: "NameError: name 'menu' is not defined", at: [2], steps: ['에러의 아래쪽 화살표가 `cafe_tools.py`를 가리키는지 봅니다. 모듈 안에서 난 에러입니다.', '`calc_total(items, menu)`로 매개변수를 늘리고 부를 때 함께 건넵니다.', 'Restart한 뒤 다시 가져옵니다.'] },
    { q: 'TypeError: calc_total() takes 1 positional argument but 2 were given', at: [3], steps: ['파일은 고쳤는데 옛 모듈을 쓰고 있는지 의심합니다.', 'Restart → `import` → 자료 만들기 순서로 다시 실행합니다.'] },
    { q: '(에러 없이) 고친 내용이 안 나와요', at: [3, 5], steps: ['`%%writefile` 셀을 다시 실행했는지 봅니다.', 'Restart한 뒤 `import`부터 다시 실행합니다.'] },
    colab,
  ],
  [
    { q: "SyntaxError: expected ':'", at: [2, 6], steps: ['`class Drink` 줄 끝에 콜론 `:`이 있는지 봅니다.', '`def __init__(…)` 줄 끝도 확인합니다.'] },
    { q: 'TypeError: Drink() takes no arguments', at: [2, 3], steps: ['`_init_`처럼 밑줄을 하나씩만 썼는지 봅니다.', '앞뒤로 두 개씩 `__init__`이어야 합니다.', '`class` 셀을 고친 뒤 다시 실행합니다.'] },
    { q: "TypeError: … missing 1 required positional argument: 'price'", at: [5, 6], steps: ['`__init__`의 매개변수 가운데 `self`를 뺀 수만큼 값을 넣었는지 셉니다.', '`Drink("콜드브루", 5000)`으로 고칩니다.'] },
    { q: "AttributeError: 'Drink' object has no attribute 'name'", at: [3, 5], steps: ['`__init__`에서 `self.name = name`으로 담았는지 봅니다. `name = name`이면 남지 않습니다.', '점 뒤의 철자도 확인합니다.', '틀을 고쳤다면 `class` 셀과 인스턴스를 만드는 셀을 모두 다시 실행합니다.'] },
    { q: '(에러 없이) <__main__.Drink object at 0x…>가 나와요', at: [2, 6], steps: ['인스턴스를 그대로 출력한 것입니다. 고장이 아닙니다.', '`print(d1.name, d1.price)`처럼 속성을 출력합니다.'] },
  ],
  [
    { q: 'TypeError: Cart.add() takes 1 positional argument but 2 were given', at: [2, 3], steps: ['`def add(drink):`처럼 `self`를 빠뜨렸는지 봅니다.', '`def add(self, drink):`로 고치고 `class` 셀과 `Cart(…)` 셀을 다시 실행합니다.'] },
    { q: "AttributeError: 'Cart' object has no attribute 'items'", at: [2, 3], steps: ['`__init__`에서 `items = []`로 썼는지 봅니다.', '`self.items = []`로 고치고 인스턴스를 다시 만듭니다.'] },
    { q: '(에러 없이) <bound method …>가 나와요', at: [0], steps: ['메서드 이름 뒤에 괄호를 빠뜨렸습니다.', '`americano.label()`로 부릅니다.'] },
    { q: "NameError: name 'self' is not defined", at: [0, 5], steps: ['`self`를 매개변수에 적었는지, 메서드가 `class` 안으로 들여쓰여 있는지 봅니다.', '클래스 밖에서는 `self` 대신 인스턴스 이름을 씁니다.'] },
    { q: '(에러 없이) 고친 메서드가 안 바뀌어요', at: [0, 2, 5], steps: ['`class` 셀을 다시 실행했는지 봅니다.', '예전에 만든 인스턴스는 옛 틀에서 나왔습니다. `Drink(…)` 셀도 다시 실행합니다.'] },
  ],
  [
    { q: "NameError: name 'Drink' is not defined", at: [0, 1, 2], steps: ['부모 클래스가 있는 준비 셀을 먼저 실행합니다.', '괄호 안의 철자도 확인합니다.'] },
    { q: "AttributeError: 'Drink' object has no attribute 'badge'", at: [1], steps: ['어느 클래스에서 만든 인스턴스인지 `type()`으로 봅니다.', '`badge()`를 쓰려면 `SignatureDrink(…)`로 만듭니다.'] },
    { q: '(에러 없이) 부모를 고쳤는데 자식이 그대로예요', at: [1, 2], steps: ['부모 `class` 셀 → 자식 `class` 셀 → 인스턴스 만드는 셀 순서로 다시 실행합니다.', '자식은 정의할 때의 부모를 물려받기 때문입니다.'] },
    { q: "NameError: name 'Member' is not defined", at: [3], steps: ['10-5 노트북 맨 위의 준비 셀을 실행합니다.', '10-3 노트북에서 만든 클래스는 이 노트북의 커널에 없습니다.'] },
  ],
  [
    { q: "ModuleNotFoundError: No module named 'expense_tools'", at: [1, 4], steps: ['두 `%%writefile` 셀을 실행했는지 봅니다. `expense_storage.py`도 `expense_tools`를 가져옵니다.', '두 파일이 같은 폴더에 있는지 확인합니다.'] },
    { q: "NameError: name 'json' is not defined", at: [1, 3], steps: ['`expense_storage.py` 맨 위에 `import json`과 `import os`가 있는지 봅니다.', '노트북에 적은 `import`는 모듈 안에서 보이지 않습니다. 고친 뒤 Restart합니다.'] },
    { q: "NameError: name 'ExpenseBook' is not defined", at: [4], steps: ['Restart하면 클래스도 사라집니다. 가져오기 셀과 `class ExpenseBook` 셀을 실행합니다.', '기본 3건 셀과 환불 셀은 건너뜁니다.'] },
    { q: '(에러 없이) 환불이 두 건이에요', at: [3, 4], steps: ['환불 셀을 두 번 실행했는지 봅니다.', '기본 3건 셀에서 새 장부를 만든 뒤 한 번만 추가합니다.'] },
    { q: '(에러 없이) 민수의 파일에 서연의 기록이 있어요', at: [3], steps: ['두 장부를 같은 파일 이름으로 저장했는지 봅니다. 나중에 저장한 것이 앞 내용을 덮습니다.', '장부마다 다른 파일 이름을 씁니다.'] },
    { q: "KeyError: 'amount'", at: [7], steps: ['금액이 빠진 기록을 찾습니다. `"amount" in record`로 확인합니다.', '0원으로 채우지 않고, 확인하거나 뺀 뒤 뺀 건수를 알립니다.'] },
    { q: "NameError: name 'menu' is not defined", at: [8], steps: ['`Order`를 모듈로 옮겼는지 봅니다. 클래스도 자기 파일 안의 이름만 찾습니다.', '메뉴판을 `Order("1번 테이블", menu)`로 받아 `self.menu`에 담습니다.'] },
    { ...colab, at: [1] },
  ],
]

export const deeper: readonly (readonly HelpItem[])[] = [
  [
    { q: '상자 안에 무엇이 있는지 보려면?', at: [1, 6], steps: ['`dir(random)`은 안에 든 이름을 리스트로 보여 줍니다.', '`help(random.choice)`는 함수의 설명을 보여 줍니다.'] },
    { q: 'from random import *는 무엇인가요?', at: [3, 4], steps: ['공개된 이름을 모두 가져옵니다.', '어떤 이름이 들어왔는지 보이지 않고 내 변수와 겹칠 수 있어 쓰지 않습니다. AI 코드에 있으면 필요한 이름만 적어 달라고 합니다.'] },
    { q: '모든 모듈이 .py 파일인가요?', at: [6], steps: ['아닙니다. `math`를 출력하면 환경에 따라 `(built-in)`이라고 나옵니다. 파이썬 안에 들어 있는 모듈입니다.', '가져와서 쓰는 방법은 같습니다.'] },
  ],
  [
    { q: 'Restart 없이 다시 읽을 수 있나요?', at: [3], steps: ['`import importlib` 다음 `importlib.reload(cafe_tools)`를 씁니다.', '`from`으로 꺼내 둔 함수는 바뀌지 않아 헷갈리기 쉽습니다. 수업에서는 Restart로 통일합니다.'] },
    { q: '내 파일 이름을 random.py로 지어도 되나요?', at: [0, 1], steps: ['안 됩니다. `import random`이 기본 모듈 대신 내 파일을 읽을 수 있습니다.', '`module \'random\' has no attribute \'choice\'` 같은 에러가 나면 같은 이름의 내 파일이 있는지 봅니다.'] },
    { q: 'if __name__ == "__main__":은 무엇인가요?', at: [1, 4], steps: ['이 파일을 직접 실행할 때만 그 아래를 실행합니다. `import`될 때는 건너뜁니다.', '모듈을 시험하는 코드를 둘 때 씁니다.'] },
  ],
  [
    { q: 'print(d1)을 보기 좋게 하려면?', at: [2, 6], steps: ['클래스에 문자열을 돌려주는 `__str__(self)` 메서드를 만듭니다.', '그러면 `print(d1)`이 그 문자열을 출력합니다.'] },
    { q: '객체와 인스턴스는 다른가요?', at: [2], steps: ['둘 다 틀에서 나온 것을 가리킵니다.', '어느 클래스에서 나왔는지 말할 때 “`d1`은 `Drink`의 인스턴스”라고 합니다.'] },
    { q: '@dataclass가 있는 코드는 어떻게 읽나요?', at: [3], steps: ['칸 이름만 적으면 `__init__`을 저절로 만들어 줍니다.', '`from dataclasses import dataclass`로 가져옵니다. 찍는 방법은 같습니다.'] },
  ],
  [
    { q: '밑줄로 시작하는 속성은 무엇인가요?', at: [2, 5], steps: ['`self._count`는 “밖에서 직접 바꾸지 말아 주세요”라는 표시입니다. 막지는 않습니다.', '`self.__count`처럼 두 개면 밖에서 그 이름으로 바로 꺼낼 수 없습니다.'] },
    { q: '메서드와 함수 가운데 무엇으로 만들까요?', at: [0, 2], steps: ['그 인스턴스의 속성을 쓰는 일이면 메서드가 자연스럽습니다.', '여러 자료에 두루 쓰는 계산은 함수로 두고 메서드가 부르게 합니다. 10-6이 그 모양입니다.'] },
  ],
  [
    { q: '자식에 칸을 더 두려면?', at: [0, 3], steps: ['자식에 `__init__`을 새로 만들고 첫 줄에서 `super().__init__(name, price)`를 부릅니다.', '그다음 `self.size = size`처럼 더할 칸을 담습니다.'] },
    { q: '부모를 여러 개 둘 수 있나요?', at: [0, 1], steps: ['`class C(A, B):`처럼 쓸 수 있습니다.', '같은 이름의 메서드가 어느 부모 것인지 헷갈리기 쉬워 처음에는 쓰지 않습니다.'] },
  ],
  [
    { q: '파일이 더 많아지면 어떻게 하나요?', at: [1], steps: ['폴더에 모아 `from expense.tools import calc_expense_total`처럼 씁니다. 이런 폴더를 패키지라고 합니다.', '실무 프로젝트는 대부분 이 모양입니다.'] },
    { q: '클래스를 꼭 써야 하나요?', at: [2, 6], steps: ['아닙니다. 장부가 하나라면 함수와 딕셔너리로 충분합니다.', '같은 모양의 자료와 기능을 여러 벌 따로 관리할 때 클래스를 고릅니다.'] },
  ],
]
