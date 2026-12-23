import type { ChapterScene } from './IntroLesson'
import type { HelpItem } from './help'
import type { Why } from './whyCard'
import type { Box, TrainView } from './pictures05'
import type { Road } from './pictures06'
import type { BoardView, BookView, DictBeat, DictExample, DictView, Fields, LockerView, Val } from './pictures07'
import { ledger, MENU, show, train } from './lists05'

/* Lecture 07 · 딕셔너리. Scene texts give the IT definition first and the comparison after it
   (CLAUDE.md). Examples are data: the picture at the start and what each press changes. Loops are
   written by small functions that run the same rule, so the values cannot drift from the code.
   Outputs and error texts were run with Python 3.13 (docs/chapters/chapter-07.md). */

export type DictScene = ChapterScene & {
  picture?: 'examples' | 'open' | 'bags' | 'guide' | 'prompt' | 'flow'
  examples?: readonly DictExample[]
  why?: Why
  exercise?: { question: string; steps: readonly string[] }[]
}

/* ---------------------------------------------------------------- builders */

const b = (act: string, from: string, to: string, more: Partial<Omit<DictBeat, 'act' | 'from' | 'to'>> = {}): DictBeat => ({ act, from, to, ...more })
const ex = (label: string, start: DictView, beats: readonly DictBeat[]): DictExample => ({ label, start, beats })
const box = (name: string, value: string | number, on = false): Box => ({ name, value: String(value), on, ghost: value === '?' })
const tf = (value: boolean) => value ? 'True' : 'False'
type LMarks = Partial<Omit<LockerView, 'name' | 'cells'>>
type BMarks = Partial<Omit<BoardView, 'name' | 'slips'>>
type KMarks = Partial<Omit<BookView, 'name' | 'items'>>
export const lockers = (name: string, cells: Fields, marks: LMarks = {}): LockerView => ({ name: name || undefined, cells, ...marks })
export const board = (name: string, slips: readonly Fields[], marks: BMarks = {}): BoardView => ({ name: name || undefined, slips, ...marks })
export const book = (name: string, items: readonly string[], marks: KMarks = {}): BookView => ({ name: name || undefined, items, ...marks })
const uniq = (items: readonly string[]) => [...new Set(items)]

/** How Python prints a value, a dictionary and a list of dictionaries. */
export const py = (value: Val): string => value === null ? 'None' : typeof value === 'boolean' ? tf(value) : typeof value === 'number' ? String(value) : typeof value === 'string' ? `'${value}'`
  : 'slips' in value ? `[${value.slips.map(pyDict).join(', ')}]` : `[${value.map(item => `'${item}'`).join(', ')}]`
export const pyDict = (cells: Fields): string => `{${cells.map(([key, value]) => `'${key}': ${py(value)}`).join(', ')}}`
const get = (cells: Fields, key: string) => cells.find(([name]) => name === key)?.[1]
const put = (cells: Fields, key: string, value: Val): Fields => cells.some(([name]) => name === key) ? cells.map(cell => cell[0] === key ? [key, value] as const : cell) : [...cells, [key, value]]
const drop = (cells: Fields, key: string): Fields => cells.filter(([name]) => name !== key)

export const PRICE: Fields = [['아메리카노', 4500], ['카페라테', 5000], ['바닐라라테', 5500], ['콜드브루', 5000]]
const PRICES = [4500, 5000, 5500, 5000]
const TWO = PRICE.slice(0, 2)
const names = PRICE.map(([name]) => name)

/* ---------------------------------------------------------------- 7-1 */

const twice = (label: string, menu: readonly string[], act?: DictBeat): DictExample => {
  const at = menu.indexOf('바닐라라테'), price = PRICES[at]
  return ex(label, { trains: [train('menu', act ? MENU : menu), train('prices', PRICES)] }, [
    ...(act ? [act] : []),
    b('번호 찾기', 'prices[⟦menu.index("바닐라라테")⟧]', `prices[⟦${at}⟧]`, { trains: [train('menu', menu, { good: [at] }), train('prices', PRICES)], note: '첫 번째 일 · 몇 번 칸인가' }),
    b('같은 번호 꺼내기', `⟦prices[${at}]⟧`, `⟦${price}⟧`, { trains: [train('menu', menu, { good: [at] }), train('prices', PRICES, price === 5500 ? { good: [at] } : { bad: [at] })], say: String(price), note: price === 5500 ? '두 번째 일 · 가격표의 같은 칸' : '5,500원이어야 함 · 에러 없음' }),
  ])
}
const atEnd = (): DictExample => {
  const menu = [...MENU, '녹차라테']
  return ex('맨 뒤에 신메뉴', { trains: [train('menu', MENU), train('prices', PRICES)] }, [
    b('메뉴판에만 넣기', '⟦menu.append("녹차라테")⟧', 'menu: ⟦5칸⟧ · prices: ⟦4칸⟧', { trains: [train('menu', menu, { on: [4] }), train('prices', PRICES)], note: '가격표에 넣는 것을 잊음' }),
    b('녹차라테 가격', 'prices[⟦menu.index("녹차라테")⟧]', '⟦!IndexError: list index out of range⟧', { trains: [train('menu', menu, { good: [4] }), train('prices', PRICES, { missing: '4' })], note: '가격표에 4번 칸이 없음' }),
  ])
}
const once = ex('이름표 하나로', { lockers: [lockers('menu', PRICE)] }, [
  b('이름표로 열기', '⟦menu["바닐라라테"]⟧', '⟦5500⟧', { lockers: [lockers('menu', PRICE, { good: ['바닐라라테'] })], say: '5500', note: '번호를 찾지 않고 한 번에' }),
])

const shuffled: Fields = [PRICE[3], PRICE[2], PRICE[0], PRICE[1]]
const lockerIntro = [
  ex('기차는 번호로', { trains: [train('menu', MENU)] }, [
    b('1번 칸 열기', '⟦menu[1]⟧', '⟦"카페라테"⟧', { trains: [train('menu', MENU, { good: [1] })], note: '몇 번째인지 알아야 열 수 있음' }),
    b('순서가 바뀌면', '⟦menu.reverse()⟧ · menu[1]', '⟦"바닐라라테"⟧', { trains: [train('menu', [...MENU].reverse(), { bad: [1] })], note: '같은 번호인데 다른 값이 나옴' }),
  ]),
  ex('사물함은 이름표로', { lockers: [lockers('menu', PRICE)] }, [
    b('카페라테 열기', '⟦menu["카페라테"]⟧', '⟦5000⟧', { lockers: [lockers('menu', PRICE, { good: ['카페라테'] })], note: '몇 번째 칸인지 세지 않음' }),
    b('다른 순서로 적으면', 'menu = {"콜드브루": 5000, …} · ⟦menu["카페라테"]⟧', '⟦5000⟧', { lockers: [lockers('menu', shuffled, { good: ['카페라테'] })], note: '적은 순서가 달라도 같은 값' }),
  ]),
]

const NOTICE: Fields = [['message', '누리 카페에 오신 것을 환영합니다'], ['count', 4]]
const anatomy = [
  ex('가격표', { lockers: [lockers('menu', [])] }, [
    b('한 쌍 넣기', '{⟦"아메리카노": 4500⟧}', 'menu: ⟦1쌍⟧', { lockers: [lockers('menu', PRICE.slice(0, 1), { on: ['아메리카노'] })], note: '콜론 왼쪽이 키, 오른쪽이 값' }),
    b('쉼표로 잇기', '{"아메리카노": 4500⟦, "카페라테": 5000, …⟧}', 'menu: ⟦4쌍⟧', { lockers: [lockers('menu', PRICE, { on: names.slice(1) })], note: '쌍과 쌍은 쉼표로 나눔' }),
    b('쌍 세기', '⟦len(menu)⟧', '⟦4⟧', { lockers: [lockers('menu', PRICE)], say: '4', note: '키와 값을 합쳐 8이 아니라 쌍의 수' }),
    b('출력', '⟦print(menu)⟧', "⟦{'아메리카노': 4500, …}⟧", { say: pyDict(PRICE), note: '넣은 순서대로 보임' }),
  ]),
  ex('매장 안내', { lockers: [lockers('answer', [])] }, [
    b('만들기', 'answer = {⟦"message": "…", "count": 4⟧}', 'answer: ⟦2쌍⟧', { lockers: [lockers('answer', NOTICE, { on: ['message', 'count'] })] }),
    b('자료형', '⟦type(answer)⟧', "⟦<class 'dict'>⟧", { say: "<class 'dict'>", note: 'dict는 dictionary를 줄인 이름' }),
    b('안내 문구 꺼내기', '⟦answer["message"]⟧', '⟦누리 카페에 오신 것을 환영합니다⟧', { lockers: [lockers('answer', NOTICE, { good: ['message'] })], say: '누리 카페에 오신 것을 환영합니다' }),
  ]),
  ex('빈 딕셔너리', { lockers: [lockers('', [])] }, [
    b('만들기', 'counts = ⟦{}⟧', 'counts: ⟦0쌍⟧', { lockers: [lockers('counts', [])], note: '나중에 채울 빈 사물함' }),
    b('쌍 세기', '⟦len(counts)⟧', '⟦0⟧', { say: '0' }),
  ]),
]

const USER: Fields = [['name', '김민수'], ['age', 27], ['is_member', true], ['coupons', ['생일쿠폰', '신규가입']]]
const USER3 = put(USER, 'coupons', ['생일쿠폰', '신규가입', '무료음료'])
const anything = [
  ex('회원 한 명', { lockers: [lockers('user', USER)] }, [
    b('이름과 나이', `f"⟦{user['name']}⟧님 (⟦{user['age']}⟧세)"`, '"⟦김민수⟧님 (⟦27⟧세)"', { lockers: [lockers('user', USER, { good: ['name', 'age'] })], say: '김민수님 (27세)', note: '바깥이 큰따옴표면 안쪽은 작은따옴표' }),
    b('회원인가', '⟦user["is_member"]⟧', '⟦True⟧', { lockers: [lockers('user', USER, { good: ['is_member'] })], say: 'True', note: '값은 bool도 됨' }),
    b('쿠폰 꺼내기', '⟦user["coupons"]⟧', "⟦['생일쿠폰', '신규가입']⟧", { lockers: [lockers('user', USER, { good: ['coupons'] })], say: py(['생일쿠폰', '신규가입']), note: '칸 하나에 리스트가 통째로' }),
  ]),
  ex('쿠폰이 늘면', { lockers: [lockers('user', USER)] }, [
    b('쿠폰 세기', '⟦len(user["coupons"])⟧', '⟦2⟧', { lockers: [lockers('user', USER, { good: ['coupons'] })], say: '2', note: '꺼낸 리스트의 칸 수' }),
    b('쿠폰 하나 더', 'user["coupons"].⟦append("무료음료")⟧', 'user["coupons"]: ⟦3칸⟧', { lockers: [lockers('user', USER3, { on: ['coupons'], item: ['coupons', 2] })], note: '사물함 안의 리스트가 길어짐' }),
    b('사물함 세기', '⟦len(user)⟧', '⟦4⟧', { lockers: [lockers('user', USER3)], say: '4', note: '이름표는 그대로 네 개' }),
  ]),
]

const same = [
  ex('같은 키를 두 번', { lockers: [lockers('menu', [])] }, [
    b('앞에서부터', '{⟦"아메리카노": 4500, "카페라테": 5000⟧, …}', 'menu: ⟦2쌍⟧', { lockers: [lockers('menu', TWO, { on: ['아메리카노', '카페라테'] })] }),
    b('세 번째 쌍', '{…, ⟦"아메리카노": 4800⟧}', 'menu["아메리카노"]: ⟦4800⟧', { lockers: [lockers('menu', put(TWO, '아메리카노', 4800), { bad: ['아메리카노'], old: { 아메리카노: '4500' } })], note: '이미 있는 사물함의 값이 바뀜' }),
    b('출력', '⟦print(menu)⟧', "⟦{'아메리카노': 4800, '카페라테': 5000}⟧", { lockers: [lockers('menu', put(TWO, '아메리카노', 4800))], say: pyDict(put(TWO, '아메리카노', 4800)), note: '4,500원이 조용히 사라짐 · 에러 없음' }),
  ]),
  ex('글자가 다르면', { lockers: [lockers('me', [['age', 27]])] }, [
    b('같은 이름표', 'me[⟦"age"⟧] = 28', 'me: ⟦1쌍⟧', { lockers: [lockers('me', [['age', 28]], { on: ['age'], old: { age: '27' } })], note: '있던 칸의 값이 바뀜' }),
    b('대문자로 쓰면', 'me[⟦"Age"⟧] = 28', 'me: ⟦2쌍⟧', { lockers: [lockers('me', [['age', 28], ['Age', 28]], { bad: ['Age'] })], note: '글자 하나만 달라도 다른 이름표' }),
  ]),
]

const errors = [
  ex('없는 이름표', { lockers: [lockers('menu', PRICE)] }, [
    b('녹차 열기', '⟦menu["녹차"]⟧', "⟦!KeyError: '녹차'⟧", { lockers: [lockers('menu', PRICE, { missing: '녹차' })], note: '찾지 못한 키가 그대로 찍힘' }),
  ]),
  ex('번호로 열기', { lockers: [lockers('menu', PRICE)] }, [
    b('0번 열기', '⟦menu[0]⟧', '⟦!KeyError: 0⟧', { lockers: [lockers('menu', PRICE, { missing: '0' })], note: '0이라는 이름표를 찾음 · 칸 번호가 아님' }),
  ]),
  ex('콜론 빠뜨리기', { lockers: [lockers('menu', [])] }, [
    b('실행', '{⟦"아메리카노" 4500⟧, "카페라테": 5000}', '⟦!SyntaxError: invalid syntax. Perhaps you forgot a comma?⟧', { lockers: [lockers('menu', [], { missing: '아메리카노 4500', gap: '콜론 없음' })], note: '쉼표를 의심하지만 빠진 것은 콜론' }),
  ]),
]

/* ---------------------------------------------------------------- 7-2 */

const GREEN = put(TWO, '녹차라테', 5500)
const edit = [
  ex('없으면 추가', { lockers: [lockers('menu', TWO)] }, [
    b('녹차라테 넣기', '⟦menu["녹차라테"] = 5500⟧', 'menu: ⟦3쌍⟧', { lockers: [lockers('menu', GREEN, { good: ['녹차라테'] })], note: '새 사물함이 맨 뒤에 생김' }),
    b('출력', '⟦print(menu)⟧', "⟦{…, '녹차라테': 5500}⟧", { lockers: [lockers('menu', GREEN)], say: pyDict(GREEN) }),
  ]),
  ex('있으면 수정', { lockers: [lockers('menu', TWO)] }, [
    b('가격 바꾸기', '⟦menu["아메리카노"] = 4800⟧', 'menu["아메리카노"]: ⟦4800⟧', { lockers: [lockers('menu', put(TWO, '아메리카노', 4800), { good: ['아메리카노'], old: { 아메리카노: '4500' } })], note: '칸은 그대로, 안의 값만 바뀜' }),
    b('쌍 세기', '⟦len(menu)⟧', '⟦2⟧', { lockers: [lockers('menu', put(TWO, '아메리카노', 4800))], say: '2', note: '늘어나지 않음' }),
  ]),
  ex('이름을 잘못 쓰면', { lockers: [lockers('menu', TWO)] }, [
    b('녹차라테를 넣으려다', 'menu[⟦"아메리카노"⟧] = 5500', 'menu["아메리카노"]: ⟦5500⟧', { lockers: [lockers('menu', put(TWO, '아메리카노', 5500), { bad: ['아메리카노'], old: { 아메리카노: '4500' } })], note: '에러 없이 기존 가격이 바뀜' }),
    b('먼저 물어보기', '⟦"아메리카노" in menu⟧', '⟦True⟧', { lockers: [lockers('menu', put(TWO, '아메리카노', 5500), { on: ['아메리카노'] })], say: 'True', note: '넣기 전에 물으면 이미 있음을 앎' }),
  ]),
  ex('append를 쓰면', { lockers: [lockers('menu', TWO)] }, [
    b('실행', 'menu.⟦append("녹차라테")⟧', "⟦!AttributeError: 'dict' object has no attribute 'append'⟧", { lockers: [lockers('menu', TWO, { missing: '이름표?', gap: '모름' })], note: '어떤 이름표에 넣을지 정하지 않음' }),
  ]),
]

