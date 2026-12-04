import { useState } from 'react'
import { ChapterFrame, type ChapterScene } from './IntroLesson'
import { Rich } from './rich'
import { HelpList, type HelpItem, forScene } from './help'
import { secondLecture } from './course'
import { Arrow, Card, Cell, CodeWindow, FitScene, Flow, Note, ReceiptPaper } from './flow'
import { Choice, FourParts, VarBox, partNames, useExampleSteps } from './parts'
import { chapterTwoIntro } from './concept02'
import { Fridge, MovingBox, OrderTicket, TypePicture } from './illustrations'
import { StringScene } from './strings'
import { ConvertScene, ReceiptToolScene } from './convert'
import { NotebookLink, type NotebookKey } from './notebooks'

/* Lecture 02 · 변수와 자료형. Every scene description gives the definition first and the
   comparison after it (CLAUDE.md). Scene parts come from flow.tsx and parts.tsx. */

const variable = [
  { label: '두 곳 고치기', title: '2잔을 3잔으로 바꾸면 몇 군데를 고칠까요?', aim: '숫자를 따로 적을 때의 문제 찾기', paragraphs: ['Chapter 1 영수증은 수량 2를 출력 문구 `"아메리카노 2잔"`과 계산식 `4500 * 2 + 5000`에 따로 적었습니다. 3잔으로 바꾸려면 **두 곳**을 고쳐야 합니다.', '한 곳만 고치면 “3잔”이라고 적혀 있는데 합계는 2잔 값인 영수증이 나옵니다. **에러도 나지 않습니다.**', '오른쪽 코드는 수량에 `americano_qty`라는 이름을 붙이고, 문구와 계산에서 같은 이름을 씁니다. 첫 줄만 바꾸면 둘 다 바뀝니다.'], takeaway: '값을 기억해 두고 이름으로 다시 쓰는 것이 **변수**입니다.' },
  { label: '네 칸 미리 보기', title: '영수증 코드를 네 칸으로 나눠 봐요', aim: '이번 강의에서 배울 네 칸 알기', paragraphs: ['이번 강의에서 만들 영수증 코드입니다. 지금은 줄마다 뜻을 몰라도 괜찮습니다. `print()`와 `*` 계산은 Chapter 1에서 쓴 그대로이고, 새로 배우는 것은 네 칸입니다.', '① 이름표 상자에 값 담기(2-1) ② 숫자와 글자 같은 값의 종류(2-2) ③ 글자를 자르고 끼우기(2-3) ④ 다른 종류로 바꾸기(2-4)입니다.', '코드에서는 ④가 ③보다 위에 있지만 배우는 순서는 ①→②→③→④입니다. ④를 이해하려면 ③에서 글자를 다루는 법을 먼저 알아야 하기 때문입니다.'], takeaway: '입력에 3을 넣으면 문구와 금액이 함께 `3잔 = 13500원`으로 바뀝니다. 수량을 `qty` 한 곳에만 담았기 때문입니다.' },
  { label: '변수란?', title: '변수는 무엇일까요?', aim: '변수의 뜻과 비유 알기', paragraphs: ['**변수**(variable)는 프로그램이 실행되는 동안 **값을 저장해 두는 메모리 공간과, 그 공간에 붙인 이름**입니다. 파이썬에서는 `이름 = 값`으로 만들고, 이름을 부르면 저장한 값을 꺼내 씁니다. 실행 중에 같은 이름에 새 값을 담아 바꿀 수도 있습니다.', '이사할 때 상자에 “주방용품” 이름표를 붙여 두면 열어 보지 않고도 무엇이 들었는지 알고 꺼낼 수 있습니다. 변수는 이름표 붙은 상자입니다. 이름표가 변수 이름, 내용물이 값입니다.'], takeaway: '변수 = 이름표(변수 이름) + 내용물(값)' },
  { label: '담고 꺼내기', title: '상자에 담고 이름으로 꺼내요', aim: '변수에 값을 담고 꺼내기', paragraphs: ['`shop_name = "누리 카페"`에서 `shop_name`은 이름표(변수 이름), `=`는 담으라는 기호, `"누리 카페"`는 내용물(값)입니다. 담아 둔 값은 이름을 부르면 꺼내집니다.', '`print(shop_name)`은 이름표를 불러 내용물을 꺼내고, `print("shop_name")`은 따옴표 안의 글자를 그대로 출력합니다. Chapter 1의 `print(3 + 7)`과 `print("3 + 7")` 차이와 같은 원리입니다.'], takeaway: '따옴표가 없으면 이름표, 있으면 글자입니다.' },
  { label: '= 는 담아라', title: '= 는 “같다”가 아니라 “담아라”예요', aim: '대입과 재할당 읽기', paragraphs: ['파이썬의 `=`는 **오른쪽을 먼저 계산하고, 그 결과를 왼쪽 변수에 담아라**는 뜻입니다. 이것을 **대입**이라고 합니다. 수학의 “양쪽이 같다”와 다릅니다.', '`count = count + 1`은 오른쪽부터 읽습니다. ① 지금 `count`에 든 값을 꺼내고 ② 1을 더한 뒤 ③ 그 결과를 다시 `count`에 담습니다.', '새 값을 담으면 이전 값은 사라지며, 이것을 **재할당**이라고 합니다. 상자에는 값이 하나만 들어간다고 생각하면 됩니다.'], takeaway: '웹사이트의 방문자 수와 좋아요 수가 올라가는 원리가 재할당입니다.' },
  { label: '이름 짓기', title: '이름표에는 아무 글자나 쓸 수 없어요', aim: '변수 이름 규칙과 약속 구분하기', paragraphs: ['**반드시 지켜야 하는 규칙**은 어기면 에러가 납니다. 영문자·숫자·밑줄(`_`)만 쓰고, 숫자로 시작하지 않으며, `class`·`if` 같은 **예약어**(파이썬이 이미 쓰는 단어)는 쓸 수 없습니다. 대문자와 소문자는 다른 이름입니다(`age`와 `Age`).', '**지키면 좋은 약속**은 어겨도 실행되지만 읽기 어렵습니다. 소문자와 밑줄로 잇는 `snake_case`, 무엇이 들었는지 보이는 이름을 씁니다. 한글 이름도 동작하지만 현업에서는 쓰지 않습니다.', '가운데 후보를 하나씩 눌러 결과를 예상해 보세요.'], takeaway: '`a = 5000`보다 `price = 5000`처럼 이름만 보고 뜻이 보이게 짓습니다.' },
  { label: 'NameError 두 가지', title: '“그런 이름은 모른다”고 하면 두 가지를 확인해요', aim: 'NameError의 두 원인 찾기', paragraphs: ['`NameError`는 파이썬이 아직 만들어지지 않은 이름을 만났다는 에러입니다. 원인은 대부분 두 가지입니다. 이름표 **철자가 틀렸거나**, 그 이름을 만드는 **위 셀을 실행하지 않았거나**입니다.', '노트북 뒤의 통역사(커널)는 **실행한 셀만** 기억합니다. 화면에 지난 결과가 남아 있어도, 노트북을 다시 열거나 `Restart`를 누르면 기억은 비어 있습니다.', '에러는 Chapter 1에서 배운 순서대로 맨 아래 줄 → `line` 숫자 → `---->` 화살표로 읽습니다.'], takeaway: '철자부터 비교하고, 위 셀을 실행했는지 확인합니다. 기억이 비었다면 위에서부터 실행하거나 `Run All`을 누릅니다.' },
] satisfies ChapterScene[]

