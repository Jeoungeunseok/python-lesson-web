import { ChapterFrame, type ChapterScene } from './IntroLesson'
import { Rich } from './rich'
import { HelpList, type HelpItem, forScene } from './help'
import { lectureParts, twelfthLecture, type Route } from './course'
import { FitScene } from './flow'
import { SixParts } from './data12'
import { ArrayMathScene, ArrayScene, LibraryScene, NumpyMoviesScene, SelectScene } from './numpy12'
import { numpySceneIntros } from './numpyConcept12'
import { CsvScene, DataFrameConcept, DataFrameScene, MarriageScene, SeriesScene } from './pandas12'
import { NotebookLink, type NotebookKey } from './notebooks'
import { MatplotlibScene, matplotlibIntros } from './matplotlib12'

/* Lecture 12 · 파이썬 라이브러리, split into parts (12-1 NumPy, 12-2 pandas, 12-3 Matplotlib+Seaborn).
   Chapter docs: docs/chapters/chapter-12.md. Definitions come first and comparisons after (CLAUDE.md). */

const library = [
  { label: 'for로 구하면', title: '관람등급별 관객 수를 for로 구하면?', aim: '반복문으로 등급별 합계 구하기', paragraphs: ['2026년 8월 영화 4편의 기록입니다(KOBIS 자료). Chapter 7·8에서 지출 합계를 구했던 것처럼 반복문과 딕셔너리로 **관람등급별 관객 수 합계**를 구합니다.', '한 편씩 꺼내 등급을 보고, 그 등급의 칸이 없으면 0으로 만든 뒤 관객 수를 더합니다. 결과는 12세이상관람가 7,322,787명, 15세이상관람가 9,690,158명입니다.', '여기까지는 지금까지 배운 문법으로 충분합니다. 그런데 이 결과를 표로 보고, 100만 명 넘는 영화만 고르고, 파일로 저장하고, 막대그래프까지 그리려면 무엇이 더 필요할까요?'], takeaway: '합계 하나에 7줄이 들었습니다. 할 일이 늘면 코드도 늘어납니다.' },
  { label: '직접 짜면?', title: '남은 일도 직접 짜면 어떻게 될까요?', aim: '직접 짠 코드와 라이브러리 비교하기', paragraphs: ['같은 일을 지금까지 배운 문법으로 직접 짠 코드와, 라이브러리로 쓴 코드를 나란히 놓았습니다. 위 버튼으로 할 일을 바꿔 보세요.', '100만 명 넘는 영화만 고르려면 반복문 4줄이 필요하고, 파일로 저장하려면 열 이름·쉼표·줄바꿈을 직접 적어야 합니다. 제목에 쉼표가 들어 있으면 칸이 밀리는 문제도 직접 막아야 합니다. 막대그래프는 글자로 흉내 낼 수밖에 없습니다.', '라이브러리는 이런 일을 함수 한 줄로 합니다. 많은 사람이 써 보면서 예외를 고쳐 두었고, 무거운 계산은 C 언어로 만든 부분이 맡아 빠릅니다.'], takeaway: '라이브러리를 쓰는 이유: **짧고, 믿을 만하고, 빠르다**' },
  { label: '라이브러리란?', title: '라이브러리는 무엇일까요?', aim: '라이브러리의 뜻과 비유 알기', paragraphs: ['**라이브러리**(library)는 자주 쓰는 기능을 다른 개발자들이 미리 만들어 **모아 둔 코드 묶음**입니다. 설치한 뒤 `import`로 가져오고, `이름.도구(재료)` 모양으로 씁니다. Chapter 9에서 쓴 `json`도 라이브러리입니다.', '공구가 가득 든 공구함과 같습니다. 그림은 ① 공구함이 배달되고(설치) ② 뚜껑을 열고(import) ③ 짧은 이름표를 붙이고(`as np`) ④ 공구 하나를 꺼내 쓰는(`np.array`) 순서로 움직입니다.', 'Chapter 8의 함수가 레시피 카드 한 장, Chapter 10의 모듈이 카드를 모은 파일이라면, 라이브러리는 공구함입니다. 이번 강의의 세 공구함 중 **NumPy**는 숫자를 한꺼번에 계산하고, **pandas**는 이름표가 붙은 표를 다루고, **Matplotlib**은 그래프를 그립니다.'], takeaway: '라이브러리로 하는 일은 늘 두 가지, **가져오기**(`import`)와 **쓰기**(`이름.도구(재료)`)입니다.' },
  { label: '미리 보기', title: '완성품을 먼저 실행해 볼까요?', aim: '세 라이브러리를 쓴 완성 코드 보기', paragraphs: ['이번 강의를 마치면 쓸 수 있게 될 코드입니다. 지금은 문법을 몰라도 됩니다.', '실행하기 전에 예상해 보세요. 출력이 몇 가지 나올까요? 등급별 합계는 for 7줄의 결과와 같을까요?', '‘실행 결과 · 칸별로 보기’를 누르면 결과마다 어느 칸의 어느 줄에서 나왔는지 함께 보입니다. 화면 출력은 ②③⑤ 세 가지이고, ④는 파일을 만들고, ⑥은 그래프를 그립니다.'], takeaway: 'for 7줄로 구한 합계와 같은 값을 라이브러리가 구했습니다. 새로 배우는 것은 **도구 이름과 쓰는 법**입니다.' },
  { label: '여섯 칸', title: '완성품을 여섯 칸으로 나눠 봐요', aim: '미리 보기 코드의 여섯 칸 알기', paragraphs: ['방금 실행한 코드를 하는 일에 따라 여섯 칸으로 나눕니다. ① 도구 꺼내기 ② 숫자 판 ③ 표 ④ 파일 ⑤ 묶기 ⑥ 그림입니다. 칸을 누르면 코드의 해당 줄이 표시됩니다.', '지금부터는 칸을 하나씩 떼어 부품을 익히고, 마지막 12-3-3에서 영화 2,000행으로 다시 조립합니다. 부품을 익힐 때는 결과를 눈으로 확인하기 쉬운 작은 예제(숫자 몇 개, 도시 4곳 인구, 반별 점수)를 씁니다.', '②번 숫자 판만 챕터가 다섯 개입니다. 표의 값도, 그래프에 넘기는 값도 결국 숫자 판이라서 나머지 칸이 모두 이 칸 위에서 돌아가기 때문입니다.'], takeaway: '`records` 리스트와 딕셔너리, `>= 1000000` 비교는 이미 아는 코드입니다.' },
  { label: '설치와 import', title: '설치와 import는 다른 일이에요', aim: '설치와 가져오기 구분하기', paragraphs: ['**설치**는 NumPy 같은 라이브러리를 현재 파이썬 환경에 준비하는 일입니다. **import**는 지금 실행하는 코드에서 그 도구를 쓸 이름을 가져오는 일입니다.', '공구함을 들여놓는 일이 설치이고, 작업할 때 꺼내는 일이 import입니다. NumPy는 현재 환경에 설치하고, 파이썬에 포함된 `json`은 바로 import합니다.', 'Restart한 뒤 import 셀을 건너뛰고 아래 셀만 실행하면 `NameError`가 납니다. 커널이 `np`라는 이름을 잊었기 때문입니다.'], takeaway: '도구를 쓰려면 먼저 꺼내야 합니다. Restart 후에는 import 셀부터 다시 실행합니다.' },
  { label: 'import 두 모양', title: '가져오는 모양은 두 가지예요', aim: 'import의 두 모양과 별명 읽기', paragraphs: ['`import 공구함.칸 as 별명`과 `from 공구함 import 칸 as 별명`은 같은 도구를 가져옵니다. 교재나 검색 결과에서 두 모양을 모두 만나니 둘 다 읽을 수 있으면 됩니다. `plt`는 Matplotlib의 그래프용 칸 `pyplot`에 붙이는 별명입니다.', '가져온 별명은 모두 같은 방법으로 읽습니다. `pd.read_csv(...)`는 pandas 공구함 안의 `read_csv` 도구에 파일 이름을 재료로 맡기고, `plt.bar(x, y)`는 pyplot 칸의 `bar` 도구로 막대를 그리고, `np.array(...)`는 numpy의 `array` 도구로 배열을 만듭니다.', '`np`·`pd`·`plt`는 많은 사람이 쓰는 약속이라 그대로 따릅니다.'], takeaway: '별명 뒤의 점(`.`)은 “공구함 안의”라는 뜻입니다. 별명.도구(재료)' },
] satisfies ChapterScene[]