const THREE = put(put(TWO, '아메리카노', 4800), '녹차라테', 5500)
const remove = [
  ex('del', { lockers: [lockers('menu', THREE)] }, [
    b('사물함 없애기', '⟦del menu["녹차라테"]⟧', 'menu: ⟦2쌍⟧', { lockers: [lockers('menu', drop(THREE, '녹차라테'))], note: '이름표와 값이 함께 사라짐' }),
    b('출력', '⟦print(menu)⟧', "⟦{'아메리카노': 4800, '카페라테': 5000}⟧", { say: pyDict(drop(THREE, '녹차라테')) }),
  ]),
  ex('pop()', { lockers: [lockers('menu', THREE)], boxes: [box('price', '?')] }, [
    b('빼면서 받기', 'price = ⟦menu.pop("카페라테")⟧', 'price: ⟦5000⟧', { lockers: [lockers('menu', drop(THREE, '카페라테'))], boxes: [box('price', 5000, true)], note: '없애면서 안의 값을 돌려줌' }),
    b('출력', '⟦print(price)⟧ · ⟦print(menu)⟧', "⟦5000⟧ · ⟦{'아메리카노': 4800, …}⟧", { boxes: [box('price', 5000)], say: ['5000', pyDict(drop(THREE, '카페라테'))] }),
  ]),
  ex('없는 이름표', { lockers: [lockers('menu', THREE)] }, [
    b('녹차 빼기', '⟦del menu["녹차"]⟧', "⟦!KeyError: '녹차'⟧", { lockers: [lockers('menu', THREE, { missing: '녹차' })], note: 'menu.pop("녹차")도 같은 에러' }),
  ]),
]

const asks = [
  ...[['카페라테', true], ['녹차', false]].map(([name, found]) => ex(`"${name}" in menu`, { lockers: [lockers('menu', PRICE, { closed: true })] }, [
    b('이름표 훑기', `⟦"${name}" in menu⟧`, `⟦${tf(Boolean(found))}⟧`, { lockers: [lockers('menu', PRICE, found ? { closed: true, good: [String(name)] } : { closed: true, missing: String(name) })], say: tf(Boolean(found)), note: found ? '문을 열지 않고 이름표만 봄' : '그런 이름표가 없음' }),
  ])),
  ex('5000 in menu', { lockers: [lockers('menu', PRICE, { closed: true })] }, [
    b('이름표 훑기', '⟦5000 in menu⟧', '⟦False⟧', { lockers: [lockers('menu', PRICE, { closed: true, missing: '5000' })], say: 'False', note: '5000이라는 이름표를 찾음' }),
    b('문을 열어 보면', '⟦menu["카페라테"]⟧', '⟦5000⟧', { lockers: [lockers('menu', PRICE, { on: ['카페라테', '콜드브루'] })], say: '5000', note: '값으로는 분명히 들어 있음' }),
  ]),
  ex('5000 in menu.values()', { lockers: [lockers('menu', PRICE, { closed: true })] }, [
    b('값 훑기', '⟦5000 in menu.values()⟧', '⟦True⟧', { lockers: [lockers('menu', PRICE, { good: ['카페라테', '콜드브루'] })], say: 'True', note: '값에 묻고 싶으면 values()를 붙임' }),
  ]),
]

const missing = [
  ex('menu["녹차"]', { lockers: [lockers('menu', PRICE)], desk: { ask: '녹차 얼마예요?', how: 'menu["녹차"]' } }, [
    b('직접 열기', '⟦menu["녹차"]⟧', "⟦!KeyError: '녹차'⟧", { lockers: [lockers('menu', PRICE, { missing: '녹차' })], desk: { ask: '녹차 얼마예요?', how: 'menu["녹차"]', got: '멈춤', tone: 'error' }, note: '셀이 여기서 멈춤' }),
  ]),
  ex('get()', { lockers: [lockers('menu', PRICE)], desk: { ask: '카페라테요', how: 'menu.get("카페라테")' } }, [
    b('있는 메뉴', '⟦menu.get("카페라테")⟧', '⟦5000⟧', { lockers: [lockers('menu', PRICE, { good: ['카페라테'] })], desk: { ask: '카페라테요', how: 'menu.get("카페라테")', got: '5000', tone: 'found' }, say: '5000', note: '있으면 그 값' }),
    b('없는 메뉴', '⟦menu.get("녹차")⟧', '⟦None⟧', { lockers: [lockers('menu', PRICE, { missing: '녹차' })], desk: { ask: '녹차요', how: 'menu.get("녹차")', got: 'None', tone: 'none' }, say: 'None', note: '에러 대신 “값 없음”' }),
  ]),
  ex('기본값 정하기', { lockers: [lockers('menu', PRICE)], desk: { ask: '녹차요', how: 'menu.get("녹차", 0)' } }, [
    b('없는 메뉴', 'menu.get("녹차", ⟦0⟧)', '⟦0⟧', { lockers: [lockers('menu', PRICE, { missing: '녹차' })], desk: { ask: '녹차요', how: 'menu.get("녹차", 0)', got: '0', tone: 'none' }, say: '0', note: '0원 메뉴라는 뜻이 아니라 내가 정한 값' }),
    b('있는 메뉴', 'menu.get("카페라테", ⟦0⟧)', '⟦5000⟧', { lockers: [lockers('menu', PRICE, { good: ['카페라테'] })], desk: { ask: '카페라테요', how: 'menu.get("카페라테", 0)', got: '5000', tone: 'found' }, say: '5000', note: '있으면 기본값은 쓰지 않음' }),
  ]),
  ex('in으로 먼저', { lockers: [lockers('menu', PRICE, { closed: true })], road: { head: 'if "녹차" in menu:', body: ['print(menu["녹차"])'], after: 'else: print("메뉴에 없습니다")', once: true } }, [
    b('먼저 묻기', 'if ⟦"녹차" in menu⟧:', 'if ⟦False⟧:', { lockers: [lockers('menu', PRICE, { closed: true, missing: '녹차' })], road: { head: 'if "녹차" in menu:', body: ['print(menu["녹차"])'], at: 'head', ans: false, off: [0] }, note: '여는 줄은 실행되지 않음' }),
    b('다른 안내', '⟦print("녹차: 메뉴에 없습니다")⟧', '⟦녹차: 메뉴에 없습니다⟧', { road: { head: 'if "녹차" in menu:', body: ['print(menu["녹차"])'], at: 'after', off: [0] }, say: '녹차: 메뉴에 없습니다' }),
  ]),
]

const STOCK: Fields = [['원두', 10], ['우유', 5], ['시럽', 3]]
const stockAll = (): DictExample => {
  const one = put(STOCK, '얼음', 20), two = put(one, '우유', 2), three = drop(two, '시럽')
  return ex('순서대로', { lockers: [lockers('stock', STOCK)] }, [
    b('① 얼음 추가', '⟦stock["얼음"] = 20⟧', 'stock: ⟦4쌍⟧', { lockers: [lockers('stock', one, { good: ['얼음'] })] }),
    b('② 우유 수정', '⟦stock["우유"] = 2⟧', 'stock["우유"]: ⟦2⟧', { lockers: [lockers('stock', two, { good: ['우유'], old: { 우유: '5' } })], note: '종류 수는 그대로 4' }),
    b('③ 시럽 삭제', '⟦del stock["시럽"]⟧', 'stock: ⟦3쌍⟧', { lockers: [lockers('stock', three)] }),
    b('④ 출력', '⟦print(stock)⟧', "⟦{'원두': 10, '우유': 2, '얼음': 20}⟧", { say: pyDict(three) }),
    b('⑤ 설탕 재고', '⟦stock.get("설탕", 0)⟧', '⟦0⟧', { lockers: [lockers('stock', three, { missing: '설탕' })], say: '0', note: '세어 본 0개가 아니라 정해 둔 값' }),
    b('⑥ 원두가 있나', '⟦"원두" in stock⟧', '⟦True⟧', { lockers: [lockers('stock', three, { good: ['원두'] })], say: 'True' }),
  ])
}
const sugar = ex('설탕을 바로 열면', { lockers: [lockers('stock', STOCK)] }, [
  b('실행', '⟦stock["설탕"]⟧', "⟦!KeyError: '설탕'⟧", { lockers: [lockers('stock', STOCK, { missing: '설탕' })], note: '없을 수 있으면 in이나 get()' }),
])

/* ---------------------------------------------------------------- 7-3 */

const walkKeys = (withPrice: boolean): DictExample => {
  const line = withPrice ? 'print(f"{name}: {menu[name]}원")' : 'print(name)'
  const road: Road = { head: 'for name in menu:', body: [line] }
  return ex(withPrice ? '가격까지' : '이름표만', { lockers: [lockers('menu', PRICE, { closed: !withPrice })], road, boxes: [box('name', '?')] }, [
    ...PRICE.map(([name, price], index) => b(`${index + 1}바퀴`, withPrice ? `menu[⟦"${name}"⟧]` : `name = ⟦${index + 1}번째로 넣은 키⟧`, withPrice ? `⟦${price}⟧` : `name: ⟦"${name}"⟧`, {
      lockers: [lockers('menu', PRICE, { walk: index, closed: !withPrice, good: withPrice ? [name] : [] })], road: { ...road, at: 0, lap: index + 1 }, boxes: [box('name', name, true)], say: withPrice ? `${name}: ${price}원` : name, note: index === 0 ? (withPrice ? '손에 든 이름표로 사물함을 엶' : '가격이 아니라 이름표가 나옴') : undefined })),
  ])
}

const threeWays = [
  ex('keys()', { lockers: [lockers('menu', PRICE)] }, [b('이름표만', '⟦list(menu.keys())⟧', "⟦['아메리카노', '카페라테', …]⟧", { lockers: [lockers('menu', PRICE, { closed: true, good: names })], made: [train('', MENU, { plain: true })], say: show(names), note: 'for name in menu와 같은 것' })]),
  ex('values()', { lockers: [lockers('menu', PRICE)] }, [b('값만', '⟦list(menu.values())⟧', '⟦[4500, 5000, 5500, 5000]⟧', { lockers: [lockers('menu', PRICE)], made: [train('', PRICES, { plain: true, good: [0, 1, 2, 3] })], say: show(PRICES), note: '5000은 두 번 · 값은 겹쳐도 됨' })]),
  ex('items()', { lockers: [lockers('menu', PRICE)] }, [b('짝으로', '⟦list(menu.items())⟧', "⟦[('아메리카노', 4500), …]⟧", { lockers: [lockers('menu', PRICE, { good: names })], made: [{ names: [], plain: true, cars: PRICE.map(([name, price]) => ({ id: name, t: '', cells: [name, String(price)] })) }], say: `[${PRICE.map(([name, price]) => `('${name}', ${price})`).join(', ')}]`, note: '한 짝은 (키, 값) 튜플' })]),
  ex('list() 없이', { lockers: [lockers('menu', PRICE)] }, [b('그대로 출력', '⟦print(menu.keys())⟧', "⟦dict_keys(['아메리카노', …])⟧", { lockers: [lockers('menu', PRICE, { closed: true, good: names })], say: `dict_keys(${show(names)})`, note: '에러는 아님 · for로 돌 때는 감싸지 않아도 됨' })]),
]

const pairs = (wrong: boolean): DictExample => {
  const road: Road = { head: wrong ? 'for price, name in menu.items():' : 'for name, price in menu.items():', body: ['print(f"{name}: {price}원")'] }
  const [first, second] = wrong ? ['price', 'name'] : ['name', 'price']
  return ex(wrong ? '순서를 바꿔 받으면' : '이름표와 값', { lockers: [lockers('menu', PRICE)], road, boxes: [box(first, '?'), box(second, '?')] }, PRICE.map(([name, price], index) =>
    b(`${index + 1}바퀴`, `⟦${first}, ${second}⟧ = ("${name}", ${price})`, `${first}: ⟦"${name}"⟧ · ${second}: ⟦${price}⟧`, { lockers: [lockers('menu', PRICE, { walk: index })], road: { ...road, at: 0, lap: index + 1 }, boxes: [box(first, name, true), box(second, String(price), true)],
      say: wrong ? `${price}: ${name}원` : `${name}: ${price}원`, note: index === 0 ? (wrong ? '이름이 아니라 순서대로 담김 · 에러 없음' : '짝을 상자 두 개에 나눠 받음') : undefined })))
}
const numbered = (): DictExample => {
  const road: Road = { head: 'for no, name in enumerate(menu, start=1):', body: ['print(f"{no}. {name}")'] }
  return ex('번호가 필요하면', { lockers: [lockers('menu', PRICE, { closed: true })], road, boxes: [box('no', '?'), box('name', '?')] }, names.map((name, index) =>
    b(`${index + 1}바퀴`, `⟦no, name⟧ = (${index + 1}, "${name}")`, `no: ⟦${index + 1}⟧ · name: ⟦"${name}"⟧`, { lockers: [lockers('menu', PRICE, { closed: true, walk: index })], road: { ...road, at: 0, lap: index + 1 }, boxes: [box('no', index + 1, true), box('name', name, true)], say: `${index + 1}. ${name}`, note: index === 0 ? '강의 06처럼 번호가 먼저 · 가격은 나오지 않음' : undefined })))
}

const average = (cells: Fields): DictExample => {
  const road: Road = { head: 'for price in menu.values():', body: ['total += price'], after: 'if menu: print(total / len(menu))' }
  let total = 0
  const laps = cells.map(([name, price], index) => { total += Number(price); return b(`${index + 1}바퀴`, `total += ⟦${price}⟧`, `total: ⟦${total}⟧`, { lockers: [lockers('menu', cells, { walk: index, good: [name] })], road: { ...road, at: 0, lap: index + 1 }, boxes: [box('total', total, true)] }) })
  return ex(cells.length ? '모으기 · 평균' : '빈 메뉴의 평균', { lockers: [lockers('menu', cells)], road, boxes: [box('total', 0)] }, [...laps,
    b('비었나 묻기', 'if ⟦menu⟧:', `if ⟦${tf(cells.length > 0)}⟧:`, { lockers: [lockers('menu', cells)], road: { ...road, at: 'after', lap: cells.length }, note: cells.length ? '한 쌍이라도 있으면 True' : '빈 딕셔너리는 False' }),
    cells.length ? b('평균', `⟦${total} / ${cells.length}⟧`, `⟦${(total / cells.length).toFixed(1)}⟧`, { say: (total / cells.length).toFixed(1) }) : b('안내', '⟦print("메뉴가 없습니다")⟧', '⟦메뉴가 없습니다⟧', { say: '메뉴가 없습니다', note: '0으로 나누지 않음' })])
}
const sift = (label: string, cells: Fields, target: string): DictExample => {
  const road: Road = { head: 'for name, price in menu.items():', body: ['if price <= 5000:', `  ${target}[name] = price`] }
  let got: Fields = []
  return ex(label, { lockers: [lockers('menu', cells), lockers(target, [])], road }, [...cells.map(([name, price], index) => {
    const ok = Number(price) <= 5000
    if (ok) got = put(got, name, price)
    return b(`${index + 1}바퀴`, `if ⟦${price} <= 5000⟧:`, ok ? `⟦True⟧ · ${target}: ⟦${got.length}쌍⟧` : `⟦False⟧ · 담지 않음`, { lockers: [lockers('menu', cells, { walk: index }), lockers(target, got, { good: ok ? [name] : [] })], road: { ...road, at: ok ? 1 : 0, lap: index + 1, off: ok ? [] : [1] } })
  }), b('출력', `⟦print(${target})⟧`, `⟦${got.length}쌍⟧`, { lockers: [lockers('menu', cells), lockers(target, got)], say: pyDict(got), note: '원본 menu는 그대로 4쌍' })])
}
const raise = (): DictExample => {
  const road: Road = { head: 'for name, price in menu.items():', body: ['new_menu[name] = price + 500'] }
  let got: Fields = []
  return ex('바꾸기 · 500원 인상', { lockers: [lockers('menu', PRICE), lockers('new_menu', [])], road }, [...PRICE.map(([name, price], index) => {
    got = put(got, name, Number(price) + 500)
    return b(`${index + 1}바퀴`, `new_menu["${name}"] = ⟦${price} + 500⟧`, `⟦${Number(price) + 500}⟧`, { lockers: [lockers('menu', PRICE, { walk: index }), lockers('new_menu', got, { good: [name] })], road: { ...road, at: 0, lap: index + 1 } })
  }), b('출력', '⟦print(new_menu)⟧', '⟦4쌍⟧', { lockers: [lockers('menu', PRICE), lockers('new_menu', got)], say: pyDict(got), note: '쌍의 수는 그대로, 값만 새로' })])
}