const types = [
  { label: '값의 종류', title: '값에도 종류가 있어요', aim: '자료형이 계산을 바꾸는 것 보기', paragraphs: ['**자료형**(data type)은 값의 종류와, 그 값으로 할 수 있는 연산을 정해 둔 분류입니다. 파이썬은 모든 값에 자료형을 붙여 관리하고, 자료형에 따라 같은 `+`도 다르게 처리합니다. `type(값)`은 그 값의 자료형을 알려 줍니다.', '냉장고에 냉동실, 냉장실, 야채칸이 따로 있는 것과 같습니다. 숫자는 더하고 빼고, 글자는 이어 붙이고 자릅니다.', '가운데 네 줄의 결과를 먼저 예상한 뒤 공개해 보세요.'], takeaway: '금액처럼 보여도 따옴표 안에 있으면 글자입니다. `"4500" + "5000"`은 `45005000`입니다.' },
  { label: '네 가지 자료형', title: '기본 자료형 네 가지를 알아봐요', aim: 'int·float·str·bool 구분하기', paragraphs: ['`int`(정수)는 `-10`, `0`, `3`처럼 소수 부분이 없는 수입니다. `float`(실수)는 `3.0`, `3.5`처럼 소수점을 쓰는 수입니다. `str`(문자열)은 따옴표로 감싼 글자이고, `bool`(불리언)은 참·거짓을 나타내는 `True`, `False` 두 값입니다.', '`int`는 개수 세기, `float`는 저울 눈금, `str`은 글자가 줄지어 선 것, `bool`은 켜짐·꺼짐 스위치로 떠올리면 됩니다.', '`True`와 `False`는 따옴표 없이, 첫 글자를 대문자로 씁니다. `true`라고 쓰면 파이썬은 모르는 이름표로 보고 `NameError`를 냅니다.'], takeaway: '이번 강의는 이 네 종류부터 배웁니다.' },
  { label: 'type()으로 확인', title: '함수를 불러 값의 종류를 물어봐요', aim: 'type()과 print()로 자료형 출력하기', paragraphs: ['**함수**(function)는 특정 작업을 하도록 미리 만들어 이름을 붙여 둔 코드 묶음입니다. **호출**은 함수 이름으로 그 코드를 실행하는 것이며, 함수는 일을 마치면 결과값을 돌려줍니다. 괄호 안에 함수에 맡길 값을 넣습니다. `print(값)`은 “이 값을 보여 줘”, `type(값)`은 “이 값의 종류를 알려 줘”입니다.', '식당에서 메뉴와 재료를 정해 주문하는 것과 같습니다. 메뉴는 함수 이름, 재료는 괄호 안의 값, 나온 요리는 함수가 돌려준 값입니다.', '`print(type(4500))`은 **안쪽부터** 읽습니다. `type(4500)`이 자료형을 확인하고, `print(...)`가 그 결과를 보여 줍니다. `<class \'int\'>`에서는 `int`만 읽으면 됩니다.'], takeaway: '셀은 마지막 줄 값만 보여 줍니다. 네 결과를 모두 보려면 줄마다 `print()`로 감쌉니다.' },
  { label: '모양이 비슷해도', title: '모양이 비슷해도 자료형은 다를 수 있어요', aim: '3과 3.0, True와 "True" 구분하기', paragraphs: ['`3`과 `3.0`은 같은 크기를 나타내지만 자료형은 각각 `int`, `float`입니다. `True`는 참을 나타내는 값이고, `"True"`는 글자 네 개로 된 문자열입니다.', '값 다섯 개의 자료형을 고른 뒤 `type()` 결과와 비교해 보세요.'], takeaway: '화면에 보이는 모양만으로 판단하지 말고 `type()`으로 확인합니다.' },
  { label: '같은 +, 다른 결과', title: '같은 + 인데 결과가 달라요', aim: '자료형에 따른 + 동작 비교하기', paragraphs: ['계산 기호는 계산기와 거의 같고, 곱하기는 `*`, 나누기는 `/`로 씁니다. 같은 기호라도 양쪽 값의 자료형에 따라 하는 일이 달라집니다.', '숫자끼리 `+`는 더하기, 글자끼리 `+`는 이어 붙이기, 글자 `*` 숫자는 반복하기입니다.', '글자와 숫자를 더하면 더할지 이어 붙일지 뜻이 둘로 갈립니다. 파이썬은 마음대로 정하지 않고 `TypeError`로 멈춥니다. 해결법은 2-4에서 배웁니다.'], takeaway: '`TypeError`는 자료형(Type)이 맞지 않는다는 에러입니다.' },
  { label: '나누기와 비교', title: '알아 두면 좋은 두 가지', aim: '나누기와 비교의 결과 자료형 알기', paragraphs: ['나누기(`/`)의 결과는 딱 나누어떨어져도 항상 `float`입니다. `int`와 `float`를 섞어 계산해도 결과는 `float`입니다(`5000 * 0.1` → `500.0`).', '비교하면 `bool`이 나옵니다. `==`는 “같은가?” 하고 **묻는** 기호이고, `=`는 담는 기호입니다. 비교는 다음 강의에서 자세히 다룹니다.'], takeaway: '모든 값에는 종류가 있고, 종류에 따라 같은 기호도 다르게 동작합니다. 모를 땐 `type()`으로 확인합니다.' },
] satisfies ChapterScene[]

const strings = [
  { label: '문자열 만들기', title: '따옴표로 글자를 감싸요', aim: '따옴표로 문자열 만들기', paragraphs: ['**문자열**(string)은 글자를 순서대로 이어 놓은 자료입니다. 파이썬에서는 글자를 따옴표로 감싸 만듭니다. 작은따옴표와 큰따옴표 모두 쓸 수 있고, 따옴표는 내용의 시작과 끝을 표시할 뿐 출력에는 나타나지 않습니다. 세 개짜리 따옴표는 여러 줄을 담습니다.', '글자 안에 따옴표를 넣을 때는 바깥을 다른 종류로 감쌉니다. `\\n`은 줄을 바꾸라는 표시입니다.'], takeaway: '이번 챕터의 도착점은 문자열입니다. 숫자로 바꾸는 방법은 2-4에서 이어 갑니다.' },
  { label: '인덱싱', title: '번호로 한 글자를 꺼내요', aim: '인덱스로 글자 꺼내기', paragraphs: ['**인덱스**(index)는 순서가 있는 자료에서 각 요소의 위치를 나타내는 번호입니다. 파이썬은 **0부터** 셉니다. `item_name[0]`은 첫 글자이고, `item_name[-1]`처럼 음수를 쓰면 뒤에서부터 셉니다. `len()`은 글자 수(길이)를 알려 줍니다.', '문자열은 칸마다 글자가 한 개씩 탄 기차와 같습니다. 칸 번호를 부르면 그 칸의 글자가 내립니다.', '“아메리카노”는 다섯 글자라 마지막 번호가 4입니다. 없는 칸 `[5]`를 부르면 `IndexError`가 납니다.'], takeaway: '첫 칸은 0번, 마지막 칸은 길이보다 1 작은 번호입니다.' },
  { label: '슬라이싱', title: '날짜에서 연도·월·일을 잘라요', aim: '슬라이싱으로 여러 글자 자르기', paragraphs: ['**슬라이싱**(slicing)은 순서가 있는 자료에서 범위를 정해 일부를 잘라 꺼내는 것입니다. `[시작:끝]`은 시작 번호부터 **끝 번호 앞까지** 가져옵니다. 시작을 비우면 처음부터, 끝을 비우면 마지막까지입니다.', '글자 사이에 칼집 번호를 매기고 두 칼집 사이를 잘라 낸다고 생각하면 `today[5:7]`이 왜 두 글자인지 보입니다. 인덱스 `[5]` 글자는 5번 칼집 바로 오른쪽에 있으므로, 5번과 7번 칼집 사이에는 `[5]`, `[6]` 두 글자만 있습니다.', '끝 번호를 빼는 데는 이유가 있습니다. 잘라 낸 글자 수가 `끝 - 시작`(7 - 5 = 2)으로 바로 나오고, `today[:5] + today[5:]`처럼 같은 번호에서 이어 자르면 겹치거나 빠지는 글자 없이 원래 문자열이 됩니다.', '날짜를 `"2026-9-5"`로 바꾸면 같은 위치를 잘라도 원하는 월·일이 나오지 않습니다. 자를 위치는 자료의 모양에 따라 정해집니다.'], takeaway: '`today[5:7]`은 5번 칼집부터 7번 칼집까지, 글자 두 개입니다.' },
  { label: 'f-string', title: '빈칸 양식에 값을 넣어 문장을 만들어요', aim: 'f-string으로 문장 만들기', paragraphs: ['**f-string**은 문자열 안에 변수나 계산식의 값을 바로 넣어 문장을 만드는 파이썬 문법입니다. 따옴표 앞에 `f`를 붙이고 `{ }` 안에 변수나 계산식을 넣습니다. 파이썬이 `{ }` 자리를 값으로 채웁니다. 원래 숫자였던 변수는 그대로 숫자입니다.', '“___ ___잔 = ___원”처럼 빈칸이 있는 양식에 값을 채워 넣는 것과 같습니다.', '`qty`만 3으로 바꾸면 문구와 금액이 함께 바뀝니다. `f`를 빼면 에러 없이 중괄호가 그대로 출력되므로, 원하는 결과인지 확인해야 합니다.'], takeaway: 'Chapter 1의 `print("합계:", 계산식, "원")` 대신 문장 하나를 양식으로 씁니다.' },
  { label: '메서드', title: '값에 달린 기능으로 글자를 다듬어요', aim: '문자열 메서드로 표기 다듬기', paragraphs: ['**메서드**(method)는 특정 자료에 딸린 함수입니다. 값 뒤에 `.`을 찍어 부르며, 그 값을 대상으로 일합니다. `strip()`은 앞뒤 공백을 지우고, `replace(A, B)`는 글자 A를 B로 바꾸고, `split(기준)`은 기준 글자로 나누고, `lower()`·`upper()`는 영문을 소문자·대문자로 바꿉니다.', '값에 달린 기능 버튼을 누르는 것과 같습니다. 문자열에는 `strip`, `replace` 같은 버튼이 달려 있고, 점으로 이으면 왼쪽 결과에 다음 버튼을 누릅니다.', '`" 10,000원 "`을 다듬은 결과는 `"10000"`입니다. 글자를 지웠을 뿐이라 자료형은 여전히 문자열입니다.'], takeaway: '다듬기는 모양을 바꾸고, 종류는 바꾸지 않습니다.' },
  { label: '원본은 그대로', title: '다듬은 결과는 변수에 담아요', aim: '메서드 결과를 변수에 담기', paragraphs: ['문자열 메서드는 다듬은 **새 문자열을 돌려줄 뿐**, 원본 변수를 바꾸지 않습니다. 결과를 남기려면 변수에 담아야 합니다.', '원본과 처리 결과를 다른 이름으로 보관하면 무엇을 바꿨는지 비교할 수 있습니다. 원본이 필요 없으면 같은 변수에 새 문자열을 담아도 됩니다.', '문자열의 일부만 직접 고칠 수는 없습니다(`shop_name[0] = "우"`는 `TypeError`). 대신 `"우리" + shop_name[2:]`처럼 새 문자열을 만들어 다시 담습니다.'], takeaway: '필요한 글자를 꺼내고, 문장을 만들고, 표기를 다듬었습니다. 준비한 값은 아직 문자열 `"10000"`입니다.' },
] satisfies ChapterScene[]

