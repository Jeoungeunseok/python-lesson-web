import type { Box } from './pictures05'
import type { CardView } from './pictures08'
import type { Page, Row } from './pictures09'
import type { Bench, BoxView, ItemView, ModBeat, ModExample, ModView, MoldView, Move } from './pictures10'
import { box, EXP, jsonRows, MENU, page, REFUND, reportText, SNACK, total } from './files09'
import { lockers } from './dicts07'

/* Lecture 10 · 모듈과 클래스, the examples. Examples are data: the picture at the start and what each
   press changes. Totals are added up from the same rows the picture shows, so the numbers cannot
   drift from the notebooks. The scene texts and help are in scenes10.ts. Outputs and error texts were
   run with Python 3.13 (docs/chapters/chapter-10.md). */

/* ---------------------------------------------------------------- builders */

const b = (act: string, from: string, to: string, more: Partial<Omit<ModBeat, 'act' | 'from' | 'to'>> = {}): ModBeat => ({ act, from, to, ...more })
const ex = (label: string, start: ModView, beats: readonly ModBeat[]): ModExample => ({ label, start, beats })
const into = (via: string, say?: string): Move => ({ dir: 'in', via, say })
const out = (via: string, say?: string): Move => ({ dir: 'out', via, say })
const cut = (via: string, say?: string): Move => ({ dir: 'cut', via, say })
export const shelf = (...boxes: BoxView[]) => ({ boxes })
export const pyShelf = (...boxes: BoxView[]) => ({ name: '파이썬 설치 폴더 · 파일', boxes })
export const OFF: Bench = { wiped: true }
const missing = (name: string, err?: string): BoxView => ({ name, cards: [], missing: true, err })
const W = (...boxes: Box[]): Bench => ({ vars: boxes })

export const RANDOM: BoxView = { name: 'random.py', cards: ['choice()', 'randint()'] }
export const onBench = (from: BoxView, more: Partial<BoxView> = {}): BoxView => ({ ...from, name: from.name.replace('.py', ''), ...more })
export const CAFE: BoxView = { name: 'cafe_tools.py', cards: ['count_items()', 'calc_total()', 'apply_discount()'] }
export const menuDict = lockers('menu', MENU)

/* ---------------------------------------------------------------- 10-1 */

const copy = (title: string, limit: number, state?: 'good' | 'bad' | 'on') => ({ title, lines: ['def count_large(…):', `기준 ${limit}`], state, mark: state ? 1 : undefined })
export const TOOLS: BoxView = { name: 'expense_tools.py', cards: ['calc_expense_total()', 'select_expenses()', 'count_large()'] }
export const copied = [
  ex('셀을 복사하면', { slips: [copy('노트북 A', 15000)] }, [
    b('노트북 B에 복사', '⟦def count_large(…)⟧', '⟦두 곳⟧', { slips: [copy('노트북 A', 15000), copy('노트북 B', 15000)], note: '정의 셀을 그대로 붙여 넣음' }),
    b('노트북 C에 복사', '⟦def count_large(…)⟧', '⟦세 곳⟧', { slips: [copy('노트북 A', 15000), copy('노트북 B', 15000), copy('노트북 C', 15000)] }),
    b('기준 바꾸기', 'threshold=⟦14000⟧', '⟦A만 바뀜⟧', { slips: [copy('노트북 A', 14000, 'good'), copy('노트북 B', 15000, 'bad'), copy('노트북 C', 15000, 'bad')], note: '에러가 없어서 두 곳이 옛 기준인 것을 모름' }),
  ]),
  ex('한 파일에 모으면', { bench: {}, shelf: shelf() }, [
    b('파일로 모으기', '⟦def …⟧ 세 개', '⟦expense_tools.py⟧', { shelf: shelf(TOOLS), note: '파일을 만드는 방법은 10-2에서 배움' }),
    b('노트북에서 가져오기', '⟦import expense_tools⟧', '⟦함수 세 개⟧', { move: into('import'), bench: { boxes: [onBench(TOOLS)] }, note: '어느 노트북에서든 같은 한 줄' }),
    b('기준 바꾸기', 'expense_tools.py · ⟦threshold=14000⟧', '⟦한 곳만 고침⟧', { shelf: shelf({ ...TOOLS, good: ['count_large()'] }), note: '노트북에 복사본이 없음' }),
  ]),
]

const PICKS = ['아메리카노', '카페라테', '바닐라라테', '콜드브루']
const picks = (good: readonly number[] = []) => [{ names: ['recommend'], cars: PICKS.map(name => ({ id: name, t: name })), good }]
export const wholeBox = [
  ex('추천 메뉴 뽑기', { trains: picks(), bench: {}, shelf: pyShelf(RANDOM) }, [
    b('상자 가져오기', '⟦import random⟧', '⟦random⟧ 사용 가능', { move: into('import'), bench: { boxes: [onBench(RANDOM)] }, note: '출력은 없음 · 상자가 작업대에 놓임' }),
    b('하나 뽑기', 'random.⟦choice(recommend)⟧', '⟦바닐라라테⟧', { trains: picks([2]), bench: { boxes: [onBench(RANDOM, { on: ['choice()'] })] }, say: '바닐라라테', note: '실행할 때마다 다를 수 있음' }),
    b('숫자 뽑기', 'random.⟦randint(1, 100)⟧', '⟦44⟧', { trains: picks(), bench: { boxes: [onBench(RANDOM, { on: ['randint()'] })] }, say: '44', note: '화면과 내 결과가 달라도 정상' }),
  ]),
  ex('100도 나올까', { ways: { label: '끝 번호 비교', list: [{ code: 'random.randint(1, 100)', say: '?' }, { code: 'range(1, 100)', say: '?' }] } }, [
    b('randint의 끝', 'random.⟦randint(1, 100)⟧', '1 ~ ⟦100⟧', { ways: { label: '끝 번호 비교', lit: 0, list: [{ code: 'random.randint(1, 100)', say: '1 ~ 100 · 끝도 나옴' }, { code: 'range(1, 100)', say: '?' }] } }),
    b('range의 끝', '⟦range(1, 100)⟧', '1 ~ ⟦99⟧', { ways: { label: '끝 번호 비교', lit: 1, list: [{ code: 'random.randint(1, 100)', say: '1 ~ 100 · 끝도 나옴' }, { code: 'range(1, 100)', say: '1 ~ 99 · 끝은 안 나옴' }] }, note: '함수마다 규칙이 다르니 처음 쓰면 결과를 찍어 봄' }),
  ]),
]

export const roundUp = [
  ex('손님 13명', { seats: { people: 13, size: 4 } }, [
    b('나누기', '⟦13 / 4⟧', '⟦3.25⟧', { say: '3.25', note: '4인 테이블 3.25개는 놓을 수 없음' }),
    b('몫만', '⟦13 // 4⟧', '⟦3⟧', { seats: { people: 13, size: 4, tables: 3 }, say: '3', note: '한 명이 서 있음' }),
    b('올림', '⟦math.ceil(13 / 4)⟧', '⟦4⟧', { seats: { people: 13, size: 4, tables: 4 }, say: '4', note: 'import math가 먼저' }),
  ]),
  ex('14,000원을 3명이', { boxes: [box('한 사람', '?'), box('모인 돈', '?')] }, [
    b('나누기', '⟦14000 / 3⟧', '⟦4666.666666666667⟧', { boxes: [box('한 사람', '4666.66…', true), box('모인 돈', '?')], note: '강의 03의 나누기' }),
    b('몫만', '⟦14000 // 3⟧', '⟦4666⟧', { boxes: [box('한 사람', 4666, true), box('모인 돈', 4666 * 3)], note: '3명이 내면 2원 모자람' }),
    b('올림', '⟦math.ceil(14000 / 3)⟧', '⟦4667⟧', { boxes: [box('한 사람', 4667, true), box('모인 돈', 4667 * 3)], note: '1원이 남지만 모자라지 않음' }),
  ]),
]

export const oneCard = [
  ex('한 장만 꺼내기', { bench: {}, shelf: pyShelf(RANDOM) }, [
    b('카드 꺼내기', 'from random import ⟦choice⟧', '⟦choice⟧ 사용 가능', { move: into('from … import'), bench: { loose: ['choice()'], looseOn: ['choice()'] }, note: '상자는 두고 카드 한 장만' }),
    b('바로 부르기', '⟦choice(recommend)⟧', '⟦콜드브루⟧', { bench: { loose: ['choice()'] }, say: '콜드브루', note: 'random.을 붙이지 않음' }),
    b('다른 카드 부르기', '⟦randint(1, 6)⟧', '⟦!NameError⟧', { shelf: pyShelf({ ...RANDOM, bad: ['randint()'] }), say: "NameError: name 'randint' is not defined", note: '아직 상자 안에 있음' }),
  ]),
  ex('두 장 꺼내기', { bench: {}, shelf: pyShelf(RANDOM) }, [
    b('쉼표로 이어 쓰기', 'from random import ⟦choice, randint⟧', '⟦두 장⟧', { move: into('from … import'), bench: { loose: ['choice()', 'randint()'], looseOn: ['choice()', 'randint()'] } }),
    b('부르기', '⟦randint(1, 6)⟧', '⟦3⟧', { bench: { loose: ['choice()', 'randint()'] }, say: '3', note: '주사위 · 실행할 때마다 다름' }),
  ]),
]

