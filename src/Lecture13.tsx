import { ChapterFrame, type ChapterScene } from './IntroLesson'
import { Rich } from './rich'
import { HelpList, type HelpItem, forScene } from './help'
import { thirteenthLecture } from './course'
import { FitScene } from './flow'
import { SixParts } from './data12'
import { sixParts13 } from './data13'
import { StartScene, startIntros } from './start13'
import { InspectScene, inspectIntros } from './inspect13'
import { MissingScene, missingIntros } from './missing13'
import { OutlierScene, outlierIntros } from './outliers13'
import { MonthlyScene, monthlyIntros } from './monthly13'

/* Lecture 13 · 실데이터 분석. Chapters 13-1 ~ 13-9 follow the Notion sections; the data is the
   Stack Overflow Developer Survey 2025 (docs/chapters/chapter-13.md). Pictures carry each idea and
   the code shows as one line under the picture (2026-12-10 lecture owner request). */

const realData = [
  { label: '데이터 분석이란?', title: '데이터 분석은 무엇일까요?', aim: '데이터 분석의 네 단계 알기',
    paragraphs: ['**데이터 분석**은 질문을 정하고, 데이터를 확인하고 정리해서, 판단에 필요한 근거를 찾는 일입니다.',
      '**질문 → 확인 → 정리 → 판단** 네 단계로 나아갑니다. 단계 버튼을 누르면 그 정거장의 그림이 움직이고, 이 강의에서 하는 일과 챕터가 나옵니다.',
      '이번 자료는 Stack Overflow 개발자 설문 2025, 177개 나라에 사는 개발자 49,191명의 응답입니다.'],
    takeaway: '분석은 계산이 아니라 **질문에 근거 있게 답하는 일**입니다.' },
  { label: '필요한 지식', title: '분석에는 무엇이 필요할까요?', aim: '코딩·통계·도메인 지식 알기',
    paragraphs: ['분석에는 **코딩**(데이터 다루기), **통계**(비교하는 방법), **도메인 지식**(숫자가 현장에서 뜻하는 것)이 함께 필요합니다.',
      '버튼을 누르면 그 지식의 그림이 다시 움직이고, 이 자료에서 쓰는 예가 나옵니다.',
      '코드는 연봉 1달러도 평균에 넣어 계산합니다. 이상하다고 알아보는 것은 도메인 지식입니다.'],
    takeaway: '코딩 + 통계 + 도메인 지식, **셋 중 하나만 있으면 놓칩니다.**' },
  { label: '가장 적게 받는 개발자', title: '가장 적게 받는 개발자는 얼마를 받을까요?', aim: '확인 단계에서 이상한 값 보기',
    paragraphs: ['네 단계 중 **확인**을 먼저 해 봅니다. 연봉(달러)을 월급(원)으로 바꿔 가장 적게 받는 사람부터 줄을 세웁니다. 실행하기 전에 가장 적은 월급이 얼마쯤일지 예상해 보세요.',
      '월급 121.5원(연봉 1달러)인 사람이 28명이고, 25~34세인데 연차 100년이라고 적은 사람도 있습니다. 코드는 틀리지 않았습니다.',
      '그래서 판단하기 전에 **정리**가 필요합니다.'],
    takeaway: '코드는 도는데 자료가 이상할 수 있습니다. 오늘은 이런 값을 **판단하는 방법**을 배웁니다.' },
  { label: '전처리란?', title: '데이터 전처리는 무엇일까요?', aim: '전처리의 뜻과 용어 알기',
    paragraphs: ['**데이터 전처리**는 계산하기 전에 데이터를 믿을 수 있는 상태로 손질하는 일입니다. 분석 네 단계 중 ‘정리’입니다.',
      '요리 전에 장 봐 온 재료를 펼쳐 보고, 빠진 재료를 확인하고, 상한 재료를 골라내는 것과 같습니다.',
      '위의 용어 버튼을 누르면 그림의 번호와 이 자료의 예가 함께 나옵니다.'],
    takeaway: '빈칸·이상한 값을 **근거가 있으면 고치고, 근거가 없으면 보류**합니다.' },
  { label: '완성품 미리 보기', title: '완성품을 먼저 실행해 볼까요?', aim: '전처리와 분석을 한 번에 하는 완성 코드 보기',
    paragraphs: ['이번 강의를 마치면 쓸 수 있게 될 코드입니다. 지금은 문법을 몰라도 됩니다.',
      '실행하기 전에 예상해 보세요. 정리하면 몇 행이 남을까요? AI/ML 엔지니어가 가장 많이 받을까요?',
      '‘실행 결과 · 칸별로 보기’를 누르면 결과마다 어느 칸에서 나왔는지 함께 보입니다.'],
    takeaway: '완성품을 먼저 보고, 칸마다 **왜 그렇게 했는지**를 하나씩 확인합니다.' },
  { label: '여섯 칸', title: '여섯 칸 — 무엇을 하고, 무엇을 볼까요?', aim: '실습 순서와 결과 미리 보기',
    paragraphs: ['이번 실습은 여섯 칸으로 나뉩니다. ① 읽고 확인 ② 결측치 ③ 이상치 ④ 계산 ⑤ 묶어 비교 ⑥ 관계·그림입니다.',
      '칸을 누르면 그 칸에서 답할 질문, 쓰는 도구, 끝나면 보게 될 결과, 배우는 챕터가 나옵니다.',
      '13-8에서는 기술 표를 합쳐 새 표를 만들고, 13-9에서 여섯 칸을 다시 조립합니다.'],
    takeaway: '대부분 Chapter 12에서 본 도구입니다. 새로운 것은 **언제 믿고 언제 의심할지** 정하는 판단입니다.' },
  { label: '가설을 먼저', title: '가설을 먼저 적어요', aim: '시나리오를 읽고 가설 세 개 적기',
    paragraphs: ['**가설**은 데이터로 확인할 수 있는 예상 문장입니다. 결과를 보고 나서 기준을 바꾸지 않도록 분석 **전에** 적어 둡니다.',
      '시나리오: 부트캠프를 마친 신입 개발자는 급여·직무·기술 선택을 고민합니다. 현업 개발자 설문으로 월급과 함께 움직이는 것을 찾아봅니다.',
      '가설 버튼을 누르면 어느 챕터에서, 어떤 열과 도구로 답하는지 나옵니다.'],
    takeaway: '가설 1은 13-6, 가설 2는 13-7, 가설 3은 13-8에서 답합니다.' },
  { label: 'CSV 두 개 읽기', title: 'CSV 두 개를 읽어요', aim: 'read_csv로 연봉 표와 기술 표 읽기',
    paragraphs: ['연봉 표 `SO2025_Salary.csv`는 한 줄에 한 사람씩, 나이·학력·직무·연차·거주국·연봉 등 11열로 되어 있습니다.',
      '기술 표 `SO2025_Skills.csv`에는 같은 사람의 사용 언어와 웹 프레임워크가 있습니다. 이 파일은 `euc-kr`로 저장되어 있어 utf8로 읽으면 `UnicodeDecodeError`가 납니다.',
      '읽은 뒤에는 모양부터 봅니다. 연봉 표는 49,191행 × 11열입니다.'],
    takeaway: '파일마다 저장한 방식(`encoding`)에 맞춰 읽습니다.' },
  { label: '일련번호를 이름표로', title: '일련번호를 행 이름표로 바꿔요', aim: 'set_index와 다시 담기',
    paragraphs: ['`set_index("일련번호")`는 일련번호 열을 왼쪽 행 이름표(index) 자리로 옮긴 새 표를 돌려줍니다.',
      '실행만 하고 data를 다시 보면 그대로입니다. 결과를 `data = …`로 다시 담아야 바뀝니다. Chapter 12의 `drop`과 같습니다.',
      '이제 `data.loc[3]`처럼 일련번호로 사람을 바로 찾습니다. 일련번호는 열 목록에서 빠졌습니다.'],
    takeaway: '`set_index`·`drop`·`astype` — 결과를 **다시 담아야** 바뀝니다.' },
] satisfies ChapterScene[]

