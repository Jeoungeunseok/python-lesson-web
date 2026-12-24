import type { ChapterScene } from './IntroLesson'
import type { HelpItem } from './help'
import type { Why } from './whyCard'
import type { FileExample } from './pictures09'
import {
  absent, addLines, autoClose, average, backToDict, broken, byLines, cafe, changes, comma, dumping, firstThree, forgotten, hangul, hours, lineList, listing, listSave, loading, logBook, looking,
  lost, menuLines, modes, newline, noInt, notJson, onlyText, openParts, outside, removing, reports, restart, rewrite, saveTools, scoreFile, threeSteps, unsaved, vip, wholeRead,
} from './files09'

/* Lecture 09 · 파일, the words: scene names, explanations, 왜? cards, exercises and help. The IT
   definition comes first and the comparison after it (CLAUDE.md). The examples are in files09.ts,
   the concept demos in concept09.tsx. */

export type FileScene = ChapterScene & {
  picture?: 'examples' | 'guide' | 'prompt' | 'flow'
  examples?: readonly FileExample[]
  why?: Why
  exercise?: { question: string; steps: readonly string[] }[]
}

export const fileScenes: readonly (readonly FileScene[])[] = [
  [
    { label: '사라진 지출', title: '추가한 지출이 왜 없어졌을까요?', aim: '커널의 기억과 파일 구분하기',
      paragraphs: [
        '변수는 커널이 실행되는 동안만 **메모리**에 남습니다. Restart하면 비워집니다. **파일**은 디스크에 저장되므로 커널을 꺼도 남습니다.',
        '변수는 화이트보드에 적은 글이고 파일은 공책에 적은 글입니다. 화이트보드를 지워도 공책은 그대로입니다.',
      ], takeaway: '코드가 저장된 것과 자료가 저장된 것은 다릅니다.',
      examples: lost },
    { label: '열고 쓰고 닫기', title: '세 줄이면 파일이 생겨요', aim: 'open, write, close의 순서 익히기',
      paragraphs: [
        '`open()`으로 파일을 열고, `write()`로 문자열을 쓰고, `close()`로 닫습니다. `open()`이 돌려준 **파일 객체**를 `f`에 담아 씁니다.',
        '공책을 펴고, 적고, 덮는 순서입니다. 펴지 않은 공책에는 적을 수 없습니다.',
      ], takeaway: '셀 아래가 조용해도 폴더에 파일이 생깁니다.',
      examples: threeSteps },
    { label: '네 칸', title: 'open의 네 칸을 하나씩 봐요', aim: '파일 이름, 모드, 글자표, 파일 객체 구분하기',
      paragraphs: [
        '`open()`에는 **파일 이름**, 무엇을 할지 정하는 **모드**, 글자를 숫자로 바꾸는 규칙인 **인코딩**(encoding)을 넣습니다. 한글은 `encoding="utf-8"`로 통일합니다.',
        '표지의 제목을 고르고, 펜을 들지 돋보기를 들지 정하고, 읽는 사람과 같은 글자표를 쓰는 일입니다.',
      ], takeaway: '쓸 때와 읽을 때의 `encoding`을 같게 합니다.',
      examples: openParts },
    { label: '줄바꿈', title: '두 번 썼는데 한 줄이에요', aim: 'write와 print의 줄바꿈 비교하기',
      paragraphs: [
        '`write()`는 넣은 문자열만 파일에 적습니다. 줄을 바꾸려면 강의 02의 줄바꿈 문자 `\\n`을 직접 넣습니다. 그림에서는 `↵`로 표시합니다.',
        '`print()`는 한 줄을 쓰고 Enter까지 쳐 주는 사람이고, `write()`는 불러 준 글자만 받아 적는 사람입니다.',
      ], takeaway: '한 줄의 끝마다 `\\n`을 붙입니다.',
      examples: newline,
      why: { title: '왜 write()는 줄을 안 바꿀까?', items: [
        { head: '한 글자도 더하지 않음', text: '파일에는 표나 코드처럼 모양이 정해진 글도 적습니다. 부탁하지 않은 줄바꿈이 끼면 모양이 달라집니다.' },
        { head: '나눠 쓸 수 있음', text: '한 줄을 여러 번에 나눠 쓸 때가 있습니다. 이름을 쓰고, 쉼표를 쓰고, 가격을 써도 한 줄로 이어집니다.' },
        { head: 'print()는 보기용', text: '`print()`는 화면에서 읽기 좋게 끝에 줄바꿈을 붙이는 기본값이 있습니다.' },
      ] } },
    { label: '글자만', title: '숫자는 글자로 바꿔서 써요', aim: 'write의 TypeError 고치기',
      paragraphs: [
        '`write()`에는 **문자열만** 넣을 수 있습니다. 정수를 넣으면 `TypeError`가 납니다. `str()`이나 f-string으로 문자열을 만들어 씁니다.',
        '공책에는 글자만 적을 수 있습니다. 상자에 든 4500을 통째로 붙일 수는 없고, 4500이라고 적어야 합니다.',
      ], takeaway: '에러가 나도 파일은 열려 있으므로 닫아야 합니다.',
      examples: onlyText },
    { label: '다시 쓰면', title: '"w"로 열면 예전 내용이 지워져요', aim: '쓰기 모드가 지우는 때 알기',
      paragraphs: [
        '`"w"` 모드는 파일이 없으면 만들고, 있으면 **여는 순간 내용을 모두 지웁니다**. `write()`를 하지 않아도 지워집니다.',
        '지우개로 공책을 깨끗이 지운 다음 펜을 드는 것과 같습니다. 아무것도 적지 않고 덮으면 빈 공책이 남습니다.',
      ], takeaway: '`"w"`로 열기 전에 파일 이름을 한 번 더 봅니다.',
      examples: rewrite,
      why: { title: '왜 "w"는 먼저 지울까?', items: [
        { head: '새로 쓰겠다는 뜻', text: '`"w"`는 이 파일의 내용을 처음부터 다시 정하겠다는 약속입니다. 예전 글이 섞이지 않습니다.' },
        { head: '남은 글자 막기', text: '긴 글 위에 짧은 글을 덮어쓰기만 하면 뒤쪽에 예전 글자가 남습니다. 먼저 비우면 그런 일이 없습니다.' },
        { head: '이어 쓰려면', text: '예전 글을 남기고 끝에 붙이는 모드는 따로 있습니다. 9-4에서 `"a"`를 씁니다.' },
      ] } },
    { label: '영업시간', title: '안내문을 파일로 만들어요', aim: '두 줄짜리 파일을 직접 만들기',
      paragraphs: [
        '`hours.txt`에 영업시간과 휴무일을 **한 줄씩** 씁니다. 열기 → 첫 줄 → 둘째 줄 → 닫기의 네 단계를 먼저 말해 봅니다.',
        '가게 문에 붙일 안내문을 공책 한 장에 적는 일입니다. 휴무일이 바뀌면 같은 셀을 다시 실행합니다.',
      ], takeaway: '몇 번을 실행해도 두 줄입니다.',
      examples: hours,
      exercise: [{ question: '실습 1 · 영업시간 파일', steps: ['`hours.txt`에 `영업시간: 08:00 ~ 22:00`과 `매주 월요일 휴무`를 한 줄씩 씁니다.', '탐색기에서 파일을 열어 두 줄인지 봅니다.', '휴무일만 바꿔 다시 실행하면 몇 줄이 될지 먼저 예상합니다.'] }] },
  ],
  [
    { label: '안 닫으면', title: '분명히 썼는데 파일이 비어 있어요', aim: 'close를 빠뜨렸을 때 확인하기',
      paragraphs: [
        '`write()`한 글자는 **버퍼**(buffer)라는 메모리의 대기 칸에 먼저 모였다가 파일로 옮겨집니다. 닫기 전에는 파일이 비어 보일 수 있습니다.',
        '정류장에 모인 사람을 버스가 한꺼번에 태워 가는 것과 같습니다. 닫기는 버스를 출발시키는 일입니다.',
      ], takeaway: '파일이 비어 보이면 닫았는지부터 확인합니다.',
      examples: forgotten,
      why: { title: '왜 바로 적지 않을까?', items: [
        { head: '디스크는 느림', text: '메모리에 비해 디스크에 쓰는 일은 오래 걸립니다. 한 글자마다 다녀오면 시간이 많이 듭니다.' },
        { head: '모아서 한 번에', text: '대기 칸이 차거나 파일을 닫을 때 한꺼번에 옮기면 디스크에 가는 횟수가 줄어듭니다.' },
        { head: '언제 보일지 모름', text: '환경과 글의 길이에 따라 닫기 전에 보이기도 합니다. 그래서 “닫으면 확실하다”로 기억합니다.' },
      ] } },
    { label: '자동으로 닫기', title: '블록이 끝나면 저절로 닫혀요', aim: 'with로 파일 열기',
      paragraphs: [
        '`with open(…) as f:`는 들여쓴 블록이 끝날 때 파일을 **자동으로 닫습니다**. 블록 안에서 에러가 나도 닫습니다.',
        '손을 떼면 저절로 덮이는 공책입니다. 들여쓴 줄이 공책이 펴져 있는 시간입니다.',
      ], takeaway: '앞으로 파일은 `with`로 엽니다.',
      examples: autoClose },
    { label: '메뉴판 쓰기', title: '메뉴판을 한 줄씩 적어요', aim: 'with와 for, items를 함께 쓰기',
      paragraphs: [
        '`with` 안에서 `menu.items()`를 돌며 `이름,가격` 모양으로 한 줄씩 씁니다. 가운데 쉼표는 다시 읽을 때 **자를 자리**입니다.',
        '사물함을 하나씩 열어 이름표와 값을 공책 한 줄에 옮겨 적습니다.',
      ], takeaway: '변수를 바꿔도 다시 쓰기 전까지 파일은 그대로입니다.',
      examples: menuLines },
    { label: 'with 밖', title: '블록 밖에서는 이미 닫혔어요', aim: '닫힌 파일에 쓰는 ValueError 고치기',
      paragraphs: [
        '들여쓰지 않은 `f.write()`는 블록이 끝난 뒤에 실행됩니다. 그때 `f`는 닫혀 있어서 `ValueError: I/O operation on closed file.`이 납니다.',
        '이미 덮인 공책에 적으려 한 것입니다. 첫 줄은 덮기 전에 적었으므로 남아 있습니다.',
      ], takeaway: '파일에 하는 일은 모두 `with` 안에 들여씁니다.',
      examples: outside,
      why: { title: '왜 들여쓰기로 정할까?', items: [
        { head: '어디까지인지 표시', text: '파이썬은 들여쓰기로 블록의 끝을 압니다. `if`, `for`, `def`와 같은 규칙입니다.' },
        { head: '열려 있는 동안을 짧게', text: '파일은 필요한 동안만 열어 둡니다. 읽거나 쓴 뒤의 계산은 블록 밖에서 해도 됩니다.' },
        { head: '값은 남음', text: '블록이 끝나도 `f`라는 이름과 안에서 만든 변수는 남습니다. 닫혔을 뿐입니다.' },
      ] } },
    { label: '점수표', title: '점수표를 파일로 만들어요', aim: 'with로 딕셔너리를 한 줄씩 저장하기',
      paragraphs: [
        '`scores`를 `scores.txt`에 `이름,점수` 모양으로 씁니다. 한 명의 점수를 고치면 **전체를 다시** 저장합니다.',
        '네 칸짜리 사물함을 공책 네 줄로 옮깁니다. 한 칸만 바뀌어도 새 장에 네 줄을 다시 적습니다.',
      ], takeaway: '`"w"`는 줄을 더하지 않고 새로 씁니다.',
      examples: scoreFile,
      exercise: [{ question: '실습 2 · 점수표 저장', steps: ['`scores`(김민수 85, 이서연 92, 박지훈 58, 최유진 74)를 `scores.txt`에 `이름,점수`로 한 줄씩 씁니다.', '`f.closed`를 출력해 닫혔는지 확인합니다.', '박지훈의 점수를 68로 바꿔 다시 저장하면 몇 줄인지 예상합니다.'] }] },
  ],
  [
    { label: '통째로', title: '파일 전체를 문자열로 읽어요', aim: 'read로 읽은 값의 자료형 확인하기',
      paragraphs: [
        '`"r"` 모드로 열고 `f.read()`를 부르면 파일 전체가 **문자열 하나**로 돌아옵니다. 줄바꿈 `\\n`도 그 안에 들어 있습니다.',
        '공책 한 쪽을 사진으로 찍는 것과 같습니다. 네 줄이 보여도 사진은 한 장입니다.',
      ], takeaway: '읽은 자리는 끝에 있으므로 다시 읽으려면 다시 엽니다.',
      examples: wholeRead },
    { label: '한 줄씩', title: '줄 사이에 빈 줄이 생겨요', aim: 'for로 한 줄씩 읽고 strip으로 다듬기',
      paragraphs: [
        '`for line in f:`는 한 바퀴에 **한 줄씩** 꺼냅니다. 줄 끝의 `\\n`도 함께 나오므로 `print(line)`하면 줄이 두 번 바뀝니다.',
        '공책을 손가락으로 짚으며 한 줄씩 읽어 줍니다. `strip()`은 줄 끝에 붙은 줄바꿈을 떼어 냅니다.',
      ], takeaway: '한 줄씩 읽으면 `line.strip()`부터 합니다.',
      examples: byLines },
    { label: '줄 목록 (선택)', title: '줄들을 리스트로 받아요', aim: 'readlines로 줄 수 세고 번호로 꺼내기',
      paragraphs: [
        '`f.readlines()`는 모든 줄을 **리스트**로 돌려줍니다. 줄 수를 세거나 번호로 꺼낼 때 씁니다.',
        '공책을 줄마다 잘라 화물 기차에 한 칸씩 싣는 것과 같습니다.',
      ], takeaway: '줄마다 무언가를 할 때는 `for line in f`로 충분합니다.',
      examples: lineList },
    { label: '딕셔너리로', title: '한 줄을 사물함에 되돌려요', aim: 'strip, split, int를 차례로 쓰기',
      paragraphs: [
        '읽은 줄은 문자열입니다. `strip()`으로 줄 끝을 떼고, `split(",")`으로 자르고, `int()`로 숫자로 바꿔 딕셔너리에 담습니다.',
        '쓸 때 넣어 둔 쉼표가 가위질할 자리입니다. 공책의 한 줄을 이름표와 값으로 나눠 다시 사물함에 넣습니다.',
      ], takeaway: '쓸 때 정한 모양대로 읽을 때 되돌립니다.',
      examples: backToDict },
    { label: 'int 빼면', title: '파일에서 읽은 5000은 글자예요', aim: '읽은 값의 자료형 확인하기',
      paragraphs: [
        '파일에서 읽은 값은 숫자처럼 보여도 **문자열**입니다. `int()`를 빼면 담을 때는 조용하다가 더할 때 `TypeError`가 납니다.',
        '공책에 적힌 5000은 글자입니다. 계산하려면 숫자 상자로 옮겨 담아야 합니다.',
      ], takeaway: '실수한 줄과 멈춘 줄이 다를 수 있습니다.',
      examples: noInt,
      why: { title: '왜 읽으면 전부 글자일까?', items: [
        { head: '글자만 적었으니까', text: '`write()`가 문자열만 받았습니다. 정수였다는 사실은 파일에 적히지 않습니다.' },
        { head: '추측하지 않음', text: '`010`은 숫자 10일 수도 있고 전화번호의 앞자리일 수도 있습니다. 파이썬은 마음대로 정하지 않습니다.' },
        { head: '자료형도 남기려면', text: '숫자와 글자를 구분해 적는 양식이 있습니다. 9-5의 JSON입니다.' },
      ] } },
    { label: '없는 파일', title: '없는 파일은 읽을 수 없어요', aim: 'FileNotFoundError 읽기',
      paragraphs: [
        '`"r"`은 파일이 없으면 `FileNotFoundError`로 멈춥니다. `"w"`는 **없으면 새로 만들기** 때문에 이름을 잘못 적어도 조용합니다.',
        '없는 공책은 펼쳐 볼 수 없지만, 새로 쓰겠다고 하면 새 공책을 꺼내 줍니다.',
      ], takeaway: '맨 아래 줄에서 파일 이름을 확인합니다.',
      examples: absent },
    { label: '평균', title: '저장한 점수로 평균을 구해요', aim: '파일을 읽어 딕셔너리로 되돌리고 계산하기',
      paragraphs: [
        '`scores.txt`를 한 줄씩 읽어 딕셔너리 `scores2`로 되돌리고 **평균**을 구합니다. 9-2에서 쓴 코드를 거꾸로 따라갑니다.',
        '공책의 네 줄을 사물함 네 칸으로 되돌린 뒤 값을 모두 꺼내 계산합니다.',
      ], takeaway: '평균이 나오면 `int()`까지 잘된 것입니다.',
      examples: average,
      exercise: [{ question: '실습 3 · 평균 점수', steps: ['`scores.txt`를 읽어 딕셔너리 `scores2`로 되돌립니다. 점수는 숫자로 바꿉니다.', '평균을 출력해 `77.25`인지 확인합니다.', '`int()`를 빼면 어느 줄에서 멈출지 예상합니다.'] }] },
  ],
  [
    { label: '끝에 쓰기', title: '실행할 때마다 한 줄씩 쌓여요', aim: '"a"와 "w"의 결과 비교하기',
      paragraphs: [
        '`"a"`(append) 모드는 예전 내용을 두고 **끝에 이어 씁니다**. 같은 셀을 두 번 실행하면 같은 줄이 두 번 적힙니다.',
        '주문 장부의 마지막 줄 다음에 새 주문을 적는 것과 같습니다. 어제 주문을 지우지 않습니다.',
      ], takeaway: '`"a"` 셀은 다시 실행하기 전에 한 번 더 생각합니다.',
      examples: addLines },
    { label: '세 모드', title: '지울지, 이을지, 볼지 정해요', aim: 'w, a, r를 상황에 맞게 고르기',
      paragraphs: [
        '**모드**(mode)는 파일을 어떤 용도로 열지 정하는 값입니다. `"w"`는 새로 쓰기, `"a"`는 이어 쓰기, `"r"`은 읽기입니다.',
        '지우개와 펜, 펜, 돋보기를 드는 차이입니다. 돋보기로는 적을 수 없습니다.',
      ], takeaway: '모드를 적지 않으면 `"r"`입니다.',
      examples: modes,
      why: { title: '왜 메뉴판은 "w", 장부는 "a"일까?', items: [
        { head: '지금 상태 하나', text: '메뉴판은 지금 파는 메뉴와 가격만 맞으면 됩니다. 바뀔 때마다 통째로 새로 씁니다.' },
        { head: '쌓이는 기록', text: '주문은 하나하나가 모두 필요합니다. 새 주문이 앞 주문을 지우면 안 됩니다.' },
        { head: '스스로 묻기', text: '“예전 내용이 아직 필요한가?”에 그렇다고 답하면 `"a"`, 아니면 `"w"`입니다.' },
      ] } },
    { label: '있는지 확인', title: '열기 전에 서랍부터 봐요', aim: 'os.path.exists로 FileNotFoundError 막기',
      paragraphs: [
        '`os.path.exists(이름)`은 파일이 있으면 `True`, 없으면 `False`를 돌려줍니다. `os`는 파일과 폴더를 다루는 **표준 라이브러리**이며 `import os`로 불러옵니다.',
        '서랍에서 공책을 꺼내기 전에 그 공책이 있는지 들여다보는 일입니다. 없으면 펼치지 않고 알려 줍니다.',
      ], takeaway: '먼저 확인하면 에러 대신 안내를 보여 줄 수 있습니다.',
      examples: looking },
    { label: '파일 목록 (선택)', title: '서랍 안에 무엇이 있나요?', aim: 'os.listdir로 폴더 안 이름 보기',
      paragraphs: [
        '`os.listdir(".")`은 폴더 안의 이름을 **리스트**로 돌려줍니다. `"."`은 현재 작업 폴더입니다. 순서가 정해져 있지 않아 `sorted()`로 정렬합니다.',
        '서랍을 열어 공책 제목을 죽 읽는 것과 같습니다.',
      ], takeaway: '파일을 못 찾을 때 어느 폴더를 보고 있는지 확인합니다.',
      examples: listing },
    { label: '지우기', title: '지운 파일은 휴지통에 없어요', aim: 'os.remove를 확인한 뒤 쓰기',
      paragraphs: [
        '`os.remove(이름)`은 파일을 지웁니다. **휴지통을 거치지 않으므로** 되돌릴 수 없습니다. 없는 파일을 지우면 `FileNotFoundError`입니다.',
        '공책을 분쇄기에 넣는 것과 같습니다. 이름표를 두 번 확인합니다.',
      ], takeaway: '지울 때도 먼저 있는지 확인합니다.',
      examples: removing },
    { label: '기록장', title: '한 줄씩 남기는 기록장을 만들어요', aim: '함수 두 개로 기록하고 보여 주기',
      paragraphs: [
        '`add_log(message)`는 `"a"`로 한 줄을 이어 쓰고, `show_log()`는 **먼저 확인한 뒤** 번호를 붙여 출력합니다. 파일을 다루는 일을 함수에 모읍니다.',
        '장부에 적는 직원과 읽어 주는 직원을 따로 두는 셈입니다. 장부가 없으면 없다고 말합니다.',
      ], takeaway: '파일이 없어도 멈추지 않습니다.',
      examples: logBook,
      exercise: [{ question: '실습 4 · 기록장', steps: ['`add_log(message)`를 만들어 `문 열기`, `원두 입고`, `마감 정산`을 `log.txt`에 남깁니다.', '`show_log()`가 `1. 문 열기`처럼 번호를 붙여 출력하게 합니다.', '`log.txt`를 지운 뒤 `show_log()`를 부르면 `기록이 없습니다`가 나오는지 봅니다.'] }] },
  ],
  [
    { label: '쉼표 문제', title: '이름에 쉼표가 있으면 어떻게 될까요?', aim: '한 줄 방식의 한계 확인하기',
      paragraphs: [
        '`이름,가격` 방식은 쉼표를 **구분자**(값과 값을 나누는 글자)로 씁니다. 이름에도 쉼표가 있으면 세 조각으로 잘려 `ValueError`가 납니다.',
        '가위질할 자리를 쉼표로 표시했는데 이름 안에도 같은 표시가 있는 상황입니다.',
      ], takeaway: '모양을 직접 정하면 예외도 직접 막아야 합니다.',
      examples: comma },
    { label: '저장', title: '딕셔너리를 통째로 저장해요', aim: 'json.dump로 파일에 쓰기',
      paragraphs: [
        '**JSON**은 자료를 글자로 적는 공통 양식입니다. `json.dump(menu, f)`는 딕셔너리를 JSON 글자로 바꿔 파일에 씁니다. `import json`이 필요합니다.',
        '강의 07에서 주문서를 정해진 방법으로 받아 적었습니다. 사물함의 내용을 그 양식대로 공책에 옮겨 적습니다.',
      ], takeaway: '파일을 여닫는 방법은 그대로 `with`입니다.',
      examples: dumping,
      why: { title: '왜 양식을 정해 둘까?', items: [
        { head: '되돌릴 수 있음', text: '글자는 따옴표로 감싸고 숫자는 그대로 적습니다. 읽는 쪽이 무엇이 숫자인지 압니다.' },
        { head: '쉼표도 안전', text: '이름은 따옴표 안에 있으므로 이름 속 쉼표에서 잘리지 않습니다.' },
        { head: '다른 프로그램도 읽음', text: '앱과 서버, 다른 언어도 같은 양식을 읽습니다. 그래서 설정 파일과 앱의 자료 교환에 많이 씁니다.' },
      ] } },
    { label: '불러오기', title: '숫자는 숫자 그대로 돌아와요', aim: 'json.load와 한 줄 방식 비교하기',
      paragraphs: [
        '`json.load(f)`는 JSON 파일을 읽어 **파이썬 값으로 되돌려** 줍니다. 가격은 `int()` 없이도 정수입니다.',
        '양식대로 적은 공책을 보고 사물함을 그대로 다시 채웁니다. 어디에 무엇을 넣을지 이미 적혀 있습니다.',
      ], takeaway: '`strip`·`split`·`int`가 한 줄로 줄어듭니다.',
      examples: loading },
    { label: '한글 그대로', title: '한글이 이상한 번호로 보여요', aim: 'ensure_ascii와 indent 쓰기',
      paragraphs: [
        '`json.dump()`는 기본으로 한글을 `\\uc544` 같은 **유니코드 번호**로 적습니다. `ensure_ascii=False`를 넣으면 한글 그대로, `indent=2`를 넣으면 줄을 나눠 적습니다.',
        '같은 이름을 번호로 적은 공책과 한글로 적은 공책입니다. 파이썬은 둘 다 읽지만 사람은 한글 쪽만 읽을 수 있습니다.',
      ], takeaway: '한글 자료에는 `ensure_ascii=False, indent=2`를 붙입니다.',
      examples: hangul },
    { label: '리스트 저장', title: '목록도 한 번에 저장돼요', aim: 'JSON과 파이썬 값의 차이 보기',
      paragraphs: [
        '리스트 안의 딕셔너리도 그대로 저장합니다. 파일에서는 `True`가 `true`, `None`이 `null`로 적히고 **튜플은 리스트**가 됩니다.',
        '클립보드에 꽂힌 주문서를 한꺼번에 받아 적는 일입니다. 양식에 튜플 칸이 없어서 리스트 칸에 적습니다.',
      ], takeaway: '읽으면 `True`와 `None`으로 돌아옵니다.',
      examples: listSave },
    { label: 'JSON 아니면', title: '양식이 깨지면 읽지 못해요', aim: 'JSONDecodeError의 줄과 칸 읽기',
      paragraphs: [
        '`json.load()`는 양식에 맞지 않으면 `JSONDecodeError`로 멈춥니다. `line 1 column 17`은 **몇 번째 줄 몇 번째 칸**에서 막혔는지 알려 줍니다.',
        '양식에 맞지 않는 주문서는 접수되지 않습니다. 어느 칸이 문제인지 표시해 돌려줍니다.',
      ], takeaway: '긴 에러는 맨 아래 줄과 내 코드 줄만 봅니다.',
      examples: notJson },
    { label: 'VIP 찾기', title: '저장한 회원에서 VIP를 골라요', aim: '저장, 불러오기, 거르기 이어 쓰기',
      paragraphs: [
        '`members`를 `members.json`에 저장하고 다시 읽은 뒤 등급이 `"VIP"`인 이름만 **새 리스트**에 담습니다.',
        '공책에서 회원 명단을 되살린 다음, 강의 06의 체로 거릅니다.',
      ], takeaway: '불러온 뒤에는 평소에 쓰던 리스트와 같습니다.',
      examples: vip,
      exercise: [{ question: '실습 5 · VIP 회원', steps: ['회원 네 명(김민수 일반, 이서연 VIP, 박지훈 골드, 최유진 VIP)을 `members.json`에 저장합니다.', '다시 읽어 VIP의 이름만 리스트로 출력합니다. `[\'이서연\', \'최유진\']`이 나와야 합니다.', '한 명의 등급을 바꾸고 저장하지 않은 채 다시 읽으면 어떻게 될지 예상합니다.'] }] },
  ],
  [
    { label: '실습 안내', title: '지출 기록을 꺼도 남게 만들어요', aim: '오늘 완성할 저장·복원 과정 미리 보기',
      paragraphs: [
        '강의 08과 같은 지출 3건과 집계 함수를 씁니다. 달라지는 것은 하나, 자료가 **파일에도 남는다**는 점입니다.',
        '단계를 하나씩 눌러 질문, 쓰는 도구, 끝나면 보는 결과를 확인하세요. 코드는 노트북에서 직접 씁니다.',
      ], takeaway: '저장·불러오기 → 다시 켜기 → 보고서 → 자료 바꾸기.', picture: 'guide' },
    { label: '저장 함수', title: '저장과 불러오기를 함수로 만들어요', aim: '파일이 없을 때까지 다루는 함수 두 개',
      paragraphs: [
        '`save_expenses(path, records)`는 목록 전체를 JSON으로 쓰고, `load_expenses(path)`는 읽은 목록을 **돌려줍니다**. 파일이 없으면 빈 목록을 돌려줍니다.',
        '공책에 옮겨 적는 직원과 공책을 보고 되살리는 직원입니다. 공책이 없으면 빈 종이를 건넵니다.',
      ], takeaway: '`load_expenses()`의 결과는 변수에 받아야 합니다.',
      examples: saveTools },
    { label: '기본 3건', title: '처음 세 건을 저장하고 합계를 봐요', aim: '시작 자료와 확인할 값 정하기',
      paragraphs: [
        '기본 3건을 저장하고 강의 08의 함수로 전체 24,500원, 식비 23,000원, 3건을 확인합니다. 이 셀은 파일을 **초기화**하므로 처음 시작할 때만 실행합니다.',
        '새 공책의 첫 장을 쓰는 일입니다. 나중에 다시 실행하면 그동안 적은 내용이 첫 장으로 돌아갑니다.',
      ], takeaway: '값을 아는 자료로 시작해야 바뀐 것을 알아봅니다.',
      examples: firstThree },
    { label: '저장 안 하면', title: '추가했는데 파일에는 없어요', aim: '변수 변경과 저장 구분하기',
      paragraphs: [
        '`append()`는 메모리의 리스트만 바꿉니다. **저장 함수를 부르기 전에는** 파일이 바뀌지 않습니다. 파일을 고쳐도 이미 읽은 변수는 그대로입니다.',
        '화이트보드에 환불을 적었지만 공책에는 옮겨 적지 않았습니다. 공책을 다시 읽으면 환불이 없습니다.',
      ], takeaway: '추가하기 → 저장하기 → 다시 읽어 확인하기.',
      examples: unsaved,
      why: { title: '왜 자동으로 저장되지 않을까?', items: [
        { head: '서로 다른 곳', text: '변수는 메모리에, 파일은 디스크에 있습니다. `load`는 복사본을 만들 뿐 둘을 묶어 두지 않습니다.' },
        { head: '실수를 막아 줌', text: '실험하다 값을 잘못 바꿔도 저장하지 않으면 파일은 안전합니다. 다시 읽으면 돌아갑니다.' },
        { head: '저장할 때를 정함', text: '언제 저장할지는 만드는 사람이 정합니다. 보통 값을 바꾼 바로 다음 줄에 둡니다.' },
      ] } },
    { label: '다시 켜기', title: 'Restart해도 네 건이 남아 있어요', aim: '초기화 셀을 건너뛰고 복원하기',
      paragraphs: [
        'Restart한 뒤 **함수 셀만** 실행하고 `load_expenses()`로 불러옵니다. 4건, 19,500원, 18,000원이 그대로 나옵니다.',
        '화이트보드가 지워진 가게에 출근해 공책을 펴고 어제 기록을 다시 옮겨 적습니다.',
      ], takeaway: '환불 셀을 다시 실행하지 않아도 남아 있습니다.',
      examples: restart },
    { label: '보고서', title: '사람이 읽을 요약도 남겨요', aim: 'JSON 원본과 텍스트 보고서 나누기',
      paragraphs: [
        '`save_report()`는 강의 08의 집계 함수를 불러 결과를 **텍스트 파일**로 씁니다. 다시 계산할 원본은 JSON, 사람이 볼 요약은 텍스트로 나눕니다.',
        '장부는 장부대로 두고, 사장님께 드릴 한 장짜리 요약을 따로 씁니다.',
      ], takeaway: '보고서는 원본에서 언제든 다시 만들 수 있습니다.',
      examples: reports },
    { label: '자료 바꾸기', title: '하나씩 바꾸고 저장해서 비교해요', aim: '저장, 복원 뒤의 결과 예상하기',
      paragraphs: [
        '매번 기본 3건에서 시작해 **하나만** 바꾸고, 저장한 뒤 다시 읽어 집계합니다. 함수는 고치지 않습니다.',
        '공책에 한 줄을 더 적고 덮은 다음, 다시 펴서 계산합니다. 환불은 음수 한 줄이므로 또 빼지 않습니다.',
      ], takeaway: '예상 → 실행 → 변경 → 이유 설명.',
      examples: changes,
      exercise: [{ question: '직접 만들기 · 간식 추가', steps: ['기본 3건에서 간식 3,000원을 추가하고 저장합니다.', '다시 읽어 `4 27500 26000`이 나오는지 확인합니다.', '보고서를 저장하고 파일을 열어 같은 합계인지 봅니다.'] }] },
    { label: '깨진 파일', title: '없는 것과 깨진 것은 달라요', aim: '빈 목록으로 덮으면 안 되는 경우 알기',
      paragraphs: [
        '파일이 **없으면** 빈 목록으로 시작하지만, 양식이 **깨졌으면** `JSONDecodeError`로 멈춥니다. 깨진 파일에는 되살릴 수 있는 자료가 남아 있을 수 있습니다.',
        '공책이 없는 것과 공책에 물이 묻은 것의 차이입니다. 물이 묻었다고 새 공책으로 바꾸면 예전 기록까지 버립니다.',
      ], takeaway: '깨진 원본을 빈 목록으로 덮지 않습니다.',
      examples: broken,
      why: { title: '왜 빈 목록으로 바꾸지 않을까?', items: [
        { head: '0건으로 보임', text: '빈 목록을 돌려주면 합계가 0원으로 나옵니다. 에러가 없어 문제를 늦게 알아챕니다.' },
        { head: '저장하면 사라짐', text: '그 상태에서 한 건을 추가해 저장하면 원래 기록이 한 건으로 덮입니다.' },
        { head: '먼저 고치기', text: '원본을 복사해 두고 에러가 알려 준 줄과 칸을 고친 뒤 다시 읽습니다.' },
      ] } },
    { label: '카페 장부 (선택)', title: '메뉴판과 주문도 꺼도 남아요', aim: '"w"와 "a"를 한 프로그램에서 쓰기',
      paragraphs: [
        '메뉴판은 바뀔 때마다 `"w"`로 **통째로** 저장하고, 결제한 주문은 `"a"`로 **한 줄씩** 쌓습니다. 시작할 때 `load_menu()`로 한 번 읽습니다.',
        '벽의 메뉴판은 새로 써서 붙이고, 주문 장부는 마지막 줄 다음에 이어 적습니다.',
      ], takeaway: '무엇을 파일에 남길지는 만드는 사람이 정합니다.',
      examples: cafe },
    { label: 'AI와 확인', title: '무엇이 남아야 하는지부터 알려 줘요', aim: '저장 규칙과 확인할 값을 주는 프롬프트',
      paragraphs: [
        '“저장하게 해 줘”라고만 하면 AI가 **파일 형식과 모드**를 대신 정합니다. 깨진 파일을 빈 목록으로 바꿔 버리는 코드를 줄 수도 있습니다.',
        '스위치를 하나씩 켜 보세요. 파일 형식, 저장 규칙, 없는 파일과 깨진 파일, 확인할 값을 넣을 때마다 답이 달라집니다. 답은 미리 만든 예시이며 실제 AI를 부르지 않습니다.',
      ], takeaway: '무엇이 남아야 하는지 알려 주고, Restart해서 확인합니다.', picture: 'prompt' },
    { label: '다시 보기', title: '꺼도 남는 기록을 만들었어요', aim: '강의 09 정리와 강의 10 예고',
      paragraphs: [
        '열고 쓰고 닫고, `with`로 자동으로 닫고, 읽어서 되돌리고, JSON으로 통째로 저장했습니다. 같은 지출 3건을 저장하고 되살려 같은 합계를 얻었습니다.',
        '다른 노트북에서 이 함수를 쓰려면 정의를 또 복사해야 합니다. 강의 10의 **모듈**에서 함수를 파일에 모아 불러옵니다.',
      ], takeaway: '저장과 불러오기는 직접 불러야 일어납니다.', picture: 'flow' },
  ],
]