const forms = (lit?: number) => ({ label: '가져오는 세 모양', lit, list: [
  { code: 'import random', say: 'random.choice(…)' }, { code: 'from random import choice', say: 'choice(…)' }, { code: 'import random as rd', say: 'rd.choice(…)' },
] })
export const nickname = [
  ex('별명 붙이기', { bench: {}, shelf: pyShelf(RANDOM) }, [
    b('별명으로 가져오기', 'import random ⟦as rd⟧', '⟦rd⟧ 사용 가능', { move: into('import … as'), bench: { boxes: [onBench(RANDOM, { alias: 'rd' })] } }),
    b('별명으로 부르기', '⟦rd⟧.choice(recommend)', '⟦콜드브루⟧', { bench: { boxes: [onBench(RANDOM, { alias: 'rd', on: ['choice()'] })] }, say: '콜드브루' }),
    b('원래 이름으로', '⟦random⟧.choice(recommend)', '⟦!NameError⟧', { bench: { boxes: [onBench(RANDOM, { alias: 'rd' })] }, say: "NameError: name 'random' is not defined", note: '새 커널에서 별명으로만 가져왔을 때' }),
  ]),
  ex('세 모양 비교', { ways: forms() }, [
    b('상자째', '⟦import random⟧', '⟦random.choice(…)⟧', { ways: forms(0), note: '어느 상자 것인지 늘 보임' }),
    b('한 장만', '⟦from random import choice⟧', '⟦choice(…)⟧', { ways: forms(1), note: '짧게 씀' }),
    b('별명', '⟦import random as rd⟧', '⟦rd.choice(…)⟧', { ways: forms(2), note: '긴 이름을 줄임' }),
  ]),
]

export const wrongName = [
  ex('상자 이름', { bench: {}, shelf: pyShelf(RANDOM) }, [
    b('radnom 가져오기', '⟦import radnom⟧', '⟦!ModuleNotFoundError⟧', { move: cut('import'), shelf: pyShelf(RANDOM, missing('radnom')), say: "ModuleNotFoundError: No module named 'radnom'", note: '오타이거나 설치하지 않은 모듈' }),
  ]),
  ex('꺼낼 카드 이름', { bench: {}, shelf: pyShelf(RANDOM) }, [
    b('choise 꺼내기', 'from random import ⟦choise⟧', '⟦!ImportError⟧', { move: cut('from … import'), shelf: pyShelf({ ...RANDOM, lacks: 'choise' }), say: "ImportError: cannot import name 'choise' from 'random' (…/random.py)", note: '상자는 있지만 그런 카드가 없음' }),
  ]),
  ex('점 뒤의 이름', { bench: { boxes: [onBench(RANDOM)] } }, [
    b('choise 부르기', 'random.⟦choise⟧(recommend)', '⟦!AttributeError⟧', { bench: { boxes: [onBench(RANDOM, { lacks: 'choise' })] }, say: "AttributeError: module 'random' has no attribute 'choise'", note: '상자를 가져온 뒤 점 뒤를 틀림' }),
  ]),
]

const kinds = (lit?: number) => ({ label: '모듈 세 종류', lit, list: [
  { code: 'random · math · json', say: '기본 모듈 · import만' }, { code: 'pandas · numpy', say: '설치한 모듈 · pip install' }, { code: 'cafe_tools', say: '내가 만든 모듈 · 내 .py 파일' },
] })
export const whatIsBox = [
  ex('상자를 열면', { bench: { boxes: [onBench(RANDOM)] }, shelf: pyShelf(RANDOM) }, [
    b('상자 출력하기', 'print(⟦random⟧)', '⟦모듈과 파일 위치⟧', { say: "<module 'random' from '…/python3.13/random.py'>", note: '위치는 컴퓨터마다 다름' }),
    b('파일 열어 보기', '⟦random.py⟧', '⟦def가 들어 있음⟧', { shelf: pyShelf({ ...RANDOM, lines: ['…', 'def choice(…):', '    …', 'def randint(…):', '    …'], at: 1 }), note: '누군가 미리 적어 둔 파이썬 코드' }),
  ]),
  ex('모듈 세 종류', { ways: kinds() }, [
    b('기본 모듈', '⟦import random⟧', '⟦바로 가져옴⟧', { ways: kinds(0), note: '파이썬과 함께 설치됨' }),
    b('설치한 모듈', '⟦pip install pandas⟧ → import', '⟦설치 뒤 가져옴⟧', { ways: kinds(1), note: '강의 12에서 씀' }),
    b('내가 만든 모듈', '⟦import cafe_tools⟧', '⟦내 파일을 가져옴⟧', { ways: kinds(2), note: '10-2에서 만듦' }),
  ]),
]

export const coupon = [
  ex('쿠폰 번호', { bench: {}, shelf: pyShelf(RANDOM) }, [
    b('상자 가져오기', '⟦import random⟧', '⟦random⟧ 사용 가능', { move: into('import'), bench: { boxes: [onBench(RANDOM)] } }),
    b('번호 뽑기', 'random.⟦randint(1000, 9999)⟧', '⟦4821⟧', { bench: { boxes: [onBench(RANDOM, { on: ['randint()'] })] }, say: '쿠폰 번호: 4821', note: '언제나 네 자리 · 값은 매번 다름' }),
  ]),
  ex('손님 27명', { seats: { people: 27, size: 6 } }, [
    b('나누기', '⟦27 / 6⟧', '⟦4.5⟧', { seats: { people: 27, size: 6, tables: 4 }, note: '네 개면 세 명이 서 있음' }),
    b('올림', '⟦math.ceil(27 / 6)⟧', '⟦5⟧', { seats: { people: 27, size: 6, tables: 5 }, say: '필요한 테이블: 5개' }),
  ]),
]

/* ---------------------------------------------------------------- 10-2 */

export const writeFile = [
  ex('파일로 저장하기', { bench: {}, shelf: shelf() }, [
    b('셀 실행', '⟦%%writefile cafe_tools.py⟧', '⟦cafe_tools.py⟧', { move: out('%%writefile'), shelf: shelf(CAFE), say: 'Writing cafe_tools.py', note: '셀 내용을 실행하지 않고 저장만 함' }),
    b('바로 부르기', '⟦calc_total⟧(["콜드브루"])', '⟦!NameError⟧', { say: "NameError: name 'calc_total' is not defined", note: '파일에만 있고 작업대에는 없음' }),
    b('한 번 더 실행', '⟦%%writefile cafe_tools.py⟧', '⟦덮어씀⟧', { move: out('%%writefile'), say: 'Overwriting cafe_tools.py', note: '강의 09의 "w"처럼 새로 씀' }),
  ]),
  ex('첫 줄이 아니면', { bench: {}, shelf: shelf() }, [
    b('주석 아래에 쓰면', '# 카페 도구 ↵ ⟦%%writefile …⟧', '⟦!UsageError⟧', { move: cut('%%writefile', '저장되지 않음'), say: 'UsageError: Line magic function `%%writefile` not found.', note: '셀의 맨 첫 줄에 있어야 함' }),
  ]),
]

const inCafe = onBench(CAFE)
export const useMine = [
  ex('꺼내 쓰기', { bench: {}, shelf: shelf(CAFE) }, [
    b('내 상자 가져오기', '⟦import cafe_tools⟧', '⟦cafe_tools⟧ 사용 가능', { move: into('import'), bench: { boxes: [inCafe] }, note: '.py는 쓰지 않음' }),
    b('할인 계산', 'cafe_tools.⟦apply_discount(24500)⟧', '⟦(2450, 22050)⟧', { bench: { boxes: [{ ...inCafe, on: ['apply_discount()'] }] }, say: '(2450, 22050)', note: '강의 08의 함수 그대로' }),
    b('개수 세기', 'cafe_tools.⟦count_items([…])⟧', '⟦딕셔너리⟧', { bench: { boxes: [{ ...inCafe, on: ['count_items()'] }] }, say: "{'아메리카노': 2, '카페라테': 1}" }),
  ]),
  ex('.py까지 쓰면', { bench: {}, shelf: shelf(CAFE) }, [
    b('확장자까지', 'import ⟦cafe_tools.py⟧', '⟦!ModuleNotFoundError⟧', { move: cut('import'), say: "ModuleNotFoundError: No module named 'cafe_tools.py'; 'cafe_tools' is not a package", note: '파일 이름에서 .py를 뺀 것이 모듈 이름' }),
  ]),
  ex('다른 폴더에 있으면', { bench: {}, shelf: shelf(missing('cafe_tools.py')) }, [
    b('가져오기', '⟦import cafe_tools⟧', '⟦!ModuleNotFoundError⟧', { move: cut('import'), say: "ModuleNotFoundError: No module named 'cafe_tools'", note: '현재 작업 폴더에 파일이 있는지 확인' }),
  ]),
]