const convert = [
  { label: '글자에 500 더하기', title: '다듬은 글자에 500을 더할 수 있을까요?', aim: '문자열과 정수를 더할 때 에러 읽기', paragraphs: ['2-3에서 준비한 `amount_text`는 문자열 `"10000"`입니다. 노트북 맨 위 **준비 셀**에서 같은 값을 만듭니다.', '`amount_text + 500`은 `TypeError`가 납니다. 글자 표기는 정리했지만 자료형이 `str`이라 정수 500을 더할 수 없습니다.', '에러는 맨 아래 줄 → 줄 번호 → 위치 표시 순서로 읽고, 이번에는 `+` 양쪽 값의 자료형을 확인합니다.'], takeaway: '모양이 숫자여도 문자열이면 계산할 수 없습니다.' },
  { label: 'int()로 바꾸기', title: '숫자로 바꾼 뒤 계산해요', aim: 'int()로 바꿔 계산하기', paragraphs: ['**형변환**(type conversion)은 값을 다른 자료형으로 바꾸는 것입니다. `int(값)`은 값을 정수로 바꾼 **새 값**을 돌려줍니다. `amount = int(amount_text)` 뒤에도 `amount_text`는 그대로 문자열이고, `amount`가 정수입니다.', '컵에 든 음료를 병으로 옮겨 담는 것과 같습니다. 내용은 같지만 담는 그릇이 바뀌고, 원래 컵도 남아 있습니다.', '2-3은 **어떤 글자를 남길지**, 2-4는 **어떤 종류의 값으로 쓸지**를 다룹니다. 준비 값과 환불 금액을 바꿔 결과를 예상해 보세요.'], takeaway: '준비 셀의 값을 바꾸면 준비 셀과 계산 셀을 다시 실행해야 결과가 바뀝니다.' },
  { label: 'input()', title: '입력받은 수량도 글자예요', aim: 'input() 값을 정수로 바꾸기', paragraphs: ['`input()`은 실행 중에 키보드로 값을 받아 **항상 문자열**로 돌려줍니다. 숫자처럼 입력해도 `"2"`입니다. 그래서 금액에서 배운 `int()` 변환을 그대로 적용합니다.', 'VS Code에서는 창 맨 위 가운데에 입력 칸이 열립니다. 셀이 `[*]`인 채로 기다리면 입력 칸을 확인하세요. 가운데 입력 칸에 수량을 넣어 보세요.', '엑셀 셀이나 JSON 값은 이미 숫자로 읽힐 수도 있습니다. 출처만 보고 단정하지 말고 계산 전에 자료형을 확인합니다.'], takeaway: '입력값은 글자로 들어오고, `int()`로 바꿔 계산합니다.' },
  { label: 'float()와 str()', title: '목적에 맞게 바꿔요', aim: 'float()·str()과 f-string 비교하기', paragraphs: ['자료형 이름을 함수처럼 쓰면 그 종류로 바꿉니다. `int()`는 정수, `float()`는 소수점이 있는 수, `str()`은 문자열을 돌려줍니다.', '문장을 만들 때 `"가격: " + str(price) + "원"`처럼 숫자를 문자열로 바꿔 이어 붙일 수 있습니다. f-string은 이 일을 대신해 주고, 원래 변수 `price`는 계속 정수입니다.'], takeaway: '계산할 값은 숫자로 바꾸고, 문장에 넣을 값은 f-string으로 끼웁니다.' },
  { label: 'ValueError', title: '바꿀 수 없는 값도 있어요', aim: 'ValueError와 TypeError 구분하기', paragraphs: ['`ValueError`는 변환 함수에 준 값을 해석할 수 없다는 에러입니다. `int("두잔")`, `int("금액 미입력")`은 정수로 읽을 수 없고, 소수점이 있는 `"3.5"`는 `int()` 대신 `float()`로 바꿉니다.', '`TypeError`는 그 자료형으로 해당 동작을 할 수 없다는 뜻이고(`"10000" + 500`), `ValueError`는 종류는 맞지만 값을 해석할 수 없다는 뜻입니다.', 'Chapter 0의 질문으로 돌아가면, 금액 미입력을 0원으로 볼지 따로 확인할지는 **처리 규칙의 선택**입니다. 여기서는 변환이 실패하는 것을 확인하는 데까지 다룹니다.'], takeaway: '다듬은 문자열을 숫자로 바꾼 뒤 계산합니다. 같은 방법을 입력받은 수량에도 씁니다.' },
] satisfies ChapterScene[]

