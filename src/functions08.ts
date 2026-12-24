import type { Box } from './pictures05'
import type { Fields } from './pictures07'
import type { Blank, CardView, Copy, Crew, FnBeat, FnExample, FnView } from './pictures08'
import { show, train } from './lists05'
import { board, EXP, lockers, PRICE, pyDict, SNACK } from './dicts07'

/* Lecture 08 · 함수, the examples. Examples are data: the kitchen at the start and what each press
   changes. Calls are written by small functions that run the same rule, so the values cannot
   drift from the code. The scene texts and help are in scenes08.ts. Outputs and error texts were
   run with Python 3.13 (docs/chapters/chapter-08.md). */

/* ---------------------------------------------------------------- builders */

const b = (act: string, from: string, to: string, more: Partial<Omit<FnBeat, 'act' | 'from' | 'to'>> = {}): FnBeat => ({ act, from, to, ...more })
const ex = (label: string, start: FnView, beats: readonly FnBeat[]): FnExample => ({ label, start, beats })
export const box = (name: string, value: string | number, on = false): Box => ({ name, value: String(value), on, ghost: value === '?' })
export const num = (text: string) => ({ kind: 'value', text }) as const
export const NONE = { kind: 'none', text: 'None' } as const
export const fill = (blanks: readonly Blank[], ...values: readonly (string | undefined)[]): Blank[] => blanks.map((blank, index) => ({ ...blank, value: values[index], state: values[index] === undefined ? undefined : 'on' }))
const priceOf = (name: string) => Number(PRICE.find(([key]) => key === name)![1])
const sum = (values: readonly number[]) => values.reduce((all, value) => all + value, 0)
export const plain = (names: readonly string[]) => names.map((name, index) => names.indexOf(name) < index ? `${name}@${index}` : name)

export const LUNCH = ['아메리카노', '카페라테', '아메리카노'] as const
export const DINNER = ['콜드브루', '바닐라라테'] as const
export const four = (list: string, vat = false) => ['total = 0', `for item in ${list}:`, '  total += menu[item]', vat ? 'print(total + total // 10)' : 'print(total)']

export const TOTAL: CardView = { name: 'calc_total', blanks: [{ name: 'items' }], body: ['total = 0', 'for item in items:', '  total += menu[item]', 'return total'] }
export const GREET: CardView = { name: 'greet', body: ['print("어서 오세요, 누리 카페입니다")', 'print("주문하시겠어요?")'], noWindow: true }
const HELLO = ['어서 오세요, 누리 카페입니다', '주문하시겠어요?']
export const ORDER1: CardView = { name: 'order', blanks: [{ name: 'menu_name' }], body: ['print(f"{menu_name} 한 잔 주문 받았습니다")'], noWindow: true }
export const ORDER2: CardView = { name: 'order', blanks: [{ name: 'menu_name' }, { name: 'qty' }], body: ['print(f"{menu_name} {qty}잔 주문 받았습니다")'], noWindow: true }
export const ORDER_ONE: CardView = { ...ORDER2, blanks: [{ name: 'menu_name' }, { name: 'qty', preset: '1' }] }
export const SPLIT: CardView = { name: 'split_bill', blanks: [{ name: 'amount' }, { name: 'people' }], body: ['per_person = amount // people', 'left = amount % people', 'return per_person, left'] }
export const VAT: CardView = { name: 'add_vat', blanks: [{ name: 'price' }], body: ['return price + price // 10'] }

/* ---------------------------------------------------------------- 8-1 */

const copyBoth = (lunchVat = false, dinnerVat = false): Copy[] => [
  { title: '점심', lines: four('lunch', lunchVat), out: '' }, { title: '저녁', lines: four('dinner', dinnerVat), out: '' },
]
const written = (state: readonly Partial<Copy>[], base = copyBoth()): Copy[] => base.map((slip, index) => ({ ...slip, ...state[index] }))
export const twice = [
  ex('복사해서 쓰기', { copies: copyBoth().slice(0, 1) }, [
    b('점심 합계', '⟦for item in lunch: …⟧', '⟦14000⟧', { copies: written([{ out: '14000', state: 'on' }]).slice(0, 1), note: '강의 06의 모으기 네 줄' }),
    b('저녁은 복사해서', '⟦for item in dinner: …⟧', '⟦10500⟧', { copies: written([{ out: '14000' }, { out: '10500', state: 'on' }]), note: '이름 하나만 바꾼 같은 네 줄' }),
    b('아침과 야간까지', '⟦네 줄 × 네 번⟧', '⟦열여섯 줄⟧', { copies: [['아침', 'morning'], ['점심', 'lunch'], ['저녁', 'dinner'], ['야간', 'night']].map(([title, list]) => ({ title, lines: four(list), state: 'on' as const })), note: '주문이 늘 때마다 또 복사' }),
  ]),
  ex('부가세를 더해 달라면', { copies: written([{ out: '14000' }, { out: '10500' }]) }, [
    b('점심 고치기', 'print(⟦total + total // 10⟧)', '⟦15400⟧', { copies: written([{ out: '15400', state: 'good', mark: 3 }, { out: '10500' }], copyBoth(true)), note: '14,000원에 10%를 더함' }),
    b('저녁을 잊으면', 'print(⟦total⟧)', '⟦10500⟧', { copies: written([{ out: '15400', state: 'good' }, { out: '10500', state: 'bad', mark: 3 }], copyBoth(true)), note: '고치지 않아 11,550원이 아님 · 에러 없음' }),
  ]),
  ex('이름으로 부르면', { card: TOTAL, boxes: [box('lunch_total', '?'), box('dinner_total', '?')] }, [
    b('점심 부르기', 'lunch_total = ⟦calc_total(lunch)⟧', 'lunch_total: ⟦14000⟧', { card: { call: 'calc_total(lunch)', blanks: fill(TOTAL.blanks!, 'lunch'), give: num('14000') }, boxes: [box('lunch_total', 14000, true), box('dinner_total', '?')], note: '네 줄은 카드에 한 번만 적혀 있음' }),
    b('저녁 부르기', 'dinner_total = ⟦calc_total(dinner)⟧', 'dinner_total: ⟦10500⟧', { card: { call: 'calc_total(dinner)', blanks: fill(TOTAL.blanks!, 'dinner'), give: num('10500') }, boxes: [box('lunch_total', 14000), box('dinner_total', 10500, true)], note: '규칙이 바뀌면 카드 한 장만 고침' }),
  ]),
]

/** Calling calc_total step by step: fill the blank, go round, hand the total over. */
const callTotal = (list: string, items: readonly string[], target: string, others: readonly Box[] = []): FnBeat[] => {
  let total = 0
  const cars = plain(items)
  const outside = (value: string | number, on = false) => [...others, box(target, value, on)]
  return [
    b(`${list} 넣어 부르기`, `calc_total(⟦${list}⟧)`, `items: ⟦${list}⟧`, { trains: [train(list, cars)], card: { call: `calc_total(${list})`, blanks: fill(TOTAL.blanks!, list), at: 0, memo: [box('total', 0, true)] }, boxes: outside('?'), note: '빈칸을 채우고 첫 줄부터 실행' }),
    ...items.map((item, index) => { total += priceOf(item); return b(`${index + 1}바퀴`, `total += ⟦menu["${item}"]⟧`, `total: ⟦${total}⟧`, { trains: [train(list, cars, { walk: index })], card: { at: 2, memo: [box('total', total, true)] } }) }),
    b('돌려받기', `${target} = ⟦calc_total(${list})⟧`, `${target}: ⟦${total}⟧`, { trains: [train(list, cars)], card: { at: 3, give: num(String(total)) }, boxes: outside(total, true), note: '부른 자리가 이 값으로 바뀜' }),
  ]
}
export const whatIs = [
  ex('만들고 부르기', { trains: [train('lunch', plain(LUNCH))], card: { ...TOTAL, state: 'draft' }, boxes: [box('lunch_total', '?')] }, [
    b('카드 만들기', '⟦def calc_total(items):⟧ …', '⟦출력 없음⟧', { card: { state: 'pinned' }, note: '벽에 붙여 두기만 함 · 고장이 아님' }),
    ...callTotal('lunch', LUNCH, 'lunch_total'),
  ]),
  ex('저녁에도 부르기', { trains: [train('dinner', DINNER)], card: TOTAL, boxes: [box('lunch_total', 14000), box('dinner_total', '?')] }, callTotal('dinner', DINNER, 'dinner_total', [box('lunch_total', 14000)])),
  ex('아침 주문이 생기면', { trains: [train('breakfast', ['콜드브루'])], card: TOTAL }, [
    b('한 줄로 부르기', '⟦calc_total(breakfast)⟧', '⟦5000⟧', { card: { call: 'calc_total(breakfast)', blanks: fill(TOTAL.blanks!, 'breakfast'), give: num('5000') }, say: '5000', note: '합계 코드를 다시 쓰지 않음' }),
  ]),
]

export const DOC = '메뉴 이름 리스트를 받아 합계 금액을 돌려준다.'
export const DOC_TOTAL: CardView = { ...TOTAL, doc: DOC, numbered: true }
export const fiveParts = [
  ex('다섯 칸 짚기', { card: DOC_TOTAL }, [
    b('① 만들기와 부르기', '⟦def calc_total⟧ · ⟦calc_total(…)⟧', '⟦8-1⟧', { card: { part: 'def' }, note: '정의(definition)와 호출(call)' }),
    b('② 빈칸', 'def calc_total(⟦items⟧):', '⟦8-2⟧', { card: { part: 'blank' }, note: '매개변수(parameter) · 넣는 값은 인수(argument)' }),
    b('③ 돌려주기', '⟦return total⟧', '⟦8-3⟧', { card: { part: 'return' }, note: '반환값(return value)' }),
    b('④ 안에서만 쓰는 값', '⟦total = 0⟧', '⟦8-4⟧', { card: { part: 'memo' }, note: '지역 변수(local variable)' }),
    b('⑤ 설명', '⟦"""메뉴 이름 리스트를 …"""⟧', '⟦8-5⟧', { card: { part: 'doc' }, note: '독스트링(docstring) · 결과에는 영향 없음' }),
  ]),
  ex('움직이는 순서', { card: DOC_TOTAL, boxes: [box('lunch_total', '?')] }, [
    b('① 부르면', '⟦calc_total(lunch)⟧', '⟦카드를 찾아감⟧', { card: { call: 'calc_total(lunch)', part: 'def' } }),
    b('② 빈칸이 차고', 'items = ⟦lunch⟧', 'items: ⟦lunch⟧', { card: { part: 'blank', blanks: fill(TOTAL.blanks!, 'lunch') } }),
    b('④ 안에서 계산하고', '⟦total = 0⟧ …', 'total: ⟦14000⟧', { card: { part: 'memo', memo: [box('total', 14000, true)] } }),
    b('③ 돌려줍니다', '⟦return total⟧', 'lunch_total: ⟦14000⟧', { card: { part: 'return', give: num('14000') }, boxes: [box('lunch_total', 14000, true)], note: '⑤ 설명은 실행 결과를 바꾸지 않음' }),
  ]),
]