const inspect = [
  { label: '앞뒤와 열의 뜻', title: '앞과 뒤, 열의 뜻부터 봐요', aim: 'head·tail과 열의 뜻 확인하기',
    paragraphs: ['의사가 처방 전에 진찰부터 하듯, 계산 전에 데이터의 생김새를 봅니다. `head`는 앞의 몇 줄, `tail`은 뒤의 몇 줄을 보여 줍니다.',
      '열마다 무슨 뜻이고 단위가 무엇인지 확인합니다. 연봉은 달러로 바꾼 1년 급여이고, 원래금액은 응답자가 자기 나라 돈으로 적은 값입니다.',
      '직무는 원본 영문 그대로 씁니다. 한글 뜻은 대응표로 함께 봅니다.'],
    takeaway: '열의 뜻과 단위를 모르면 계산 결과도 읽을 수 없습니다.' },
  { label: 'info', title: 'info — 빈칸이 있는 열은 어디일까요?', aim: 'info로 열마다 값의 개수와 자료형 보기',
    paragraphs: ['`info()`는 열마다 값이 들어 있는 개수(non-null)와 자료형(Dtype)을 보여 줍니다.',
      '행은 49,191개인데 연봉 값은 23,947개입니다. 절반 넘게 비어 있습니다. 거주국과 통화도 13,754칸씩 비었습니다.',
      '빈칸을 어떻게 할지는 13-3에서 정합니다. 지금은 어디가 비었는지만 찾습니다.'],
    takeaway: '행 수보다 값이 적은 열에는 **빈칸**이 있습니다.' },
  { label: 'describe', title: 'describe — 이상한 숫자를 찾아봐요', aim: 'describe로 숫자 열 요약하고 이상한 값 찾기',
    paragraphs: ['`describe()`는 숫자 열마다 개수·평균·표준편차·최솟값·사분위수(25%·50%·75%)·최댓값을 한 번에 봅니다. 50%가 **중앙값**입니다.',
      '버튼으로 이상한 숫자를 하나씩 짚어 보세요. 연봉 최솟값 1달러, 최댓값 5천만 달러, 연차 100년이 있습니다.',
      '연봉 평균이 중앙값보다 훨씬 큽니다. 큰 값 몇 개가 평균을 끌어올렸을 수 있습니다. 13-4에서 다시 봅니다.'],
    takeaway: '요약표에서 **말이 안 되는 숫자**를 먼저 찾습니다.' },
  { label: 'value_counts', title: 'value_counts — 몇 명씩일까요?', aim: '값마다 개수와 비율 세기',
    paragraphs: ['`value_counts()`는 값마다 몇 번 나오는지 세어 많은 순으로 돌려줍니다. `normalize=True`를 주면 비율로 바꿉니다.',
      '나이는 25~34세가 16,519명(33.6%)으로 가장 많습니다.',
      '이 설문은 성별 같은 민감한 항목을 처음부터 공개하지 않습니다. 그래서 나이 구간으로 세어 봅니다.'],
    takeaway: '개수와 비율을 함께 봅니다.' },
  { label: '나라와 이름', title: '나라별 인원 — 같은 나라가 두 이름이에요', aim: '나라별 인원 세고 다른 표기 합치기',
    paragraphs: ['`거주국`은 “어디에 사나요?”의 답이라, 국적이 아니라 **지금 사는 나라**입니다.',
      '나라마다 응답자 수가 크게 다릅니다. 미국 7,233명, 독일 3,025명, 인도 2,547명입니다.',
      '한국은 `South Korea`(48명)와 `Republic of Korea`(38명) 두 이름으로 적혀 있습니다. 세기 전에 `replace`로 하나로 맞추면 86명입니다. 북한 표기는 다른 나라라 그대로 둡니다.',
      '한국만 떼어 직무별로 나누면 몇 명씩 남을까요? 13-6에서 다시 만납니다.'],
    takeaway: '세기 전에 **같은 대상이 여러 이름**으로 적혀 있지 않은지 봅니다.' },
] satisfies ChapterScene[]

