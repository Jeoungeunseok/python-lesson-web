import type { ChapterScene } from './IntroLesson'
import type { HelpItem } from './help'
import type { Why } from './whyCard'
import type { Beat, Car, Example, TrainView, View } from './pictures05'

/* Lecture 05 · 리스트와 튜플. Scene texts give the IT definition first and the comparison after it
   (CLAUDE.md). Examples are data: the trains at the start and what each press changes. Values,
   outputs and error texts were run with Python 3.13 (docs/chapters/chapter-05.md). */

export type ListScene = ChapterScene & {
  picture?: 'examples' | 'choose' | 'guide' | 'prompt' | 'flow'
  examples?: readonly Example[]
  why?: Why
  exercise?: { question: string; steps: readonly string[] }
}

/* ---------------------------------------------------------------- builders */

/** Cars of a train. A number is a number car; `이름@2` gives a repeated value its own identity,
    so the right car moves when one of them leaves. */
export function cars(items: readonly (string | number)[]): Car[] {
  const seen = new Map<string, number>()
  return items.map(item => {
    const num = typeof item === 'number'
    const text = String(item)
    if (text.includes('@')) return { id: text, t: text.split('@')[0] }
    const count = (seen.get(text) ?? 0) + 1
    seen.set(text, count)
    return { id: count > 1 ? `${text}@${count}` : text, t: text, num }
  })
}
export type Expense = readonly [string, string, number]
export const expenseCars = (rows: readonly Expense[]): Car[] =>
  rows.map((row, index) => ({ id: row.join('·') + (rows.findIndex(other => other.join() === row.join()) < index ? `@${index}` : ''), t: '', cells: row.map(String) }))

type Marks = Partial<Omit<TrainView, 'cars' | 'names'>>
export const train = (names: string | readonly string[], items: readonly (string | number)[], marks: Marks = {}): TrainView =>
  ({ names: typeof names === 'string' ? (names ? [names] : []) : names, cars: cars(items), ...marks })
export const ledger = (name: string, rows: readonly Expense[], marks: Marks = {}): TrainView => ({ names: [name], cars: expenseCars(rows), tall: true, ...marks })
export const word = (name: string, text: string, marks: Marks = {}): TrainView =>
  ({ names: name ? [name] : [], kind: 'str', cars: Array.from(text, (char, index) => ({ id: `${index}`, t: char === ' ' ? '␣' : char })), ...marks })
const none = (name: string): TrainView => ({ names: [name], cars: [], none: true })

/** How Python prints a list or a tuple. */
export const show = (items: readonly (string | number)[], tuple = false) => {
  const inside = items.map(item => typeof item === 'number' ? item : `'${item.split('@')[0]}'`).join(', ')
  return tuple ? `(${inside}${items.length === 1 ? ',' : ''})` : `[${inside}]`
}
const b = (act: string, from: string, to: string, more: Partial<Omit<Beat, 'act' | 'from' | 'to'>> = {}): Beat => ({ act, from, to, ...more })
const v = (...trains: TrainView[]): View => ({ trains })
const ex = (label: string, start: View, beats: readonly Beat[]): Example => ({ label, start, beats })

export const MENU = ['아메리카노', '카페라테', '바닐라라테', '콜드브루'] as const
const PRICES = [4500, 5000, 5500, 5000]
export const EXPENSES: readonly Expense[] = [['식비', '누리 카페', 14000], ['교통비', '버스', 1500], ['식비', '점심', 9000]]
const SNACK: Expense = ['식비', '간식', 3000]

/* ---------------------------------------------------------------- 5-1 */

const askBoxes = (asked: number, extra = false) => [...MENU, ...(extra ? ['녹차'] : [])].map((value, index) => ({
  name: `menu${index + 1}`, value, on: index === asked - 1, kind: index < asked ? (value === '녹차' ? 'True' : 'False') : '?',
}))

const variablesOrList: Example[] = [
  ex('변수 네 개', { trains: [], boxes: askBoxes(0) }, [
    b('첫째 비교', '⟦menu1 == "녹차"⟧ or menu2 == "녹차" or …', '⟦False⟧ or menu2 == "녹차" or …', { boxes: askBoxes(1), note: '상자를 하나 열어 봄' }),
    b('둘째 비교', 'False or ⟦menu2 == "녹차"⟧ or …', 'False or ⟦False⟧ or …', { boxes: askBoxes(2) }),
    b('셋째 비교', '… or ⟦menu3 == "녹차"⟧ or …', '… or ⟦False⟧ or …', { boxes: askBoxes(3) }),
    b('넷째 비교', '… or ⟦menu4 == "녹차"⟧', '⟦False⟧', { boxes: askBoxes(4), note: '메뉴가 30개면 비교도 30개' }),
  ]),
  ex('신메뉴가 생기면', { trains: [], boxes: askBoxes(0) }, [
    b('변수 추가', '⟦menu5 = "녹차"⟧', 'menu5: ⟦"녹차"⟧', { boxes: askBoxes(0, true), note: '변수를 하나 더 만듦' }),
    b('예전 코드로 묻기', '⟦menu1 == … or … or menu4 == "녹차"⟧', '⟦False⟧', { boxes: askBoxes(4, true), note: 'menu5를 비교하지 않음 · 검사 코드도 고쳐야 함' }),
  ]),
  ex('리스트 하나', v(train('menu', MENU, { plain: true })), [
    b('한 번에 묻기', '⟦"녹차" in menu⟧', '⟦False⟧', { trains: [train('menu', MENU, { plain: true, on: [0, 1, 2, 3] })], note: '칸이 몇 개든 코드는 한 줄' }),
    b('신메뉴 넣고 묻기', '⟦"녹차" in menu⟧', '⟦True⟧', { trains: [train('menu', [...MENU, '녹차'], { plain: true, good: [4] })], note: '목록만 늘리고 묻는 코드는 그대로' }),
  ]),
]

const madeList = (label: string, name: string, items: readonly (string | number)[], from: string, note?: string): Example =>
  ex(label, v(train(name, [], { missing: '?', plain: true })), [
    b('만들기', `${name} = ⟦${from}⟧`, `${name}: ⟦${items.length}칸 기차⟧`, { trains: [train(name, items, { plain: true, on: items.map((_, index) => index) })], note: '[ ]로 감싸고 쉼표로 칸을 나눔' }),
    b('출력', `⟦print(${name})⟧`, `⟦${show(items)}⟧`, { trains: [train(name, items, { plain: true })], say: show(items), note }),
    b('자료형', `⟦type(${name})⟧`, "⟦<class 'list'>⟧", { say: "<class 'list'>", note: '안에 무엇이 들었든 꾸러미의 자료형은 list' }),
  ])

const counted = (label: string, name: string, items: readonly (string | number)[], more: readonly Beat[] = []): Example =>
  ex(label, v(train(name, items, { plain: true })), [
    b('칸 세기', `⟦len(${name})⟧`, `⟦${items.length}⟧`, { trains: [train(name, items, { plain: true, good: items.map((_, index) => index) })], say: String(items.length), note: '값의 크기가 아니라 칸의 개수' }), ...more,
  ])

const comma: Example[] = [
  ex('숫자 사이', v(train('prices', [], { missing: '?', plain: true })), [
    b('실행', 'prices = ⟦[4500 5000]⟧', '⟦!SyntaxError: invalid syntax. Perhaps you forgot a comma?⟧', { trains: [{ names: ['prices'], cars: [{ id: 'stuck', t: '4500 5000', num: true }], plain: true, bad: [0] }], note: '실행 전 검사에서 멈춤 · 쉼표를 빠뜨렸는지 물어봄' }),
  ]),
  ex('글자 사이', v(train('drinks', [], { missing: '?', plain: true })), [
    b('만들기', 'drinks = ⟦["아메리카노" "카페라테"]⟧', 'drinks: ⟦1칸 기차⟧', { trains: [train('drinks', ['아메리카노카페라테'], { plain: true, bad: [0] })], note: '에러 없음 · 나란히 붙은 문자열은 하나로 이어짐' }),
    b('개수 확인', '⟦len(drinks)⟧', '⟦1⟧', { say: '1', note: '두 개를 넣었다고 생각했는데 1' }),
  ]),
  ex('쉼표를 넣으면', v(train('drinks', [], { missing: '?', plain: true })), [
    b('만들기', 'drinks = ⟦["아메리카노", "카페라테"]⟧', 'drinks: ⟦2칸 기차⟧', { trains: [train('drinks', ['아메리카노', '카페라테'], { plain: true, good: [0, 1] })] }),
    b('개수 확인', '⟦len(drinks)⟧', '⟦2⟧', { say: '2' }),
  ]),
]

/* ---------------------------------------------------------------- 5-2 */

const pick = (index: number, note: string): Example => {
  const at = index < 0 ? index + MENU.length : index
  return ex(`menu[${index}]`, v(train('menu', MENU, { neg: true })), [
    b('꺼내기', `⟦menu[${index}]⟧`, `⟦"${MENU[at]}"⟧`, { trains: [train('menu', MENU, { neg: true, good: [at] })], say: MENU[at], note }),
  ])
}

const slice = (label: string, name: string, items: readonly string[], from: number, to: number, note: string, more: Marks = {}): Example =>
  ex(label, v(train(name, items, more)), [
    b('칼집 내기', `${name}⟦${label.slice(label.indexOf('['))}⟧`, `⟦${Math.min(from, items.length)}번부터 ${to}번 앞까지⟧`, { trains: [train(name, items, { ...more, cut: [from, to] })], note }),
    b('잘라내기', `⟦${label}⟧`, `⟦${show(items.slice(from, to))}⟧`, { trains: [train(name, items, { ...more, cut: [from, to], on: items.map((_, index) => index).filter(index => index >= from && index < to) }), train('', items.slice(from, to), { note: '새 리스트', plain: true })], note: '원본은 그대로 · 결과는 새 리스트' }),
  ])

const posts = Array.from({ length: 12 }, (_, index) => `글${index + 1}`)
const page = (no: number): Example => {
  const start = (no - 1) * 5
  const part = posts.slice(start, start + 5)
  return ex(`${no}페이지`, v(train('posts', posts)), [
    b('시작 번호', `start = ⟦(${no} - 1) * 5⟧`, `start: ⟦${start}⟧`, { trains: [train('posts', posts, start < 12 ? { on: [start] } : { missing: '12' })], note: start < 12 ? `${start}번 칸부터` : '15번 칸은 없음' }),
    b('잘라내기', `⟦posts[${start}:${start + 5}]⟧`, `⟦${show(part)}⟧`, { trains: [train('posts', posts, { cut: [start, Math.min(start + 5, 12)], on: posts.map((_, index) => index).filter(index => index >= start && index < start + 5) }), train('', part, { plain: true, note: `${no}페이지 · ${part.length}개` })], note: part.length === 5 ? '끝 번호 앞까지 5개' : part.length ? '남은 만큼만 잘림' : '범위를 넘으면 에러 대신 빈 리스트' }),
  ])
}

/* ---------------------------------------------------------------- 5-3 */