const greetCall = (act: string, note?: string, call = 'greet()') => b(act, '⟦greet()⟧', '⟦두 줄 출력⟧', { card: { call }, say: HELLO, note })
export const makeAndCall = [
  ex('만들기만', { card: { ...GREET, state: 'draft' } }, [
    b('셀 실행', '⟦def greet():⟧ …', '⟦출력 없음⟧', { card: { state: 'pinned' }, note: '이름과 할 일을 기억만 해 둠' }),
  ]),
  ex('한 번 부르기', { card: GREET }, [greetCall('greet() 실행', '들여쓴 줄이 위에서부터 실행됨')]),
  ex('두 번 부르기', { card: GREET }, [greetCall('첫 번째 호출'), greetCall('두 번째 호출', '같은 카드를 다시 읽음', 'greet() ')]),
]

const COUNTER: CardView = { name: 'len', blanks: [{ name: '셀 것' }], body: [], state: 'sealed' }
export const builtIn = [
  ex('len()', { trains: [train('cart', plain(LUNCH))], card: COUNTER, boxes: [box('count', '?')] }, [
    b('cart 넣기', 'len(⟦cart⟧)', '⟦안에서 셈⟧', { card: { call: 'len(cart)', blanks: fill(COUNTER.blanks!, 'cart') }, trains: [train('cart', plain(LUNCH), { on: [0, 1, 2] })], note: '어떻게 세는지 몰라도 됨' }),
    b('돌려받기', 'count = ⟦len(cart)⟧', 'count: ⟦3⟧', { card: { give: num('3') }, boxes: [box('count', 3, true)], note: '무엇을 넣고 무엇을 받는지만 알면 됨' }),
  ]),
  ex('print()', { card: { name: 'print', blanks: [{ name: '보여 줄 것' }], body: [], state: 'sealed', noWindow: true } }, [
    b('불러 보기', '⟦print("어서 오세요")⟧', '⟦어서 오세요⟧', { card: { call: 'print("어서 오세요")', blanks: [{ name: '보여 줄 것', value: '"어서 오세요"', state: 'on' }] }, say: '어서 오세요', note: '강의 01부터 함수를 부르고 있었음' }),
  ]),
  ex('자료형 비교', { card: GREET }, [
    b('내가 만든 함수', '⟦type(greet)⟧', "⟦<class 'function'>⟧", { say: "<class 'function'>", note: '괄호 없이 함수 자체를 넣음' }),
    b('파이썬의 함수', '⟦type(len)⟧', "⟦<class 'builtin_function_or_method'>⟧", { card: COUNTER, say: "<class 'builtin_function_or_method'>", note: 'built-in = 파이썬에 들어 있는' }),
  ]),
]

const BYE: CardView = { name: 'say_bye', body: ['print("안녕히 가세요")'], noWindow: true }
export const threeSlips = [
  ex('괄호를 빠뜨리면', { card: GREET }, [
    b('greet만 쓰기', '⟦greet⟧', '⟦<function __main__.greet()>⟧', { card: { note: '카드를 가리키기만 함' }, say: '<function __main__.greet()>', note: '에러는 아니지만 실행되지 않음' }),
    b('괄호 붙이기', '⟦greet()⟧', '⟦두 줄 출력⟧', { card: { call: 'greet()' }, say: HELLO, note: '괄호가 “실행하라”는 뜻' }),
  ]),
  ex('만들기 전에 부르면', { card: { ...BYE, state: 'none' } }, [
    b('위에서부터 실행', '⟦say_bye()⟧', "⟦!NameError: name 'say_bye' is not defined⟧", { card: { call: 'say_bye()', err: { at: 'call', text: 'NameError' } }, note: 'def가 아래 줄에 있어 아직 카드가 없음' }),
    b('순서 바꾸기', '⟦def say_bye():⟧ … · ⟦say_bye()⟧', '⟦안녕히 가세요⟧', { card: { state: 'pinned', call: 'say_bye() ' }, say: '안녕히 가세요', note: '만들기가 먼저, 부르기가 나중' }),
  ]),
  ex('들여쓰지 않으면', { card: { name: 'say_thanks', body: ['print("감사합니다")'], state: 'draft', noWindow: true } }, [
    b('셀 실행', 'def say_thanks(): · ⟦print("감사합니다")⟧', '⟦!IndentationError: expected an indented block after function definition on line 1⟧', { card: { err: { at: 'card', text: 'IndentationError' } }, note: '카드에 적을 내용이 없는 셈' }),
  ]),
]

const NEWHELLO = '반갑습니다, 누리 카페입니다'
const GREET2: CardView = { ...GREET, body: [`print("${NEWHELLO}")`, GREET.body[1]] }
export const editCard = [
  ex('고치고 부르기만', { card: { ...GREET, state: 'pinned' } }, [
    b('글자 고치기', 'print("⟦반갑습니다⟧, …")', '⟦아직 실행 전⟧', { card: { body: GREET2.body, state: 'draft', note: '화면의 글자만 바뀜' }, note: 'def 셀을 다시 실행하지 않음' }),
    b('greet() 실행', '⟦greet()⟧', '⟦어서 오세요, …⟧', { card: { ...GREET, state: 'pinned', call: 'greet()', note: '커널은 예전 카드를 기억함' }, say: HELLO, note: '고친 인사말이 나오지 않음' }),
  ]),
  ex('다시 실행하고 부르기', { card: { ...GREET2, state: 'draft' } }, [
    b('def 셀 실행', '⟦def greet():⟧ …', '⟦새 카드로 바뀜⟧', { card: { state: 'pinned' }, note: '같은 이름의 예전 카드를 대신함' }),
    b('greet() 실행', '⟦greet()⟧', '⟦반갑습니다, …⟧', { card: { call: 'greet()' }, say: [NEWHELLO, HELLO[1]] }),
    b('또 부르기', '⟦greet()⟧', '⟦반갑습니다, …⟧', { card: { call: 'greet() ' }, say: [NEWHELLO, HELLO[1]], note: '한 곳을 고쳤는데 모든 호출이 바뀜' }),
  ]),
]

/* ---------------------------------------------------------------- 8-2 */

const one = (menu: string, note?: string): FnBeat => b(menu, `order(⟦"${menu}"⟧)`, `menu_name: ⟦"${menu}"⟧`, { card: { call: `order("${menu}")`, blanks: fill(ORDER1.blanks!, `"${menu}"`), at: 0 }, say: `${menu} 한 잔 주문 받았습니다`, note })
export const oneBlank = [
  ex('메뉴를 넣어 부르기', { card: ORDER1 }, [one('아메리카노', '몸통이 실행되기 직전에 빈칸이 채워짐'), one('카페라테', '카드는 그대로, 빈칸의 값만 바뀜'), one('콜드브루')]),
  ex('빈칸이 없으면', { copies: [{ title: 'order_americano', lines: ['print("아메리카노 한 잔 …")'] }] }, [
    b('메뉴마다 만들기', '⟦def order_latte():⟧ …', '⟦함수 3개⟧', { copies: [['americano', '아메리카노'], ['latte', '카페라테'], ['coldbrew', '콜드브루']].map(([id, name]) => ({ title: `order_${id}`, lines: [`print("${name} 한 잔 …")`], state: 'on' as const })), note: '메뉴가 늘 때마다 함수도 하나씩' }),
    b('빈칸 하나로', '⟦def order(menu_name):⟧', '⟦함수 1개⟧', { copies: [], card: ORDER1, note: '달라지는 부분만 빈칸으로 뚫음' }),
  ]),
]

const two = (menu: string, qty: string, act: string, note?: string, bad = false): FnBeat => b(act, `order(⟦${menu}, ${qty}⟧)`, `menu_name: ⟦${menu}⟧ · qty: ⟦${qty}⟧`, { card: { call: `order(${menu}, ${qty})`, blanks: fill(ORDER2.blanks!, menu, qty).map(blank => bad ? { ...blank, state: 'bad' as const } : blank), at: 0 }, say: `${menu.replaceAll('"', '')} ${qty.replaceAll('"', '')}잔 주문 받았습니다`, note })
export const inOrder = [
  ex('순서대로', { card: ORDER2 }, [two('"아메리카노"', '2', '아메리카노, 2', '첫 값은 첫 빈칸, 둘째 값은 둘째 빈칸'), two('"콜드브루"', '1', '콜드브루, 1')]),
  ex('순서를 바꾸면', { card: ORDER2 }, [two('2', '"아메리카노"', '2, 아메리카노', '에러 없이 엉뚱한 문장', true)]),
]