const calcLines = (blanks: string) => [`def calc_total(${blanks}):`, '    total = 0', '    for item in items:', '        total += menu[item]', '    return total']
const opened = (blanks: string, more: Partial<BoxView> = {}): BoxView => ({ ...CAFE, lines: calcLines(blanks), tag: '세 함수 중 calc_total만 그림', ...more })
export const ownFile = [
  ex('menu를 못 찾음', { bench: { loose: ['cafe_tools'] }, shelf: shelf(opened('items')) }, [
    b('메뉴판 만들기', '⟦menu = {…}⟧', 'menu: ⟦4칸⟧', { bench: { loose: ['cafe_tools'], dict: menuDict }, note: '노트북에 만든 변수' }),
    b('합계 구하기', 'cafe_tools.⟦calc_total(cart)⟧', '⟦!NameError⟧', { move: cut('menu', '파일 안에서 안 보임'), shelf: shelf(opened('items', { badAt: 3 })), say: "NameError: name 'menu' is not defined", note: '멈춘 곳은 내 셀이 아니라 cafe_tools.py 안' }),
  ]),
  ex('빈칸으로 건네기', { bench: { loose: ['cafe_tools'], dict: menuDict }, shelf: shelf(opened('items')) }, [
    b('빈칸 늘리기', 'def calc_total(items⟦, menu⟧):', '⟦매개변수 두 개⟧', { shelf: shelf(opened('items, menu', { at: 0, state: 'new' })), note: '고친 뒤 Restart하고 다시 가져옴' }),
    b('함께 건네기', 'cafe_tools.calc_total(cart, ⟦menu⟧)', '⟦24500⟧', { move: out('menu', '인수로 건네기'), shelf: shelf(opened('items, menu', { at: 3, state: 'new' })), say: '24500', note: '8-2의 매개변수와 인수' }),
  ]),
]

const oldBox: BoxView = { name: 'cafe_tools.py', cards: ['calc_total(items)'] }
const newBox: BoxView = { name: 'cafe_tools.py', cards: ['calc_total(items, menu)'], state: 'new', tag: '고친 파일' }
export const readOnce = [
  ex('고치고 다시 import', { bench: { boxes: [onBench(oldBox)] }, shelf: shelf(oldBox) }, [
    b('파일 고치기', '⟦%%writefile cafe_tools.py⟧', '⟦빈칸 두 개⟧', { shelf: shelf(newBox), say: 'Overwriting cafe_tools.py', note: '작업대의 상자는 그대로' }),
    b('다시 import', '⟦import cafe_tools⟧', '⟦다시 읽지 않음⟧', { move: { dir: 'stay', via: 'import' }, bench: { boxes: [onBench(oldBox, { state: 'old', tag: '아까 가져온 상자' })] }, note: '에러도 안내도 없음' }),
    b('부르기', 'cafe_tools.calc_total(⟦cart, menu⟧)', '⟦!TypeError⟧', { bench: { boxes: [onBench(oldBox, { state: 'old', tag: '아까 가져온 상자', bad: ['calc_total(items)'] })] }, say: 'TypeError: calc_total() takes 1 positional argument but 2 were given', note: '고치기 전 모양으로 일함' }),
  ]),
  ex('Restart하면', { bench: { boxes: [onBench(oldBox, { state: 'old', tag: '아까 가져온 상자' })] }, shelf: shelf(newBox) }, [
    b('커널 Restart', '⟦Restart⟧', '⟦작업대가 비워짐⟧', { bench: OFF, note: 'menu와 cart도 함께 사라짐' }),
    b('가져오기', '⟦import cafe_tools⟧', '⟦새 상자⟧', { move: into('import'), bench: { boxes: [onBench(newBox, { tag: '새로 읽은 상자' })] } }),
    b('자료 만들고 부르기', 'cafe_tools.calc_total(⟦cart, menu⟧)', '⟦24500⟧', { bench: { boxes: [onBench(newBox, { tag: '새로 읽은 상자', good: ['calc_total(items, menu)'] })] }, say: '24500', note: 'menu와 cart를 다시 만든 뒤' }),
  ]),
]

export const fromMine = [
  ex('함수만 꺼내기', { bench: W(box('total', '?'), box('pay', '?')), shelf: shelf(CAFE) }, [
    b('두 장 꺼내기', 'from cafe_tools import ⟦calc_total, apply_discount⟧', '⟦두 장⟧', { move: into('from … import'), bench: { loose: ['calc_total()', 'apply_discount()'], looseOn: ['calc_total()', 'apply_discount()'], vars: [box('total', '?'), box('pay', '?')] } }),
    b('합계', 'total = ⟦calc_total(cart, menu)⟧', 'total: ⟦24500⟧', { bench: { loose: ['calc_total()', 'apply_discount()'], looseOn: ['calc_total()'], vars: [box('total', 24500, true), box('pay', '?')] } }),
    b('할인', 'discount, pay = ⟦apply_discount(total)⟧', 'pay: ⟦22050⟧', { bench: { loose: ['calc_total()', 'apply_discount()'], looseOn: ['apply_discount()'], vars: [box('total', 24500), box('pay', 22050, true)] }, say: '24500 2450 22050', note: '8-6과 같은 값 · 놓인 자리만 바뀜' }),
  ]),
]

const shopLines = ['SHOP_NAME = "누리 카페"', '', 'def open_status(hour):', '    if 8 <= hour < 22:', '        return "영업 중"', '    return "준비 중"']
const SHOP: BoxView = { name: 'shop_info.py', cards: [], lines: shopLines }
const shopBench: Bench = { boxes: [{ name: 'shop_info', cards: ['SHOP_NAME', 'open_status()'] }] }
const statusBeat = (hour: number) => { const open = hour >= 8 && hour < 22; return b(`${hour}시`, `shop_info.open_status(⟦${hour}⟧)`, `⟦${open ? '영업 중' : '준비 중'}⟧`, { shelf: shelf({ ...SHOP, at: open ? 4 : 5 }), say: `누리 카페 ${open ? '영업 중' : '준비 중'}` }) }
export const shopInfo = [
  ex('만들고 불러 보기', { bench: {}, shelf: shelf() }, [
    b('모듈 만들기', '⟦%%writefile shop_info.py⟧', '⟦shop_info.py⟧', { move: out('%%writefile'), shelf: shelf(SHOP), note: '변수도 함수도 함께 담김' }),
    b('가져오기', '⟦import shop_info⟧', '⟦shop_info⟧ 사용 가능', { move: into('import'), bench: shopBench }),
    statusBeat(9), statusBeat(23),
  ]),
  ex('경계 시각', { bench: shopBench, shelf: shelf(SHOP) }, [statusBeat(7), statusBeat(8), statusBeat(22)]),
]

/* ---------------------------------------------------------------- 10-3 */

const types = (lit?: number) => ({ label: '값과 틀', lit, list: [
  { code: '"아메리카노"', say: 'str 틀' }, { code: '4500', say: 'int 틀' }, { code: '["콜드브루"]', say: 'list 틀' }, { code: '{"콜드브루": …}', say: 'dict 틀' },
] })
export const seenClass = [
  ex('type()으로 보기', { ways: types() }, ([['"아메리카노"', 'str'], ['4500', 'int'], ['["콜드브루"]', 'list'], ['{"콜드브루": 5000}', 'dict']] as const).map(([code, kind], index) =>
    b(['문자열', '정수', '리스트', '딕셔너리'][index], `print(type(⟦${code}⟧))`, `⟦<class '${kind}'>⟧`, { ways: types(index), say: `<class '${kind}'>`, note: index ? undefined : '강의 02부터 보던 class' }))),
]

export const DRINK: MoldView = { name: 'Drink', slots: ['name', 'price'] }
export const drink = (tag: string | undefined, name: string, price: number, more: Partial<ItemView> = {}): ItemView => ({ tag, of: 'Drink', fields: [['name', name], ['price', String(price)]], ...more })
const D1 = drink('d1', '아메리카노', 4500), D2 = drink('d2', '카페라테', 5000)