const receiptTool = [
  { label: '두 메뉴 영수증', title: '지난 영수증을 입력받는 도구로 바꿔요', aim: '네 칸을 모아 영수증 만들기', paragraphs: ['Chapter 1의 두 메뉴와 가격을 그대로 씁니다. 아메리카노 수량은 입력받고, 카페라테는 1잔, 환불은 0원으로 시작합니다.', '**변수**는 가격·수량·환불을 기억합니다. 입력받은 수량은 **문자열**이라 `int()`로 **형변환**한 뒤 계산하고, 날짜는 **슬라이싱**으로 잘라 f-string으로 문구에 넣습니다.', '실행 전에 예상해 보세요. 수량에 2를 넣으면 합계는 얼마일까요?'], takeaway: '2잔이면 합계는 `14000` 원입니다.' },
  { label: '수량과 환불', title: '수량과 환불을 바꿔 봐요', aim: '입력과 처리 규칙을 바꿔 결과 설명하기', paragraphs: ['합계를 예상한 뒤 실행하세요. 그다음 수량을 3으로 바꾸고, 환불 5,000원을 켜 봅니다.', '3잔이면 **18,500원**, 5,000원을 환불하면 **13,500원**입니다. 수량은 자료이고, 환불을 빼는 것은 처리 규칙입니다.', '출력 문구와 계산식에서 같은 수량 변수를 쓰므로 수량이 함께 반영됩니다. 값을 바꾼 뒤에는 셀을 다시 실행해야 결과가 갱신됩니다.'], takeaway: '같은 변수를 출력과 계산에 쓰면 한 곳만 바꿔도 영수증 전체가 맞습니다.' },
  { label: '소수가 섞이면', title: '소수가 섞이면 .0이 붙어요', aim: 'float 결과와 int() 버림 확인하기', paragraphs: ['`int`와 `float`를 섞어 계산하면 결과는 `float`입니다. 부가세 10%를 구하는 `9000 * 0.1`은 `900.0`입니다.', '`int()`는 소수 부분을 **버려** `900`을 만듭니다. 반올림이 아니므로 `int(3.9)`는 `3`입니다. 실제 금액을 반올림할지 버릴지는 따로 정하는 처리 규칙입니다.'], takeaway: '`.0`을 없애는 것과 금액의 반올림 규칙을 정하는 것은 다른 일입니다.' },
  { label: '에러 줄과 원인 줄', title: '실수한 줄과 멈춘 줄이 다를 수 있어요', aim: '값이 어디서 왔는지 거슬러 올라가기', paragraphs: ['수량에 `두잔`을 넣으면 `int()` 줄에서 `ValueError`가 납니다. 실수한 곳과 멈춘 곳이 같습니다.', '`int()` 줄을 지우고 2를 넣으면 곱셈 줄은 지나갑니다. 문자열 `"2"`를 4,500번 반복한 글자가 되기 때문입니다. 에러는 다음 합산 줄에서 문자열과 정수를 더할 때 납니다.', '에러가 난 줄에 쓰인 값을 하나씩 거슬러 올라가면, 그 값을 만든 줄과 그때의 자료형이 보입니다.'], takeaway: '에러 줄에서 멈추지 말고, 그 줄의 값이 어디서 만들어졌는지 따라갑니다.' },
  { label: 'AI에게 물어보기', title: 'AI에게 무엇을 함께 보내야 할까요?', aim: '코드·에러·값의 출처를 담아 질문하기', paragraphs: ['“왜 에러가 나요?”만 보내면 AI는 코드도 에러도 모릅니다. 실행한 코드, 에러 전문, 하려던 것을 하나씩 넣어 답이 어떻게 바뀌는지 보세요.', '“값이 어디서 왔는지 표로 보여 줘”를 넣으면 원인을 찾는 과정을 함께 봅니다. “정답 코드는 먼저 주지 말고 질문해 줘”를 넣으면 AI가 생각할 질문을 던집니다.', 'AI의 설명도 직접 실행한 결과와 맞는지 확인합니다.'], takeaway: '“이 부분이 없으면 어떻게 되나요?”처럼 한 곳을 콕 집어 물으면 더 이해하기 좋은 답이 옵니다.' },
  { label: '네 칸 다시 보기', title: '네 칸으로 지출 한 건을 읽어요', aim: '지출 코드를 네 칸으로 설명하기', paragraphs: ['챕터 처음의 네 칸으로 지출 한 건을 처리하는 코드를 읽습니다. 실행 전에 줄마다 몇 번 칸인지, 마지막 줄에 무엇이 나올지 적어 보세요.', '줄을 누르면 그 줄에 들어 있는 칸이 표시됩니다. 한 줄에 여러 칸이 섞여 있을 수도 있습니다.', '`amount = int(amount_text)`를 `amount = amount_text`로 바꾸면 마지막 `print` 줄에서 `TypeError`가 납니다. 글자 `"14000"`에서 숫자 2000을 뺄 수 없기 때문입니다.'], takeaway: '같은 자료를 변수로 기억하고, 입력값을 알맞은 종류로 바꾼 뒤 계산하고 출력합니다.' },
] satisfies ChapterScene[]

const chapterScenes = [variable, types, strings, convert, receiptTool]

/* Notion "이번 챕터에서 자주 만나는 에러" and "📎 더 알아보기", split by chapter. */
const stuck: readonly (readonly HelpItem[])[] = [
  [
    { q: "NameError: name '...' is not defined", at: [3, 6], steps: ['맨 아래 줄에서 모른다는 이름을 확인합니다.', '그 이름을 만든 줄과 **철자를 한 글자씩** 비교합니다. 대문자와 소문자도 다른 글자입니다.', '철자가 맞다면 그 이름을 만드는 **위 셀을 실행했는지** 확인합니다. 노트북을 다시 열었다면 위에서부터 실행하거나 `Run All`을 누릅니다.'] },
    { q: 'SyntaxError: invalid decimal literal', at: [5], steps: ['변수 이름이 숫자로 시작했는지 봅니다(`1st_place`).', '`place_1`처럼 문자로 시작하게 바꿉니다.'] },
    { q: 'SyntaxError: invalid syntax', at: [5], steps: ['`class`, `if` 같은 예약어를 이름으로 썼는지, 이름에 띄어쓰기가 있는지 봅니다.', '`class_name`, `user_name`처럼 바꿉니다.', '예약어 목록은 다음 두 줄로 볼 수 있습니다. ``import keyword\nprint(keyword.kwlist)``'] },
    { q: '변수 여러 개를 한 줄에 출력하려면?', at: [3], steps: ['`print()` 괄호 안에 쉼표로 나열합니다. ``print(item_name, price)``', '값 사이를 한 칸씩 띄어 `아메리카노 4500`처럼 출력합니다.'] },
  ],
  [
    { q: '결과가 하나만 나와요', at: [2], steps: ['셀은 **마지막 줄 값만** 자동으로 보여 줍니다. 고장이 아닙니다.', '모두 보려면 줄마다 `print()`로 감쌉니다. ``print(type(3))``'] },
    { q: "NameError: name 'true' is not defined", at: [1], steps: ['`True`, `False`는 첫 글자가 대문자입니다.', '`is_login = True`처럼 고칩니다.'] },
    { q: 'TypeError: can only concatenate str (not "int") to str', at: [4], steps: ['글자와 숫자를 `+`로 이었는지 봅니다(`"가격: " + 5000`).', '2-4에서 배우는 `int()`·`str()`로 종류를 맞추거나 f-string을 씁니다.'] },
  ],
  [
    { q: 'IndexError: string index out of range', at: [1], steps: ['번호는 0부터 셉니다. 5글자의 마지막 번호는 4입니다.', '길이를 확인하고 그보다 작은 번호를 씁니다. ``len(item_name)``'] },
    { q: '{name}님이 그대로 출력돼요', at: [3], steps: ['따옴표 앞에 `f`가 빠졌는지 봅니다.', '`f`를 붙입니다. ``print(f"{name}님")``'] },
    { q: 'lower()를 했는데 email이 그대로예요', at: [4, 5], steps: ['메서드는 원본을 바꾸지 않습니다.', '결과를 변수에 다시 담습니다. ``email = email.lower()``'] },
    { q: "TypeError: 'str' object does not support item assignment", at: [5], steps: ['`shop_name[0] = "우"`처럼 문자열 일부를 직접 고치려 했는지 봅니다.', '새 문자열을 만들어 통째로 바꿉니다. ``shop_name = "우리" + shop_name[2:]``'] },
  ],
  [
    { q: 'ValueError: invalid literal for int()', at: [1, 4], steps: ['`int()`에 정수로 읽을 수 없는 글자가 들어갔습니다.', '입력값을 확인합니다. 소수점이 있으면 `float()`를 씁니다.'] },
    { q: 'TypeError: can only concatenate str (not "int") to str', at: [0], steps: ['`+` 양쪽의 자료형을 `type()`으로 확인합니다.', '계산하려면 `int()`로 바꾸고, 문장을 만들려면 f-string을 씁니다.'] },
    { q: '셀이 [*]인 채로 끝나지 않아요', at: [2], steps: ['`input()`이 입력을 기다리는 중입니다.', 'VS Code는 창 **맨 위 가운데** 입력 칸에 값을 넣고 Enter를 누릅니다.', 'Colab과 Jupyter Notebook은 셀 바로 아래에 입력 칸이 열립니다.'] },
    { q: "NameError: name 'amount_text' is not defined", at: [0, 1], steps: ['노트북 맨 위 준비 셀을 실행했는지 확인합니다.', '서로 다른 노트북 파일의 변수는 공유하지 않습니다.'] },
  ],
  [
    { q: '합산 줄에서 TypeError가 나요', at: [0, 3], steps: ['수량의 `int()` 변환 줄이 빠졌는지 봅니다.', '변환 줄을 넣고 셀을 다시 실행합니다. ``americano_qty = int(americano_qty)``'] },
    { q: '수량을 넣었더니 ValueError가 나요', at: [1], steps: ['수량에 숫자만 넣었는지 확인합니다. `두잔`, `2잔`은 정수로 바꿀 수 없습니다.'] },
    { q: '셀이 [*]인 채로 끝나지 않아요', at: [0, 1], steps: ['`input()`이 입력을 기다리는 중입니다.', 'VS Code는 창 **맨 위 가운데** 입력 칸에, Colab과 Jupyter Notebook은 셀 바로 아래 입력 칸에 값을 넣고 Enter를 누릅니다.'] },
    { q: '값을 바꿨는데 영수증이 그대로예요', at: [1, 2], steps: ['값을 바꾼 뒤 셀 전체를 다시 실행했는지 확인합니다.'] },
  ],
]