export const byName = [
  ex('이름을 붙이면', { card: ORDER2 }, [
    b('순서를 바꿔 넣기', 'order(⟦qty=2, menu_name="아메리카노"⟧)', 'menu_name: ⟦"아메리카노"⟧ · qty: ⟦2⟧', { card: { call: 'order(qty=2, menu_name="아메리카노")', blanks: fill(ORDER2.blanks!, '"아메리카노"', '2'), at: 0 }, say: '아메리카노 2잔 주문 받았습니다', note: '빈칸 이름을 보고 찾아 들어감' }),
  ]),
  ex('섞어 쓰면', { card: ORDER2 }, [
    b('앞은 순서, 뒤는 이름', 'order(⟦"콜드브루"⟧, ⟦qty=3⟧)', 'menu_name: ⟦"콜드브루"⟧ · qty: ⟦3⟧', { card: { call: 'order("콜드브루", qty=3)', blanks: fill(ORDER2.blanks!, '"콜드브루"', '3'), at: 0 }, say: '콜드브루 3잔 주문 받았습니다', note: '가장 자주 보는 모양' }),
    b('이름을 먼저 쓰면', 'order(⟦qty=3, "콜드브루"⟧)', '⟦!SyntaxError: positional argument follows keyword argument⟧', { card: { call: 'order(qty=3, "콜드브루")', err: { at: 'call', text: 'SyntaxError' } }, note: '순서대로 넣는 값이 먼저 와야 함' }),
  ]),
  ex('없는 이름을 쓰면', { card: ORDER2 }, [
    b('menu로 부르기', 'order(⟦menu⟧="아메리카노", qty=2)', "⟦!TypeError: order() got an unexpected keyword argument 'menu'⟧", { card: { call: 'order(menu="아메리카노", qty=2)', err: { at: 'call', text: 'TypeError' } }, note: '빈칸 이름은 menu가 아니라 menu_name' }),
  ]),
]

export const howMany = [
  ex('하나 모자라면', { card: ORDER2 }, [
    b('메뉴만 넣기', 'order(⟦"아메리카노"⟧)', "⟦!TypeError: order() missing 1 required positional argument: 'qty'⟧", { card: { call: 'order("아메리카노")', blanks: [{ name: 'menu_name', value: '"아메리카노"', state: 'on' }, { name: 'qty', state: 'bad' }], err: { at: 'call', text: 'TypeError' } }, note: '빠진 빈칸의 이름까지 알려 줌' }),
  ]),
  ex('하나 남으면', { card: ORDER2 }, [
    b('"HOT"까지 넣기', 'order("아메리카노", 2, ⟦"HOT"⟧)', '⟦!TypeError: order() takes 2 positional arguments but 3 were given⟧', { card: { call: 'order("아메리카노", 2, "HOT")', blanks: fill(ORDER2.blanks!, '"아메리카노"', '2'), extra: '"HOT"', err: { at: 'call', text: 'TypeError' } }, note: '빈칸 2개 · 넣은 값 3개' }),
  ]),
  ex('아무것도 없으면', { card: ORDER2 }, [
    b('빈손으로 부르기', '⟦order()⟧', "⟦!TypeError: order() missing 2 required positional arguments: 'menu_name' and 'qty'⟧", { card: { call: 'order()', blanks: ORDER2.blanks!.map(blank => ({ ...blank, state: 'bad' as const })), err: { at: 'call', text: 'TypeError' } }, note: '필요한 빈칸 2개를 모두 알려 줌' }),
  ]),
]

const withDefault = (qty: string | undefined, code: string, act: string, preset = '1', note?: string): FnBeat => b(act, `⟦${code}⟧`, `qty: ⟦${qty ?? preset}⟧`, { card: { call: code, blanks: [{ name: 'menu_name', value: '"카페라테"', state: 'on' }, { name: 'qty', preset, value: qty, state: qty ? 'on' : 'good' }], at: 0 }, say: `카페라테 ${qty ?? preset}잔 주문 받았습니다`, note })
const ENUM: readonly Blank[] = [{ name: '돌 것' }, { name: 'start', preset: '0' }]
export const defaults = [
  ex('기본값 1', { card: ORDER_ONE }, [
    withDefault(undefined, 'order("카페라테")', '비워 두기', '1', '미리 적힌 1을 씀'),
    withDefault('3', 'order("카페라테", 3)', '3 넣기', '1', '넣은 값이 기본값을 대신함'),
    withDefault('2', 'order("카페라테", qty=2)', '이름으로 넣기'),
  ]),
  ex('기본값을 2로', { card: ORDER_ONE }, [
    b('def 고치기', 'def order(menu_name, ⟦qty=2⟧):', '⟦새 카드로 바뀜⟧', { card: { blanks: [{ name: 'menu_name' }, { name: 'qty', preset: '2', state: 'good' }] }, note: 'def 셀을 다시 실행' }),
    withDefault(undefined, 'order("카페라테")', '비워 두기', '2', '기본값을 쓰는 호출만 바뀜'),
    withDefault('3', 'order("카페라테", 3)', '3 넣기', '2', '직접 넣은 3은 그대로'),
  ]),
  ex('이미 쓴 기본값', { trains: [train('drinks', ['아메리카노', '카페라테'])], card: { name: 'enumerate', blanks: ENUM, body: [], state: 'sealed', noWindow: true } }, [
    b('start를 비우면', '⟦enumerate(drinks)⟧', 'start: ⟦0⟧', { card: { call: 'enumerate(drinks)', blanks: [{ ...ENUM[0], value: 'drinks', state: 'on' }, { ...ENUM[1], state: 'good' }] }, say: ['0 아메리카노', '1 카페라테'], note: '강의 06에서 0부터 나온 이유' }),
    b('start=1', 'enumerate(drinks, ⟦start=1⟧)', 'start: ⟦1⟧', { card: { call: 'enumerate(drinks, start=1)', blanks: fill(ENUM, 'drinks', '1') }, say: ['1 아메리카노', '2 카페라테'] }),
  ]),
]

export const defaultLast = [
  ex('기본값이 앞이면', { card: { ...ORDER2, blanks: [{ name: 'qty', preset: '1' }, { name: 'menu_name' }], state: 'draft' } }, [
    b('셀 실행', 'def order(⟦qty=1, menu_name⟧):', '⟦!SyntaxError: parameter without a default follows parameter with a default⟧', { card: { blanks: [{ name: 'qty', preset: '1' }, { name: 'menu_name', state: 'bad' }], err: { at: 'card', text: 'SyntaxError' } }, note: '부르기 전, 만들 때부터 멈춤' }),
  ]),
  ex('뒤로 옮기면', { card: { ...ORDER_ONE, state: 'draft' } }, [
    b('셀 실행', 'def order(⟦menu_name, qty=1⟧):', '⟦출력 없음⟧', { card: { state: 'pinned' }, note: '꼭 넣을 칸이 앞, 생략할 칸이 뒤' }),
    b('메뉴만 넣기', 'order(⟦"라테"⟧)', 'menu_name: ⟦"라테"⟧ · qty: ⟦1⟧', { card: { call: 'order("라테")', blanks: [{ name: 'menu_name', value: '"라테"', state: 'on' }, { name: 'qty', preset: '1', state: 'good' }], at: 0 }, say: '라테 1잔 주문 받았습니다' }),
  ]),
]

const WELCOME: CardView = { name: 'welcome', blanks: [{ name: 'name' }, { name: 'grade', preset: '"일반"' }], body: ['print(f"{name}님({grade} 회원) 환영합니다")'], noWindow: true }
const hi = (name: string, grade: string | undefined, code: string, act: string, note?: string): FnBeat => b(act, `⟦${code}⟧`, `name: ⟦"${name}"⟧ · grade: ⟦"${grade ?? '일반'}"⟧`, { card: { call: code, blanks: [{ name: 'name', value: `"${name}"`, state: 'on' }, { name: 'grade', preset: '"일반"', value: grade && `"${grade}"`, state: grade ? 'on' : 'good' }], at: 0 }, say: `${name}님(${grade ?? '일반'} 회원) 환영합니다`, note })
export const members = [ex('세 가지로 부르기', { card: WELCOME }, [
  hi('김민수', undefined, 'welcome("김민수")', '이름만', '등급은 기본값'),
  hi('이서연', 'VIP', 'welcome("이서연", "VIP")', '순서대로 둘 다'),
  hi('박지훈', '골드', 'welcome(grade="골드", name="박지훈")', '이름을 붙여', '순서가 바뀌어도 제자리로'),
])]

/* ---------------------------------------------------------------- 8-3 */

export const takeBack = [
  ex('점심 합계 받기', { trains: [train('lunch', plain(LUNCH))], card: TOTAL, boxes: [box('lunch_total', '?')] }, callTotal('lunch', LUNCH, 'lunch_total')),
  ex('받은 값으로 계산', { card: TOTAL, boxes: [box('lunch_total', 14000), box('dinner_total', 10500)] }, [
    b('두 합계 더하기', '⟦lunch_total + dinner_total⟧', '⟦24500⟧', { boxes: [box('lunch_total', 14000, true), box('dinner_total', 10500, true)], say: '24500', note: '돌려받은 값은 보통 숫자와 같음' }),
    b('점심에 배달비', '⟦lunch_total + 3000⟧', '⟦17000⟧', { boxes: [box('lunch_total', 14000, true), box('dinner_total', 10500)], say: '17000', note: '함수를 다시 부르지 않아도 됨' }),
  ]),
]

export const SHOUT: CardView = { ...TOTAL, name: 'total_print', body: [...TOTAL.body.slice(0, 3), 'print(total)'] }
const GIVE: CardView = { ...TOTAL, name: 'total_return' }
export const sayOrGive = [
  ex('print로 끝나면', { card: SHOUT, boxes: [box('a', '?')] }, [
    b('부르기', 'a = ⟦total_print(lunch)⟧', '⟦14000이 화면에 보임⟧', { card: { call: 'total_print(lunch)', blanks: fill(TOTAL.blanks!, 'lunch'), at: 3, shout: '“14000!”' }, say: '14000', note: '화면에는 분명히 나옴' }),
    b('a 확인', '⟦print("a:", a)⟧', '⟦a: None⟧', { card: { give: NONE }, boxes: [box('a', 'None', true)], say: 'a: None', note: '건네받은 것이 없음' }),
  ]),
  ex('return으로 끝나면', { card: GIVE, boxes: [box('b', '?')] }, [
    b('부르기', 'b = ⟦total_return(lunch)⟧', 'b: ⟦14000⟧', { card: { call: 'total_return(lunch)', blanks: fill(TOTAL.blanks!, 'lunch'), at: 3, give: num('14000') }, boxes: [box('b', 14000, true)], note: '화면에는 아무것도 안 나옴' }),
    b('b 확인', '⟦print("b:", b)⟧', '⟦b: 14000⟧', { say: 'b: 14000', note: '손에 쥔 값을 내가 출력' }),
  ]),
  ex('1000원을 더하면', { boxes: [box('a', 'None'), box('b', 14000)], card: GIVE }, [
    b('b에 더하기', '⟦b + 1000⟧', '⟦15000⟧', { boxes: [box('a', 'None'), box('b', 14000, true)], say: '15000' }),
    b('a에 더하기', '⟦a + 1000⟧', "⟦!TypeError: unsupported operand type(s) for +: 'NoneType' and 'int'⟧", { card: { ...SHOUT, give: NONE }, boxes: [box('a', 'None', true), box('b', 14000)], note: 'None과 숫자는 더할 수 없음' }),
  ]),
]