export const byDict = [
  ex('딕셔너리로', { dicts: [lockers('drink1', []), lockers('drink2', [])] }, [
    b('첫 음료', 'drink1 = {⟦"name"⟧: …, ⟦"price"⟧: 4500}', 'drink1: ⟦두 칸⟧', { dicts: [lockers('drink1', [['name', '아메리카노'], ['price', 4500]]), lockers('drink2', [])], note: '칸 이름을 손으로 적음' }),
    b('둘째 음료', 'drink2 = {"name": …, ⟦"prise"⟧: 5000}', 'drink2: ⟦두 칸⟧', { dicts: [lockers('drink1', [['name', '아메리카노'], ['price', 4500]]), lockers('drink2', [['name', '카페라테'], ['prise', 5000]])], note: '오타가 났지만 에러는 없음' }),
    b('가격 더하기', 'drink1["price"] + drink2[⟦"price"⟧]', '⟦!KeyError⟧', { dicts: [lockers('drink1', [['name', '아메리카노'], ['price', 4500]]), lockers('drink2', [['name', '카페라테'], ['prise', 5000]], { bad: ['prise'] })], say: "KeyError: 'price'", note: '만들 때가 아니라 쓸 때 멈춤' }),
  ]),
  ex('틀로', { molds: [DRINK], items: [{ tag: 'd1', of: 'Drink', state: 'raw', fields: [] }, { tag: 'd2', of: 'Drink', state: 'raw', fields: [] }] }, [
    b('첫 음료', 'd1 = ⟦Drink("아메리카노", 4500)⟧', 'd1: ⟦두 칸⟧', { items: [D1, { tag: 'd2', of: 'Drink', state: 'raw', fields: [] }], note: '칸 이름은 틀에 한 번만 적혀 있음' }),
    b('둘째 음료', 'd2 = ⟦Drink("카페라테", 5000)⟧', 'd2: ⟦두 칸⟧', { items: [D1, D2] }),
    b('가격 더하기', '⟦d1.price + d2.price⟧', '⟦9500⟧', { items: [{ ...D1, mark: ['price'] }, { ...D2, mark: ['price'] }], say: '9500' }),
  ]),
]

export const mold = [
  ex('틀 만들고 찍기', { molds: [{ ...DRINK, state: 'none' }] }, [
    b('틀 만들기', '⟦class Drink:⟧ …', '⟦출력 없음⟧', { molds: [{ ...DRINK, on: ['name', 'price'] }], note: 'def처럼 만들어 두기만 함' }),
    b('하나 찍기', 'd1 = ⟦Drink("아메리카노", 4500)⟧', 'd1: ⟦붕어빵 하나⟧', { molds: [DRINK], items: [D1] }),
    b('하나 더 찍기', 'd2 = ⟦Drink("카페라테", 5000)⟧', 'd2: ⟦붕어빵 하나 더⟧', { items: [D1, D2] }),
    b('어느 틀에서?', 'print(⟦type(d1)⟧)', "⟦<class '__main__.Drink'>⟧", { molds: [{ ...DRINK, state: 'on' }], say: "<class '__main__.Drink'>", note: '__main__은 지금 이 노트북에서 만들었다는 뜻' }),
  ]),
  ex('속 꺼내기', { molds: [DRINK], items: [D1, D2] }, [
    b('d1의 이름', 'd1.⟦name⟧', '⟦아메리카노⟧', { items: [{ ...D1, mark: ['name'] }, D2], say: '아메리카노' }),
    b('d2의 가격', 'd2.⟦price⟧', '⟦5000⟧', { items: [D1, { ...D2, mark: ['price'] }], say: '5000', note: '딕셔너리는 ["price"], 인스턴스는 .price' }),
  ]),
]

const initCard = (body: readonly string[]): CardView => ({ name: '__init__', blanks: [{ name: 'self' }, { name: 'name' }, { name: 'price' }], body, noWindow: true })
const filled = [{ name: 'self', value: '새 붕어빵' }, { name: 'name', value: '아메리카노' }, { name: 'price', value: '4500' }] as const
const raw = (tag: string, fields: ItemView['fields'] = [], mark?: readonly string[]): ItemView => ({ tag, of: 'Drink', state: 'raw', fields, mark })
export const initOrder = [
  ex('네 걸음', { card: initCard(['self.name = name', 'self.price = price']), items: [raw('self')] }, [
    b('① 빈 붕어빵', '⟦Drink("아메리카노", 4500)⟧', 'self: ⟦빈 붕어빵⟧', { card: { call: 'Drink("아메리카노", 4500)', blanks: [{ ...filled[0], state: 'on' }, { name: 'name' }, { name: 'price' }] }, note: '파이썬이 새로 하나를 준비함' }),
    b('② 속 받기', '__init__(self, ⟦"아메리카노", 4500⟧)', 'name · price: ⟦채워짐⟧', { card: { blanks: [filled[0], { ...filled[1], state: 'on' }, { ...filled[2], state: 'on' }] }, note: '__init__이 저절로 실행됨' }),
    b('③ 이름 담기', '⟦self.name⟧ = name', 'name 칸: ⟦아메리카노⟧', { card: { blanks: filled, at: 0 }, items: [raw('self', [['name', '아메리카노']], ['name'])] }),
    b('③ 가격 담기', '⟦self.price⟧ = price', 'price 칸: ⟦4500⟧', { card: { at: 1 }, items: [raw('self', [['name', '아메리카노'], ['price', '4500']], ['price'])] }),
    b('④ d1이 받기', '⟦d1⟧ = …', 'd1: ⟦다 된 붕어빵⟧', { card: {}, items: [D1], note: '__init__에 return은 쓰지 않음' }),
  ]),
  ex('self.을 빼면', { card: initCard(['name = name', 'price = price']), items: [raw('self')] }, [
    b('찍기', 'd1 = ⟦Drink("아메리카노", 4500)⟧', 'd1: ⟦속이 빈 붕어빵⟧', { card: { call: 'Drink("아메리카노", 4500)', blanks: filled, memo: [box('name', '아메리카노'), box('price', '4500')], tossed: true }, items: [raw('d1')], note: '에러 없음 · 메모지에 적고 버림(8-4)' }),
    b('이름 꺼내기', 'd1.⟦name⟧', '⟦!AttributeError⟧', { card: { memo: undefined }, items: [{ ...raw('d1'), lacks: 'name' }], say: "AttributeError: 'Drink' object has no attribute 'name'" }),
  ]),
]

export const apart = [
  ex('d1만 바꾸면', { molds: [DRINK], items: [D1, D2] }, [
    b('가격 바꾸기', 'd1.⟦price⟧ = 4800', 'd1.price: ⟦4800⟧', { items: [{ ...drink('d1', '아메리카노', 4800), mark: ['price'] }, D2] }),
    b('둘 다 출력', 'print(⟦d1.price⟧) · print(⟦d2.price⟧)', '⟦4800⟧ · ⟦5000⟧', { items: [drink('d1', '아메리카노', 4800), D2], say: ['4800', '5000'], note: 'd2는 그대로' }),
  ]),
  ex('이름표만 더하면', { molds: [DRINK], items: [D1] }, [
    b('d3에 담기', 'd3 = ⟦d1⟧', '⟦같은 붕어빵⟧', { items: [{ ...D1, tag: 'd1 · d3' }], note: '새로 찍지 않음 · Drink(…)가 없음' }),
    b('d3의 가격 바꾸기', 'd3.⟦price⟧ = 4800', 'd1.price: ⟦4800⟧', { items: [{ ...drink('d1 · d3', '아메리카노', 4800), mark: ['price'] }], say: '4800', note: '강의 05의 이름표 둘인 기차와 같음' }),
  ]),
]

export const twoSlips = [
  ex('속을 빠뜨리면', { molds: [DRINK], items: [{ tag: 'd3', of: 'Drink', state: 'raw', fields: [] }] }, [
    b('하나만 넣기', 'd3 = Drink(⟦"콜드브루"⟧)', '⟦!TypeError⟧', { molds: [{ ...DRINK, bad: ['price'] }], items: [{ tag: 'd3', of: 'Drink', state: 'bad', fields: [['name', '콜드브루']], lacks: 'price' }], say: "TypeError: Drink.__init__() missing 1 required positional argument: 'price'", note: '만드는 순간 알려 줌' }),
  ]),
  ex('없는 칸을 읽으면', { molds: [DRINK], items: [D1] }, [
    b('오타로 읽기', 'print(d1.⟦prise⟧)', '⟦!AttributeError⟧', { items: [{ ...D1, lacks: 'prise' }], say: "AttributeError: 'Drink' object has no attribute 'prise'", note: 'attribute = 속성' }),
  ]),
  ex('없는 칸에 담으면', { molds: [DRINK], items: [D1] }, [
    b('오타로 담기', 'd1.⟦prise⟧ = 4800', '⟦새 칸이 생김⟧', { items: [{ ...D1, fields: [...D1.fields, ['prise', '4800']], mark: ['prise'] }], note: '에러 없음' }),
    b('가격 확인', 'print(d1.⟦price⟧)', '⟦4500⟧', { items: [{ ...D1, fields: [...D1.fields, ['prise', '4800']], mark: ['price'] }], say: '4500', note: '바꾸려던 칸은 그대로' }),
  ]),
]

