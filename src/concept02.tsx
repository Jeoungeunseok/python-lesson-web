import type { ChapterScene } from './IntroLesson'
import { FitScene } from './flow'
import { ConceptDemo, type Concept } from './conceptDemo'
import { openers02 } from './openers02'
import { VarBox } from './parts'
import { CupToBottle, MovingBox, OrderTicket, ValueButtons } from './illustrations'
import { Letters } from './pictures03'
import { Train } from './strings'
import {
  Bool, BoxCall, ConvertPicture, CountBox, Cuts, CutDecimal, DividePicture, ExpenseSlip, FormLine, FourTypes, KernelShelf, KindsPicture,
  NamedBox, Num, PlusPicture, PreviewPicture, Printout, ReceiptPair, Row, Slip, Stations, TextPlusNumber, To, ValueTrack, receiptLines, type TrackRow,
} from './pictures02'

/* Lecture 02 · one concept demonstration before every scene (2026-12-16, same rule as lectures 03,
   12 and 13; replaces the card intro that only the first scene of each chapter had). The demo plays
   once: the IT definition of the term, then a picture that changes beat by beat with a one-line
   caption. The analogy goes to the guide beside it. No demo for 2-5 실습 안내 and AI에게 물어보기,
   which are guides themselves. */

const dropTrack: readonly TrackRow[] = [
  { line: 8, name: 'americano_qty', value: '"2"', kind: 'str' },
  { line: 9, name: '(int 줄을 지움)', value: '—', kind: '그대로 str', cause: true },
  { line: 11, name: 'americano_amount', value: '"22…2"', kind: 'str' },
  { line: 13, name: 'amount', value: 'TypeError', kind: 'str + int', bad: true },
]