const AGE: CardView = { name: 'check_age', blanks: [{ name: 'age' }], body: ['if age < 0:', '  return "나이를 확인해 주세요"', 'if age >= 19:', '  return "성인"', 'return "미성년"'] }
const age = (value: number): FnExample => {
  const call = `check_age(${value})`, blanks = fill(AGE.blanks!, String(value))
  const start = (ans: boolean) => b('첫 번째 질문', `if ⟦${value} < 0⟧:`, `if ⟦${ans ? 'True' : 'False'}⟧:`, { card: { call, blanks, at: 0, off: ans ? [] : [1] } })
  const end = (at: number, off: readonly number[], text: string, note: string) => b('돌려주고 끝', `⟦return "${text}"⟧`, `⟦${text}⟧`, { card: { at, off, give: num(`"${text}"`) }, say: text, note })
  return ex(call, { card: AGE }, value < 0 ? [start(true), end(1, [2, 3, 4], '나이를 확인해 주세요', '아래 줄은 보지도 않음')]
    : [start(false), b('두 번째 질문', `if ⟦${value} >= 19⟧:`, `if ⟦${value >= 19 ? 'True' : 'False'}⟧:`, { card: { at: 2, off: value >= 19 ? [1] : [1, 3] } }), value >= 19 ? end(3, [1, 4], '성인', '마지막 줄까지 가지 않음') : end(4, [1, 3], '미성년', '두 질문을 모두 지나온 경우')])
}
const SHARE: CardView = { name: 'share', blanks: [{ name: 'amount' }, { name: 'people' }], body: ['if people == 0:', '  return None', 'return amount // people'] }
export const stopAt = [
  age(25), age(15), age(-3),
  ex('0명이면', { card: SHARE }, [
    b('3명으로', '⟦share(14000, 3)⟧', '⟦4666⟧', { card: { call: 'share(14000, 3)', blanks: fill(SHARE.blanks!, '14000', '3'), at: 2, off: [1], give: num('4666') }, say: '4666' }),
    b('0명으로', '⟦share(14000, 0)⟧', '⟦None⟧', { card: { call: 'share(14000, 0)', blanks: fill(SHARE.blanks!, '14000', '0'), at: 1, off: [2], give: NONE }, say: 'None', note: '나눗셈 줄까지 가지 않아 에러가 없음' }),
  ]),
]

const EARLY: CardView = { ...TOTAL, body: ['total = 0', 'for item in items:', '  total += menu[item]', '  return total'] }
export const whereReturn = [
  ex('for 안에 있으면', { trains: [train('lunch', plain(LUNCH))], card: EARLY }, [
    b('1바퀴', 'total += ⟦4500⟧', 'total: ⟦4500⟧', { trains: [train('lunch', plain(LUNCH), { walk: 0 })], card: { call: 'calc_total(lunch)', blanks: fill(TOTAL.blanks!, 'lunch'), at: 2, memo: [box('total', 4500, true)] } }),
    b('바로 return', '⟦return total⟧', '⟦4500⟧', { trains: [train('lunch', plain(LUNCH), { bad: [1, 2] })], card: { at: 3, memo: [box('total', 4500)], give: num('4500') }, say: '4500', note: '두 잔이 남았는데 끝남 · 에러 없음' }),
  ]),
  ex('for 밖에 있으면', { trains: [train('lunch', plain(LUNCH))], card: TOTAL }, [
    b('세 바퀴', '⟦4500 + 5000 + 4500⟧', 'total: ⟦14000⟧', { trains: [train('lunch', plain(LUNCH), { walk: 3 })], card: { call: 'calc_total(lunch)', blanks: fill(TOTAL.blanks!, 'lunch'), at: 2, memo: [box('total', 14000, true)] } }),
    b('다 돌고 return', '⟦return total⟧', '⟦14000⟧', { trains: [train('lunch', plain(LUNCH), { good: [0, 1, 2] })], card: { at: 3, memo: [box('total', 14000)], give: num('14000') }, say: '14000' }),
  ]),
  ex('빈 목록이면', { trains: [train('lunch', [])], card: EARLY }, [
    b('return이 안쪽', '⟦calc_total([])⟧', '⟦None⟧', { card: { call: 'calc_total([])', blanks: fill(TOTAL.blanks!, '[ ]'), at: 1, off: [2, 3], give: NONE }, say: 'None', note: '0번 돌아 return을 만나지 못함' }),
    b('return이 바깥', '⟦calc_total([])⟧', '⟦0⟧', { card: { ...TOTAL, call: 'calc_total([]) ', blanks: fill(TOTAL.blanks!, '[ ]'), at: 3, off: [2], give: num('0') }, say: '0', note: '언제나 숫자를 돌려줌' }),
  ]),
]

const splitCall = { call: 'split_bill(14000, 3)', blanks: fill(SPLIT.blanks!, '14000', '3') }
export const TRAY = { kind: 'tray', text: '(4666, 2)', items: ['4666', '2'] } as const
export const manyValues = [
  ex('한 상자로 받기', { card: SPLIT, boxes: [box('result', '?')] }, [
    b('계산하기', '⟦14000 // 3⟧ · ⟦14000 % 3⟧', '⟦4666⟧ · ⟦2⟧', { card: { ...splitCall, at: 1, memo: [box('per_person', 4666, true), box('left', 2, true)] }, note: '강의 03의 몫과 나머지' }),
    b('함께 돌려받기', 'result = ⟦split_bill(14000, 3)⟧', 'result: ⟦(4666, 2)⟧', { card: { at: 2, give: TRAY }, boxes: [box('result', '(4666, 2)', true)], say: '(4666, 2)', note: '튜플 하나로 묶여 나옴' }),
  ]),
  ex('두 상자로 받기', { card: SPLIT, boxes: [box('per', '?'), box('left', '?')] }, [
    b('풀어 담기', '⟦per, left⟧ = split_bill(14000, 3)', 'per: ⟦4666⟧ · left: ⟦2⟧', { card: { ...splitCall, at: 2, give: TRAY }, boxes: [box('per', 4666, true), box('left', 2, true)], note: '강의 05의 언패킹' }),
    b('출력', 'f"1인당 ⟦{per}⟧원, 남는 돈 ⟦{left}⟧원"', '⟦1인당 4666원, 남는 돈 2원⟧', { say: '1인당 4666원, 남는 돈 2원' }),
  ]),
  ex('세 상자면', { card: SPLIT, boxes: [box('a', '?'), box('b', '?'), box('c', '?')] }, [
    b('풀어 담기', '⟦a, b, c⟧ = split_bill(14000, 3)', '⟦!ValueError: not enough values to unpack (expected 3, got 2)⟧', { card: { ...splitCall, at: 2, give: TRAY }, note: '돌려주는 값은 2개, 상자는 3개' }),
  ]),
]

const lunchCall = { call: 'calc_total(lunch)', blanks: fill(TOTAL.blanks!, 'lunch'), at: 3, give: num('14000') }
export const chain = [
  ex('합계에 부가세', { card: TOTAL }, [
    b('안쪽 먼저', 'add_vat(⟦calc_total(lunch)⟧)', 'add_vat(⟦14000⟧)', { card: lunchCall, note: '안쪽 괄호부터 실행' }),
    b('받은 값을 넣기', '⟦add_vat(14000)⟧', '⟦15400⟧', { card: { ...VAT, call: 'add_vat(14000)', blanks: fill(VAT.blanks!, '14000'), at: 0, give: num('15400') }, say: '15400', note: '14000 + 1400' }),
  ]),
  ex('나눠서 쓰면', { card: TOTAL, boxes: [box('total', '?'), box('pay', '?')] }, [
    b('먼저 받아 두기', 'total = ⟦calc_total(lunch)⟧', 'total: ⟦14000⟧', { card: lunchCall, boxes: [box('total', 14000, true), box('pay', '?')] }),
    b('다음 함수에 넣기', 'pay = ⟦add_vat(total)⟧', 'pay: ⟦15400⟧', { card: { ...VAT, call: 'add_vat(total)', blanks: fill(VAT.blanks!, '14000'), at: 0, give: num('15400') }, boxes: [box('total', 14000), box('pay', 15400, true)], note: '결과는 같고 중간 값을 볼 수 있음' }),
  ]),
  ex('print 함수를 넣으면', { card: SHOUT }, [
    b('안쪽 먼저', 'add_vat(⟦total_print(lunch)⟧)', 'add_vat(⟦None⟧)', { card: { call: 'total_print(lunch)', blanks: fill(TOTAL.blanks!, 'lunch'), at: 3, shout: '“14000!”', give: NONE }, say: '14000', note: '보이기만 하고 건네지 않음' }),
    b('받은 값을 넣기', '⟦add_vat(None)⟧', "⟦!TypeError: unsupported operand type(s) for //: 'NoneType' and 'int'⟧", { card: { ...VAT, call: 'add_vat(None)', blanks: [{ name: 'price', value: 'None', state: 'bad' }], err: { at: 0, text: 'TypeError' } }, note: '에러는 add_vat에서 났지만 원인은 앞 함수' }),
  ]),
]