const missing = [
  { label: '결측치란?', title: '결측치는 무엇일까요?', aim: '결측치의 뜻과 처리 방법 네 가지 알기',
    paragraphs: ['**결측치**는 자리는 있는데 값이 없는 칸입니다. pandas는 `NaN`으로 표시하고 `isna()`로 찾습니다. 장바구니에서 빠진 재료와 같습니다.',
      '처리 방법은 지우기, 채우기, 원자료로 확인해 채우기, 보류 네 가지입니다. 고르는 기준은 **왜 비었는지, 채울 근거가 있는지**입니다.',
      '열마다 빈칸을 세면 연봉이 25,244칸(51%)으로 가장 많습니다.'],
    takeaway: '빈칸을 없애기 전에 왜 비었는지부터 봅니다.' },
  { label: '빈칸 행 보기', title: '빈칸이 있는 행을 직접 봐요', aim: '빈칸이 생긴 모양과 이유 나누기',
    paragraphs: ['세기만 하지 말고 어떤 행이 비었는지 직접 봅니다.',
      '연봉 빈칸 25,244칸은 이유가 셋입니다. 나라부터 답하지 않은 사람 13,754명, 나라는 있는데 금액을 적지 않은 사람 10,571명, 금액은 적었는데 달러 연봉만 빈 사람 919명입니다.',
      '같은 빈칸이라도 이유가 다르면 처리도 달라집니다.'],
    takeaway: '빈칸이 생긴 **이유**를 나눠 봅니다.' },
  { label: '평균으로 채우면?', title: '빈칸을 평균으로 채우면?', aim: '평균 채우기가 분포를 어떻게 바꾸는지 보기',
    paragraphs: ['빈칸을 평균으로 채우는 방법이 많이 쓰입니다. 원본은 두고 복사본에서 그대로 실행해 봅니다.',
      '빈칸 25,244칸이 모두 101,762달러가 됩니다. 한 구간의 막대가 솟고, 가운데 값(중앙값)이 75,320에서 101,762로 바뀝니다. 빈칸이 절반이라 평균이 곧 가운데 값이 되었습니다.',
      '“이 25,244명은 평균만큼 받는다”고 지어낸 것과 같습니다.'],
    takeaway: '**빈칸이 없어지는 것과 값이 정확해지는 것은 다릅니다.**' },
  { label: '원자료로 확인', title: '원자료로 확인할 수 있을까요?', aim: '같은 사람의 다른 답에서 근거 찾기',
    paragraphs: ['채우기 전에 “진짜 값을 알 방법은 없을까?”부터 묻습니다. 이 설문에는 자기 나라 돈으로 적은 **원래금액**과 그 **통화**가 있습니다.',
      '원래금액은 있는데 연봉이 빈 919명 중 751명은 0을 적었습니다. 0을 진짜 연봉으로 볼 근거는 없습니다.',
      '통화가 USD이고 연봉이 있는 6,319명은 원래금액과 연봉이 100% 같습니다. 달러로 적었으니 바꿀 필요가 없기 때문입니다. 이것이 채울 근거입니다.'],
    takeaway: '같은 사람의 다른 답이 **근거**가 됩니다.' },
  { label: '근거 있는 칸만', title: '근거가 있는 칸만 채워요', aim: 'fillna에 Series를 넣어 근거 있는 빈칸만 채우기',
    paragraphs: ['USD이고 0보다 큰 원래금액만 골라 Series로 만들고 `fillna`에 넣습니다. 일련번호가 같은 칸끼리 맞춰 **빈칸만** 채우고, 이미 값이 있는 칸은 건드리지 않습니다.',
      '17칸이 채워집니다. 빈칸 25,244칸 중 근거가 있는 칸은 이만큼입니다.',
      '채운 값도 바로 확인합니다. 8개는 17,000~230,000달러로 그럴듯하지만 9개는 1억 달러가 넘습니다. 이 9개는 13-4에서 판단합니다.'],
    takeaway: '근거가 있어도 **채운 값을 다시 확인**합니다.' },
  { label: '범주 빈칸과 보류', title: '남은 빈칸은 어떻게 할까요?', aim: '범주 빈칸에 이름 붙이고 나머지 보류하기',
    paragraphs: ['AI사용처럼 글자로 된 열의 빈칸은 “답하지 않았다”는 뜻이 분명합니다. 지어낸 값이 아니라 사실을 적은 이름표 `\'무응답\'`을 붙입니다.',
      '확인할 자료가 없는 연봉 빈칸 25,227칸은 **보류**합니다. 13-4에서 hold로 따로 둡니다. 지우는 것과 결과는 같지만 이유를 남깁니다.',
      '원자료 확인에 쓴 통화·원래금액 열은 `drop`으로 뺍니다. 결과를 다시 담습니다.'],
    takeaway: '근거가 있으면 채우고, 근거가 없으면 **보류**합니다.' },
] satisfies ChapterScene[]

