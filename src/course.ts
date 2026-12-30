export const notebookUrl = 'https://drive.google.com/file/d/1z6zXQp-3mRSqLgzFt2pQWeEfZQnu8EXH/view?usp=drivesdk'

export const lessons = [
  { id: 'ai', title: 'AI가 코드를 다 짜주나요?' },
  { id: 'why', title: '왜 파이썬인가요?' },
  { id: 'rules', title: '지출 내역을 정리해 줘' },
  { id: 'map', title: '학습 지도' },
] as const

export const chapters = [
  '파이썬 시작하기', '변수와 자료형', '연산자', '조건문', '리스트와 튜플',
  '반복문', '딕셔너리', '함수', '파일', '모듈과 클래스', '예외 처리', '파이썬 라이브러리', '실데이터 분석',
]
export const chapterActions = [
  '금액을 계산하고 출력하기', '이름과 금액 기억하기', '금액 더하기와 비교하기',
  '식비만 고르기', '지출 내역 묶기', '내역을 하나씩 처리하기', '날짜·항목·금액에 이름 붙이기',
  '합계 계산을 다시 사용하기', '지출 내역 읽고 저장하기', '관련 정보와 동작 묶기', '빠지거나 잘못된 값에 대응하기',
  '배열·표·그래프로 자료 다루기', '개발자 설문으로 전처리와 가설 검증하기',
]

export const problems = [
  { title: '전체 지출과 식비 합계', prompt: '지출 내역을 보고 두 합계를 예상해 보세요.', hint: '전체 지출에는 버스 요금도 포함됩니다. 식비 합계에는 식비 두 건만 더해 보세요.' },
  { title: '환불 반영하기', prompt: '카페에서 5,000원을 환불받았습니다. 식비에서 한 번 빼면 얼마일까요?', hint: '기존 카페 지출과 점심 지출을 더한 뒤 환불액을 한 번만 빼세요.' },
  { title: '빈 금액 처리하기', prompt: '식비 내역에 금액을 적지 않은 항목이 있습니다. 어떻게 처리할까요?', hint: '실제 금액이 기록되지 않은 경우를 생각해 보세요. 합계를 바로 보여줄지, 어떤 알림을 남길지도 정해 보세요.' },
  { title: '숫자와 글자 비교하기', prompt: '겉으로 같은 금액처럼 보여도 파이썬에서 계산 결과는 어떻게 다를까요?', hint: '따옴표 안의 값은 글자입니다. 글자에 더하기 기호를 쓰면 앞뒤가 이어집니다.' },
] as const

export const expenses = [
  { name: '카페', category: '식비', amount: 14000 },
  { name: '점심', category: '식비', amount: 9000 },
  { name: '버스', category: '교통비', amount: 1500 },
]

export const missingPolicies = [
  { name: '0원으로 처리', outcome: '합계를 계산할 수 있어요. 실제로 돈을 썼다면 합계가 실제보다 작아질 수 있어요.' },
  { name: '제외하고 알림 표시', outcome: '기록된 금액만 합산하고, 빠진 내역을 확인할 수 있게 남겨요.' },
  { name: '확인될 때까지 중단', outcome: '금액이 확인된 뒤에 합계를 계산해요. 그동안 합계는 보류돼요.' },
]

export const won = (amount: number) => new Intl.NumberFormat('ko-KR').format(amount) + '원'
export const cafeTotal = (cups: number, refund = 0) => cups * 4500 + 5000 - refund
export const foodSum = expenses.filter(item => item.category === '식비').reduce((sum, item) => sum + item.amount, 0)
export const expenseSum = expenses.reduce((sum, item) => sum + item.amount, 0)

export function readAmount(value: string) {
  const normalized = value.trim().replace(/원$/, '').trim()
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(normalized)) return null
  const result = Number(normalized.replaceAll(',', ''))
  return Number.isSafeInteger(result) ? result : null
}

export const firstLecture = [
  { id: 'language', title: '프로그래밍 언어는 왜 필요할까요?' },
  { id: 'python', title: '파이썬은 어떤 언어인가' },
  { id: 'setup', title: '개발 환경 준비하기' },
  { id: 'run', title: '첫 실행 — 노트북에서 파이썬에게 말 걸기' },
  { id: 'receipt', title: '종합 실습 — 연습장 손에 익히기' },
] as const