const deeper: readonly (readonly HelpItem[])[] = [
  [{ q: '상자 여러 개를 한 줄로 만들 수 있나요?', at: [4], steps: ['왼쪽 순서대로 하나씩 담습니다. `a`에 10, `b`에 20이 들어갑니다. ``a, b = 10, 20``', '두 상자의 내용물을 맞바꿀 수도 있습니다. 이후 `print(a, b)`는 `20 10`입니다. ``a, b = b, a``'] }],
  [
    { q: '0.1 + 0.2는 왜 0.3이 아닌가요?', at: [5], steps: ['`0.1 + 0.2`의 결과는 `0.30000000000000004`입니다.', '컴퓨터가 소수를 0과 1로 바꾸면서 생기는 아주 작은 오차입니다. 저울 눈금이 아무리 촘촘해도 완벽하지 않은 것과 같고, 파이썬만의 문제가 아닙니다.', '그래서 돈 계산은 보통 원 단위 정수(`int`)로 합니다.'] },
    { q: 'None은 무엇인가요?', at: [1], steps: ['“아직 아무것도 없음”을 뜻하는 특별한 값입니다.', '빈 상자라고 생각하면 됩니다. Chapter 5에서 다시 만납니다.'] },
  ],
  [
    { q: '슬라이싱은 왜 끝 번호를 빼나요?', at: [2], steps: ['번호를 글자가 아니라 글자 사이(칼집)에 매긴다고 보면 됩니다. `[5:7]`은 5번과 7번 칼집 사이, 곧 `[5]`와 `[6]` 두 글자입니다.', '글자 수가 `끝 - 시작`으로 바로 나옵니다. `today[:4]`는 처음 4글자입니다.', '같은 번호에서 이어 자르면 딱 맞습니다. `today[:4] + today[4:]`는 겹치거나 빠지는 글자 없이 원래 문자열입니다. 리스트 슬라이싱(강의 05)과 `range()`(강의 06)도 같은 규칙입니다.'] },
    { q: '함수와 메서드는 무엇이 다른가요?', at: [4], steps: ['둘 다 특정 작업을 하는 코드입니다. 차이는 **어떤 대상에 소속되어 호출되는가**입니다. 함수는 `len(문자열)`처럼 값을 맡기고, 메서드는 `문자열.strip()`처럼 그 값이 가진 기능을 부릅니다.', '공용 세탁소에 빨래를 맡기는 것(함수)과 우리 집 세탁기의 버튼을 누르는 것(메서드)의 차이와 같습니다.'] },
    { q: '다른 문자열 양식도 있나요?', at: [3], steps: ['`"{}잔".format(qty)`, `"%s잔" % qty`도 값을 넣는 방식입니다.', '기존 코드에서 만나면 뜻을 읽고, 이번 실습은 f-string으로 씁니다.'] },
    { q: '문자열을 조사하는 기능도 있나요?', at: [4], steps: ['`"아메리카노".startswith("아")` → `True`', '`"아메리카노".count("아")` → `1`, `"아메리카노".find("카")` → `3`', '필요할 때 찾아 씁니다.'] },
  ],
  [
    { q: 'int(3.9)는 4가 아닌가요?', at: [1], steps: ['`int(3.9)`는 반올림하지 않고 소수 부분을 버려 `3`입니다.'] },
    { q: 'bool()로도 바꿀 수 있나요?', at: [3], steps: ['`bool(0)`과 `bool("")`는 `False`, `bool(1)`과 `bool("0")`은 `True`입니다.', '글자 `"0"`은 비어 있지 않기 때문입니다.'] },
  ],
  [],
]

/* 2-1 · step 0: Chapter 1 wrote the quantity twice; a variable writes it once. */
function TwoPlaces() {
  const [change, setChange] = useState<0 | 1 | 2>(0)
  const printed = change ? 3 : 2
  const cups = change === 2 ? 3 : 2
  const qty = change ? 3 : 2
  return <>
    <Choice label="수량 바꾸기" value={change} onChange={setChange} options={[
      { value: 0, label: '처음 · 2잔' }, { value: 1, label: '3잔 · 문구만 고침' }, { value: 2, label: '3잔 · 두 곳 다 고침' },
    ]} />
    <div className="compare-rows" role="group" aria-label="숫자를 따로 적은 코드와 이름을 붙인 코드 비교">
      <div className="compare-row">
        <p className="compare-head"><b>숫자를 따로 적은 코드</b><small>Chapter 1</small></p>
        <Cell n={1} lines={[`print("아메리카노 ${printed}잔")`, 'print("카페라테 1잔")', `print("합계:", 4500 * ${cups} + 5000, "원")`]}
          mark={[printed !== 2 ? 0 : -1, cups !== 2 ? 2 : -1]} out={[`아메리카노 ${printed}잔`, '카페라테 1잔', `합계: ${4500 * cups + 5000} 원`]} on={change > 0} />
        <Note tone={change === 1 ? 'warn' : change === 2 ? 'good' : undefined}>{change === 1 ? '문구는 3잔, 합계는 2잔 값 · 에러 없음' : change === 2 ? '두 곳을 모두 고쳐야 맞음' : '고칠 곳 2군데'}</Note>
      </div>
      <div className="compare-row">
        <p className="compare-head"><b>수량에 이름을 붙인 코드</b><small>변수</small></p>
        <Cell n={1} lines={[`americano_qty = ${qty}`, 'print("아메리카노", americano_qty, "잔")', 'print("합계:", 4500 * americano_qty + 5000, "원")']}
          mark={change ? [0] : []} out={[`아메리카노 ${qty} 잔`, `합계: ${4500 * qty + 5000} 원`]} on={change > 0} />
        <Note tone={change ? 'good' : undefined}>{change ? '첫 줄만 바꿔도 문구와 합계가 함께 바뀜' : '고칠 곳 1군데'}</Note>
      </div>
    </div>
  </>
}

/* 2-1 · step 1: the receipt code of the whole lecture, its four parts lit in turn. */
const previewCode = [
  'shop_name = "누리 카페"',
  'today = "2026-09-25"',
  'americano_price = 4500',
  'qty_text = input("아메리카노는 몇 잔인가요? ")',
  'qty = int(qty_text)',
  'amount = americano_price * qty',
  'print(f"=== {shop_name} 영수증 ===")',
  'print(f"{today[5:7]}월 {today[8:10]}일")',
  'print(f"아메리카노 {qty}잔 = {amount}원")',
]
const previewParts = [[0, 1], [2, 3], [6, 7, 8], [4]]
const previewTags = ['①', '①', '②', '②', '④', '', '③', '③', '③']

function PreviewScene() {
  const { beat, controls } = useExampleSteps(['변수 줄 보기', '자료형 확인', '문자열 처리 보기', '형변환 확인', '영수증 출력'])
  const [qty, setQty] = useState(2)
  const printed = beat === 5
  return <>
    <Choice label="입력할 수량" value={qty} onChange={setQty} options={[{ value: 2, label: '입력 2' }, { value: 3, label: '입력 3' }]} />
    {controls}
    <Flow label="영수증 코드의 네 칸과 출력 결과">
      <CodeWindow file="영수증 · 미리 보기" lines={previewCode} mark={previewParts[beat - 1]} tags={previewTags} on={beat > 0 && !printed} />
      <Arrow key={qty} on={printed} tone="result" label="실행" />
      <div className="flow-col">
        <ReceiptPaper lines={printed ? ['=== 누리 카페 영수증 ===', '09월 25일', `아메리카노 ${qty}잔 = ${4500 * qty}원`] : ['(실행 전)', '', '']} on={printed} />
        <ol className="part-list">{partNames.map((name, index) => <li key={name} data-on={beat === index + 1}>{name}<small>2-{index + 1}</small></li>)}</ol>
      </div>
    </Flow>
  </>
}

/* 2-1 · step 2: what the word means, then the moving box it is compared to. */
const boxParts = [
  { thing: '이름표', code: 'shop_name', means: '변수 이름' },
  { thing: '내용물', code: '"누리 카페"', means: '값' },
  { thing: '상자에 넣기', code: '=', means: '담아라' },
  { thing: '이름표 보고 꺼내기', code: 'print(shop_name)', means: '이름 부르기' },
] as const

function MeaningScene() {
  const { beat, controls } = useExampleSteps(boxParts.map(({ thing }) => thing + ' 확인'))
  return <div className="flow-stack meaning" role="group" aria-label="변수의 정의와 이름표 붙은 상자 비유">
    {controls}
    <Card title="변수 (variable)" sub="IT 용어로서의 뜻" icon="book" className="define-card">
      <dl className="define">
        <div><dt>정의</dt><dd>실행 중에 값을 저장해 두는 메모리 공간과 그 공간에 붙인 <b>이름</b></dd></div>
        <div><dt>파이썬에서</dt><dd><code className="inline-code keep">이름 = 값</code>으로 만들고, 이름을 부르면 값이 나옴</dd></div>
        <div><dt>특징</dt><dd>실행 중에 같은 이름에 새 값을 담아 바꿀 수 있음</dd></div>
      </dl>
    </Card>
    <div className="analogy">
      <p className="analogy-title">비유 · 이름표 붙은 이사 상자</p>
      <MovingBox on={beat - 1} />
      <ol className="analogy-map">{boxParts.map(({ thing, code, means }, index) => <li key={thing} data-on={beat === index + 1}>
        <span className="analogy-no">{index + 1}</span><b>{thing}</b><span>→ {means}</span><code>{code}</code>
      </li>)}</ol>
    </div>
  </div>
}