const outliers = [
  { label: '평균·중앙값', title: '평균과 중앙값을 비교해요', aim: '평균과 중앙값의 차이로 이상치 짐작하기',
    paragraphs: ['**평균**은 모두 더해 개수로 나눈 값이라 튀는 값에 끌려갑니다. **중앙값**은 크기 순으로 줄 세운 가운데 값이라 양 끝의 값에 거의 흔들리지 않습니다.',
      '대부분 수입이 없는 초등학생 사이에 아역 배우 몇 명이 섞이면 ‘초등학생 평균 수입’이 높게 나옵니다.',
      '지금 연봉 평균은 2.3 × 10^70, 중앙값은 75,410입니다. 13-3에서 채운 값 하나가 평균을 끌고 갔습니다.'],
    takeaway: '평균과 중앙값 차이가 크면 **이상치**가 있을 가능성이 큽니다.' },
  { label: 'IQR', title: 'IQR로 확인 경계를 정해요', aim: 'Q1·Q3·IQR과 1.5배 경계 구하기',
    paragraphs: ['줄을 세웠을 때 25% 지점이 **Q1**, 75% 지점이 **Q3**입니다. 가운데 50%가 퍼진 폭 **IQR = Q3 − Q1**입니다.',
      'Q1 − 1.5×IQR보다 작거나 Q3 + 1.5×IQR보다 크면 **확인할 후보**로 봅니다. 연봉의 경계는 −85,711 ~ 244,641입니다.',
      '아래 경계가 음수라 연봉 1달러도 ‘정상 범위’에 들어갑니다. IQR은 만능 판정기가 아닙니다.'],
    takeaway: '경계 밖은 오류가 아니라 **확인할 후보**입니다.' },
  { label: '박스플롯', title: '박스플롯으로 봐요', aim: '박스플롯 읽기',
    paragraphs: ['박스플롯에서 상자는 Q1~Q3(가운데 50%), 상자 안 선은 중앙값, 수염은 경계 안의 가장 바깥 값, 수염 밖의 점이 확인할 후보입니다.',
      '연봉 전체로 그리면 가장 큰 값 때문에 상자가 0 근처로 눌려 보이지 않습니다. 100만 달러 미만만 그리면 상자가 보입니다.',
      '연차는 42.5년을 넘는 608명이 점으로 찍힙니다. 점이 찍혔다고 모두 틀린 값은 아닙니다.'],
    takeaway: '점이 찍혔다고 모두 틀린 값은 아닙니다.' },
  { label: '중앙값으로 바꾸기', title: '경계 밖 값을 중앙값으로 바꾸면?', aim: 'IQR 밖을 중앙값으로 바꾸는 처리의 결과 확인하기',
    paragraphs: ['경계 밖의 값을 모두 **중앙값으로 바꾸는** 방법도 많이 쓰입니다. 복사본에서 그대로 실행해 결과를 확인합니다.',
      '연봉 1,069개, 연차 608개가 바뀌었습니다. 그런데 1,000달러 미만 724행은 그대로 남았습니다. 아래 경계가 음수였기 때문입니다.',
      '연차 608명은 모두 10년이 되었습니다. 이 608명이 정말 다 틀린 값일까요?'],
    takeaway: '처리를 실행했으면 **결과가 말이 되는지** 확인합니다.' },
  { label: '나이·연차', title: '나이 구간과 연차를 맞춰 봐요', aim: '구간의 상한으로 논리적 모순 찾기',
    paragraphs: ['나이는 `25-34 years old` 같은 구간으로만 있습니다. 그 사람이 25세인지 34세인지 모르므로 **가장 나이가 많은 경우(상한)**로 쳐도 연차가 가능한지 봅니다.',
      '25~34세에 연차 40년이면 34 − 40 = −6세에 시작한 셈입니다. 태어나기 전부터 일했으니 불가능합니다. `map`으로 구간마다 상한을 붙이고 `연차 > 나이 상한`을 찾으면 53명입니다.',
      '연차 경계(42.5년) 밖 608명 중 모순은 45명뿐이고 563명은 나이와 맞습니다. 경계 안에도 모순이 8명 있습니다(18~24세에 연차 26년 등).'],
    takeaway: '가장 나이 많은 쪽으로 쳐도 불가능하면 **가정 없는 확실한 오류**입니다.' },
  { label: '숫자 기준', title: '기준에 숫자를 넣으면 가설이 돼요', aim: '논리적 모순과 가정이 들어간 기준 구분하기',
    paragraphs: ['“14세 전에는 일할 수 없다”는 숫자를 넣으면 116명, 18세로 바꾸면 518명이 걸립니다. 숫자를 정하는 순간 그 기준 자체가 **검증해야 할 가설**이 됩니다.',
      '그래서 이번 분석은 가정 없는 모순 53명만 보류합니다.',
      '65세 이상·나이 미상은 상한이 없어 연차 100년이라도 모순이라 단정할 수 없습니다. 판단할 수 없는 값 5명은 그대로 두고 **기록**합니다.'],
    takeaway: '확실한 모순은 보류하고, 가정이 들어간 기준은 근거를 적고 바꿔 봅니다.' },
  { label: '칸 보류', title: '행이 아니라 칸만 보류해요', aim: '틀린 칸만 NaN으로 비우기',
    paragraphs: ['틀린 것은 연차 한 칸입니다. 행 전체를 지우면 같은 사람의 연봉·직무까지 사라집니다.',
      '`data.loc[wrong, "연차"] = np.nan`으로 연차 칸만 비웁니다. 그 사람의 연봉은 13-5 이후 분석에 그대로 씁니다.',
      '13-3의 연봉 17칸은 원래금액이라는 근거가 있어 **채웠지만**, 연차는 정답을 알려 줄 자료가 없어 **보류**합니다.'],
    takeaway: '정답을 모르면 고치지 않고 그 칸만 보류합니다.' },
  { label: '연봉 기준', title: '연봉 보류 기준과 바꿔 보기', aim: '말이 안 되는 연봉을 보류하고 기준의 영향 보기',
    paragraphs: ['연봉은 대조할 자료가 없어 **말이 되는지**로 판단합니다. 맨 위는 10^74, 10^23처럼 아무 숫자나 넣은 흔적이라 보류합니다.',
      '1,000달러 미만은 월 약 12만 원이라 1년 직업 소득으로 보기 어렵고, 999,999달러 이상도 보류합니다. 빈칸 25,227 + 724 + 63 = 26,014행입니다.',
      '이 기준은 분석하는 사람이 정한 것입니다. 아래 기준을 100~10,000달러로 바꿔 보면 평균 월급이 1,124~1,238만 원으로 달라집니다.'],
    takeaway: '기준은 **이유와 함께 적고**, 바꿔 보며 결론이 흔들리는지 봅니다.' },
  { label: '전후 비교', title: '처리 전후를 비교해요', aim: 'describe 두 개로 처리 결과 확인하기',
    paragraphs: ['처리 전후의 요약을 나란히 놓습니다. 23,964행 → 23,177행, 최솟값 1 → 1,000, 최댓값 5.6 × 10^74 → 988,273입니다.',
      '평균이 다시 읽을 수 있는 값(94,155달러)이 되었습니다. 분석용 표는 `clean`입니다.'],
    takeaway: '손질이 끝난 재료 `clean` 23,177행으로 계산합니다.' },
  { label: 'AI 요청', title: 'AI에게 정리를 맡기면?', aim: '규칙을 주고 AI에게 정리를 요청하기',
    paragraphs: ['“이 데이터 정리해 줘.”만 보내면 AI가 대신 정합니다. 빈칸을 평균으로 채우고, IQR 밖을 지우고, 경고를 숨길 수 있습니다. 오늘 하나씩 확인한 것과 반대입니다.',
      '가운데에서 규칙을 하나씩 켜 보세요. 답은 수업마다 같도록 미리 준비한 예시입니다. AI가 만든 코드는 직접 실행해 확인합니다.'],
    takeaway: '자료·빈칸 규칙·이상치 규칙·기록·지킬 것을 함께 보냅니다.' },
] satisfies ChapterScene[]