export const secondLecture = [
  { id: 'variable', title: '변수 — 데이터에 이름표 붙이기' },
  { id: 'types', title: '자료형 — 데이터에도 종류가 있습니다' },
  { id: 'strings', title: '문자열 다루기 — 영수증에 쓸 글자 준비하기' },
  { id: 'convert', title: '형변환 — 준비한 문자열을 계산에 쓰기' },
  { id: 'receipt-tool', title: '종합 실습 — 지난 영수증을 입력받는 도구로 바꾸기' },
] as const

export const thirdLecture = [
  { id: 'operators', title: '산술 연산자 — 지난 영수증을 나누기' },
  { id: 'augmented-assignment', title: '복합 대입 연산자 — 계산하고 다시 담기' },
  { id: 'comparison', title: '비교 연산자 — 합계에 질문하기' },
  { id: 'logic', title: '논리 연산자 — 질문을 묶기' },
  { id: 'membership', title: '포함 여부 — 글자 안에 들어 있나?' },
  { id: 'receipt-operators', title: '종합 실습 — 영수증에 계산과 판단 붙이기' },
] as const

export const fourthLecture = [
  { id: 'if', title: 'if — 조건이 맞을 때만 실행하기' },
  { id: 'else', title: 'else — 아니면 이렇게' },
  { id: 'elif', title: 'elif — 갈림길이 여러 개일 때' },
  { id: 'condition-patterns', title: '조건 다듬기 — 실무 코드의 모양' },
  { id: 'receipt-if', title: '종합 실습 — 영수증에 안내와 입력 검사 붙이기' },
] as const

export const fifthLecture = [
  { id: 'list', title: '리스트 만들기 — 여러 값을 한 꾸러미로' },
  { id: 'list-pick', title: '꺼내기 — 번호로 꺼내고 잘라내기' },
  { id: 'list-edit', title: '바꾸고 늘리고 빼기 — 리스트는 고칠 수 있어요' },
  { id: 'list-tools', title: '찾고 세고 정리하기 — 목록에 묻고 계산하기' },
  { id: 'tuple', title: '튜플 — 고칠 수 없는 꾸러미' },
  { id: 'expense-list', title: '종합 실습 — 여러 지출 내역을 한데 묶기' },
] as const

export const sixthLecture = [
  { id: 'while', title: 'while — 조건이 참인 동안 반복하기' },
  { id: 'break-continue', title: 'break와 continue — 끝내기와 건너뛰기' },
  { id: 'for', title: 'for와 range — 값을 하나씩 처리하기' },
  { id: 'loop-patterns', title: '세 가지 패턴 — 모으기, 거르기, 바꾸기' },
  { id: 'expense-total', title: '종합 실습 — 지출 내역에서 식비 합계 구하기' },
] as const

export const seventhLecture = [
  { id: 'dict', title: '딕셔너리 — 이름표로 값 찾기' },
  { id: 'dict-edit', title: '넣고 빼고 묻기 — 없는 이름표까지 다루기' },
  { id: 'dict-loop', title: '딕셔너리 돌기 — 짝으로 꺼내고 세기' },
  { id: 'dict-list', title: '리스트와 함께 — 실무 자료의 모양' },
  { id: 'set', title: '집합 — 같은 것은 한 번만 담는 꾸러미' },
  { id: 'expense-dict', title: '종합 실습 — 지출을 분류별로 집계하기' },
] as const

export const eighthLecture = [
  { id: 'function', title: '함수 만들고 부르기 — 자주 쓰는 일에 이름 붙이기' },
  { id: 'parameter', title: '매개변수와 인수 — 주문서의 빈칸' },
  { id: 'return', title: 'return — 결과를 돌려받기' },
  { id: 'scope', title: '함수 안과 밖 — 주방 안의 메모지' },
  { id: 'docstring', title: '함수 설명서 — 무엇을 넣고 무엇을 받나' },
  { id: 'expense-function', title: '종합 실습 — 지출 집계를 함수로 정리하기' },
] as const

