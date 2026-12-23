import type { ReactNode } from 'react'
import type { ChapterScene } from './IntroLesson'
import { FitScene } from './flow'
import { ConceptDemo, type Concept } from './conceptDemo'
import { FlipSwitch, Gatekeepers, HeightBar, PiggyBank } from './illustrations03'
import { CalcTree, ShareOut } from './pictures03'
import { Printout } from './pictures02'
import { ChapterFlow, DetourRoad, ForkRoad, NestedDoors, PagesPicture, PolicyTable, RunBlocks, Signpost, SortRail, Stations, TicketGate, TocPicture, TruthShelf, ValueBox, truthValues, type Block, type RunBeat } from './pictures04'
import { conditionScenes, email, grade, qty, rule, ship, type RailCase } from './conditions04'
import { openers04 } from './openers04'

/* Lecture 04 · one concept demonstration before every scene (the lecture 03 rule): the IT
   definition of the term, then a picture that plays once beat by beat with a one-line caption.
   The guide beside it is the comparison. No demo for 4-5 실습 안내 and AI와 확인하기. */

const run = (chapter: number, scene: number, pick = 0) => conditionScenes[chapter][scene].runs![pick]
const Rail = ({ rail, checked }: { rail: RailCase; checked: number }) =>
  <SortRail item={rail.item} doors={rail.doors} basket={rail.basket} answers={rail.answers} checked={checked} error={rail.error} />
const Mini = ({ blocks, beats, beat, output = true }: { blocks: readonly Block[]; beats: readonly RunBeat[]; beat: number; output?: boolean }) =>
  <div className="c4-mini"><RunBlocks blocks={blocks} beats={beats} beat={beat} output={output} /></div>
const mark = (at: number): RunBeat => ({ act: '', from: '', to: '', at })
const Chip = ({ children, value }: { children: ReactNode; value?: string }) => <span className="op-question" data-value={value}>{children}</span>

const pairBlocks: Block[] = [{ code: 'age = 17' }, { code: 'if age >= 19:', head: true }, { say: '입장하세요', depth: 1 }, { code: 'else:', head: true }, { say: '19세 이상만 입장 가능합니다', depth: 1 }]
const pairBroken: Block[] = [...pairBlocks.slice(0, 3), { code: 'else age < 19:', head: true }, pairBlocks[4]]