const VOTES = ['아메리카노', '콜드브루', '아메리카노', '카페라테', '아메리카노', '콜드브루'] as const
const marked = (items: readonly string[]) => items.map((item, index) => items.indexOf(item) < index ? `${item}@${index}` : item)
const countUp = (label: string, name: string, item: string, items: readonly string[]): DictExample => {
  const road: Road = { head: `for ${item} in ${name}:`, body: [`counts[${item}] = counts.get(${item}, 0) + 1`] }
  let counts: Fields = []
  const cars = marked(items)
  const laps = items.map((value, index) => {
    const before = Number(get(counts, value) ?? 0), first = get(counts, value) === undefined
    counts = put(counts, value, before + 1)
    return b(`${index + 1}번째 표`, `counts["${value}"] = ⟦${before} + 1⟧`, `counts["${value}"]: ⟦${before + 1}⟧`, { trains: [train(name, cars, { walk: index })], lockers: [lockers('counts', counts, { tally: true, good: [value] })], road: { ...road, at: 0, lap: index + 1 }, note: first ? '아직 칸이 없음 → get이 0을 줌' : '있던 수에 하나 더' })
  })
  return ex(label, { trains: [train(name, cars)], lockers: [lockers('counts', [])], road }, [...laps, b('출력', '⟦print(counts)⟧', `⟦${counts.length}쌍⟧`, { trains: [train(name, cars)], lockers: [lockers('counts', counts, { tally: true })], say: pyDict(counts), note: items.length ? `모두 더하면 ${items.length}표` : '표가 없으면 바퀴는 0번' })])
}
const noGet = (): DictExample => {
  const road: Road = { head: 'for vote in votes:', body: ['counts[vote] = counts[vote] + 1'] }
  return ex('get() 없이', { trains: [train('votes', marked(VOTES))], lockers: [lockers('counts', [])], road }, [
    b('1번째 표', 'counts["아메리카노"] = ⟦counts["아메리카노"]⟧ + 1', "⟦!KeyError: '아메리카노'⟧", { trains: [train('votes', marked(VOTES), { walk: 0 })], lockers: [lockers('counts', [], { missing: '아메리카노' })], road: { ...road, at: 0, lap: 1, err: 'KeyError' }, note: '더하기 전에 읽으려는데 칸이 없음' })])
}

const delInside = (): DictExample => {
  const road: Road = { head: 'for name in menu:', body: ['if menu[name] > 5000:', '  del menu[name]'] }
  return ex('for 안에서 del', { lockers: [lockers('menu', PRICE)], road }, [
    b('1·2바퀴', 'if ⟦4500 > 5000⟧: · if ⟦5000 > 5000⟧:', '⟦False⟧ · ⟦False⟧', { lockers: [lockers('menu', PRICE, { walk: 1 })], road: { ...road, at: 0, lap: 2, off: [1] } }),
    b('3바퀴', '⟦del menu["바닐라라테"]⟧', 'menu: ⟦3쌍⟧', { lockers: [lockers('menu', drop(PRICE, '바닐라라테'), { walk: 2 })], road: { ...road, at: 1, lap: 3 }, note: '도는 중에 사물함 수가 바뀜' }),
    b('4바퀴로', '⟦for name in menu:⟧', '⟦!RuntimeError: dictionary changed size during iteration⟧', { lockers: [lockers('menu', drop(PRICE, '바닐라라테'), { bad: ['콜드브루'] })], road: { ...road, at: 'head', lap: 3, err: 'RuntimeError' }, note: '다음으로 넘어가려다 멈춤' }),
  ])
}

const SCORES: Fields = [['김민수', 85], ['이서연', 92], ['박지훈', 58], ['최유진', 74]]
const ORDERS = ['카페라테', '아메리카노', '카페라테', '콜드브루', '카페라테', '아메리카노'] as const
const scoreList = (): DictExample => {
  const road: Road = { head: 'for name, score in scores.items():', body: ['total += score', 'if score < 70:', '  retry.append(name)'], after: 'if scores: print(total / len(scores))' }
  const retry: string[] = []
  let total = 0
  const laps = SCORES.map(([name, value], index) => {
    const low = Number(value) < 70
    total += Number(value)
    if (low) retry.push(name)
    return b(`${index + 1}바퀴`, `total += ⟦${value}⟧ · if ⟦${value} < 70⟧:`, `total: ⟦${total}⟧ · ⟦${tf(low)}⟧`, { lockers: [lockers('scores', SCORES, { walk: index, good: low ? [name] : [] })], made: [train('retry', retry, { plain: true, good: low ? [retry.length - 1] : [] })], road: { ...road, at: low ? 2 : 1, lap: index + 1, off: low ? [] : [2] }, boxes: [box('total', total, true)], note: low ? '이름만 담음' : undefined })
  })
  return ex('평균과 재시험', { lockers: [lockers('scores', SCORES)], made: [train('retry', [], { plain: true })], road, boxes: [box('total', 0)] }, [...laps,
    b('출력', `⟦${total} / 4⟧ · ⟦print(retry)⟧`, `⟦${total / 4}⟧ · ⟦${show(retry)}⟧`, { lockers: [lockers('scores', SCORES)], road: { ...road, at: 'after', lap: 4 }, say: [String(total / 4), show(retry)] })])
}

/* ---------------------------------------------------------------- 7-4 */

const slip = (date: string, category: string, item: string, amount: number): Fields => [['date', date], ['category', category], ['item', item], ['amount', amount]]
export const EXP: readonly Fields[] = [slip('2026-09-25', '식비', '누리 카페', 14000), slip('2026-09-25', '교통비', '버스', 1500), slip('2026-09-26', '식비', '점심', 9000)]
const tuples = EXP.map(row => row.map(([, value]) => String(value)))
const oldRows = [['식비', '누리 카페', 14000], ['교통비', '버스', 1500], ['식비', '점심', 9000]] as const
const rowTrain = (rows: readonly (readonly string[])[], more: Partial<TrainView> = {}): TrainView => ({ names: ['expense_rows'], tall: true, cars: rows.map((cells, index) => ({ id: `${index}·${cells.join('·')}`, t: '', cells })), ...more })
const nameNotNumber = [
  ex('번호로 읽기', { trains: [ledger('expenses', oldRows)] }, [
    b('금액 꺼내기', 'expenses[0]⟦[2]⟧', '⟦14000⟧', { trains: [ledger('expenses', oldRows, { cell: [0, 2] })], say: '14000', note: '2번이 금액이라는 것을 외워야 함' }),
    b('날짜가 앞에 생기면', '("2026-09-25", "식비", …)⟦[2]⟧', '⟦"누리 카페"⟧', { trains: [rowTrain(tuples, { names: ['expenses'], cell: [0, 2] })], say: '누리 카페', note: '금액이 아니라 항목이 나옴 · 에러 없음' }),
  ]),
  ex('이름표로 읽기', { boards: [board('expenses', EXP, { hide: ['date'] })] }, [
    b('금액 꺼내기', 'expenses[0]⟦["amount"]⟧', '⟦14000⟧', { boards: [board('expenses', EXP, { hide: ['date'], field: [0, 'amount'] })], say: '14000', note: '무엇을 꺼내는지 코드에 보임' }),
    b('날짜가 앞에 생기면', 'expenses[0]⟦["amount"]⟧', '⟦14000⟧', { boards: [board('expenses', EXP, { field: [0, 'amount'] })], say: '14000', note: '칸이 늘어도 같은 코드로 같은 값' }),
  ]),
]

const order = (menu: string, qty: number, price: number): Fields => [['menu', menu], ['qty', qty], ['price', price]]
export const SLIPS: readonly Fields[] = [order('아메리카노', 2, 4500), order('카페라테', 1, 5000), order('콜드브루', 3, 5000)]
const readPath = (no: number, key: string): DictExample => {
  const value = get(SLIPS[no], key)!
  const parts = [{ code: 'orders', kind: '리스트 · 3장' }, { code: `[${no}]`, kind: '딕셔너리 · 한 장' }, { code: `["${key}"]`, kind: `값 · ${typeof value === 'number' ? value : `"${value}"`}` }]
  return ex(`orders[${no}]["${key}"]`, { boards: [board('orders', SLIPS)], path: { parts, at: 1 } }, [
    b('한 장 고르기', `orders⟦[${no}]⟧`, `⟦${no}번 주문서⟧`, { boards: [board('orders', SLIPS, { on: [no] })], path: { parts, at: 2 }, note: '숫자 → 리스트의 칸' }),
    b('한 칸 읽기', `orders[${no}]⟦["${key}"]⟧`, `⟦${typeof value === 'number' ? value : `"${value}"`}⟧`, { boards: [board('orders', SLIPS, { on: [no], field: [no, key] })], path: { parts, at: 3 }, say: String(value), note: '문자열 → 딕셔너리의 칸' }),
  ])
}
const readWrong = [
  ex('번호를 빼면', { boards: [board('orders', SLIPS)], path: { parts: [{ code: 'orders', kind: '리스트 · 3장' }, { code: '["menu"]', kind: 'TypeError', bad: true }], at: 1 } }, [
    b('실행', 'orders⟦["menu"]⟧', '⟦!TypeError: list indices must be integers or slices, not str⟧', { boards: [board('orders', SLIPS, { missing: '"menu"' })], path: { parts: [{ code: 'orders', kind: '리스트 · 3장' }, { code: '["menu"]', kind: 'TypeError', bad: true }], at: 2 }, note: '몇 번째 주문서인지 먼저 골라야 함' }),
  ]),
]

const sumOrders = (label: string, name: string, slips: readonly Fields[], done: string): DictExample => {
  const road: Road = { head: `for order in ${name}:`, body: ['amount = order["price"] * order["qty"]', 'total += amount'], after: 'print(total)' }
  let total = 0
  return ex(label, { boards: [board(name, slips)], road, boxes: [box('amount', '?'), box('total', 0)] }, [...slips.map((row, index) => {
    const qty = Number(get(row, 'qty')), price = Number(get(row, 'price'))
    total += qty * price
    return b(`${index + 1}바퀴`, `amount = ⟦${price} * ${qty}⟧`, `⟦${price * qty}⟧ · total: ⟦${total}⟧`, { boards: [board(name, slips, { walk: index, on: [index] })], road: { ...road, at: 1, lap: index + 1 }, boxes: [box('amount', price * qty, true), box('total', total, true)], note: index === 0 ? '주문서 한 장이 order에 담김' : undefined })
  }), b('출력', '⟦print(total)⟧', `⟦${total}⟧`, { boards: [board(name, slips)], road: { ...road, at: 'after', lap: slips.length }, say: String(total), note: done })])
}
const pickOrders = (label: string, name: string, slips: readonly Fields[], key: 'qty' | 'price', least: number, bag: string): DictExample => {
  const road: Road = { head: `for order in ${name}:`, body: [`if order["${key}"] >= ${least}:`, `  ${bag}.append(order["menu"])`] }
  const got: string[] = []
  return ex(label, { boards: [board(name, slips)], made: [train(bag, [], { plain: true })], road }, [...slips.map((row, index) => {
    const ok = Number(get(row, key)) >= least
    if (ok) got.push(String(get(row, 'menu')))
    return b(`${index + 1}바퀴`, `if ⟦${get(row, key)} >= ${least}⟧:`, `if ⟦${tf(ok)}⟧:`, { boards: [board(name, slips, { walk: index, field: [index, key], good: ok ? [index] : [] })], made: [train(bag, got, { plain: true, good: ok ? [got.length - 1] : [] })], road: { ...road, at: ok ? 1 : 0, lap: index + 1, off: ok ? [] : [1] } })
  }), b('출력', `⟦print(${bag})⟧`, `⟦${show(got)}⟧`, { boards: [board(name, slips)], made: [train(bag, got, { plain: true })], say: show(got), note: '주문서 전체가 아니라 메뉴 이름만 담음' })])
}

const LATTE: Fields = [['name', '카페라테'], ['price', 5000], ['sizes', ['S', 'M', 'L']]]
const listInside = [
  ex('사이즈 고르기', { lockers: [lockers('latte', LATTE)], path: { parts: [{ code: 'latte', kind: '딕셔너리' }, { code: '["sizes"]', kind: '리스트 · 3칸' }, { code: '[-1]', kind: '값 · "L"' }], at: 1 } }, [
    b('칸 열기', 'latte⟦["sizes"]⟧', "⟦['S', 'M', 'L']⟧", { lockers: [lockers('latte', LATTE, { good: ['sizes'] })], path: { parts: [{ code: 'latte', kind: '딕셔너리' }, { code: '["sizes"]', kind: '리스트 · 3칸' }, { code: '[-1]', kind: '값 · "L"' }], at: 2 }, say: py(['S', 'M', 'L']), note: '꺼낸 것은 리스트' }),
    b('마지막 칸', 'latte["sizes"]⟦[-1]⟧', '⟦"L"⟧', { lockers: [lockers('latte', LATTE, { good: ['sizes'], item: ['sizes', 2] })], path: { parts: [{ code: 'latte', kind: '딕셔너리' }, { code: '["sizes"]', kind: '리스트 · 3칸' }, { code: '[-1]', kind: '값 · "L"' }], at: 3 }, say: 'L', note: '리스트이므로 이제 번호로 엶' }),
    b('사이즈 세기', '⟦len(latte["sizes"])⟧', '⟦3⟧', { lockers: [lockers('latte', LATTE, { good: ['sizes'] })], say: '3', note: 'len(latte)도 3 · 이번에는 이름표가 세 개라서' }),
  ]),
]

const ANSWER: Fields = [['lines', { slips: [[['name', '아메리카노'], ['qty', 2]], [['name', '카페라테'], ['qty', 1]]] }], ['total', 14000]]
const jsonText = '{"lines":[{"name":"아메리카노","qty":2},{"name":"카페라테","qty":1}],"total":14000}'
const jsonParts = [{ code: 'answer', kind: '딕셔너리' }, { code: '["lines"]', kind: '리스트 · 2장' }, { code: '[0]', kind: '딕셔너리 · 한 장' }, { code: '["name"]', kind: '값 · "아메리카노"' }]
const json = [
  ex('첫 메뉴 이름', { json: jsonText, lockers: [lockers('answer', ANSWER)], path: { parts: jsonParts, at: 1 } }, [
    b('lines 칸', 'answer⟦["lines"]⟧', '⟦주문서 2장⟧', { lockers: [lockers('answer', ANSWER, { good: ['lines'] })], path: { parts: jsonParts, at: 2 }, note: '바깥 { }에서 이름표로' }),
    b('첫 번째 장', 'answer["lines"]⟦[0]⟧', "⟦{'name': '아메리카노', 'qty': 2}⟧", { lockers: [lockers('answer', ANSWER, { good: ['lines'], item: ['lines', 0] })], path: { parts: jsonParts, at: 3 }, note: '[ ]에서는 번호로' }),
    b('이름 칸', 'answer["lines"][0]⟦["name"]⟧', '⟦"아메리카노"⟧', { path: { parts: jsonParts, at: 4 }, say: '아메리카노', note: '다시 이름표로' }),
  ]),
  ex('합계', { json: jsonText, lockers: [lockers('answer', ANSWER)], path: { parts: [jsonParts[0], { code: '["total"]', kind: '값 · 14000' }], at: 1 } }, [
    b('total 칸', 'answer⟦["total"]⟧', '⟦14000⟧', { lockers: [lockers('answer', ANSWER, { good: ['total'] })], path: { parts: [jsonParts[0], { code: '["total"]', kind: '값 · 14000' }], at: 2 }, say: '14000', note: '바깥에 있으므로 한 번에 꺼냄' }),
  ]),
]