export const ninthLecture = [
  { id: 'file-write', title: '파일에 쓰기 — 공책 펴고, 적고, 덮기' },
  { id: 'file-with', title: 'with — 저절로 닫히는 파일' },
  { id: 'file-read', title: '파일 읽기 — 글자를 다시 값으로' },
  { id: 'file-append', title: '이어 쓰기와 확인 — 장부에 한 줄 더하기' },
  { id: 'json', title: 'JSON — 딕셔너리를 통째로 저장하기' },
  { id: 'expense-file', title: '종합 실습 — 지출 기록을 꺼도 남게 저장하기' },
] as const

export const tenthLecture = [
  { id: 'module', title: '모듈 — 만들어 둔 함수를 가져다 쓰기' },
  { id: 'my-module', title: '내 모듈 — 내 함수를 파일에 모으기' },
  { id: 'class', title: '클래스 — 틀 하나로 여러 개 만들기' },
  { id: 'method', title: '메서드 — 인스턴스가 스스로 하는 일' },
  { id: 'inherit', title: '상속 — 있는 틀에 기능 하나 더하기' },
  { id: 'expense-book', title: '종합 실습 — 지출 코드를 나누고 사람별 장부로 묶기' },
] as const

/* Lecture 12 is split into parts (12-1 NumPy …); its chapters are numbered 12-n-m. */
export const lectureParts = [
  { no: '12-1', name: 'NumPy' },
  { no: '12-2', name: 'pandas' },
  { no: '12-3', name: 'Matplotlib + Seaborn' },
] as const

export const twelfthLecture = [
  { id: 'library', no: '12-1-1', part: 0, title: '라이브러리 — 남이 만든 공구함 꺼내 쓰기' },
  { id: 'array', no: '12-1-2', part: 0, title: '배열 — 숫자 판 만들고 먼저 확인하기' },
  { id: 'array-math', no: '12-1-3', part: 0, title: '배열 연산 — 칸마다 계산하고 숫자 파일 읽기' },
  { id: 'array-select', no: '12-1-4', part: 0, title: '고르기 — 자리로, 조건으로' },
  { id: 'numpy-movies', no: '12-1-5', part: 0, title: 'NumPy 실습 — 영화 관객 수 분석' },
  { id: 'series', no: '12-2-1', part: 1, title: 'Series — 이름표가 붙은 한 줄' },
  { id: 'dataframe', no: '12-2-2', part: 1, title: 'DataFrame — 행과 열이 있는 표' },
  { id: 'csv', no: '12-2-3', part: 1, title: 'CSV — 읽고 계산해서 다시 저장하기' },
  { id: 'marriage', no: '12-2-4', part: 1, title: 'pandas 실습 — 결혼 건수 증감률' },
  { id: 'matplotlib', no: '12-3-1', part: 2, title: 'Matplotlib — 숫자를 그래프로' },
  { id: 'seaborn', no: '12-3-2', part: 2, title: 'Seaborn — 표를 주면 세고 평균 내 그리는 도구' },
  { id: 'kobis', no: '12-3-3', part: 2, title: '종합실습 — KOBIS 영화 자료 시각화' },
] as const

/* Lecture 13 follows the Notion sections 13-1 ~ 13-9 without parts (docs/chapters/chapter-13.md).
   Chapters are added here as they are built. */
export const thirteenthLecture = [
  { id: 'real-data', title: '실데이터 분석 — 가설을 먼저 세우고 불러오기' },
  { id: 'inspect', title: '데이터 확인 — 받으면 생김새부터' },
  { id: 'missing', title: '결측치 — 빈칸을 찾고 근거 있게 처리하기' },
  { id: 'outliers', title: '이상치 — 튀는 값을 찾고 판단하기' },
  { id: 'monthly-pay', title: '월급 비교 준비 — 가설을 확인하기 전에' },
  { id: 'job-pay', title: '가설 1 — 직무에 따라 월급이 다를까' },
  { id: 'language-count', title: '가설 2 — 언어가 많을수록 월급이 많을까' },
  { id: 'ai-use', title: '가설 3 — AI 도구를 매일 쓰면 월급이 많을까' },
  { id: 'insight', title: '분석 결과 종합과 인사이트' },
] as const