const concepts: readonly (readonly (Concept | undefined)[])[] = [
  [
    { title: '하드코딩', definition: '**하드코딩**(hard-coding)은 바뀔 수 있는 값을 이름 없이 코드 곳곳에 직접 적어 넣는 것입니다. 값이 바뀌면 적힌 곳을 모두 찾아 고쳐야 합니다.',
      guide: '매장 곳곳에 가격을 손글씨로 붙여 두면, 가격이 바뀔 때 모든 가격표를 찾아 고쳐야 합니다. 하나라도 놓치면 서로 다른 가격이 붙어 있습니다.',
      takeaway: '같은 값을 여러 곳에 적으면 고칠 곳도 여러 곳입니다.',
      captions: ['수량 2가 문구와 계산식 두 곳에 적혀 있습니다', '문구만 3으로 고치면 합계는 2잔 값 · 에러도 없음', '두 곳을 다 고쳐야 맞습니다', '수량을 상자 하나에 담으면 한 곳만 고칩니다'],
      picture: beat => <ReceiptPair beat={beat} /> },
    { title: '입력 · 처리 · 출력', definition: '프로그램은 값을 받고(**입력**), 바꾸고 계산해(**처리**), 결과를 보여 주는(**출력**) 순서로 실행됩니다. 이번 강의의 네 칸은 이 흐름 안에서 일합니다.',
      guide: '카페 주문과 같습니다. 주문을 받고, 음료를 만들고, 영수증을 건넵니다. 코드는 네 칸을 써서 이 세 일을 합니다.',
      takeaway: '네 칸은 ① 변수 ② 자료형 ③ 문자열 다루기 ④ 형변환입니다.',
      captions: ['영수증 코드는 네 칸으로 나뉩니다', '① 변수 · 값을 이름표 상자에 담기', '② 자료형 · 입력은 글자로 들어옴', '④ 형변환 · 계산하려고 숫자로 바꾸기', '③ 문자열 · 날짜를 잘라 문장에 끼우기', '네 칸이 모여 영수증이 나옵니다'],
      picture: beat => <PreviewPicture beat={beat} qty={2} /> },
    { title: '변수', definition: '**변수**(variable)는 프로그램이 실행되는 동안 값을 저장해 두는 메모리 공간과, 그 공간에 붙인 이름입니다. 파이썬에서는 `이름 = 값`으로 만들고, 이름을 부르면 값을 꺼내 씁니다.',
      guide: '이사할 때 상자에 “주방용품” 이름표를 붙여 두면 열어 보지 않고도 무엇이 들었는지 알고 꺼낼 수 있습니다. 이름표가 변수 이름, 내용물이 값입니다.',
      takeaway: '변수 = 이름표(변수 이름) + 내용물(값)',
      captions: ['이름표 붙은 상자를 준비합니다', '이름표 = 변수 이름 shop_name', '내용물 = 값 "누리 카페"', '= 로 상자에 담습니다', '이름을 부르면 값이 나옵니다'],
      picture: beat => <MovingBox on={beat - 1} /> },
    { title: '변수 참조', definition: '**참조**(reference)는 코드에 변수 이름을 써서 그 이름에 담긴 값을 가져다 쓰는 것입니다. 따옴표로 감싸면 이름이 아니라 글자 그 자체가 됩니다.',
      guide: '상자 이름표를 부르면 상자 안의 물건을 건네받습니다. 이름표 글자를 종이에 그대로 베껴 쓰는 것과는 다릅니다.',
      takeaway: '따옴표가 없으면 이름표, 있으면 글자입니다.',
      captions: ['상자는 아직 비어 있습니다', 'shop_name 상자에 "누리 카페"를 담습니다', 'print(shop_name) → 누리 카페'],
      picture: beat => <BoxCall beat={beat} quoted={false} /> },
    { title: '대입과 재할당', definition: '**대입**(assignment)은 `=` 오른쪽을 먼저 계산하고, 그 결과를 왼쪽 변수에 저장하는 것입니다. 이미 값이 든 변수에 새 값을 대입하는 것을 **재할당**이라고 하며, 이전 값은 사라집니다.',
      guide: '상자에는 물건을 하나만 넣을 수 있습니다. 새 물건을 넣으려면 지금 든 것을 꺼내 쓰고, 그 자리에 결과를 넣습니다.',
      takeaway: '`=` 는 “같다”가 아니라 “오른쪽 결과를 담아라”입니다.',
      captions: ['count 상자에 0을 담습니다', '① 오른쪽부터 · 지금 값 0을 꺼냅니다', '② 0 + 1 → 1', '③ 1을 다시 담습니다 · 0은 사라짐', '① 지금 값 1을 꺼냅니다', '② 1 + 1 → 2', '③ 2를 다시 담습니다', 'print(count) → 2'],
      picture: beat => <CountBox beat={beat} /> },
    { title: '식별자와 예약어', definition: '**식별자**(identifier)는 변수·함수처럼 코드에서 무언가를 가리키려고 붙인 이름입니다. **예약어**(keyword)는 `class`, `if`처럼 파이썬이 문법으로 이미 쓰고 있어 이름으로 쓸 수 없는 단어입니다.',
      guide: '이름표에도 규칙이 있습니다. 규칙(숫자로 시작 금지, 띄어쓰기·빼기 기호 금지, 예약어 금지)을 어기면 상자가 만들어지지 않고, 약속(뜻이 보이는 snake_case)을 어기면 상자는 생기지만 알아보기 어렵습니다.',
      takeaway: '`a = 5000`보다 `price = 5000`처럼 이름만 보고 뜻이 보이게 짓습니다.',
      captions: ['total_price · 규칙과 약속을 모두 지킴', '1st_place · 숫자로 시작 → SyntaxError', 'a · 실행은 되지만 무엇이 들었는지 모름'],
      picture: beat => [<NamedBox key={0} name="total_price" value="14000" kind="ok" />, <NamedBox key={1} name="1st_place" kind="error" />, <NamedBox key={2} name="a" value="5000" kind="avoid" />][beat] },
    { title: '커널', definition: '**커널**(kernel)은 노트북의 코드를 실제로 실행하고, 실행 중에 만든 변수를 기억하는 프로그램입니다. 실행한 셀의 변수만 기억하고, `Restart` 하면 기억이 모두 비워집니다.',
      guide: '노트북 뒤에 앉은 통역사와 같습니다. 통역사는 들은 말만 기억합니다. 화면에 지난 결과가 남아 있어도, 통역사가 바뀌면(Restart) 처음부터 다시 말해 줘야 합니다.',
      takeaway: '`NameError`가 나면 철자부터 비교하고, 위 셀을 실행했는지 확인합니다.',
      captions: ['커널은 실행한 셀의 상자만 기억합니다', 'usr_name을 부르면 → 없는 이름 · NameError', 'Restart 하면 기억이 비어 다시 NameError'],
      picture: beat => beat === 2 ? <KernelShelf boxes={[]} call="user_name" beat={1} /> : <KernelShelf boxes={[{ name: 'user_name', value: '"은석"' }]} call={beat === 0 ? 'user_name' : 'usr_name'} found={beat === 0} beat={beat === 0 ? 0 : 1} /> },
  ],
  [
    { title: '자료형', definition: '**자료형**(data type)은 값의 종류와, 그 값으로 할 수 있는 연산을 정해 둔 분류입니다. 파이썬은 모든 값에 자료형을 붙여 관리하고, 자료형에 따라 같은 `+`도 다르게 처리합니다.',
      guide: '냉장고에 냉동실, 냉장실, 야채칸이 따로 있는 것과 같습니다. 칸마다 다루는 법이 다르듯, 숫자는 더하고 글자는 이어 붙입니다.',
      takeaway: '금액처럼 보여도 따옴표 안에 있으면 글자입니다.',
      captions: ['4500과 "4500" · 모양이 닮았습니다', '따옴표 없음 → int', '따옴표 있음 → str', '4500 + 5000 → 9500', '"4500" + "5000" → "45005000"'],
      picture: beat => <KindsPicture beat={beat} /> },
    { title: '기본 자료형', definition: '파이썬의 기본 자료형은 `int`(정수, 소수 부분이 없는 수), `float`(실수, 소수점을 쓰는 수), `str`(문자열, 따옴표로 감싼 글자), `bool`(불리언, `True`와 `False` 두 값)입니다.',
      guide: '`int`는 개수 세기, `float`는 저울 눈금, `str`은 글자가 줄지어 선 기차, `bool`은 켜짐·꺼짐 스위치로 떠올리면 됩니다.',
      takeaway: '`True`·`False`는 따옴표 없이 첫 글자를 대문자로 씁니다.',
      captions: ['기본 자료형은 네 가지입니다', 'int · 3', 'float · 4.5', 'str · "아메리카노"', 'bool · False'],
      picture: beat => <FourTypes beat={beat} /> },
    { title: '함수와 호출', definition: '**함수**(function)는 특정 작업을 하도록 미리 만들어 이름을 붙여 둔 코드 묶음입니다. **호출**은 `이름(값)`처럼 함수를 실행하는 것이며, 함수는 일을 마치면 결과값을 **돌려줍니다**(반환).',
      guide: '식당 주문서와 같습니다. 메뉴 이름(함수 이름)에 재료(괄호 안 값)를 적어 내면 주방이 요리(돌려준 값)를 내줍니다.',
      takeaway: '`print(type(4500))`은 안쪽 `type()`부터 실행합니다.',
      captions: ['주문서 type(4500)을 냅니다', "주방이 <class 'int'>를 돌려줍니다", 'print()가 그 결과를 화면에 보여 줍니다'],
      picture: beat => <div className="v2-order"><OrderTicket step={beat} />
        <p className="call-code"><span className="call-outer" data-on={beat === 2}>print(<span className="call-inner" data-on={beat < 2}>type(4500)</span>)</span></p></div> },
    { title: '리터럴', definition: '**리터럴**(literal)은 코드에 직접 적은 값입니다. 따옴표, 소수점, 대문자 `True`처럼 적는 모양이 그 값의 자료형을 정합니다.',
      guide: '같은 3이라도 블록으로 적으면 숫자, 글자 칸에 적으면 글자입니다. 화면에 보이는 모양이 닮아도 담긴 그릇이 다릅니다.',
      takeaway: '모양만으로 판단하지 말고 `type()`으로 확인합니다.',
      captions: ['3 → int', '3.0 → float · 같은 크기, 다른 종류', 'True → bool', '"True" → str · 글자 네 개'],
      picture: beat => <Row gap="wide">{[<Num key={0} value="3" />, <Num key={1} value="3.0" kind="float" />, <Bool key={2} value />, <Letters key={3} text="True" />].slice(0, beat + 1)}</Row> },
    { title: '연산자', definition: '**연산자**(operator)는 값 사이에 놓여 계산이나 처리를 지시하는 기호입니다(`+`, `-`, `*`, `/`). 같은 연산자라도 양쪽 값의 자료형에 따라 하는 일이 달라집니다.',
      guide: '같은 “합치기”라도 블록은 쌓아서 합치고, 글자 기차는 칸을 이어 붙입니다. 블록과 기차를 합치라고 하면 어느 쪽인지 정할 수 없습니다.',
      takeaway: '`TypeError`는 자료형(Type)이 맞지 않는다는 에러입니다.',
      captions: ['3 + 7 → 10 · 더하기', '"3" + "7" → "37" · 이어 붙이기', '"3" * 3 → "333" · 반복하기', '"3" + 7 → TypeError'],
      picture: beat => <PlusPicture pick={beat} done /> },
    { title: '연산 결과의 자료형', definition: '연산의 결과도 자료형을 가집니다. 나누기 `/`의 결과는 항상 `float`, `int`와 `float`를 섞은 계산도 `float`, 비교 `>`·`==`의 결과는 `bool`입니다.',
      guide: '저울에 올리면 딱 나누어떨어져도 눈금(소수점)으로 읽고, 질문을 하면 예·아니오 스위치로 답이 나옵니다.',
      takeaway: '`==`는 “같은가?” 묻는 기호, `=`는 담는 기호입니다.',
      captions: ['결과에도 종류가 있습니다', '10 / 2 → 5.0', '5000 * 0.1 → 500.0', '3 > 2 → True', '3 == 4 → False'],
      picture: beat => <DividePicture beat={beat} /> },
  ],
  [
    { title: '문자열', definition: '**문자열**(string)은 글자를 순서대로 이어 놓은 자료입니다. 파이썬에서는 글자를 따옴표로 감싸 만들고, 따옴표는 시작과 끝 표시일 뿐 출력에는 나오지 않습니다.',
      guide: '글자가 한 칸에 하나씩 탄 기차와 같습니다. 따옴표는 기차의 앞뒤 끝을 표시하는 연결 고리입니다.',
      takeaway: '작은따옴표·큰따옴표 모두 쓰고, 세 개짜리는 여러 줄을 담습니다.',
      captions: ['"누리 카페" · 따옴표로 감쌉니다', '글자 다섯 칸 · 띄어쓰기도 한 칸', 'print → 누리 카페 · 따옴표는 안 나옴'],
      picture: beat => <Row gap="wide"><Letters text="누리 카페" quote={beat !== 1} mark={beat === 1 ? () => 'look' : undefined} />{beat >= 2 && <><To /><Printout lines={['누리 카페']} /></>}</Row> },
    { title: '인덱스', definition: '**인덱스**(index)는 순서가 있는 자료에서 각 요소의 위치를 나타내는 번호입니다. 파이썬은 **0부터** 세고, 음수 `-1`은 뒤에서 첫 번째입니다.',
      guide: '기차 칸마다 번호가 붙어 있고, 번호를 부르면 그 칸의 글자가 내립니다. 맨 앞 칸이 0번입니다.',
      takeaway: '첫 칸은 0번, 마지막 칸은 길이보다 1 작은 번호입니다.',
      captions: ['"아메리카노" · 칸마다 번호', '[0] → 아', '[4] → 노 · 마지막 칸', '[-1] → 노 · 뒤에서 첫 칸'],
      picture: beat => <Train chars={['아', '메', '리', '카', '노']} lit={index => beat === 1 ? index === 0 : beat >= 2 ? index === 4 : false} /> },
    { title: '슬라이싱', definition: '**슬라이싱**(slicing)은 순서가 있는 자료에서 범위를 정해 일부를 잘라 꺼내는 것입니다. `[시작:끝]`은 시작 번호부터 **끝 번호 앞까지** 가져옵니다.',
      guide: '글자 사이에 칼집 번호를 매기고 두 칼집 사이를 잘라 냅니다. 5번과 7번 칼집 사이에는 글자 두 개가 있습니다.',
      takeaway: '자른 글자 수 = 끝 − 시작',
      captions: ['글자 사이에 칼집 번호를 매깁니다', '[0:4] → "2026"', '[5:7] → "09"', '[8:10] → "25"'],
      picture: beat => <Cuts text="2026-09-25" from={[0, 0, 5, 8][beat]} to={[0, 4, 7, 10][beat]} on={beat > 0} /> },
    { title: 'f-string', definition: '**f-string**은 문자열 안에 변수나 계산식의 값을 바로 넣어 문장을 만드는 파이썬 문법입니다. 따옴표 앞에 `f`를 붙이고 `{ }` 안에 변수나 식을 넣습니다.',
      guide: '“___ ___잔 = ___원”처럼 빈칸이 있는 양식에 값을 채워 넣는 것과 같습니다. 따옴표 앞 `f`가 “이건 양식”이라는 표시입니다.',
      takeaway: '`f`를 빼면 에러 없이 중괄호가 그대로 출력됩니다.',
      captions: ['빈칸이 있는 양식을 준비합니다', '빈칸에 변수 값이 채워집니다', '아메리카노 2잔 = 9000원'],
      picture: beat => <div className="v2-stack"><FormLine blanks={[{ code: '{item_name}', value: '아메리카노' }, { code: '{qty}', value: '2' }, { code: '{price * qty}', value: '9000' }]} filled={beat >= 1} />
        {beat >= 2 && <Printout lines={['아메리카노 2잔 = 9000원']} />}</div> },
    { title: '메서드', definition: '**메서드**(method)는 특정 자료에 딸린 함수입니다. 값 뒤에 `.`을 찍어 부르며, 그 값을 대상으로 일합니다. `strip()`은 앞뒤 공백, `replace(A, B)`는 A를 B로 바꿉니다.',
      guide: '값에 달린 기능 버튼을 누르는 것과 같습니다. 점으로 이으면 왼쪽 결과에 다음 버튼을 누릅니다.',
      takeaway: '다듬기는 모양을 바꾸고, 종류(str)는 바꾸지 않습니다.',
      captions: ['처음 값 " 10,000원 "', '.strip() → "10,000원"', '.replace(",", "") → "10000원"', '.replace("원", "") → "10000"'],
      picture: beat => <ValueButtons buttons={['strip()', 'replace()', 'split()', 'lower()']} pressed={[-1, 0, 1, 1][beat]} screen={[' 10,000원 ', '10,000원', '10000원', '10000'][beat].replaceAll(' ', '␣')} /> },
    { title: '불변', definition: '**불변**(immutable)은 한 번 만든 값을 그 자리에서 바꿀 수 없는 성질입니다. 문자열은 불변이라 메서드는 다듬은 **새 문자열을 돌려줄 뿐** 원본을 바꾸지 않습니다.',
      guide: '원본 사진에 필터를 적용하면 새 사진이 만들어지고 원본은 그대로 있습니다. 새 사진을 남기려면 따로 저장해야 합니다.',
      takeaway: '다듬은 결과를 남기려면 변수에 담습니다.',
      captions: ['원본 raw_amount = " 10,000원 "', '.strip()이 새 문자열을 돌려줍니다', '새 상자에 담아야 남습니다 · 원본은 그대로'],
      picture: beat => <Row gap="wide"><VarBox name="raw_amount" value='" 10,000원 "' kind="원본" />{beat >= 1 && <To label=".strip()" />}{beat === 1 && <Letters text="10,000원" mark={() => 'new'} />}{beat >= 2 && <VarBox name="trimmed_amount" value='"10,000원"' kind="새 문자열" on />}</Row> },
  ],
  [
    { title: 'TypeError', definition: '**TypeError**는 값의 자료형으로는 할 수 없는 연산을 시켰을 때 나는 에러입니다. 문자열에 정수를 `+`로 더하면 이어 붙일지 더할지 정할 수 없어 멈춥니다.',
      guide: '글자 기차에 숫자 블록을 연결하라고 하면 연결 고리 모양이 달라 붙지 않습니다.',
      takeaway: '모양이 숫자여도 문자열이면 계산할 수 없습니다.',
      captions: ['"10000"과 500 · 둘 다 숫자처럼 보입니다', '왼쪽은 str', '오른쪽은 int', '+ → TypeError'],
      picture: beat => <TextPlusNumber beat={beat} /> },
    { title: '형변환', definition: '**형변환**(type conversion)은 값을 다른 자료형으로 바꾸는 것입니다. `int(값)`은 값을 정수로 바꾼 **새 값**을 돌려주고, 원래 변수는 그대로 남습니다.',
      guide: '컵에 든 음료를 병으로 옮겨 담는 것과 같습니다. 내용은 같지만 그릇이 바뀌고, 원래 컵도 남아 있습니다.',
      takeaway: '`amount = int(amount_text)` 뒤에도 `amount_text`는 문자열입니다.',
      captions: ['컵 amount_text에 "10000"이 있습니다', 'int()가 병 amount에 10000을 옮겨 담습니다'],
      picture: beat => <CupToBottle text="10000" step={beat} /> },
    { title: 'input()', definition: '**input()**은 실행 중에 키보드로 값을 받아 **항상 문자열**로 돌려주는 함수입니다. 숫자처럼 입력해도 `"2"`입니다.',
      guide: '주문서 빈칸에 손님이 손글씨로 숫자를 적어 냅니다. 계산기에 넣으려면 그 글씨를 숫자로 읽어 옮겨야 합니다.',
      takeaway: '입력값은 글자로 들어오고, `int()`로 바꿔 계산합니다.',
      captions: ['입력 칸에 2를 넣습니다', 'qty_text에는 글자 "2"가 담깁니다', 'int()로 바꾸면 qty는 정수 2'],
      picture: beat => <Row gap="wide"><span className="v2-input-box">몇 잔인가요? <b>2</b></span>{beat >= 1 && <VarBox name="qty_text" value='"2"' kind="str" on={beat === 1} />}{beat >= 2 && <><To label="int()" /><VarBox name="qty" value="2" kind="int" on /></>}</Row> },
    { title: '변환 함수', definition: '자료형 이름을 함수처럼 쓰면 그 종류로 바꾼 값을 돌려줍니다. `int()`는 정수, `float()`는 실수, `str()`은 문자열로 바꿉니다.',
      guide: '같은 내용을 목적에 맞는 그릇으로 옮겨 담습니다. 계산할 때는 숫자 그릇, 문장에 붙일 때는 글자 그릇입니다.',
      takeaway: '계산할 값은 숫자로, 문장에 넣을 값은 f-string으로 끼웁니다.',
      captions: ['세 가지 변환 함수', 'int("25") → 25', 'float("3.5") → 3.5', 'str(100) → "100"'],
      picture: beat => <ConvertPicture beat={beat} /> },
    { title: 'ValueError', definition: '**ValueError**는 함수에 준 값의 자료형은 맞지만, 그 내용을 해석할 수 없을 때 나는 에러입니다. `int("두잔")`은 문자열이지만 정수로 읽을 수 없습니다.',
      guide: '병으로 옮기려는데 컵에 든 것이 음료가 아니면 옮겨 담을 수 없습니다.',
      takeaway: '`TypeError`는 종류가 안 맞음, `ValueError`는 값을 읽을 수 없음입니다.',
      captions: ['컵에 "두잔"이 있습니다', 'int()가 정수로 읽지 못합니다 → ValueError'],
      picture: beat => <CupToBottle text="두잔" step={beat} failed={beat >= 1} names={['qty_text', 'qty']} /> },
  ],
  [
    undefined,
    { title: '입력받는 프로그램', definition: '**입력받는 프로그램**은 실행할 때마다 사용자가 넣은 값으로 결과를 만드는 프로그램입니다. 값을 코드에 고정하지 않으므로, 코드를 고치지 않고도 다른 결과를 얻습니다.',
      guide: '매번 새로 쓰는 영수증이 아니라, 수량 칸만 채우면 나머지가 계산되는 영수증 양식입니다.',
      takeaway: '입력 → 바꾸기 → 계산 → 출력 순서로 실행됩니다.',
      captions: ['입력 · 수량 "2"를 받습니다', '바꾸기 · int("2") → 2', '계산 · 4500×2 + 5000 → 14000', '출력 · 영수증'],
      picture: beat => <div className="v2-stack"><Stations active={beat} done={beat + 1} />
        {beat === 0 ? <Letters text="2" label={<code>americano_qty</code>} /> : beat === 1 ? <CupToBottle text="2" step={1} names={['입력값', '수량']} />
          : beat === 2 ? <Row><Num value="9000" /><span className="v2-op">+</span><Num value="5000" /><To /><Num value="14000" state="new" /></Row> : <Slip lines={receiptLines(2, 0)} on />}</div> },
    { title: '자료와 처리 규칙', definition: '**자료**(data)는 프로그램이 다루는 값이고, **처리 규칙**은 그 값으로 무엇을 어떻게 계산할지 정한 코드입니다. 수량은 자료, “환불을 뺀다”는 처리 규칙입니다.',
      guide: '같은 계산기에 숫자(자료)를 바꿔 넣으면 결과가 바뀌고, 계산 방법(규칙)을 바꿔도 결과가 바뀝니다.',
      takeaway: '같은 변수를 출력과 계산에 쓰면 한 곳만 바꿔도 영수증 전체가 맞습니다.',
      captions: ['2잔 · 환불 0 → 14000', '3잔 · 환불 0 → 18500', '3잔 · 환불 5000 → 13500'],
      picture: beat => <Slip lines={receiptLines(beat === 0 ? 2 : 3, beat === 2 ? 5000 : 0)} on /> },
    { title: '버림', definition: '`int()`로 실수를 정수로 바꾸면 소수 부분을 **버립니다**(truncation). 반올림이 아니므로 `int(3.9)`는 `3`입니다.',
      guide: '자로 길이를 재고 센티미터 아래 눈금을 그냥 떼어 내는 것과 같습니다. 가까운 쪽으로 올리지 않습니다.',
      takeaway: '`.0`을 없애는 것과 금액 반올림 규칙을 정하는 것은 다른 일입니다.',
      captions: ['소수가 섞인 계산', '9000 * 0.1 → 900.0', 'int(900.0) → 900', 'int(3.9) → 3 · 버림'],
      picture: beat => <CutDecimal beat={beat} /> },
    { title: '트레이스백', definition: '**트레이스백**(traceback)은 에러가 났을 때 파이썬이 보여 주는 실행 경로 보고서입니다. 멈춘 줄을 알려 주지만, 실수한 줄은 그보다 위에 있을 수 있습니다.',
      guide: '택배가 잘못 왔을 때 배송 기록을 거꾸로 따라가면 어디서 주소가 잘못 적혔는지 찾을 수 있습니다.',
      takeaway: '에러 줄의 값이 어디서 만들어졌는지 거슬러 올라갑니다.',
      captions: ['8줄 · 입력은 "2" (str)', '9줄 · int() 줄을 지움', '11줄 · 곱셈은 글자 반복으로 지나감', '13줄 · 합산에서 TypeError로 멈춤'],
      picture: beat => <ValueTrack rows={dropTrack} shown={beat + 1} /> },
    undefined,
    { title: '네 칸 복습', definition: '이번 강의의 네 칸은 ① **변수**(값을 이름에 담기) ② **자료형**(값의 종류) ③ **문자열 다루기**(자르기·끼우기·다듬기) ④ **형변환**(종류 바꾸기)입니다. 한 줄에 여러 칸이 함께 쓰이기도 합니다.',
      guide: '지출 기록지 한 장을 줄마다 채운다고 생각하면, 칸마다 어떤 도구를 썼는지 보입니다.',
      takeaway: '같은 자료를 변수로 기억하고, 알맞은 종류로 바꾼 뒤 계산하고 출력합니다.',
      captions: ['날짜 · ①', '분류 · ①', '금액 원본 · ①②', '다듬은 금액 · ①③', '정수 금액 · ①④', '환불 · ①②', '출력 · ③'],
      picture: beat => <ExpenseSlip beat={beat + 1} broken={false} /> },
  ],
]

/* Each chapter opens with its teacher picture (`openers02`), then the concept demo, then the examples. 2-5's first scene
   has no demo: its opener leads straight to the practice guide. */
export function chapterTwoIntros(index: number, scenes: readonly ChapterScene[]) {
  return concepts[index].map((concept, step) => {
    const opener = step === 0 ? openers02[index] : undefined
    if (!concept) return opener && { opener, guide: scenes[step] }
    return {
      opener,
      content: <FitScene key={step} min={0.7} probe>
        <ConceptDemo concept={{ ...concept, picture: beat => <div className="op-concept">{concept.picture(beat)}</div> }} />
      </FitScene>,
      guide: { title: scenes[step].title, paragraphs: [concept.guide], takeaway: concept.takeaway },
    }
  })
}