export const GRADE: CardView = { name: 'grade', blanks: [{ name: 'score' }], body: ['if score >= 90:', '  return "A"', 'if score >= 80:', '  return "B"', 'return "C"'] }
const mark = (score: number): FnBeat => {
  const at = score >= 90 ? 1 : score >= 80 ? 3 : 4, letter = at === 1 ? 'A' : at === 3 ? 'B' : 'C'
  return b(`${score}점`, `⟦grade(${score})⟧`, `⟦"${letter}"⟧`, { card: { call: `grade(${score})`, blanks: fill(GRADE.blanks!, String(score)), at, off: at === 1 ? [2, 3, 4] : at === 3 ? [1, 4] : [1, 3], give: num(`"${letter}"`) }, say: letter })
}
const SCORES = [85, 92, 58, 74]
const SUMMARY: CardView = { name: 'summary', blanks: [{ name: 'scores' }], body: ['average = sum(scores) / len(scores)', 'return max(scores), min(scores), average'] }
export const scoreExamples = [
  ex('등급 매기기', { card: GRADE }, [mark(92), mark(85), mark(74)]),
  ex('세 값 받기', { trains: [train('scores', SCORES)], card: SUMMARY, boxes: [box('high', '?'), box('low', '?'), box('avg', '?')] }, [
    b('평균 구하기', `⟦${sum(SCORES)} / 4⟧`, 'average: ⟦77.25⟧', { card: { call: 'summary(scores)', blanks: fill(SUMMARY.blanks!, 'scores'), at: 0, memo: [box('average', 77.25, true)] } }),
    b('세 상자에 받기', '⟦high, low, avg⟧ = summary(scores)', '⟦92⟧ · ⟦58⟧ · ⟦77.25⟧', { trains: [train('scores', SCORES, { good: [1, 2] })], card: { at: 1, give: { kind: 'tray', text: '(92, 58, 77.25)', items: ['92', '58', '77.25'] } }, boxes: [box('high', 92, true), box('low', 58, true), box('avg', 77.25, true)], say: '92 58 77.25', note: '돌려준 순서대로 담김' }),
  ]),
]

/* ---------------------------------------------------------------- 8-4 */

export const COFFEE: CardView = { name: 'make_coffee', body: ['recipe_note = "샷 2개, 물 200ml"', 'return "아메리카노"'] }
export const NOTE = '샷 2개, 물 200ml'
export const inside = [
  ex('메모지는 어디로', { card: COFFEE, boxes: [box('drink', '?')] }, [
    b('부르면 메모지가 생김', '⟦recipe_note = "샷 2개, …"⟧', 'recipe_note: ⟦"샷 2개, 물 200ml"⟧', { card: { call: 'make_coffee()', at: 0, memo: [box('recipe_note', NOTE, true)] }, note: '주방 안에 생긴 변수' }),
    b('음료만 나감', 'drink = ⟦make_coffee()⟧', 'drink: ⟦"아메리카노"⟧', { card: { at: 1, tossed: true, give: num('"아메리카노"') }, boxes: [box('drink', '아메리카노', true)], say: '아메리카노', note: '함수가 끝나면 메모지는 버림' }),
    b('메모지를 찾으면', '⟦print(recipe_note)⟧', "⟦!NameError: name 'recipe_note' is not defined⟧", { card: { tossed: true }, note: '밖에는 그런 이름이 없음' }),
  ]),
  ex('빈칸도 안쪽 것', { card: TOTAL, boxes: [box('lunch_total', '?')] }, [
    b('부르기', 'lunch_total = ⟦calc_total(lunch)⟧', 'lunch_total: ⟦14000⟧', { card: { ...lunchCall, memo: [box('total', 14000)], tossed: true }, boxes: [box('lunch_total', 14000, true)] }),
    b('items를 찾으면', '⟦print(items)⟧', "⟦!NameError: name 'items' is not defined⟧", { card: { tossed: true }, note: '매개변수도 함수 안에서만 씀' }),
  ]),
]

export const SIGN: CardView = { name: 'sign', body: ['return f"- {shop_name} 드림 -"'] }
const SIGN2: CardView = { ...SIGN, blanks: [{ name: 'name' }], body: ['return f"- {name} 드림 -"'] }
const signFor = (shop: string, note?: string): FnBeat => b(shop, `sign(⟦"${shop}"⟧)`, `⟦- ${shop} 드림 -⟧`, { card: { call: `sign("${shop}")`, blanks: fill(SIGN2.blanks!, `"${shop}"`), at: 0, give: num(`"- ${shop} 드림 -"`) }, say: `- ${shop} 드림 -`, note })
export const readOut = [
  ex('밖의 값 읽기', { card: SIGN, boxes: [box('shop_name', '누리 카페')] }, [
    b('sign() 부르기', 'f"- ⟦{shop_name}⟧ 드림 -"', '⟦- 누리 카페 드림 -⟧', { card: { call: 'sign()', at: 0, give: num('"- 누리 카페 드림 -"') }, boxes: [box('shop_name', '누리 카페', true)], say: '- 누리 카페 드림 -', note: '안에 없는 이름은 밖에서 찾음' }),
  ]),
  ex('밖에도 없으면', { card: SIGN }, [
    b('sign() 부르기', 'f"- ⟦{shop_name}⟧ 드림 -"', "⟦!NameError: name 'shop_name' is not defined⟧", { card: { call: 'sign()', err: { at: 0, text: 'NameError' } }, note: '만들 때가 아니라 부를 때 에러가 남' }),
  ]),
  ex('빈칸으로 받으면', { card: SIGN2 }, [signFor('누리 카페'), signFor('누리 서점', '밖에 무엇이 있는지 몰라도 됨')]),
]

export const RENAME: CardView = { name: 'rename', body: ['shop_name = "누리 커피"', 'print("안:", shop_name)'], noWindow: true }
const NEWNAME: CardView = { name: 'new_name', blanks: [{ name: 'old' }], body: ['return old.replace("카페", "커피")'] }
export const sameName = [
  ex('안에서 새로 담으면', { card: RENAME, boxes: [box('shop_name', '누리 카페')] }, [
    b('rename() 부르기', '⟦shop_name = "누리 커피"⟧', '안의 shop_name: ⟦"누리 커피"⟧', { card: { call: 'rename()', at: 0, memo: [box('shop_name', '누리 커피', true)] }, note: '같은 이름의 메모지를 새로 만듦' }),
    b('안에서 출력', '⟦print("안:", shop_name)⟧', '⟦안: 누리 커피⟧', { card: { at: 1 }, say: '안: 누리 커피', note: '안에서는 안쪽 메모지가 먼저' }),
    b('밖에서 출력', '⟦print("밖:", shop_name)⟧', '⟦밖: 누리 카페⟧', { card: { tossed: true }, boxes: [box('shop_name', '누리 카페', true)], say: '밖: 누리 카페', note: '밖의 상자는 그대로' }),
  ]),
  ex('밖을 바꾸려면', { card: NEWNAME, boxes: [box('shop_name', '누리 카페')] }, [
    b('빈칸으로 넣고', '⟦new_name(shop_name)⟧', '⟦"누리 커피"⟧', { card: { call: 'new_name(shop_name)', blanks: fill(NEWNAME.blanks!, '"누리 카페"'), at: 0, give: num('"누리 커피"') } }),
    b('밖에서 다시 담기', '⟦shop_name⟧ = new_name(shop_name)', 'shop_name: ⟦"누리 커피"⟧', { boxes: [box('shop_name', '누리 커피', true)], say: '누리 커피', note: '바꾸는 줄이 밖에 보임' }),
  ]),
]

export const BAG = ['아메리카노', '카페라테']
export const ADD_ITEM: CardView = { name: 'add_item', blanks: [{ name: 'items' }], body: ['items.append("콜드브루")'], noWindow: true }
export const RESET: CardView = { ...ADD_ITEM, name: 'reset_items', body: ['items = ["콜드브루"]'] }
export const listInside = [
  ex('append로 고치면', { trains: [train('cart', BAG)], card: ADD_ITEM }, [
    b('add_item(cart)', 'items.⟦append("콜드브루")⟧', 'cart: ⟦3칸⟧', { trains: [train(['cart', 'items'], [...BAG, '콜드브루'], { on: [2] })], card: { call: 'add_item(cart)', blanks: fill(ADD_ITEM.blanks!, 'cart'), at: 0 }, note: '같은 기차에 이름표가 하나 더 붙은 것' }),
    b('밖에서 출력', '⟦print(cart)⟧', "⟦['아메리카노', '카페라테', '콜드브루']⟧", { trains: [train('cart', [...BAG, '콜드브루'], { good: [2] })], say: show([...BAG, '콜드브루']), note: '밖의 목록이 바뀜' }),
  ]),
  ex('=로 새로 담으면', { trains: [train('cart', BAG)], card: RESET }, [
    b('reset_items(cart)', '⟦items = ["콜드브루"]⟧', 'items: ⟦새 리스트⟧', { trains: [train('cart', BAG), train('items', ['콜드브루'], { on: [0] })], card: { call: 'reset_items(cart)', blanks: fill(RESET.blanks!, 'cart'), at: 0 }, note: 'items 이름표만 새 기차로 옮김' }),
    b('밖에서 출력', '⟦print(cart)⟧', "⟦['아메리카노', '카페라테']⟧", { trains: [train('cart', BAG, { good: [0, 1] })], say: show(BAG), note: '밖의 목록은 그대로' }),
  ]),
]