type ChapterItem = { readonly id: string; readonly title: string; readonly no?: string; readonly part?: number }
export type LectureNumber = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 12 | 13
export const lectureGroups: readonly { number: LectureNumber; name: string; chapters: readonly ChapterItem[] }[] = [
  { number: 0, name: 'AI와 코딩', chapters: lessons },
  { number: 1, name: chapters[0], chapters: firstLecture },
  { number: 2, name: chapters[1], chapters: secondLecture },
  { number: 3, name: chapters[2], chapters: thirdLecture },
  { number: 4, name: chapters[3], chapters: fourthLecture },
  { number: 5, name: chapters[4], chapters: fifthLecture },
  { number: 6, name: chapters[5], chapters: sixthLecture },
  { number: 7, name: chapters[6], chapters: seventhLecture },
  { number: 8, name: chapters[7], chapters: eighthLecture },
  { number: 9, name: chapters[8], chapters: ninthLecture },
  { number: 10, name: chapters[9], chapters: tenthLecture },
  { number: 12, name: chapters[11], chapters: twelfthLecture },
  { number: 13, name: chapters[12], chapters: thirteenthLecture },
]
export const lectureGroup = (number: LectureNumber) => lectureGroups.find(group => group.number === number)!

export const setupPaths = ['vscode', 'anaconda', 'colab'] as const
export type SetupPath = typeof setupPaths[number]
export const locIlocConceptHash = '#/lecture/dataframe/loc-iloc'
export const locIlocPracticeHash = '#/lecture/dataframe?scene=loc-iloc'
export type Route = { lecture: LectureNumber; index: number; path?: SetupPath; locIloc?: 'concept' | 'practice' }

export function getRoute(hash: string): Route {
  const [pathname, query] = hash.split('?', 2)
  const locConcept = pathname === locIlocConceptHash
  const id = locConcept ? 'dataframe' : pathname.startsWith('#/lecture/') ? pathname.slice(10) : ''
  const intro = lessons.findIndex(item => item.id === id)
  const thirteenth = thirteenthLecture.findIndex(item => item.id === id)
  if (thirteenth >= 0) return { lecture: 13, index: thirteenth }
  const twelfth = twelfthLecture.findIndex(item => item.id === id)
  if (twelfth >= 0) {
    if (locConcept) return { lecture: 12, index: twelfth, locIloc: 'concept' }
    if (id === 'dataframe' && new URLSearchParams(query).get('scene') === 'loc-iloc') return { lecture: 12, index: twelfth, locIloc: 'practice' }
    return { lecture: 12, index: twelfth }
  }
  const tenth = tenthLecture.findIndex(item => item.id === id)
  if (tenth >= 0) return { lecture: 10, index: tenth }
  const ninth = ninthLecture.findIndex(item => item.id === id)
  if (ninth >= 0) return { lecture: 9, index: ninth }
  const eighth = eighthLecture.findIndex(item => item.id === id)
  if (eighth >= 0) return { lecture: 8, index: eighth }
  const seventh = seventhLecture.findIndex(item => item.id === id)
  if (seventh >= 0) return { lecture: 7, index: seventh }
  const sixth = sixthLecture.findIndex(item => item.id === id)
  if (sixth >= 0) return { lecture: 6, index: sixth }
  const fifth = fifthLecture.findIndex(item => item.id === id)
  if (fifth >= 0) return { lecture: 5, index: fifth }
  const fourth = fourthLecture.findIndex(item => item.id === id)
  if (fourth >= 0) return { lecture: 4, index: fourth }
  const third = thirdLecture.findIndex(item => item.id === id)
  if (third >= 0) return { lecture: 3, index: third }
  const second = secondLecture.findIndex(item => item.id === id)
  if (second >= 0) return { lecture: 2, index: second }
  const index = firstLecture.findIndex(item => item.id === id)
  if (index < 0) return { lecture: 0, index: Math.max(intro, 0) }
  const requested = new URLSearchParams(query).get('path')
  const path = setupPaths.find(option => option === requested)
  return id === 'setup' || id === 'run'
    ? { lecture: 1, index, path }
    : { lecture: 1, index }
}

export function routeHash(route: Route) {
  const { id } = lectureGroup(route.lecture).chapters[route.index]
  if (id === 'dataframe' && route.locIloc) return route.locIloc === 'concept' ? locIlocConceptHash : locIlocPracticeHash
  return '#/lecture/' + id + (route.path && (id === 'setup' || id === 'run') ? '?path=' + route.path : '')
}