/* 2-1 · step 3: name = value, the value goes into the box, the name brings it back. */
function BoxScene() {
  const { beat, controls } = useExampleSteps(['변수에 값 담기', 'print 실행'])
  const [quoted, setQuoted] = useState(false)
  const call = quoted ? 'print("shop_name")' : 'print(shop_name)'
  return <>
    <Choice label="print 안에 무엇을 넣을까" value={quoted ? 1 : 0} onChange={value => setQuoted(value === 1)} options={[{ value: 0, label: <>이름표 부르기 <code>shop_name</code></> }, { value: 1, label: <>따옴표 붙이기 <code>"shop_name"</code></> }]} />
    {controls}
    <Flow label="변수에 값을 담고 이름으로 꺼내는 흐름">
      <Card title="코드 읽기" icon="search" on={beat === 0} className="anatomy-card">
        <dl className="anatomy">
          <div><dt><code>shop_name</code></dt><dd>이름표 · 변수 이름</dd></div>
          <div><dt><code>=</code></dt><dd>오른쪽 값을 담아라</dd></div>
          <div><dt><code>"누리 카페"</code></dt><dd>내용물 · 값</dd></div>
        </dl>
      </Card>
      <Arrow on={beat === 1} label="담기" />
      <VarBox name="shop_name" value={beat >= 1 ? '"누리 카페"' : '(비어 있음)'} kind={beat >= 1 ? '내용물이 담김' : '아직 담기 전'} on={beat === 1} ghost={beat === 0} />
      <Arrow key={String(quoted)} on={beat === 2} tone="result" label="꺼내기" />
      <div className="flow-col wide">
        <Cell n={beat === 2 ? 1 : undefined} lines={['shop_name = "누리 카페"', call, call]} mark={[1, 2]} out={beat === 2 ? quoted ? ['shop_name', 'shop_name'] : ['누리 카페', '누리 카페'] : [' ', ' ']} on={beat === 2} />
      </div>
    </Flow>
    <Note tone={quoted ? 'warn' : 'good'}>{quoted ? '따옴표 안은 이름표가 아니라 글자 그대로' : '이름을 부를 때마다 같은 값이 나옴'}</Note>
  </>
}

/* 2-1 · step 4: count = count + 1, read from the right. */
const countCode = ['count = 0', 'count = count + 1', 'count = count + 1', 'print(count)']
const countBeats = [
  { line: 0, part: -1, box: 0, old: undefined },
  { line: 1, part: 0, box: 0, old: undefined },
  { line: 1, part: 1, box: 0, old: undefined },
  { line: 1, part: 2, box: 1, old: 0 },
  { line: 2, part: 0, box: 1, old: undefined },
  { line: 2, part: 1, box: 1, old: undefined },
  { line: 2, part: 2, box: 2, old: 1 },
  { line: 3, part: -1, box: 2, old: undefined },
] as const

function AssignScene() {
  const { beat, controls } = useExampleSteps(['0 꺼내기', '1 더하기', '1 저장', '1 꺼내기', '1 더하기', '2 저장', 'count 출력'])
  const now = countBeats[beat]
  const before = now.part === 2 ? now.box - 1 : now.box
  const steps = [`① 꺼낸다 · count에 든 ${before}`, `② 1을 더한다 · ${before} + 1 → ${before + 1}`, `③ 담는다 · count ← ${before + 1}`]
  return <>{controls}<Flow label="count = count + 1을 오른쪽부터 읽는 흐름">
    <CodeWindow file="재할당" lines={countCode} mark={[now.line]} on />
    <Arrow key={beat} on={now.part >= 0} label="오른쪽부터" />
    <Card title="오른쪽부터 읽기" icon="arrow" tone="blue" on={now.part >= 0} className="steps-card">
      <ol className="step-list">{steps.map((text, index) => <li key={index} data-on={now.part === index} data-dim={now.part < 0}>{now.part < 0 ? ['① 꺼낸다', '② 1을 더한다', '③ 담는다'][index] : text}</li>)}</ol>
    </Card>
    <Arrow on={now.part === 2} tone="result" label="담기" />
    <div className="flow-col">
      <VarBox name="count" value={String(now.box)} old={now.old} kind="int" on={now.part === 2 || now.line === 0} />
      <Note tone={now.line === 3 ? 'good' : now.part === 2 ? 'info' : undefined}>{now.line === 3 ? 'print(count) → 2' : now.part === 2 ? '이전 값은 사라짐 · 재할당' : '상자에는 값 하나'}</Note>
    </div>
  </Flow></>
}

/* 2-1 · step 5: pick a name and see what Python says. Error texts checked with Python 3.13. */
type NameKind = 'ok' | 'error' | 'avoid'
const names: readonly { name: string; value: string; kind: NameKind; why: string; better?: string; error?: readonly string[] }[] = [
  { name: 'user_name', value: '"은석"', kind: 'ok', why: '소문자와 밑줄로 이은 snake_case' },
  { name: 'item2', value: '"라테"', kind: 'ok', why: '숫자는 맨 앞만 아니면 쓸 수 있음' },
  { name: 'total_price', value: '14000', kind: 'ok', why: '이름만 보고 무엇이 들었는지 알 수 있음' },
  { name: 'class_name', value: '"A반"', kind: 'ok', why: '예약어 class에 글자를 더하면 쓸 수 있음' },
  { name: '1st_place', value: '"금메달"', kind: 'error', why: '숫자로 시작함', better: 'place_1', error: ['  Cell In[5], line 1', '    1st_place = "금메달"', '    ^', 'SyntaxError: invalid decimal literal'] },
  { name: 'user-name', value: '"은석"', kind: 'error', why: '빼기 기호(-)가 들어감', better: 'user_name', error: ["SyntaxError: cannot assign to expression here. Maybe you meant '==' instead of '='?"] },
  { name: 'user name', value: '"은석"', kind: 'error', why: '띄어쓰기가 들어감', better: 'user_name', error: ['SyntaxError: invalid syntax'] },
  { name: 'class', value: '"A반"', kind: 'error', why: '파이썬이 이미 쓰는 예약어', better: 'class_name', error: ['SyntaxError: invalid syntax'] },
  { name: 'a', value: '5000', kind: 'avoid', why: '무엇이 들었는지 알 수 없음', better: 'price' },
  { name: '이름', value: '"은석"', kind: 'avoid', why: '한글 이름은 현업에서 쓰지 않음', better: 'name' },
]
const verdicts: Record<NameKind, { label: string; rule: string }> = {
  ok: { label: '가능', rule: '규칙과 약속을 모두 지킴' },
  error: { label: '에러', rule: '반드시 지켜야 하는 규칙 위반' },
  avoid: { label: '실행은 됨', rule: '지키면 좋은 약속 위반' },
}

function NamingScene() {
  const [picked, setPicked] = useState<number | null>(null)
  const item = picked === null ? undefined : names[picked]
  return <Flow label="변수 이름 후보를 골라 결과를 확인하는 실험">
    <Card title="이름 후보" sub="눌러서 예상해 보기" icon="tag" className="name-card">
      <div className="name-grid" role="group" aria-label="변수 이름 후보">{names.map(({ name, kind }, index) =>
        <button type="button" key={name} className="name-chip" data-kind={picked === index ? kind : undefined} aria-pressed={picked === index} onClick={() => setPicked(index)}><code>{name}</code></button>)}</div>
    </Card>
    <Arrow key={picked} on={item !== undefined} tone={item?.kind === 'error' ? 'error' : 'result'} label="실행" />
    <div className="flow-col wide">
      {item
        ? <Cell n={item.kind === 'error' ? undefined : 5} lines={item.kind === 'error' ? [`${item.name} = ${item.value}`] : [`${item.name} = ${item.value}`, `print(${item.name})`]}
          out={item.kind === 'error' ? undefined : [item.value.replaceAll('"', '')]} error={item.error} errorMark={item.error ? item.error.length - 1 : undefined} on />
        : <Cell lines={['(왼쪽에서 이름을 고르세요)']} out={[' ']} />}
      {item
        ? <div className="verdict" data-kind={item.kind} role="status">
          <p className="verdict-head"><span className="verdict-badge">{verdicts[item.kind].label}</span>{verdicts[item.kind].rule}</p>
          <p className="verdict-why">{item.why}{item.better && <> → <code className="inline-code keep">{item.better}</code>처럼</>}</p>
        </div>
        : <Note>규칙은 어기면 에러, 약속은 어겨도 실행됩니다</Note>}
    </div>
  </Flow>
}