const array = [
  { label: '배열이란?', title: '배열은 무엇일까요?', aim: 'NumPy와 배열의 뜻 알기', paragraphs: ['**NumPy**(Numerical Python)는 다차원 배열과 수치 연산을 효율적으로 처리하는 라이브러리입니다. 숫자를 많이, 빠르게 계산하려고 씁니다.', '**배열**(array)은 같은 자료형의 값을 일정한 모양(행·열)으로 늘어놓은 NumPy의 자료형입니다. 리스트와 비슷하지만 for 없이 칸마다 한 번에 계산할 수 있습니다.', '칸 크기가 일정한 달걀판과 같습니다. 칸마다 숫자 하나가 들어가고, 줄 수와 칸 수(모양)가 정해져 있으며, 한 판에는 같은 종류의 달걀만 담습니다.'], takeaway: '배열 = 모양이 정해진 판 + 한 종류의 값' },
  { label: '리스트에서 배열로', title: '리스트로 배열을 만들어요', aim: 'np.array로 1차원·2차원 배열 만들기', paragraphs: ['`np.array(리스트)`가 리스트를 받아 배열을 돌려줍니다. 리스트를 변수에 담아 넘겨도 되고, 괄호 안에 바로 써도 됩니다.', '출력에 쉼표가 없다는 점이 리스트와 다릅니다. `[1, 2, 3, 4, 5]`는 리스트, `[1 2 3 4 5]`는 배열입니다.', '바깥 리스트 안에 같은 길이의 리스트 두 개를 넣으면 2줄 × 3칸 배열이 됩니다. 안쪽 리스트 하나가 **한 줄(행)**입니다.'], takeaway: '안쪽 리스트 하나 = 배열의 한 줄' },
  { label: '차원', title: '차원은 번호가 몇 개 필요한지예요', aim: '차원과 shape 읽기', paragraphs: ['**차원**은 숫자를 늘어놓은 방향의 수입니다. 어느 칸인지 말할 때 **번호가 몇 개 필요한지** 세면 됩니다. 0차원은 번호가 필요 없고, 1차원은 `[칸]`, 2차원은 `[줄, 칸]`, 3차원은 `[판, 줄, 칸]`입니다.', '달걀 하나, 달걀 한 줄, 달걀 한 판, 판을 쌓은 상자로 떠올리면 됩니다.', '차원 수는 맨 앞 여는 괄호 `[`의 겹 수나 shape 괄호 안 숫자의 개수로 셉니다. shape는 바깥 → 안쪽으로 읽고, `(2, 2, 3)`은 “판 2개, 판마다 줄 2개, 줄마다 칸 3개”이며 원소 수는 2 × 2 × 3 = 12입니다.'], takeaway: '차원 수 = 칸을 말할 때 필요한 번호의 수' },
  { label: '먼저 네 가지', title: '배열을 받으면 먼저 네 가지를 확인해요', aim: 'shape·ndim·size·dtype 확인하기', paragraphs: ['자료를 계산하기 전에 **어떻게 생겼는지부터** 봅니다. 모양(`shape`), 차원 수(`ndim`), 원소 수(`size`), 자료형(`dtype`)입니다. 넷 다 괄호 없이 읽는 속성입니다.', '앞으로 파일을 읽을 때도 매번 이 순서로 확인합니다.', '배열을 고르고, 네 가지를 예상한 뒤 결과를 공개해 보세요. `(5,)`처럼 숫자가 하나면 1차원이고, 끝의 쉼표는 Chapter 5에서 본 튜플 표시입니다.'], takeaway: '계산보다 확인이 먼저입니다. 모양·차원 수·원소 수·자료형' },
  { label: 'arange와 reshape', title: '만들고, 같은 달걀을 다른 판에 담아요', aim: 'arange로 만들고 reshape로 모양 바꾸기', paragraphs: ['`np.arange(시작, 끝)`(array + range)은 for로 리스트에 담던 연속된 숫자를 한 줄로 만듭니다. `range`처럼 끝값은 포함하지 않습니다.', '`reshape(모양)`은 값과 순서는 그대로 두고 **모양만 바꾼 새 배열**을 돌려줍니다. 달걀 12개를 한 줄로 늘어놓았다가 3줄 × 4칸 판이나 2판 × 2줄 × 3칸 상자에 다시 담는 것과 같습니다.', '**원소 수가 맞아야** 다시 담을 수 있습니다. 바꾸기 전에 shape의 숫자를 곱해 원소 수와 같은지 확인합니다.'], takeaway: '`reshape(5, 3)`은 15칸이라 달걀 12개로 채울 수 없어 `ValueError`가 납니다.' },
  { label: '자료형 맞추기', title: '한 판에는 한 종류만 담겨요', aim: '자료형이 맞춰지는 규칙과 astype 알기', paragraphs: ['한 판에는 한 종류만 담기 때문에, 섞어 넣으면 더 넓은 쪽으로 맞춰집니다(**문자열 > 실수 > 정수** 순). 오류 없이 바뀌므로 자료형을 확인하는 습관이 중요합니다.', '만들 때 `dtype`으로 정할 수 있고, 이미 만든 배열은 `astype(자료형)`으로 바꾼 **새 배열**을 받습니다. 원본은 그대로라서 새 변수나 같은 변수에 다시 담아야 바뀐 배열을 쓸 수 있습니다.', '실수를 정수로 바꾸면 반올림하지 않고 소수점 아래를 버립니다.'], takeaway: '`astype`은 새 배열을 돌려줍니다. 결과를 변수에 담아야 남습니다.' },
] satisfies ChapterScene[]

const arrayMath = [
  { label: '같은 * 2', title: '같은 * 2, 결과는 달라요', aim: '리스트 연산과 배열 연산 비교하기', paragraphs: ['리스트 곱하기(`list1 * 2`)는 같은 줄을 하나 더 **이어 붙이고**, 배열 곱하기(`arr1 * 2`)는 칸마다 든 숫자를 **두 배로** 바꿉니다.', '리스트는 숫자와 더할 수도 없습니다. `list1 + 10`은 `TypeError`입니다. 배열은 산술 연산을 모두 지원합니다.', '리스트 계산은 달걀을 하나씩 꺼내 손질하는 일, 배열 계산은 판째로 한 번에 씻는 일입니다.'], takeaway: '배열의 진짜 힘은 **for 없이 모든 칸을 한 번에 계산**하는 것입니다.' },
  { label: '배열과 숫자', title: '숫자 하나가 모든 칸에 적용돼요', aim: '배열과 숫자의 계산 결과 예상하기', paragraphs: ['배열과 숫자를 계산하면 더하기·나누기·비교가 **모든 칸에** 일어납니다.', '나누기 결과는 실수(`float64`)입니다. 비교하면 칸마다 `True`·`False`가 나오고, 이 결과는 12-1-4에서 원하는 칸만 고르는 체로 씁니다.'], takeaway: '배열 + 숫자 = 칸마다 같은 계산' },
  { label: '배열끼리', title: '배열끼리는 같은 자리끼리 계산해요', aim: '같은 자리끼리 계산하기', paragraphs: ['리스트끼리 `+`는 이어 붙이기였지만, 배열끼리는 **같은 번호의 칸끼리** 짝을 지어 계산합니다. 이 장면에서는 모양이 같은 배열 두 개를 계산합니다.', '2차원 배열도 같은 규칙입니다. 모양만 같다면 같은 `[줄, 칸]` 자리끼리 계산되고, 숫자와 계산하면 모든 칸에 적용됩니다.'], takeaway: '배열끼리 계산 = 같은 자리끼리 짝짓기' },
  { label: '상대경로', title: '파일이 어디 있는지 알려 줘요', aim: '상대경로와 절대경로 구분하기', paragraphs: ['파일을 읽으려면 **경로**(파일이 있는 위치)를 알려 줘야 합니다. **절대경로**는 처음부터 끝까지 적은 전체 위치이고, **상대경로**는 **현재 작업 폴더**에서 출발하는 위치입니다. 이 예제는 노트북이 있는 폴더에서 시작합니다. 현재 작업 폴더는 실행 환경에 따라 다를 수 있습니다.', '절대경로는 “광주광역시 광산구 ○○로 12, 3층 data 방” 같은 전체 주소이고, 상대경로는 “이 방에서 data 방으로 들어가서 세 번째 서랍” 같은 길 안내입니다.', '`data/`는 현재 폴더 안의 data 폴더, `./`는 현재 폴더, `../`는 한 단계 바깥 폴더입니다. 폴더 사이는 `/`로 나누며 Windows에서도 쓸 수 있습니다. 노트북과 `data` 폴더를 함께 옮기면 다른 컴퓨터에서도 그대로 동작하는 쪽은 상대경로입니다.'], takeaway: '읽기 전에 `os.path.exists(경로)`로 파일이 있는지 먼저 확인합니다.' },
  { label: '파일 읽기', title: '숫자 파일을 배열로 읽어요', aim: 'loadtxt로 텍스트 파일 읽고 확인하기', paragraphs: ['`height_weight.txt`는 10명의 키와 몸무게를 숫자만 쉼표로 나누어 적은 텍스트 파일입니다. **1행은 키(cm), 2행은 몸무게(kg)**, 열 하나가 한 사람입니다.', '`np.loadtxt(경로, delimiter=",")`는 텍스트 파일의 숫자를 배열로 읽습니다. `delimiter`는 숫자 사이를 나누는 기호(구분자)입니다.', '읽었으면 계산 전에 네 가지부터 확인합니다. 2줄 × 10칸, 실수(`float64`)입니다. `data[0]`은 첫 줄(키), `data[1]`은 둘째 줄(몸무게)입니다.'], takeaway: 'NumPy가 읽었으니 결과는 바로 배열입니다.' },
  { label: 'BMI 한 번에', title: '10명의 BMI를 공식 한 번으로 구해요', aim: '배열 연산으로 BMI 계산하기', paragraphs: ['BMI는 **몸무게(kg) ÷ 키(m)²**입니다. 키가 cm로 적혀 있으니 먼저 100으로 나눠 m로 바꿉니다.', '10명의 BMI를 for로 구하면 반복이 10번 돕니다. 배열은 공식을 한 번 쓰면 10명이 한꺼번에 계산됩니다. `height_meter ** 2`로 써도 같습니다.', '`np.round(배열, 2)`는 칸마다 소수 둘째 자리까지 반올림합니다.'], takeaway: '공식 한 줄 = 10칸 계산. 칸이 2,000개여도 코드는 같습니다.' },
] satisfies ChapterScene[]