export const PRICEVAT: CardView = { name: 'calc_price', blanks: [{ name: 'price' }], body: ['price_with_vat = price + price // 10', 'return price_with_vat'] }
export const priceCall = (price: number) => ({ call: `calc_price(${price})`, blanks: fill(PRICEVAT.blanks!, String(price)), at: 1, memo: [box('price_with_vat', price + price / 10)], tossed: true, give: num(String(price + price / 10)) })
export const bringOut = [
  ex('부르기만 하면', { card: PRICEVAT }, [
    b('calc_price(5000)', '⟦calc_price(5000)⟧', '⟦5500⟧', { card: priceCall(5000), note: '돌려줬지만 받은 상자가 없음' }),
    b('밖에서 출력', '⟦print(price_with_vat)⟧', "⟦!NameError: name 'price_with_vat' is not defined⟧", { card: { tossed: true }, note: '안에서 쓴 이름은 밖에 생기지 않음' }),
  ]),
  ex('상자에 받으면', { card: PRICEVAT, boxes: [box('price_with_vat', '?')] }, [
    b('5000으로', 'price_with_vat = ⟦calc_price(5000)⟧', 'price_with_vat: ⟦5500⟧', { card: priceCall(5000), boxes: [box('price_with_vat', 5500, true)], say: '5500', note: '밖의 상자는 내가 만든 것' }),
    b('8000으로', 'price_with_vat = ⟦calc_price(8000)⟧', 'price_with_vat: ⟦8800⟧', { card: priceCall(8000), boxes: [box('price_with_vat', 8800, true)], say: '8800' }),
  ]),
]

/* ---------------------------------------------------------------- 8-5 */

const HELP = 'Help on function calc_total in module __main__:'
export const docs = [
  ex('독스트링 붙이기', { card: { ...TOTAL, state: 'draft' } }, [
    b('첫 줄에 적기', '⟦"""메뉴 이름 리스트를 받아 …"""⟧', '⟦카드 맨 위 설명⟧', { card: { state: 'pinned', doc: DOC }, note: '큰따옴표 세 개로 감쌈' }),
    b('설명 보기', '⟦help(calc_total)⟧', '⟦설명이 나옴⟧', { card: { part: 'doc' }, say: [HELP, 'calc_total(items)', '    ' + DOC], note: 'VS Code에서는 이름에 마우스를 올려도 보임' }),
  ]),
  ex('주석으로 적으면', { card: { ...TOTAL, body: ['# 메뉴 합계를 구한다', ...TOTAL.body] } }, [
    b('설명 보기', '⟦help(calc_total)⟧', '⟦이름만 나옴⟧', { card: { at: 0 }, say: [HELP, 'calc_total(items)'], note: '몸통 안의 주석은 코드를 고치는 사람만 봄' }),
  ]),
]

export const HINTED: CardView = { ...VAT, blanks: [{ name: 'price', hint: 'int' }], back: 'int' }
export const DOUBLE: CardView = { name: 'double', blanks: [{ name: 'x', hint: 'int' }], back: 'int', body: ['return x * 2'] }
export const hints = [
  ex('읽어 보기', { card: HINTED }, [
    b('받을 값', 'price⟦: int⟧', '⟦정수를 넣어 주세요⟧', { card: { part: 'blank' } }),
    b('돌려줄 값', '⟦-> int⟧', '⟦정수를 돌려줍니다⟧', { card: { part: 'return' } }),
    b('불러 보기', '⟦add_vat(5000)⟧', '⟦5500⟧', { card: { call: 'add_vat(5000)', blanks: fill(HINTED.blanks!, '5000'), at: 0, give: num('5500') }, say: '5500' }),
  ]),
  ex('글자를 넣으면', { card: DOUBLE }, [
    b('21 넣기', '⟦double(21)⟧', '⟦42⟧', { card: { call: 'double(21)', blanks: fill(DOUBLE.blanks!, '21'), at: 0, give: num('42') }, say: '42' }),
    b('"커피" 넣기', '⟦double("커피")⟧', '⟦커피커피⟧', { card: { call: 'double("커피")', blanks: [{ name: 'x', hint: 'int', value: '"커피"', state: 'bad' }], at: 0, give: num('"커피커피"') }, say: '커피커피', note: '막지 않음 · 문자열 × 2는 반복' }),
  ]),
]

export const BASKET: CardView = { name: 'total_of', basket: { name: 'prices' }, body: ['print(prices)', 'return sum(prices)'] }
const pour = (values: readonly number[], note?: string): FnBeat => {
  const text = values.join(', '), tuple = `(${text})`
  return b(values.length ? `${values.length}개 넣기` : '비워 두기', `total_of(⟦${text || ' '}⟧)`, `prices: ⟦${tuple}⟧`, { card: { call: `total_of(${text})`, basket: { name: 'prices', items: values.map(String) }, at: 1, give: num(String(sum(values))) }, say: [tuple, String(sum(values))], note })
}
export const anyNumber = [
  ex('몇 개든', { card: BASKET }, [pour([4500, 5000], '들어온 값이 튜플 하나로 모임'), pour([4500, 5000, 5500, 5000]), pour([], '빈 튜플의 합은 0')]),
  ex('리스트를 넣으면', { card: { ...BASKET, body: ['return sum(prices)'] } }, [
    b('리스트 하나', 'total_of(⟦[4500, 5000]⟧)', "⟦!TypeError: unsupported operand type(s) for +: 'int' and 'list'⟧", { card: { call: 'total_of([4500, 5000])', basket: { name: 'prices', items: ['[4500, 5000]'] }, err: { at: 0, text: 'TypeError' } }, note: '바구니에 리스트가 통째로 하나 담김' }),
    b('별을 붙여 풀기', 'total_of(⟦*[4500, 5000]⟧)', '⟦9500⟧', { card: { call: 'total_of(*[4500, 5000])', basket: { name: 'prices', items: ['4500', '5000'] }, at: 0, give: num('9500') }, say: '9500', note: '넣을 때의 별은 하나씩 풀어 넣으라는 뜻' }),
  ]),
]

export const UNKNOWN: CardView = { name: 'find_unknown', basket: { name: 'names' }, body: ['unknown = []', 'for name in names:', '  if name not in menu:', '    unknown.append(name)', 'return unknown'] }
export const ASKED = ['아메리카노', '녹차', '카페라테', '밀크티']
const unknownWalk = (): FnExample => {
  const got: string[] = []
  const menu = new Set(PRICE.map(([name]) => name))
  return ex('네 이름 확인', { card: UNKNOWN }, [
    ...ASKED.map((name, index) => {
      const miss = !menu.has(name)
      if (miss) got.push(name)
      return b(`${index + 1}번째 이름`, `if ⟦"${name}" not in menu⟧:`, `if ⟦${miss ? 'True' : 'False'}⟧:`, { card: { ...(index === 0 ? { call: 'find_unknown("아메리카노", …)' } : {}), basket: { name: 'names', items: ASKED }, at: miss ? 3 : 2, off: miss ? [] : [3], memo: [box('unknown', show(got), miss)] } })
    }),
    b('돌려받기', '⟦return unknown⟧', "⟦['녹차', '밀크티']⟧", { card: { at: 4, give: num(show(got)) }, say: show(got), note: '강의 06의 거르기를 함수에 넣은 것' }),
  ])
}
const CLEAN: CardView = { name: 'clean_text', blanks: [{ name: 'text', hint: 'str' }], back: 'str', doc: '앞뒤 공백을 지우고 소문자로 바꿔 돌려준다.', body: ['return text.strip().lower()'] }
export const finder = [
  unknownWalk(),
  ex('비워 두면', { card: UNKNOWN }, [
    b('find_unknown()', '⟦find_unknown()⟧', '⟦[]⟧', { card: { call: 'find_unknown()', basket: { name: 'names', items: [] }, at: 4, off: [2, 3], memo: [box('unknown', '[]')], give: num('[]') }, say: '[]', note: '없을 때도 같은 자료형을 돌려줌' }),
  ]),
  ex('글자 다듬기', { card: CLEAN }, [
    b('부르기', 'clean_text(⟦"  Latte "⟧)', '⟦"latte"⟧', { card: { call: 'clean_text("  Latte ")', blanks: fill(CLEAN.blanks!, '"␣␣Latte␣"'), at: 0, give: num('"latte"') }, say: 'latte', note: '강의 02의 strip()과 lower()' }),
  ]),
]

/* ---------------------------------------------------------------- 8-6 */

const hide = ['date'] as const
const get = (row: Fields, key: string) => row.find(([name]) => name === key)![1]
const amount = (row: Fields) => Number(get(row, 'amount'))
const allOf = (rows: readonly Fields[]) => sum(rows.map(amount))
const pick = (rows: readonly Fields[], category = '식비') => rows.filter(row => get(row, 'category') === category)
const large = (rows: readonly Fields[], threshold = 15000) => rows.filter(row => amount(row) >= threshold).length
export const groups = (rows: readonly Fields[]) => {
  const counts = new Map<string, number>(), totals = new Map<string, number>()
  rows.forEach(row => { const kind = String(get(row, 'category')); counts.set(kind, (counts.get(kind) ?? 0) + 1); totals.set(kind, (totals.get(kind) ?? 0) + amount(row)) })
  return { counts: [...counts] as Fields, totals: [...totals] as Fields }
}
/** The lines show_expense_report prints. */
export const report = (rows: readonly Fields[], category = '식비') => {
  const chosen = pick(rows, category), { counts, totals } = groups(rows)
  return [`전체 지출: ${rows.length}건 / ${allOf(rows)}원`, ...totals.map(([name, total], index) => `${name}: ${counts[index][1]}건 / ${total}원`), `선택한 ${category}: ${chosen.length}건 / ${allOf(chosen)}원`, `기준 이상 ${category}: ${large(chosen)}건`,
    ...(chosen.length ? chosen.map(row => `- ${get(row, 'item')}: ${amount(row)}원`) : ['선택한 분류의 내역이 없습니다'])]
}
const record = (date: string, category: string, item: string, value: number): Fields => [['date', date], ['category', category], ['item', item], ['amount', value]]
const GROCERY = record('2026-09-26', '식비', '장보기', 15000)
const BACK = record('2026-09-26', '식비', '카페 환불', -5000)
export const paper = (rows: readonly Fields[], marks: Parameters<typeof board>[2] = {}, name = 'expenses') => board(name, rows, { hide, ...marks })