/* ---------------------------------------------------------------- help */

const colab: HelpItem = { q: 'Colab에서 만든 파일이 다음 날 없어요', at: [0], steps: ['Colab은 빌린 컴퓨터에서 실행됩니다. 커널을 Restart하면 파일이 남지만, 런타임이 삭제되면 만든 파일도 함께 사라집니다.', '남겨야 할 파일은 왼쪽 `파일` 창에서 내려받습니다.', '내 컴퓨터의 VS Code에서 실행하면 폴더에 그대로 남습니다.'] }

export const stuck: readonly (readonly HelpItem[])[] = [
  [
    { q: "NameError: name 'f' is not defined", at: [1, 2], steps: ['`f = open(…)` 셀을 먼저 실행했는지 봅니다.', '`open(…)`만 쓰고 `f`에 담지 않았는지도 확인합니다.'] },
    { q: '(에러 없이) 파일이 안 보여요', at: [1, 6], steps: ['`import os` 다음 `print(os.getcwd())`로 현재 작업 폴더를 확인합니다. 이름만 쓴 파일은 그 폴더에 생깁니다.', '탐색기의 새로 고침을 누릅니다.'] },
    { q: '(에러 없이) 한 줄에 붙어서 적혀요', at: [3, 6], steps: ['`write()`에 넣은 글자의 끝에 `\\n`이 있는지 봅니다.', '줄마다 `"…\\n"`으로 고쳐 다시 실행합니다.'] },
    { q: 'TypeError: write() argument must be str, not int', at: [4], steps: ['숫자를 그대로 넣었는지 봅니다.', '`str(4500)`이나 `f"{price}\\n"`으로 문자열을 만들어 넣습니다.', '파일이 아직 열려 있으므로 마저 쓰고 `f.close()`합니다.'] },
    { q: '(에러 없이) 예전 내용이 사라졌어요', at: [5], steps: ['같은 이름을 `"w"`로 다시 열었는지 봅니다. 여는 순간 지워집니다.', '이어서 적으려면 9-4의 `"a"`를 씁니다.'] },
    colab,
  ],
  [
    { q: '(에러 없이) 파일이 비어 있어요', at: [0], steps: ['`f.close()`를 실행했는지 봅니다. 글자가 아직 대기 칸에 있을 수 있습니다.', '`with`로 바꾸면 블록이 끝날 때 닫힙니다.'] },
    { q: 'ValueError: I/O operation on closed file.', at: [1, 3], steps: ['`f.write()`가 `with` 아래로 들여쓰여 있는지 봅니다.', '들여쓰기를 맞춰 블록 안으로 옮깁니다.'] },
    { q: "SyntaxError: expected ':'", at: [1, 2], steps: ['`with open(…) as f` 줄 끝에 콜론 `:`이 있는지 봅니다.', '`open(` 괄호가 닫혔는지도 확인합니다.'] },
    { q: '(에러 없이) 마지막 줄만 남아요', at: [2, 4], steps: ['`with open(…, "w")`가 `for` 안에 들어갔는지 봅니다. 바퀴마다 지우고 새로 쓴 것입니다.', '`with`를 바깥에, `for`를 안쪽에 둡니다.'] },
  ],
  [
    { q: "FileNotFoundError: [Errno 2] No such file or directory: 'menu.txt'", at: [0, 1, 5], steps: ['맨 아래 줄의 파일 이름에 오타가 없는지 봅니다.', '노트북 맨 위의 준비 셀을 실행했는지 확인합니다.', '`os.getcwd()`로 현재 작업 폴더를 확인합니다.'] },
    { q: '(에러 없이) 줄 사이에 빈 줄이 나와요', at: [1], steps: ['`print(line)`의 줄 끝에 이미 `\\n`이 있습니다.', '`print(line.strip())`으로 바꿉니다.'] },
    { q: "(에러 없이) 두 번째 read()가 ''예요", at: [0], steps: ['한 번 읽으면 읽던 자리가 끝에 있습니다.', '첫 결과를 변수에 담아 쓰거나 파일을 다시 엽니다.'] },
    { q: 'TypeError: can only concatenate str (not "int") to str', at: [3, 4, 6], steps: ['파일에서 읽은 값을 `int()`로 바꿨는지 봅니다.', '담는 줄을 `loaded[name] = int(price)`로 고치고 다시 읽습니다.'] },
    { q: 'ValueError: not enough values to unpack (expected 2, got 1)', at: [3, 6], steps: ['파일에 빈 줄이 있는지 봅니다. 빈 줄에는 자를 쉼표가 없습니다.', '빈 줄을 지우거나 `if line.strip():`으로 건너뜁니다.'] },
  ],
  [
    { q: '(에러 없이) 같은 줄이 두 번 적혔어요', at: [0, 5], steps: ['`"a"` 셀을 두 번 실행했는지 봅니다. 실행할 때마다 한 줄이 늘어납니다.', '처음부터 다시 하려면 노트북의 준비 셀로 파일을 비웁니다.'] },
    { q: "NameError: name 'os' is not defined", at: [2, 3, 4], steps: ['`import os` 셀을 실행했는지 봅니다.', 'Restart했다면 `import` 셀부터 다시 실행합니다.'] },
    { q: 'UnsupportedOperation: not writable', at: [1], steps: ['`"r"`로 연 파일에 쓰려고 했는지 봅니다.', '쓰려면 `"w"`나 `"a"`로 다시 엽니다. `"w"`로 연 파일을 읽으면 `not readable`이 나옵니다.'] },
    { q: "FileNotFoundError: … 'note.txt'", at: [4], steps: ['이미 지운 파일을 또 지우려 했는지 봅니다.', '`if os.path.exists("note.txt"):` 안에서 지웁니다.'] },
  ],
  [
    { q: 'ValueError: too many values to unpack (expected 2)', at: [0], steps: ['`split(",")`의 결과가 몇 조각인지 출력해 봅니다.', '값 안에 쉼표가 있을 수 있으면 JSON으로 저장합니다.'] },
    { q: "TypeError: dump() missing 1 required positional argument: 'fp'", at: [1, 4, 6], steps: ['`json.dump(menu)`처럼 파일을 빠뜨렸는지 봅니다.', '`json.dump(menu, f, …)`로 자료와 파일을 함께 넣습니다.'] },
    { q: '(에러 없이) 한글이 \\uc544…로 적혔어요', at: [1, 3], steps: ['고장이 아닙니다. `json.load()`로 읽으면 한글로 돌아옵니다.', '`ensure_ascii=False`를 넣어 다시 저장합니다.'] },
    { q: 'JSONDecodeError: Expecting value: line 1 column 1 (char 0)', at: [2, 5, 6], steps: ['JSON으로 저장한 파일이 맞는지, 비어 있지 않은지 열어 봅니다.', '`"w"`로 열기만 하고 저장하지 않았다면 다시 저장합니다.'] },
    { q: 'TypeError: Object of type set is not JSON serializable', at: [4], steps: ['JSON에는 집합을 넣을 수 없습니다.', '`list(집합)`으로 바꿔 저장합니다.'] },
  ],
  [
    { q: "NameError: name 'load_expenses' is not defined", at: [1, 4], steps: ['Restart했다면 함수도 사라집니다. `import`와 `def` 셀을 먼저 실행합니다.', '기본 3건 셀은 건너뜁니다.'] },
    { q: '(에러 없이) 환불이 사라졌어요', at: [3, 4], steps: ['Restart 뒤에 기본 3건 셀을 실행했는지 봅니다. 파일을 3건으로 다시 씁니다.', '환불을 추가하고 `save_expenses()`를 불렀는지도 확인합니다.'] },
    { q: "TypeError: 'NoneType' object is not iterable", at: [1, 3, 5], steps: ['`expenses = save_expenses(…)`처럼 저장 함수의 결과를 담았는지 봅니다. 저장 함수는 `None`을 돌려줍니다.', '`expenses = load_expenses(EXPENSE_FILE)`로 다시 읽습니다.'] },
    { q: '(에러 없이) 환불이 두 건이에요', at: [3, 6], steps: ['추가하는 셀을 두 번 실행했는지 봅니다.', '기본 3건 셀부터 다시 시작해 한 번만 추가합니다.'] },
    { q: 'JSONDecodeError: Extra data', at: [7], steps: ['JSON 파일을 `"a"`로 열어 이어 붙였는지 봅니다.', '목록에 `append()`한 뒤 전체를 `"w"`로 저장합니다.'] },
    { q: '(에러 없이) 파일을 고쳤는데 메뉴가 그대로예요', at: [8], steps: ['파일은 준비 칸을 실행할 때 한 번만 읽습니다.', '`menu = load_menu()`를 다시 실행합니다.'] },
    { ...colab, at: [4] },
  ],
]