const cartOf = (americano: number): readonly Fields[] => [order('바닐라라테', 1, 5500), order('아메리카노', americano, 4500), order('카페라테', 2, 5000)]
const cartTotal = (label: string, slips: readonly Fields[]): DictExample => {
  const road: Road = { head: 'for order in cart:', body: ['cups += order["qty"]', 'total += order["price"] * order["qty"]'], after: 'print(cups, total)' }
  let cups = 0, total = 0
  return ex(label, { boards: [board('cart', slips)], road, boxes: [box('cups', 0), box('total', 0)] }, [...slips.map((row, index) => {
    const qty = Number(get(row, 'qty')), price = Number(get(row, 'price'))
    cups += qty; total += qty * price
    return b(`${index + 1}바퀴`, `cups += ⟦${qty}⟧ · total += ⟦${price} * ${qty}⟧`, `cups: ⟦${cups}⟧ · total: ⟦${total}⟧`, { boards: [board('cart', slips, { walk: index, on: [index] })], road: { ...road, at: 1, lap: index + 1 }, boxes: [box('cups', cups, true), box('total', total, true)] })
  }), b('출력', '⟦print(cups, total)⟧', `⟦${cups} ${total}⟧`, { boards: [board('cart', slips)], road: { ...road, at: 'after', lap: slips.length }, say: `${cups} ${total}`, note: slips.length ? undefined : '빈 목록이면 0번 돌고 0이 남음' })])
}

/* ---------------------------------------------------------------- 7-5 */

const kindsByLoop = (): DictExample => {
  const road: Road = { head: 'for order in orders:', body: ['if order not in kinds:', '  kinds.append(order)'] }
  const kinds: string[] = []
  const cars = marked(ORDERS)
  return ex('거르기로', { trains: [train('orders', cars), train('kinds', [], { plain: true })], road }, [...ORDERS.map((item, index) => {
    const fresh = !kinds.includes(item)
    if (fresh) kinds.push(item)
    return b(`${index + 1}바퀴`, `if ⟦"${item}" not in kinds⟧:`, `if ⟦${tf(fresh)}⟧:`, { trains: [train('orders', cars, { walk: index }), train('kinds', kinds, { plain: true, good: fresh ? [kinds.length - 1] : [] })], road: { ...road, at: fresh ? 1 : 0, lap: index + 1, off: fresh ? [] : [1] }, note: index === 2 ? '이미 있으므로 담지 않음' : undefined })
  }), b('세기', '⟦len(kinds)⟧', '⟦3⟧', { trains: [train('orders', cars), train('kinds', kinds, { plain: true })], say: '3' })])
}
const kindsBySet = ex('set() 한 줄', { trains: [train('orders', marked(ORDERS))], books: [book('kinds', [])] }, [
  b('집합 만들기', 'kinds = ⟦set(orders)⟧', 'kinds: ⟦3개⟧', { trains: [train('orders', marked(ORDERS), { dim: [2, 4, 5] })], books: [book('kinds', uniq(ORDERS), { good: uniq(ORDERS) })], note: '두 번째부터는 적지 않음' }),
  b('세기', '⟦len(kinds)⟧', '⟦3⟧', { books: [book('kinds', uniq(ORDERS))], say: '3', note: '주문은 6건, 종류는 3가지' }),
])

const SIZES = ['S', 'M', 'L']
const noNumber = [
  ex('만들기', { books: [book('sizes', [])] }, [
    b('값 넣기', 'sizes = ⟦{"S", "M", "L", "M"}⟧', 'sizes: ⟦3개⟧', { books: [book('sizes', SIZES, { knock: 'M' })], note: '콜론이 없는 중괄호 → 집합' }),
    b('세기', '⟦len(sizes)⟧', '⟦3⟧', { books: [book('sizes', SIZES)], say: '3', note: '네 개를 썼지만 M은 한 번만' }),
  ]),
  ex('sizes[0]', { books: [book('sizes', SIZES)] }, [
    b('번호로 꺼내기', '⟦sizes[0]⟧', "⟦!TypeError: 'set' object is not subscriptable⟧", { books: [book('sizes', SIZES, { dim: SIZES, missing: '0번?' })], note: '몇 번째인지 적어 두지 않음' }),
  ]),
  ex('sorted()로 줄 세우기', { books: [book('sizes', SIZES)] }, [
    b('정렬', '⟦sorted(sizes)⟧', "⟦['L', 'M', 'S']⟧", { made: [train('', ['L', 'M', 'S'], { note: '새 리스트' })], say: show(['L', 'M', 'S']), note: '순서가 필요하면 리스트로 받음' }),
    b('첫 번째 값', '⟦sorted(sizes)[0]⟧', '⟦"L"⟧', { made: [train('', ['L', 'M', 'S'], { good: [0], note: '새 리스트' })], say: 'L', note: '리스트에는 번호가 있음' }),
  ]),
  ex('빈 집합', { lockers: [lockers('empty', [])], books: [] }, [
    b('{ }의 자료형', '⟦type({})⟧', "⟦<class 'dict'>⟧", { say: "<class 'dict'>", note: '빈 중괄호는 딕셔너리' }),
    b('넣어 보기', 'empty.⟦add("S")⟧', "⟦!AttributeError: 'dict' object has no attribute 'add'⟧", { lockers: [lockers('empty', [], { missing: '이름표?', gap: '모름' })] }),
    b('set()으로', 'empty = ⟦set()⟧ · empty.add("S")', 'empty: ⟦1개⟧', { lockers: [], books: [book('empty', ['S'], { good: ['S'] })], note: '빈 집합은 set()으로 만듦' }),
  ]),
]

const addRemove = [
  ex('넣고 묻고 빼기', { books: [book('sold', [])] }, [
    b('두 메뉴 넣기', 'sold.⟦add("아메리카노")⟧ · sold.⟦add("카페라테")⟧', 'sold: ⟦2개⟧', { books: [book('sold', ['아메리카노', '카페라테'], { good: ['아메리카노', '카페라테'] })] }),
    b('또 넣기', 'sold.⟦add("아메리카노")⟧', 'sold: ⟦2개⟧', { books: [book('sold', ['아메리카노', '카페라테'], { on: ['아메리카노'], knock: '아메리카노' })], say: '2', note: '에러 없이 그대로' }),
    b('있나 묻기', '⟦"카페라테" in sold⟧', '⟦True⟧', { books: [book('sold', ['아메리카노', '카페라테'], { good: ['카페라테'] })], say: 'True' }),
    b('빼기', 'sold.⟦remove("카페라테")⟧', 'sold: ⟦1개⟧', { books: [book('sold', ['아메리카노'])], say: "{'아메리카노'}" }),
  ]),
  ex('없는 값 빼기', { books: [book('sold', ['아메리카노'])] }, [
    b('녹차 빼기', 'sold.⟦remove("녹차")⟧', "⟦!KeyError: '녹차'⟧", { books: [book('sold', ['아메리카노'], { missing: '녹차' })], note: '딕셔너리처럼 없으면 멈춤' }),
    b('먼저 묻기', 'if ⟦"녹차" in sold⟧:', 'if ⟦False⟧:', { books: [book('sold', ['아메리카노'])], note: '빼는 줄을 건너뜀' }),
  ]),
]

const YDAY = ['아메리카노', '카페라테', '바닐라라테'], TODAY = ['아메리카노', '카페라테', '콜드브루']
const compare = ([
  ['&', 'yesterday & today', "{'아메리카노', '카페라테'}", '교집합 · 이틀 다 팔린 메뉴'],
  ['|', 'yesterday | today', "{'아메리카노', '카페라테', '바닐라라테', '콜드브루'}", '합집합 · 하루라도 팔린 메뉴'],
  ['-', 'yesterday - today', "{'바닐라라테'}", '차집합 · 어제만 팔린 메뉴'],
  ['r', 'today - yesterday', "{'콜드브루'}", '순서를 바꾸면 오늘만 팔린 메뉴'],
] as const).map(([op, code, out, note]) => ex(code, { venn: { left: 'yesterday', right: 'today', a: YDAY, b: TODAY } }, [
  b('비교하기', `⟦${code}⟧`, `⟦${out}⟧`, { venn: { left: 'yesterday', right: 'today', a: YDAY, b: TODAY, op }, say: out, note }),
]))

const unsold = [
  ex('안 팔린 메뉴', { lockers: [lockers('menu', PRICE)], books: [book('set(menu)', []), book('set(orders)', [])] }, [
    b('이름표만 모으기', '⟦set(menu)⟧', '⟦4개⟧', { lockers: [lockers('menu', PRICE, { closed: true, on: names })], books: [book('set(menu)', names, { on: names }), book('set(orders)', [])], note: '딕셔너리를 돌면 키가 나오므로' }),
    b('팔린 종류', '⟦set(orders)⟧', '⟦3개⟧', { books: [book('set(menu)', names), book('set(orders)', uniq(ORDERS), { on: uniq(ORDERS) })], note: '주문 6건 → 종류 3개' }),
    b('빼기', '⟦set(menu) - set(orders)⟧', "⟦{'바닐라라테'}⟧", { books: [book('set(menu)', names, { good: ['바닐라라테'], dim: uniq(ORDERS) }), book('set(orders)', uniq(ORDERS))], say: "{'바닐라라테'}", note: '전체 − 팔린 것 = 안 팔린 것' }),
  ]),
  ex('거꾸로 빼면', { books: [book('set(orders)', uniq(ORDERS)), book('set(menu)', names)] }, [
    b('빼기', '⟦set(orders) - set(menu)⟧', '⟦set()⟧', { books: [book('set(orders)', uniq(ORDERS), { dim: uniq(ORDERS) }), book('set(menu)', names)], say: 'set()', note: '메뉴에 없는 주문은 없음 · 빈 집합' }),
  ]),
]

const TAGS = ['python', '초보', 'fastapi', 'python', '초보', 'django']
const REC = ['python', 'fastapi', 'sql']
const tags = [
  ex('태그 여섯 조각', { trains: [train('조각', marked(TAGS), { plain: true })], books: [book('tags', []), book('recommended', REC)] }, [
    b('① 중복 없애기', 'tags = ⟦set(tag_text.split(","))⟧', 'tags: ⟦4개⟧', { trains: [train('조각', marked(TAGS), { plain: true, dim: [3, 4] })], books: [book('tags', uniq(TAGS), { good: uniq(TAGS) }), book('recommended', REC)], say: '4', note: '조각 6개 → 종류 4개' }),
    b('② 정렬', '⟦sorted(tags)⟧', "⟦['django', 'fastapi', 'python', '초보']⟧", { books: [book('tags', uniq(TAGS)), book('recommended', REC)], say: "['django', 'fastapi', 'python', '초보']", note: '영문이 한글보다 앞' }),
    b('③ 추천에도 있는 것', '⟦tags & recommended⟧', "⟦{'python', 'fastapi'}⟧", { books: [book('tags', uniq(TAGS), { good: ['python', 'fastapi'] }), book('recommended', REC, { good: ['python', 'fastapi'] })], say: "{'python', 'fastapi'}" }),
    b('④ 추천에 없는 것', '⟦tags - recommended⟧', "⟦{'초보', 'django'}⟧", { books: [book('tags', uniq(TAGS), { good: ['초보', 'django'] }), book('recommended', REC)], say: "{'초보', 'django'}" }),
  ]),
  ex('태그가 비면', { trains: [train('조각', [], { plain: true })], books: [book('tags', [])] }, [
    b('빈 문자열 자르기', '⟦"".split(",")⟧', "⟦['']⟧", { trains: [train('조각', [''], { plain: true, bad: [0] })], say: "['']", note: '빈 리스트가 아니라 빈 글자 한 칸' }),
    b('집합으로', '⟦len(set("".split(",")))⟧', '⟦1⟧', { books: [book('tags', [''], { bad: [''] })], say: '1', note: '0개가 아님 · 빈 값을 어떻게 할지 먼저 정함' }),
  ]),
]

/* ---------------------------------------------------------------- 7-6 */

const toDicts = (): DictExample => {
  return ex('세 건 바꾸기', { trains: [rowTrain(tuples)], boards: [board('expenses', [])] }, [
    ...EXP.map((row, index) => b(`${index + 1}바퀴`, index === 0 ? '⟦date, category, item, amount⟧ = 한 줄' : `⟦expenses.append({"date": date, …})⟧`, `expenses: ⟦${index + 1}건⟧`, { trains: [rowTrain(tuples, { walk: index })], boards: [board('expenses', EXP.slice(0, index + 1), { good: [index] })], note: index === 0 ? '풀어 받은 값에 이름표를 붙여 담음' : undefined })),
    b('건수 확인', '⟦len(expenses)⟧', '⟦3⟧', { trains: [rowTrain(tuples)], boards: [board('expenses', EXP)], say: '3', note: '모양만 바뀌고 건수는 그대로' }),
  ])
}
const checkShape = [
  ex('첫 기록 읽기', { boards: [board('expenses', EXP)] }, [
    b('건수', '⟦len(expenses)⟧', '⟦3⟧', { boards: [board('expenses', EXP, { on: [0, 1, 2] })], say: '3' }),
    b('날짜', 'expenses[0]⟦["date"]⟧', '⟦"2026-09-25"⟧', { boards: [board('expenses', EXP, { on: [0], field: [0, 'date'] })], say: '2026-09-25', note: '날짜는 문자열' }),
    b('금액', 'expenses[0]⟦["amount"]⟧', '⟦14000⟧', { boards: [board('expenses', EXP, { on: [0], field: [0, 'amount'] })], say: '14000', note: '강의 06의 expense[2]와 같은 값' }),
  ]),
  ex('예전 번호로 읽으면', { boards: [board('expenses', EXP)] }, [
    b('실행', 'expenses[0]⟦[2]⟧', '⟦!KeyError: 2⟧', { boards: [board('expenses', EXP, { bad: [0] })], note: '2라는 이름표를 찾음' }),
  ]),
  ex('그대로 풀면', { boards: [board('expenses', EXP)], boxes: ['date', 'category', 'item', 'amount'].map(name => box(name, '?')) }, [
    b('풀어 담기', '⟦date, category, item, amount⟧ = expenses[0]', '⟦"date"⟧ · ⟦"category"⟧ · ⟦"item"⟧ · ⟦"amount"⟧', { boards: [board('expenses', EXP, { bad: [0] })], boxes: ['date', 'category', 'item', 'amount'].map(name => box(name, name, true)), say: 'date category item amount', note: '값이 아니라 이름표가 담김 · 에러 없음' }),
    b('이름표로 꺼내기', 'amount = ⟦expenses[0]["amount"]⟧', 'amount: ⟦14000⟧', { boards: [board('expenses', EXP, { good: [0], field: [0, 'amount'] })], boxes: [box('date', 'date'), box('category', 'category'), box('item', 'item'), box('amount', 14000, true)], say: '14000' }),
  ]),
]