const MEMBER: MoldView = { name: 'Member', slots: ['name', 'grade'] }
const person = (tag: string, name: string, grade: string, more: Partial<ItemView> = {}): ItemView => ({ tag, of: 'Member', fields: [['name', name], ['grade', grade]], ...more })
export const member = [
  ex('회원 두 명', { molds: [{ ...MEMBER, state: 'none' }] }, [
    b('틀 만들기', '⟦class Member:⟧ …', '⟦칸 두 개⟧', { molds: [MEMBER] }),
    b('두 명 찍기', '⟦Member("김민수", "일반")⟧ · ⟦Member("이서연", "VIP")⟧', '⟦두 명⟧', { items: [person('m1', '김민수', '일반'), person('m2', '이서연', 'VIP')] }),
    b('출력하기', 'print(f"⟦{m1.name}⟧님 (⟦{m1.grade}⟧)") …', '⟦두 줄⟧', { say: ['김민수님 (일반)', '이서연님 (VIP)'] }),
  ]),
  ex('등급을 바꾸면', { molds: [MEMBER], items: [person('m1', '김민수', '일반'), person('m2', '이서연', 'VIP')] }, [
    b('한 명만 바꾸기', 'm1.⟦grade⟧ = "골드"', 'm1.grade: ⟦골드⟧', { items: [person('m1', '김민수', '골드', { mark: ['grade'] }), person('m2', '이서연', 'VIP')], say: ['김민수님 (골드)', '이서연님 (VIP)'] }),
  ]),
]

/* ---------------------------------------------------------------- 10-4 */

const DRINK4: MoldView = { ...DRINK, can: ['label()', 'sale_price()'] }
const AME = drink('americano', '아메리카노', 4500), LATTE = drink('latte', '카페라테', 5000)
export const inMold = [
  ex('붕어빵에게 시키기', { molds: [DRINK4], items: [AME, LATTE] }, [
    b('라벨 말하기', '⟦americano.label()⟧', '⟦아메리카노 4500원⟧', { molds: [{ ...DRINK4, on: ['label()'] }], items: [{ ...AME, say: '아메리카노 4500원' }, LATTE] }),
    b('라테에게도', '⟦latte.label()⟧', '⟦카페라테 5000원⟧', { items: [{ ...AME, say: '아메리카노 4500원' }, { ...LATTE, say: '카페라테 5000원' }], note: '메서드는 하나, 대답은 저마다' }),
    b('10% 할인가', 'americano.⟦sale_price(10)⟧', '⟦4050⟧', { molds: [{ ...DRINK4, on: ['sale_price()'] }], items: [{ ...AME, say: '4050' }, LATTE], note: '4500 - 4500 * 10 // 100' }),
  ]),
  ex('괄호를 빼면', { molds: [DRINK4], items: [AME] }, [
    b('이름만 쓰기', 'print(americano.⟦label⟧)', '⟦메서드 자체⟧', { say: '<bound method Drink.label of <__main__.Drink object at 0x…>>', note: '에러 없음 · 부르지 않음' }),
    b('괄호 붙이기', 'print(americano.⟦label()⟧)', '⟦아메리카노 4500원⟧', { items: [{ ...AME, say: '아메리카노 4500원' }], say: '아메리카노 4500원' }),
  ]),
]

const labelCard: CardView = { name: 'label', blanks: [{ name: 'self' }], body: ['return f"{self.name} {self.price}원"'] }
const callLabel = (label: string, who: string, call: string, text: string) => ex(label, { card: labelCard }, [
  b('부르기', `⟦${call}⟧`, `self: ⟦${who}⟧`, { card: { call, blanks: [{ name: 'self', value: who, state: 'on' }] }, note: call.startsWith('Drink') ? '직접 넣음' : '점 앞의 값이 저절로 들어감' }),
  b('돌려받기', 'f"⟦{self.name}⟧ ⟦{self.price}⟧원"', `⟦${text}⟧`, { card: { at: 0, blanks: [{ name: 'self', value: who }], give: { kind: 'value', text } }, note: call.startsWith('Drink') ? 'americano.label()과 같은 일' : undefined }),
])
export const selfSlot = [
  callLabel('americano', 'americano', 'americano.label()', '아메리카노 4500원'),
  callLabel('latte', 'latte', 'latte.label()', '카페라테 5000원'),
  callLabel('틀 이름으로', 'americano', 'Drink.label(americano)', '아메리카노 4500원'),
  ex('값도 주면', { card: { name: 'sale_price', blanks: [{ name: 'self' }, { name: 'rate' }], body: ['return self.price', '    - self.price * rate // 100'] } }, [
    b('부르기', '⟦americano⟧.sale_price(⟦10⟧)', 'self: ⟦americano⟧ · rate: ⟦10⟧', { card: { call: 'americano.sale_price(10)', blanks: [{ name: 'self', value: 'americano', state: 'on' }, { name: 'rate', value: '10', state: 'on' }] }, note: '괄호 안의 값은 self 다음 칸부터' }),
    b('돌려받기', '⟦4500 - 4500 * 10 // 100⟧', '⟦4050⟧', { card: { at: 0, blanks: [{ name: 'self', value: 'americano' }, { name: 'rate', value: '10' }], give: { kind: 'value', text: '4050' } } }),
  ]),
]

const CART: MoldView = { name: 'Cart', slots: ['table', 'items'], can: ['add()', 'total()', 'receipt()'] }
const cartOf = (tag: string, table: string, items: readonly string[], more: Partial<ItemView> & { good?: readonly number[] } = {}): ItemView => { const { good, ...rest } = more; return { tag, of: 'Cart', kind: 'slip', fields: [['table', table]], list: { name: 'items', items, good }, ...rest } }
const A = '아메리카노 4500원', L = '카페라테 5000원', C = '콜드브루 5000원'
export const carts = [
  ex('테이블마다 하나씩', { molds: [CART], items: [cartOf('cart1', '1번 테이블', []), cartOf('cart2', '2번 테이블', [])] }, [
    b('1번에 담기', 'cart1.⟦add(americano)⟧', 'cart1.items: ⟦1개⟧', { molds: [{ ...CART, on: ['add()'] }], items: [cartOf('cart1', '1번 테이블', [A], { good: [0] }), cartOf('cart2', '2번 테이블', [])], note: 'self는 cart1' }),
    b('1번에 하나 더', 'cart1.⟦add(latte)⟧', 'cart1.items: ⟦2개⟧', { items: [cartOf('cart1', '1번 테이블', [A, L], { good: [1] }), cartOf('cart2', '2번 테이블', [])] }),
    b('2번에 담기', 'cart2.⟦add(coldbrew)⟧', 'cart2.items: ⟦1개⟧', { items: [cartOf('cart1', '1번 테이블', [A, L]), cartOf('cart2', '2번 테이블', [C], { good: [0] })], note: 'self는 cart2 · 1번은 그대로' }),
    b('합계', 'cart1.⟦total()⟧ · cart2.⟦total()⟧', '⟦9500⟧ · ⟦5000⟧', { molds: [{ ...CART, on: ['total()'] }], items: [cartOf('cart1', '1번 테이블', [A, L], { say: '9500' }), cartOf('cart2', '2번 테이블', [C], { say: '5000' })] }),
  ]),
  ex('리스트 하나였다면', { trains: [{ names: ['cart'], cars: [] }] }, [
    b('1번이 담기', 'cart.append(⟦"아메리카노"⟧)', 'cart: ⟦1개⟧', { trains: [{ names: ['cart'], cars: [{ id: 'a', t: '아메리카노' }], good: [0] }] }),
    b('2번이 담기', 'cart.append(⟦"콜드브루"⟧)', 'cart: ⟦2개⟧', { trains: [{ names: ['cart'], cars: [{ id: 'a', t: '아메리카노' }, { id: 'c', t: '콜드브루' }], bad: [0, 1] }], note: '어느 테이블 것인지 알 수 없음' }),
  ]),
]

export const noSelf = [
  ex('첫 빈칸을 빼면', { card: { name: 'add', blanks: [{ name: 'drink' }], body: ['self.items.append(drink)'], noWindow: true } }, [
    b('담기', '⟦cart3⟧.add(⟦americano⟧)', '⟦!TypeError⟧', { card: { call: 'cart3.add(americano)', blanks: [{ name: 'drink', value: 'cart3', state: 'bad' }], extra: 'americano', err: { at: 'call', text: 'TypeError' } }, say: 'TypeError: Cart.add() takes 1 positional argument but 2 were given', note: '하나를 줬지만 cart3까지 둘' }),
    b('self 넣기', 'def add(⟦self⟧, drink):', '⟦자리 두 개⟧', { card: { call: 'cart3.add(americano)', blanks: [{ name: 'self', value: 'cart3', state: 'good' }, { name: 'drink', value: 'americano', state: 'good' }], at: 0 }, note: '첫 빈칸은 언제나 self' }),
  ]),
  ex('self.을 빼면', { card: { name: '__init__', blanks: [{ name: 'self', value: 'cart3' }, { name: 'table', value: '3번 테이블' }], body: ['self.table = table', 'items = []'], noWindow: true, call: 'Cart("3번 테이블")' }, items: [{ tag: 'cart3', of: 'Cart', kind: 'slip', fields: [] }] }, [
    b('만들기', '⟦items = []⟧', '⟦메모지에만 적음⟧', { card: { at: 1, memo: [box('items', '[ ]')], tossed: true }, items: [{ tag: 'cart3', of: 'Cart', kind: 'slip', fields: [['table', '3번 테이블']] }], note: '에러 없음 · 끝나면 사라짐' }),
    b('담기', 'cart3.⟦add(americano)⟧', '⟦!AttributeError⟧', { card: { memo: undefined }, items: [{ tag: 'cart3', of: 'Cart', kind: 'slip', fields: [['table', '3번 테이블']], lacks: 'items', state: 'bad' }], say: "AttributeError: 'Cart' object has no attribute 'items'", note: 'self.items = []로 고침' }),
  ]),
]