export const deeper: readonly (readonly HelpItem[])[] = [
  [
    { q: '다른 폴더에 만들 수 있나요?', at: [1, 2], steps: ['`open("data/memo.txt", "w", encoding="utf-8")`처럼 폴더 이름을 앞에 붙입니다.', '`data` 폴더가 없으면 `FileNotFoundError`입니다. 폴더는 `os.makedirs("data", exist_ok=True)`로 만듭니다.'] },
    { q: '실수로 지우는 일을 막으려면?', at: [5], steps: ['`"x"` 모드는 파일이 이미 있으면 `FileExistsError`로 멈춥니다.', '처음 한 번만 만들 파일에 씁니다.'] },
  ],
  [
    { q: '파일 두 개를 함께 열 수 있나요?', at: [1, 2], steps: ['`with open("a.txt", encoding="utf-8") as src, open("b.txt", "w", encoding="utf-8") as dst:`처럼 쉼표로 이어 씁니다.', '한 파일을 읽으며 다른 파일에 쓸 때 씁니다.'] },
    { q: '닫지 않고 바로 옮기려면?', at: [0], steps: ['`f.flush()`는 대기 칸의 글자를 바로 내보냅니다.', '오래 열어 두는 기록 파일에서 쓰며, 보통은 `with`로 닫는 것으로 충분합니다.'] },
  ],
  [
    { q: 'readline()은 무엇인가요?', at: [1, 2], steps: ['부를 때마다 한 줄씩 돌려주고, 더 없으면 빈 문자열을 돌려줍니다.', '`while True:`와 함께 쓴 코드는 `for line in f:`와 같은 일을 합니다.'] },
    { q: '아주 큰 파일은 어떻게 읽나요?', at: [0, 1], steps: ['`read()`와 `readlines()`는 전체를 메모리에 올립니다.', '`for line in f:`는 한 줄씩 다루므로 큰 파일도 읽을 수 있습니다.'] },
  ],
  [
    { q: 'pathlib이 있는 코드는 어떻게 읽나요?', at: [2, 3], steps: ['`from pathlib import Path` 다음 `Path("menu.txt").exists()`는 `os.path.exists("menu.txt")`와 같은 일을 합니다.', '`Path("menu.txt").read_text(encoding="utf-8")`은 열고 읽고 닫기를 한 번에 합니다.'] },
    { q: '기록에 시각도 남기려면?', at: [5], steps: ['`from datetime import datetime` 다음 `datetime.now()`가 지금 시각을 돌려줍니다.', '`f"{datetime.now()} {message}\\n"`으로 한 줄을 만듭니다.'] },
  ],
  [
    { q: 'dumps와 loads는 무엇이 다른가요?', at: [1, 2], steps: ['끝에 `s`가 붙으면 파일이 아니라 **문자열**과 주고받습니다.', '`json.dumps(menu, ensure_ascii=False)`는 JSON 글자를 문자열로 돌려줍니다.'] },
    { q: '엑셀로 열 파일은 어떻게 만드나요?', at: [0], steps: ['`csv` 라이브러리는 값 안의 쉼표를 따옴표로 감싸 줍니다.', '강의 12의 pandas에서 CSV 파일을 읽고 씁니다.'] },
  ],
  [
    { q: '금액이 빠진 기록도 저장되나요?', at: [1, 6], steps: ['저장됩니다. JSON은 **글자의 양식**만 검사하고 지출 규칙은 검사하지 않습니다.', '읽은 뒤 `"amount" in record`로 확인합니다. 빠진 금액을 0원으로 채우지 않습니다.'] },
    { q: '실무에서도 JSON 파일에 저장하나요?', at: [5, 8], steps: ['설정이나 작은 자료에는 많이 씁니다.', '여러 사람이 동시에 쓰거나 “오늘 딸기라테 몇 잔?”처럼 자주 찾아야 하면 데이터베이스를 씁니다.'] },
  ],
]