const concepts: readonly (readonly (Concept | undefined)[])[] = [
  [
    { title: '조건문', definition: '**조건문**(conditional statement)은 조건의 결과(`True`·`False`)에 따라 **실행할 코드 블록을 고르는** 문장입니다. 파이썬은 `if`, `elif`, `else`로 씁니다.',
      guide: '메모만 하는 것과 메모를 보고 행동을 바꾸는 것의 차이입니다. 강의 03은 “나눌 수 있나?”를 메모만 하고 나눗셈을 그대로 했습니다. 조건문은 메모가 False면 나눗셈 대신 안내를 합니다.',
      takeaway: '판단의 답으로 다음에 실행할 줄을 고릅니다.',
      captions: ['people = 0 · can_split → False', '강의 03 · 답만 담고 나눗셈 실행 → 멈춤', '강의 04 · if로 고르면 나눗셈 대신 안내'],
      picture: beat => beat === 0 ? <Chip value="False">can_split = 0 &gt; 0 → False</Chip>
        : beat === 1 ? <ShareOut amount="14,000원" people={0} op="//" shared />
        : <ForkRoad question="나눌 수 있나?" yes="나누기" no="인원 안내" result={false} /> },
    { title: 'if 문', definition: '`if 조건:`은 조건이 `True`일 때만 바로 아래 **들여 쓴 줄들(코드 블록)**을 실행하는 문장입니다. 조건이 `False`면 그 블록을 건너뛰고 다음 줄로 갑니다.',
      guide: '비가 오면 우산을 챙기고, 안 오면 그냥 나갑니다. 우산 챙기기는 비가 올 때만 하는 일이고, 현관문을 나서는 일은 날씨와 상관없이 합니다.',
      takeaway: '들여 쓴 블록은 조건이 True일 때만 실행됩니다.',
      captions: ['비가 오나? → True', '우산을 챙기고 현관문으로', '비가 오나? → False', '우산 길은 건너뛰고 현관문으로'],
      picture: beat => <DetourRoad key={beat < 2 ? 'rain' : 'sun'} question="비가 오나?" detour="우산 챙기기" end="현관문" rain={beat < 2} result={beat < 2} done={beat === 1 || beat === 3} /> },
    { title: '조건', definition: '**조건**은 `if` 뒤에 쓰는 식으로, 계산하면 `True` 또는 `False`가 됩니다. 비교식(`total >= 15000`), 논리식(`a and b`), `in` 식, bool 변수를 쓸 수 있습니다.',
      guide: '놀이기구 앞 키 재기 막대에서 통과 여부를 듣고, 통과하면 탑승 줄로 가는 것과 같습니다. 강의 03에서는 막대의 답만 들었고, 이제 그 답으로 갈 줄을 고릅니다.',
      takeaway: '강의 03에서 만든 질문이 그대로 if의 조건이 됩니다.',
      captions: ['합계 14,000원을 기준선에 대 봅니다', '14000 >= 15000 → False', 'False → 기준 이상 안내 줄은 건너뜀'],
      picture: beat => beat < 2 ? <HeightBar on={beat === 0 ? 0 : 3} value={14000} answer={beat === 1 ? false : undefined} />
        : <Mini blocks={run(0, 2).blocks} beats={run(0, 2).beats} beat={4} output={false} /> },
    { title: '들여쓰기', definition: '**들여쓰기**(indentation)는 줄 앞에 넣는 공백입니다. 파이썬은 같은 칸만큼 들여 쓴 연이은 줄을 **하나의 코드 블록**으로 읽고, 그 블록은 바로 위 콜론(`:`) 줄에 속합니다.',
      guide: '책 목차와 같습니다. 1장 아래 들여 쓴 1-1, 1-2는 1장에 속하고, 맨 왼쪽의 2장은 1장과 상관없습니다.',
      takeaway: '같은 칸으로 들여 쓴 줄은 한 덩어리입니다.',
      captions: ['1장 · if age >= 19:', '1-1, 1-2 · 들여 쓴 두 줄은 if에 속함', '2장 · 맨 왼쪽 줄은 if와 상관없음'],
      picture: beat => <TocPicture lit={[[0], [1, 2], [3]][beat]} dimmed={[]} /> },
    { title: 'SyntaxError', definition: '**SyntaxError**는 파이썬이 셀을 실행하기 **전에** 문법을 검사하다 규칙에 어긋난 곳을 찾으면 내는 에러입니다. 그 셀의 줄은 하나도 실행되지 않습니다. `IndentationError`도 SyntaxError의 한 종류입니다.',
      guide: '택배 접수 창구에서 주소 칸이 비어 있으면 접수를 받지 않습니다. 상자는 출발하지 않으니 어떤 배송도 시작되지 않습니다. 에러 출력은 강의 01의 배송 조회처럼 사유(맨 아래 줄)와 위치(`line`, `^`)를 알려 줍니다.',
      takeaway: '문법 에러가 난 셀은 고친 뒤 다시 실행합니다.',
      captions: ['셀을 실행하면 먼저 문법을 검사합니다', "2번 줄 끝에 콜론이 없음 → SyntaxError: expected ':'", '첫 줄 age = 20도 실행되지 않음'],
      picture: beat => <Mini blocks={run(0, 4).blocks} beats={run(0, 4).beats} beat={beat === 0 ? 0 : 1} output={false} /> },
    { title: '올림 나눗셈', definition: '**올림 나눗셈**은 나머지가 있으면 몫에 1을 더하는 계산입니다. `//`로 몫을 구한 뒤 `if 나머지 > 0:`으로 1을 더합니다.',
      guide: '한 페이지에 글 10개를 싣는 게시판과 같습니다. 23개면 꽉 찬 페이지 2개에 남은 글 3개를 실을 페이지가 하나 더 필요합니다.',
      takeaway: '조건이 맞을 때만 계산을 한 번 더 합니다.',
      captions: ['글 23개 · 한 페이지에 10개', '23 // 10 → 꽉 찬 페이지 2', '23 % 10 → 3개 남음 → 한 페이지 더 = 3'],
      picture: beat => <PagesPicture posts={23} beat={[0, 1, 3][beat]} extra /> },
  ],
  [
    { title: 'else', definition: '`else`는 `if` 조건이 `False`일 때 실행할 블록을 정하는 문장입니다. `if-else`는 두 블록 중 **반드시 하나만** 실행합니다.',
      guide: '갈림길 이정표에 “19세 이상?”이라고 적혀 있습니다. 예면 왼쪽 길(입장), 아니오면 오른쪽 길(안내)로 갑니다. 두 길을 동시에 갈 수도, 둘 다 안 갈 수도 없습니다.',
      takeaway: '조건이 True면 if 블록, False면 else 블록입니다.',
      captions: ['이정표 · 19세 이상?', '17세 → 아니오 → 오른쪽 길(else)', '20세 → 예 → 왼쪽 길(if)'],
      picture: beat => <ForkRoad key={beat} question="19세 이상?" yes="입장" no="안내" result={[undefined, false, true][beat]} /> },
    { title: 'if와 else의 짝', definition: '`else`는 바로 위에 **같은 칸**으로 쓴 `if`의 짝입니다. 파이썬은 들여쓰기 칸으로 짝을 찾고, `else` 뒤에는 콜론만 씁니다.',
      guide: '이정표의 “아니오” 화살표와 같습니다. 질문은 이정표에 한 번만 적혀 있고, 아니오 화살표에는 다른 질문을 적지 않습니다.',
      takeaway: '`else:` — if와 같은 칸, 콜론, 조건 없음.',
      captions: ['if age >= 19: · 질문은 여기에 한 번', 'else: · if와 같은 칸, 콜론만', 'else age < 19: → SyntaxError'],
      picture: beat => beat < 2 ? <Mini blocks={pairBlocks} beats={[mark(1), mark(3)]} beat={beat + 1} output={false} />
        : <Mini blocks={pairBroken} beats={[{ ...mark(3), err: 'SyntaxError', halt: true }]} beat={1} output={false} /> },
    { title: '블록 안의 계산', definition: '실행할지 고를 줄은 **if 블록 안에** 들여 써야 합니다. 블록 밖(맨 왼쪽)에 둔 줄은 조건과 상관없이 실행됩니다.',
      guide: '“나눌 수 있나?” 메모를 보고, 예면 돈을 나누고 아니오면 “사람이 없어요”라고 말합니다. 강의 03은 메모만 하고 돈을 나눴습니다.',
      takeaway: '나눗셈을 if 블록 안에 넣으면 0명일 때 실행되지 않습니다.',
      captions: ['can_split = 0 > 0 → False', 'if can_split: → False · 나눗셈 블록 건너뜀', 'else 블록 · 나눗셈 대신 안내'],
      picture: beat => <Mini blocks={run(1, 2, 1).blocks} beats={run(1, 2, 1).beats} beat={beat + 1} /> },
    { title: '짝수 판정', definition: '어떤 수를 2로 나눈 나머지(`% 2`)가 0이면 짝수, 1이면 홀수입니다. `order_no % 2 == 0`을 if의 조건으로 씁니다.',
      guide: '번호표를 둘씩 짝지어 세울 때 남는 사람이 없으면 짝수 번호입니다. 남는 사람이 있으면 홀수 번호라 다른 창구로 보냅니다.',
      takeaway: '`% 2 == 0`은 짝수인지 묻는 질문입니다.',
      captions: ['1027 % 2 → 1', '1 == 0 → False', '홀수 → B 창구'],
      picture: beat => <div className="c4-stack">
        <Chip value={beat >= 1 ? 'False' : undefined}>{beat === 0 ? '1027 % 2 → 1' : '1 == 0 → False'}</Chip>
        <ForkRoad question="짝수 번호?" yes="A 창구" no="B 창구" result={beat === 2 ? false : undefined} />
      </div> },
    { title: '한 줄 조건식', definition: '**한 줄 조건식**(조건 표현식)은 `A if 조건 else B` 모양으로, 조건이 `True`면 A, `False`면 B를 **값으로** 돌려주는 식입니다.',
      guide: '갈림길을 한 줄짜리 이정표로 줄인 것입니다. 가운데 질문부터 읽고, 답에 따라 왼쪽이나 오른쪽 값을 집어 상자에 담습니다.',
      takeaway: '가운데 조건부터 읽고, 고른 값 하나를 씁니다.',
      captions: ['"성인" if age >= 19 else "미성년"', '가운데 조건부터 · 17 >= 19 → False', 'False → 오른쪽 값 "미성년"을 고름'],
      picture: beat => <Signpost yes='"성인"' cond="age >= 19" no='"미성년"' answer={false} beat={beat} into="label" /> },
  ],
  [
    { title: 'elif', definition: '`elif`는 위 조건이 `False`일 때 **새 조건을 하나 더** 검사하는 문장입니다(else if의 줄임). `if`와 `else` 사이에 여러 개 쓸 수 있고, 조건이 `True`인 첫 블록 하나만 실행됩니다.',
      guide: '배송비 표를 위에서부터 읽는 것과 같습니다. 50,000원 이상 줄에 해당하지 않으면 다음 줄을 보고, 맞는 줄을 찾으면 그 줄의 배송비로 정합니다.',
      takeaway: '갈래가 몇 개든 실행되는 블록은 하나입니다.',
      captions: ['35,000원 · 50,000원 이상? → 아니오', '30,000원 이상? → 예 → 1,500원', '그 밖 줄은 보지 않음'],
      picture: beat => <PolicyTable amount={35000} beat={beat + 1} /> },
    { title: '검사 순서', definition: 'if-elif-else는 조건을 **위에서부터 차례로** 계산하고, `True`가 나온 첫 블록을 실행하면 나머지 조건은 계산하지 않고 문장을 빠져나갑니다.',
      guide: '택배 분류 레일입니다. 상자가 문을 차례로 지나다가 맞는 문으로 빠지면 더 내려가지 않습니다. 어떤 문에도 맞지 않으면 맨 끝 바구니(else)에 떨어집니다.',
      takeaway: '처음 맞는 곳에서 끝납니다.',
      captions: ['상자 35,000원이 레일에 올라감', '첫째 문 50,000원 이상? → 아니오', '둘째 문 30,000원 이상? → 예 · 빠짐'],
      picture: beat => <Rail rail={ship(35000)} checked={beat} /> },
    { title: '겹치는 조건', definition: 'if-elif에서 범위가 겹치는 조건은 **먼저 쓴 조건이 이깁니다**. 겹치는 조건은 좁은 범위부터 씁니다.',
      guide: '레일 맨 위에 아주 넓은 문을 달면 모든 상자가 그 문으로 빠집니다. 좁은 문을 위에 달아야 상자가 제 문을 찾아갑니다.',
      takeaway: '까다로운 조건을 위에, 넓은 조건을 아래에 둡니다.',
      captions: ['95점 · 첫 문 60점 이상?', '예 → D로 빠짐 · 아래 문은 검사 안 함', '순서를 바꾸면 90점 이상? → 예 → A'],
      picture: beat => <Rail key={beat === 2 ? 'narrow' : 'wide'} rail={grade(95, beat < 2)} checked={beat === 0 ? 0 : 1} /> },
    { title: '독립된 if', definition: '나란히 쓴 `if` 문은 **서로 독립된 조건문**입니다. 앞 if의 결과와 상관없이 각각 조건을 검사하고, 맞는 블록을 모두 실행합니다.',
      guide: 'elif는 레일 하나에 문이 여러 개이고, if 여러 개는 레일이 여러 개인 것과 같습니다. 상자는 레일마다 한 번씩 검사를 받습니다.',
      takeaway: '하나만 고를 땐 elif, 따로따로 확인할 땐 if 여러 개.',
      captions: ['if-elif · 60,000원 → 무료 배송 한 줄', 'if 두 개 · 첫 if → 무료 배송', '둘째 if도 검사 → 두 줄 모두'],
      picture: beat => beat === 0 ? <Mini blocks={run(2, 3, 0).blocks} beats={run(2, 3, 0).beats} beat={2} />
        : <Mini blocks={run(2, 3, 1).blocks} beats={run(2, 3, 1).beats} beat={beat === 1 ? 2 : 4} /> },
    { title: 'NameError와 갈래', definition: '변수는 `=` 줄이 **실행될 때** 만들어집니다. 조건문 안의 대입 줄은 그 블록이 실행될 때만 변수를 만들고, 아무 블록도 실행되지 않으면 그 이름은 없습니다(**NameError**).',
      guide: '어느 문으로도 빠지지 않은 상자에는 배송비 스티커가 붙지 않습니다. 스티커를 읽으려 하면 “그런 스티커는 없다”고 합니다.',
      takeaway: '아래에서 쓸 변수는 모든 갈래에서 만들어지게 합니다.',
      captions: ['12,000원 · 두 조건 모두 False', 'ship_fee = … 줄은 실행 안 됨', 'print(ship_fee) → NameError'],
      picture: beat => <Mini blocks={run(2, 4, 0).blocks} beats={run(2, 4, 0).beats} beat={[2, 3, 4][beat]} /> },
  ],
  [
    { title: '중첩 조건문', definition: '**중첩 조건문**은 if 블록 안에 또 다른 if 문을 쓴 것입니다. 안쪽 if는 4칸 더 들여 쓰고, 바깥 조건이 `True`일 때만 검사됩니다.',
      guide: '회사 건물에 들어가려면 먼저 출입문에서 사원증을 찍고, 안에서 사무실 문 비밀번호를 누릅니다. 출입문을 통과하지 못하면 사무실 문 앞에도 가지 못합니다.',
      takeaway: '같은 칸에 붙은 if와 else가 짝입니다.',
      captions: ['출입문 · 로그인? → 예', '사무실 문 · 19세 이상? → 아니오', '안쪽 else · 성인 인증이 필요합니다'],
      picture: beat => <NestedDoors login adult={false} stage={[1, 2, 2][beat]} /> },
    { title: 'and로 합친 조건', definition: '`and`로 묶은 조건은 하나의 `True`·`False`가 되어 if 문 하나로 검사됩니다. 대신 어느 쪽 때문에 `False`인지는 알 수 없습니다.',
      guide: '문지기 두 명을 차례로 모두 통과해야 문이 열립니다. 문이 닫혀도 어느 문지기에게 막혔는지는 알려 주지 않습니다.',
      takeaway: '실패 이유를 나눌 필요가 없으면 and로 폅니다.',
      captions: ['로그인? → 예', '19세 이상? → 아니오', 'and → False · 이유는 한 가지로 안내'],
      picture: beat => <Gatekeepers kind="and" on={-1} labels={['로그인?', '19세 이상?']} first second={beat >= 1 ? false : undefined} result={beat >= 2 ? false : undefined} /> },
    { title: '진릿값 판정', definition: '**진릿값 판정**(truth value testing)은 bool이 아닌 값을 `True`·`False` 중 하나로 취급하는 규칙입니다. 빈 문자열 `""`과 숫자 0은 `False`, 그 밖의 문자열과 숫자는 `True`입니다.',
      guide: '문자열은 상자처럼 볼 수 있습니다. 빈 상자는 False, 글자가 하나라도 들어 있으면 True입니다. 숫자는 0만 False입니다.',
      takeaway: '`if 값:`은 “값에 뭐라도 있으면”입니다.',
      captions: ['빈 상자 "" → False', '"누리" → True', '0 → False · 25 → True'],
      picture: beat => <TruthShelf items={truthValues.slice(0, 4)} beat={[1, 2, 4][beat]} /> },
    { title: 'if not 값', definition: '`not 값`은 값의 판정 결과를 뒤집습니다. 빈 문자열은 `False`라서 `not ""`은 `True`가 되고, `if not email:` 블록이 실행됩니다.',
      guide: '상자를 열어 보고(판정) 스위치를 뒤집어(not) “비었으면”을 묻습니다. 비어 있으면 다시 채워 달라고 안내합니다.',
      takeaway: '`if not email:`은 “이메일이 비어 있으면”입니다.',
      captions: ['email = "" · 빈 상자 → False', 'not → True', '“이메일을 입력해 주세요” 실행'],
      picture: beat => <div className="c4-stack">
        <div className="c4-row"><ValueBox shown='""' value={false} judged label="email" /><FlipSwitch on={beat === 1 ? 1 : -1} value={false} flipped={beat >= 1} name="not email" /></div>
        {beat === 2 && <Printout lines={['이메일을 입력해 주세요']} />}
      </div> },
    { title: 'bool 변수 조건', definition: 'bool 변수는 그 자체가 `True`·`False` 값이라 **그대로 조건**이 됩니다. `== True`를 붙여도 같은 값이 나옵니다.',
      guide: '스위치가 켜져 있는지 보려면 스위치를 보면 됩니다. “켜짐이 켜짐과 같은가?”를 다시 물을 필요가 없습니다.',
      takeaway: '`if is_login:` · `if not is_sold_out:`',
      captions: ['is_login == True → True == True → True', 'is_login → True · 한 번에 같은 답', 'not is_sold_out → 품절이 아니면 True'],
      picture: beat => beat === 0 ? <CalcTree trees={[{ op: '==', l: { t: 'True', sub: 'is_login' }, r: { t: 'True' }, v: 'True' }]} folded={1} label="is_login == True" />
        : beat === 1 ? <CalcTree trees={[{ t: 'True', sub: 'is_login' }]} folded={0} label="is_login" />
        : <FlipSwitch on={1} value={false} flipped name="is_sold_out" /> },
    { title: '입력값 검사', definition: '**입력값 검사**는 값을 쓰기 전에 형식이 맞는지 조건으로 확인하고, 맞지 않으면 안내한 뒤 계산 줄을 실행하지 않는 코드입니다.',
      guide: '놀이공원은 입구에서 표부터 확인합니다. 표가 없는 사람을 들여보낸 뒤 안에서 문제를 찾지 않습니다.',
      takeaway: '통과한 값만 변환하고 계산합니다.',
      captions: ['"스물"이 입구에 옴', 'isdecimal()? → False · 숫자만 입력해 주세요', '"25" → 통과 → int() → 성인입니다'],
      picture: beat => <TicketGate key={beat === 2 ? '25' : '스물'} text={beat === 2 ? '25' : '스물'} beat={[0, 1, 2][beat]} /> },
    { title: '검사 순서와 안전', definition: 'if-elif로 입력을 검사할 때는 **다음 검사가 안전하게 실행되도록** 앞 검사를 둡니다. `int()`는 숫자 표기를 확인한 뒤에만 씁니다.',
      guide: '분류 레일의 문 순서와 같습니다. “숫자인가?” 문을 지난 상자만 “0인가?” 문에서 숫자로 바꿔 볼 수 있습니다.',
      takeaway: '검사의 순서가 곧 안전장치입니다.',
      captions: ['"두잔" · 비었나? → 아니오', '숫자가 아닌가? → 예 → 숫자 안내', '0 검사의 int()까지 가지 않음'],
      picture: beat => <Rail rail={qty('두잔')} checked={[1, 2, 2][beat]} /> },
  ],
  [
    undefined,
    { title: '갈래마다 같은 변수', definition: '조건문의 모든 갈래에서 **같은 이름의 변수**를 만들고, 출력은 조건문 밖에서 한 번만 합니다. 어느 갈래로 가도 아래 줄이 같은 이름을 쓸 수 있습니다.',
      guide: '갈림길 어느 쪽으로 가도 마지막에 같은 우체통에 편지를 넣는 것과 같습니다. 편지 내용은 길마다 다르지만 우체통은 하나입니다.',
      takeaway: '갈래에서는 담고, 출력은 한 번.',
      captions: ['식비? → 예 · 포함 메모', '아니오면 · 제외 메모', '갈림길 뒤 · 메모를 한 번 출력'],
      picture: beat => beat < 2 ? <ForkRoad key={beat} question="식비?" yes="포함" no="제외" result={beat === 0} note={beat === 0 ? 'message = "식비에 포함: …"' : 'message = "식비에서 제외: …"'} />
        : <Printout lines={['식비에 포함: 누리 카페 14000원']} label="print(message) · 한 번" /> },
    { title: 'elif가 아는 것', definition: '`elif`에 도착했다는 것은 **위 조건이 모두 False였다**는 뜻입니다. 그 사실을 이용해 남은 이유만 검사합니다.',
      guide: '두 번째 문 앞에 온 상자는 이미 첫 문을 통과하지 못한 상자입니다. 두 번째 문에서는 남은 이유만 확인합니다.',
      takeaway: '`elif is_food:`까지 왔다면 남은 실패 이유는 금액입니다.',
      captions: ['식비 · 14,000원', 'matches_rule? → 아니오', 'is_food? → 예 → 남은 이유는 금액'],
      picture: beat => <Rail rail={rule('식비', 14000)} checked={beat} /> },
    { title: '먼저 막고 계산하기', definition: '계산할 수 없는 값을 거르는 조건문을 **계산 줄보다 위에** 두고, 계산 줄은 검사를 통과한 블록 안에 넣습니다.',
      guide: '주방에 주문서가 들어가기 전에 카운터에서 수량부터 확인합니다. 확인을 통과한 주문만 조리하고, 계산서를 나눠 냅니다.',
      takeaway: '검사 → 계산 → 안내 → 나누기 순서입니다.',
      captions: ['수량 "2" · 세 검사 통과', '합계 14,000원 · 확인 대상 아님', '3명 · 4,666원씩, 2원은 방장'],
      picture: beat => beat === 0 ? <Rail rail={qty('2')} checked={3} />
        : beat === 1 ? <PiggyBank on={-1} value={14000} />
        : <ShareOut amount="14,000원" people={3} shared each="4,666원" left="2원 · 방장" /> },
    { title: '자료 바꿔 보기', definition: '같은 코드에 **자료만 바꿔** 실행하면, 어느 조건의 결과가 바뀌어 어느 블록이 실행되는지 확인할 수 있습니다.',
      guide: '같은 레일에 다른 상자를 올려 보면 상자마다 빠지는 문이 달라집니다. 무엇을 바꿨는지와 어느 문이 달라졌는지를 함께 말합니다.',
      takeaway: '바꾼 값 → 바뀐 조건 → 바뀐 블록.',
      captions: ['3잔 · 18,500원 → 확인 대상', '분류만 교통비 → 확인 대상 아님', '0명 → 나눗셈 대신 인원 안내'],
      picture: beat => beat < 2 ? <Gatekeepers key={beat} kind="and" on={-1} first={beat === 0} second result={beat === 0} />
        : <ForkRoad question="1명 이상?" yes="나누기" no="인원 안내" result={false} /> },
    { title: '건너뛴 블록', definition: '입력 검사 갈래가 실행되면 if-elif-else 문은 거기서 끝나므로, `else` 블록 안의 영수증·나눗셈 줄은 실행되지 않습니다. 맨 왼쪽 줄은 그대로 실행됩니다.',
      guide: '카운터에서 돌려보낸 주문서는 주방에 가지 않지만, 가게 문은 그대로 열려 있습니다.',
      takeaway: '안내 뒤에도 맨 왼쪽 줄은 실행됩니다.',
      captions: ['"두잔" · 숫자 검사에서 걸림', '영수증·나눗셈 블록은 건너뜀', '맨 왼쪽 마지막 안내는 실행'],
      picture: beat => beat === 0 ? <Rail rail={qty('두잔')} checked={2} />
        : beat === 1 ? <Stations names={['수량 검사', '합계', '확인 안내', '인원 검사', '나누기']} active={0} done={1} skipped={[1, 2, 3, 4]} />
        : <Printout lines={['숫자만 입력해 주세요', '입력 확인이 끝났습니다']} /> },
    { title: '첫 실패 이유', definition: 'if-elif로 검사를 이어 쓰면 `True`가 된 **첫 검사의 안내 하나**만 실행됩니다. 실패 이유가 여러 개여도 맨 위의 것만 알려 줍니다.',
      guide: '분류 레일에서 상자는 처음 맞는 문으로 빠집니다. 아래 문에도 맞았을지는 확인하지 않습니다.',
      takeaway: '검사 순서가 안내 문구를 정합니다.',
      captions: ['"a@b" · 비었나? 아니오', '@ 없나? 아니오 · 공백? 아니오', '6글자 미만? 예 → 너무 짧습니다'],
      picture: beat => <Rail rail={email('a@b')} checked={[1, 3, 4][beat]} /> },
    undefined,
    { title: '조건문 한눈에', definition: '조건문은 `if`(True일 때만) · `if-else`(둘 중 하나) · `if-elif-else`(여러 갈래 중 처음 맞는 하나)로 실행할 블록을 고릅니다.',
      guide: '우산 · 갈림길 · 분류 레일 · 문 안의 문 · 입구 확인. 그림마다 “어느 길이 켜지고 어느 길이 흐려지는지”를 떠올리면 코드가 읽힙니다.',
      takeaway: '질문의 답으로 실행할 블록을 고릅니다.',
      captions: ['if · 우산 · True일 때만', 'if-else · 갈림길 · 둘 중 하나', 'if-elif-else · 분류 레일 · 처음 맞는 하나'],
      picture: beat => <ChapterFlow beat={beat + 1} /> },
  ],
]

/* Each chapter opens with its teacher picture (`openers04`), then the concept demo, then the examples. 4-5's first scene
   has no demo: its opener leads straight to the practice guide. */
export function chapterFourIntros(index: number, scenes: readonly ChapterScene[]) {
  return concepts[index].map((concept, step) => {
    const opener = step === 0 ? openers04[index] : undefined
    if (!concept) return opener && { opener, guide: scenes[step] }
    return {
      opener,
      content: <FitScene key={step} min={0.7} probe>
        <ConceptDemo concept={{ ...concept, picture: beat => <div className="op-concept c4-concept">{concept.picture(beat)}</div> }} />
      </FitScene>,
      guide: { title: scenes[step].title, paragraphs: [concept.guide], takeaway: concept.takeaway },
    }
  })
}