const seen = (lit?: number) => ({ label: '이미 써 온 메서드', lit, list: [
  { code: 'name.strip()', say: 'str · 강의 02' }, { code: 'order.append()', say: 'list · 강의 05' }, { code: 'menu.items()', say: 'dict · 강의 07' }, { code: 'f.write()', say: '파일 · 강의 09' },
] })
export const seenMethods = [
  ex('점 뒤의 이름()', { ways: seen() }, [
    b('문자열', '" Latte ".⟦strip().upper()⟧', '⟦LATTE⟧', { ways: seen(0), say: 'LATTE', note: '값이 스스로 하는 일' }),
    b('리스트', 'order.⟦append("아메리카노")⟧', "order: ⟦['아메리카노']⟧", { ways: seen(1), say: "['아메리카노']" }),
    b('딕셔너리', 'menu.⟦items()⟧', '⟦이름과 값의 쌍⟧', { ways: seen(2), say: "dict_items([('아메리카노', 4500)])" }),
    b('파일', 'f.⟦write("메모")⟧', '⟦2⟧', { ways: seen(3), say: '2', note: '적은 글자 수를 돌려줌(9-1)' }),
  ]),
]

const STAMP: MoldView = { name: 'StampCard', slots: ['owner', 'count'], can: ['stamp()', 'can_reward()'] }
const stampOf = (tag: string, owner: string, count: number, more: Partial<ItemView> = {}): ItemView => ({ tag, of: 'StampCard', fields: [['owner', owner], ['count', String(count)]], ...more })
export const stamps = [
  ex('도장 찍기', { molds: [STAMP], items: [stampOf('card1', '김민수', 0), stampOf('card2', '이서연', 0)] }, [
    b('김민수 10번', 'for …: card1.⟦stamp()⟧', 'card1.count: ⟦10⟧', { molds: [{ ...STAMP, on: ['stamp()'] }], items: [stampOf('card1', '김민수', 10, { mark: ['count'] }), stampOf('card2', '이서연', 0)] }),
    b('이서연 3번', 'for …: card2.⟦stamp()⟧', 'card2.count: ⟦3⟧', { items: [stampOf('card1', '김민수', 10), stampOf('card2', '이서연', 3, { mark: ['count'] })] }),
    b('무료 음료?', 'card1.⟦can_reward()⟧ · card2.⟦can_reward()⟧', '⟦True⟧ · ⟦False⟧', { molds: [{ ...STAMP, on: ['can_reward()'] }], items: [stampOf('card1', '김민수', 10, { say: 'True' }), stampOf('card2', '이서연', 3, { say: 'False' })], say: ['김민수 10 True', '이서연 3 False'] }),
  ]),
  ex('아홉 번째와 열 번째', { molds: [STAMP], items: [stampOf('card', '박지훈', 9)] }, [
    b('아홉 개일 때', 'card.⟦can_reward()⟧', '⟦False⟧', { items: [stampOf('card', '박지훈', 9, { say: 'False' })], say: 'False' }),
    b('한 번 더', 'card.⟦stamp()⟧ → card.⟦can_reward()⟧', '⟦True⟧', { items: [stampOf('card', '박지훈', 10, { say: 'True', mark: ['count'] })], say: 'True', note: '10개 이상이면 True · 경계 확인' }),
  ]),
]

/* ---------------------------------------------------------------- 10-5 */

export const DRINK5: MoldView = { ...DRINK, can: ['label()'] }
export const SIGN: MoldView = { name: 'SignatureDrink', from: 'Drink', slots: ['name', 'price'], got: ['label()'], can: ['badge()'], star: true }
export const S1: ItemView = { tag: 's1', of: 'SignatureDrink', fields: [['name', '흑당라테'], ['price', '6500']], star: true }
export const inherit = [
  ex('기능 하나 더', { molds: [DRINK5] }, [
    b('물려받은 틀', '⟦class SignatureDrink(Drink):⟧', '⟦별 도장 단 틀⟧', { molds: [DRINK5, { ...SIGN, on: ['from', 'badge()'] }], note: 'badge() 하나만 새로 적음' }),
    b('찍기', 's1 = ⟦SignatureDrink("흑당라테", 6500)⟧', 's1: ⟦두 칸⟧', { molds: [SIGN], items: [S1], note: '__init__도 물려받음' }),
    b('부모의 메서드', 's1.⟦label()⟧', '⟦흑당라테 6500원⟧', { molds: [{ ...SIGN, on: ['label()'] }], items: [{ ...S1, say: '흑당라테 6500원' }] }),
    b('새 메서드', 's1.⟦badge()⟧', '⟦⭐ 시그니처 흑당라테 6500원⟧', { molds: [{ ...SIGN, on: ['badge()'] }], items: [{ ...S1, say: '⭐ 시그니처 흑당라테 6500원' }], note: '안에서 self.label()을 다시 씀' }),
  ]),
  ex('어느 틀 출신인가', { items: [S1, AME] }, [
    b('s1은 음료인가', 'isinstance(⟦s1, Drink⟧)', '⟦True⟧', { items: [{ ...S1, state: 'good' }, AME], say: 'True', note: '시그니처 음료도 음료' }),
    b('반대로 물으면', 'isinstance(⟦americano, SignatureDrink⟧)', '⟦False⟧', { items: [S1, { ...AME, state: 'bad' }], say: 'False', note: '모든 음료가 시그니처는 아님' }),
  ]),
]

export const oneWay = [
  ex('부모에게 부탁하면', { molds: [DRINK5], items: [AME] }, [
    b('badge() 부르기', 'americano.⟦badge()⟧', '⟦!AttributeError⟧', { items: [{ ...AME, lacks: 'badge' }], say: "AttributeError: 'Drink' object has no attribute 'badge'", note: '부모 틀에는 badge()가 없음' }),
  ]),
  ex('부모 틀을 고치면', { molds: [DRINK5, SIGN], items: [] }, [
    b('label() 고치기', 'return f"{self.name}⟦:⟧ {self.price}원"', '⟦부모 한 곳만 고침⟧', { molds: [{ ...DRINK5, on: ['label()'] }, SIGN], note: '노트북에서는 두 class 셀을 다시 실행' }),
    b('자식에게 묻기', 's1.⟦label()⟧', '⟦흑당라테: 6500원⟧', { molds: [{ ...SIGN, on: ['label()'] }], items: [{ ...S1, say: '흑당라테: 6500원' }], note: '자식도 함께 바뀜' }),
  ]),
]

const OVER: MoldView = { ...SIGN, got: [], can: ['label()'] }
export const override = [
  ex('같은 이름을 만들면', { molds: [DRINK5, { ...OVER, on: ['label()'] }] }, [
    b('자식에게', 's1.⟦label()⟧', '⟦⭐ 흑당라테 6500원⟧', { molds: [OVER], items: [{ ...S1, say: '⭐ 흑당라테 6500원' }], note: 'return f"⭐ {super().label()}"' }),
    b('부모에게', 'americano.⟦label()⟧', '⟦아메리카노 4500원⟧', { molds: [DRINK5], items: [{ ...AME, say: '아메리카노 4500원' }], note: '부모 것은 그대로' }),
  ]),
  ex('super()를 안 쓰면', { molds: [OVER], items: [S1] }, [
    b('자식에게', 's1.⟦label()⟧', '⟦⭐ 시그니처⟧', { items: [{ ...S1, say: '⭐ 시그니처' }], note: '부모의 label()은 실행되지 않음' }),
  ]),
]

const MEMBER5: MoldView = { ...MEMBER }
const VIPMOLD: MoldView = { name: 'VipMember', from: 'Member', slots: ['name', 'grade'], can: ['coupon()'], star: true }
const VIP = person('vip', '이서연', 'VIP', { of: 'VipMember', star: true })
export const vip = [
  ex('쿠폰 주기', { molds: [MEMBER5] }, [
    b('물려받기', '⟦class VipMember(Member):⟧', '⟦coupon() 추가⟧', { molds: [MEMBER5, { ...VIPMOLD, on: ['from', 'coupon()'] }] }),
    b('찍기', 'vip = ⟦VipMember("이서연", "VIP")⟧', '⟦이서연님 (VIP)⟧', { molds: [VIPMOLD], items: [VIP], say: '이서연님 (VIP)' }),
    b('쿠폰', 'vip.⟦coupon()⟧', '⟦이서연님 20% 쿠폰⟧', { molds: [{ ...VIPMOLD, on: ['coupon()'] }], items: [{ ...VIP, say: '이서연님 20% 쿠폰' }], say: '이서연님 20% 쿠폰' }),
  ]),
  ex('일반 회원이면', { molds: [MEMBER5], items: [person('m1', '김민수', '일반')] }, [
    b('쿠폰 부탁', 'm1.⟦coupon()⟧', '⟦!AttributeError⟧', { items: [person('m1', '김민수', '일반', { lacks: 'coupon' })], say: "AttributeError: 'Member' object has no attribute 'coupon'" }),
  ]),
]