export const SUMALL: CardView = { name: 'calc_expense_total', blanks: [{ name: 'records' }], body: ['total = 0', 'for record in records:', '  total += record["amount"]', 'return total'] }
const SUMCALL = { call: 'calc_expense_total(expenses)', blanks: fill(SUMALL.blanks!, 'expenses') }
const addUp = (): FnExample => {
  let total = 0
  return ex('지출 3건', { boards: [paper(EXP)], card: SUMALL }, [
    ...EXP.map((item, index) => { total += amount(item); return b(`${index + 1}바퀴`, `total += ⟦${amount(item)}⟧`, `total: ⟦${total}⟧`, { boards: [paper(EXP, { walk: index, field: [index, 'amount'] })], card: { ...(index === 0 ? SUMCALL : {}), at: 2, memo: [box('total', total, true)] }, note: index === 0 ? 'expenses가 빈칸 records에 들어감' : undefined }) }),
    b('돌려받기', '⟦return total⟧', '⟦24500⟧', { boards: [paper(EXP)], card: { at: 3, give: num('24500') }, say: '24500', note: '강의 06·07에서 구한 값과 같음' }),
  ])
}
export const sumFn = [
  addUp(),
  ex('두 번 불러도', { boards: [paper(EXP)], card: SUMALL }, [
    b('첫 번째', '⟦calc_expense_total(expenses)⟧', '⟦24500⟧', { card: { ...SUMCALL, at: 3, memo: [box('total', 24500)], tossed: true, give: num('24500') }, say: '24500' }),
    b('두 번째', '⟦calc_expense_total(expenses)⟧', '⟦24500⟧', { card: { ...SUMCALL, call: SUMCALL.call + ' ', at: 3, memo: [box('total', 24500)], tossed: true, give: num('24500') }, say: '24500', note: 'total = 0이 안에 있어 부를 때마다 새로 시작' }),
    b('빈 목록', '⟦calc_expense_total([])⟧', '⟦0⟧', { boards: [paper([])], card: { call: 'calc_expense_total([])', blanks: fill(SUMALL.blanks!, '[ ]'), at: 3, off: [2], give: num('0') }, say: '0' }),
  ]),
  ex('return을 지우면', { boards: [paper(EXP)], card: { ...SUMALL, body: SUMALL.body.slice(0, 3) } }, [
    b('부르기', '⟦calc_expense_total(expenses)⟧', '⟦None⟧', { card: { ...SUMCALL, at: 2, memo: [box('total', 24500)], tossed: true, give: NONE }, note: '계산은 했지만 건네지 않음' }),
    b('1000 더하기', '⟦None + 1000⟧', "⟦!TypeError: unsupported operand type(s) for +: 'NoneType' and 'int'⟧", { card: { give: NONE }, note: '에러가 난 줄과 원인이 있는 줄이 다름' }),
  ]),
]

export const SELECT: CardView = { name: 'select_expenses', blanks: [{ name: 'records' }, { name: 'category', preset: '"식비"' }], body: ['selected = []', 'for record in records:', '  if record["category"] == category:', '    selected.append(record)', 'return selected'], noWindow: true }
/* Choosing looks at the category only, so the date and the amount stay out of the drawing. */
const SHORT = ['date', 'amount'] as const
const choose = (category: string): FnExample => {
  const isDefault = category === '식비', code = isDefault ? 'select_expenses(expenses)' : `select_expenses(expenses, "${category}")`
  const got: Fields[] = []
  const blanks: Blank[] = [{ name: 'records', value: 'expenses', state: 'on' }, { name: 'category', preset: '"식비"', value: isDefault ? undefined : `"${category}"`, state: isDefault ? 'good' : 'on' }]
  return ex(isDefault ? '식비(기본값)' : category, { boards: [paper(EXP, { hide: SHORT })], card: SELECT, got: [paper([], { hide: SHORT }, 'selected')] }, [
    ...EXP.map((item, index) => {
      const ok = get(item, 'category') === category
      if (ok) got.push(item)
      return b(`${index + 1}바퀴`, `if ⟦"${get(item, 'category')}" == "${category}"⟧:`, `if ⟦${ok ? 'True' : 'False'}⟧:`, { boards: [paper(EXP, { hide: SHORT, walk: index, field: [index, 'category'] })], card: { ...(index === 0 ? { call: code, blanks } : {}), at: ok ? 3 : 2, off: ok ? [] : [3] }, got: [paper([...got], { hide: SHORT, good: ok ? [got.length - 1] : [] }, 'selected')], note: index === 0 && isDefault ? '분류를 비워 두어 기본값을 씀' : undefined })
    }),
    b('돌려받기', '⟦return selected⟧', `⟦${got.length ? got.length + '건' : '[]'}⟧`, { boards: [paper(EXP, { hide: SHORT })], card: { at: 4 }, got: [paper([...got], { hide: SHORT }, 'selected')], note: got.length ? '원본 expenses는 그대로 3건' : '에러가 아니라 빈 목록' }),
  ])
}
export const selectFn = [choose('식비'), choose('교통비'), choose('문화')]

export const COUNTL: CardView = { name: 'count_large', blanks: [{ name: 'records' }, { name: 'threshold', preset: '15000' }], body: ['count = 0', 'for record in records:', '  if record["amount"] >= threshold:', '    count += 1', 'return count'] }
export const FOOD = pick(EXP)
const bigger = (threshold?: number): FnExample => {
  const line = threshold ?? 15000, code = threshold ? `count_large(food, threshold=${threshold})` : 'count_large(food)'
  let count = 0
  const blanks: Blank[] = [{ name: 'records', value: 'food', state: 'on' }, { name: 'threshold', preset: '15000', value: threshold ? String(threshold) : undefined, state: threshold ? 'on' : 'good' }]
  return ex(threshold ? `기준 ${threshold}` : '기본 기준', { boards: [paper(FOOD, {}, 'food')], card: COUNTL }, [
    ...FOOD.map((item, index) => {
      const ok = amount(item) >= line
      if (ok) count += 1
      return b(`${index + 1}바퀴`, `if ⟦${amount(item)} >= ${line}⟧:`, `if ⟦${ok ? 'True' : 'False'}⟧:`, { boards: [paper(FOOD, { walk: index, field: [index, 'amount'], good: ok ? [index] : [] }, 'food')], card: { ...(index === 0 ? { call: code, blanks } : {}), at: ok ? 3 : 2, off: ok ? [] : [3], memo: [box('count', count, ok)] }, note: ok ? '같은 금액도 “이상”에 들어감' : undefined })
    }),
    b('돌려받기', '⟦return count⟧', `⟦${count}⟧`, { boards: [paper(FOOD, {}, 'food')], card: { at: 4, give: num(String(count)) }, say: String(count), note: threshold ? undefined : '합계는 23,000원이지만 한 건씩은 기준 아래' }),
  ])
}
export const countFn = [bigger(), bigger(14000)]

export const GROUP: CardView = { name: 'summarize_categories', blanks: [{ name: 'records' }], body: ['counts, totals = {}, {}', 'for record in records:', '  counts[…] = counts.get(…, 0) + 1', '  totals[…] = totals.get(…, 0) + record["amount"]', 'return counts, totals'], noWindow: true }
export const both = (rows: readonly Fields[], good: readonly string[] = []) => { const { counts, totals } = groups(rows); return [lockers('counts', counts, { good }), lockers('totals', totals, { good })] }
export const groupFn = [
  ex('두 값 받기', { boards: [paper(EXP, { hide: ['date', 'item'] })], card: GROUP, lockers: both([]) }, [
    ...EXP.map((item, index) => {
      const kind = String(get(item, 'category')), now = groups(EXP.slice(0, index + 1))
      const at = (cells: Fields) => cells.find(([name]) => name === kind)![1]
      return b(`${index + 1}바퀴`, `counts["${kind}"] · totals["${kind}"] + ⟦${amount(item)}⟧`, `⟦${at(now.counts)}⟧ · ⟦${at(now.totals)}⟧`, { boards: [paper(EXP, { hide: ['date', 'item'], walk: index, on: [index] })], card: { ...(index === 0 ? { call: 'summarize_categories(expenses)', blanks: fill(GROUP.blanks!, 'expenses') } : {}), at: 3 }, lockers: both(EXP.slice(0, index + 1), [kind]) })
    }),
    b('두 상자에 받기', '⟦counts, totals⟧ = summarize_categories(expenses)', '⟦딕셔너리 두 개⟧', { boards: [paper(EXP, { hide: ['date', 'item'] })], card: { at: 4 }, lockers: both(EXP), note: '8-3의 쟁반에 딕셔너리 두 개' }),
  ]),
  ex('빈 목록이면', { card: { ...GROUP, body: ['counts, totals = {}, {}', 'for record in records:', '  …', 'return counts, totals'] }, lockers: [] }, [
    b('부르기', '⟦summarize_categories([])⟧', '⟦({}, {})⟧', { card: { call: 'summarize_categories([])', blanks: fill(GROUP.blanks!, '[ ]'), at: 3, off: [2] }, lockers: both([]), say: `(${pyDict([])}, ${pyDict([])})`, note: '비어 있어도 두 개를 돌려줌' }),
  ]),
]