const listOf = (items: readonly string[], marks: Marks = {}) => train('cart', items, marks)
const waiting = (last: boolean): Example => {
  const w = (items: readonly string[], marks: Marks = {}) => train('waiting', items, marks)
  return ex(last ? 'pop()으로 바꾸면' : 'pop(0)', { ...v(w(['김', '이', '박'])), hand: '' }, [
    b('① 뒤에 서기', 'waiting.⟦append("최")⟧', 'waiting: ⟦4팀⟧', { trains: [w(['김', '이', '박', '최'], { good: [3] })] }),
    b('② 예약 손님', 'waiting.⟦insert(0, "정")⟧', 'waiting: ⟦5팀⟧', { trains: [w(['정', '김', '이', '박', '최'], { good: [0] })], note: '뒤 손님 번호가 하나씩 밀림' }),
    b('③ 취소', 'waiting.⟦remove("이")⟧', 'waiting: ⟦4팀⟧', { trains: [w(['정', '김', '박', '최'])] }),
    last ? b('④ 입장', 'guest = ⟦waiting.pop()⟧', 'guest: ⟦"최"⟧', { trains: [w(['정', '김', '박'])], hand: '최', say: '최님 입장하세요', note: '맨 뒤 손님이 먼저 들어감 · 에러는 없음' })
      : b('④ 입장', 'guest = ⟦waiting.pop(0)⟧', 'guest: ⟦"정"⟧', { trains: [w(['김', '박', '최'])], hand: '정', say: '정님 입장하세요', note: '맨 앞 손님을 꺼내 바로 씀' }),
    b('⑤ 남은 팀', '⟦len(waiting)⟧', '⟦3⟧', { say: '남은 대기: 3팀' }),
  ])
}

/* ---------------------------------------------------------------- 5-6 */

const removedStart: View = { trains: [ledger('expenses', [...EXPENSES, SNACK])], hand: '' }
const view = ['바닐라라테', '아메리카노', '카페라테', '콜드브루']
const numberPick = (no: number, guard = false): Example => {
  const ok = no >= 1 && no <= 4
  const beats: Beat[] = guard
    ? [b('먼저 검사', `if ⟦${no} < 1 or ${no} > len(menu)⟧:`, `if ⟦${ok ? 'False' : 'True'}⟧:`, { say: '메뉴 번호는 1~4 사이입니다', note: '범위 밖 → 꺼내는 줄은 건너뜀' })]
    : [b('번호 바꾸기', `menu[⟦${no} - 1⟧]`, `menu[⟦${no - 1}⟧]`, { note: '사람은 1번부터, 파이썬은 0번부터' }),
      ok ? b('꺼내기', `⟦menu[${no - 1}]⟧`, `⟦"${MENU[no - 1]}"⟧`, { trains: [train('menu', MENU, { neg: true, good: [no - 1] })], say: `${no}번: ${MENU[no - 1]}` })
        : no === 0 ? b('꺼내기', '⟦menu[-1]⟧', '⟦"콜드브루"⟧', { trains: [train('menu', MENU, { neg: true, bad: [3] })], say: '0번: 콜드브루', note: '에러 없이 엉뚱한 메뉴 · -1은 맨 뒤 칸' })
          : b('꺼내기', '⟦menu[4]⟧', '⟦!IndexError: list index out of range⟧', { trains: [train('menu', MENU, { neg: true, missing: '4' })] })]
  return ex(`${no}번${guard ? ' · 검사' : ''}`, v(train('menu', MENU, { neg: true })), beats)
}

/* ---------------------------------------------------------------- scenes */