const monthly = [
  { label: '실습 안내', title: '13-5 실습은 이렇게 해요', aim: '실습 단계와 끝나면 볼 결과 확인하기',
    paragraphs: ['13-5는 실습 챕터입니다. 13-4에서 만든 분석용 표 `clean`(23,177행)으로 노트북에서 직접 실행합니다.',
      '단계 버튼을 눌러 질문, 쓰는 도구, 끝나면 보는 결과를 확인합니다. 결과가 이 숫자와 같으면 다음 단계로 넘어갑니다.'],
    takeaway: '단계마다 **질문 → 도구 → 결과**를 먼저 보고 실행합니다.' },
  { label: '월급 열', title: '월급 열을 만들어요', aim: '파생 열을 만들고 astype 결과를 다시 담기',
    paragraphs: ['연봉(달러, 1년)을 12로 나누고 환율 1,458원을 곱해 **월급(원)** 열을 만듭니다. 이미 있는 열로 계산해 만든 열을 **파생 열**이라고 합니다.',
      '`astype(int)`는 정수로 바꾼 **결과를 돌려줄 뿐** 표를 바꾸지 않습니다. `set_index`·`fillna`처럼 다시 담아야 바뀝니다.',
      '`astype(int)`는 반올림하지 않고 소수점 아래를 버립니다.'],
    takeaway: '바꾼 결과는 **다시 담아야** 표에 남습니다.' },
  { label: '전체·한국', title: '전체와 한국은 얼마를 받을까요?', aim: '평균·중앙값과 한국 인원 확인하기',
    paragraphs: ['전체 평균은 1,144만 원, 중앙값은 936만 원입니다. 많이 받는 사람들이 평균을 끌어올려 평균이 중앙값보다 큽니다.',
      '한국을 고르려면 표에 적힌 이름을 정확히 알아야 합니다. `unique()`로 값 종류를 먼저 봅니다.',
      '한국은 38명, 평균 805만 원입니다. 사람 수가 적어 한국에 사는 개발자 전체의 결론으로 쓰지 않고 참고로만 봅니다.'],
    takeaway: '숫자 옆에는 **몇 명의 값인지**를 함께 적습니다.' },
  { label: '나라별', title: '나라별로 묶어요', aim: 'groupby와 agg로 나라별 평균·인원 구하기',
    paragraphs: ['`groupby("거주국")`은 사는 나라가 같은 사람끼리 묶습니다. `agg(["mean", "count"])`로 묶음마다 평균과 인원을 함께 냅니다.',
      '평균이 높은 순으로 줄 세우면 오만(3명)·북한(2명)·안도라(4명)가 위에 옵니다. 몇 사람의 값이 나라 평균이 되었습니다.',
      '인원 300명 이상인 16개국만 남겨 비교합니다. 300은 분석하는 사람이 정한 기준이라 이유를 함께 적습니다.'],
    takeaway: '묶어 비교할 때는 **인원이 적은 묶음**부터 걸러 냅니다.' },
  { label: '막대', title: '막대로 그려요', aim: '0부터 시작하는 가로 막대 그리기',
    paragraphs: ['16개국 평균 월급을 가로 막대로 그립니다. 미국 2,018만 원, 인도 380만 원입니다.',
      '막대그래프는 **길이**로 값을 비교하므로 축을 0부터 시작합니다. 중간에서 시작하면 차이가 실제보다 크게 보입니다.',
      '가로축 시작을 바꿔 보며 인도 막대가 어떻게 보이는지 확인합니다.'],
    takeaway: '막대그래프의 축은 **0부터** 시작합니다.' },
  { label: '학력별', title: '학력별 평균에 인원을 붙여요', aim: '학력별 평균과 인원을 함께 보기',
    paragraphs: ['학력별 평균은 고등학교 850만 → 학사 1,161만 → 석사 1,191만 → 박사·전문 1,351만 원으로 오릅니다.',
      '그런데 초등학교 945만 원이 고등학교보다 높습니다. 인원을 붙이면 초등학교는 108명, 학사는 10,102명입니다.',
      '학력과 월급의 관계는 13-6에서 직무와 나라를 함께 보며 다시 확인합니다.'],
    takeaway: '평균 옆에는 항상 **인원**을 붙입니다.' },
] satisfies ChapterScene[]

