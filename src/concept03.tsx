import type { ChapterScene } from './IntroLesson'
import { FitScene } from './flow'
import { ConceptDemo, type Concept } from './conceptDemo'
import { openers03 } from './openers03'
import { Bag, BoxScale, FlipSwitch, Gatekeepers, HeightBar, PiggyBank } from './illustrations03'
import { CupToBottle } from './illustrations'
import { CalcTree, CompareLetters, EmailLetters, Letters, Pipeline, PowerPicture, ScanLetters, ShareOut, StockPicture, TypesPicture, type Tree } from './pictures03'

/* Lecture 03 · one concept demonstration before every scene (2026-12-16, lecture 13 rule).
   The demo plays once: definition of the term, then a picture that changes beat by beat with a
   one-line caption. No demo for 3-6 실습 안내 and AI와 확인하기, which are guides themselves. */

const op = (sign: string, l: Tree, r: Tree, v: string): Tree => ({ op: sign, l, r, v })
const t = (text: string, sub?: string): Tree => ({ t: text, sub })

const receiptTree = [op('-', op('+', op('*', t('4500', '아메리카노'), t('2', '잔'), '9000'), op('*', t('5000', '카페라테'), t('1', '잔'), '5000'), '14000'), t('0', '환불'), '14000')]
const orderTree = [op('-', t('10'), op('*', t('2'), t('3'), '6'), '4')]
const twoQuestions = [op('==', t('"식비"', 'category'), t('"식비"'), 'True'), op('>=', t('14000', 'total'), t('15000'), 'False')]
const fullQuestion = [op('and', op('>=', t('19', 'age'), t('19'), 'True'), op('<=', t('19', 'age'), t('65'), 'True'), 'True')]
const classifyTree = [op('and', op('==', t('"교통비"', 'category'), t('"식비"'), 'False'), op('>=', t('18500', 'total'), t('15000'), 'True'), 'False')]

function Boundary({ beat }: { beat: number }) {
  const totals = [14999, 15000, 15001]
  return <div className="op-boundary-demo">
    <span className="op-question">total &gt;= 15000</span>
    <ol>{totals.map((total, index) => <li key={total} data-value={index < beat ? String(total >= 15000) : undefined}>
      <b>{total.toLocaleString('ko-KR')}</b><span>{index < beat ? (total >= 15000 ? 'True' : 'False') : '?'}</span>
    </li>)}</ol>
  </div>
}

function Predict({ beat }: { beat: number }) {
  const cards = [['예상', '14,000원?'], ['실행', '14000'], ['비교', '맞음 ✓']]
  return <ol className="op-predict">{cards.map(([name, value], index) => <li key={name} data-on={index <= beat || undefined}>
    <span>{name}</span><b>{index <= beat ? value : ''}</b>
  </li>)}</ol>
}

function Reuse({ beat }: { beat: number }) {
  return <div className="op-reuse">
    <Pipeline active={beat + 1} done={beat + 1} />
    <span className="op-question" data-value="True">total = 14000</span>
    {beat === 1 && <Gatekeepers kind="and" on={-1} first second={false} result={false} />}
    {beat === 2 && <ShareOut amount="14,000원" people={3} shared each="4,666원" left="2원" />}
    {beat === 0 && <PiggyBank on={3} value={14000} />}
  </div>
}

function SplitZero({ beat }: { beat: number }) {
  return <div className="op-split">
    <span className="op-question" data-value={beat >= 1 ? 'False' : undefined}>can_split = 0 &gt; 0 → {beat >= 1 ? 'False' : '?'}</span>
    <ShareOut amount="14,000원" people={0} op="//" shared={beat >= 2} />
  </div>
}