export const listScenes: readonly (readonly ListScene[])[] = [
  [
    {
      label: '늘어나는 변수', title: '값이 여러 개면 변수도 여러 개일까요?', aim: '변수를 늘리는 방법의 한계',
      paragraphs: [
        '강의 04에서는 지출 **한 건**의 조건을 검사했습니다. 값이 여러 건이면 변수를 하나씩 더 만들어야 하고, 개수를 세거나 찾는 코드도 변수 수만큼 길어집니다.',
        '카페 메뉴로 비교합니다. ‘변수 네 개’에서 `녹차`가 있는지 물어보고, ‘리스트 하나’에서 같은 질문을 해 보세요.',
      ],
      takeaway: '값이 늘 때 코드까지 늘지 않게, 여러 값을 이름 하나에 담습니다.',
      examples: variablesOrList,
    },
    {
      label: '화물 기차', title: '대괄호 안에 쉼표로 나눠 담아요', aim: '리스트를 만들고 출력하기',
      paragraphs: [
        '대괄호 `[ ]` 안에 값을 쉼표로 나눠 쓰면 리스트가 만들어집니다. 문자열도 숫자도 담을 수 있고, 같은 값이 여러 번 들어가도 됩니다.',
        '`print()`로 보면 문자열이 작은따옴표로 나옵니다. 큰따옴표로 쓴 값과 같은 값이며, 파이썬이 보여 주는 방식입니다.',
      ],
      takeaway: '`[ ]`는 꾸러미의 시작과 끝, 쉼표는 칸막이입니다.',
      examples: [
        madeList('메뉴 이름', 'menu', MENU, '["아메리카노", "카페라테", "바닐라라테", "콜드브루"]', '작은따옴표로 보여도 같은 값'),
        madeList('메뉴 가격', 'prices', PRICES, '[4500, 5000, 5500, 5000]', '5000이 두 번 들어가도 됨'),
      ],
    },
    {
      label: '개수 세기', title: 'len()은 칸 수를 세요', aim: '리스트의 길이 확인하기',
      paragraphs: [
        '`len(리스트)`는 들어 있는 값의 **개수**를 정수로 돌려줍니다. 강의 02에서 문자열의 글자 수를 센 그 `len()`입니다.',
        '기차의 길이는 칸 수로 잽니다. 칸에 실린 값이 크든 작든 한 칸은 한 칸입니다.',
      ],
      takeaway: '리스트를 만들면 `len()`으로 개수를 한 번 확인합니다.',
      examples: [
        counted('메뉴', 'menu', MENU),
        counted('음료 가격', 'my_prices', [4500, 5000, 5500], [
          b('값 하나 더', 'my_prices = ⟦[4500, 5000, 5500, 6000]⟧', 'my_prices: ⟦4칸 기차⟧', { trains: [train('my_prices', [4500, 5000, 5500, 6000], { plain: true, on: [3] })] }),
          b('다시 세기', '⟦len(my_prices)⟧', '⟦4⟧', { trains: [train('my_prices', [4500, 5000, 5500, 6000], { plain: true, good: [0, 1, 2, 3] })], say: '4' }),
        ]),
      ],
      exercise: { question: '실습 1 · 음료 가격 리스트를 만들어 볼까요?', steps: ['4,500원·5,000원·5,500원을 담은 `my_prices`를 만들고 리스트와 개수를 출력합니다.', '빈 리스트 `wish`를 만들어 개수를 출력합니다(`0`).', '6,000원을 하나 더 넣으면 개수가 몇이 될지 예상하고 다시 실행합니다(`4`).'] },
    },
    {
      label: '빈 리스트', title: '비어 있는 기차도 기차예요', aim: '빈 리스트와 값이 든 리스트 구분하기',
      paragraphs: [
        '`[]`는 값이 하나도 없는 **빈 리스트**입니다. 개수는 0이지만 자료형은 `list`이므로 나중에 값을 추가할 수 있습니다.',
        '장바구니를 들고 가게에 들어온 상태와 같습니다. 바구니는 이미 있고, 담은 물건만 없습니다. `[0]`은 숫자 0을 **한 개** 담은 리스트라 비어 있지 않습니다.',
      ],
      takeaway: '`[]`는 0칸, `[0]`은 1칸입니다.',
      examples: [
        ex('cart = []', v(train('cart', [], { missing: '?', plain: true })), [
          b('만들기', 'cart = ⟦[]⟧', 'cart: ⟦0칸 기차⟧', { trains: [train('cart', [], { plain: true })], note: '처음엔 비워 두고 나중에 채울 때' }),
          b('출력', '⟦print(cart)⟧', '⟦[]⟧', { say: '[]' }),
          b('칸 세기', '⟦len(cart)⟧', '⟦0⟧', { say: '0' }),
        ]),
        ex('cart = [0]', v(train('cart', [], { missing: '?', plain: true })), [
          b('만들기', 'cart = ⟦[0]⟧', 'cart: ⟦1칸 기차⟧', { trains: [train('cart', [0], { plain: true, on: [0] })], note: '숫자 0도 값 하나' }),
          b('출력', '⟦print(cart)⟧', '⟦[0]⟧', { say: '[0]' }),
          b('칸 세기', '⟦len(cart)⟧', '⟦1⟧', { say: '1' }),
        ]),
      ],
    },
    {
      label: '쉼표 빠짐', title: '쉼표를 빠뜨리면 몇 칸일까요?', aim: '에러가 나는 실수와 나지 않는 실수',
      paragraphs: [
        '리스트의 쉼표는 값과 값을 나누는 문법입니다. 숫자 사이에서 빠뜨리면 `SyntaxError`가 나고, 문자열 사이에서 빠뜨리면 **에러 없이** 두 문자열이 하나로 이어집니다.',
        '칸막이가 없으면 두 짐이 한 칸에 붙어 실립니다. 겉으로는 정상이라 개수를 세어 봐야 알 수 있습니다.',
      ],
      takeaway: '에러가 없어도 `len()`으로 개수를 확인합니다.',
      examples: comma,
    },
  ],
  [
    {
      label: '칸 번호', title: '첫 칸은 1번이 아니라 0번이에요', aim: '인덱스로 값 하나 꺼내기',
      paragraphs: [
        '`리스트[인덱스]`는 그 번호 칸의 값을 돌려줍니다. 앞에서는 `0`부터, 뒤에서는 `-1`부터 셉니다. 강의 02의 문자열 인덱싱과 같은 규칙입니다.',
        '글자 기차에서는 한 칸에 글자 하나가 나왔고, 화물 기차에서는 한 칸에 **값 하나**가 나옵니다. 꺼낸 값이 문자열이면 다시 글자 번호로 꺼낼 수 있습니다.',
      ],
      takeaway: '꺼내도 기차는 그대로입니다. 값을 읽을 뿐 칸을 떼지 않습니다.',
      examples: [
        pick(0, '맨 앞 칸'), pick(2, '0, 1, 2 · 세 번째 칸'), pick(-1, '뒤에서 첫 번째 칸'),
        ex('꺼낸 값의 길이', v(train('menu', MENU)), [
          b('꺼내기', 'first = ⟦menu[0]⟧', 'first: ⟦"아메리카노"⟧', { trains: [train('menu', MENU, { good: [0] }), word('first', '아메리카노')], note: '꺼낸 값은 문자열' }),
          b('글자 수', '⟦len(first)⟧', '⟦5⟧', { say: '5', note: 'len(menu)는 4칸, len(first)는 5글자' }),
          b('첫 글자', '⟦first[0]⟧', '⟦"아"⟧', { trains: [train('menu', MENU, { good: [0] }), word('first', '아메리카노', { good: [0] })], say: '아' }),
        ]),
      ],
      why: { title: '왜 0번부터 셀까?', items: [
        { head: '번호는 떨어진 칸 수', text: '맨 앞에서 몇 칸 떨어졌는지를 적습니다. 첫 칸은 0칸 떨어져 있어 `0`번입니다.' },
        { head: '자르기와 맞음', text: '앞의 2칸은 `[0:2]`입니다. 끝 − 시작이 곧 칸 수가 됩니다.' },
        { head: '마지막은 칸 수 − 1', text: '4칸이면 0·1·2·3번입니다. `menu[len(menu) - 1]`이 맨 뒤 칸입니다.' },
      ] },
    },
    {
      label: '없는 칸', title: '4칸짜리 기차의 4번 칸은 없어요', aim: 'IndexError 읽기',
      paragraphs: [
        '없는 번호로 꺼내면 `IndexError: list index out of range`가 납니다. 인덱스(index)가 리스트의 범위(range)를 벗어났다는 뜻입니다.',
        '4칸 기차의 마지막 번호는 3입니다. 좌석이 4개인 줄에서 존재하지 않는 좌석 번호를 부른 것과 같습니다.',
      ],
      takeaway: '마지막 번호는 언제나 `len(리스트) - 1`입니다.',
      examples: [
        ex('menu[4]', v(train('menu', MENU, { neg: true })), [b('꺼내기', '⟦menu[4]⟧', '⟦!IndexError: list index out of range⟧', { trains: [train('menu', MENU, { neg: true, missing: '4' })], note: '번호는 0~3까지' })]),
        ex('menu[-5]', v(train('menu', MENU, { neg: true })), [b('꺼내기', '⟦menu[-5]⟧', '⟦!IndexError: list index out of range⟧', { trains: [train('menu', MENU, { neg: true, dim: [0, 1, 2, 3] })], note: '뒤에서도 -1~-4까지' })]),
        ex('마지막 번호', v(train('menu', MENU, { neg: true })), [
          b('칸 세기', 'menu[⟦len(menu)⟧ - 1]', 'menu[⟦4⟧ - 1]'),
          b('하나 빼기', 'menu[⟦4 - 1⟧]', 'menu[⟦3⟧]', { trains: [train('menu', MENU, { neg: true, on: [3] })] }),
          b('꺼내기', '⟦menu[3]⟧', '⟦"콜드브루"⟧', { trains: [train('menu', MENU, { neg: true, good: [3] })], say: '콜드브루', note: 'menu[-1]과 같은 칸' }),
        ]),
      ],
    },
    {
      label: '잘라내기', title: '끝 번호 앞까지 잘라 새 기차를 만들어요', aim: '슬라이싱으로 여러 칸 꺼내기',
      paragraphs: [
        '`리스트[시작:끝]`은 시작 번호부터 **끝 번호 앞까지**의 값을 담은 새 리스트를 돌려줍니다. 시작을 비우면 처음부터, 끝을 비우면 끝까지입니다.',
        '강의 02의 칼집과 같습니다. 두 곳에 칼집을 내고 그 사이 칸을 복사해 새 기차로 만듭니다. 원래 기차는 그대로 남습니다.',
      ],
      takeaway: '한 칸을 꺼내면 값, 잘라내면 리스트입니다.',
      examples: [
        slice('menu[1:3]', 'menu', MENU, 1, 3, '1번 앞과 3번 앞에 칼집'), slice('menu[:2]', 'menu', MENU, 0, 2, '시작을 비우면 처음부터'), slice('menu[2:]', 'menu', MENU, 2, 4, '끝을 비우면 끝까지'),
        slice('menu[2:10]', 'menu', MENU, 2, 4, '10번은 없음 → 있는 데까지만'),
        ex('menu[10:]', v(train('menu', MENU)), [b('잘라내기', '⟦menu[10:]⟧', '⟦[]⟧', { trains: [train('menu', MENU, { dim: [0, 1, 2, 3] }), train('', [], { plain: true, note: '새 리스트' })], note: '해당하는 칸이 없으면 빈 리스트 · 에러 없음' })]),
      ],
      why: { title: '왜 자르기는 에러가 안 날까?', items: [
        { head: '한 칸 꺼내기', text: '`menu[4]`는 돌려줄 값이 꼭 하나 있어야 합니다. 없으면 `IndexError`로 멈춥니다.' },
        { head: '잘라내기', text: '`menu[2:10]`은 범위에 **들어 있는 만큼** 담습니다. 0개도 빈 리스트로 답할 수 있습니다.' },
        { head: '그래서 조심', text: '번호를 잘못 써도 에러가 없습니다. 결과의 `len()`을 확인합니다.' },
      ] },
    },
    {
      label: '최근 3개', title: '앞에서 몇 개, 뒤에서 몇 개를 골라요', aim: '최근 주문과 인기 순위',
      paragraphs: [
        '음수 인덱스와 빈 끝을 함께 쓴 `[-3:]`은 뒤에서 3칸, `[:3]`은 앞에서 3칸을 새 리스트로 돌려줍니다.',
        '주문은 새것이 뒤에 쌓이므로 최근 주문은 뒤에서, 순위표는 1위가 앞에 있으므로 TOP 3은 앞에서 자릅니다.',
      ],
      takeaway: '개수가 늘어도 `[-3:]`은 항상 마지막 3칸입니다.',
      examples: [
        slice('orders[-3:]', 'orders', ['주문101', '주문102', '주문103', '주문104', '주문105'], 2, 5, '뒤에서 세 번째 칸 앞에 칼집', { neg: true }),
        slice('ranking[:3]', 'ranking', ['콜드브루', '아메리카노', '카페라테', '바닐라라테'], 0, 3, '앞에서 3칸'),
      ],
    },
    {
      label: '페이지', title: '페이지 나누기도 잘라내기예요', aim: '계산한 번호로 슬라이싱하기',
      paragraphs: [
        '대괄호 안에는 숫자 대신 **계산식이나 변수**를 쓸 수 있습니다. 한 페이지에 5개씩이면 시작 번호는 `(page - 1) * 5`, 끝 번호는 `시작 + 5`입니다.',
        '강의 04에서 글이 몇 페이지인지 계산했습니다. 이번에는 그 페이지에 보여 줄 글을 5칸마다 칼집을 내어 꺼냅니다.',
      ],
      takeaway: '시작 번호만 계산하면 어느 페이지든 같은 코드로 꺼냅니다.',
      examples: [page(1), page(2), page(3), page(4)],
      exercise: { question: '실습 2 · 3페이지에는 글이 몇 개일까요?', steps: ['글 12개 `posts`, `per_page = 5`, `page = 3`을 준비합니다.', '시작 번호를 계산해 그 페이지의 글만 출력합니다.', '1·2·3페이지로 바꿔 확인한 뒤, 4페이지가 왜 에러 대신 `[]`인지 설명합니다.'] },
    },
  ],
  [
    {
      label: '칸 바꾸기', title: '리스트는 칸의 짐을 바꿔 실을 수 있어요', aim: '인덱스로 값 교체하기',
      paragraphs: [
        '`리스트[인덱스] = 새 값`은 그 칸의 값을 바꿉니다. 만든 뒤에 내용을 바꿀 수 있는 성질을 **가변**(mutable)이라고 합니다. 문자열은 바꿀 수 없는 **불변**(immutable)입니다.',
        '문자열은 이미 써서 보낸 편지라 한 글자만 고칠 수 없고, 리스트는 화물칸이라 짐을 내리고 다른 짐을 실을 수 있습니다.',
      ],
      takeaway: '있는 칸은 바꿀 수 있고, 없는 칸에는 담을 수 없습니다.',
      examples: [
        ex('menu[1] = …', v(train('menu', MENU)), [
          b('칸 고르기', '⟦menu[1]⟧ = "카푸치노"', '⟦1번 칸⟧ = "카푸치노"', { trains: [train('menu', MENU, { on: [1] })] }),
          b('짐 바꾸기', 'menu[1] = ⟦"카푸치노"⟧', 'menu[1]: ⟦"카푸치노"⟧', { trains: [train('menu', ['아메리카노', '카푸치노', '바닐라라테', '콜드브루'], { good: [1] })], note: '다른 칸은 그대로' }),
        ]),
        ex('문자열 s[0] = …', v(word('s', 'python')), [b('바꾸기', '⟦s[0] = "P"⟧', "⟦!TypeError: 'str' object does not support item assignment⟧", { trains: [word('s', 'python', { bad: [0] })], note: '문자열은 칸에 담기를 지원하지 않음' })]),
        ex('menu[4] = …', v(train('menu', MENU)), [b('바꾸기', '⟦menu[4] = "녹차"⟧', '⟦!IndexError: list assignment index out of range⟧', { trains: [train('menu', MENU, { missing: '4' })], note: '새 칸은 append()로 붙임' })]),
      ],
    },
    {
      label: '늘리기', title: '뒤에 붙이거나 중간에 끼워요', aim: 'append()와 insert()',
      paragraphs: [
        '`append(값)`은 맨 뒤에 값을 추가하고, `insert(번호, 값)`은 그 번호 자리에 값을 끼워 넣습니다. 둘 다 **원본 리스트를 직접** 바꾸는 메서드입니다.',
        '`append`는 기차 꼬리에 칸을 하나 연결하는 일입니다. `insert`로 중간에 칸을 끼우면 뒤 칸들의 번호가 하나씩 밀립니다.',
      ],
      takeaway: '실무에서는 맨 뒤에 하나씩 쌓는 `append()`를 가장 많이 씁니다.',
      examples: [
        ex('append', v(listOf([])), [
          b('첫 칸', 'cart.⟦append("아메리카노")⟧', 'cart: ⟦1칸⟧', { trains: [listOf(['아메리카노'], { good: [0] })] }),
          b('둘째 칸', 'cart.⟦append("카페라테")⟧', 'cart: ⟦2칸⟧', { trains: [listOf(['아메리카노', '카페라테'], { good: [1] })], note: '항상 맨 뒤에 붙음' }),
        ]),
        ex('insert(0, …)', v(listOf(['아메리카노', '카페라테'])), [b('끼워 넣기', 'cart.⟦insert(0, "콜드브루")⟧', 'cart: ⟦3칸⟧', { trains: [listOf(['콜드브루', '아메리카노', '카페라테'], { good: [0], on: [1, 2] })], note: '아메리카노가 0번에서 1번으로 밀림' })]),
        ex('insert(1, …)', v(listOf(['아메리카노', '카페라테'])), [b('끼워 넣기', 'cart.⟦insert(1, "콜드브루")⟧', 'cart: ⟦3칸⟧', { trains: [listOf(['아메리카노', '콜드브루', '카페라테'], { good: [1], on: [2] })], note: '1번 자리에 들어가고 카페라테가 밀림' })]),
      ],
    },
    {
      label: '빼기', title: '이름으로 버리고, 번호로 꺼내 쥐어요', aim: 'remove()와 pop()',
      paragraphs: [
        '`remove(값)`은 그 값과 같은 **첫 번째** 칸을 지웁니다. `pop()`은 맨 뒤 칸을, `pop(번호)`는 그 번호 칸을 지우고 **꺼낸 값을 돌려줍니다**.',
        '`remove`는 짐 이름을 대고 칸을 떼어 버리는 일이고, `pop`은 칸의 짐을 꺼내 손에 쥐는 일입니다. 손에 쥔 값은 변수에 담아 바로 쓸 수 있습니다.',
      ],
      takeaway: '꺼낸 값을 쓸 거면 `pop`, 지우기만 할 거면 `remove`입니다.',
      examples: [
        ex('remove', { ...v(listOf(['콜드브루', '아메리카노', '카페라테', '아메리카노@2'])), bin: '' }, [
          b('이름으로 찾기', 'cart.remove(⟦"아메리카노"⟧)', 'cart.remove(⟦1번 칸⟧)', { trains: [listOf(['콜드브루', '아메리카노', '카페라테', '아메리카노@2'], { on: [1] })], note: '앞에서부터 처음 맞는 칸 하나' }),
          b('떼어 버리기', 'cart.⟦remove("아메리카노")⟧', 'cart: ⟦3칸⟧', { trains: [listOf(['콜드브루', '카페라테', '아메리카노@2'])], bin: '아메리카노', note: '뒤의 아메리카노는 남음' }),
        ]),
        ex('pop()', { ...v(listOf(['콜드브루', '카페라테', '아메리카노'])), hand: '' }, [b('맨 뒤 꺼내기', 'last = ⟦cart.pop()⟧', 'last: ⟦"아메리카노"⟧', { trains: [listOf(['콜드브루', '카페라테'])], hand: '아메리카노', note: '칸은 줄고, 꺼낸 값은 손에 남음' })]),
        ex('pop(0)', { ...v(listOf(['콜드브루', '카페라테'])), hand: '' }, [b('맨 앞 꺼내기', 'first = ⟦cart.pop(0)⟧', 'first: ⟦"콜드브루"⟧', { trains: [listOf(['카페라테'])], hand: '콜드브루', note: '남은 칸은 다시 0번부터' })]),
      ],
    },
    {
      label: '없는 값', title: '빼기 전에 있는지 먼저 물어요', aim: 'in으로 ValueError 막기',
      paragraphs: [
        '`remove()`에 없는 값을 주면 `ValueError: list.remove(x): x not in list`가 납니다. 강의 04의 **먼저 막기**처럼 `in`으로 확인한 뒤 뺍니다.',
        '기차에 없는 짐을 떼 달라고 하면 작업이 멈춥니다. 명단에서 짐을 확인한 뒤에만 작업을 시키면 됩니다.',
      ],
      takeaway: '`if item in cart:` 안에서만 `remove`합니다.',
      examples: [
        ex('바로 빼면', v(listOf(['카페라테'])), [b('빼기', 'cart.⟦remove("녹차")⟧', '⟦!ValueError: list.remove(x): x not in list⟧', { trains: [listOf(['카페라테'], { dim: [0] })], note: '리스트 안에 x가 없다는 뜻' })]),
        ex('먼저 물으면', v(listOf(['카페라테'])), [
          b('있는지 묻기', 'if ⟦"녹차" in cart⟧:', 'if ⟦False⟧:', { trains: [listOf(['카페라테'], { on: [0] })], note: 'remove 줄은 건너뜀' }),
          b('안내', '⟦print(f"장바구니에 없는 메뉴입니다: {item}")⟧', '⟦장바구니에 없는 메뉴입니다: 녹차⟧', { trains: [listOf(['카페라테'])], say: '장바구니에 없는 메뉴입니다: 녹차', note: 'else 블록 · 장바구니는 그대로' }),
        ]),
        ex('빈 리스트 pop', { ...v(listOf([])), hand: '' }, [b('꺼내기', '⟦cart.pop()⟧', '⟦!IndexError: pop from empty list⟧', { note: '꺼낼 칸이 없음' })]),
      ],
    },
    {
      label: 'None 함정', title: '결과를 다시 담으면 기차를 잃어요', aim: 'cart = cart.append(…)의 결과',
      paragraphs: [
        '`append`·`insert`·`remove`·`sort`는 원본을 고치고 `None`을 돌려줍니다. `None`은 값이 없음을 나타내는 파이썬의 값입니다.',
        '`append`는 기차에 칸을 붙이고 **빈손으로** 돌아옵니다. 그 빈손을 `cart`에 다시 담으면 이름표가 기차 대신 빈손을 가리킵니다. 에러는 다음에 `cart`를 쓸 때 납니다.',
      ],
      takeaway: '원본을 고치는 메서드는 `cart.append(…)` 한 줄로 끝냅니다.',
      examples: [
        ex('다시 담으면', v(listOf(['아메리카노'])), [
          b('칸 붙이기', 'cart = ⟦cart.append("카페라테")⟧', 'cart = ⟦None⟧', { trains: [listOf(['아메리카노', '카페라테'], { good: [1] })], note: '칸은 붙었고, 돌려준 값은 None' }),
          b('다시 담기', '⟦cart = None⟧', 'cart: ⟦None⟧', { trains: [none('cart')], note: '이름표가 기차를 놓침 · 에러 없음' }),
          b('다음 줄', '⟦cart.append("콜드브루")⟧', "⟦!AttributeError: 'NoneType' object has no attribute 'append'⟧", { note: '실수는 위 줄, 에러는 아래 줄' }),
        ]),
        ex('바른 모양', v(listOf(['아메리카노'])), [
          b('칸 붙이기', '⟦cart.append("카페라테")⟧', 'cart: ⟦2칸⟧', { trains: [listOf(['아메리카노', '카페라테'], { good: [1] })], note: '= 없이 한 줄' }),
          b('다음 줄', '⟦cart.append("콜드브루")⟧', 'cart: ⟦3칸⟧', { trains: [listOf(['아메리카노', '카페라테', '콜드브루'], { good: [2] })] }),
        ]),
        ex('문자열은 반대', v(word('drink', 'Latte')), [
          b('메서드만', '⟦drink.lower()⟧', '⟦"latte"⟧', { trains: [word('drink', 'Latte'), word('', 'latte', { note: '새 문자열' })], note: '원본은 그대로 · 결과를 버리게 됨' }),
          b('다시 담기', 'drink = ⟦drink.lower()⟧', 'drink: ⟦"latte"⟧', { trains: [word('drink', 'latte', { good: [0] })], note: '문자열은 = 로 다시 담아야 남음' }),
        ]),
      ],
      why: { title: '왜 append는 None을 돌려줄까?', items: [
        { head: '원본을 고쳤으니까', text: '리스트는 바꿀 수 있어 새 리스트를 만들 필요가 없습니다. 돌려줄 새 결과가 없습니다.' },
        { head: '새 값으로 착각하지 않게', text: '`None`이 나오면 “원본이 바뀌었다”는 신호입니다. 복사본을 받았다고 오해하지 않습니다.' },
        { head: 'pop은 예외', text: '꺼낸 값은 쓸모가 있어 돌려줍니다. `guest = waiting.pop(0)`은 바른 코드입니다.' },
      ] },
    },
    {
      label: '대기 명단', title: '네 가지 메서드로 대기 명단을 관리해요', aim: '추가·끼우기·빼기·꺼내기를 이어 쓰기',
      paragraphs: [
        '메서드는 위에서부터 차례로 같은 리스트를 바꿉니다. 그래서 **앞 줄의 결과가 다음 줄의 시작 상태**입니다.',
        '식당 대기 명단입니다. 손님이 뒤에 서고, 예약 손님이 맨 앞에 오고, 취소한 손님이 빠진 뒤 맨 앞 손님이 입장합니다.',
      ],
      takeaway: '한 줄 실행할 때마다 명단이 어떻게 바뀌었는지 말해 봅니다.',
      examples: [waiting(false), waiting(true)],
      exercise: { question: '실습 3 · 누가 먼저 입장할까요?', steps: ['`waiting = ["김", "이", "박"]`에서 시작해 ①~⑤를 한 줄씩 씁니다.', '남은 명단 `[\'김\', \'박\', \'최\']`과 `남은 대기: 3팀`을 확인합니다.', '`pop(0)`을 `pop()`으로 바꾸면 누가 입장할지 예상하고, 초기 명단부터 다시 실행합니다.'] },
    },
  ],
  [
    {
      label: '안에 있나', title: '리스트의 in은 칸과 통째로 비교해요', aim: '문자열 in과 리스트 in의 차이',
      paragraphs: [
        '`값 in 리스트`는 그 값과 **같은 칸**(`==`로 비교)이 하나라도 있으면 `True`입니다. 문자열의 `in`은 글자 일부가 들어 있어도 `True`입니다.',
        '강의 03의 가방에서 물건을 찾는 질문입니다. 화물 기차에서는 칸마다 짐 이름표 전체를 대조하므로 `아메리`라는 짐은 없습니다.',
      ],
      takeaway: '리스트 `in`은 공백과 대소문자까지 정확히 같아야 합니다.',
      examples: [
        ex('"아메리카노"', v(train('menu', MENU)), [b('묻기', '⟦"아메리카노" in menu⟧', '⟦True⟧', { trains: [train('menu', MENU, { good: [0] })], say: 'True' })]),
        ex('"녹차"', v(train('menu', MENU)), [
          b('묻기', '⟦"녹차" in menu⟧', '⟦False⟧', { trains: [train('menu', MENU, { dim: [0, 1, 2, 3] })], say: 'False' }),
          b('반대로 묻기', '⟦"녹차" not in menu⟧', '⟦True⟧', { say: 'True', note: '메뉴에 없으면' }),
        ]),
        ex('"아메리"', v(train('menu', MENU), word('', '아메리카노')), [
          b('리스트에 묻기', '⟦"아메리" in menu⟧', '⟦False⟧', { trains: [train('menu', MENU, { dim: [0, 1, 2, 3] }), word('', '아메리카노')], say: 'False', note: '통째로 같은 칸이 없음' }),
          b('문자열에 묻기', '⟦"아메리" in "아메리카노"⟧', '⟦True⟧', { trains: [train('menu', MENU, { dim: [0, 1, 2, 3] }), word('', '아메리카노', { good: [0, 1, 2] })], say: 'True', note: '글자 일부가 들어 있음' }),
        ]),
      ],
    },
    {
      label: '합계와 평균', title: '숫자 목록은 한 번에 계산해요', aim: 'sum(), max(), min()과 평균',
      paragraphs: [
        '`sum()`은 숫자 리스트의 합, `max()`·`min()`은 가장 큰 값과 작은 값을 돌려주는 내장 함수입니다. 평균은 합계를 개수로 나눈 `sum(…) / len(…)`입니다.',
        '저울에 기차를 통째로 올려 무게를 한 번에 재는 것과 같습니다. 칸마다 따로 꺼내 더하지 않아도 됩니다.',
      ],
      takeaway: '칸 수가 바뀌어도 계산하는 코드는 그대로입니다.',
      examples: [ex('메뉴 가격', v(train('prices', PRICES)), [
        b('합계', '⟦sum(prices)⟧', '⟦20000⟧', { trains: [train('prices', PRICES, { on: [0, 1, 2, 3] })], say: '20000' }),
        b('가장 비싼 값', '⟦max(prices)⟧', '⟦5500⟧', { trains: [train('prices', PRICES, { good: [2] })], say: '5500' }),
        b('가장 싼 값', '⟦min(prices)⟧', '⟦4500⟧', { trains: [train('prices', PRICES, { good: [0] })], say: '4500' }),
        b('평균', '⟦sum(prices) / len(prices)⟧', '⟦5000.0⟧', { trains: [train('prices', PRICES, { on: [0, 1, 2, 3] })], say: '5000.0', note: '20000 / 4 · 나누기 결과는 float' }),
      ])],
    },
    {
      label: '영수증 리스트', title: '지난 영수증을 목록으로 다시 계산해요', aim: '한 잔마다 금액을 모아 합계 내기',
      paragraphs: [
        '`prices`는 메뉴별 가격표이고, 영수증 합계에는 **실제로 주문한 한 잔마다의 금액**이 필요합니다. 그래서 다른 리스트 `paid_prices`를 만듭니다.',
        '계산대에 잔마다 영수증 조각을 하나씩 꽂는 것과 같습니다. 아메리카노 두 잔이면 4,500원 조각이 두 장입니다.',
      ],
      takeaway: '같은 숫자 목록이라도 무엇을 모았는지에 따라 합계의 뜻이 다릅니다.',
      examples: [ex('누리 카페', v(train('paid_prices', [4500, 4500, 5000])), [
        b('처음 합계', '⟦sum(paid_prices)⟧', '⟦14000⟧', { trains: [train('paid_prices', [4500, 4500, 5000], { on: [0, 1, 2] })], say: '처음 합계: 14000원', note: '4500 * 2 + 5000과 같음' }),
        b('한 잔 추가', 'paid_prices.⟦append(4500)⟧', 'paid_prices: ⟦4칸⟧', { trains: [train('paid_prices', [4500, 4500, 5000, 4500], { good: [3] })] }),
        b('다시 합계', '⟦sum(paid_prices)⟧', '⟦18500⟧', { trains: [train('paid_prices', [4500, 4500, 5000, 4500], { on: [0, 1, 2, 3] })], say: '한 잔 추가 후 합계: 18500원' }),
        b('환불 빼기', 'total = ⟦sum(paid_prices) - 5000⟧', 'total: ⟦13500⟧', { trains: [train('paid_prices', [4500, 4500, 5000, 4500])], say: '환불 후 합계: 13500원', note: '강의 03의 13,500원과 같은 결과' }),
      ])],
    },
    {
      label: '비었으면 막기', title: '빈 목록에는 가장 큰 값이 없어요', aim: 'if not 리스트로 먼저 막기',
      paragraphs: [
        '빈 리스트의 진릿값은 `False`입니다. `if not 리스트:`는 **비어 있으면**이라는 뜻이 됩니다. `sum([])`은 `0`이지만 `max([])`는 `ValueError`, 평균은 `ZeroDivisionError`입니다.',
        '강의 04의 빈 상자와 같은 규칙입니다. 짐이 없는 기차에서 가장 무거운 짐을 물으면 답할 수 없으니, 비었는지부터 확인합니다.',
      ],
      takeaway: '최댓값·최솟값·평균을 구하기 전에 `if not 리스트:`로 막습니다.',
      examples: [
        ex('바로 max', v(train('cart_prices', [])), [
          b('합계', '⟦sum(cart_prices)⟧', '⟦0⟧', { say: '0', note: '더할 값이 없으면 0' }),
          b('가장 큰 값', '⟦max(cart_prices)⟧', '⟦!ValueError: max() iterable argument is empty⟧', { note: '비교할 값이 하나도 없음' }),
        ]),
        ex('먼저 막기', v(train('cart_prices', [])), [
          b('비었나', 'if ⟦not cart_prices⟧:', 'if ⟦True⟧:', { note: '[] → False, not → True' }),
          b('안내', '⟦print("장바구니가 비어 있습니다")⟧', '⟦장바구니가 비어 있습니다⟧', { say: '장바구니가 비어 있습니다', note: 'else 블록의 max()는 실행되지 않음' }),
        ]),
        ex('점수 네 개', v(train('scores', [80, 95, 70, 88])), [
          b('비었나', 'if ⟦not scores⟧:', 'if ⟦False⟧:', { trains: [train('scores', [80, 95, 70, 88], { on: [0, 1, 2, 3] })], note: '값이 있음 → else 블록' }),
          b('합계·평균', '⟦sum(scores)⟧ · ⟦sum(scores) / len(scores)⟧', '⟦333⟧ · ⟦83.25⟧', { say: ['합계: 333', '평균: 83.25'] }),
          b('최고·최저', '⟦max(scores)⟧ · ⟦min(scores)⟧', '⟦95⟧ · ⟦70⟧', { trains: [train('scores', [80, 95, 70, 88], { good: [1, 2] })], say: ['최고: 95', '최저: 70'] }),
        ]),
      ],
      exercise: { question: '실습 4 · 점수가 하나도 없으면?', steps: ['`scores = [80, 95, 70, 88]`의 개수·합계·평균·최고·최저를 출력합니다.', '비어 있으면 `점수가 없습니다`만 출력하도록 먼저 막습니다.', '`scores = []`로 바꾸기 전에 어느 블록이 실행될지 예상합니다.'] },
    },
    {
      label: '정렬', title: '사본을 정리할까요, 원본을 정리할까요?', aim: 'sorted()와 sort()',
      paragraphs: [
        '`sorted(리스트)`는 정렬한 **새 리스트**를 돌려주고 원본은 그대로 둡니다. `리스트.sort()`는 **원본**의 순서를 바꾸고 `None`을 돌려줍니다.',
        '책장 사진을 찍어 사진 속 순서만 정리하는 것이 `sorted()`이고, 책장의 책을 직접 다시 꽂는 것이 `sort()`입니다.',
      ],
      takeaway: '헷갈리면 원본이 남는 `sorted()`를 씁니다.',
      examples: [
        ex('sorted()', v(train('prices', [5500, 4500, 5000])), [b('사본 정리', 'result = ⟦sorted(prices)⟧', 'result: ⟦[4500, 5000, 5500]⟧', { trains: [train('prices', [5500, 4500, 5000]), train('result', [4500, 5000, 5500], { good: [0, 1, 2] })], note: 'prices는 원래 순서 그대로' })]),
        ex('.sort()', v(train('prices', [5500, 4500, 5000])), [b('원본 정리', '⟦prices.sort()⟧', 'prices: ⟦[4500, 5000, 5500]⟧', { trains: [train('prices', [4500, 5000, 5500], { good: [0, 1, 2] })], note: '원래 순서는 남지 않음' })]),
        ex('큰 것부터', v(train('prices', [5500, 4500, 5000])), [b('거꾸로 정리', '⟦sorted(prices, reverse=True)⟧', '⟦[5500, 5000, 4500]⟧', { trains: [train('prices', [5500, 4500, 5000]), train('', [5500, 5000, 4500], { good: [0, 1, 2], note: '새 리스트' })] })]),
        ex('글자는', v(train('menu', MENU)), [b('사본 정리', '⟦sorted(menu)⟧', '⟦가나다순⟧', { trains: [train('menu', MENU), train('', view, { good: [0, 1, 2, 3], plain: true })], note: '한글은 가나다순' })]),
        ex('다시 담으면', v(train('prices', [5500, 4500, 5000])), [
          b('원본 정리', 'prices = ⟦prices.sort()⟧', 'prices = ⟦None⟧', { trains: [train('prices', [4500, 5000, 5500])], note: 'sort()도 빈손으로 돌아옴' }),
          b('다시 담기', '⟦prices = None⟧', 'prices: ⟦None⟧', { trains: [none('prices')], note: '5-3의 None 함정과 같음' }),
        ]),
      ],
    },
    {
      label: '가위와 풀', title: '글자 한 줄을 자르고, 조각을 이어요', aim: 'split()과 join()',
      paragraphs: [
        '`문자열.split(기준)`은 기준 글자마다 나눠 **리스트**로, `연결글자.join(리스트)`는 문자열 조각을 이어 **문자열**로 돌려줍니다.',
        '`split`은 쉼표마다 자르는 가위, `join`은 조각 사이에 연결 글자를 바르는 풀입니다. 풀은 글자 조각만 붙일 수 있어 숫자 리스트에는 `TypeError`가 납니다.',
      ],
      takeaway: '`join`은 리스트가 아니라 **연결할 글자** 뒤에 점을 찍습니다.',
      examples: [
        ex('split', v(word('tag_text', 'python,fastapi,초보')), [
          b('기준 찾기', 'tag_text.split(⟦","⟧)', 'tag_text.split(⟦쉼표 2개⟧)', { trains: [word('tag_text', 'python,fastapi,초보', { bad: [6, 14] })], note: '쉼표 자리에서 자름' }),
          b('자르기', 'tags = ⟦tag_text.split(",")⟧', "tags: ⟦['python', 'fastapi', '초보']⟧", { trains: [word('tag_text', 'python,fastapi,초보'), train('tags', ['python', 'fastapi', '초보'], { good: [0, 1, 2] })], note: '쉼표는 사라지고 3칸' }),
        ]),
        ex('join', v(train('menu', MENU, { plain: true })), [
          b('쉼표로 잇기', '⟦", ".join(menu)⟧', '⟦"아메리카노, 카페라테, 바닐라라테, 콜드브루"⟧', { say: '아메리카노, 카페라테, 바닐라라테, 콜드브루' }),
          b('빗금으로 잇기', '⟦" / ".join(menu)⟧', '⟦"아메리카노 / 카페라테 / 바닐라라테 / 콜드브루"⟧', { say: '아메리카노 / 카페라테 / 바닐라라테 / 콜드브루', note: '점 앞의 글자가 풀' }),
        ]),
        ex('숫자는', v(train('prices', [4500, 5000], { plain: true })), [b('잇기', '⟦", ".join(prices)⟧', '⟦!TypeError: sequence item 0: expected str instance, int found⟧', { trains: [train('prices', [4500, 5000], { plain: true, bad: [0] })], note: '0번 칸이 str이 아니라 int' })]),
        ex('태그 만들기', v(train('tags', ['python', '초보', 'fastapi', 'python@2'], { plain: true })), [
          b('정렬', '⟦sorted(tags)⟧', '⟦[\'fastapi\', \'python\', \'python\', \'초보\']⟧', { trains: [train('tags', ['python', '초보', 'fastapi', 'python@2'], { plain: true }), train('', ['fastapi', 'python', 'python@2', '초보'], { plain: true, good: [0, 1, 2, 3] })], note: '영문이 한글보다 앞' }),
          b('잇기', '"#" + ⟦" #".join(sorted(tags))⟧', '⟦"#fastapi #python #python #초보"⟧', { say: '#fastapi #python #python #초보' }),
        ]),
      ],
      exercise: { question: '실습 5 · 쉼표로 적은 태그를 정리하면?', steps: ['`tag_text = "python,초보,fastapi,python"`을 리스트로 바꿔 개수를 출력합니다(`4`).', '`fastapi`가 있는지, `python`이 몇 번 나오는지 출력합니다(`True`, `2`).', '정렬한 뒤 `#fastapi #python #python #초보`로 이어 출력합니다.'] },
    },
    {
      label: '개수와 위치', title: '몇 번 나오고, 몇 번 칸에 있을까요?', aim: 'count()와 index()',
      paragraphs: [
        '`count(값)`은 같은 값이 몇 칸인지, `index(값)`은 그 값이 처음 나오는 **칸 번호**를 돌려줍니다. 없는 값을 `index()`로 찾으면 `ValueError`입니다.',
        '`리스트[번호]`는 번호로 짐을 찾고, `index()`는 짐 이름으로 번호를 찾습니다. 서로 반대 방향의 질문입니다.',
      ],
      takeaway: '`count()`는 없으면 0, `index()`는 없으면 에러입니다.',
      examples: [
        ex('count', v(train('prices', PRICES)), [b('세기', '⟦prices.count(5000)⟧', '⟦2⟧', { trains: [train('prices', PRICES, { good: [1, 3] })], say: '2' })]),
        ex('index', v(train('menu', MENU)), [b('번호 찾기', '⟦menu.index("바닐라라테")⟧', '⟦2⟧', { trains: [train('menu', MENU, { good: [2] })], say: '2' })]),
        ex('없는 값', v(train('menu', MENU)), [
          b('세기', '⟦menu.count("녹차")⟧', '⟦0⟧', { trains: [train('menu', MENU, { dim: [0, 1, 2, 3] })], say: '0', note: '0번 나옴 · 에러 아님' }),
          b('번호 찾기', '⟦menu.index("녹차")⟧', "⟦!ValueError: '녹차' is not in list⟧", { note: '먼저 in으로 확인' }),
        ]),
      ],
    },
  ],
  [
    {
      label: '자물쇠 기차', title: '튜플은 칸마다 자물쇠가 있어요', aim: '튜플을 만들고 꺼내기',
      paragraphs: [
        '튜플은 소괄호 `( )` 안에 값을 쉼표로 나눠 만듭니다. 인덱스, 슬라이싱, `len()`, `in`은 리스트와 같은 규칙입니다.',
        '자물쇠가 채워진 칸은 안을 **볼 수는** 있지만 짐을 **바꿀 수는** 없습니다. 영업시간이나 음료 사이즈처럼 정해진 묶음에 씁니다.',
      ],
      takeaway: '꺼내는 규칙은 리스트와 같고, 자르면 튜플이 나옵니다.',
      examples: [
        ex('영업시간', v(train('hours', ['09:00', '22:00'], { kind: 'tuple' })), [
          b('꺼내기', '⟦hours[0]⟧', '⟦"09:00"⟧', { trains: [train('hours', ['09:00', '22:00'], { kind: 'tuple', good: [0] })], say: '09:00' }),
          b('자료형', '⟦type(hours)⟧', "⟦<class 'tuple'>⟧", { trains: [train('hours', ['09:00', '22:00'], { kind: 'tuple' })], say: "<class 'tuple'>" }),
        ]),
        ex('음료 사이즈', v(train('sizes', ['Tall', 'Grande', 'Venti'], { kind: 'tuple', neg: true })), [
          b('맨 뒤', '⟦sizes[-1]⟧', '⟦"Venti"⟧', { trains: [train('sizes', ['Tall', 'Grande', 'Venti'], { kind: 'tuple', neg: true, good: [2] })], say: 'Venti' }),
          b('잘라내기', '⟦sizes[:2]⟧', "⟦('Tall', 'Grande')⟧", { trains: [train('sizes', ['Tall', 'Grande', 'Venti'], { kind: 'tuple', neg: true, cut: [0, 2], on: [0, 1] })], say: "('Tall', 'Grande')", note: '튜플을 자르면 튜플' }),
          b('있나', '⟦"Grande" in sizes⟧', '⟦True⟧', { trains: [train('sizes', ['Tall', 'Grande', 'Venti'], { kind: 'tuple', neg: true, good: [1] })], say: 'True' }),
        ]),
      ],
    },
    {
      label: '한 칸 튜플', title: '("Tall")은 튜플이 아니에요', aim: '칸이 하나일 때의 쉼표',
      paragraphs: [
        '값이 하나인 튜플은 `("Tall",)`처럼 **값 뒤에 쉼표**를 씁니다. 쉼표가 없으면 괄호로 감싼 문자열일 뿐입니다.',
        '기차 칸을 만드는 것은 괄호가 아니라 칸막이(쉼표)입니다. 칸막이가 없으면 짐이 하나 놓인 것이지 기차가 아닙니다.',
      ],
      takeaway: '튜플을 만드는 것은 괄호가 아니라 쉼표입니다.',
      examples: [
        ex('("Tall")', v(train('one', [], { missing: '?', plain: true, kind: 'tuple' })), [
          b('만들기', 'one = ⟦("Tall")⟧', 'one: ⟦"Tall"⟧', { trains: [word('one', 'Tall')], note: '에러 없음 · 괄호는 계산을 묶는 용도로 읽힘' }),
          b('자료형', '⟦type(one)⟧', "⟦<class 'str'>⟧", { say: "<class 'str'>" }),
          b('길이', '⟦len(one)⟧', '⟦4⟧', { trains: [word('one', 'Tall', { good: [0, 1, 2, 3] })], say: '4', note: '1칸이 아니라 4글자' }),
        ]),
        ex('("Tall",)', v(train('one', [], { missing: '?', plain: true, kind: 'tuple' })), [
          b('만들기', 'one = ⟦("Tall",)⟧', 'one: ⟦1칸 튜플⟧', { trains: [train('one', ['Tall'], { kind: 'tuple', good: [0] })] }),
          b('자료형', '⟦type(one)⟧', "⟦<class 'tuple'>⟧", { say: "<class 'tuple'>" }),
          b('길이', '⟦len(one)⟧', '⟦1⟧', { say: '1' }),
        ]),
      ],
      why: { title: '왜 쉼표가 튜플을 만들까?', items: [
        { head: '괄호는 이미 쓰는 중', text: '`(1 + 2) * 3`처럼 괄호는 계산 순서를 묶습니다. 괄호만으로는 튜플인지 알 수 없습니다.' },
        { head: '쉼표가 칸을 나눔', text: '`"09:00", "22:00"`은 괄호가 없어도 튜플입니다. 읽기 쉽게 괄호를 씁니다.' },
        { head: '리스트는 괜찮음', text: '`["Tall"]`은 대괄호가 리스트 전용이라 쉼표 없이도 1칸 리스트입니다.' },
      ] },
    },
    {
      label: '고치면 에러', title: '바꾸려 하면 파이썬이 막아 줘요', aim: '튜플의 TypeError와 AttributeError',
      paragraphs: [
        '튜플은 **불변**이라 칸에 새 값을 담으면 `TypeError`, `append()`를 부르면 `AttributeError`가 납니다. 바꿔야 하면 새 튜플을 만들어 변수에 다시 담습니다.',
        '조용히 바뀌는 것보다 에러가 나는 편이 실수를 찾기 쉽습니다. 자물쇠는 바뀌면 안 되는 값을 지키는 장치입니다.',
      ],
      takeaway: '`list()`로 바꿔 고친 뒤 `tuple()`로 새 튜플을 만들 수 있습니다.',
      examples: [
        ex('칸 바꾸기', v(train('hours', ['09:00', '22:00'], { kind: 'tuple' })), [b('바꾸기', '⟦hours[0] = "10:00"⟧', "⟦!TypeError: 'tuple' object does not support item assignment⟧", { trains: [train('hours', ['09:00', '22:00'], { kind: 'tuple', bad: [0] })] })]),
        ex('append', v(train('hours', ['09:00', '22:00'], { kind: 'tuple' })), [b('붙이기', '⟦hours.append("23:00")⟧', "⟦!AttributeError: 'tuple' object has no attribute 'append'⟧", { trains: [train('hours', ['09:00', '22:00'], { kind: 'tuple', bad: [0, 1] })], note: '튜플에는 append 버튼이 없음' })]),
        ex('새로 만들기', v(train('hours', ['09:00', '22:00'], { kind: 'tuple' })), [
          b('리스트로', 'temp = ⟦list(hours)⟧', "temp: ⟦['09:00', '22:00']⟧", { trains: [train('hours', ['09:00', '22:00'], { kind: 'tuple' }), train('temp', ['09:00', '22:00'])] }),
          b('고치기', '⟦temp[0] = "10:00"⟧', "temp: ⟦['10:00', '22:00']⟧", { trains: [train('hours', ['09:00', '22:00'], { kind: 'tuple' }), train('temp', ['10:00', '22:00'], { good: [0] })], note: 'hours는 아직 그대로' }),
          b('새 튜플', 'hours = ⟦tuple(temp)⟧', "hours: ⟦('10:00', '22:00')⟧", { trains: [train('hours', ['10:00', '22:00'], { kind: 'tuple', good: [0, 1] }), train('temp', ['10:00', '22:00'])], note: '이름표가 새 튜플을 가리킴' }),
        ]),
      ],
    },
    {
      label: '풀어 담기', title: '칸 수만큼 이름을 적어 한 번에 나눠요', aim: '튜플 풀기(언패킹)',
      paragraphs: [
        '**언패킹**(unpacking)은 `a, b = 튜플`처럼 꾸러미의 값을 여러 변수에 차례로 나눠 담는 문법입니다. 왼쪽 변수의 개수와 오른쪽 칸 수가 같아야 합니다.',
        '두 칸짜리 짐을 풀며 이름표 붙은 상자 두 개에 하나씩 옮겨 담는 것과 같습니다. 상자가 모자라거나 남으면 `ValueError`입니다.',
      ],
      takeaway: '쉼표로 늘어놓은 변수는 튜플을 풀어 담는 중입니다.',
      examples: [
        ex('영업시간', { ...v(train('hours', ['09:00', '22:00'], { kind: 'tuple' })), boxes: [{ name: 'open_time', value: '?', ghost: true }, { name: 'close_time', value: '?', ghost: true }] }, [
          b('풀어 담기', '⟦open_time, close_time⟧ = hours', 'open_time: ⟦"09:00"⟧ · close_time: ⟦"22:00"⟧', { trains: [train('hours', ['09:00', '22:00'], { kind: 'tuple', good: [0, 1] })], boxes: [{ name: 'open_time', value: '09:00', on: true }, { name: 'close_time', value: '22:00', on: true }], note: '앞 칸부터 차례로 · 튜플은 그대로' }),
          b('출력', 'f"영업시간: ⟦{open_time}⟧ ~ ⟦{close_time}⟧"', '영업시간: ⟦09:00⟧ ~ ⟦22:00⟧', { say: '영업시간: 09:00 ~ 22:00' }),
        ]),
        ex('상자가 모자라면', { ...v(train('sizes', ['Tall', 'Grande', 'Venti'], { kind: 'tuple' })), boxes: [{ name: 'a', value: '?', ghost: true }, { name: 'b', value: '?', ghost: true }] }, [b('풀어 담기', '⟦a, b = sizes⟧', '⟦!ValueError: too many values to unpack (expected 2)⟧', { trains: [train('sizes', ['Tall', 'Grande', 'Venti'], { kind: 'tuple', bad: [2] })], note: '3칸인데 상자는 2개' })]),
        ex('상자가 남으면', { ...v(train('hours', ['09:00', '22:00'], { kind: 'tuple' })), boxes: ['a', 'b', 'c'].map(name => ({ name, value: '?', ghost: true })) }, [b('풀어 담기', '⟦a, b, c = hours⟧', '⟦!ValueError: not enough values to unpack (expected 3, got 2)⟧', { trains: [train('hours', ['09:00', '22:00'], { kind: 'tuple', missing: '2' })], note: '2칸인데 상자는 3개' })]),
        ex('이름만 바꾸면', { ...v(train('store', ['누리 카페', '09:00', '22:00'], { kind: 'tuple' })), boxes: [{ name: 'name', value: '?', ghost: true }] }, [
          b('풀어 담기', '⟦name, open_time, close_time⟧ = store', 'name: ⟦"누리 카페"⟧ · …', { trains: [train('store', ['누리 카페', '09:00', '22:00'], { kind: 'tuple', good: [0] })], boxes: [{ name: 'name', value: '누리 카페', on: true }] }),
          b('변수 바꾸기', 'name = ⟦"다른 카페"⟧', 'name: ⟦"다른 카페"⟧', { trains: [train('store', ['누리 카페', '09:00', '22:00'], { kind: 'tuple' })], boxes: [{ name: 'name', value: '다른 카페', on: true }], note: '상자의 값만 바뀜 · store[0]은 누리 카페' }),
        ]),
      ],
      exercise: { question: '실습 6 · 가게 정보를 풀어 볼까요?', steps: ['`store = ("누리 카페", "09:00", "22:00")`을 `name`, `open_time`, `close_time`으로 풀어 `누리 카페 영업시간: 09:00 ~ 22:00`을 출력합니다.', '`store`의 칸 수를 출력합니다(`3`).', '새 셀에서 `store[0] = "다른 카페"`를 실행하고 맨 아래 줄을 읽습니다.', '`name`에 다른 이름을 담으면 `store[0]`도 바뀌는지 예상하고 확인합니다.'] },
    },
    {
      label: '골라 쓰기', title: '나중에 바꿀 목록인지 먼저 물어요', aim: '리스트와 튜플 고르기',
      paragraphs: [
        '칸 수나 칸의 값을 **나중에 바꿔야 하면** 리스트, 정해진 한 묶음을 건네고 풀어 쓰면 튜플을 씁니다. 문법이 정해 주는 것이 아니라 자료의 쓰임을 보고 정합니다.',
        '갈림길 이정표에 “나중에 바꾸나요?”라고 적혀 있다고 생각합니다. 상황을 고르고 어느 길인지 먼저 말해 보세요.',
      ],
      takeaway: '바꾸며 관리하면 리스트, 정해진 한 묶음이면 튜플입니다.',
      picture: 'choose',
    },
  ],
  [
    {
      label: '실습 안내', title: '지출 여러 건을 네 단계로 묶어요', aim: '오늘 완성할 지출 목록 미리 보기',
      paragraphs: [
        '한 건은 `(분류, 항목, 금액)` 튜플로, 여러 건은 `expenses` 리스트로 묶습니다. 그다음 지출을 추가하고, 한 건을 바꾸고, 꺼냅니다.',
        '단계를 하나씩 눌러 질문, 쓰는 도구, 끝나면 보는 결과를 확인하세요. 코드는 노트북에서 직접 씁니다.',
      ],
      takeaway: '한 건 묶기 → 여러 건 담기 → 추가·교체 → 꺼내고 복원.', picture: 'guide',
    },
    {
      label: '한 건 묶기', title: '지출 한 건은 세 칸짜리 튜플이에요', aim: '(분류, 항목, 금액)으로 묶고 풀기',
      paragraphs: [
        '분류·항목·금액은 항상 함께 다니는 한 건의 자료입니다. **칸의 순서를 약속**해 튜플 하나로 묶으면 `expense` 하나로 건넬 수 있습니다.',
        '영수증 한 장에 분류, 가게, 금액이 같은 자리에 적힌 것과 같습니다. 자리가 정해져 있어 풀어 읽을 때 헷갈리지 않습니다.',
      ],
      takeaway: '모든 지출을 `(분류, 항목, 금액)` 순서로 묶습니다.',
      examples: [ex('누리 카페', { ...v({ names: ['expense'], kind: 'tuple', cars: cars(['식비', '누리 카페', 14000]) }), boxes: ['category', 'item', 'amount'].map(name => ({ name, value: '?', ghost: true })) }, [
        b('풀어 담기', '⟦category, item, amount⟧ = expense', '⟦"식비"⟧ · ⟦"누리 카페"⟧ · ⟦14000⟧', { trains: [{ names: ['expense'], kind: 'tuple', cars: cars(['식비', '누리 카페', 14000]), good: [0, 1, 2] }], boxes: [{ name: 'category', value: '식비', on: true }, { name: 'item', value: '누리 카페', on: true }, { name: 'amount', value: '14000', on: true }], note: '세 칸 → 상자 세 개' }),
        b('출력', 'f"⟦{category}⟧ / ⟦{item}⟧ / ⟦{amount}⟧원"', '⟦식비⟧ / ⟦누리 카페⟧ / ⟦14000⟧원', { say: '식비 / 누리 카페 / 14000원' }),
      ])],
    },
    {
      label: '여러 건 담기', title: '리스트의 한 칸이 지출 한 건이에요', aim: '튜플을 담은 리스트 읽기',
      paragraphs: [
        '리스트의 값으로 튜플을 담을 수 있습니다. `expenses[0]`은 첫 **한 건 전체**(튜플)이고, `expenses[0][2]`는 그 한 건의 2번 칸인 금액입니다.',
        '지출 기록장에서 먼저 줄을 고르고, 그 줄에서 칸을 고르는 것과 같습니다. 대괄호를 왼쪽부터 하나씩 읽습니다.',
      ],
      takeaway: '첫 대괄호는 몇 번째 지출, 둘째 대괄호는 그 안의 몇 번째 칸입니다.',
      examples: [
        ex('몇 건', v(ledger('expenses', EXPENSES)), [b('건수', '⟦len(expenses)⟧', '⟦3⟧', { trains: [ledger('expenses', EXPENSES, { good: [0, 1, 2] })], say: '지출 3건', note: '9칸이 아니라 튜플 3개' })]),
        ex('첫 지출의 금액', v(ledger('expenses', EXPENSES)), [
          b('한 건 고르기', '⟦expenses[0]⟧[2]', "⟦('식비', '누리 카페', 14000)⟧[2]", { trains: [ledger('expenses', EXPENSES, { on: [0] })], note: '첫 대괄호 → 튜플 하나' }),
          b('칸 고르기', "⟦('식비', '누리 카페', 14000)[2]⟧", '⟦14000⟧', { trains: [ledger('expenses', EXPENSES, { on: [0], cell: [0, 2] })], say: '14000', note: '둘째 대괄호 → 금액 칸' }),
        ]),
        ex('마지막 지출의 항목', v(ledger('expenses', EXPENSES)), [
          b('한 건 고르기', '⟦expenses[-1]⟧[1]', "⟦('식비', '점심', 9000)⟧[1]", { trains: [ledger('expenses', EXPENSES, { on: [2] })] }),
          b('칸 고르기', "⟦('식비', '점심', 9000)[1]⟧", '⟦"점심"⟧', { trains: [ledger('expenses', EXPENSES, { on: [2], cell: [2, 1] })], say: '점심' }),
        ]),
      ],
    },
    {
      label: '추가하기', title: '새 지출은 튜플 하나로 붙여요', aim: 'append()로 한 건 추가하기',
      paragraphs: [
        '`append()`는 값을 **하나만** 받습니다. 지출 한 건을 추가할 때는 `append(("식비", "간식", 3000))`처럼 튜플로 묶어 괄호가 두 겹이 됩니다.',
        '바깥 괄호는 메서드를 부르는 괄호, 안쪽 괄호는 한 건을 묶은 튜플입니다. 기차에 칸을 하나 붙이려면 짐도 한 묶음이어야 합니다.',
      ],
      takeaway: '추가 셀을 다시 실행하면 같은 지출이 한 번 더 담깁니다.',
      examples: [
        ex('간식 추가', v(ledger('expenses', EXPENSES)), [b('한 건 붙이기', 'expenses.⟦append(("식비", "간식", 3000))⟧', 'expenses: ⟦4건⟧', { trains: [ledger('expenses', [...EXPENSES, SNACK], { good: [3] })], say: ['지출 4건', "('식비', '간식', 3000)"] })]),
        ex('괄호 한 겹', v(ledger('expenses', EXPENSES)), [b('붙이기', 'expenses.⟦append("식비", "간식", 3000)⟧', '⟦!TypeError: list.append() takes exactly one argument (3 given)⟧', { note: '값 하나를 받는데 세 개를 줌' })]),
        ex('셀을 두 번 실행', v(ledger('expenses', EXPENSES)), [
          b('첫 실행', 'expenses.⟦append(("식비", "간식", 3000))⟧', 'expenses: ⟦4건⟧', { trains: [ledger('expenses', [...EXPENSES, SNACK], { good: [3] })], say: '지출 4건' }),
          b('다시 실행', 'expenses.⟦append(("식비", "간식", 3000))⟧', 'expenses: ⟦5건⟧', { trains: [ledger('expenses', [...EXPENSES, SNACK, SNACK], { bad: [4], good: [3] })], say: '지출 5건', note: '중복 · 준비 셀부터 다시 실행해 되돌림' }),
        ]),
      ],
    },
    {
      label: '한 건 교체', title: '튜플 한 칸 대신 한 건을 통째로 바꿔요', aim: '버스 금액 1,500원을 1,700원으로',
      paragraphs: [
        '리스트의 칸은 바꿀 수 있지만 그 안의 튜플은 바꿀 수 없습니다. 그래서 `expenses[1] = 새 튜플`은 되고, `expenses[1][2] = 1700`은 `TypeError`입니다.',
        '기록장에서 한 줄을 고칠 때 숫자만 덧쓰지 않고, 새로 쓴 줄로 바꿔 끼우는 것과 같습니다.',
      ],
      takeaway: '한 건을 고칠 때는 새 튜플을 만들어 그 칸에 넣습니다.',
      examples: [
        ex('한 건을 교체', v(ledger('expenses', EXPENSES)), [
          b('칸 고르기', '⟦expenses[1]⟧ = ("교통비", "버스", 1700)', '⟦1번 지출⟧ = ("교통비", "버스", 1700)', { trains: [ledger('expenses', EXPENSES, { on: [1] })] }),
          b('새 튜플 넣기', 'expenses[1] = ⟦("교통비", "버스", 1700)⟧', "expenses[1]: ⟦('교통비', '버스', 1700)⟧", { trains: [ledger('expenses', [EXPENSES[0], ['교통비', '버스', 1700], EXPENSES[2]], { good: [1] })], note: '리스트의 칸을 바꾼 것' }),
        ]),
        ex('금액 칸만', v(ledger('expenses', EXPENSES)), [
          b('바꾸기', '⟦expenses[1][2] = 1700⟧', "⟦!TypeError: 'tuple' object does not support item assignment⟧", { trains: [ledger('expenses', EXPENSES, { bad: [1], cell: [1, 2] })], note: '튜플의 칸에는 자물쇠가 있음' }),
        ]),
      ],
    },
    {
      label: '꺼내고 복원', title: '마지막 지출을 꺼내고 식비를 예상해요', aim: 'pop()으로 되돌리고 손으로 합계 예상하기',
      paragraphs: [
        '`removed = expenses.pop()`은 마지막 한 건을 목록에서 빼고 그 튜플을 돌려줍니다. 추가했던 간식을 꺼내면 기본 3건으로 돌아옵니다.',
        '기본 3건에서 식비는 몇 건이고 합계는 얼마일까요? 아직 코드로 고르지 않고 **눈으로 읽어** 종이에 적습니다. 한 건씩 꺼내 고르는 일은 강의 06의 반복문이 합니다.',
      ],
      takeaway: '식비 2건, 23,000원. 다음 강의에서 코드로 확인할 값입니다.',
      examples: [ex('4건에서', removedStart, [
        b('마지막 꺼내기', 'removed = ⟦expenses.pop()⟧', "removed: ⟦('식비', '간식', 3000)⟧", { trains: [ledger('expenses', EXPENSES)], hand: "('식비', '간식', 3000)" }),
        b('남은 건수', '⟦len(expenses)⟧', '⟦3⟧', { say: '남은 지출 3건', note: '기본 3건으로 복원' }),
        b('식비 찾기', '⟦눈으로 읽기⟧ · 분류 칸이 식비', '⟦2건⟧', { trains: [ledger('expenses', EXPENSES, { good: [0, 2], dim: [1] })], note: '0번과 2번 · 아직 코드로 고르지 않음' }),
        b('합계 예상', '⟦14000 + 9000⟧', '⟦23000⟧', { note: '강의 06에서 반복문으로 같은 값을 구함' }),
      ])],
    },
    {
      label: '이름표 두 개 (선택)', title: '이름을 하나 더 붙이면 복사될까요?', aim: '같은 리스트와 사본 구분하기',
      paragraphs: [
        '`my_view = menu`는 리스트를 복사하지 않습니다. 두 변수가 **같은 리스트**를 가리키므로 한쪽에서 바꾸면 다른 쪽에서도 바뀐 값이 보입니다. 사본은 `copy()`나 `sorted()`로 만듭니다.',
        '기차를 한 대 더 만든 것이 아니라 같은 기차에 이름표를 하나 더 붙인 것입니다. 내 화면만 정렬하려다 가게 메뉴판까지 바뀝니다.',
      ],
      takeaway: '원본을 지켜야 하면 `menu.copy()`나 `sorted(menu)`를 씁니다.',
      examples: [
        ex('my_view = menu', v(train('menu', MENU, { plain: true })), [
          b('이름 붙이기', 'my_view = ⟦menu⟧', 'my_view: ⟦menu와 같은 기차⟧', { trains: [train(['menu', 'my_view'], MENU, { plain: true })], note: '기차는 1대, 이름표가 2개' }),
          b('정렬', '⟦my_view.sort()⟧', '⟦menu도 바뀜⟧', { trains: [train(['menu', 'my_view'], view, { plain: true, bad: [0, 1, 2] })], note: '가게 메뉴판까지 가나다순' }),
        ]),
        ex('menu.copy()', v(train('menu', MENU, { plain: true })), [
          b('복사', 'my_view = ⟦menu.copy()⟧', 'my_view: ⟦새 기차⟧', { trains: [train('menu', MENU, { plain: true }), train('my_view', MENU, { plain: true })], note: '기차가 2대' }),
          b('정렬', '⟦my_view.sort()⟧', 'my_view: ⟦가나다순⟧', { trains: [train('menu', MENU, { plain: true }), train('my_view', view, { plain: true, good: [0, 1, 2, 3] })], note: 'menu는 그대로' }),
        ]),
        ex('sorted(menu)', v(train('menu', MENU, { plain: true })), [b('정렬된 사본', 'my_view = ⟦sorted(menu)⟧', 'my_view: ⟦가나다순⟧', { trains: [train('menu', MENU, { plain: true }), train('my_view', view, { plain: true, good: [0, 1, 2, 3] })], note: '한 줄로 사본과 정렬' })]),
      ],
    },
    {
      label: '0번 메뉴 (선택)', title: '0번을 고르면 왜 콜드브루가 나올까요?', aim: '사람의 번호를 검사하고 바꾸기',
      paragraphs: [
        '사람은 1번부터, 파이썬은 0번부터 셉니다. 그래서 `menu[no - 1]`로 꺼냅니다. `no`가 0이면 `menu[-1]`이 되어 **에러 없이** 맨 뒤 메뉴가 나옵니다.',
        '강의 04의 입구 검사처럼 1보다 작거나 메뉴 수보다 큰 번호를 먼저 막습니다. 기준을 `4` 대신 `len(menu)`로 쓰면 메뉴가 늘어도 고치지 않아도 됩니다.',
      ],
      takeaway: '번호는 `if no < 1 or no > len(menu):`로 먼저 검사합니다.',
      examples: [numberPick(1), numberPick(4), numberPick(5), numberPick(0), numberPick(0, true)],
    },
    {
      label: 'AI와 확인하기', title: 'AI에게 목록의 모양부터 알려 줘요', aim: '정답 대신 질문을 받는 프롬프트',
      paragraphs: [
        '지출 목록의 **칸 순서와 규칙**을 알려 주지 않으면 AI가 다른 모양의 자료와 아직 배우지 않은 문법으로 코드를 만듭니다.',
        '스위치를 하나씩 켜 보세요. 자료의 모양, 할 일, 정답 대신 질문, 바꿔 볼 상황을 넣을 때마다 답이 달라집니다. 답은 미리 만든 예시이며 실제 AI를 부르지 않습니다.',
      ],
      takeaway: '자료의 모양을 먼저 주고, 정답 대신 예상할 질문을 요청합니다.', picture: 'prompt',
    },
    {
      label: '다시 보기', title: '리스트와 튜플 흐름을 다시 봐요', aim: '강의 05 정리와 강의 06 예고',
      paragraphs: [
        '이름 하나에 값 여러 개를 담고, 번호로 꺼내고, 붙이고 떼고, 묻고 계산했습니다. 바뀌면 안 되는 한 묶음은 튜플로 만들었습니다.',
        '식비 2건, 23,000원을 눈으로 찾았습니다. 지출이 300건이면 어떻게 할까요? 강의 06에서 `expenses`를 한 건씩 꺼내 검사하는 **반복문**을 배웁니다.',
      ],
      takeaway: '한 건은 튜플, 여러 건은 리스트. 다음은 한 건씩 꺼내는 반복문입니다.', picture: 'flow',
    },
  ],
]