const chapterScenes = [realData, inspect, missing, outliers, monthly]
const intros = [startIntros(realData), inspectIntros(inspect), missingIntros(missing), outlierIntros(outliers), monthlyIntros(monthly)]
const ChapterScenes = [StartScene, InspectScene, MissingScene, OutlierScene, MonthlyScene]

const stuck: readonly (readonly HelpItem[])[] = [
  [
    { q: 'FileNotFoundError가 나요', at: [7], steps: ['준비 셀이 출력한 현재 작업 폴더를 확인합니다. 노트북은 `절별_실습` 폴더에서 엽니다.', '`data` 폴더 안에 `SO2025_Salary.csv`, `SO2025_Skills.csv`가 있는지 봅니다.'] },
    { q: 'UnicodeDecodeError가 나요 (기술 표)', at: [7], steps: ['`SO2025_Skills.csv`는 `euc-kr`로 저장되어 있습니다.', '``pd.read_csv(skills_path, encoding="euc-kr", index_col="일련번호")``'] },
    { q: "KeyError: '일련번호'", at: [8], steps: ['이미 `set_index`로 행 이름표가 되었습니다. 열이 아니라 `data.index`에 있습니다.', '`print(data.index[:5])`로 확인합니다.'] },
    { q: 'set_index를 했는데 그대로예요', at: [8], steps: ['결과를 다시 담았는지 봅니다.', '``data = data.set_index("일련번호")``'] },
  ],
]