const select = [
  { label: '[행, 열]', title: '2차원 배열은 [행, 열]로 골라요', aim: '자리 번호로 칸 고르기', paragraphs: ['1차원 배열은 리스트처럼 고릅니다. 번호는 0부터, 슬라이싱 끝 번호는 포함하지 않습니다.', '2차원 배열은 `arr7[0][1]`처럼 두 번 골라도 되지만, `arr7[0, 1]`처럼 **행 먼저, 열 다음**을 한 대괄호에 씁니다. 극장 좌석표에서 “0행 1번”을 찾는 것과 같습니다.', '**번호 개수 = 차원 수**입니다. 번호를 덜 쓰면 그만큼 차원이 남은 묶음이 나옵니다. `cube[1, 0, 2]`는 값 하나, `cube[1, 0]`은 한 줄, `cube[1]`은 판 하나입니다.'], takeaway: '줄 먼저, 칸 다음' },
  { label: '번호판 범위', title: '번호판에서 범위로 골라요', aim: '행 범위와 열 범위로 고르기', paragraphs: ['`np.arange(50).reshape(5, 10)`은 0~49를 5행 10열로 배치한 연습용 번호판입니다. **값 = 행 번호 × 10 + 열 번호**라서 고른 결과를 눈으로 확인하기 쉽습니다.', '범위는 `[행 범위, 열 범위]`로 씁니다. 열을 생략하면 모든 열, 콜론(`:`)만 쓰면 그 방향 전체입니다.', '연습 문제는 실행 전에 행·열 번호를 먼저 말한 뒤 정답을 보세요.'], takeaway: '`arr8[2:4, 5]`는 2~3행의 5열입니다.' },
  { label: '조건으로 고르기', title: '조건에 맞는 칸만 체로 걸러요', aim: '불리언 색인으로 고르기', paragraphs: ['**불리언 색인**은 비교로 만든 `True`·`False` 배열을 대괄호에 넣어 **True 자리의 값만 남기는** 방법입니다.', '체로 거르는 것과 같습니다. 비교(`score >= 60`)가 체를 만들고, `score[체]`가 체로 거릅니다.', 'Chapter 6 방식이라면 for와 if로 하나씩 검사합니다. 불리언 색인은 한 줄입니다.'], takeaway: '비교 → True·False 배열(체) → 대괄호에 넣어 거르기' },
  { label: '같은 체 다른 배열', title: '같은 체를 다른 배열에도 써요', aim: '칸 수가 같은 배열에 체 쓰기', paragraphs: ['고를 배열과 **칸 수가 같은** True·False 배열을 넣으면 True인 번호의 값만 나옵니다. 그래서 같은 자리를 가진 다른 배열에도 같은 체를 쓸 수 있습니다.', '점수로 만든 체를 이름 배열에 쓰면 60점 이상인 사람의 이름이 나옵니다.', '`<U2`의 U는 유니코드(문자열), 2는 최대 글자 수입니다. 숫자 배열과 마찬가지로 한 가지 자료형만 담습니다.'], takeaway: '자리가 같으면 체를 나눠 씁니다.' },
  { label: '칸 바꾸기', title: '조건에 맞는 칸에 새 값을 넣어요', aim: '조건으로 고른 칸에 대입하기', paragraphs: ['체로 고른 자리에 `=`로 값을 넣으면 그 칸들만 바뀝니다. 짝수인 칸은 “2로 나눈 나머지가 0”(`% 2 == 0`)입니다.', '원본을 남기려면 `copy()`로 복사본을 만든 뒤 바꿉니다.'], takeaway: '바꾸기 전에 `copy()` — 원본은 그대로 둡니다.' },
  { label: '계산 함수', title: '자주 쓰는 계산 함수를 알아봐요', aim: 'sum·mean·sqrt·abs·max·min 쓰기', paragraphs: ['`np.sum`은 합계, `np.mean`은 평균, `np.max`·`np.min`은 가장 큰·작은 값, `np.abs`는 칸마다 절댓값(부호 떼기), `np.sqrt`는 칸마다 제곱근입니다. `arr9.sum()`처럼 배열 뒤에 붙여 써도 같습니다.', '음수의 제곱근은 실수로 나타낼 수 없어 그 자리가 `nan`이 되고 `RuntimeWarning`(경고)이 나옵니다. `nan`은 “숫자가 아님(Not a Number)”이라는 빈 값입니다.', '경고를 숨기지 말고 자료를 확인합니다. 절댓값을 먼저 구한 뒤 제곱근을 구하면 경고가 나지 않습니다.'], takeaway: '경고는 고장이 아니라 자료를 다시 보라는 신호입니다.' },
] satisfies ChapterScene[]

const numpyMovies = [
  { label: 'CSV를 바로 읽으면?', title: '원본 CSV를 NumPy로 바로 읽으면?', aim: 'NumPy가 읽을 수 있는 파일 구분하기', paragraphs: ['12-1-2~12-1-4에서 배운 NumPy만으로 실제 자료를 분석합니다. 자료는 KOBIS 박스오피스 영화정보(한국문화정보원 제공, 원출처 영화진흥위원회) 2025년 1월~2026년 8월, 달마다 100편씩 2,000행입니다.', '**목표 질문:** 달마다 영화 한 편당 평균 관객 수는 얼마이고, 전체 평균보다 관객이 많이 든 달은 언제일까요?', 'CSV는 값을 쉼표로 나눈 텍스트 표입니다. 첫 줄의 열 이름과 영화 제목에는 글자가 섞여 있습니다. 숫자를 읽는 `np.loadtxt()`는 이 글자를 숫자로 바꾸지 못해 `ValueError`가 납니다. Chapter 11의 `try`·`except`로 감싸 멈추지 않게 확인합니다.'], takeaway: '숫자 열만 뽑은 `kobis_numbers.txt`를 씁니다. 글자가 섞인 표 전체는 pandas가 맡습니다.' },
  { label: '숫자 파일 확인', title: '숫자 파일을 읽고 먼저 확인해요', aim: '실제 자료의 모양 확인하기', paragraphs: ['`dtype="int64"`를 주면 처음부터 정수로 읽습니다. 읽었으면 네 가지부터 확인합니다.', '2,000줄 × 4칸, 숫자 8,000개입니다. 0번 열은 기준월, 1번 열은 그달 목록 안의 순위 번호, 2번 열은 스크린 수, 3번 열은 관객 수입니다.', '첫 줄은 “2025년 1월 목록의 1번 영화, 스크린 2,125개, 관객 2,068,565명”입니다.'], takeaway: '열 번호와 뜻을 표로 적어 두고 시작합니다.' },
  { label: '전체 평균과 기준월', title: '전체 평균과 기준월 목록을 구해요', aim: '열을 꺼내 평균 내고 unique로 목록 뽑기', paragraphs: ['관객 수는 3번 열입니다. `data[:, 3]`은 “모든 행의 3열”입니다. 평균은 합계 ÷ 개수로 직접 구해도 되고 `np.mean`으로 구해도 같습니다. 영화 한 편(한 달 기록)당 평균 약 **91,114명**입니다.', '0번 열에는 같은 달이 100번씩 반복됩니다. `np.unique`는 중복을 빼고 한 번씩만 작은 값부터 돌려줍니다. 20개월이 나옵니다.'], takeaway: '전체 평균 91,114명을 기준으로 달마다 많았는지 적었는지 비교합니다.' },
  { label: '한 달에서 달마다', title: '한 달로 연습한 뒤 20개월을 반복해요', aim: '조건과 for로 달별 평균 구하기', paragraphs: ['for를 쓰기 전에 한 달로 연습합니다. “0번 열이 202608인 줄”이라는 체를 만들어 그 줄들만 고르면 100행이 나오고, 2026년 8월 평균은 193,277.75명입니다.', '같은 일을 `months`의 20개 달에 차례로 적용합니다. 결과는 `[기준월, 평균]` 짝을 리스트에 모읍니다.'], takeaway: '한 번 해 보고 → 반복으로 넓힙니다.' },
  { label: '평균보다 많은 달', title: '전체 평균보다 관객이 많은 달은 언제일까요?', aim: '배열로 바꿔 조건으로 고르기', paragraphs: ['리스트는 칸마다 계산·비교가 안 되므로 배열로 바꾸고 반올림합니다. 그러면 기준월이 `202501.`처럼 실수로 보입니다. 평균(실수)과 한 판에 담기면서 **더 넓은 자료형으로 맞춰졌기** 때문입니다. `astype`으로 정수 배열로 바꿉니다.', '평균 열이 `avg`보다 큰지 체를 만들고 그 체로 줄을 고르면, 20개월 중 **9개월**이 전체 평균보다 높고 2026년 8월이 약 19만 3천 명으로 가장 높습니다.', '**해석 주의:** 달마다 제공된 100편의 평균이지 그달 극장 전체의 관객 수가 아닙니다.'], takeaway: '결과를 말할 때는 자료의 범위를 함께 말합니다.' },
  { label: '저장하고 다시 읽기', title: '결과를 저장하고 다시 읽어 확인해요', aim: 'savetxt로 저장하고 확인하기', paragraphs: ['`np.savetxt(경로, 배열, delimiter=",", fmt="%d")`로 저장합니다. `%d`는 정수로 적으라는 뜻입니다. 경로에 파일 이름만 쓰면 **현재 작업 폴더**에 저장되고, 입력 자료가 든 `data/`는 건드리지 않습니다.', '저장했으면 다시 읽어 모양이 같은지 확인합니다. 9개월 × 2칸, `(9, 2)`입니다.', '기준월 202608이 “2026년 8월”이라는 것, 3번 열이 “관객 수”라는 것을 계속 기억해야 했습니다. 번호 대신 **이름표**로 찾을 수는 없을까요? 다음 파트 pandas가 그 일을 합니다.'], takeaway: 'NumPy 파트를 마쳤습니다. 읽기 → 확인 → 고르기·계산 → 저장 → 다시 읽기' },
] satisfies ChapterScene[]