type Sum = { counts: Fields; totals: Fields; all: number }
const tallyUp = (rows: readonly Fields[]): Sum => rows.reduce<Sum>(({ counts, totals, all }, row) => {
  const kind = String(get(row, 'category')), amount = Number(get(row, 'amount'))
  return { counts: put(counts, kind, Number(get(counts, kind) ?? 0) + 1), totals: put(totals, kind, Number(get(totals, kind) ?? 0) + amount), all: all + amount }
}, { counts: [], totals: [], all: 0 })
const hide = ['date'] as const
const group = (): DictExample => ex('건수와 합계', { boardsFirst: true, boards: [board('expenses', EXP, { hide })], lockers: [lockers('counts', []), lockers('totals', [])], boxes: [box('all_total', 0)] }, [
  ...EXP.map((row, index) => {
    const before = tallyUp(EXP.slice(0, index)), now = tallyUp(EXP.slice(0, index + 1)), kind = String(get(row, 'category')), amount = get(row, 'amount')
    return b(`${index + 1}바퀴`, `counts["${kind}"] = ⟦${Number(get(before.counts, kind) ?? 0)} + 1⟧ · totals["${kind}"] = ⟦${Number(get(before.totals, kind) ?? 0)} + ${amount}⟧`, `⟦${get(now.counts, kind)}⟧ · ⟦${get(now.totals, kind)}⟧`, { boards: [board('expenses', EXP, { hide, walk: index, on: [index] })], lockers: [lockers('counts', now.counts, { good: [kind] }), lockers('totals', now.totals, { good: [kind] })], boxes: [box('all_total', now.all, true)], note: index === 0 ? '건수는 1씩, 합계는 금액만큼' : undefined })
  }),
  b('출력', '⟦for category, amount in totals.items():⟧', '⟦2줄⟧', { boards: [board('expenses', EXP, { hide })], lockers: [lockers('counts', tallyUp(EXP).counts), lockers('totals', tallyUp(EXP).totals)], boxes: [box('all_total', 24500)], say: ['식비: 2건 / 23000원', '교통비: 1건 / 1500원'], note: '강의 06에서 구한 23,000원과 같음' }),
])
const chosen = (target: string): DictExample => {
  const got: Fields[] = []
  return ex(target === '식비' ? '식비 내역' : '생활비 내역', { boards: [board('expenses', EXP, { hide }), board('selected_expenses', [], { hide })] }, [...EXP.map((row, index) => {
    const ok = get(row, 'category') === target
    if (ok) got.push(row)
    return b(`${index + 1}바퀴`, `if ⟦"${get(row, 'category')}" == "${target}"⟧:`, `if ⟦${tf(ok)}⟧:`, { boards: [board('expenses', EXP, { hide, walk: index, field: [index, 'category'] }), board('selected_expenses', [...got], { hide, good: ok ? [got.length - 1] : [] })] })
  }), b('안내', 'if ⟦not selected_expenses⟧:', `if ⟦${tf(!got.length)}⟧:`, { boards: [board('expenses', EXP, { hide }), board('selected_expenses', [...got], { hide })], say: got.length ? got.map(row => `- ${get(row, 'item')}: ${get(row, 'amount')}원`) : '선택한 분류의 내역이 없습니다', note: got.length ? '기록 한 장을 통째로 담아 두었음' : 'totals.get("생활비", 0)은 0' })])
}

const WANT = ['식비', '교통비', '생활비']
const FARE_BACK = slip('2026-09-26', '교통비', '버스 환불', -1500)
const absent = [
  ex('기본 3건', { lockers: [lockers('counts', tallyUp(EXP).counts)], books: [book('expected', WANT), book('recorded', [])] }, [
    b('기록된 분류', 'recorded = ⟦set(counts)⟧', 'recorded: ⟦2개⟧', { lockers: [lockers('counts', tallyUp(EXP).counts, { closed: true, on: ['식비', '교통비'] })], books: [book('expected', WANT), book('recorded', ['식비', '교통비'], { good: ['식비', '교통비'] })], note: '이름표만 모음' }),
    b('없는 분류', '⟦expected - recorded⟧', "⟦{'생활비'}⟧", { books: [book('expected', WANT, { good: ['생활비'], dim: ['식비', '교통비'] }), book('recorded', ['식비', '교통비'])], say: "{'생활비'}", note: '아직 한 건도 적지 않은 분류' }),
  ]),
  ex('합계가 0이면', { lockers: [lockers('totals', tallyUp(EXP).totals)], books: [book('expected', WANT), book('recorded', [])] }, [
    b('버스 환불 추가', 'expenses.append(⟦버스 환불 -1500⟧)', 'totals["교통비"]: ⟦0⟧', { lockers: [lockers('totals', tallyUp([...EXP, FARE_BACK]).totals, { on: ['교통비'], old: { 교통비: '1500' } })], note: '합계는 0원, 기록은 두 건' }),
    b('없는 분류', '⟦expected - set(counts)⟧', "⟦{'생활비'}⟧", { books: [book('expected', WANT, { good: ['생활비'], dim: ['식비', '교통비'] }), book('recorded', ['식비', '교통비'], { good: ['교통비'] })], say: "{'생활비'}", note: '합계 0과 기록 없음은 다름' }),
  ]),
]

const report = (rows: readonly Fields[], target: string) => {
  const { counts, totals, all } = tallyUp(rows)
  return { all, n: Number(get(counts, target) ?? 0), part: Number(get(totals, target) ?? 0), lines: [`전체: ${rows.length}건 / ${all}원`, `${target}: ${Number(get(counts, target) ?? 0)}건 / ${Number(get(totals, target) ?? 0)}원`] }
}
export const SNACK = slip('2026-09-26', '식비', '간식', 3000)
const change = (label: string, rows: readonly Fields[], act: string, note?: string, target = '식비'): DictExample => {
  const now = tallyUp(rows), start = tallyUp(EXP), result = report(rows, target)
  const extra = rows.length > EXP.length ? [rows.length - 1] : []
  return ex(label, { boardsFirst: true, boards: [board('expenses', EXP, { hide })], lockers: [lockers('totals', start.totals)], boxes: [box('all_total', start.all)] }, [
    b(target === '식비' ? '자료 바꾸기' : '분류 바꾸기', `⟦${act}⟧`, target === '식비' ? `expenses: ⟦${rows.length}건⟧` : `target_category: ⟦"${target}"⟧`, { boards: [board('expenses', rows, { hide, on: extra })], lockers: [lockers('totals', [])], boxes: [box('all_total', '?')], note: '집계 코드는 고치지 않음' }),
    b('다시 집계', '⟦for expense in expenses: …⟧', `⟦${result.all}⟧ · ⟦${result.part}⟧`, { boards: [board('expenses', rows, { hide })], lockers: [lockers('totals', now.totals, { good: get(now.totals, target) === undefined ? [] : [target] })], boxes: [box('all_total', now.all, true)], say: result.lines, note }),
  ])
}

const GROCERY = slip('2026-09-26', '식비', '장보기', 15000)
const bigCount = (threshold: number): DictExample => {
  const rows = [...EXP, GROCERY]
  let total = 0, high = 0
  const road: Road = { head: 'if expense["category"] == "식비":', body: ['food_total += expense["amount"]', 'if expense["amount"] >= threshold:', '  big_count += 1'], once: true }
  return ex(`기준 ${threshold}`, { boards: [board('expenses', rows, { hide })], road, boxes: [box('food_total', 0), box('big_count', 0)] }, [...rows.map((row, index) => {
    const food = get(row, 'category') === '식비', amount = Number(get(row, 'amount')), big = food && amount >= threshold
    if (food) total += amount
    if (big) high += 1
    return b(`${index + 1}바퀴`, food ? `if ⟦${amount} >= ${threshold}⟧:` : `if ⟦"${get(row, 'category')}" == "식비"⟧:`, food ? `⟦${tf(big)}⟧ · food_total: ⟦${total}⟧` : '⟦False⟧ · 건너뜀', { boards: [board('expenses', rows, { hide, walk: index, field: [index, food ? 'amount' : 'category'] })], road: { ...road, at: !food ? 'head' : big ? 2 : 1, ans: food, off: !food ? [0, 1, 2] : big ? [] : [2] }, boxes: [box('food_total', total, food), box('big_count', high, big)] })
  }), b('출력', '⟦print(food_total, big_count)⟧', `⟦${total} ${high}⟧`, { boards: [board('expenses', rows, { hide })], road, boxes: [box('food_total', total), box('big_count', high)], say: `${total} ${high}`, note: threshold === 15000 ? '합계는 전부, 건수는 큰 것만' : '기준만 바꾸면 합계는 그대로' })])
}

const CART = ['아메리카노', '카페라테', '아메리카노', '콜드브루'] as const
const joinLists = (): DictExample => {
  let got: Fields = []
  return ex('두 리스트 합치기', { trains: [train('menu_list', MENU), train('prices', PRICES)], lockers: [lockers('menu', [])] }, [
    ...PRICE.map(([name, price], index) => { got = put(got, name, price); return b(`${index + 1}바퀴`, `menu[⟦menu_list[${index}]⟧] = ⟦prices[${index}]⟧`, `menu["${name}"]: ⟦${price}⟧`, { trains: [train('menu_list', MENU, { on: [index] }), train('prices', PRICES, { on: [index] })], lockers: [lockers('menu', got, { good: [name] })], note: index === 0 ? '같은 번호끼리 한 쌍으로' : undefined }) }),
    b('리스트 지우기', '⟦del menu_list⟧ · ⟦del prices⟧', '⟦딕셔너리 하나만 남음⟧', { trains: [], lockers: [lockers('menu', PRICE)], note: '이제 신메뉴를 한 곳에만 넣음' }),
  ])
}
const stillWorks = ex('그대로 되는 줄', { lockers: [lockers('menu', PRICE, { closed: true })] }, [
  b('있나 묻기', '⟦"아메리카노" in menu⟧', '⟦True⟧', { lockers: [lockers('menu', PRICE, { closed: true, good: ['아메리카노'] })], say: 'True' }),
  b('개수', '⟦len(menu)⟧', '⟦4⟧', { lockers: [lockers('menu', PRICE, { closed: true })], say: '4' }),
  b('정렬', '⟦sorted(menu)⟧', "⟦['바닐라라테', '아메리카노', …]⟧", { lockers: [lockers('menu', PRICE, { closed: true, on: names })], say: show([...names].sort()), note: 'in · len · sorted · for는 이름표로 일함' }),
])
const breaks = ex('깨지는 줄 고치기', { lockers: [lockers('menu', PRICE)] }, [
  b('번호로 꺼내기', '⟦menu[0]⟧', '⟦!KeyError: 0⟧', { lockers: [lockers('menu', PRICE, { missing: '0' })], note: '사물함에는 번호가 없음' }),
  b('지운 가격표', '⟦prices[menu.index(item)]⟧', "⟦!NameError: name 'prices' is not defined⟧", { lockers: [lockers('menu', PRICE)], note: '번호로 찾던 줄은 모두 깨짐' }),
  b('고친 한 줄', 'price = ⟦menu["콜드브루"]⟧', 'price: ⟦5000⟧', { lockers: [lockers('menu', PRICE, { good: ['콜드브루'] })], say: '5000', note: '두 번 하던 일이 한 번으로' }),
])
const cartSummary = (): DictExample => {
  const counts = [...new Set(CART)].map(name => [name, CART.filter(item => item === name).length] as const)
  let total = 0
  const rows: Fields[] = []
  return ex('장바구니 요약', { trains: [train('cart', marked(CART))], lockers: [lockers('counts', [])], boards: [board('lines', [])], boxes: [box('total', 0)] }, [
    b('① 세기', 'counts[item] = ⟦counts.get(item, 0) + 1⟧', 'counts: ⟦3쌍⟧', { lockers: [lockers('counts', counts, { tally: true, good: counts.map(([name]) => name) })] }),
    ...counts.map(([name, qty], index) => {
      const price = Number(get(PRICE, name)), sub = price * qty
      total += sub
      rows.push([['name', name], ['qty', qty], ['subtotal', sub]])
      return b(`② ${index + 1}번째 줄`, `subtotal = ⟦${price} * ${qty}⟧`, `⟦${sub}⟧ · total: ⟦${total}⟧`, { lockers: [lockers('counts', counts, { tally: true, walk: index })], boards: [board('lines', [...rows], { good: [index] })], boxes: [box('total', total, true)] })
    }),
    b('③ 출력', '⟦print(f"{len(counts)}종류 …")⟧', '⟦3종류 4잔, 합계 19000원⟧', { lockers: [lockers('counts', counts, { tally: true })], boards: [board('lines', [...rows])], boxes: [box('total', total)], say: '3종류 4잔, 합계 19000원', note: 'lines는 리스트 안의 딕셔너리' }),
  ])
}

/* ---------------------------------------------------------------- scenes */