const stuck2: readonly HelpItem[] = [
  { q: '숫자 열이 object로 나와요', at: [1], steps: ['숫자 사이에 글자가 섞인 칸이 있는지 봅니다.', '``data["연봉"].head(20)``처럼 앞부분을 직접 봅니다.'] },
  { q: 'describe에 글자 열이 안 나와요', at: [2], steps: ['기본은 숫자 열만 요약합니다.', '글자 열은 ``data.describe(include="object")``로 봅니다. 값 종류 수(unique)와 가장 많은 값(top)이 나옵니다.'] },
  { q: '2.2e+70은 무슨 뜻인가요?', at: [2], steps: ['2.2 × 10^70, 70자리가 넘는 큰 수라는 뜻입니다.', '이런 값이 하나만 있어도 평균이 크게 흔들립니다(13-4).'] },
]
const stuck3: readonly HelpItem[] = [
  { q: 'fillna를 했는데 빈칸이 그대로예요', at: [4, 5], steps: ['결과를 다시 담았는지 봅니다.', '``data["연봉"] = data["연봉"].fillna(...)``'] },
  { q: '채운 칸이 17이 아니에요', at: [4], steps: ['통화 이름을 한 글자씩 비교합니다. ``"USD United States dollar"``입니다.', '0보다 큰 금액만 골랐는지(`> 0`) 확인합니다. 0까지 넣으면 245칸이 채워집니다.'] },
  { q: 'drop 했는데 열이 남아 있어요', at: [5], steps: ['결과를 다시 담았는지 봅니다.', '``data = data.drop(columns=["통화", "원래금액"])``'] },
]
const stuck4: readonly HelpItem[] = [
  { q: '박스플롯 축에 1e74가 보여요', at: [2], steps: ['10^74, 즉 74자리 숫자라는 뜻입니다. 큰 값 하나가 축을 늘렸습니다.', '``data.loc[data["연봉"] < 1000000, "연봉"]``처럼 범위를 정해 다시 그려 봅니다.'] },
  { q: 'map을 했더니 NaN이 생겨요', at: [4], steps: ['사전에 없는 값(65세 이상·나이 미상)은 NaN이 됩니다.', 'NaN과 비교하면 False라서 그 사람들은 모순으로 걸리지 않습니다. 의도한 결과입니다.'] },
  { q: '“1,000달러 말고 5,000달러로 하면요?”', at: [7], steps: ['가능합니다. 기준을 바꿔서 결론이 달라지는지 확인해 보세요.', '결과를 보고 나서 원하는 결론이 나오게 기준을 바꾸는 것만 피합니다.'] },
]
const stuck5: readonly HelpItem[] = [
  { q: "NameError: name 'clean' is not defined", at: [0, 1], steps: ['13-4 노트북의 마지막 셀까지 실행해야 `clean`이 생깁니다.', '13-5 노트북 첫 셀이 13-4 처리를 다시 실행합니다. 첫 셀부터 차례로 실행합니다.'] },
  { q: 'astype(int)를 했는데 dtype이 그대로예요', at: [1], steps: ['결과를 다시 담았는지 봅니다.', '``clean["월급"] = clean["월급"].astype(int)``'] },
  { q: 'ValueError: cannot convert float NaN to integer', at: [1], steps: ['빈칸(NaN)은 정수로 바꿀 수 없습니다. `data`가 아니라 연봉 빈칸을 뺀 `clean`에서 계산했는지 봅니다.', '``clean["월급"].isna().sum()``이 0이어야 합니다.'] },
  { q: '한국이 0명으로 나와요', at: [2], steps: ['이름을 한 글자씩 비교합니다. ``"South Korea"``입니다.', '13-2의 `replace`를 실행했는지 봅니다. 하지 않았다면 `Republic of Korea`로 남아 있습니다.'] },
  { q: '막대 이름이 □□로 나와요', at: [4], steps: ['Matplotlib 기본 글꼴에는 한글이 없습니다. 준비 셀의 ``plt.rcParams["font.family"] = ...`` 줄을 먼저 실행했는지 봅니다.', 'Windows는 `Malgun Gothic`, Mac은 `AppleGothic`입니다.'] },
]
const stuckByChapter: readonly (readonly HelpItem[])[] = [stuck[0], stuck2, stuck3, stuck4, stuck5]