const series = [
  { label: 'Series란?', title: 'Series는 무엇일까요?', aim: 'pandas와 Series의 뜻 알기', paragraphs: ['**pandas**는 표 자료를 다루는 데이터 분석 라이브러리입니다. **Series**는 값마다 이름표가 붙은 1차원 자료입니다.', '서랍장 한 줄처럼 앞에는 이름표가 있고 안에는 값이 들어 있습니다.'], takeaway: '이름표로도, 0부터 센 위치 번호로도 값을 찾습니다.' },
  { label: '만들고 살펴보기', title: 'Series를 만들고 속을 들여다봐요', aim: '리스트·딕셔너리로 만들고 values·index·dtype 보기', paragraphs: ['`pd.Series()`에 인구와 도시 이름을 주면 순서대로 짝을 짓습니다. 두 목록의 길이는 같아야 합니다.', '`values`는 값, `index`는 이름표, `dtype`은 값의 자료형을 읽습니다.'], takeaway: '딕셔너리로 만들면 키가 Series의 이름표가 됩니다.' },
  { label: '계산과 요약', title: '값에만 계산하고 한 번에 요약해요', aim: 'Series 계산과 요약 통계 구하기', paragraphs: ['숫자 Series를 나누면 모든 값이 바뀌고 이름표는 따라옵니다.', '`sum()`은 합계, `mean()`은 평균, `describe()`는 여러 통계를 한 번에 보여 줍니다.'], takeaway: '값을 바꾸는 계산과 값들을 요약하는 계산을 비교합니다.' },
  { label: '이름·위치로 고르기', title: '이름표로도, 위치로도 골라요', aim: '이름과 위치로 고르고 자르기', paragraphs: ['`food_data["삼겹살"]`은 음식 이름표로 값을 찾습니다. `iloc`(integer location)은 0부터 센 위치로 고릅니다. `food_data.iloc[2]`는 세 번째 음식인 삼겹살입니다.', '위치 범위는 끝 직전, 이름 범위는 마지막 이름표까지입니다. 이름을 목록으로 고르면 적은 순서대로 나옵니다.'], takeaway: '`[1:4]`와 `["닭갈비":"공기밥"]`은 같은 세 음식을 고릅니다.' },
  { label: '조건으로 고르기', title: '조건에 맞는 값만 체로 걸러요', aim: '불리언 색인 두 단계 알기', paragraphs: ['조건을 비교하면 이름표별로 `True`와 `False`가 생깁니다.', '그 결과를 대괄호에 넣어 `True`인 값만 고릅니다. 이를 불리언 색인이라고 합니다.'], takeaway: '먼저 비교하고, 그다음 True만 고릅니다.' },
  { label: '조건 두 개 묶기', title: '조건 두 개는 괄호와 기호로 묶어요', aim: '&·|·~와 계산 순서 알기', paragraphs: ['`&`는 두 조건 모두, `|`는 하나라도 맞는 값을 고릅니다. `~`는 참과 거짓을 뒤집습니다.', '조건을 괄호로 감싸 비교를 먼저 끝냅니다.'], takeaway: '괄호를 빠뜨리면 오류가 나거나, 오류 없이 예상과 다른 결과가 나올 수 있습니다.' },
  { label: '추가·수정·삭제', title: '추가·수정·삭제는 딕셔너리와 같아요', aim: '대입·del·drop 구분하기', paragraphs: ['없는 이름표에 대입하면 새 값이 추가되고, 있는 이름표에 대입하면 값이 바뀝니다.', '`del`은 적어 준 Series에서 바로 지웁니다. `drop()`은 지운 결과를 새로 돌려줍니다.'], takeaway: '복사본을 만들고 어떤 변수의 음식 수가 달라지는지 확인합니다.' },
] satisfies ChapterScene[]

const dataframe = [
  { label: '표란?', title: 'DataFrame은 무엇일까요?', aim: 'DataFrame의 뜻과 Series와의 관계 알기', paragraphs: ['**DataFrame**은 행 이름표(`index`)와 열 이름표(`columns`)가 붙은 pandas의 **2차원 표**입니다.', '서랍장처럼 Series 여러 줄을 나란히 놓은 모습입니다. 모두 같은 행 이름표를 쓰고, 열마다 자료형은 달라도 됩니다.'], takeaway: '딕셔너리로 만들면 키가 열 이름이 됩니다.' },
  { label: '2차원 리스트로', title: '2차원 리스트로도 표를 만들어요', aim: 'index=·columns=로 이름표 붙이기', paragraphs: ['`pd.DataFrame()`에 2차원 리스트를 넘기면 안쪽 리스트 하나가 표의 **한 행**이 됩니다.', '행마다 값이 몇 개 있는지 세고 행·열 이름표의 개수도 맞춰 보세요.'], takeaway: 'index=로 행 이름표, columns=로 열 이름표를 붙입니다.' },
  { label: '먼저 확인', title: '표를 받으면 먼저 확인해요', aim: 'shape·index·columns·values·dtypes 확인하기', paragraphs: ['계산 전에 표의 모양(`shape`), 행·열 이름표(`index`·`columns`), 값(`values`)을 확인합니다.', '`dtypes`에서 끝의 s는 표의 열마다 자료형이 있다는 뜻입니다. `mixed.dtypes`로 확인해 보세요.'], takeaway: '어떤 값을 계산할 수 있는지 먼저 확인합니다.' },
  { label: '열 추가·삭제와 axis', title: '열을 더하고 지울 때는 방향을 정해요', aim: '열 추가, del과 drop, axis 구분하기', paragraphs: ['없는 열 이름에 값을 대입하면 열이 추가됩니다. 값은 행마다 하나씩 필요합니다.', '`del`은 적어 준 표에서 바로 지웁니다. `drop`은 지운 결과를 새 표로 돌려줍니다.'], takeaway: '`axis`는 작업할 축입니다. `drop`은 0이면 행, 1이면 열에서 지울 이름표를 찾습니다.' },
  { label: '한 겹과 두 겹', title: '대괄호 안에 무엇을 넣었는지 봐요', aim: '한 겹은 Series, 두 겹은 DataFrame인 이유 알기', paragraphs: ['열 이름 하나를 넣으면 **Series**, 열 이름 목록을 넣으면 **DataFrame**입니다. 안쪽 대괄호는 목록을 만듭니다.', '바깥 대괄호에 범위를 하나 넣으면 행을 자릅니다. 열 범위가 필요할 때는 다음 장면의 `loc`을 씁니다.'], takeaway: '같은 2020 열도 이름을 넣는지 목록을 넣는지에 따라 결과의 자료형이 달라집니다.' },
  { label: 'loc과 iloc', title: 'loc은 이름으로, iloc은 위치로 골라요', aim: '이름표와 위치를 구분해 행·열 고르기', paragraphs: ['`loc`(location)은 **행·열 이름표**로 고르는 방법입니다. `iloc`(integer location)은 현재 순서에서 **0부터 센 행·열 위치**로 고르는 방법입니다. 둘 다 `[행, 열]` 순서로 씁니다.', '정렬하면 이름표는 행을 따라가고 위치는 새 순서에서 다시 셉니다. 숫자 0도 `loc[0]`에서는 이름표, `iloc[0]`에서는 맨 위 자리입니다.'], takeaway: 'loc 범위는 끝을 포함하고, iloc 범위는 끝 앞에서 멈춥니다.' },
  { label: '기준 열로 행 고르기', title: '기준 열을 정해 행 전체를 골라요', aim: '조건을 확인하고 맞는 행 전체 고르기', paragraphs: ['**기준 열**은 조건을 판단할 때 비교할 열입니다. 예를 들어 2020년 인구만 비교하면 도시마다 판정 하나가 생기고, `True`인 도시의 행 전체를 고릅니다.', '표 전체를 비교하면 행 수는 그대로이고 조건을 벗어난 칸만 **NaN**(값 없음)이 됩니다.'], takeaway: '도시를 고를 때는 어느 연도를 기준으로 삼을지 먼저 정합니다.' },
] satisfies ChapterScene[]