/* 5-5 · 골라 쓰기 */
export const choices = [
  { label: '장바구니', list: true, why: '담고 빼며 칸 수가 바뀜', code: 'cart = ["아메리카노", "카페라테"]' },
  { label: '영업시간', list: false, why: '여는 시간과 닫는 시간, 정해진 두 칸', code: 'hours = ("09:00", "22:00")' },
  { label: '대기 명단', list: true, why: '손님이 오고 나감', code: 'waiting = ["김", "이", "박"]' },
  { label: '지출 한 건', list: false, why: '분류·항목·금액, 정해진 한 묶음', code: 'expense = ("식비", "누리 카페", 14000)' },
  { label: '지출 여러 건', list: true, why: '지출이 계속 추가됨', code: 'expenses = [expense, …]' },
] as const

/* ---------------------------------------------------------------- help */

export const stuck: readonly (readonly HelpItem[])[] = [
  [
    { q: 'SyntaxError: Perhaps you forgot a comma?', at: [1, 4], steps: ['값과 값 사이에 쉼표가 있는지 봅니다.', '`^`가 가리키는 두 값 사이에 쉼표를 넣습니다.'] },
    { q: "SyntaxError: '[' was never closed", at: [1, 2], steps: ['여는 대괄호 `[`에 짝이 되는 `]`가 있는지 봅니다.', '줄을 나눠 썼다면 맨 마지막 줄에 `]`를 씁니다.'] },
    { q: '(에러 없이) 가격 개수가 두 배예요', at: [2], steps: ['`4,500`처럼 천 단위 쉼표를 썼는지 봅니다. 파이썬은 `4`와 `500` 두 값으로 읽습니다.', '코드에는 `4500`처럼 쉼표 없이 씁니다.'] },
    { q: '(에러 없이) 메뉴 두 개가 하나로 붙었어요', at: [4], steps: ['문자열 사이에 쉼표가 빠졌는지 봅니다.', '`len()`으로 개수를 확인합니다.'] },
  ],
  [
    { q: 'IndexError: list index out of range', at: [0, 1], steps: ['`len()`으로 칸 수를 확인합니다.', '번호가 0부터 `칸 수 - 1` 사이인지 봅니다.'] },
    { q: 'TypeError: list indices must be integers or slices, not str', at: [0], steps: ['대괄호 안에 `"0"`처럼 문자열을 넣었는지 봅니다.', '`input()`으로 받은 번호는 `int()`로 바꿔 씁니다.'] },
    { q: '(에러 없이) 마지막 칸이 빠졌어요', at: [2, 3], steps: ['슬라이싱의 끝 번호는 포함되지 않습니다.', '끝까지 필요하면 끝 번호를 비워 `[2:]`로 씁니다.'] },
    { q: '(에러 없이) 1페이지에 글6부터 나와요', at: [4], steps: ['시작 번호를 `page * 5`로 계산했는지 봅니다.', '1페이지는 0번부터이므로 `(page - 1) * 5`입니다.'] },
  ],
  [
    { q: 'IndexError: list assignment index out of range', at: [0], steps: ['없는 칸 번호에 값을 담았는지 봅니다.', '새 칸은 `append()`로 붙입니다.'] },
    { q: 'ValueError: list.remove(x): x not in list', at: [2, 3], steps: ['빼려는 값의 철자와 공백이 칸의 값과 똑같은지 봅니다.', '`if item in cart:`로 먼저 확인합니다.'] },
    { q: "AttributeError: 'NoneType' object has no attribute 'append'", at: [4], steps: ['에러가 난 줄보다 **위쪽**에서 `cart = cart.append(…)`처럼 다시 담은 줄을 찾습니다.', '`cart =`를 지우고, 리스트를 만드는 셀부터 다시 실행합니다.'] },
    { q: '실행할 때마다 명단이 길어져요', at: [1, 5], steps: ['`append` 줄이 든 셀만 다시 실행했는지 봅니다. 커널은 바뀐 리스트를 기억합니다.', '초기 명단을 만드는 줄부터 다시 실행합니다.'] },
  ],
  [
    { q: '(에러 없이) 있는데 False가 나와요', at: [0], steps: ['앞뒤 공백이나 대소문자가 다른지 봅니다.', '입력값은 `strip()`으로 다듬은 뒤 묻습니다.'] },
    { q: "TypeError: unsupported operand type(s) for +: 'int' and 'str'", at: [1, 2], steps: ['`sum()`에 넣은 리스트에 `"4500"` 같은 문자열이 있는지 봅니다.', '숫자로 바꿔 담습니다.'] },
    { q: 'ValueError: max() iterable argument is empty', at: [3], steps: ['리스트가 비어 있는지 봅니다.', '`if not 리스트:`로 먼저 막습니다.'] },
    { q: '(에러 없이) 정렬했더니 None이에요', at: [4], steps: ['`prices = prices.sort()`로 썼는지 봅니다.', '`prices.sort()`만 쓰거나 `새이름 = sorted(prices)`로 씁니다.'] },
    { q: 'TypeError: sequence item 0: expected str instance, int found', at: [5], steps: ['`join()`에 숫자 리스트를 넣었는지 봅니다.', '문자열 조각만 이을 수 있습니다.'] },
    { q: "ValueError: '녹차' is not in list", at: [6], steps: ['`index()`로 없는 값을 찾았는지 봅니다.', '먼저 `in`으로 확인합니다.'] },
  ],
  [
    { q: '(에러 없이) len이 1이 아니라 글자 수예요', at: [1], steps: ['칸이 하나인 튜플에 쉼표가 있는지 봅니다.', '`("Tall",)`처럼 값 뒤에 쉼표를 붙입니다.'] },
    { q: "TypeError: 'tuple' object does not support item assignment", at: [2], steps: ['튜플의 칸에 값을 담으려 했는지 봅니다.', '새 튜플을 만들어 변수에 다시 담습니다.'] },
    { q: 'ValueError: too many values to unpack', at: [3], steps: ['튜플의 칸 수를 `len()`으로 확인합니다.', '왼쪽 변수의 개수를 칸 수에 맞춥니다.'] },
  ],
  [
    { q: 'TypeError: list.append() takes exactly one argument (3 given)', at: [3], steps: ['`append()` 안에 값 세 개를 그대로 넣었는지 봅니다.', '`append((분류, 항목, 금액))`처럼 튜플로 한 번 더 감쌉니다.'] },
    { q: '실행할 때마다 지출이 늘어나요', at: [3, 5], steps: ['추가 셀을 여러 번 실행했는지 봅니다.', '`expenses`를 만드는 준비 셀부터 다시 실행해 3건으로 되돌립니다.'] },
    { q: "TypeError: 'tuple' object does not support item assignment", at: [4], steps: ['`expenses[1][2] = …`처럼 튜플의 칸을 바꾸려 했는지 봅니다.', '`expenses[1] = (…)`로 한 건을 통째로 교체합니다.'] },
    { q: '(에러 없이) 원본 메뉴 순서까지 바뀌었어요', at: [6], steps: ['`my_view = menu`로 이름표만 하나 더 붙였는지 봅니다.', '`menu.copy()`나 `sorted(menu)`로 사본을 만듭니다.'] },
    { q: '(에러 없이) 0번이 맨 뒤 메뉴예요', at: [7], steps: ['`menu[no - 1]`이 `menu[-1]`이 되었는지 봅니다.', '꺼내기 전에 번호 범위를 검사합니다.'] },
  ],
]