const deeper: readonly (readonly HelpItem[])[] = [
  [
    { q: '이 자료는 어디서 왔나요?', at: [0, 5], steps: ['Stack Overflow가 해마다 공개하는 개발자 설문(2025)의 원자료입니다. 공개 라이선스는 ODbL입니다.', '수업용 파일은 원자료 172열 중 필요한 열만 골라 이름을 한글로 바꾸고 두 파일로 나눈 것입니다.', 'Stack Overflow 사용자가 스스로 답한 설문이라 세계 모든 개발자를 대표하지는 않습니다. 13-9 한계에서 다시 봅니다.'] },
    { q: '월급을 계산할 때 환율은 왜 1,458원으로 고정하나요?', at: [2], steps: ['오늘 환율을 쓰면 내일 결과가 달라집니다.', '같은 코드가 언제 실행해도 같은 결과를 내도록 기준을 정해 적어 둡니다.'] },
  ],
]

const goals = [
  '외부에서 가져온 실제 데이터로 **시나리오와 가설**을 먼저 세웁니다.',
  '계산 전에 데이터의 **생김새**(`info`·`describe`·`value_counts`)를 확인합니다.',
  '**결측치·이상치**를 찾고, 근거가 있을 때만 고치고 근거가 없으면 **보류**합니다.',
  '파생 열을 만들고, **묶어 비교**(`groupby`·`pivot_table`)하고, **관계**(산점도·상관계수)를 잽니다.',
  '두 표를 **합쳐**(`split`·`explode`·`merge`) 새 질문에 답합니다.',
  '결론에 **근거와 한계**를 함께 적습니다.',
]

/* The six-part position of each chapter and the preview line it looks at closely. */
const sixPosition = [0, 0, 1, 2, 3, 4, 5, 6, 6]
const previewLines = [undefined, 'data.info()', 'data["연봉"].fillna(…)', 'hold = …', 'clean["월급"] = …', 'clean.groupby("직무")', '….corr(…)', undefined, undefined]

export function Lecture13({ index, go }: { index: number; go: (index: number) => void }) {
  const chapter = thirteenthLecture[index]
  const scenes = chapterScenes[index]
  const opening = index === 0
    ? <section className="panel intro-goals">
      <h2>강의 전체 목표</h2>
      <ul>{goals.map(goal => <li key={goal}><Rich text={goal} /></li>)}</ul>
    </section>
    : <SixParts current={sixPosition[index]} line={previewLines[index]} parts={sixParts13} />
  const help = (step: number) => {
    const stuckItems = forScene(stuckByChapter[index] ?? [], step)
    const deeperItems = forScene(deeper[index] ?? [], step)
    if (!stuckItems.length && !deeperItems.length) return null
    return <>
      {stuckItems.length > 0 && <HelpList title="막혔을 때" items={stuckItems} />}
      {deeperItems.length > 0 && <HelpList title="한 걸음 더" icon="search" items={deeperItems} />}
    </>
  }
  return <ChapterFrame lecture={13} lectureName="실데이터 분석" number={'13-' + (index + 1)} title={chapter.title}
    scenes={scenes} stageTitles={scenes.map(scene => scene.label)} opening={opening} help={help}
    sceneIntros={intros[index]}
    manualScene={(_, intro) => !intro}
    nextChapter={index < thirteenthLecture.length - 1 ? () => go(index + 1) : undefined}
    renderScene={step => { const Scene = ChapterScenes[index]; return <FitScene key={index + '-' + step} min={0.7} probe><Scene step={step} /></FitScene> }} />
}