const csv = [
  { label: 'CSV란?', title: 'CSV는 쉼표로 나눈 텍스트 표예요', aim: 'CSV 파일의 생김새 알기', paragraphs: ['**CSV**(Comma-Separated Values)는 값을 쉼표로 나눠 적은 텍스트 파일입니다.', '같은 `score.csv`를 메모장과 엑셀에서 열어 보세요.'], takeaway: '쉼표는 칸을 나누고, 줄바꿈은 행을 나눕니다.' },
  { label: 'CSV 읽기', title: 'CSV 파일을 표로 읽어요', aim: 'read_csv와 index_col 알기', paragraphs: ['`pd.read_csv()`는 CSV를 표로 읽습니다. `encoding`은 파일에 저장된 바이트를 글자로 읽는 규칙입니다. 이 파일은 `utf-8-sig`로 읽습니다.', '`index_col=0`으로 첫 열인 과목을 행 이름표로 씁니다.'], takeaway: '같은 파일도 행 이름표를 정하는 방법에 따라 열 수가 달라집니다.' },
  { label: '열마다 계산', title: '표의 계산은 기본이 열마다예요', aim: '반별 합계 구하고 정렬하기', paragraphs: ['`score.sum()`은 반별로 점수를 더합니다.', '`ascending=False`를 주면 큰 합계부터 정렬합니다.'], takeaway: '더한 결과는 반의 개수만큼 나옵니다.' },
  { label: '행마다 계산', title: '행마다 계산해서 새 열을 붙여요', aim: 'axis=1로 과목별 합계 구하기', paragraphs: ['`axis`는 값을 합칠 방향을 정합니다. `sum(axis=0)`은 위아래로 더해 반마다 하나, `sum(axis=1)`은 좌우로 더해 과목마다 하나를 남깁니다.', '결과가 과목마다 하나씩 생겨 새 열로 붙일 수 있습니다.'], takeaway: '남아야 할 결과 개수로 계산 방향을 확인합니다.' },
  { label: '일부 열만 평균', title: '평균에 넣을 열을 먼저 골라요', aim: 'loc 범위로 일부 열만 계산하기', paragraphs: ['합계 열까지 평균에 넣으면 오류 없이 값이 달라집니다.', '`loc`으로 1반부터 4반까지만 고른 뒤 행마다 평균을 냅니다.'], takeaway: '계산 열을 새로 붙였다면 다음 계산의 범위를 확인합니다.' },
  { label: '새 행과 NaN', title: '새 행을 붙이면 NaN을 만나요', aim: '새 행 추가와 NaN, 자료형 변화 알기', paragraphs: ['`loc`에 새 행 이름을 쓴 뒤 값을 넣으면 행이 붙습니다.', '네 반의 평균만 넣으면 나머지 칸은 `NaN`, 즉 값이 없는 상태입니다.'], takeaway: '실수나 NaN이 들어온 정수 열은 실수 열이 될 수 있습니다.' },
  { label: '저장하고 다시 읽기', title: '저장한 뒤 다시 읽어 확인해요', aim: 'to_csv로 저장하고 모양 확인하기', paragraphs: ['과목 이름표도 정보이므로 `to_csv()`로 값을 저장할 때 함께 남깁니다.', '다시 읽은 뒤 행과 열의 개수를 저장 전과 비교합니다.'], takeaway: '최고점 행을 추가했는지에 따라 행 수가 달라집니다.' },
] satisfies ChapterScene[]

const marriage = [
  { label: 'groupby 연습', title: '같은 값끼리 묶어 합계를 내요', aim: 'groupby의 뜻 알기', paragraphs: ['`groupby`는 기준 열 값이 같은 행들을 한 묶음으로 만드는 기능입니다. 연령대별 건수처럼 **묶음마다 결과 하나**가 필요할 때 씁니다.', '다섯 행을 연령대가 같은 봉투에 넣습니다. 다음 단계의 `sum()`이 봉투마다 건수를 더합니다.'], takeaway: '묶을 열(연령대) → 계산할 열(건수) → 계산(sum)' },
  { label: '세 해 읽고 문제 찾기', title: '계산 전에 모양과 이름표부터 봐요', aim: '세 표를 비교해 문제 찾기', paragraphs: ['세 CSV를 `encoding="euc-kr"`로 읽고 나이를 행 이름표로 씁니다.', '2021년만 62행이고 이름표가 글자(`object`)입니다. 파일 끝에서 한 행이 더 생긴 이유를 확인합니다.'], takeaway: '계산하기 전에 행 수와 이름표 자료형을 확인합니다.' },
  { label: '정리하고 맞추기', title: '지우기 전에 무엇을 지우는지 봐요', aim: '문제 행 정리와 이름표 맞추기', paragraphs: ['`미상` 행은 남편·아내 모두 0건입니다. `drop`으로 지우고, 나이 이름표를 `astype("int64")`로 정수로 바꿉니다.', '2020년을 기준으로 2021년과 2022년을 각각 비교합니다. 두 결과 모두 `[ True]`이면 이름표와 순서가 같습니다.'], takeaway: '확인 → 정리 → 자료형 맞추기 → 두 해와 각각 비교' },
  { label: '연령대 나누기', title: '나이를 연령대 상자로 나눠요', aim: 'pd.cut으로 구간 나누기', paragraphs: ['`pd.cut`은 숫자를 구간으로 나누고 각 값에 구간 이름을 붙입니다. 나이를 연령대 이름으로 바꾸면 연령대별로 묶어 더할 수 있습니다.', '이 예제의 구간은 앞 경계를 빼고 뒤 경계를 포함합니다. 19세는 청소년이고, 20세부터 40세까지는 청년입니다.'], takeaway: '합계 열을 먼저 붙이고, 나이에 연령대 이름표를 붙입니다.' },
  { label: '묶어서 증감률', title: '연령대로 묶고 증감률을 구해요', aim: 'groupby 합계와 증감률 계산하기', paragraphs: ['`groupby("연령대", observed=True)`로 연령대가 같은 행을 묶어 해마다 합계를 냅니다.', '**증감률(%) = (올해 − 작년) ÷ 작년 × 100**입니다. Series끼리 계산하면 같은 연령대 이름표로 짝을 맞춥니다.'], takeaway: '중간의 행 순서가 달라도 같은 이름표끼리 계산합니다.' },
  { label: '한 표로 합치고 저장', title: '한 표로 합쳐 읽고 저장해요', aim: 'concat으로 합치고 결과 해석하기', paragraphs: ['`pd.concat([...], axis=1)`은 같은 행 이름표끼리 맞춰 Series를 열로 나란히 붙입니다. 각 Series의 `name`이 열 이름이 됩니다.', '결과에서 비율과 건수를 함께 읽습니다. CSV에 저장한 뒤 다시 읽으면 3행 5열입니다.'], takeaway: '같은 결과라도 비율과 건수는 따로 읽습니다.' },
] satisfies ChapterScene[]

const matplotlib = [
  { label: '도화지와 붓', title: '숫자를 그래프로 그려요', aim: 'Matplotlib의 뜻과 plot(y)·plot(x, y) 알기', paragraphs: ['**Matplotlib**은 자료를 도표와 그래프로 그려 주는 데이터 시각화 라이브러리입니다. `import matplotlib.pyplot as plt`로 가져옵니다.', '`plt`는 도화지와 붓입니다. `plt.plot(y)`에 값만 주면 가로축은 0, 1, 2…가 자동으로 붙고, `plt.plot(x, y)`는 x와 y를 짝지어 그립니다. 그림은 `plt.show()`에서 화면에 나타납니다.', '`plt.figure(figsize=(가로, 세로))`로 도화지 크기(인치)를 정할 때는 그리기 **전에** 펼칩니다.'], takeaway: 'x와 y는 개수가 같아야 짝을 지을 수 있습니다.' },
  { label: '선 꾸미기', title: '선 모양·점·색을 바꿔요', aim: 'plot의 꾸미기 옵션 쓰기', paragraphs: ['`plt.plot(x, y, ls=":", c="red")`처럼 `이름=값`을 쉼표로 이어 붙이면 선이 바뀝니다. 자주 쓰는 옵션은 `ls`(선 모양)·`marker`(점)·`lw`(굵기)·`c`(색)처럼 짧은 이름이 있습니다.', '점 크기(`ms`)·점 테두리(`mew`·`mec`)·점 안쪽(`mfc`)은 `marker`로 점을 찍어야 보입니다.'], takeaway: '옵션 이름을 외우기보다 표에서 찾아 쓰면 됩니다.' },
  { label: '나란히·축 범위', title: '그래프를 나란히 놓고 범위를 정해요', aim: 'subplot과 ylim·xlim·grid 쓰기', paragraphs: ['`plt.subplot(행 수, 열 수, 순서)`는 도화지를 칸으로 나누고 다음에 그릴 칸을 고릅니다. `(1, 2, 1)`은 1행 2열 중 첫째 칸입니다.', '`plt.ylim(아래, 위)`·`plt.xlim(왼쪽, 오른쪽)`은 축이 보여 줄 범위, `plt.grid()`는 눈금선입니다. 범위를 넓히면 선이 가운데로 모여 보입니다.'], takeaway: '칸을 고른 뒤의 plt. 명령은 그 칸에 그려집니다.' },
  { label: '범례·제목·저장', title: '이름을 붙이고 파일로 저장해요', aim: '범례·제목·축 이름 붙이고 저장하기', paragraphs: ['선마다 `label`을 붙이고 `plt.legend()`를 부르면 범례가 나옵니다. `plt.title`·`plt.xlabel`·`plt.ylabel`로 무엇을, 어떤 단위로 그렸는지 적습니다.', '`plt.savefig(파일 이름, dpi=화질)`은 **`plt.show()`보다 먼저** 씁니다. show를 하면 도화지를 내려놓아서, 그 뒤에 저장하면 빈 그림이 저장될 수 있습니다.'], takeaway: '꾸미기 → 저장 → 보여 주기 순서' },
  { label: '막대그래프', title: '항목끼리 비교는 막대로 그려요', aim: '막대그래프로 증감률 비교하기', paragraphs: ['**선 그래프**는 시간처럼 순서가 있는 변화를, **막대그래프**는 연령대처럼 항목끼리 크기 비교를 보여 줍니다. `plt.bar(가로축 항목, 막대 높이)`입니다.', '12-2-4의 2020→2021 결혼 증감률입니다. 막대가 아래로 내려가면 줄었다는 뜻입니다. 두 해를 나란히 비교할 때는 세로축 범위를 같게 맞춥니다.'], takeaway: '연령대를 선으로 이으면 없는 흐름이 보입니다.' },
] satisfies ChapterScene[]

const chapterScenes = [library, array, arrayMath, select, numpyMovies, series, dataframe, csv, marriage, matplotlib]
const numpyIntros = chapterScenes.map((scenes, chapter) => numpySceneIntros(chapter, scenes))
const mplIntros = matplotlibIntros(matplotlib)