export const dictScenes: readonly (readonly DictScene[])[] = [
  [
    { label: '두 번 찾기', title: '가격 하나 찾는 데 왜 두 번 일할까요?', aim: '나란한 두 리스트의 불편함',
      paragraphs: [
        '강의 06의 카페 영수증은 `prices[menu.index(item)]`으로 가격을 찾았습니다. **번호를 찾는 일**과 **그 번호로 꺼내는 일**을 따로 합니다.',
        '메뉴판에서 몇 번째 줄인지 짚고, 가격표에서 같은 줄을 다시 짚는 것과 같습니다. 한쪽에만 메뉴를 넣으면 줄이 어긋납니다.',
      ], takeaway: '짝이 어긋나면 에러 없이 틀린 가격이 나올 수 있습니다.',
      examples: [twice('바닐라라테 가격', MENU), twice('맨 앞에 신메뉴', ['녹차라테', ...MENU], b('메뉴판에만 넣기', '⟦menu.insert(0, "녹차라테")⟧', 'menu: ⟦5칸⟧ · prices: ⟦4칸⟧', { trains: [train('menu', ['녹차라테', ...MENU], { on: [0] }), train('prices', PRICES)], note: '가격표에 넣는 것을 잊음' })), atEnd(), once] },
    { label: '이름표 사물함', title: '번호 대신 이름표로 열어요', aim: '리스트와 딕셔너리의 찾는 방법 비교',
      paragraphs: [
        '**딕셔너리**는 번호가 아니라 **키**로 값을 찾습니다. `menu["카페라테"]`처럼 대괄호 안에 키를 씁니다.',
        '기차는 “1번 칸”이라고 불러야 하지만, 사물함은 “카페라테 칸”이라고 부르면 됩니다. 사물함의 순서가 달라져도 이름표는 그대로입니다.',
      ], takeaway: '순서대로 늘어놓으면 리스트, 이름으로 찾으면 딕셔너리.',
      examples: lockerIntro,
      why: { title: '왜 칸 번호가 없을까?', items: [
        { head: '찾는 기준이 다름', text: '딕셔너리는 키를 보고 값이 있는 곳으로 바로 갑니다. 앞에서부터 세지 않습니다.' },
        { head: '번호는 바뀔 수 있음', text: '메뉴를 지우거나 넣으면 번호가 밀리지만 `"카페라테"`라는 키는 그대로입니다.' },
        { head: '순서는 기억함', text: '번호로 열 수는 없어도 넣은 순서는 지킵니다. 출력하거나 `for`로 돌 때 그 순서로 나옵니다.' },
      ] } },
    { label: '키와 값', title: '중괄호 안에 키와 값을 짝지어요', aim: '딕셔너리의 각 부분 읽기',
      paragraphs: [
        '`{키: 값}`에서 콜론 왼쪽이 **키(key)**, 오른쪽이 **값(value)** 입니다. 쌍과 쌍은 쉼표로 나누고, `len()`은 쌍의 개수를 셉니다.',
        '키는 사물함에 붙인 이름표이고 값은 안에 넣은 물건입니다. 중괄호는 사물함 한 벌을 통째로 감쌉니다.',
      ], takeaway: '자료형 이름은 `dict`, 빈 딕셔너리는 `{}`.',
      examples: anatomy },
    { label: '값은 무엇이든', title: '회원 정보를 한 덩어리로 묶어요', aim: '여러 자료형을 값으로 넣기',
      paragraphs: [
        '값에는 문자열, 숫자, `bool`, 리스트까지 **모든 자료형**을 넣을 수 있습니다. 키는 보통 영어 소문자 문자열로 짓습니다.',
        '사물함 크기는 정해져 있지 않습니다. 쿠폰 칸에는 쿠폰이 여러 장 들어 있고, 다른 칸에는 하나만 들어 있습니다.',
      ], takeaway: '한 사람의 정보를 변수 네 개 대신 하나로 다룹니다.',
      examples: anything,
      exercise: [{ question: '실습 1 · 내 정보를 딕셔너리로', steps: ['`name`, `age`, `city`, `hobbies`(두 개 이상) 네 키로 `me`를 만듭니다.', '`OOO님은 OO세, OO에 삽니다. 취미는 N개입니다`를 한 줄로 출력합니다.', '취미를 하나 더 넣으면 `N`과 `len(me)` 중 무엇이 달라질지 먼저 말해 봅니다.'] }] },
    { label: '같은 이름표', title: '같은 키를 또 쓰면 앞의 값이 사라져요', aim: '덮어쓰기와 다른 키 구분하기',
      paragraphs: [
        '한 딕셔너리에서 **키는 겹칠 수 없습니다**. 같은 키를 다시 쓰면 나중 값이 앞의 값을 덮어쓰고, 에러는 나지 않습니다.',
        '같은 이름표를 붙인 사물함이 두 개면 어느 쪽을 열지 정할 수 없습니다. 그래서 하나만 두고 안의 물건을 바꿉니다.',
      ], takeaway: '대문자, 공백까지 같아야 같은 키입니다.',
      examples: same,
      why: { title: '왜 에러로 막지 않을까?', items: [
        { head: '대입과 같은 규칙', text: '`total = 0` 뒤에 `total = 5`를 쓰면 바뀌는 것처럼, 같은 키에 다시 담는 것도 바꾸기로 봅니다.' },
        { head: '자주 쓰는 동작', text: '가격 수정, 재고 수정이 모두 같은 키에 새 값을 담는 일입니다.' },
        { head: '그래서 내가 확인', text: '실수로 두 번 쓴 키는 파이썬이 알려 주지 않습니다. 쌍의 수를 `len()`으로 세어 봅니다.' },
      ] } },
    { label: '세 에러', title: '에러 이름이 원인을 알려 줘요', aim: 'KeyError와 SyntaxError 읽기',
      paragraphs: [
        '`KeyError`는 찾는 키가 딕셔너리에 없을 때 나는 에러입니다. 콜론 뒤에는 찾지 못한 키가 그대로 나옵니다.',
        '리스트에서 없는 번호를 열면 `IndexError`였습니다. 사물함에서는 없는 이름표를 부르면 `KeyError`입니다. `menu[0]`은 ‘0’이라는 이름표를 찾습니다.',
      ], takeaway: '`Perhaps you forgot a comma?`가 나와도 콜론부터 봅니다.',
      examples: errors },
  ],
  [
    { label: '넣고 고치기', title: '추가와 수정이 같은 한 줄이에요', aim: '키가 있을 때와 없을 때 비교하기',
      paragraphs: [
        '`menu[키] = 값`은 키가 **없으면 새 쌍을 추가**하고, **있으면 값을 바꿉니다**. 새 쌍은 맨 뒤에 붙습니다.',
        '“녹차라테 칸에 5500을 넣어 주세요”라고만 말합니다. 그 칸이 없으면 새로 만들고, 있으면 안의 물건을 바꿔 둡니다.',
      ], takeaway: '이름을 잘못 쓰면 추가가 아니라 수정이 됩니다.',
      examples: edit,
      why: { title: '왜 추가와 수정이 같은 줄일까?', items: [
        { head: '끝난 뒤의 모습이 같음', text: '두 경우 모두 끝나면 “그 키에 그 값이 들어 있다”가 됩니다. 딕셔너리는 이 결과만 약속합니다.' },
        { head: '리스트와 다른 점', text: '리스트는 어느 자리에 넣을지 정해야 해서 `append()`와 `cart[0] = …`이 나뉩니다. 딕셔너리는 키가 자리를 정합니다.' },
        { head: '구분이 필요하면', text: '`if 키 in menu:`로 먼저 물어 “수정”인지 “추가”인지 알립니다.' },
      ] } },
    { label: '빼기', title: '없애기만 할까요, 꺼내서 쓸까요?', aim: 'del과 pop() 고르기',
      paragraphs: [
        '`del menu[키]`는 쌍을 **없애기만** 하고, `menu.pop(키)`는 없애면서 **값을 돌려줍니다**. 없는 키를 빼면 둘 다 `KeyError`입니다.',
        '사물함을 통째로 치우는 것과, 치우기 전에 안의 물건을 손에 드는 것의 차이입니다. 강의 05의 `pop()`도 꺼낸 값을 손에 쥐었습니다.',
      ], takeaway: '뺀 값을 다시 쓸 일이 있으면 `pop()`.',
      examples: remove },
    { label: '이름표만 묻기', title: '5000은 있는데 왜 False일까요?', aim: 'in이 보는 곳 확인하기',
      paragraphs: [
        '딕셔너리의 `in`은 **키만** 확인합니다. 값이 있는지 물으려면 `menu.values()`에 묻습니다.',
        '사물함 문은 닫아 둔 채 이름표만 훑어봅니다. 안에 5000이 들어 있어도 ‘5000’이라는 이름표는 없습니다.',
      ], takeaway: '`키 in 딕셔너리` · `값 in 딕셔너리.values()`.',
      examples: asks,
      why: { title: '왜 값은 보지 않을까?', items: [
        { head: '키로 찾는 꾸러미', text: '`menu[키]`로 열기 전에 “열 수 있나?”를 묻는 일이 가장 많습니다. `in`은 그 질문에 답합니다.' },
        { head: '값은 겹칠 수 있음', text: '5,000원인 메뉴는 두 개입니다. 값이 있다는 답만으로는 어느 칸인지 알 수 없습니다.' },
        { head: '키 찾기는 빠름', text: '키는 있는 곳으로 바로 가지만, 값은 처음부터 끝까지 하나씩 열어 봐야 합니다.' },
      ] } },
    { label: '없을 때', title: '녹차를 물어봐도 멈추지 않게 해요', aim: 'KeyError를 피하는 두 가지 방법',
      paragraphs: [
        '`menu.get(키)`는 키가 없으면 에러 대신 `None`을 돌려줍니다. `menu.get(키, 기본값)`으로 **대신 받을 값**을 정할 수 있습니다.',
        '사물함을 직접 열지 않고 안내 데스크에 부탁합니다. 있으면 꺼내 주고, 없으면 미리 말해 둔 답을 줍니다.',
      ], takeaway: '0은 “0원”이 아니라 “없을 때 쓰기로 한 값”입니다.',
      examples: missing },
    { label: '골라 쓰기', title: '세 가지 중 무엇으로 열까요?', aim: '없을 때 어떻게 할지로 고르기',
      paragraphs: [
        '키가 **없을 때 무엇을 해야 하는지**가 기준입니다. 멈춰서 알아야 하면 `[ ]`, 다른 안내를 하려면 `in`, 정해 둔 값으로 이어 가려면 `get()`입니다.',
        '꼭 있어야 할 열쇠가 없으면 바로 멈추고, 손님이 찾는 물건이 없으면 없다고 말하고, 빈 칸이면 0부터 셉니다.',
      ], takeaway: '에러를 숨기려고 `get()`을 쓰지 않습니다.', picture: 'open' },
    { label: '재고 정리', title: '카페 재고를 차례로 고쳐요', aim: '추가·수정·삭제·확인 이어 쓰기',
      paragraphs: [
        '지금까지 쓴 네 동작을 한 딕셔너리에 **차례로** 적용합니다. 줄마다 재고의 모습이 어떻게 달라지는지 먼저 말해 봅니다.',
        '창고 정리와 같습니다. 새 칸을 만들고, 수량을 고쳐 적고, 다 쓴 칸은 치우고, 없는 물건은 안내 데스크에 묻습니다.',
      ], takeaway: '설탕 0은 세어 본 0개가 아니라 기록이 없다는 뜻입니다.',
      examples: [stockAll(), sugar],
      exercise: [{ question: '실습 2 · 재고 여섯 단계', steps: ['`stock`에 얼음 20개를 추가하고, 우유를 2개로 고치고, 시럽을 뺍니다.', '`stock`을 출력해 세 쌍이 남았는지 확인합니다.', '설탕 재고를 에러 없이 `0`으로, 원두가 있는지를 `True`로 출력합니다.', '우유를 한 번 더 고치면 종류 수가 늘어날지 예상합니다.'] }] },
  ],
  [
    { label: '이름표가 나와요', title: 'for로 돌면 무엇이 나올까요?', aim: '딕셔너리를 for로 돌기',
      paragraphs: [
        '`for name in menu:`는 바퀴마다 **키 하나**를 담습니다. 순서는 넣은 순서입니다. 값은 `menu[name]`으로 꺼냅니다.',
        '강의 06의 검수원이 이번에는 사물함 앞을 걷습니다. 손에 드는 것은 이름표이고, 필요하면 그 이름표로 문을 엽니다.',
      ], takeaway: '`in`도 `for`도 키를 봅니다.',
      examples: [walkKeys(false), walkKeys(true)] },
    { label: '키·값·짝', title: '키만, 값만, 짝으로 꺼내요', aim: 'keys·values·items 비교하기',
      paragraphs: [
        '`keys()`는 키, `values()`는 값, `items()`는 **(키, 값) 튜플**을 차례로 내줍니다. 목록으로 보려면 `list()`로 감쌉니다.',
        '이름표만 떼어 모으거나, 안의 물건만 꺼내 모으거나, 둘을 묶어 한 짝씩 내놓는 세 가지 방법입니다.',
      ], takeaway: '`for`로 돌 때는 `list()`가 필요 없습니다.',
      examples: threeWays },
    { label: '짝으로 받기', title: '이름표와 값을 한 번에 받아요', aim: 'items()와 두 변수',
      paragraphs: [
        '`for name, price in menu.items():`는 짝을 **두 변수에 언패킹**합니다. 첫 변수에 키, 둘째 변수에 값이 담깁니다.',
        '검수원이 한 손에는 이름표, 다른 손에는 물건을 듭니다. 손의 순서를 바꿔 이름 지으면 물건을 이름표라고 부르게 됩니다.',
      ], takeaway: '변수 이름이 아니라 순서가 담는 곳을 정합니다.',
      examples: [pairs(false), pairs(true), numbered()] },
    { label: '세 패턴', title: '모으기·거르기·바꾸기를 그대로 써요', aim: '강의 06의 패턴을 딕셔너리에 쓰기',
      paragraphs: [
        '빈 리스트 `[]` 대신 **빈 딕셔너리** `{}`를 준비하고, `append(값)` 대신 `새것[키] = 값`으로 담습니다. 나머지 모양은 같습니다.',
        '저금통, 체, 손질하는 손은 그대로입니다. 담는 곳만 바구니에서 사물함으로 바뀝니다.',
      ], takeaway: '나누기 전에는 `if menu:`로 비었는지 확인합니다.',
      examples: [average(PRICE), average([]), sift('거르기 · 5,000원 이하', PRICE, 'cheap'), raise()] },
    { label: '세기', title: '메뉴마다 몇 표인지 세어요', aim: 'counts.get(x, 0) + 1 따라가기',
      paragraphs: [
        '**세기 패턴**은 `counts[x] = counts.get(x, 0) + 1`입니다. 지금까지 센 수를 꺼내 1을 더하고 같은 키에 다시 담습니다.',
        '개표할 때 표를 한 장씩 펴서 그 이름의 칸에 한 획을 긋습니다. 처음 나온 이름은 칸을 새로 만들고 첫 획을 긋습니다.',
      ], takeaway: '오른쪽부터 읽습니다. 꺼내기 → 더하기 → 담기.',
      examples: [countUp('표 여섯 장', 'votes', 'vote', VOTES), noGet(), countUp('표가 없으면', 'votes', 'vote', [])],
      why: { title: '왜 0부터 시작할까?', items: [
        { head: '아직 센 적이 없음', text: '처음 나온 이름은 지금까지 0번 나온 것입니다. 거기에 1을 더하면 1이 됩니다.' },
        { head: '1을 주면', text: '`get(x, 1) + 1`은 첫 표부터 2가 되어 모든 이름이 한 표씩 많아집니다. 에러는 나지 않습니다.' },
        { head: '합계도 같은 모양', text: '`totals.get(x, 0) + amount`로 쓰면 이름마다 금액을 모읍니다. 7-6에서 씁니다.' },
      ] } },
    { label: '돌며 빼기', title: '이번에는 파이썬이 멈춰 줘요', aim: 'RuntimeError 읽고 고치기',
      paragraphs: [
        '`for`로 도는 동안 그 딕셔너리의 **쌍을 넣거나 빼면** `RuntimeError`가 납니다. 남길 것만 새 딕셔너리에 담습니다.',
        '검수원이 걷는 동안 사물함을 치우면 다음에 어디로 갈지 알 수 없습니다. 리스트에서는 조용히 하나를 건너뛰었습니다.',
      ], takeaway: '고치지 말고 새로 담습니다.',
      examples: [delInside(), sift('새 사물함에 담기', PRICE, 'kept')],
      why: { title: '왜 리스트와 다르게 막을까?', items: [
        { head: '리스트는 번호를 셈', text: '리스트의 `for`는 0번, 1번, 2번을 차례로 엽니다. 칸이 당겨져도 다음 번호를 그대로 엽니다.' },
        { head: '딕셔너리는 개수를 확인', text: '한 걸음 갈 때마다 시작할 때와 쌍의 수가 같은지 확인합니다. 다르면 바로 멈춥니다.' },
        { head: '값만 바꾸면', text: '`menu[name] = 5000`처럼 있는 키의 값을 바꾸면 쌍의 수가 같아 멈추지 않습니다.' },
      ] } },
    { label: '점수와 주문', title: '점수표와 하루 주문을 정리해요', aim: '모으기·거르기·세기 이어 쓰기',
      paragraphs: [
        '한 반복 안에서 `total`에는 점수를 모으고 `retry`에는 70점 미만의 **이름만** 담습니다. 주문은 세기 패턴으로 셉니다.',
        '점수판 앞을 한 번 걸으면서 저금통과 바구니를 함께 들고 있습니다. 두 번 걸을 필요가 없습니다.',
      ], takeaway: '평균 77.25점, 재시험 1명, 카페라테 3잔.',
      examples: [scoreList(), countUp('주문 세기', 'orders', 'order', ORDERS)],
      exercise: [
        { question: '실습 3 · 점수표', steps: ['`scores`를 `김민수: 85점`처럼 네 줄로 출력합니다.', '비었는지 확인한 뒤 평균(`77.25`)을 출력합니다.', '70점 미만인 이름만 `retry`에 담습니다(`[\'박지훈\']`).'] },
        { question: '실습 4 · 하루 주문', steps: ['`orders` 여섯 건을 메뉴별로 세어 `counts`에 담습니다.', '`카페라테: 3잔`처럼 메뉴마다 한 줄씩 출력합니다.', '카페라테를 한 잔 더하면 종류 수와 잔 수 중 무엇이 달라질지 먼저 말해 봅니다.'] },
      ] },
  ],
  [
    { label: '번호 대신 이름', title: 'expense[2]가 무엇이었나요?', aim: '튜플 한 건을 딕셔너리 한 건으로',
      paragraphs: [
        '지출 한 건을 `date`·`category`·`item`·`amount` **네 키**를 가진 딕셔너리로 적습니다. `expense["amount"]`는 무엇을 꺼내는지 코드에 보입니다.',
        '숫자만 적힌 메모는 “세 번째 줄이 금액”이라고 외워야 합니다. 칸 이름이 인쇄된 양식에서는 ‘금액’ 칸을 읽으면 됩니다.',
      ], takeaway: '칸이 하나 늘어도 이름으로 읽는 코드는 그대로입니다.',
      examples: nameNotNumber },
    { label: '주문서 묶음', title: '몇 번째 종이의 어느 칸일까요?', aim: 'orders[0]["menu"] 왼쪽부터 읽기',
      paragraphs: [
        '같은 모양의 자료 여러 건은 **딕셔너리를 담은 리스트** `[{…}, {…}]`로 씁니다. 리스트는 번호로, 딕셔너리는 키로 엽니다.',
        '클립보드에 주문서가 순서대로 꽂혀 있습니다. 몇 번째 종이인지 고른 다음, 그 종이에서 필요한 칸을 읽습니다.',
      ], takeaway: '대괄호 안이 숫자면 리스트, 문자열이면 딕셔너리.',
      examples: [readPath(0, 'menu'), readPath(2, 'qty'), ...readWrong] },
    { label: '한 장씩', title: '주문서를 한 장씩 넘기며 계산해요', aim: '리스트 안의 딕셔너리를 for로 돌기',
      paragraphs: [
        '`for order in orders:`는 바퀴마다 **딕셔너리 하나**를 담습니다. 본문에서는 `order["price"]`처럼 키로 꺼냅니다.',
        '검수원이 주문서를 한 장씩 넘깁니다. 손에 든 종이에서 가격과 수량 칸을 읽어 곱하고 저금통에 넣습니다.',
      ], takeaway: '바깥은 `for`로 돌고, 안쪽은 키로 꺼냅니다.',
      examples: [sumOrders('합계', 'orders', SLIPS, '9,000 + 5,000 + 15,000'), pickOrders('2잔 이상', 'orders', SLIPS, 'qty', 2, 'big')] },
    { label: '값이 리스트', title: '사물함 안에 작은 기차가 있어요', aim: '딕셔너리 안의 리스트 꺼내기',
      paragraphs: [
        '딕셔너리의 값이 리스트면 **키로 리스트를 꺼낸 뒤 번호로** 한 칸을 꺼냅니다. `latte["sizes"][-1]`도 왼쪽부터 읽습니다.',
        '사이즈 칸을 열었더니 S, M, L이 한 줄로 서 있습니다. 거기서부터는 기차를 다룰 때와 같습니다.',
      ], takeaway: '지금 꺼낸 것이 무엇인지 말하면 다음 대괄호가 정해집니다.',
      examples: listInside },
    { label: 'JSON 모양', title: '앱이 주고받는 자료도 이 모양이에요', aim: 'JSON 문자열과 파이썬 자료 짝짓기',
      paragraphs: [
        '**JSON**은 프로그램끼리 자료를 주고받을 때 쓰는 **텍스트 형식**입니다. `{ }`는 딕셔너리로, `[ ]`는 리스트로 바꿔 읽습니다. JSON의 `true`는 파이썬의 `True`입니다.',
        '주문서 묶음을 사물함 한 칸에 넣고, 옆 칸에 합계를 적어 둔 모습입니다. 바깥 칸을 열고, 한 장을 고르고, 그 장의 칸을 읽습니다.',
      ], takeaway: 'JSON은 글자이고, 딕셔너리는 파이썬 안의 값입니다.',
      examples: json },
    { label: '장바구니', title: '잔 수와 금액을 함께 구해요', aim: '한 반복에서 두 값 모으기',
      paragraphs: [
        '`cups`에는 수량을, `total`에는 **가격 × 수량**을 모읍니다. 주문서는 세 장이지만 잔 수는 여섯입니다.',
        '저금통 두 개를 나란히 두고, 주문서 한 장을 볼 때마다 한쪽에는 잔 수를 다른 쪽에는 금액을 넣습니다.',
      ], takeaway: '`len(cart)`는 종이 수, `cups`는 잔 수.',
      examples: [cartTotal('기본 장바구니', cartOf(3)), cartTotal('아메리카노 4잔', cartOf(4)), pickOrders('5,000원 이상', 'cart', cartOf(3), 'price', 5000, 'names'), cartTotal('빈 장바구니', [])],
      exercise: [{ question: '실습 5 · 장바구니 정리', steps: ['바닐라라테 1잔, 아메리카노 3잔, 카페라테 2잔의 총 잔 수(`6`)와 총 금액(`29000`)을 구합니다.', '`cart[1]`의 메뉴 이름을 출력합니다.', '단가가 5,000원 이상인 메뉴 이름만 리스트로 출력합니다.', '아메리카노를 4잔으로 바꾸기 전에 두 값을 예상합니다(`7`, `33500`).'] }] },
  ],
  [
    { label: '몇 종류?', title: '주문은 6건, 종류는 몇 가지일까요?', aim: '중복을 없애는 두 방법 비교하기',
      paragraphs: [
        '**집합**(`set`)은 같은 값을 하나만 담는 자료형입니다. `set(orders)`는 리스트의 값을 모으면서 **중복을 없앱니다**.',
        '출석부에는 같은 이름을 두 번 적지 않습니다. 여섯 번 문을 열고 들어와도 이름이 세 가지면 세 줄입니다.',
      ], takeaway: '네 줄로 하던 일을 `set()` 한 번에 합니다.',
      examples: [kindsByLoop(), kindsBySet] },
    { label: '번호 없음', title: '집합은 번호로 열 수 없어요', aim: '집합의 모양과 제한 확인하기',
      paragraphs: [
        '중괄호 안에 콜론이 없으면 집합입니다. 집합에는 **번호와 정해진 순서가 없어서** `sizes[0]`은 `TypeError`입니다. 순서가 필요하면 `sorted()`로 리스트를 만듭니다.',
        '출석부는 “왔나?”에만 답하고 “몇 번째로 왔나?”에는 답하지 않습니다.',
      ], takeaway: '`{}`는 빈 딕셔너리, 빈 집합은 `set()`.',
      examples: noNumber,
      why: { title: '왜 출력 순서가 매번 다를까?', items: [
        { head: '자리를 계산으로 정함', text: '집합은 값을 빨리 찾으려고 값마다 계산한 자리에 둡니다. 넣은 순서대로 두지 않습니다.' },
        { head: '문자열은 실행마다', text: '문자열의 자리는 파이썬을 새로 켤 때마다 달라질 수 있습니다. 화면과 내 노트북의 순서가 달라도 맞습니다.' },
        { head: '보여 줄 때', text: '`sorted(집합)`을 쓰면 언제나 같은 순서의 리스트가 나옵니다.' },
      ] } },
    { label: '넣고 빼기', title: '두 번 넣어도 한 번만 적혀요', aim: 'add·in·remove 쓰기',
      paragraphs: [
        '`add(값)`은 없을 때만 넣고, `remove(값)`은 뺍니다. 없는 값을 `remove()`하면 `KeyError`입니다.',
        '이미 이름이 적힌 학생이 또 오면 그대로 둡니다. 출석부에 없는 이름을 지우라고 하면 지울 줄을 찾지 못합니다.',
      ], takeaway: '리스트는 `append`, 집합은 `add`.',
      examples: addRemove },
    { label: '두 묶음 비교', title: '어제와 오늘 팔린 메뉴를 비교해요', aim: '&, |, - 결과 예상하기',
      paragraphs: [
        '`&`는 **둘 다 있는 값**(교집합), `|`는 **하나라도 있는 값**(합집합), `-`는 **왼쪽에만 있는 값**(차집합)으로 새 집합을 만듭니다.',
        '출석부 두 권을 겹쳐 봅니다. 두 권에 다 있는 이름, 어느 한 권에라도 있는 이름, 왼쪽 책에만 있는 이름을 고릅니다.',
      ], takeaway: '`-`만 순서를 바꾸면 결과가 달라집니다.',
      examples: compare },
    { label: '안 팔린 메뉴', title: '전체에서 팔린 것을 빼면 돼요', aim: '딕셔너리와 집합을 함께 쓰기',
      paragraphs: [
        '`set(menu)`는 딕셔너리의 **키만 모은 집합**입니다. 여기서 `set(orders)`를 빼면 한 잔도 안 팔린 메뉴가 남습니다.',
        '전체 명단에서 온 사람을 지우면 안 온 사람이 남는 것과 같습니다. 거꾸로 빼면 명단에 없는데 온 사람을 찾습니다.',
      ], takeaway: '전체 − 있는 것 = 없는 것.',
      examples: unsold },
    { label: '꾸러미 고르기', title: '네 꾸러미 중 무엇이 맞을까요?', aim: '리스트·튜플·딕셔너리·집합 비교하기',
      paragraphs: [
        '여러 값을 담는 자료형은 **어떻게 꺼내고 바꿀지**로 고릅니다. 순서면 리스트, 고정된 묶음이면 튜플, 이름으로 찾으면 딕셔너리, 종류만 보면 집합입니다.',
        '기차, 자물쇠 기차, 사물함, 출석부를 떠올리고 이 일에 어울리는 것을 고릅니다.',
      ], takeaway: '같은 결제 두 건은 집합에 담지 않습니다. 한 건이 사라집니다.', picture: 'bags' },
    { label: '태그 정리', title: '게시글 태그를 깔끔하게 만들어요', aim: '자르기·중복 없애기·비교 이어 쓰기',
      paragraphs: [
        '`split(",")`으로 자른 리스트를 `set()`에 **바로 넣으면** 중복 없는 태그가 됩니다. 보여 줄 때는 `sorted()`로 정렬합니다.',
        '가위로 자른 이름표를 출석부에 옮겨 적고, 추천 명단과 나란히 놓고 비교합니다.',
      ], takeaway: '조각 6개, 종류 4개. 빈 글자도 한 조각입니다.',
      examples: tags,
      exercise: [{ question: '실습 6 · 태그 비교', steps: ['`tag_text`를 잘라 집합 `tags`로 만들고 개수(`4`)를 출력합니다.', '`tags`를 정렬한 리스트로 출력합니다.', '추천 태그에도 있는 것과 없는 것을 각각 출력합니다.', '`python`을 한 번 더 넣으면 조각 수와 종류 수가 어떻게 될지 예상합니다.'] }] },
  ],
  [
    { label: '실습 안내', title: '같은 지출에 이름표를 붙여 집계해요', aim: '오늘 완성할 분류별 집계 미리 보기',
      paragraphs: [
        '강의 06의 지출 3건에 날짜를 더해 딕셔너리로 바꿉니다. 모양을 점검하고, 분류별 건수와 합계를 구한 뒤 자료를 바꿔 봅니다.',
        '단계를 하나씩 눌러 질문, 쓰는 도구, 끝나면 보는 결과를 확인하세요. 코드는 노트북에서 직접 씁니다.',
      ], takeaway: '이름표 붙이기 → 모양 점검 → 분류별 집계 → 값 바꾸기.', picture: 'guide' },
    { label: '이름표 붙이기', title: '튜플을 풀어 딕셔너리로 담아요', aim: '네 값에 키를 붙여 리스트에 모으기',
      paragraphs: [
        '한 줄을 네 변수로 **언패킹**하고 `{"date": date, …}`로 다시 묶어 `append()`합니다. 결과는 딕셔너리를 담은 리스트입니다.',
        '메모에 적힌 값을 칸 이름이 인쇄된 양식에 옮겨 적고, 클립보드에 차례로 꽂습니다. 메모는 그대로 남습니다.',
      ], takeaway: '항목 이름을 키로 쓰면 같은 항목의 두 결제가 덮어써집니다.',
      examples: [toDicts()] },
    { label: '모양 점검', title: '바꾼 자료를 먼저 확인해요', aim: '예전 코드가 깨지는 곳 찾기',
      paragraphs: [
        '자료의 모양을 바꾸면 **읽는 코드도 확인**해야 합니다. 번호로 읽던 줄은 `KeyError`가 되고, 그대로 언패킹하면 값 대신 키가 나옵니다.',
        '양식이 바뀌었는데 예전처럼 “세 번째 줄”을 읽으면 엉뚱한 칸을 봅니다. 한 장을 꺼내 칸 이름부터 확인합니다.',
      ], takeaway: '건수, 첫 기록, 한 칸 순서로 확인합니다.',
      examples: checkShape },
    { label: '분류별 집계', title: '건수와 합계를 따로 모아요', aim: 'counts와 totals를 한 반복에서',
      paragraphs: [
        '세기 패턴을 두 번 씁니다. `counts`에는 **1씩**, `totals`에는 **금액만큼** 더합니다. 분류가 몇 가지인지 미리 몰라도 됩니다.',
        '분류마다 사물함을 하나씩 두고 영수증을 넣습니다. 처음 보는 분류가 나오면 그때 사물함을 새로 만듭니다.',
      ], takeaway: '식비 2건 23,000원, 교통비 1건 1,500원.',
      examples: [group(), chosen('식비'), chosen('생활비')] },
    { label: '없는 분류', title: '아직 적지 않은 분류를 찾아요', aim: '집합으로 빠진 종류 확인하기',
      paragraphs: [
        '`set(counts)`는 **기록된 분류의 집합**입니다. 확인할 분류에서 빼면 기록이 없는 분류가 남습니다.',
        '준비물 목록에서 챙긴 것을 지우면 빠뜨린 것이 보입니다. 합계가 0원이어도 영수증이 있으면 챙긴 것입니다.',
      ], takeaway: '집합은 종류 비교에만 쓰고, 지출 기록은 지우지 않습니다.',
      examples: absent },
    { label: '값 바꾸기', title: '자료를 바꿔도 집계 코드는 그대로예요', aim: '한 번에 하나씩 바꿔 결과 예상하기',
      paragraphs: [
        '매번 기본 3건에서 시작해 **하나만** 바꿉니다. `counts`, `totals`, 합계는 빈 상태에서 다시 시작합니다.',
        '환불은 `-5000`원짜리 기록 한 장입니다. 이미 음수로 더했으므로 합계에서 또 빼지 않습니다.',
      ], takeaway: '예상 → 실행 → 변경 → 이유 설명.',
      examples: [
        change('빈 목록', [], 'expense_rows = []', '바퀴는 0번 · get()이 0을 줌'),
        change('교통비만', [EXP[1]], 'expense_rows = [버스 한 건]', '식비 칸이 없어도 멈추지 않음'),
        change('간식 추가', [...EXP, SNACK], '식비 · 간식 · 3000 추가'),
        change('같은 결제 또', [...EXP, EXP[0]], '식비 · 누리 카페 · 14000 추가', '같은 내용이어도 두 건'),
        change('환불', [...EXP, slip('2026-09-26', '식비', '카페 환불', -5000)], '식비 · 카페 환불 · -5000 추가', '환불도 기록 한 건'),
        change('교통비 고르기', EXP, 'target_category = "교통비"', '전체와 식비 합계는 그대로', '교통비'),
      ] },
    { label: '큰 금액', title: '합계와 큰 금액 건수는 다른 질문이에요', aim: '두 조건을 따로 검사하기',
      paragraphs: [
        '식비면 합계에 더하고, 그 안에서 **기준 이상인지 따로** 물어 건수를 셉니다. 기준은 `threshold` 변수 하나로 둡니다.',
        '영수증은 모두 저금통에 넣고, 큰 영수증에만 스티커를 붙입니다. 스티커 기준을 바꿔도 저금통의 금액은 같습니다.',
      ], takeaway: '합계 38,000원은 그대로, 큰 금액은 1건에서 2건으로.',
      examples: [bigCount(15000), bigCount(14000)] },
    { label: '카페 응용 (선택)', title: '두 리스트를 딕셔너리 하나로 바꿔요', aim: '모양을 바꾸고 깨진 줄 고치기',
      paragraphs: [
        '이미 돌아가는 코드의 결과는 그대로 두고 구조를 고치는 일을 **리팩터링**(refactoring)이라고 합니다. `prices[menu.index(item)]`이 `menu[item]`으로 바뀝니다.',
        '이사한 뒤 주소를 쓰던 곳을 하나씩 확인하는 것과 같습니다. 이름표로 찾던 곳은 그대로이고, 번호로 찾던 곳만 고칩니다.',
      ], takeaway: '장바구니를 채운 상태로 점검합니다. 비어 있으면 깨진 줄까지 가지 않습니다.',
      examples: [joinLists(), stillWorks, breaks, cartSummary()] },
    { label: 'AI와 확인하기', title: '자료의 모양부터 알려 주고 물어봐요', aim: '모양·규칙을 주고 질문을 받는 프롬프트',
      paragraphs: [
        '키 이름과 **같은 결제·환불을 세는 규칙**을 알려 주지 않으면 AI가 키를 마음대로 짓거나 기록을 합쳐 버립니다.',
        '스위치를 하나씩 켜 보세요. 자료의 모양, 처리 규칙, 질문으로 돕기, 바꿔 볼 상황을 넣을 때마다 답이 달라집니다. 답은 미리 만든 예시이며 실제 AI를 부르지 않습니다.',
      ], takeaway: '코드보다 자료 한 건을 먼저 보여 줍니다.', picture: 'prompt' },
    { label: '다시 보기', title: '딕셔너리의 흐름을 다시 봐요', aim: '강의 07 정리와 강의 08 예고',
      paragraphs: [
        '키로 바로 찾고, 넣고 고치고, 짝으로 돌고, 리스트와 섞어 쓰고, 집합으로 종류를 비교했습니다. 같은 지출 3건에서 분류별 건수와 합계를 구했습니다.',
        '달이 바뀔 때마다 같은 집계 코드를 다시 쓸 수는 없습니다. 강의 08의 **함수**에서는 한 번 만들어 이름으로 부릅니다.',
      ], takeaway: '번호를 외우지 않고 이름표로 읽습니다.', picture: 'flow' },
  ],
]