/* ---------------------------------------------------------------- 10-6 */

export const EXPFILE = 'ch10_expenses.json'
export const CALC: BoxView = { name: 'expense_tools.py', cards: ['calc_expense_total()', 'select_expenses()', 'summarize_categories()', 'count_large()'] }
export const STORE: BoxView = { name: 'expense_storage.py', cards: ['save_expenses()', 'load_expenses()', 'save_report()'] }
export const filePage = (list: readonly Row[], more: Partial<Page> = {}): Page => page(EXPFILE, jsonRows(list), { short: list.length > 0, ...more })
const names = (list: readonly Row[]) => list.map(([, item, amount]) => `${item} ${amount}`)
export const book = (tag: string, owner: string, list: readonly Row[], more: Partial<ItemView> & { good?: readonly number[] } = {}): ItemView => { const { good, ...rest } = more; return { tag, of: 'ExpenseBook', kind: 'slip', fields: [['owner', owner]], list: { name: 'records', items: names(list), good }, ...rest } }
export const BOOK: MoldView = { name: 'ExpenseBook', slots: ['owner', 'records'], can: ['add()', 'total()', 'category_total()', 'save()', 'load()'] }
const sums = (list: readonly Row[]) => `${list.length} ${total(list)} ${total(list, '식비')}`
const FOUR = [...EXP, REFUND]
const ITEMS = [SNACK]
const CALC3: BoxView = { ...CALC, cards: ['calc_expense_total()', 'select_expenses()', '…'] }
const STORE3: BoxView = { ...STORE, cards: ['save_expenses()', 'load_expenses()', '…'] }

const storeLines = (first: string) => [first, 'import os', 'from expense_tools import …', '', 'def save_expenses(path, records):', '    …', '        json.dump(records, f, …)']
export const twoModules = [
  ex('계산과 저장', { shelf: shelf() }, [
    b('계산 모듈', '⟦%%writefile expense_tools.py⟧', '⟦함수 네 개⟧', { shelf: shelf(CALC), note: '강의 08의 함수 그대로' }),
    b('저장 모듈', '⟦%%writefile expense_storage.py⟧', '⟦함수 세 개⟧', { shelf: shelf(CALC, STORE), note: '강의 09의 함수 그대로' }),
  ]),
  ex('꺼내 쓰기', { bench: {}, shelf: shelf(CALC3, STORE3) }, [
    b('필요한 함수만', 'from expense_tools import ⟦…⟧ · from expense_storage import ⟦…⟧', '⟦두 줄⟧', { move: into('from … import'), bench: { loose: ['calc_expense_total()', 'select_expenses()', 'save_expenses()', 'load_expenses()'] }, note: '정의 셀을 복사하지 않음' }),
    b('합계', '⟦calc_expense_total(expenses)⟧', '⟦24500⟧', { bench: { loose: ['calc_expense_total()', 'select_expenses()', 'save_expenses()', 'load_expenses()'], looseOn: ['calc_expense_total()'] }, note: '강의 08·09와 같은 값' }),
  ]),
  ex('import를 빠뜨리면', { bench: { loose: ['json', 'save_expenses()'] }, shelf: shelf({ ...STORE, lines: storeLines('import json') }) }, [
    b('한 줄 지우기', 'expense_storage.py · ⟦import json⟧', '⟦지움⟧', { shelf: shelf({ ...STORE, lines: storeLines('') }), note: '노트북에는 import json이 있음' }),
    b('저장하기', '⟦save_expenses(…)⟧', '⟦!NameError⟧', { move: cut('json', '파일 안에서 안 보임'), shelf: shelf({ ...STORE, lines: storeLines(''), badAt: 6 }), say: "NameError: name 'json' is not defined", note: '쓰는 파일에서 import' }),
  ]),
]

const totalCard: CardView = { name: 'total', blanks: [{ name: 'self' }], body: ['return calc_expense_total(self.records)'] }
export const books = [
  ex('민수와 서연', { molds: [BOOK], items: [] }, [
    b('민수 장부', 'book1 = ⟦ExpenseBook("김민수")⟧', 'records: ⟦빈 목록⟧', { items: [book('book1', '김민수', [])] }),
    b('기본 3건', 'book1.⟦add(…)⟧ 세 번', 'book1: ⟦3건⟧', { molds: [{ ...BOOK, on: ['add()'] }], items: [book('book1', '김민수', EXP, { good: [0, 1, 2] })] }),
    b('서연 장부', 'book2 = … → book2.⟦add("식비", "간식", 3000)⟧', 'book2: ⟦1건⟧', { items: [book('book1', '김민수', EXP), book('book2', '이서연', ITEMS, { good: [0] })], note: 'self는 book2' }),
    b('합계', 'book1.⟦total()⟧ · book2.⟦total()⟧', '⟦24500⟧ · ⟦3000⟧', { molds: [{ ...BOOK, on: ['total()'] }], items: [book('book1', '김민수', EXP, { say: '24500 · 식비 23000' }), book('book2', '이서연', ITEMS, { say: '3000' })], note: '서연의 간식이 민수 합계에 섞이지 않음' }),
  ]),
  ex('계산은 모듈에', { card: totalCard }, [
    b('부르기', '⟦book1⟧.total()', 'self: ⟦book1⟧', { card: { call: 'book1.total()', blanks: [{ name: 'self', value: 'book1', state: 'on' }] } }),
    b('맡기고 돌려받기', '⟦calc_expense_total(self.records)⟧', '⟦24500⟧', { card: { at: 0, blanks: [{ name: 'self', value: 'book1' }], give: { kind: 'value', text: '24500' } }, note: '클래스 안에 for를 다시 쓰지 않음' }),
  ]),
]

export const refunds = [
  ex('환불하고 저장', { bench: { items: [book('book1', '김민수', EXP)] }, pages: [page(EXPFILE)] }, [
    b('환불 추가', 'book1.⟦add("식비", "카페 환불", -5000)⟧', 'book1: ⟦4건⟧', { bench: { items: [book('book1', '김민수', FOUR, { good: [3], say: '19500 · 식비 18000' })] }, note: '음수 한 건 · 또 빼지 않음' }),
    b('저장하기', 'book1.⟦save(EXPENSE_FILE)⟧', '⟦파일에 4건⟧', { move: out('book1.save()'), bench: { items: [book('book1', '김민수', FOUR, { say: '19500 · 식비 18000' })] }, pages: [filePage(FOUR, { good: [4] })], note: '추가와 저장은 따로' }),
  ]),
  ex('같은 파일에 저장하면', { bench: { items: [book('book2', '이서연', ITEMS)] }, pages: [filePage(FOUR, { tag: '민수의 4건' })] }, [
    b('서연 장부 저장', 'book2.⟦save(EXPENSE_FILE)⟧', '⟦1건으로 덮임⟧', { move: out('book2.save()'), pages: [filePage(ITEMS, { bad: [1], tag: '민수의 기록이 사라짐' })], note: '에러 없음' }),
    b('다른 파일로', 'book2.save(⟦"ch10_other_expenses.json"⟧)', '⟦파일 두 개⟧', { move: out('book2.save()'), pages: [page(EXPFILE, '[… 민수의 4건 …]', { short: true }), page('ch10_other_expenses.json', '[… 서연의 1건 …]', { short: true, good: [0] })], note: '민수 장부를 다시 저장한 뒤' }),
  ]),
]