/* Notion "🔧 이번 챕터에서 막히면" and "더 알아보기"/(선택) steps, split by chapter. */
const stuck: readonly (readonly HelpItem[])[] = [
  [
    { q: "ModuleNotFoundError: No module named 'numpy'", at: [5], steps: ['설치한 파이썬과 지금 노트북의 커널이 같은지 확인합니다(1-4 커널 고르기).', '노트북 첫 셀에서 설치합니다. ``%pip install numpy pandas matplotlib``', '설치 후 Restart하고 import 셀부터 다시 실행합니다. 이름 오타(`nunpy`)도 확인합니다.'] },
    { q: "NameError: name 'np' is not defined", at: [5, 6], steps: ['Restart 후 import 셀을 실행했는지 확인합니다.', '각 노트북은 필요한 import를 따로 해야 합니다. 다른 노트북에서 가져온 이름은 공유되지 않습니다.'] },
  ],
  [
    { q: 'ValueError: cannot reshape array of size 12 into shape (5,3)', at: [4], steps: ['바꾸기 전 원소 수(`size`)를 확인합니다.', '새 모양의 숫자를 곱해 같은지 봅니다. 5 × 3 = 15라 12개를 담을 수 없습니다.'] },
    { q: 'NameError가 나요 (list3이 없대요)', at: [1], steps: ['리스트 변수 이름과 `np.array(...)` 안에 넣는 이름이 같은지 봅니다(`lis3`와 `list3`).', '위 셀을 실행했는지 확인합니다.'] },
  ],
  [
    { q: '파일을 찾지 못해요 (FileNotFoundError, exists가 False)', at: [3, 4], steps: ['준비 셀이 출력한 현재 작업 폴더를 확인합니다.', '`data` 폴더가 노트북 옆에 있는지 봅니다.', '파일 이름을 한 글자씩 비교합니다. 경로는 맞는데 이름이 다른 경우가 많습니다.'] },
    { q: 'loadtxt ValueError: could not convert string', at: [4], steps: ['파일에 글자나 열 이름이 섞여 있는지 봅니다.', '`loadtxt`는 숫자 파일만 읽습니다. 글자가 섞인 표는 pandas의 `read_csv`로 읽습니다(12-2-3).'] },
  ],
  [
    { q: '행·열 선택 결과가 예상과 달라요', at: [0, 1], steps: ['`[행, 열]` 순서인지 봅니다. 행이 먼저입니다.', '범위의 끝 번호는 포함하지 않습니다(`[2:4]`는 2·3).'] },
    { q: 'RuntimeWarning: invalid value encountered in sqrt', at: [5], steps: ['음수의 제곱근을 구했는지 확인합니다.', '경고를 숨기지 말고 자료를 확인합니다. 필요하면 `np.abs`를 먼저 적용합니다.'] },
  ],
  [
    { q: '기준월이 202501. 처럼 보여요', at: [3, 4], steps: ['실수 평균과 한 배열에 담겨 넓은 쪽(실수)으로 맞춰진 것입니다.', '반올림한 뒤 `astype("int64")`로 정수 배열로 바꿉니다.'] },
    { q: '저장한 파일이 어디 있나요?', at: [5], steps: ['파일 이름만 쓰면 현재 작업 폴더에 저장됩니다.', '준비 셀이 출력한 현재 작업 폴더를 열어 봅니다. 같은 이름으로 다시 저장하면 덮어씁니다.'] },
  ],
  [
    { q: 'ValueError: The truth value of a Series is ambiguous', at: [5], steps: ['`and`·`or`·`not`이나 `200 <= food_data <= 500`처럼 이어진 비교를 썼는지 봅니다.', '조건마다 괄호로 감싸고 `&`·`|`·`~`로 묶습니다. ``food_data[(food_data >= 200) & (food_data <= 500)]``'] },
    { q: "KeyError: '마라탕'", at: [3], steps: ['이름표 목록에 없는 이름입니다. `print(food_data.index)`로 실제 이름표를 확인합니다.', '철자와 띄어쓰기를 한 글자씩 비교합니다.'] },
    { q: '위치 번호 2가 세 번째인 이유는?', at: [0], steps: ['파이썬의 위치는 0부터 셉니다.', '위에서 첫 번째는 0, 두 번째는 1, 세 번째는 2입니다.'] },
    { q: 'Series를 만들자마자 ValueError가 나요', at: [1], steps: ['값 목록과 이름표 목록의 개수를 각각 세어 봅니다.', '두 개수가 같아야 순서대로 짝지을 수 있습니다.'] },
    { q: '음식 수를 셌는데 칸 수와 달라요', at: [2], steps: ['`count()`는 값이 들어 있는 칸만 셉니다.', '빈 값까지 포함한 전체 칸 수는 `len(food_data)`로 확인합니다.'] },
    { q: 'drop을 실행했는데 치킨이 남아 있어요', at: [6], steps: ['`drop()`이 돌려준 새 Series를 변수에 담습니다.', '``no_chicken = menu.drop("치킨")``'] },
    { q: '조건으로 골랐는데 아무것도 안 나와요', at: [4, 5], steps: ['`~`를 괄호 안에 썼는지 봅니다. `~food_data >= 400`은 오류 없이 빈 결과입니다.', '`~(food_data >= 400)`처럼 괄호 바깥에 붙이고, 고른 개수가 예상과 맞는지 확인합니다.'] },
  ],
  [
    { q: '도시 이름 대신 0부터 번호가 나와요', at: [0], steps: ['`pd.DataFrame()`에서 `index=`를 생략하면 0부터 번호가 붙습니다.', '딕셔너리의 인구 값과 같은 순서로 도시 이름을 `index=`에 넣습니다.'] },
    { q: '행 이름표 수도 맞춰야 하나요?', at: [1], steps: ['안쪽 리스트가 두 개면 표에 두 행이 생깁니다.', '`index=`에 이름을 한 개만 주면 `ValueError`가 납니다. 행 이름을 두 개 쓰거나 `index=`를 생략해 봅니다.'] },
    { q: 'dtypes()를 썼더니 TypeError가 나요', at: [2], steps: ['`dtypes`는 표가 가진 속성입니다. 함수처럼 괄호를 붙이면 호출을 시도합니다.', '``print(df.dtypes)``'] },
    { q: 'drop을 했는데 df에 2015 열이 남아 있어요', at: [3], steps: ['`drop`이 돌려준 새 결과를 변수에 담아 확인합니다.', '``without_2015 = df.drop("2015", axis=1)``'] },
    { q: "KeyError: '2020' (열 범위를 잘랐어요)", at: [4], steps: ['대괄호 하나에 범위를 쓰면 행이 잘립니다.', '열 범위는 ``df.loc[:, "2020":"2015"]``처럼 loc으로 씁니다.'] },
    { q: 'iloc에서 IndexError가 나요', at: [5], steps: ['`df.shape[0]`으로 행 수를 확인합니다. 이 표는 4행이라 위에서부터 위치 번호가 0~3입니다.', '`df.iloc[4]`는 다섯 번째 행을 찾으므로 `IndexError`가 납니다. 네 번째 행은 `df.iloc[3]`으로 고릅니다.'] },
    { q: '두 조건을 and로 묶었더니 ValueError가 나요', at: [6], steps: ['기준 열을 비교하면 행마다 `True`·`False`가 생깁니다. `and`는 참인지 거짓인지 판정 하나만 받을 수 있습니다.', '조건마다 괄호로 묶고 `&`를 쓰면 같은 행의 판정끼리 합칩니다.'] },
  ],
  [
    { q: '엑셀에서 열었더니 한글이 깨져요', at: [0, 6], steps: ['CSV는 텍스트라서 한글을 저장한 방식(인코딩)을 엑셀이 알아야 합니다.', '파이썬에서 저장할 때 ``to_csv(경로, encoding="utf-8-sig")``로 저장하면 엑셀이 한글을 바로 읽습니다.'] },
    { q: 'UnicodeDecodeError가 나요', at: [1], steps: ['파일을 저장한 방식과 `encoding`이 다릅니다.', '`encoding="utf-8-sig"`로 안 되면 `encoding="euc-kr"`(또는 `cp949`)로 읽습니다.'] },
    { q: '과목이 값 열로 들어갔어요', at: [1], steps: ['첫 열을 행 이름표로 쓰려면 `index_col=0`을 줍니다.', '이미 읽은 표는 ``score = score.set_index("과목")``으로 바꿀 수 있습니다.'] },
    { q: '합계에 과목 이름도 나와요', at: [2], steps: ['과목이 값 열에 있으면 pandas가 그 열의 글자도 이어 붙입니다.', '`score.columns`를 확인하고 과목을 행 이름표로 옮깁니다.'] },
    { q: '새 열을 붙였더니 NaN이 생겨요', at: [3], steps: ['합계 Series의 행 이름표가 표의 행 이름표와 같은지 봅니다.', 'pandas는 같은 이름표끼리 맞춰 넣습니다. 짝이 없으면 값이 비어 `NaN`이 됩니다.'] },
    { q: '과목별 평균을 다시 계산했더니 값이 달라요', at: [4], steps: ['이미 붙인 합계와 평균도 숫자 열입니다.', '처음 네 반의 점수만 쓰도록 `score.loc[:, "1반":"4반"]`으로 범위를 지정합니다.'] },
    { q: '정수 점수가 45.0으로 보여요', at: [5], steps: ['같은 열에 54.2 같은 실수가 들어오면 정수 점수도 실수로 표현됩니다.', '`score.dtypes`로 열별 자료형을 확인합니다.'] },
    { q: '다시 읽으니 열이 하나 늘었어요', at: [6], steps: ['저장된 첫 열은 과목 이름표입니다. 읽을 때 `index_col=0`을 빼면 이 열을 값 열로 읽습니다.', '기본 표라면 `(6, 7)`, 최고점 행까지 저장했다면 `(7, 7)`이 됩니다.'] },
  ],
  [
    { q: '세 해를 계산했더니 NaN이 섞여요', at: [1, 2, 4], steps: ['2021의 `미상` 행을 지우고 `astype("int64")`로 자료형을 맞춥니다.', '두 비교 결과를 확인합니다. ``data2020.index.equals(data2021.index), data2020.index.equals(data2022.index)``'] },
    { q: '합계 열을 만들 때 TypeError가 나요', at: [3], steps: ['`연령대`를 이미 붙였다면 숫자 열 두 개만 고릅니다.', '``data2020["합계"] = data2020[["남편", "아내"]].sum(axis=1)``'] },
    { q: 'groupby에서 경고(FutureWarning: observed)가 나와요', at: [4], steps: ['`pd.cut`으로 만든 연령대는 범주형이라 묶을 때 `observed`를 정하라는 안내입니다.', '``groupby("연령대", observed=True)``처럼 씁니다.'] },
  ],
  [
    { q: '그래프 아래에 None이 찍혀요', at: [0], steps: ['`print(plt.show())`처럼 감쌌는지 봅니다. `plt.show()`는 그림을 보여 줄 뿐 값을 돌려주지 않아서 `None`이 찍힙니다.', '`plt.show()`만 씁니다.'] },
    { q: 'ValueError: x and y must have same first dimension', at: [0], steps: ['x와 y의 개수가 다릅니다. ``print(len(x), len(y))``로 확인합니다.', '짝이 맞도록 값을 더하거나 빼서 개수를 같게 합니다.'] },
    { q: '한글이 네모(□)로 깨져요', at: [3, 4], steps: ['Matplotlib 기본 글꼴에는 한글이 없습니다. 준비 셀의 ``plt.rcParams["font.family"] = ...`` 줄을 먼저 실행했는지 봅니다.', 'Windows는 맑은 고딕(`Malgun Gothic`), Mac은 `AppleGothic`입니다. 교본의 `gulim`(굴림)은 Windows에만 있습니다.'] },
    { q: '저장한 그림 파일이 비어 있어요', at: [3], steps: ['`plt.savefig`를 `plt.show()` 뒤에 썼는지 봅니다.', '`savefig`를 `show` 앞으로 옮기고 다시 실행합니다.'] },
  ]
]