/* 7-2 · 골라 쓰기 (0 [ ] · 1 in · 2 get) */
export const openChoices = [
  { label: '회원의 이름', way: 0, why: '없으면 자료가 잘못된 것', code: 'user["name"]' },
  { label: '손님이 물은 메뉴', way: 1, why: '없다고 알려 줘야 함', code: 'if name in menu:' },
  { label: '표 세기', way: 2, why: '처음이면 0부터', code: 'counts.get(vote, 0) + 1' },
  { label: '지출 금액', way: 0, why: '빠진 금액을 0원으로 세면 안 됨', code: 'expense["amount"]' },
] as const

/* 7-5 · 꾸러미 고르기 (0 리스트 · 1 튜플 · 2 딕셔너리 · 3 집합) */
export const bagChoices = [
  { label: '대기 명단', way: 0, why: '온 순서가 중요', code: 'waiting = ["김", "이", "박"]' },
  { label: '영업시간', way: 1, why: '여는 시각과 닫는 시각은 고정된 한 묶음', code: 'hours = ("09:00", "22:00")' },
  { label: '메뉴 가격', way: 2, why: '이름으로 값을 찾음', code: 'menu = {"아메리카노": 4500}' },
  { label: '팔린 메뉴 종류', way: 3, why: '몇 번 팔렸는지는 묻지 않음', code: 'kinds = set(orders)' },
  { label: '같은 결제 두 건', way: 0, why: '집합에 담으면 한 건이 사라짐', code: 'amounts = [14000, 14000]' },
] as const