export const deeper: readonly (readonly HelpItem[])[] = [
  [
    { q: '값이 많으면 한 줄에 다 써야 하나요?', at: [1], steps: ['대괄호 안에서는 줄을 바꿔도 됩니다. 한 줄에 값 하나씩 쓰면 읽기 쉽습니다.', '마지막 값 뒤에 쉼표를 하나 더 써도 됩니다.'] },
    { q: '문자열과 숫자를 섞어 담아도 되나요?', at: [1], steps: ['됩니다. 다만 `sum()`이나 정렬처럼 같은 종류를 기대하는 계산에서 에러가 납니다.', '한 리스트에는 같은 뜻의 값을 모읍니다.'] },
  ],
  [
    { q: '꺼낸 값을 바꾸면 리스트도 바뀌나요?', at: [0], steps: ['`first = menu[0]` 뒤에 `first = "녹차"`로 바꿔도 `menu[0]`은 그대로입니다.', '리스트의 칸을 바꾸려면 `menu[0] = "녹차"`로 씁니다(5-3).'] },
  ],
  [
    { q: '리스트를 한 번에 비우려면?', at: [2], steps: ['``cart.clear()``를 쓰면 같은 리스트의 칸을 모두 비웁니다.', '`cart = []`는 새 빈 리스트에 이름표를 옮겨 붙입니다. 둘의 차이는 함수 강의에서 다시 봅니다.'] },
  ],
  [
    { q: '리스트끼리 더할 수 있나요?', at: [2], steps: ['`[1, 2] + [3]`은 새 리스트 `[1, 2, 3]`을 만듭니다.', '`cart + "라떼"`처럼 문자열을 더하면 `TypeError: can only concatenate list (not "str") to list`입니다.'] },
    { q: 'CSV 파일도 split(",")으로 읽나요?', at: [5], steps: ['값 안에 쉼표나 따옴표가 있으면 잘못 잘립니다.', '파일은 뒤 강의에서 배우는 전용 도구로 읽습니다.'] },
  ],
  [
    { q: '두 변수의 값을 서로 바꾸려면?', at: [3], steps: ['``a, b = b, a`` 한 줄이면 됩니다.', '오른쪽 `b, a`가 먼저 튜플로 묶이고, 왼쪽 변수에 차례로 풀립니다.'] },
    { q: '리스트도 풀어 담을 수 있나요?', at: [3], steps: ['`first, second = ["아메리카노", "카페라테"]`도 됩니다.', '칸 수만 맞으면 됩니다.'] },
  ],
  [
    { q: '날짜는 왜 안 넣나요?', at: [1], steps: ['칸이 많아지면 몇 번 칸이 무엇인지 외우기 어렵습니다.', '강의 07의 딕셔너리에서 칸에 이름을 붙여 날짜까지 담습니다.'] },
  ],
]