const deeper: readonly (readonly HelpItem[])[] = [
  [],
  [{ q: '같은 값이나 무작위 값으로 채운 판도 만들 수 있나요?', at: [4], steps: ['모양을 먼저 정하고 채웁니다. `np.zeros((2, 4))`는 0, `np.ones((3, 2))`는 1, `np.full((2, 5), 2)`는 2로 채운 판입니다.', '`np.random.randint(1, 11, size=(2, 2))`는 1~10 중 무작위 정수입니다. 주사위처럼 실행할 때마다 달라지고, 끝값은 포함하지 않습니다.'] }],
  [{ q: '지금 읽은 파일의 절대경로를 보려면?', at: [3], steps: ['``print(os.path.abspath(path))``', '사용자 이름·폴더 위치가 들어가서 컴퓨터마다 다르게 나옵니다.'] }],
  [{ q: '2차원 배열의 합계를 행마다, 열마다 구하려면? (axis)', at: [5], steps: ['`axis=0`은 위→아래로 접어 **열마다** 하나, `axis=1`은 왼→오른쪽으로 접어 **행마다** 하나를 남깁니다.', '`arr7.sum(axis=0)`은 `[5 7 9]`(3개), `arr7.sum(axis=1)`은 `[ 6 15]`(2개)입니다.', '방향은 결과 개수로 확인합니다. 12-2-3의 표 계산에서 다시 씁니다.'] }],
  [{ q: '가장 큰 값이 있는 위치를 찾으려면? (argmax)', at: [4], steps: ['`np.argmax(배열)`은 가장 큰 값이 있는 **위치 번호**, `np.argmin`은 가장 작은 값의 위치 번호를 돌려줍니다.', '값이 아니라 번호이므로 그 번호로 줄을 다시 고릅니다. 달별 합계는 2026년 8월(19,327,775명)이 가장 크고 2025년 11월(1,033,041명)이 가장 작습니다.'] }],
  [
    { q: 'Series가 여러 개면 어떤 자료가 되나요?', at: [0], steps: ['같은 행 이름표를 쓰는 Series를 열로 놓으면 DataFrame을 만들 수 있습니다.', '다음 챕터에서 행과 열이 있는 표를 다룹니다.'] },
    { q: 'name과 index.name은 어디에 보이나요?', at: [1], steps: ['`name`은 Series 전체 이름으로 출력 맨 아래 `Name`에 나옵니다.', '`index.name`은 이름표 묶음의 제목으로 왼쪽 위에 나옵니다.'] },
    { q: 'describe()의 50%와 std는 무엇인가요?', at: [2], steps: ['50%는 가운데 값인 중앙값입니다. 음식 예제에서는 `322`입니다.', '`std`는 값들이 얼마나 퍼져 있는지 보여 줍니다.'] },
    { q: '목록으로 고른 음식의 순서가 왜 달라지나요?', at: [3], steps: ['Series의 원래 순서와 관계없이 고를 이름을 적은 순서를 따릅니다.', '`["우유", "치킨", "공기밥"]`을 주면 우유가 첫 줄에 나옵니다.'] },
    { q: 'True가 몇 개인지 계산하려면?', at: [4], steps: ['`True`를 1, `False`를 0으로 더합니다.', '``bool1.sum()``의 결과는 `3`입니다.'] },
    { q: '~를 괄호 바깥에 붙이는 이유는?', at: [5], steps: ['`~`가 비교보다 먼저 계산됩니다.', '`~(food_data >= 400)`으로 비교 결과의 참과 거짓을 뒤집습니다.'] },
    { q: 'drop에 inplace=True를 주면?', at: [6], steps: ['`menu.drop("치킨", inplace=True)`는 menu에서 바로 지우고 `None`을 돌려줍니다.', '`menu = menu.drop("치킨", inplace=True)`로 쓰면 `menu`가 `None`이 됩니다.'] },
  ],
  [
    { q: '행 이름표 묶음에 제목을 붙이려면?', at: [0], steps: ['``df.index.name = "도시"``', '서울·부산 같은 행 이름은 그대로이고, 이름표 묶음에 `도시`라는 제목이 붙습니다.'] },
    { q: '행과 열을 바꾸려면? (전치 .T)', at: [1], steps: ['`table.T`는 행 이름표와 열 이름표를 맞바꾼 새 표를 돌려줍니다.', '2행 3열인 `table`을 전치하면 3행 2열이 됩니다.'] },
    { q: '한 번에 열 이름과 자료형을 보려면?', at: [2], steps: ['``df.info()``', '행 수와 열 이름, 열별 자료형을 요약해 화면에 출력합니다.'] },
    { q: 'axis 숫자를 기억하지 않고 지우려면?', at: [3], steps: ['행 이름은 `index=`, 열 이름은 `columns=`에 직접 줄 수 있습니다.', '``df.drop(columns="2015")``'] },
    { q: 'Series를 열 하나짜리 표로 바꾸려면?', at: [4], steps: ['`df["2020"]`으로 얻은 Series에 `to_frame()`을 붙일 수 있습니다.', '``df["2020"].to_frame()``'] },
    { q: '정렬한 표에서 인구 한 칸만 고르려면?', at: [5], steps: ['행만 쓰면 그 행의 모든 열을 고릅니다. 한 칸을 고를 때는 행과 열을 함께 쓰고, `:`는 해당 방향의 전체를 뜻합니다. 정렬한 표에서 광주는 행 위치 0, 2020년 인구는 열 위치 1입니다.', '``ranked.iloc[0, 1]``', '광주의 2020년 인구 `1450062` 한 값이 나옵니다.'] },
    { q: 'NaN이 섞이면 평균은 어떻게 될까요?', at: [6], steps: ['장면의 NaN 표를 `wide`에 담으면 `len(wide)`는 NaN이 있는 행도 세어 `4`입니다.', '`wide["2015"].mean()`은 NaN을 건너뜁니다. 값이 남은 서울과 부산 두 도시의 평균인 `6940227.5`가 나옵니다.'] },
  ],
  [
    { q: '첫 줄은 항상 열 이름인가요?', at: [0], steps: ['첫 줄에 제목 없이 값부터 시작하는 파일도 있습니다.', '그런 파일은 `pd.read_csv(경로, header=None)`으로 읽습니다.'] },
    { q: '열 이름으로 행 이름표를 지정하려면?', at: [1], steps: ['열 위치 대신 열 이름을 줄 수도 있습니다.', '`pd.read_csv(경로, index_col="과목")`은 이 예제에서 `index_col=0`과 같습니다.'] },
    { q: '합계가 같은 반도 순서를 유지하려면?', at: [2], steps: ['합계가 같은 반끼리는 원래 순서를 유지하도록 정렬할 수 있습니다.', '`class_sum.sort_values(ascending=False, kind="stable")`을 씁니다.'] },
    { q: '과목마다 최고점을 구하려면?', at: [3], steps: ['합계 대신 가장 큰 값을 고릅니다.', '`score.loc[:, "1반":"4반"].max(axis=1)`으로 과목별 다섯 값을 구합니다.'] },
    { q: '서로 떨어진 반만 골라 평균을 내려면?', at: [4], steps: ['범위 대신 열 이름 목록을 넣습니다.', '`score.loc[:, ["1반", "4반"]].mean(axis=1)`은 1반과 4반만 씁니다.'] },
    { q: '열마다 최고점 행을 붙이려면?', at: [5], steps: ['``score.loc["최고점"] = score.max()``', '`max()`도 열마다 값을 구합니다. 이 표의 1~4반 최고점은 92, 92, 85, 69입니다.'] },
    { q: '모양이 같으면 값도 같은가요?', at: [6], steps: ['`shape` 비교로는 행과 열의 개수만 확인됩니다.', '값과 이름표도 보려면 `head()`나 `index`, `columns`를 확인합니다.'] },
  ],
  [
    { q: 'groupby 결과 행의 순서는 어떻게 정해지나요?', at: [0], steps: ['글자 이름표를 그대로 묶으면 기본으로 이름순으로 나옵니다.', '이 예제의 출력 행은 중장년 7, 청년 17, 청소년 1 순서입니다.'] },
    { q: '101세가 NaN인 이유는 무엇인가요?', at: [3], steps: ['`pd.cut`은 마지막 경계까지 값을 넣습니다. 이 예제의 마지막 경계는 100입니다.', '어느 구간에도 들어가지 않은 101세는 NaN이 됩니다.'] },
    { q: '2020→2022 증감률을 바로 구하려면?', at: [5], steps: ['``((s2022 - s2020) / s2020 * 100).round(2)``', '청소년 −30.33%, 청년 −12.25%, 중장년 0.53%입니다. 두 해 증감률을 더한 값과 다릅니다.'] },
  ],
  [
    { q: '두 숫자의 관계는 어떻게 그리나요? (scatter)', at: [4], steps: ['``plt.scatter(height, weight)``는 한 사람의 키와 몸무게를 가로·세로 위치로 찍습니다(12-1-3의 10명).', '점이 오른쪽 위로 모여 보여도 그것만으로 원인과 결과를 단정하지 않습니다.'] },
    { q: '항목 이름이 길면? (barh와 막대 위 숫자)', at: [4], steps: ['``plt.barh(foods, kcal)``는 가로 막대입니다. 이름이 길거나 많을 때 읽기 편합니다.', '``plt.text(kcal[i], i, f" {kcal[i]}", va="center")``를 for로 돌리면 막대 끝에 값을 적습니다.'] },
  ]
]