const concepts: readonly (readonly (Concept | undefined)[])[] = [
  [
    { title: '산술 연산자', definition: '**산술 연산자**는 `+`, `-`, `*`, `/`처럼 숫자 값으로 계산해서 새 숫자 값을 만드는 기호입니다.',
      guide: '계산기 버튼과 같습니다. 값 두 개 사이에 기호를 놓으면 파이썬이 계산해 값 하나로 바꿉니다. 영수증 식은 안쪽 계산부터 값 하나로 접혀 올라갑니다.',
      takeaway: '식은 계산이 끝날 때마다 값 하나로 줄어듭니다.',
      captions: ['메뉴 가격과 잔 수를 준비합니다', '4500 * 2 → 9000', '5000 * 1 → 5000', '9000 + 5000 → 14000', '14000 - 0 → 14000 · 합계'],
      picture: beat => <CalcTree trees={receiptTree} folded={beat} label="영수증 합계 계산 나무" /> },
    { title: '몫과 나머지', definition: '`//`는 나눈 **몫**(정수 부분)을, `%`는 나누고 **남은 값**을 구하는 산술 연산자입니다.',
      guide: '피자 7조각을 3명에게 똑같이 나눠 줍니다. 한 사람이 받는 2조각이 몫이고, 나눠 주지 못하고 남은 1조각이 나머지입니다.',
      takeaway: '`7 // 3`은 2, `7 % 3`은 1입니다.',
      captions: ['피자 7조각을 3명에게 나눕니다', '// · 한 사람에 2조각씩 (몫)', '% · 1조각이 남습니다 (나머지)'],
      picture: beat => <ShareOut amount="피자 7조각" people={3} shared={beat >= 1} showLeft={beat >= 2} each="2조각" left="1조각" /> },
    { title: '연산 순서', definition: '**연산 순서**는 한 식에 연산자가 여러 개일 때 먼저 계산하는 차례입니다. `*`·`/`가 `+`·`-`보다 먼저이고, 괄호 안이 가장 먼저입니다.',
      guide: '수학 시간의 계산 순서와 같습니다. 나무 그림에서 아래쪽에 있는 계산이 먼저 값으로 바뀌고, 그 값을 위쪽 계산이 받아 씁니다.',
      takeaway: '괄호를 넣으면 먼저 계산할 부분을 직접 정할 수 있습니다.',
      captions: ['10 - 2 * 3 · 곱하기가 아래에 있습니다', '2 * 3 → 6 · 곱하기 먼저', '10 - 6 → 4'],
      picture: beat => <CalcTree trees={orderTree} folded={beat} label="10 - 2 * 3 계산 나무" /> },
    { title: '거듭제곱', definition: '`**`는 같은 수를 여러 번 곱하는 **거듭제곱** 연산자입니다. `2 ** 3`은 2를 세 번 곱합니다.',
      guide: '종이를 반으로 접을 때마다 두 배가 되는 것과 같습니다. 2를 세 번 곱하면 8이고, 10을 여섯 번 곱하면 0이 여섯 개 붙은 백만입니다.',
      takeaway: '`2 ** 3`은 8, `10 ** 6`은 1000000입니다.',
      captions: ['2 ** 3 과 10 ** 6', '2 × 2 × 2 → 8', '10을 6번 곱하면 → 1000000'],
      picture: beat => <PowerPicture beat={beat} /> },
    { title: 'ZeroDivisionError', definition: '**ZeroDivisionError**는 `/`, `//`, `%`에서 0으로 나누려고 할 때 파이썬이 실행을 멈추며 내는 에러입니다.',
      guide: '14,000원을 0명에게 나눠 주라는 말과 같습니다. 받을 사람이 없으니 한 사람 몫을 정할 수 없고, 파이썬은 그 줄에서 멈춥니다.',
      takeaway: '나누는 값이 0인지 먼저 확인합니다.',
      captions: ['14,000원을 0명에게 나누면?', '받을 사람이 없어 멈춥니다 · ZeroDivisionError'],
      picture: beat => <ShareOut amount="14,000원" people={0} op="//" shared={beat >= 1} /> },
  ],
  [
    { title: '복합 대입 연산자', definition: '**복합 대입 연산자**(`+=`, `-=` 등)는 변수의 지금 값에 계산을 적용하고, 결과를 같은 변수에 다시 담습니다.',
      guide: '저금통과 같습니다. 저금통 total에 9,000원이 있을 때 5,000원을 넣으면, 저금통 하나에 14,000원이 들어 있게 됩니다.',
      takeaway: '`total += 5000`은 `total = total + 5000`과 같습니다.',
      captions: ['저금통 total · 지금 9,000원', 'total += 5000 · 5,000원을 넣습니다', '같은 저금통에 14,000원'],
      picture: beat => <PiggyBank key={beat} on={beat === 0 ? 3 : 1} value={beat >= 1 ? 14000 : 9000} drop={beat === 1 ? 'in' : undefined} /> },
    { title: '-=', definition: '`-=`는 변수의 지금 값에서 빼고, 그 결과를 같은 변수에 다시 담는 복합 대입 연산자입니다.',
      guide: '저금통에서 돈을 꺼내는 것과 같습니다. 합계 18,500원에서 환불 5,000원을 꺼내면 저금통에는 13,500원이 남습니다.',
      takeaway: '환불은 합계에서 `-=`로 뺍니다.',
      captions: ['저금통 total · 18,500원', 'total -= 5000 · 5,000원을 꺼냅니다', '남은 돈 13,500원'],
      picture: beat => <PiggyBank key={beat} on={beat === 0 ? 3 : 2} value={beat >= 1 ? 13500 : 18500} drop={beat === 1 ? 'out' : undefined} /> },
    { title: '=+는 다른 뜻', definition: '`total =+ 5000`은 `total = +5000`으로 읽힙니다. 더하기가 아니라 **양수 5000을 새로 담는 대입**입니다.',
      guide: '저금통에 돈을 넣는 대신, 저금통을 비우고 5,000원만 다시 넣는 것과 같습니다. 에러가 나지 않아서 알아채기 어렵습니다.',
      takeaway: '기호 순서는 `+=`입니다. `=+`는 지금 값을 버립니다.',
      captions: ['저금통 total · 9,000원', 'total =+ 5000 · 9,000원은 사라지고', '5,000원만 남습니다'],
      picture: beat => <PiggyBank key={beat} on={beat === 0 ? 3 : 0} value={beat >= 1 ? 5000 : 9000} old={beat >= 1 ? 9000 : undefined} /> },
    { title: '자료형마다 다른 +=', definition: '복합 대입도 **값의 자료형**에 따라 하는 일이 다릅니다. 정수는 계산하고, 문자열 `+=`는 글자를 뒤에 이어 붙입니다.',
      guide: '선반의 상자는 하나 꺼내면 개수가 줄고, 기차는 칸을 이어 붙이면 길어집니다. 강의 02의 `+` 규칙이 그대로 적용됩니다.',
      takeaway: '자료형을 먼저 보고 어떤 계산인지 읽습니다.',
      captions: ['stock = 10 · 상자 10개', 'stock -= 1 · 9개', 'message += "하세요" · 글자를 이어 붙임'],
      picture: beat => beat < 2 ? <StockPicture pick={0} beat={beat} /> : <StockPicture pick={1} beat={1} /> },
  ],
  [
    { title: '비교 연산자', definition: '**비교 연산자**(`>=`, `<`, `==` 등)는 두 값을 비교해 `True` 또는 `False`를 돌려줍니다. 이 값의 자료형은 `bool`입니다.',
      guide: '놀이기구 앞의 키 재기 막대와 같습니다. 기준선에 키를 대 보고 통과(`True`)인지 아닌지(`False`)만 답합니다.',
      takeaway: '비교의 결과는 숫자가 아니라 `True`·`False`입니다.',
      captions: ['기준선 15,000원', '합계 14,000원을 대 봅니다', '14000 >= 15000 → False'],
      picture: beat => <HeightBar on={beat === 0 ? 0 : beat === 1 ? 1 : 2} value={beat >= 1 ? 14000 : 0} answer={beat >= 2 ? false : undefined} /> },
    { title: '경계값', definition: '**경계값**은 기준과 같거나 바로 옆에 있는 값입니다. `>=`·`<=`는 기준을 포함하고, `>`·`<`는 포함하지 않습니다.',
      guide: '“15,000원 이상”과 “15,000원 초과”는 딱 15,000원에서만 답이 다릅니다. 그래서 기준 바로 아래·같은 값·바로 위를 하나씩 넣어 봅니다.',
      takeaway: '기준과 같은 값을 넣어 보면 기호의 차이가 보입니다.',
      captions: ['세 값을 하나씩 넣어 봅니다', '14,999 → False', '15,000 → True · 기준 포함', '15,001 → True'],
      picture: beat => <Boundary beat={beat} /> },
    { title: '=와 ==', definition: '`=`는 오른쪽 값을 변수에 **담는** 대입이고, `==`는 두 값이 같은지 **묻는** 비교 연산자입니다.',
      guide: '`=`는 상자에 물건을 넣는 일, `==`는 저울에 두 물건을 올려 무게가 같은지 보는 일입니다. 저울은 물건을 바꾸지 않습니다.',
      takeaway: '`=` 하나는 담기, `==` 둘은 묻기입니다.',
      captions: ['total = 15000 · 상자에 담기', 'total == 15000 · 저울에 올려 묻기', '같으면 True'],
      picture: beat => <BoxScale on={beat === 0 ? 0 : beat === 1 ? 1 : 2} left={beat >= 1 ? '15000' : '?'} right="15000" answer={beat >= 2 ? true : undefined} /> },
    { title: '문자열과 정수', definition: '`"15000"`은 **문자열**(`str`), `15000`은 **정수**(`int`)입니다. 모양이 같아도 자료형이 다르면 같은 값이 아닙니다.',
      guide: '글자 칸이 이어진 기차와 숫자 하나가 적힌 블록을 비교하는 것과 같습니다. `int()`로 기차를 숫자 블록으로 바꾸면 비교할 수 있습니다.',
      takeaway: '비교하기 전에 두 값의 자료형을 맞춥니다.',
      captions: ['글자 줄 "15000"과 정수 15000', '== → False · 자료형이 다름', 'int("15000") → 15000 · 이제 True'],
      picture: beat => beat < 2 ? <TypesPicture pick={0} beat={beat} /> : <TypesPicture pick={2} beat={2} /> },
    { title: '문자열 비교', definition: '문자열의 `==`는 **글자 하나하나가 모두 같은지** 묻습니다. 대문자와 소문자는 다른 글자입니다.',
      guide: '두 기차를 나란히 세우고 칸마다 같은 글자인지 봅니다. 한 칸이라도 다르면 `False`입니다. `lower()`로 소문자로 맞추면 다시 비교할 수 있습니다.',
      takeaway: '`==`는 전체가 글자 하나까지 같은지 묻습니다.',
      captions: ['저장된 이메일과 입력한 이메일', '대문자 칸이 달라서 False', 'lower()로 소문자로 맞추면 True'],
      picture: beat => <CompareLetters left="nuri@example.com" right={beat >= 2 ? 'nuri@example.com' : 'Nuri@Example.COM'} compared={beat >= 1} /> },
  ],
  [
    { title: '질문 두 개', definition: '규칙 하나에 질문이 여러 개 들어 있으면, 비교식을 **하나씩** 계산해 각각의 `True`·`False`를 먼저 구합니다.',
      guide: '“식비이면서 15,000원 이상인가?”는 질문이 두 개입니다. 두 답을 따로 알아야 묶었을 때의 답도 설명할 수 있습니다.',
      takeaway: '묶기 전에 각 질문의 답을 먼저 구합니다.',
      captions: ['질문 두 개를 따로 세웁니다', '식비인가? → True', '15,000원 이상인가? → False'],
      picture: beat => <CalcTree trees={twoQuestions} folded={beat} label="질문 두 개" /> },
    { title: 'and와 or', definition: '`and`는 두 답이 **모두** `True`일 때만 `True`, `or`는 **하나라도** `True`면 `True`인 논리 연산자입니다.',
      guide: '`and`는 문지기 두 명을 차례로 모두 통과해야 하는 길이고, `or`는 문지기가 지키는 길 두 개 중 하나만 열려도 되는 길입니다.',
      takeaway: '`True and False`는 False, `True or False`는 True입니다.',
      captions: ['and · 문지기 두 명 모두 통과해야 함 → False', 'or · 길 하나만 열려도 됨 → True'],
      picture: beat => <Gatekeepers key={beat} kind={beat === 0 ? 'and' : 'or'} on={2} first second={false} result={beat === 1} /> },
    { title: 'not', definition: '`not`은 `True`를 `False`로, `False`를 `True`로 **뒤집는** 논리 연산자입니다.',
      guide: '스위치를 한 번 누르면 켜짐과 꺼짐이 바뀌는 것과 같습니다. “환불이 없나?”는 “환불이 있나?”의 답을 뒤집어 구합니다.',
      takeaway: '`not True`는 False입니다.',
      captions: ['has_refund · True', 'not has_refund → False'],
      picture: beat => <FlipSwitch on={beat === 0 ? 0 : 1} value flipped={beat >= 1} /> },
    { title: '같은 규칙, 다른 질문', definition: '비교와 논리 연산자는 **다른 규칙**에도 그대로 씁니다. `age >= 19 and is_login`처럼 질문만 바뀝니다.',
      guide: '문지기 두 명은 그대로 두고, 첫째는 나이를, 둘째는 로그인 여부를 묻게 바꾼 것입니다.',
      takeaway: '어느 문지기의 답이 바뀌었는지 먼저 봅니다.',
      captions: ['19세 · 로그인 → 둘 다 통과 → True', '19세 · 로그아웃 → 둘째에서 막힘 → False'],
      picture: beat => <Gatekeepers key={beat} kind="and" on={-1} labels={['19세 이상?', '로그인?']} first second={beat === 0} result={beat === 0} /> },
    { title: '완전한 비교식', definition: '`and`, `or`의 양쪽은 각각 **완전한 비교식**이어야 합니다. `age >= 19 and age <= 65`처럼 왼쪽 값을 다시 씁니다.',
      guide: '문지기마다 질문 카드가 한 장씩 필요합니다. 카드에 `<= 65`만 적혀 있으면 무엇을 비교할지 몰라 SyntaxError가 납니다.',
      takeaway: '`and` 양쪽에 값과 기호를 모두 씁니다.',
      captions: ['age >= 19 와 age <= 65', '첫 비교 → True', '둘째 비교 → True', 'and로 묶기 → True'],
      picture: beat => <CalcTree trees={fullQuestion} folded={beat} label="age >= 19 and age <= 65" /> },
  ],
  [
    { title: 'in', definition: '`in`은 왼쪽 값이 오른쪽 값 **안에 들어 있는지** 확인해 `True` 또는 `False`를 돌려주는 연산자입니다.',
      guide: '가방 안에 찾는 물건이 있는지 들여다보는 것과 같습니다. “누리 카페”라는 가방 안에 “카페”가 들어 있습니다.',
      takeaway: '`"카페" in "누리 카페"`는 True입니다.',
      captions: ['찾을 물건 · "카페"', '가방 · "누리 카페"', '들어 있음 → True'],
      picture: beat => <Bag on={beat} find="카페" inside="누리 카페" answer={beat >= 2 ? true : undefined} /> },
    { title: '포함과 같음', definition: '`in`은 **일부**가 들어 있는지, `==`는 **전체**가 같은지 묻습니다.',
      guide: '“카페”는 “누리 카페”의 일부이므로 `in`은 True입니다. 하지만 이름 전체가 “카페”는 아니므로 `==`는 False입니다.',
      takeaway: '일부를 찾을 때는 `in`, 전체가 같은지는 `==`입니다.',
      captions: ['가게 이름 "누리 카페"', 'in · 일부인 "카페"가 있음 → True', '== · 전체는 다름 → False'],
      picture: beat => beat < 2
        ? <Letters text="누리 카페" mark={index => beat === 1 && index >= 3 ? 'hit' : undefined} />
        : <CompareLetters left="누리 카페" right="카페" compared /> },
    { title: '찾는 값의 모양', definition: '문자열 안에서는 **문자열**을 찾습니다. 대문자와 소문자는 다른 글자이고, 숫자 `3`은 문자열 안에서 찾을 수 없습니다.',
      guide: '글자 기차 안에서 찾을 것도 글자 칸이어야 합니다. 숫자 블록은 칸에 맞지 않아 TypeError가 납니다.',
      takeaway: '찾는 값도 따옴표가 있는 문자열로 씁니다.',
      captions: ['"a" in "Apple" → False · 대소문자', '3 in "a3" → TypeError', '"3" in "a3" → True'],
      picture: beat => <ScanLetters key={beat} text={beat === 0 ? 'Apple' : 'a3'} find={beat === 0 ? 'a' : '3'} kind={(['miss', 'type', 'hit'] as const)[beat]} beat={1} /> },
    { title: '다듬고 검사하기', definition: '`strip()`·`lower()`로 다듬은 값에 `in` 검사 두 개를 `and`로 묶어 **연습 조건**을 만듭니다.',
      guide: '택배 상자를 열기 전에 겉의 먼지를 털고(`strip`), 글씨를 같은 모양으로 맞춘 뒤(`lower`), 주소에 @가 있는지와 빈칸이 없는지 확인합니다.',
      takeaway: '어느 검사에서 탈락했는지 설명할 수 있어야 합니다.',
      captions: ['입력한 이메일 · 앞뒤 공백과 대문자', 'strip().lower() · 다듬기', '"@" in → True', '" " in → False', '묶기 → True'],
      picture: beat => <EmailLetters value="  Nuri@Example.COM " beat={beat} withLength={false} /> },
    { title: 'len() 조건', definition: '`len()`은 문자열의 **글자 수**를 돌려줍니다. `len(clean_email) >= 6`처럼 길이 조건을 더할 수 있습니다.',
      guide: '검사를 하나 더 붙여도, 이 검사가 이메일 형식 전체를 보장하지는 않습니다. 정한 조건만 통과했다는 뜻입니다.',
      takeaway: '`True`는 정한 조건을 통과했다는 뜻일 뿐입니다.',
      captions: ['"a@b"', '@ 있음 · 공백 없음', '길이 3글자 → 6 미만', '세 조건 중 하나라도 False → False'],
      picture: beat => <EmailLetters value="a@b" beat={[1, 3, 4, 5][beat]} withLength /> },
  ],
  [
    undefined,
    { title: '예상하고 실행하기', definition: '**예상하고 실행하기**는 코드를 실행하기 전에 결과를 먼저 적고, 실행한 뒤 두 값을 비교하는 확인 방법입니다.',
      guide: '시험 답을 먼저 쓰고 채점하는 것과 같습니다. 예상과 다르면 어느 줄에서 달라졌는지 찾습니다.',
      takeaway: '예상 → 실행 → 비교 순서로 확인합니다.',
      captions: ['합계를 먼저 예상합니다', '실행해서 실제 값을 봅니다', '예상과 비교합니다'],
      picture: beat => <Predict beat={beat} /> },
    { title: 'total 다시 쓰기', definition: '앞에서 계산해 담은 변수는 다음 줄에서 **다시 씁니다**. 영수증 코드는 `total` 하나를 판단과 나누기에 함께 씁니다.',
      guide: '저금통에 모은 금액을 장부에도 적고, 나눠 낼 때도 그 금액을 씁니다. 계산은 한 번, 쓰임은 여러 번입니다.',
      takeaway: '`total`이 바뀌면 판단과 나누기 결과도 바뀝니다.',
      captions: ['합계 · total에 14,000 담기', '판단 · total >= 15000 → False', '나누기 · total // 3, total % 3'],
      picture: beat => <Reuse beat={beat} /> },
    { title: '자료 바꿔 보기', definition: '같은 코드에 **입력 값만 바꿔** 실행하면, 결과가 어떻게 달라지는지로 코드가 하는 일을 확인할 수 있습니다.',
      guide: '저금통에 넣는 돈이 달라지면 들어 있는 돈도 달라집니다. 3잔으로 바꾸면 합계가, 환불을 넣으면 다시 줄어듭니다.',
      takeaway: '어떤 값이 바뀌었고 그 때문에 무엇이 바뀌었는지 말합니다.',
      captions: ['2잔 · 14,000원', '3잔 · 18,500원', '3잔·환불 5,000원 · 13,500원'],
      picture: beat => <PiggyBank key={beat} on={3} value={[14000, 18500, 13500][beat]} drop={beat === 1 ? 'in' : beat === 2 ? 'out' : undefined} /> },
    { title: '전체 결과를 바꾼 값', definition: '`and`로 묶은 결과는 **질문 하나만** False여도 False입니다. 어느 질문이 결과를 바꿨는지 따로 확인합니다.',
      guide: '18,500원이면 금액 문지기는 통과합니다. 분류가 교통비면 첫째 문지기에서 막혀 전체가 False가 됩니다.',
      takeaway: '두 질문을 따로 보면 원인이 보입니다.',
      captions: ['교통비 · 18,500원', '식비인가? → False', '15,000원 이상? → True', 'and → False'],
      picture: beat => <CalcTree trees={classifyTree} folded={beat} label="분류와 금액 질문" /> },
    { title: '판단과 실행', definition: '비교 결과를 변수에 담아도 **다음 줄의 실행 여부는 바뀌지 않습니다**. 파이썬은 위에서 아래로 모든 줄을 실행합니다.',
      guide: '“나눌 수 있나?”라고 메모만 해 두고 그대로 나눗셈을 하는 것과 같습니다. 메모가 False여도 나눗셈은 시도되고, 0명이면 멈춥니다.',
      takeaway: '결과에 따라 줄을 고르는 방법은 강의 04의 `if`입니다.',
      captions: ['people = 0', 'can_split → False (메모만 함)', '다음 줄의 나눗셈은 실행 → 멈춤'],
      picture: beat => <SplitZero beat={beat} /> },
    undefined,
    { title: 'ValueError', definition: '**ValueError**는 자료형은 맞지만 **값을 처리할 수 없을 때** 나는 에러입니다. `int("두잔")`이 그 예입니다.',
      guide: '컵에 든 글자를 숫자 병에 옮겨 담습니다. "2"는 숫자로 바뀌지만 "두잔"은 숫자 병에 담을 수 없어 그 줄에서 멈춥니다.',
      takeaway: '`input()` 값은 숫자 글자만 정수로 바꿀 수 있습니다.',
      captions: ['input()이 준 "2"', 'int("2") → 2', 'int("두잔") → ValueError'],
      picture: beat => beat < 2 ? <CupToBottle text="2" step={beat} names={['입력값', '수량']} /> : <><CupToBottle text="두잔" step={1} failed names={['입력값', '수량']} /><span className="pour-stop">ValueError</span></> },
  ],
]

/* Each chapter opens with its teacher picture (`openers03`), then the concept demo, then the examples. 3-6's first scene
   has no demo: its opener leads straight to the practice guide. */
export function chapterThreeIntros(index: number, scenes: readonly ChapterScene[]) {
  return concepts[index].map((concept, step) => {
    const opener = step === 0 ? openers03[index] : undefined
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
