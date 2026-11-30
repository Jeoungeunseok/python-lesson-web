export const notebookUrl = 'https://drive.google.com/file/d/1z6zXQp-3mRSqLgzFt2pQWeEfZQnu8EXH/view?usp=drivesdk'
export const chapterOneUrl = 'https://app.notion.com/p/3e85a500d53181aeb5c0cfb2ae05611c'
export const sourceUrl = 'https://app.notion.com/p/3e25a500d531812b90e6edb16b4d2cda'

export const lessons = [
  { id: 'ai', title: 'AI가 코드를 다 짜주나요?' },
  { id: 'why', title: '왜 파이썬인가요?' },
  { id: 'rules', title: '지출 내역을 정리해 줘' },
  { id: 'cafe', title: '카페 영수증 실험' },
  { id: 'map', title: '학습 지도' },
] as const

export const chapters = [
  '파이썬 시작하기', '변수와 자료형', '연산자', '조건문', '리스트와 튜플',
  '반복문', '딕셔너리', '함수', '파일', '모듈과 클래스', '예외 처리',
]
export const chapterActions = [
  '금액을 계산하고 출력하기', '이름과 금액 기억하기', '금액 더하기와 비교하기',
  '식비만 고르기', '지출 내역 묶기', '내역을 하나씩 처리하기', '날짜·항목·금액에 이름 붙이기',
  '합계 계산을 다시 사용하기', '지출 내역 읽고 저장하기', '관련 정보와 동작 묶기', '빠지거나 잘못된 값에 대응하기',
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

export type Route = { mode: 'lecture'; index: number } | { mode: 'practice'; index: number }

export function getRoute(hash: string): Route {
  const practice = /^#\/practice\/([1-4])$/.exec(hash)
  if (practice) return { mode: 'practice', index: Number(practice[1]) - 1 }
  const lesson = lessons.findIndex(item => hash === '#/lecture/' + item.id)
  return { mode: 'lecture', index: lesson < 0 ? 0 : lesson }
}

export function routeHash(route: Route) {
  return route.mode === 'practice' ? '#/practice/' + (route.index + 1) : '#/lecture/' + lessons[route.index].id
}