/* 2-1 · step 6: the two NameErrors, a typo and a cell that the kernel never ran. */
const typoTrace = ['NameError     Traceback (most recent call last)', 'Cell In[6], line 2', '      1 user_name = "은석"', '----> 2 print(usr_name)', '', "NameError: name 'usr_name' is not defined"]
const typoOrder = [5, 1, 3]

function NameErrorScene() {
  const [cause, setCause] = useState<'typo' | 'restart'>('typo')
  const [fixed, setFixed] = useState(false)
  const { beat, controls, reset } = useExampleSteps(['에러 이름 보기', '줄 번호 보기', '오타 찾기'])
  function pick(next: 'typo' | 'restart') { setCause(next); setFixed(false); reset() }
  return <>
    <div className="chapter-switches" role="group" aria-label="NameError 원인 고르기">
      <button type="button" className="quiet" aria-pressed={cause === 'typo'} onClick={() => pick('typo')}>이름표 오타</button>
      <button type="button" className="quiet" aria-pressed={cause === 'restart'} onClick={() => pick('restart')}>Restart 뒤 아래 셀만 실행</button>
      <button type="button" className="primary" onClick={() => { setFixed(value => !value); reset() }}>{fixed ? '에러 다시 보기' : cause === 'typo' ? '철자 고치기' : 'Run All'}</button>
    </div>
    {cause === 'typo' && !fixed && controls}
    {cause === 'typo'
      ? <Flow row label="이름표 오타로 생긴 NameError 읽기">
        <div className="flow-col wide grow">
          {fixed
            ? <Cell n={7} lines={['user_name = "은석"', 'print(user_name)']} out={['은석']} mark={[1]} on />
            : <Cell n={6} lines={['user_name = "은석"', 'print(usr_name)']} error={typoTrace} errorMark={typoOrder[beat - 1]} on={beat > 0} />}
        </div>
        <Card title="철자 비교" icon="search" className="parcel-card">
          <dl className="parcel">
            <div data-on={!fixed && beat === 1}><dt>① 맨 아래 줄</dt><dd><code className="inline-code keep">usr_name</code>이라는 이름을 모름</dd></div>
            <div data-on={!fixed && beat === 2}><dt>② line 숫자</dt><dd>셀의 2번째 줄</dd></div>
            <div data-on={!fixed && beat === 3}><dt>③ <code>----&gt;</code> 화살표</dt><dd>만든 이름은 <code className="inline-code keep">user_name</code> · <b>e</b> 하나가 빠짐</dd></div>
          </dl>
        </Card>
      </Flow>
      : <Flow label="Restart 뒤 위 셀을 실행하지 않아 생긴 NameError">
        <div className="flow-col wide">
          <div className={fixed ? undefined : 'is-dim'}><Cell n={fixed ? 1 : undefined} lines={['user_name = "은석"']} on={fixed} /></div>
          <Note>{fixed ? '위 셀부터 다시 실행됨' : '위 셀 · Restart 뒤 아직 실행 안 함'}</Note>
          {fixed
            ? <Cell n={2} lines={['print(user_name)']} out={['은석']} on />
            : <Cell n={1} lines={['print(user_name)']} error={["NameError: name 'user_name' is not defined"]} errorMark={0} on />}
        </div>
        <Arrow on={fixed} tone="person" label="기억" />
        <Card title="커널의 기억" sub="실행한 셀만 기억" icon="translate" tone="blue">
          {fixed ? <VarBox name="user_name" value='"은석"' kind="str" on /> : <p className="memory-empty">(비어 있음)</p>}
        </Card>
      </Flow>}
  </>
}

/* 2-2 · step 0: four lines to predict, beside the fridge with its compartments. */
function KindsScene() {
  const { beat, controls } = useExampleSteps(['숫자의 자료형 확인', '글자의 자료형 확인', '숫자 더하기', '글자 이어 붙이기'])
  const out = ["<class 'int'>", "<class 'str'>", '9500', '45005000']
  return <>
    {controls}
    <Flow label="숫자와 글자의 자료형과 + 결과 비교">
      <div className="flow-col wide">
        <Cell n={beat > 0 ? 1 : undefined} lines={['print(type(4500))', 'print(type("4500"))', 'print(4500 + 5000)', 'print("4500" + "5000")']}
          out={out.map((value, index) => index < beat ? value : '?')} mark={[beat - 1]} on={beat > 0} />
      </div>
      <Card title="냉장고 칸" sub="칸마다 다루는 법이 다름" icon="grid" className="fridge-card">
        <div className="fridge-pair"><Fridge on={beat > 0} /><div className="fridge">
          <div data-on={beat === 1 || beat === 3}><b>숫자 칸</b><code>4500</code><small>{beat >= 3 ? '더하고 빼기 → 9500' : '더하고 빼기'}</small></div>
          <div data-on={beat === 2 || beat === 4}><b>글자 칸</b><code>"4500"</code><small>{beat >= 4 ? '이어 붙이기 → 45005000' : '이어 붙이기'}</small></div>
        </div></div>
      </Card>
    </Flow>
    <Note tone="info">따옴표 하나 차이로 종류와 결과가 달라짐</Note>
  </>
}

/* 2-2 · step 1: the four basic types, one lit at a time with its line of code. */
const basicTypes = [
  { name: 'int', ko: '정수', like: '개수 세기', example: '-10, 0, 3, 5000', use: '상품 번호, 수량, 가격', icon: 'hash' },
  { name: 'float', ko: '실수', like: '저울 눈금', example: '3.0, 3.14, 36.5', use: '평점, 체온, 할인율', icon: 'chart' },
  { name: 'str', ko: '문자열', like: '글자가 줄지어 선 것', example: '"아메리카노", "3"', use: '이름, 이메일, 주소', icon: 'text' },
  { name: 'bool', ko: '불리언', like: '스위치 켜짐·꺼짐', example: 'True, False', use: '로그인 여부, 품절 여부', icon: 'check' },
] as const

function TypesScene() {
  const { beat, controls } = useExampleSteps(basicTypes.map(({ name }) => name + ' 보기'))
  return <div className="flow-stack">
    {controls}
    <div className="type-grid">{basicTypes.map(({ name, ko, like, example, use, icon }, index) =>
      <Card key={name} title={name + ' · ' + ko} sub={like} icon={icon} tone={index + 1 === beat ? 'blue' : 'slate'} on={index + 1 === beat}>
        <TypePicture name={name} />
        <dl className="type-facts"><div><dt>예</dt><dd><code>{example}</code></dd></div><div><dt>실무</dt><dd>{use}</dd></div></dl>
      </Card>)}</div>
    <div className="flow-row-center">
      <CodeWindow file="네 가지 자료형" lines={['item_id = 3            # int', 'rating = 4.5           # float', 'item_name = "아메리카노"  # str', 'is_sold_out = False    # bool']} mark={[beat - 1]} on={beat > 0} />
      <Note tone="warn">True·False는 대문자로 시작 · true는 NameError</Note>
    </div>
  </div>
}

/* 2-2 · step 2: read print(type(4500)) from the inside, then the last-line rule. */
function TypeCallScene() {
  const { beat, controls } = useExampleSteps(['type() 호출', '반환값 확인', '셀 실행'])
  const [wrapped, setWrapped] = useState(true)
  const lines = ['3', '3.5', '"3"', 'True'].map(value => wrapped ? `print(type(${value}))` : `type(${value})`)
  return <>
    <Choice label="출력 방법" value={wrapped ? 1 : 0} onChange={value => setWrapped(value === 1)} options={[{ value: 1, label: 'print로 감싸기' }, { value: 0, label: 'print 없이 네 줄' }]} />
    {controls}
    <Flow label="함수 호출을 안쪽부터 읽고 셀 결과 보기">
      <Card title="안쪽부터 읽기" icon="search" tone="blue" className="call-card">
        <OrderTicket step={beat - 1} />
        <p className="call-code"><span className="call-outer" data-on={beat === 3}>print(<span className="call-inner" data-on={beat === 1 || beat === 2}>type(4500)</span>)</span></p>
        <ol className="step-list">
          <li data-on={beat === 1}>① <code>type(4500)</code> 자료형 확인</li>
          <li data-on={beat === 2}>→ <code>{"<class 'int'>"}</code> 돌려줌</li>
          <li data-on={beat === 3}>② <code>print(…)</code> 화면에 보여 줌</li>
        </ol>
      </Card>
      <Arrow key={String(wrapped)} on={beat === 3} tone="result" label="실습 2" />
      <div className="flow-col wide">
        <Cell n={beat === 3 ? 1 : undefined} lines={lines}
          out={beat === 3 ? wrapped ? ["<class 'int'>", "<class 'float'>", "<class 'str'>", "<class 'bool'>"] : ['bool'] : [' ', ' ', ' ', ' ']} on={beat === 3} />
      </div>
    </Flow>
    <Note tone={wrapped ? 'good' : 'warn'}>{wrapped ? '줄마다 print로 감싸면 네 결과가 모두 보임' : '셀은 마지막 줄 값만 보여 줌 · 고장이 아님'}</Note>
  </>
}