const READY: Bench = { molds: ['ExpenseBook'], loose: ['save_expenses()', 'load_expenses()'] }
export const restart = [
  ex('껐다 켜고 복원하기', { bench: { items: [book('book1', '김민수', FOUR)] }, pages: [filePage(FOUR)] }, [
    b('커널 Restart', '⟦Restart⟧', '⟦장부도 틀도 사라짐⟧', { bench: OFF, note: '파일은 그대로 · .py 파일도 남아 있음' }),
    b('준비 셀 두 개', '⟦from … import …⟧ · ⟦class ExpenseBook:⟧', '⟦함수와 틀⟧', { bench: READY, note: '기본 3건 셀과 환불 셀은 건너뜀' }),
    b('새 장부', 'restored = ⟦ExpenseBook("김민수")⟧', 'records: ⟦빈 목록⟧', { bench: { items: [book('restored', '김민수', [])] } }),
    b('불러오기', 'restored.⟦load(EXPENSE_FILE)⟧', 'restored: ⟦4건⟧', { move: into('restored.load()'), bench: { items: [book('restored', '김민수', FOUR, { good: [0, 1, 2, 3] })] } }),
    b('확인하기', 'len · total() · category_total()', '⟦4⟧ · ⟦19500⟧ · ⟦18000⟧', { bench: { items: [book('restored', '김민수', FOUR, { say: '19500 · 식비 18000' })] }, say: sums(FOUR) }),
  ]),
  ex('두 번 불러오면', { bench: { items: [book('restored', '김민수', FOUR)] }, pages: [filePage(FOUR)] }, [
    b('한 번 더 load', 'restored.⟦load(EXPENSE_FILE)⟧', 'restored: ⟦4건⟧', { move: into('restored.load()'), note: '덧붙이지 않고 목록을 바꿈', say: '4 19500' }),
  ]),
  ex('틀을 빼먹으면', { bench: { loose: ['save_expenses()', 'load_expenses()'] }, pages: [filePage(FOUR)] }, [
    b('새 장부', 'restored = ⟦ExpenseBook⟧("김민수")', '⟦!NameError⟧', { say: "NameError: name 'ExpenseBook' is not defined", note: '파일에는 기록만 있고 틀은 없음' }),
  ]),
]

const change = (label: string, list: readonly Row[], good: readonly number[], act: string, note: string) => ex(label, { bench: { items: [book('book1', '김민수', EXP)] }, pages: [filePage(EXP)] }, [
  b('바꾸고 저장', act, `⟦파일에 ${list.length}건⟧`, { move: out('save()'), bench: { items: [book('book1', '김민수', list, { good })] }, pages: [filePage(list, { good: good.map(index => index + 1) })] }),
  b('새 장부로 읽기', 'check.⟦load(…)⟧ → 건수 · 전체 · 식비', `⟦${list.length}⟧ · ⟦${total(list)}⟧ · ⟦${total(list, '식비')}⟧`, { move: into('load()'), bench: { items: [book('check', '김민수', list)] }, pages: [filePage(list)], say: sums(list), note }),
])
export const changes = [
  change('간식 추가', [...EXP, SNACK], [3], 'book1.⟦add("식비", "간식", 3000)⟧ → save', '메서드는 고치지 않음'),
  change('같은 결제 또', [...EXP, EXP[0]], [3], 'book1.⟦add("식비", "누리 카페", 14000)⟧ → save', '별도 결제라 지우지 않음'),
  change('환불', FOUR, [3], 'book1.⟦add("식비", "카페 환불", -5000)⟧ → save', '음수 한 건 · 두 번 빼지 않음'),
  change('교통비만', [EXP[1]], [0], 'book1.records = ⟦[버스 한 건]⟧ → save', '식비가 없으면 0원'),
  change('빈 장부', [], [], 'book1.records = ⟦[]⟧ → save', '0건도 올바른 자료'),
]

const MARKET: Row = ['식비', '장보기', 15000]
const SHOPPING = [...EXP, MARKET]
export const REVIEW: MoldView = { name: 'ReviewBook', from: 'ExpenseBook', slots: ['owner', 'records'], got: ['add()', 'total()', 'save()', '…'], can: ['large_count()'], star: true }
const review = (more: Parameters<typeof book>[3] = {}) => book('review', '김민수', SHOPPING, { of: 'ReviewBook', ...more })
export const large = [
  ex('기준을 바꾸면', { molds: [REVIEW], items: [review()] }, [15000, 14000, 15001].map((limit, index) => {
    const hit = SHOPPING.map((row, place) => row[0] === '식비' && row[2] >= limit ? place : -1).filter(place => place >= 0)
    return b(`기준 ${limit}`, `review.large_count(⟦threshold=${limit}⟧)`, `⟦${hit.length}건⟧`, { molds: [{ ...REVIEW, on: ['large_count()'] }], items: [review({ good: hit, say: `${hit.length}건` })], say: String(hit.length), note: index ? undefined : '한 건의 금액마다 비교' })
  })),
  ex('부모 기능 그대로', { molds: [REVIEW], items: [review()] }, [
    b('전체 합계', 'review.⟦total()⟧', `⟦${total(SHOPPING)}⟧`, { molds: [{ ...REVIEW, on: ['total()'] }], items: [review({ say: String(total(SHOPPING)) })], say: String(total(SHOPPING)), note: 'ReviewBook에는 적지 않은 메서드' }),
    b('식비 합계', 'review.⟦category_total()⟧', `⟦${total(SHOPPING, '식비')}⟧`, { molds: [{ ...REVIEW, on: ['…'] }], items: [review({ good: [0, 2, 3], say: String(total(SHOPPING, '식비')) })], say: String(total(SHOPPING, '식비')), note: '기준을 바꿔도 합계는 그대로' }),
  ]),
]

const BROKEN = '{"amount": 14000,}'
export const failures = [
  ex('금액이 빠지면', { dicts: [lockers('record', [['category', '식비'], ['item', '미확인']])] }, [
    b('합계 구하기', '⟦record["amount"]⟧', '⟦!KeyError⟧', { dicts: [lockers('record', [['category', '식비'], ['item', '미확인']], { missing: 'amount' })], say: "KeyError: 'amount'", note: '0원이 아니라 모르는 금액' }),
  ]),
  ex('파일이 깨지면', { bench: { items: [book('check', '김민수', [])] }, pages: [page('ch10_broken.json', BROKEN)] }, [
    b('불러오기', 'check.⟦load("ch10_broken.json")⟧', '⟦!JSONDecodeError⟧', { move: cut('load()'), pages: [page('ch10_broken.json', BROKEN, { bad: [0] })], say: 'JSONDecodeError: Illegal trailing comma before end of object: line 1 column 17 (char 16)', note: '빈 장부로 바꾸지 않고 멈춤' }),
  ]),
  ex('모듈이 없으면', { bench: {}, shelf: shelf(CALC, STORE) }, [
    b('이름 오타', 'import ⟦expense_tool⟧', '⟦!ModuleNotFoundError⟧', { move: cut('import'), say: "ModuleNotFoundError: No module named 'expense_tool'", note: '끝의 s가 빠짐' }),
  ]),
]

const ORDER: MoldView = { name: 'Order', slots: ['table', 'items'], can: ['add()', 'checkout()'] }
const sheet = (tag: string, table: string, items: readonly string[], more: Partial<ItemView> = {}): ItemView => ({ tag, of: 'Order', kind: 'slip', fields: [['table', table]], list: { name: 'items', items }, ...more })
const FIVE = ['아메리카노', '카페라테', '아메리카노', '콜드브루', '바닐라라테']
const LINE1 = '1번 테이블 | … | 22050원\n', LINE2 = '2번 테이블 | 콜드브루 | 5000원\n'
export const cafe = [
  ex('테이블마다 주문서', { bench: { items: [sheet('t1', '1번 테이블', []), sheet('t2', '2번 테이블', [])] }, pages: [page('cafe_orders.txt')] }, [
    b('담기', 't1.⟦add(…)⟧ 다섯 번 · t2.⟦add("콜드브루")⟧', '⟦5잔⟧ · ⟦1잔⟧', { bench: { items: [sheet('t1', '1번 테이블', FIVE), sheet('t2', '2번 테이블', ['콜드브루'])] } }),
    b('없는 메뉴', 't2.⟦add("녹차")⟧', '⟦담지 않음⟧', { say: '메뉴에 없는 음료입니다: 녹차' }),
    b('1번 결제', 't1.⟦checkout()⟧', '⟦22050원⟧', { move: out('add_order()'), bench: { items: [sheet('t1', '1번 테이블', []), sheet('t2', '2번 테이블', ['콜드브루'])] }, pages: [page('cafe_orders.txt', LINE1, { good: [0], tag: '메뉴 이름을 줄여 그림' })], note: '24,500원에서 10% 할인' }),
    b('2번 결제', 't2.⟦checkout()⟧', '⟦5000원⟧', { move: out('add_order()'), bench: { items: [sheet('t1', '1번 테이블', []), sheet('t2', '2번 테이블', [])] }, pages: [page('cafe_orders.txt', LINE1 + LINE2, { good: [1], tag: '메뉴 이름을 줄여 그림' })], note: '주문서는 따로, 장부는 가게에 하나' }),
  ]),
  ex('틀을 모듈로 옮기면', { bench: { dict: menuDict }, shelf: shelf({ name: 'cafe_tools.py', cards: [], lines: ['class Order:', '    …', '    def add(self, name):', '        if name not in menu:', '            …'] }) }, [
    b('담기', 't1.⟦add("아메리카노")⟧', '⟦!NameError⟧', { move: cut('menu', '파일 안에서 안 보임'), shelf: shelf({ name: 'cafe_tools.py', cards: [], lines: ['class Order:', '    …', '    def add(self, name):', '        if name not in menu:', '            …'], badAt: 3 }), say: "NameError: name 'menu' is not defined", note: '틀도 자기 파일 안만 봄 · Order("1번 테이블", menu)로 건네기' }),
  ]),
]

export const REPORT = reportText(EXP)