export const helpers = ['select_expenses', 'summarize_categories', 'calc_expense_total', 'count_large'] as const
/** The report and its helpers; `done` of them have handed their result up. `quiet` = nobody is working now. */
export const crew = (rows: readonly Fields[], done: number, category = '식비', quiet = false): Crew => {
  const chosen = pick(rows, category)
  const gives = [`${chosen.length}건`, `${groups(rows).counts.length}분류`, `${allOf(rows)} · ${allOf(chosen)}`, `${large(chosen)}건`]
  return { boss: 'show_expense_report(records, category)', cards: helpers.map((name, index) => ({ name, give: index < done ? gives[index] : undefined, on: !quiet && index === done - 1, done: index < done })) }
}
const maker = (done: boolean): Crew => ({ boss: 'make_expense_summary(records, category)', cards: [{ name: helpers[0], give: done ? '2건' : undefined, done }, { name: helpers[2], give: done ? '23000' : undefined, done }] })
export const showReport = [
  ex('보고서 부르기', { crew: crew(EXP, 0) }, [
    b('고르기', '⟦select_expenses(records, category)⟧', '⟦식비 2건⟧', { crew: crew(EXP, 1) }),
    b('나누기', '⟦summarize_categories(records)⟧', '⟦분류 2개⟧', { crew: crew(EXP, 2) }),
    b('더하기', '⟦calc_expense_total(…)⟧ 두 번', '⟦24500⟧ · ⟦23000⟧', { crew: crew(EXP, 3), note: '같은 함수를 자료만 바꿔 두 번' }),
    b('세기', '⟦count_large(selected)⟧', '⟦0⟧', { crew: crew(EXP, 4) }),
    b('보여 주기', '⟦print(…)⟧', '⟦일곱 줄⟧', { crew: crew(EXP, 4, '식비', true), say: report(EXP), note: '계산하는 함수에는 print가 없음' }),
  ]),
  ex('결과를 받으면', { crew: crew(EXP, 4, '식비', true), boxes: [box('result', '?')] }, [
    b('상자에 받기', 'result = ⟦show_expense_report(expenses)⟧', 'result: ⟦None⟧', { boxes: [box('result', 'None', true)], note: '보여 주기만 하고 건네지 않는 함수' }),
  ]),
  ex('요약을 돌려주면', { crew: maker(false), boxes: [box('summary', '?')] }, [
    b('두 함수 부르기', '⟦select_expenses(…)⟧ · ⟦calc_expense_total(selected)⟧', '⟦2건⟧ · ⟦23000⟧', { crew: maker(true) }),
    b('딕셔너리로 받기', 'summary = ⟦make_expense_summary(expenses)⟧', '⟦딕셔너리 하나⟧', { boxes: [box('summary', '{ … }', true)], say: "{'category': '식비', 'count': 2, 'total': 23000}", note: '화면 말고 다른 곳에도 쓸 수 있음' }),
  ]),
]

const change = (label: string, rows: readonly Fields[], act: string, note?: string, category = '식비'): FnExample => {
  const all = report(rows, category)
  return ex(label, { boards: [paper(EXP)], crew: crew(EXP, 4, '식비', true) }, [
    b(category === '식비' ? '자료 바꾸기' : '분류 바꾸기', `⟦${act}⟧`, category === '식비' ? `expenses: ⟦${rows.length}건⟧` : `category: ⟦"${category}"⟧`, { boards: [paper(rows, { on: rows.length > EXP.length ? [rows.length - 1] : [] })], crew: crew(rows, 0, category), note: '함수는 하나도 고치지 않음' }),
    b('보고서 다시 부르기', `⟦show_expense_report(expenses${category === '식비' ? '' : `, category="${category}"`})⟧`, `⟦${allOf(rows)}⟧ · ⟦${allOf(pick(rows, category))}⟧`, { boards: [paper(rows)], crew: crew(rows, 4, category, true), say: [all[0], all.find(line => line.startsWith('선택한'))!], note }),
  ])
}
export const changeData = [
  change('빈 목록', [], 'expenses = []', '마지막 줄에 내역이 없다는 안내가 나옴'),
  change('간식 추가', [...EXP, SNACK], '식비 · 간식 · 3000 추가'),
  change('환불', [...EXP, BACK], '식비 · 카페 환불 · -5000 추가', '환불도 기록 한 건'),
  change('같은 결제 또', [...EXP, EXP[0]], '식비 · 누리 카페 · 14000 추가', '같은 내용이어도 두 건'),
  change('교통비 고르기', EXP, 'category = "교통비"', '전체는 그대로, 선택한 결과만 바뀜', '교통비'),
]

const MOREFOOD = pick([...EXP, GROCERY])
const countCall = (code: string, threshold: number, preset = 15000, given = threshold !== preset): Partial<CardView> => ({ call: code, blanks: [{ name: 'records', value: 'food', state: 'on' }, { name: 'threshold', preset: String(preset), value: given ? String(threshold) : undefined, state: given ? 'on' : 'good' }], at: 4, give: num(String(large(MOREFOOD, threshold))) })
export const over = (threshold: number) => paper(MOREFOOD, { good: MOREFOOD.map((item, index) => amount(item) >= threshold ? index : -1).filter(index => index >= 0) }, 'food')
export const changeRule = [
  ex('기준만 바꿔 부르기', { boards: [paper(MOREFOOD, {}, 'food')], card: COUNTL }, [
    b('기본 15000', '⟦count_large(food)⟧', '⟦1⟧', { boards: [over(15000)], card: countCall('count_large(food)', 15000), note: '15,000원 장보기 한 건' }),
    b('14000으로', 'count_large(food, ⟦threshold=14000⟧)', '⟦2⟧', { boards: [over(14000)], card: countCall('count_large(food, threshold=14000)', 14000) }),
    b('15001로', 'count_large(food, ⟦threshold=15001⟧)', '⟦0⟧', { boards: [over(15001)], card: countCall('count_large(food, threshold=15001)', 15001), note: '식비 합계 38,000원은 계속 그대로' }),
  ]),
  ex('기본값을 고치기', { boards: [paper(MOREFOOD, {}, 'food')], card: COUNTL }, [
    b('def 다시 실행', 'def count_large(records, ⟦threshold=14000⟧):', '⟦새 카드로 바뀜⟧', { card: { blanks: [{ name: 'records' }, { name: 'threshold', preset: '14000', state: 'good' }] }, note: '고친 곳은 한 곳' }),
    b('직접 부르기', '⟦count_large(food)⟧', '⟦2⟧', { boards: [over(14000)], card: countCall('count_large(food)', 14000, 14000) }),
    b('보고서 부르기', '⟦show_expense_report(expenses)⟧', '⟦기준 이상 식비: 2건⟧', { card: countCall('count_large(selected)', 14000, 14000), note: '보고서도 같은 함수를 부르기 때문' }),
    b('15000을 직접 넣기', 'count_large(food, ⟦threshold=15000⟧)', '⟦1⟧', { boards: [over(15000)], card: countCall('count_large(food, threshold=15000)', 15000, 14000), note: '직접 넣은 값은 기본값을 쓰지 않음' }),
  ]),
]

export const DISCOUNT: CardView = { name: 'apply_discount', blanks: [{ name: 'total' }, { name: 'min_amount', preset: '20000' }, { name: 'rate', preset: '10' }], body: ['if total < min_amount:', '  return 0, total', 'discount = total * rate // 100', 'return discount, total - discount'] }
const dc = (act: string, total: number, code: string, opts: { least?: number; rate?: number; preset?: number; note?: string } = {}): FnBeat => {
  const { least, rate, preset = 20000, note } = opts
  const cut = total < (least ?? preset) ? 0 : Math.floor(total * (rate ?? 10) / 100), pay = total - cut
  return b(act, `⟦${code}⟧`, `⟦(${cut}, ${pay})⟧`, { card: { call: code, blanks: [{ name: 'total', value: String(total), state: 'on' }, { name: 'min_amount', preset: String(preset), value: least === undefined ? undefined : String(least), state: least === undefined ? 'good' : 'on' }, { name: 'rate', preset: '10', value: rate === undefined ? undefined : String(rate), state: rate === undefined ? 'good' : 'on' }], at: cut ? 3 : 1, off: cut ? [1] : [2, 3], give: { kind: 'tray', text: `(${cut}, ${pay})`, items: [String(cut), String(pay)] } }, note })
}
export const cafe = [
  ex('2만 원 문턱', { card: DISCOUNT }, [dc('네 잔 19,000원', 19000, 'apply_discount(19000)', { note: '기준보다 작아 먼저 return' }), dc('다섯 잔 24,500원', 24500, 'apply_discount(24500)'), dc('VIP는 20%', 24500, 'apply_discount(24500, min_amount=0, rate=20)', { least: 0, rate: 20 })]),
  ex('영수증과 요약', { crew: { boss: 'show_receipt(cart)', cards: [{ name: 'calc_total' }, { name: 'apply_discount' }] } }, [
    b('영수증', '⟦show_receipt(cart)⟧', '⟦낼 돈 22050원⟧', { crew: { boss: 'show_receipt(cart)', cards: [{ name: 'calc_total', give: '24500', done: true }, { name: 'apply_discount', give: '(2450, 22050)', done: true, on: true }] }, say: '합계 24500원 / 할인 2450원 / 낼 돈 22050원' }),
    b('장바구니 요약', '⟦show_summary(cart)⟧', '⟦낼 돈 22050원⟧', { crew: { boss: 'show_summary(cart)', cards: [{ name: 'count_items', give: '4종류', done: true }, { name: 'calc_total', give: '24500', done: true }, { name: 'apply_discount', give: '(2450, 22050)', done: true, on: true }] }, say: '4종류 5잔 / 합계 24500원 / 할인 2450원 / 낼 돈 22050원', note: '같은 함수가 계산했으니 금액이 같음' }),
  ]),
  ex('이번 주만 15,000원', { card: DISCOUNT }, [
    b('기본값 고치기', 'def apply_discount(total, ⟦min_amount=15000⟧, rate=10):', '⟦새 카드로 바뀜⟧', { card: { blanks: [{ name: 'total' }, { name: 'min_amount', preset: '15000', state: 'good' }, { name: 'rate', preset: '10' }] }, note: '영수증과 요약은 고치지 않음' }),
    dc('네 잔 19,000원', 19000, 'apply_discount(19000)', { preset: 15000, note: '두 화면의 금액이 함께 바뀜' }),
  ]),
]

/* 8-5 · 이름 짓기 */
export const nameChoices = [
  { label: '합계 계산', names: ['total', 'func1', 'calc_total'], good: 2, why: '무엇을(total) 어떻게(calc) 하는지 보임', code: 'calc_total(lunch)' },
  { label: '부가세 더하기', names: ['add_vat', 'vat', 'do_it'], good: 0, why: 'vat는 값의 이름처럼 보임', code: 'add_vat(5000)' },
  { label: '메뉴별로 세기', names: ['items2', 'count_items', 'counts'], good: 1, why: 'counts는 결과를 담는 변수에 어울림', code: 'counts = count_items(cart)' },
  { label: '나이 확인', names: ['age', 'age_func', 'check_age'], good: 2, why: 'func는 하는 일을 말해 주지 않음', code: 'check_age(25)' },
] as const