/* 2-2 · step 3: values that look alike. */
const lookAlike = [
  { code: '3', type: 'int' }, { code: '3.0', type: 'float' }, { code: 'True', type: 'bool' }, { code: '"True"', type: 'str' }, { code: '"3"', type: 'str' },
] as const
const typeNames = ['int', 'float', 'str', 'bool']

function LookAlikeScene() {
  const [answers, setAnswers] = useState<(string | undefined)[]>([])
  return <Card title="자료형 고르기" sub="고르면 type() 결과가 나옴" icon="search" className="quiz-card">
    <div className="type-quiz">{lookAlike.map(({ code, type }, index) => {
      const answer = answers[index]
      return <div key={code} className="type-quiz-row" data-right={answer ? answer === type : undefined}>
        <code className="type-quiz-code">type({code})</code>
        <label className="quiz-pick"><span className="sr-only">{code}의 자료형</span>
          <select value={answer ?? ''} onChange={event => setAnswers(current => Object.assign([...current], { [index]: event.target.value }))}>
            <option value="">고르세요</option>{typeNames.map(name => <option key={name}>{name}</option>)}
          </select></label>
        <span className="type-quiz-out">{answer ? `<class '${type}'>` : ' '}</span>
        <span className="type-quiz-mark">{answer ? answer === type ? '맞음' : '다시 보기' : ''}</span>
      </div>
    })}</div>
  </Card>
}

/* 2-2 · step 4: the same + with different types. */
const operators = [['+', '더하기', '7 + 3', '10'], ['-', '빼기', '7 - 3', '4'], ['*', '곱하기', '7 * 3', '21'], ['/', '나누기', '6 / 3', '2.0']] as const
const plusCases = [
  { code: '3 + 7', out: ['10'], note: '숫자 + 숫자 → 더하기', tone: 'good' },
  { code: '"3" + "7"', out: ['37'], note: '글자 + 글자 → 이어 붙이기', tone: 'info' },
  { code: '"3" * 3', out: ['333'], note: '글자 * 숫자 → 반복하기', tone: 'info' },
  { code: '"3" + 7', error: ['TypeError     Traceback (most recent call last)', 'Cell In[4], line 1', '----> 1 print("3" + 7)', '', 'TypeError: can only concatenate str (not "int") to str'], note: '더할지 이어 붙일지 정하지 않고 멈춤', tone: 'warn' },
] as const

function PlusScene() {
  const [pick, setPick] = useState(-1)
  const item = plusCases[Math.max(0, pick)]
  return <>
    <Choice label="계산할 식" value={pick} onChange={setPick} options={plusCases.map((item, index) => ({ value: index, label: <code>{item.code}</code> }))} />
    <Flow label="자료형에 따라 달라지는 + 결과">
      <Card title="계산 기호" icon="calculator" className="help-card">
        <table className="op-table"><tbody>{operators.map(([sign, name, example, result]) => <tr key={sign}>
          <th scope="row"><code>{sign}</code></th><td>{name}</td><td><code>{example}</code></td><td><code>{result}</code></td>
        </tr>)}</tbody></table>
        <Note>나머지 계산 기호와 비교 기호는 강의 03에서</Note>
      </Card>
      <Arrow key={pick} on={pick >= 0} tone={'error' in item ? 'error' : 'result'} label="실행" />
      <div className="flow-col wide">
        <Cell key={pick} n={pick >= 0 ? 4 : undefined} lines={[`print(${item.code})`]} out={pick < 0 ? [' '] : 'out' in item ? item.out : undefined}
          error={pick >= 0 && 'error' in item ? item.error : undefined} errorMark={'error' in item ? item.error.length - 1 : undefined} on={pick >= 0} />
      </div>
    </Flow>
    <Note tone={pick >= 0 ? item.tone : undefined}>{pick >= 0 ? item.note : '식을 골라 결과를 확인해 보세요.'}</Note>
  </>
}

/* 2-2 · step 5: division always gives float; comparing gives bool. */
function DivideScene() {
  const { beat, controls } = useExampleSteps(['나누기 셀 실행', '비교 셀 실행'])
  return <>{controls}<Flow label="나누기와 비교의 결과 자료형">
    <div className="flow-col wide">
      <Cell n={beat >= 1 ? 1 : undefined} lines={['print(10 / 2)', 'print(5000 * 0.1)']} out={beat >= 1 ? ['5.0', '500.0'] : [' ', ' ']} on={beat === 1} />
    </div>
    <div className="flow-col wide">
      <Cell n={beat >= 2 ? 2 : undefined} lines={['print(3 > 2)', 'print(3 == 4)']} out={beat >= 2 ? ['True', 'False'] : [' ', ' ']} on={beat === 2} />
    </div>
    <Card title="= 와 ==" icon="tag" className="help-card">
      <dl className="anatomy">
        <div><dt><code>=</code></dt><dd>오른쪽 값을 담아라</dd></div>
        <div><dt><code>==</code></dt><dd>양쪽이 같은가? 묻기</dd></div>
      </dl>
    </Card>
  </Flow>
    <Note tone="info">나누기·소수가 섞인 계산 → float · 비교 → bool</Note>
  </>
}

function VariableScene({ step }: { step: number }) {
  if (step === 0) return <TwoPlaces />
  if (step === 1) return <PreviewScene />
  if (step === 2) return <MeaningScene />
  if (step === 3) return <BoxScene />
  if (step === 4) return <AssignScene />
  if (step === 5) return <NamingScene />
  return <NameErrorScene />
}

function TypeScene({ step }: { step: number }) {
  if (step === 0) return <KindsScene />
  if (step === 1) return <TypesScene />
  if (step === 2) return <TypeCallScene />
  if (step === 3) return <LookAlikeScene />
  if (step === 4) return <PlusScene />
  return <DivideScene />
}

const goals = [
  '변수에 값을 담아 이름으로 꺼내 쓰고, 규칙에 맞게 이름을 짓습니다.',
  '`int`·`float`·`str`·`bool`을 구분하고 `type()`으로 확인합니다.',
  '문자열을 자르고, 끼워 넣고, 다듬은 뒤 `int()`로 바꿔 계산합니다.',
  '오늘의 결과물: 수량을 입력받는 누리 카페 영수증',
]

/* One practice notebook per chapter, offered on the chapter's first scene. */
const chapterNotebooks: readonly NotebookKey[] = ['variable', 'types', 'strings', 'convert', 'receiptTool']

export function Lecture02({ index, go }: { index: number; go: (index: number) => void }) {
  const scenes = chapterScenes[index]
  const opening = index === 0
    ? <section className="panel intro-goals">
      <h2>강의 전체 목표</h2>
      <ul>{goals.map(goal => <li key={goal}><Rich text={goal} /></li>)}</ul>
    </section>
    : index < 4 ? <FourParts current={index} /> : undefined
  const help = (step: number) => <>
    {step === 0 && <NotebookLink notebook={chapterNotebooks[index]} note={index === 4 ? '이번에는 혼자서 합니다. 막히면 2-1~2-4 노트북을 다시 봅니다.' : undefined} />}
    {forScene(stuck[index], step).length > 0 && <HelpList title="막혔을 때" items={forScene(stuck[index], step)} />}
    {forScene(deeper[index], step).length > 0 && <HelpList title="한 걸음 더" icon="search" items={forScene(deeper[index], step)} />}
  </>
  return <ChapterFrame lecture={2} lectureName="변수와 자료형" number={index + 1} title={secondLecture[index].title}
    scenes={scenes} stageTitles={scenes.map(scene => scene.label)} opening={opening} help={help}
    sceneIntros={chapterTwoIntro(index)} manualScene={(_, intro) => !intro}
    nextChapter={index < secondLecture.length - 1 ? () => go(index + 1) : undefined}
    renderScene={step => <FitScene key={index + '-' + step}>{(() => {
      if (index === 0) return <VariableScene step={step} />
      if (index === 1) return <TypeScene step={step} />
      if (index === 2) return <StringScene step={step} />
      if (index === 3) return <ConvertScene step={step} />
      return <ReceiptToolScene step={step} />
    })()}</FitScene>} />
}

