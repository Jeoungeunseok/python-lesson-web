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

/* Lecture 13 · 실데이터 분석. Chapters 13-1 ~ 13-9 follow the Notion sections; the data is the
   Stack Overflow Developer Survey 2025 (docs/chapters/chapter-13.md). Pictures carry each idea and
   the code shows as one line under the picture (2026-12-10 lecture owner request). */

const realData = [
  { label: '가장 적게 받는 개발자', title: '가장 적게 받는 개발자는 얼마를 받을까요?', aim: '실제 자료에 섞인 이상한 값 보기',
    paragraphs: ['이번 강의의 자료는 Stack Overflow 개발자 설문 2025입니다. 177개 나라 개발자 49,191명이 나이·학력·직무·연차·연봉 등을 답했습니다.',
      '연봉(달러)을 월급(원)으로 바꿔 가장 적게 받는 사람부터 줄을 세워 봅니다. 실행하기 전에 가장 적은 월급이 얼마쯤일지 예상해 보세요.',
      '월급 121.5원(연봉 1달러)인 사람이 28명이고, 25~34세인데 연차 100년이라고 적은 사람도 있습니다. 코드는 틀리지 않았습니다.'],
    takeaway: '코드는 도는데 자료가 이상할 수 있습니다. 오늘은 이런 값을 **판단하는 방법**을 배웁니다.' },
  { label: '분석과 전처리란?', title: '데이터 분석과 전처리는 무엇일까요?', aim: '데이터 분석과 전처리의 뜻, 용어 알기',
    paragraphs: ['**데이터 분석**은 질문을 정하고, 데이터를 살펴보고 정리해서, 판단에 필요한 근거를 찾는 일입니다. 코딩·통계·도메인 지식이 함께 필요합니다.',
      '**데이터 전처리**는 계산하기 전에 데이터를 믿을 수 있는 상태로 손질하는 일입니다. 요리 전에 장 봐 온 재료를 펼쳐 보고, 빠진 재료를 확인하고, 상한 재료를 골라내는 것과 같습니다.',
      '위의 용어 버튼을 누르면 그림의 번호와 이 자료의 예가 함께 나옵니다.'],
    takeaway: '빈칸·이상한 값을 **근거가 있으면 고치고, 근거가 없으면 보류**합니다.' },
  { label: '완성품 미리 보기', title: '완성품을 먼저 실행해 볼까요?', aim: '전처리와 분석을 한 번에 하는 완성 코드 보기',
    paragraphs: ['이번 강의를 마치면 쓸 수 있게 될 코드입니다. 지금은 문법을 몰라도 됩니다.',
      '실행하기 전에 예상해 보세요. 정리하면 몇 행이 남을까요? AI·머신러닝 엔지니어가 가장 많이 받을까요?',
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
    paragraphs: ['연봉 표 `SO2025_Salary.csv`에는 한 사람이 한 줄로, 나이·학력·직무·연차·국적·연봉 등 11열이 있습니다.',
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
      '행은 49,191개인데 연봉 값은 23,947개입니다. 절반 넘게 비어 있습니다. 국적과 통화도 13,754칸씩 비었습니다.',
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
      'Chapter 12에서 성별을 셌던 자리입니다. 이 설문은 성별 같은 민감한 항목을 처음부터 공개하지 않습니다.'],
    takeaway: '개수와 비율을 함께 봅니다.' },
  { label: '나라와 이름', title: '나라별 인원 — 같은 나라가 두 이름이에요', aim: '나라별 인원 세고 다른 표기 합치기',
    paragraphs: ['나라마다 응답자 수가 크게 다릅니다. 미국 7,233명, 독일 3,025명, 인도 2,547명입니다.',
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
  { label: '평균으로 채우면?', title: '공통교안처럼 평균으로 채우면?', aim: '평균 채우기가 분포를 어떻게 바꾸는지 보기',
    paragraphs: ['공통교안은 빈칸을 평균으로 채웁니다. 원본은 두고 복사본에서 그대로 실행해 봅니다.',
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

const chapterScenes = [realData, inspect, missing]
const intros = [startIntros(realData), inspectIntros(inspect), missingIntros(missing)]
const ChapterScenes = [StartScene, InspectScene, MissingScene]

const stuck: readonly (readonly HelpItem[])[] = [
  [
    { q: 'FileNotFoundError가 나요', at: [5], steps: ['준비 셀이 출력한 현재 작업 폴더를 확인합니다. 노트북은 `절별_실습` 폴더에서 엽니다.', '`data` 폴더 안에 `SO2025_Salary.csv`, `SO2025_Skills.csv`가 있는지 봅니다.'] },
    { q: 'UnicodeDecodeError가 나요 (기술 표)', at: [5], steps: ['`SO2025_Skills.csv`는 `euc-kr`로 저장되어 있습니다.', '``pd.read_csv(skills_path, encoding="euc-kr", index_col="일련번호")``'] },
    { q: "KeyError: '일련번호'", at: [6], steps: ['이미 `set_index`로 행 이름표가 되었습니다. 열이 아니라 `data.index`에 있습니다.', '`print(data.index[:5])`로 확인합니다.'] },
    { q: 'set_index를 했는데 그대로예요', at: [6], steps: ['결과를 다시 담았는지 봅니다.', '``data = data.set_index("일련번호")``'] },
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
const stuckByChapter: readonly (readonly HelpItem[])[] = [stuck[0], stuck2, stuck3]

const deeper: readonly (readonly HelpItem[])[] = [
  [
    { q: '이 자료는 어디서 왔나요?', at: [0, 3], steps: ['Stack Overflow가 해마다 공개하는 개발자 설문(2025)의 원자료입니다. 공개 라이선스는 ODbL입니다.', '수업용 파일은 원자료 172열 중 필요한 열만 골라 이름을 한글로 바꾸고 두 파일로 나눈 것입니다.', 'Stack Overflow 사용자가 스스로 답한 설문이라 세계 모든 개발자를 대표하지는 않습니다. 13-9 한계에서 다시 봅니다.'] },
    { q: '월급을 계산할 때 환율은 왜 1,458원으로 고정하나요?', at: [0], steps: ['오늘 환율을 쓰면 내일 결과가 달라집니다.', '같은 코드가 언제 실행해도 같은 결과를 내도록 기준을 정해 적어 둡니다.'] },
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