const goals = [
  'NumPy 배열을 만들고 모양부터 확인한 뒤, for 없이 계산하고 자리·조건으로 고릅니다.',
  'pandas로 표를 만들어 이름(`loc`)·위치(`iloc`)·조건으로 고르고, CSV를 읽어 계산·저장합니다.',
  'Matplotlib·Seaborn으로 선·막대 그래프를 그리고 제목·축 이름·범례를 붙입니다.',
  '오늘의 결과물: KOBIS 영화 자료 2,000행을 세 라이브러리로 읽고·고르고·묶고·그리기',
]

/* The preview line each chapter looks at closely (Notion 🔗). */
const previewLines = [undefined, 'np.array([9010125, …])', 'print(audience / 10000)', 'df["audience"] >= 1000000', undefined, undefined, 'df.loc[df["audience"] >= 1000000]', 'df.to_csv(…) · pd.read_csv(…)', 'saved.groupby("rating")["audience"].sum()', 'plt.figure(…) · plt.bar(…) · plt.title(…)']
/* The six-part map position of each chapter (② 숫자 판 for 12-1 after the first, ③ 표 for 12-2-1). */
const sixPosition = [0, 1, 1, 1, 1, 2, 2, 3, 4, 5]

const chapterNotebooks: readonly (NotebookKey | undefined)[] = ['library', 'array', 'arrayMath', 'arraySelect', 'numpyMovies', 'series', 'dataframe', 'csv', 'marriage', undefined]

const locIlocStep = 5
const dataframeIntros = [
  { title: '같은 도시끼리 한 행에 놓아요',
    paragraphs: ['2020년과 2015년 인구는 각각 Series입니다. 같은 도시 이름표를 맞춰 옆에 놓으면 두 해의 값을 한 행에서 읽을 수 있습니다.'],
    takeaway: '도시는 행 이름표, 연도는 열 이름표입니다.' },
  { title: '리스트 한 묶음이 표의 한 행이에요',
    paragraphs: ['먼저 안쪽 리스트 개수로 행 수를 셉니다. 각 리스트에서 값의 위치가 열 위치가 됩니다.'],
    takeaway: '리스트 2개에 값 3개씩이면 2행 3열입니다.' },
  { title: '계산하기 전에 표의 구조를 읽어요',
    paragraphs: ['`shape`로 자료가 얼마나 있는지, `index`와 `columns`로 무엇을 고를 수 있는지, `values`와 `dtypes`로 어떤 값이 들었는지 확인합니다.'],
    takeaway: '계산할 열을 고르기 전에 자료형을 확인합니다.' },
  { title: '같은 drop도 axis에 따라 달라요',
    paragraphs: ['인천을 뺄 때는 왼쪽의 행 이름표를, 2015년을 뺄 때는 위쪽의 열 이름표를 찾습니다.'],
    takeaway: '`drop`에서 `axis=0`은 행, `axis=1`은 열입니다.' },
  { title: '같은 열을 두 가지 모양으로 받아요',
    paragraphs: ['`df["2020"]`의 2020은 Series의 이름이라 결과 아래에 나옵니다. `df[["2020"]]`의 2020은 DataFrame의 열 이름이라 위에 나옵니다.'],
    takeaway: '안쪽 대괄호 `[…]`가 고를 열 이름의 목록입니다.' },
  { title: '정렬한 표에서 0을 찾아요',
    paragraphs: ['2020년 인구가 적은 순서로 정렬한 같은 표에 `loc[0]`과 `iloc[0]`을 써 봅니다. 어떤 도시를 고르는지 확인해 보세요.'],
    takeaway: '정렬하면 이름표는 행을 따라가고, 위치는 새 순서에서 다시 셉니다.' },
  { title: '한 열로 판단하고 행 전체를 남겨요',
    paragraphs: ['2020년 인구를 비교하려면 2020 열만 기준으로 삼습니다. 조건을 통과한 도시는 2015년 값도 함께 남습니다.'],
    takeaway: '기준 열 하나 → 행마다 판정 하나 → 통과한 행 전체' },
].map((guide, step) => ({ guide, content: <div className="pandas-scene"><DataFrameConcept key={step} step={step} /></div> }))

export function Lecture12({ index, locIloc, go }: { index: number; locIloc?: Route['locIloc']; go: (index: number) => void }) {
  const chapter = twelfthLecture[index]
  const scenes = chapterScenes[index]
  const part = lectureParts[chapter.part]
  const ManualScene = index >= 5 ? [SeriesScene, DataFrameScene, CsvScene, MarriageScene][index - 5] : undefined
  const opening = index === 0
    ? <section className="panel intro-goals">
      <h2>강의 전체 목표</h2>
      <ul>{goals.map(goal => <li key={goal}><Rich text={goal} /></li>)}</ul>
    </section>
    : <SixParts current={sixPosition[index]} line={previewLines[index]} />
  /* Practice notebooks are offered once, on the chapter's first scene. 12-1-1 also
     offers the one-time install check. Part 12-3 has no notebooks yet. */
  const notebook = chapterNotebooks[index]
  const help = (step: number) => {
    const stuckItems = forScene(stuck[index], step)
    const deeperItems = forScene(deeper[index], step)
    const install = step === 0 && index === 0
    const practice = step === 0 && notebook
    if (!install && !practice && !stuckItems.length && !deeperItems.length) return null
    return <>
      {install && <NotebookLink notebook="install12" note="처음 한 번 실행해 라이브러리 설치와 버전을 확인합니다. Colab은 건너뛰어도 됩니다." />}
      {practice && <NotebookLink notebook={practice} note={index === 4 ? '이번에는 혼자서 합니다. 막히면 12-1-2~12-1-4 노트북을 다시 봅니다.' : index === 8 ? '통계청 자료로 혼자서 합니다. 막히면 12-2-1~12-2-3 노트북을 다시 봅니다.' : undefined} />}
      {stuckItems.length > 0 && <HelpList title="막혔을 때" items={stuckItems} />}
      {deeperItems.length > 0 && <HelpList title="한 걸음 더" icon="search" items={deeperItems} />}
    </>
  }
  return <ChapterFrame lecture={12} lectureName="파이썬 라이브러리" part={part.no + ' ' + part.name} number={chapter.no} title={chapter.title}
    scenes={scenes} stageTitles={scenes.map(scene => scene.label)} opening={opening} help={help}
    initialStep={locIloc ? locIlocStep : 0}
    sceneIntros={chapter.id === 'dataframe' ? dataframeIntros : chapter.id === 'matplotlib' ? mplIntros : numpyIntros[index]}
    startInPractice={locIloc === 'practice'}
    manualScene={(_, intro) => Boolean(ManualScene) || !intro}
    nextChapter={index < twelfthLecture.length - 1 ? () => go(index + 1) : undefined}
    renderScene={step => {
      const key = index + '-' + step
      if (ManualScene) return <div className="pandas-scene" key={key}>
        <ManualScene step={step} />
      </div>
      /* Charts and their code must be seen together, so 12-3 fits the whole scene instead of the width. */
      if (chapter.id === 'matplotlib') return <FitScene key={key} min={0.7} probe><MatplotlibScene step={step} /></FitScene>
      return <FitScene key={key} min={0.82} probe fitWidth>{(() => {
        if (index === 0) return <LibraryScene step={step} />
        if (index === 1) return <ArrayScene step={step} />
        if (index === 2) return <ArrayMathScene step={step} />
        if (index === 3) return <SelectScene step={step} />
        return <NumpyMoviesScene step={step} />
      })()}</FitScene>
    }} />
}