/* ---------------------------------------------------------------- help */

export const stuck: readonly (readonly HelpItem[])[] = [
  [
    { q: "KeyError: '녹차'", at: [1, 2, 5], steps: ['맨 아래 줄에서 찾지 못한 키를 확인합니다.', '`print(menu)`로 실제 키를 보고 글자, 공백, 대소문자를 비교합니다.'] },
    { q: 'KeyError: 0', at: [1, 5], steps: ['`menu[0]`처럼 번호로 열었는지 봅니다.', '키로 바꿔 씁니다. 첫 번째 키가 꼭 필요하면 `list(menu)[0]`입니다.'] },
    { q: 'SyntaxError: invalid syntax. Perhaps you forgot a comma?', at: [2, 3, 5], steps: ['키와 값 사이에 콜론 `:`이 있는지 봅니다.', '쌍과 쌍 사이에 쉼표 `,`가 있는지 봅니다.'] },
    { q: '(에러 없이) 값 하나가 사라졌어요', at: [2, 4], steps: ['같은 키를 두 번 썼는지 봅니다. 나중 값만 남습니다.', '`len(menu)`가 적은 쌍의 수와 같은지 셉니다.'] },
  ],
  [
    { q: "AttributeError: 'dict' object has no attribute 'append'", at: [0], steps: ['딕셔너리에는 `append()`가 없습니다.', '`menu["녹차라테"] = 5500`처럼 키를 정해 담습니다.'] },
    { q: '(에러 없이) 새로 넣으려던 메뉴가 없어요', at: [0, 5], steps: ['키를 이미 있는 이름으로 썼는지 봅니다. 그러면 기존 값이 바뀝니다.', '넣기 전에 `if 키 in menu:`로 확인합니다.'] },
    { q: '두 번째 실행하면 KeyError가 나요', at: [1, 5], steps: ['`del`이나 `pop()`이 앞 실행에서 이미 뺐는지 봅니다.', '딕셔너리를 만드는 줄부터 다시 실행합니다.'] },
    { q: '(에러 없이) 값이 있는데 False가 나와요', at: [2], steps: ['`in`은 키만 봅니다.', '값에 묻는다면 `5000 in menu.values()`로 씁니다.'] },
    { q: "TypeError: unsupported operand type(s) for +: 'NoneType' and 'int'", at: [3, 4], steps: ['`menu.get("녹차") + 500`처럼 기본값 없이 계산했는지 봅니다.', '없을 때 0으로 계산해도 되는지 먼저 정하고 `get(키, 0)`을 씁니다.'] },
  ],
  [
    { q: 'ValueError: too many values to unpack (expected 2)', at: [0, 2, 3], steps: ['`for name, price in menu:`처럼 `.items()`를 빠뜨렸는지 봅니다. 키의 글자를 둘로 나누려 합니다.', '`menu.items()`로 고칩니다.'] },
    { q: '(에러 없이) dict_keys([...])가 보여요', at: [1], steps: ['에러가 아닙니다. 묶음의 이름까지 출력된 것입니다.', '목록으로 보려면 `list(menu.keys())`로 감쌉니다.'] },
    { q: "KeyError: '아메리카노' (세기에서)", at: [4, 6], steps: ['오른쪽에 `counts[vote] + 1`을 썼는지 봅니다.', '`counts.get(vote, 0) + 1`로 고칩니다.'] },
    { q: '(에러 없이) 다시 실행하면 표가 두 배예요', at: [4, 6], steps: ['`counts = {}`를 만드는 줄을 빼고 실행했는지 봅니다.', '빈 딕셔너리를 만드는 줄부터 다시 실행합니다.'] },
    { q: 'RuntimeError: dictionary changed size during iteration', at: [5], steps: ['`for`로 도는 딕셔너리에 `del`이나 새 키 추가가 있는지 봅니다.', '남길 것만 새 딕셔너리에 담습니다.'] },
    { q: 'ZeroDivisionError: division by zero', at: [3, 6], steps: ['딕셔너리가 비어 `len()`이 0인지 봅니다.', '나누기 전에 `if scores:`로 확인합니다.'] },
  ],
  [
    { q: 'TypeError: list indices must be integers or slices, not str', at: [0, 1, 2], steps: ['`orders["menu"]`처럼 리스트를 키로 열었는지 봅니다.', '`orders[0]["menu"]`로 한 장을 먼저 고르거나 `for`로 한 장씩 꺼냅니다.'] },
    { q: "KeyError: 'Price'", at: [2, 5], steps: ['`print(orders[0])`으로 실제 키를 봅니다.', '`price`와 `Price`는 다른 키입니다. 적힌 그대로 씁니다.'] },
    { q: 'IndexError: list index out of range', at: [1, 5], steps: ['`len(cart)`로 몇 장인지 봅니다. 마지막은 `len - 1`번입니다.', '빈 목록이면 `if cart:`로 먼저 확인합니다.'] },
    { q: "f-string에서 SyntaxError가 나요", at: [2], steps: ["`f\"{order['menu']}\"`처럼 바깥은 큰따옴표, 안쪽은 작은따옴표로 씁니다.", '파이썬 3.12부터는 같은 따옴표도 되지만, 이전 버전에서는 에러입니다.'] },
  ],
  [
    { q: "TypeError: 'set' object is not subscriptable", at: [0, 1], steps: ['`sizes[0]`처럼 번호로 꺼냈는지 봅니다.', '있는지만 물을 때는 `in`, 순서가 필요하면 `sorted(sizes)`를 씁니다.'] },
    { q: "AttributeError: 'dict' object has no attribute 'add'", at: [1, 2], steps: ['빈 집합을 `{}`로 만들었는지 봅니다. 빈 딕셔너리입니다.', '`set()`으로 만듭니다.'] },
    { q: 'KeyError (집합에서 remove)', at: [2], steps: ['없는 값을 뺐는지 봅니다.', '`if "녹차" in sold:`로 먼저 묻고 뺍니다.'] },
    { q: '(에러 없이) 화면과 순서가 달라요', at: [0, 1, 3, 6], steps: ['정상입니다. 집합에는 정해진 순서가 없습니다.', '들어 있는 값과 개수만 비교하고, 순서가 필요하면 `sorted()`를 씁니다.'] },
    { q: '(에러 없이) 비교 결과가 set()이에요', at: [3, 4], steps: ['`set()`은 빈 집합입니다. 해당하는 값이 없다는 뜻입니다.', '`-`의 왼쪽과 오른쪽이 바뀌지 않았는지 봅니다.'] },
  ],
  [
    { q: 'KeyError: 2', at: [2, 3], steps: ['`expense[2]`처럼 튜플일 때 쓰던 번호가 남아 있는지 봅니다.', '`expense["amount"]`로 고칩니다.'] },
    { q: '(에러 없이) 값 대신 date, category가 나와요', at: [2], steps: ['딕셔너리를 그대로 언패킹했는지 봅니다. 키가 나옵니다.', '필요한 값을 키로 하나씩 꺼냅니다.'] },
    { q: "KeyError: 'amount'", at: [1, 3], steps: ['기록을 하나씩 출력해 `amount`가 빠진 것을 찾습니다.', '`get("amount", 0)`으로 넘기지 말고 실제 금액을 확인합니다. 0으로 두면 지출이 작아집니다.'] },
    { q: '(에러 없이) 다시 실행하면 합계가 두 배예요', at: [1, 3, 5], steps: ['`expenses`에 같은 기록이 두 번 담겼거나 `totals`가 비지 않았는지 봅니다.', '빈 `expenses`, `counts`, `totals`를 만드는 줄부터 다시 실행합니다.'] },
    { q: '(에러 없이) 큰 금액만 합계에 들어가요', at: [6], steps: ['식비 조건과 기준 금액을 `and`로 묶었는지 봅니다.', '합계는 식비 조건 바로 아래, 건수는 그 안의 `if`에 둡니다.'] },
    { q: "NameError: name 'prices' is not defined", at: [7], steps: ['리스트를 지운 뒤에도 `prices[…]`를 쓰는 줄을 찾습니다.', '`menu[item]`이나 `menu[name]`으로 고칩니다.'] },
  ],
]

export const deeper: readonly (readonly HelpItem[])[] = [
  [
    { q: '키에 리스트를 쓸 수 있나요?', at: [2, 3], steps: ["`{[\"a\"]: 1}`은 `TypeError: unhashable type: 'list'`입니다.", '키는 바뀌지 않는 값이어야 합니다. 문자열, 숫자, 튜플을 씁니다.'] },
    { q: '쌍이 많으면 어떻게 쓰나요?', at: [2], steps: ['중괄호 안에서 줄을 바꿔 한 줄에 한 쌍씩 씁니다.', '마지막 쌍 뒤의 쉼표는 있어도 됩니다. 다음 쌍을 넣을 때 빠뜨리지 않습니다.'] },
  ],
  [
    { q: '여러 쌍을 한꺼번에 넣으려면?', at: [0], steps: ['`menu.update({"녹차라테": 5500, "아메리카노": 4800})`을 씁니다.', '없는 키는 추가되고 있는 키는 수정됩니다.'] },
    { q: 'pop()에도 기본값을 줄 수 있나요?', at: [1, 3], steps: ['`menu.pop("녹차", None)`은 키가 없어도 에러 없이 `None`을 돌려줍니다.', '없어도 괜찮은 경우에만 씁니다.'] },
  ],
  [
    { q: '세기를 한 줄로 할 수 있나요?', at: [4], steps: ['`from collections import Counter` 뒤 `Counter(votes)`가 같은 일을 합니다.', '도구를 가져오는 방법은 강의 10에서 배웁니다. 지금은 세 줄로 씁니다.'] },
    { q: '많이 팔린 순서로 보려면?', at: [4, 6], steps: ['`sorted(counts, key=counts.get, reverse=True)`는 값이 큰 키부터 줄 세웁니다.', '`key`에 함수를 넘기는 방법은 강의 08 뒤에 다시 봅니다.'] },
    { q: '거르기를 한 줄로 쓴 코드는?', at: [3], steps: ['`{name: price for name, price in menu.items() if price <= 5000}`은 딕셔너리 컴프리헨션입니다.', '읽기 어려우면 풀어 쓴 `for`로 바꿔 달라고 합니다.'] },
  ],
  [
    { q: '딕셔너리 안에 딕셔너리를 넣어도 되나요?', at: [3], steps: ['`{"아메리카노": {"price": 4500, "hot": True}}`처럼 넣을 수 있습니다.', '`menu["아메리카노"]["price"]`로 왼쪽부터 꺼냅니다.'] },
    { q: 'JSON 글자를 딕셔너리로 바꾸려면?', at: [4], steps: ['`import json` 뒤 `json.loads(글자)`를 씁니다. 반대는 `json.dumps(값)`입니다.', 'JSON의 키는 언제나 문자열입니다. `{1: "가"}`를 내보내면 키가 `"1"`이 됩니다.'] },
  ],
  [
    { q: '없는 값을 빼도 에러가 안 나게 하려면?', at: [2], steps: ['`sold.discard("녹차")`는 없으면 아무 일도 하지 않습니다.', '빠져 있는 것이 정상일 때만 씁니다.'] },
    { q: '기호 대신 메서드로 쓴 코드도 있나요?', at: [3], steps: ['`a.intersection(b)`, `a.union(b)`, `a.difference(b)`는 각각 `&`, `|`, `-`와 같습니다.'] },
    { q: '집합을 JSON으로 보낼 수 있나요?', at: [6], steps: ['JSON에는 집합이 없습니다.', '`sorted(tags)`처럼 리스트로 바꿔 보냅니다.'] },
  ],
  [
    { q: '날짜끼리 빼거나 비교할 수 있나요?', at: [1, 2], steps: ['지금 날짜는 문자열이라 빼기는 할 수 없습니다.', '`"2026-09-25" < "2026-09-26"`처럼 연-월-일 순서로 적은 문자열은 크기 비교로 앞뒤를 알 수 있습니다.'] },
    { q: '번호로 메뉴를 고르게 하려면?', at: [7], steps: ['`list(menu)`로 키를 줄 세운 뒤 `list(menu)[no - 1]`로 고릅니다.', '번호가 1부터 `len(menu)` 사이인지 먼저 확인합니다. 선택 노트북에서 만듭니다.'] },
  ],
]
