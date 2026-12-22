import type { ChapterScene } from './IntroLesson'
import type { HelpItem } from './help'
import type { Why } from './whyCard'
import type { Box, TrainView } from './pictures05'
import type { LoopBeat, LoopExample, LoopView, Road, Tickets } from './pictures06'
import { EXPENSES, ledger, MENU, show, train, word, type Expense } from './lists05'

/* Lecture 06 · 반복문. Scene texts give the IT definition first and the comparison after it
   (CLAUDE.md). Examples are data: the picture at the start and what each press changes. The laps
   are written by small functions that run the same rule, so the values cannot drift from the code.
   Outputs and error texts were run with Python 3.13 (docs/chapters/chapter-06.md). */

export type LoopScene = ChapterScene & {
  picture?: 'examples' | 'choose' | 'guide' | 'prompt' | 'flow' | 'oneline'
  examples?: readonly LoopExample[]
  why?: Why
  exercise?: { question: string; steps: readonly string[] }
}

/* ---------------------------------------------------------------- builders */

const b = (act: string, from: string, to: string, more: Partial<Omit<LoopBeat, 'act' | 'from' | 'to'>> = {}): LoopBeat => ({ act, from, to, ...more })
const ex = (label: string, start: LoopView, beats: readonly LoopBeat[], quiet = false): LoopExample => ({ label, start, beats, quiet })
const py = (value: boolean) => value ? 'True' : 'False'
const q = (text: string) => `"${text}"`
const box = (name: string, value: string | number, on = false): Box => ({ name, value: String(value), on, ghost: value === '?' })
type Marks = Partial<Omit<TrainView, 'cars' | 'names'>>

export const CART = ['아메리카노', '카페라테', '아메리카노@2'] as const
const PRICES = [4500, 5000, 5500, 5000]
export const SNACK: Expense = ['식비', '간식', 3000]
const BUS: Expense = EXPENSES[1]
const plain = (text: string) => text.split('@')[0]

/* ---------------------------------------------------------------- 6-1 */

const byHand = (label: string, rows: readonly Expense[], extra: boolean): LoopExample => {
  let total = 0
  const beats: LoopBeat[] = []
  for (const index of extra ? [0, 1, 2, 3] : [0, 1, 2]) {
    const row = rows[index]
    const code = `total += ⟦expenses[${index}][2]⟧`
    if (!row) { beats.push(b(`${index + 1}번째 줄`, code, '⟦!IndexError: list index out of range⟧', { trains: [ledger('expenses', rows, { missing: String(index) })], note: '없는 지출을 꺼내려 함' })); break }
    total += row[2]
    beats.push(b(`${index + 1}번째 줄`, code, `total: ⟦${total}⟧`, { trains: [ledger('expenses', rows, { on: [index], cell: [index, 2] })], boxes: [box('total', total, true)],
      note: index === 0 ? '더하고 다시 담기' : index === 2 && !extra && rows.length > 3 ? '간식 3,000원이 빠짐 · 에러 없음' : index === 3 ? '줄을 하나 더 써야 맞음' : undefined }))
  }
  return ex(label, { trains: [ledger('expenses', rows)], boxes: [box('total', 0)] }, beats, true)
}

const countRoad = (sign: string, body: readonly string[] = ['print(n)', 'n += 1']): Road => ({ head: `while n ${sign}:`, body, after: 'print("끝")' })
/** while n <= 3: print(n); n += 1 — one press for the question and one for the body in lap 1, then one press per lap. */
const count = (label: string, start: number, sign: '<= 3' | '< 3'): LoopExample => {
  const holds = (n: number) => sign === '<= 3' ? n <= 3 : n < 3
  const road = countRoad(sign)
  const beats: LoopBeat[] = []
  let n = start, lap = 0
  while (holds(n)) {
    lap += 1
    if (lap === 1) {
      beats.push(b('조건 확인', `while ⟦${n} ${sign}⟧:`, 'while ⟦True⟧:', { road: { ...road, at: 'head', ask: `${n} ${sign}`, ans: true, lap }, note: '참이면 들여쓴 줄로' }))
      beats.push(b('본문 실행', '⟦print(n)⟧ · ⟦n += 1⟧', `⟦${n} 출력⟧ · n: ⟦${n + 1}⟧`, { road: { ...road, at: 1, lap }, boxes: [box('n', n + 1, true)], say: String(n), note: '본문이 끝나면 다시 맨 위로' }))
    } else beats.push(b(`${lap}바퀴`, `while ⟦${n} ${sign}⟧:`, `⟦True⟧ · ⟦${n} 출력⟧ · n: ⟦${n + 1}⟧`, { road: { ...road, at: 1, ask: `${n} ${sign}`, ans: true, lap }, boxes: [box('n', n + 1, true)], say: String(n) }))
    n += 1
  }
  beats.push(b(lap ? '조건 다시 확인' : '조건 확인', `while ⟦${n} ${sign}⟧:`, 'while ⟦False⟧:', { road: { ...road, at: 'head', ask: `${n} ${sign}`, ans: false, lap, off: [0, 1] }, note: lap ? '거짓이 된 순간 멈춤' : '처음부터 거짓 · 본문은 0번' }))
  beats.push(b('다음 줄', '⟦print("끝")⟧', '⟦끝⟧', { road: { ...road, at: 'after', lap }, say: '끝' }))
  return ex(label, { road, boxes: [box('n', start)] }, beats)
}

const AMER = '"아메리카노" in cart'
const takeOut = (label: string, items: readonly string[], once = false): LoopExample => {
  const road: Road = { head: `${once ? 'if' : 'while'} ${AMER}:`, body: ['cart.remove("아메리카노")'], after: 'print(cart)', once }
  const beats: LoopBeat[] = []
  const now = [...items]
  let lap = 0
  const find = () => now.findIndex(item => plain(item) === '아메리카노')
  while (find() >= 0 && !(once && lap)) {
    lap += 1
    beats.push(b(once ? '한 번 묻기' : lap === 1 ? '조건 확인' : '다시 확인', `${once ? 'if' : 'while'} ⟦${AMER}⟧:`, `${once ? 'if' : 'while'} ⟦True⟧:`, { road: { ...road, at: 'head', ans: true, lap: once ? undefined : lap }, trains: [train('cart', now, { on: [find()] })], note: lap === 1 ? '아직 있나?' : '하나 뺐는데 또 있음' }))
    now.splice(find(), 1)
    beats.push(b('하나 빼기', '⟦cart.remove("아메리카노")⟧', `cart: ⟦${now.length}칸⟧`, { road: { ...road, at: 0, lap: once ? undefined : lap }, trains: [train('cart', now)], note: '앞에서부터 하나만 빠짐' }))
  }
  if (!once) beats.push(b(lap ? '다시 확인' : '조건 확인', `while ⟦${AMER}⟧:`, 'while ⟦False⟧:', { road: { ...road, at: 'head', ans: false, lap, off: [0] }, trains: [train('cart', now, { dim: now.map((_, index) => index) })], note: lap ? '더 없으니 멈춤' : '처음부터 없음 · 0번 실행' }))
  beats.push(b('다음 줄', '⟦print(cart)⟧', `⟦${show(now)}⟧`, { road: { ...road, at: 'after', lap: once ? undefined : lap }, trains: [train('cart', now)], say: show(now), note: once && now.length > 1 ? 'if는 한 번만 묻고 끝' : undefined }))
  return ex(label, { trains: [train('cart', items)], road }, beats)
}

const enter = (label: string, names: readonly string[]): LoopExample => {
  const road: Road = { head: 'while waiting:', body: ['guest = waiting.pop(0)', 'print(f"{guest}님 입장하세요")'], after: 'print("대기 손님이 없습니다")' }
  const beats = names.map((name, index) => {
    const rest = names.slice(index + 1)
    return b(`${index + 1}바퀴`, `while ⟦${show(names.slice(index))}⟧:`, `⟦True⟧ · guest: ⟦${q(name)}⟧`, { trains: [train('waiting', rest)], road: { ...road, at: 1, ans: true, lap: index + 1 }, boxes: [box('guest', name, true)], say: `${name}님 입장하세요`, note: index === 0 ? '비어 있지 않으면 True' : undefined })
  })
  return ex(label, { trains: [train('waiting', names)], road, boxes: names.length ? [box('guest', '?')] : [] }, [...beats,
    b('조건 확인', 'while ⟦[]⟧:', 'while ⟦False⟧:', { trains: [train('waiting', [])], road: { ...road, at: 'head', ans: false, lap: names.length, off: [0, 1] }, note: '빈 리스트는 False' }),
    b('다음 줄', '⟦print("대기 손님이 없습니다")⟧', '⟦대기 손님이 없습니다⟧', { road: { ...road, at: 'after', lap: names.length }, say: '대기 손님이 없습니다' }),
  ])
}

const forever = (label: string, body: readonly string[], values: readonly number[], note: string): LoopExample => {
  const road = countRoad('<= 3', body)
  const at = body.length - 1
  return ex(label, { road, boxes: [box('n', 1)] }, [
    ...values.slice(0, 3).map((n, index) => b(`${index + 1}바퀴`, `while ⟦${n} <= 3⟧:`, `⟦True⟧ · ⟦${n} 출력⟧`, { road: { ...road, at, ask: `${n} <= 3`, ans: true, lap: index + 1 }, boxes: [box('n', values[index + 1], body.length > 1)], say: String(n), note: index === 2 ? note : undefined })),
    b('계속 두면', `while ⟦${values[3]} <= 3⟧:`, '⟦True⟧ · 끝없이 반복', { road: { ...road, at: 'head', ask: `${values[3]} <= 3`, ans: true, endless: true }, say: '…', note: '셀 왼쪽 표시가 계속 [*]' }),
    b('■ 누르기', '⟦Interrupt⟧', '⟦!KeyboardInterrupt⟧', { road: { ...road, at, err: '멈춤' }, note: '사용자가 멈췄다는 뜻 · 코드를 고침' }),
  ])
}

const cookies = (label: string, stock: number, late = false): LoopExample => {
  const print = 'print(f"… 남은 재고: {stock}개")'
  const road: Road = { head: 'while stock > 0:', body: late ? [print, 'stock -= 1'] : ['stock -= 1', print], after: 'print("품절되었습니다")' }
  const laps = Array.from({ length: stock }, (_, index) => {
    const before = stock - index, shown = late ? before : before - 1
    return b(`${index + 1}바퀴`, `while ⟦${before} > 0⟧:`, `⟦True⟧ · stock: ⟦${before - 1}⟧`, { road: { ...road, at: 1, ask: `${before} > 0`, ans: true, lap: index + 1 }, tray: before - 1, boxes: [box('stock', before - 1, true)], say: `쿠키 판매! 남은 재고: ${shown}개`, note: late && index === 0 ? '팔기 전 개수가 출력됨 · 에러 없음' : undefined })
  })
  return ex(label, { road, tray: stock, boxes: [box('stock', stock)] }, [...laps,
    b('조건 확인', 'while ⟦0 > 0⟧:', 'while ⟦False⟧:', { road: { ...road, at: 'head', ask: '0 > 0', ans: false, lap: stock, off: [0, 1] }, note: stock ? undefined : '판매 줄은 0번' }),
    b('다음 줄', '⟦print("품절되었습니다")⟧', '⟦품절되었습니다⟧', { road: { ...road, at: 'after', lap: stock }, say: '품절되었습니다' })])
}

/* ---------------------------------------------------------------- 6-2 */

const search = (target: string): LoopExample => {
  const names = ['김', '이', '박', '최']
  const road: Road = { head: 'while waiting:', body: ['name = waiting.pop(0)', 'print(f"{name}님 확인")', `if name == "${target}":`, `  print("${target}님을 찾았습니다")`, '  break'], after: 'print("검사 끝")' }
  const beats: LoopBeat[] = []
  let found = false
  names.every((name, index) => {
    const lap = index + 1, trains = [train('waiting', names.slice(lap))]
    found = name === target
    beats.push(b(`${lap}바퀴`, `if ⟦"${name}" == "${target}"⟧:`, `if ⟦${py(found)}⟧:`, { trains, boxes: [box('name', name, true)], road: { ...road, at: 2, lap, off: found ? [] : [3, 4] }, say: `${name}님 확인`, note: found ? '찾았음 · 안쪽 블록으로' : '다음 바퀴로' }))
    if (found) beats.push(b('break', '⟦break⟧', '⟦반복 끝⟧', { road: { ...road, at: 4, lap, jump: 'break' }, say: `${target}님을 찾았습니다`, note: '최님이 남아 있어도 바로 나감' }))
    return !found
  })
  if (!found) beats.push(b('조건 확인', 'while ⟦[]⟧:', 'while ⟦False⟧:', { road: { ...road, at: 'head', ans: false, lap: 4, off: [0, 1, 2, 3, 4] }, note: 'break를 한 번도 만나지 않음' }))
  beats.push(b('다음 줄', '⟦print("검사 끝")⟧', '⟦검사 끝⟧', { road: { ...road, at: 'after', lap: found ? names.indexOf(target) + 1 : 4, jump: found ? 'break' : undefined }, say: '검사 끝' }))
  return ex(`${target}님 찾기`, { trains: [train('waiting', names)], road, boxes: [box('name', '?')] }, beats)
}

const skipBlank = (label: string, logs: readonly string[], how: 'continue' | 'break' | 'none'): LoopExample => {
  const keyed = logs.map((log, index) => log === '' ? `@${index}` : log)
  const road: Road = { head: 'while logs:', body: how === 'none' ? ['log = logs.pop(0)', 'print(log)'] : ['log = logs.pop(0)', 'if not log:', `  ${how}`, 'print(log)'], after: 'print("끝")' }
  const beats: LoopBeat[] = []
  let left = false
  logs.every((log, index) => {
    const lap = index + 1, trains = [train('logs', keyed.slice(lap))], boxes = [box('log', log === '' ? '""' : log, true)]
    if (how === 'none') beats.push(b(`${lap}바퀴`, '⟦print(log)⟧', log ? `⟦${log}⟧` : '⟦빈 줄⟧', { trains, boxes, road: { ...road, at: 1, lap }, say: log }))
    else if (log) beats.push(b(`${lap}바퀴`, `if ⟦not "${log}"⟧:`, `if ⟦False⟧: · ⟦${log} 출력⟧`, { trains, boxes, road: { ...road, at: 3, lap, off: [2] }, say: log }))
    else {
      left = how === 'break'
      beats.push(b(`${lap}바퀴`, 'if ⟦not ""⟧:', `if ⟦True⟧: · ⟦${how}⟧`, { trains, boxes, road: { ...road, at: 2, lap, off: [3], jump: how }, note: left ? '반복 전체를 끝냄' : '아래 줄을 건너뛰고 다음 바퀴로' }))
    }
    return !left
  })
  beats.push(b('다음 줄', '⟦print("끝")⟧', '⟦끝⟧', { road: { ...road, at: 'after', lap: beats.length, jump: left ? 'break' : undefined }, say: '끝', note: left ? `남은 기록 ${logs.length - beats.length}개는 처리하지 않음` : '기록을 모두 확인하고 끝' }))
  return ex(label, { trains: [train('logs', keyed)], road, boxes: [box('log', '?')] }, beats)
}

const stuckLog = (): LoopExample => {
  const road: Road = { head: 'while logs:', body: ['log = logs[0]', 'if not log:', '  continue', 'print(log)', 'logs.pop(0)'] }
  const rest = ['@1', '주문']
  return ex('맨 아래에서 꺼내면', { trains: [train('logs', ['로그인', ...rest])], road, boxes: [box('log', '?')] }, [
    b('1바퀴', '⟦print(log)⟧ · ⟦logs.pop(0)⟧', '⟦로그인 출력⟧ · logs: ⟦2칸⟧', { trains: [train('logs', rest)], boxes: [box('log', '로그인', true)], road: { ...road, at: 4, lap: 1, off: [2] }, say: '로그인' }),
    b('2바퀴', 'if ⟦not ""⟧:', 'if ⟦True⟧: · ⟦continue⟧', { trains: [train('logs', rest, { bad: [0] })], boxes: [box('log', '""', true)], road: { ...road, at: 2, lap: 2, off: [3, 4], jump: 'continue' }, note: '꺼내는 줄까지 건너뜀' }),
    b('3바퀴', 'log = ⟦logs[0]⟧', 'log: ⟦""⟧', { trains: [train('logs', rest, { bad: [0] })], road: { ...road, at: 2, lap: 3, off: [3, 4], jump: 'continue' }, note: '맨 앞이 그대로라 같은 빈칸' }),
    b('계속 두면', 'while ⟦logs⟧:', '⟦True⟧ · 끝없이 반복', { road: { ...road, at: 'head', ans: true, endless: true }, note: '■ Interrupt로 멈춤' }),
  ])
}

const outside = (word: 'break' | 'continue', error: string): LoopExample => {
  const road: Road = { head: 'if stock == 0:', body: [word], once: true }
  return ex(`if 안의 ${word}`, { road }, [b('실행', `⟦${word}⟧`, `⟦!SyntaxError: ${error}⟧`, { road: { ...road, at: 0, err: 'SyntaxError', halt: true }, note: '끝낼 반복문이 없음 · if는 반복문이 아님' })], true)
}
const inside = (): LoopExample => {
  const road: Road = { head: 'while stock > 0:', body: ['stock -= 1', 'if stock == 2:', '  break'], after: 'print(stock)' }
  return ex('반복 안으로', { road, boxes: [box('stock', 5)] }, [
    ...[4, 3, 2].map((stock, index) => b(`${index + 1}바퀴`, `if ⟦${stock} == 2⟧:`, `if ⟦${py(stock === 2)}⟧:`, { road: { ...road, at: stock === 2 ? 2 : 1, lap: index + 1, off: stock === 2 ? [] : [2], jump: stock === 2 ? 'break' : undefined }, boxes: [box('stock', stock, true)], note: stock === 2 ? 'break · 감싼 반복문을 끝냄' : undefined })),
    b('다음 줄', '⟦print(stock)⟧', '⟦2⟧', { road: { ...road, at: 'after', lap: 3, jump: 'break' }, say: '2' }),
  ])
}

const ORDERS = ['주문 101', '', '주문 102', '서버점검', '주문 103']
const orders = (label: string, logs: readonly string[]): LoopExample => {
  const keyed = logs.map((log, index) => log === '' ? `@${index}` : log)
  const road: Road = { head: 'while logs:', body: ['log = logs.pop(0)', 'if not log:', '  continue', 'if log == "서버점검":', '  print("점검 중 — …")', '  break', 'print(f"처리 완료: {log}")'] }
  const beats: LoopBeat[] = []
  logs.every((log, index) => {
    const lap = index + 1, trains = [train('logs', keyed.slice(lap))]
    if (!log) beats.push(b(`${lap}바퀴`, 'if ⟦not ""⟧:', 'if ⟦True⟧: · ⟦continue⟧', { trains, road: { ...road, at: 2, lap, off: [3, 4, 5, 6], jump: 'continue' }, note: '빈칸만 넘김' }))
    else if (log === '서버점검') beats.push(b(`${lap}바퀴`, 'if ⟦log == "서버점검"⟧:', 'if ⟦True⟧: · ⟦break⟧', { trains, road: { ...road, at: 5, lap, off: [2, 6], jump: 'break' }, say: '점검 중 — 처리를 멈춥니다', note: logs.length - lap ? `남은 기록 ${logs.length - lap}개는 처리하지 않음` : undefined }))
    else beats.push(b(`${lap}바퀴`, '⟦print(f"처리 완료: {log}")⟧', `⟦처리 완료: ${log}⟧`, { trains, road: { ...road, at: 6, lap, off: [2, 4, 5] }, say: `처리 완료: ${log}` }))
    return log !== '서버점검'
  })
  if (!logs.includes('서버점검')) beats.push(b('조건 확인', 'while ⟦[]⟧:', 'while ⟦False⟧:', { road: { ...road, at: 'head', ans: false, lap: logs.length, off: [0, 1, 2, 3, 4, 5, 6] }, note: '모두 처리하고 끝' }))
  return ex(label, { trains: [train('logs', keyed)], road }, beats)
}

/* ---------------------------------------------------------------- 6-3 */

const direct = (label: string, items: readonly string[]): LoopExample => ex(label, { trains: [train('cart', items)] }, [0, 1, 2].slice(0, items.length === 1 ? 2 : 3).map(index => items[index]
  ? b(`print(cart[${index}])`, `print(⟦cart[${index}]⟧)`, `⟦${plain(items[index])}⟧`, { trains: [train('cart', items, { good: [index] })], say: plain(items[index]) })
  : b(`print(cart[${index}])`, `print(⟦cart[${index}]⟧)`, '⟦!IndexError: list index out of range⟧', { trains: [train('cart', items, { missing: String(index) })], note: '세 줄을 써 두었는데 한 잔만 담김' })))

const walkCart = (label: string, items: readonly string[], end?: string): LoopExample => {
  const road: Road = { head: 'for item in cart:', body: ['print(item)'], after: end && 'print("끝")' }
  const beats = items.map((item, index) => b(`${index + 1}바퀴`, `item = ⟦cart의 ${index}번 칸⟧`, `item: ⟦${q(plain(item))}⟧`, { trains: [train('cart', items, { walk: index })], boxes: [box('item', plain(item), true)], road: { ...road, at: 0, lap: index + 1 }, say: plain(item), note: index === 0 ? '꺼내 읽어도 칸은 그대로' : undefined }))
  beats.push(b('다음 칸?', '⟦더 꺼낼 칸⟧', '⟦없음 → 반복 끝⟧', { trains: [train('cart', items, { walk: items.length })], road: { ...road, at: 'head', lap: items.length, off: [0] }, note: items.length ? '스스로 멈춤 · 조건을 바꾸는 줄이 필요 없음' : '본문은 0번 · 에러 없음' }))
  if (end) beats.push(b('다음 줄', '⟦print("끝")⟧', '⟦끝⟧', { road: { ...road, at: 'after', lap: items.length }, say: '끝' }))
  return ex(label, { trains: [train('cart', items)], road, boxes: items.length ? [box('item', '?')] : [] }, beats)
}
const letters = (): LoopExample => {
  const road: Road = { head: 'for ch in "파이썬":', body: ['print(ch)'] }
  return ex('문자열', { trains: [word('', '파이썬')], road, boxes: [box('ch', '?')] }, [...[...'파이썬'].map((ch, index) => b(`${index + 1}바퀴`, `ch = ⟦${index}번 글자⟧`, `ch: ⟦${q(ch)}⟧`, { trains: [word('', '파이썬', { walk: index })], boxes: [box('ch', ch, true)], road: { ...road, at: 0, lap: index + 1 }, say: ch })),
    b('다음 칸?', '⟦더 꺼낼 글자⟧', '⟦없음 → 반복 끝⟧', { trains: [word('', '파이썬', { walk: 3 })], road: { ...road, at: 'head', lap: 3, off: [0] } })])
}

const ready = (indented: boolean): LoopExample => {
  const making = 'print(f"{item} 만드는 중")', done = 'print("모두 준비됐습니다")'
  const road: Road = indented ? { head: 'for item in cart:', body: [making, done] } : { head: 'for item in cart:', body: [making], after: done }
  const beats = CART.map((item, index) => b(`${index + 1}바퀴`, indented ? '⟦들여쓴 두 줄⟧' : `⟦print(f"{item} 만드는 중")⟧`, indented ? '⟦두 줄 출력⟧' : `⟦${plain(item)} 만드는 중⟧`, {
    trains: [train('cart', CART, { walk: index })], road: { ...road, at: indented ? 1 : 0, lap: index + 1 }, say: indented ? [`${plain(item)} 만드는 중`, '모두 준비됐습니다'] : `${plain(item)} 만드는 중`, note: indented && index === 0 ? '아직 한 잔인데 모두 준비됐다고 함' : undefined }))
  beats.push(b(indented ? '다음 칸?' : '다음 줄', indented ? '⟦더 꺼낼 칸⟧' : `⟦${done}⟧`, indented ? '⟦없음 → 반복 끝⟧' : '⟦모두 준비됐습니다⟧', { trains: [train('cart', CART, { walk: 3 })], road: { ...road, at: indented ? 'head' : 'after', lap: 3 }, ...(indented ? { note: '안내가 세 번 · 에러는 없음' } : { say: '모두 준비됐습니다', note: '다 돌고 나서 한 번' }) }))
  return ex(indented ? '들여쓰면' : '들여쓰지 않으면', { trains: [train('cart', CART)], road }, beats)
}

const broken = (label: string, road: Road, at: Road['at'], error: string, note: string, halt = true): LoopExample =>
  ex(label, { road }, [b('실행', `⟦${label}⟧`, `⟦!${error}⟧`, { road: { ...road, at, err: error.split(':')[0], halt }, note })], true)

const machine = (call: string, end: number, note: string): LoopExample => {
  const [a, z, step] = (() => { const parts = call.slice(6, -1).split(',').map(Number); return parts.length === 1 ? [0, parts[0], 1] : [parts[0], parts[1], parts[2] ?? 1] })()
  const made: number[] = []
  for (let i = a; step > 0 ? i < z : i > z; i += step) made.push(i)
  const tickets: Tickets = { call, made, shown: 0, end }
  return ex(call, { tickets }, [
    b('첫 번호', `⟦${call}⟧`, `⟦${made[0]}⟧부터`, { tickets: { ...tickets, shown: 1 }, note: call === 'range(3)' ? '시작을 쓰지 않으면 0부터' : '시작 번호는 포함' }),
    b('다음 번호', `⟦${call}⟧`, `⟦${made.slice(0, 2).join(', ')}⟧`, { tickets: { ...tickets, shown: 2 }, note: step === 1 ? '1씩 커짐' : step > 0 ? `${step}씩 건너뜀` : '1씩 작아짐' }),
    b('끝까지', `⟦list(${call})⟧`, `⟦[${made.join(', ')}]⟧`, { tickets: { ...tickets, shown: made.length }, note }),
  ], true)
}

const numbered = (label: string, road: Road, make: (index: number) => { from: string; to: string; boxes: Box[]; say: string; note?: string; ticket?: boolean }): LoopExample =>
  ex(label, { trains: [train('menu', MENU)], road, boxes: make(0).boxes.map(item => ({ ...item, value: '?', ghost: true, on: false })) }, MENU.map((_, index) => {
    const { from, to, boxes, say, note } = make(index)
    return b(`${index + 1}바퀴`, from, to, { trains: [train('menu', MENU, { walk: index })], road: { ...road, at: road.body.length - 1, lap: index + 1 }, boxes, say, note })
  }))

const times = (end: number): LoopExample => {
  const last = end - 1
  const road: Road = { head: `for i in range(1, ${end}):`, body: ['print(f"{dan} x {i} = {dan * i}")'] }
  const line = (i: number) => `7 x ${i} = ${7 * i}`
  return ex(end === 10 ? '7단' : '끝을 9로 쓰면', { road, boxes: [box('dan', 7), box('i', '?')] }, [
    b('1바퀴', '⟦7 * 1⟧', '⟦7⟧', { road: { ...road, at: 0, lap: 1 }, boxes: [box('dan', 7), box('i', 1, true)], say: line(1) }),
    b('2바퀴', '⟦7 * 2⟧', '⟦14⟧', { road: { ...road, at: 0, lap: 2 }, boxes: [box('dan', 7), box('i', 2, true)], say: line(2) }),
    b('끝까지', `range(1, ⟦${end}⟧)`, `마지막 i: ⟦${last}⟧`, { road: { ...road, at: 0, lap: last }, boxes: [box('dan', 7), box('i', last, true)], say: Array.from({ length: last - 2 }, (_, index) => line(index + 3)), note: end === 10 ? '10은 안 나옴 · 9줄' : '8줄 · 7 x 9가 빠짐 · 에러 없음' }),
  ])
}
const ranking = (): LoopExample => {
  const items = ['콜드브루', '아메리카노', '카페라테']
  const road: Road = { head: 'for rank, name in enumerate(ranking, start=1):', body: ['print(f"{rank}위 {name}")'] }
  return ex('인기 순위', { trains: [train('ranking', items)], road, boxes: [box('rank', '?'), box('name', '?')] }, items.map((name, index) => b(`${index + 1}바퀴`, 'rank, name = ⟦번호표와 값⟧', `rank: ⟦${index + 1}⟧ · name: ⟦${q(name)}⟧`, { trains: [train('ranking', items, { walk: index })], road: { ...road, at: 0, lap: index + 1 }, boxes: [box('rank', index + 1, true), box('name', name, true)], say: `${index + 1}위 ${name}` })))
}

/* ---------------------------------------------------------------- 6-4 */

const PAID = [4500, 5000, 4500]
const sumUp = (label: string, prices: readonly number[]): LoopExample => {
  const road: Road = { head: 'for price in prices:', body: ['total += price'], after: 'print(total)' }
  let total = 0
  const beats = prices.map((price, index) => {
    const old = total
    total += price
    return b(`${index + 1}바퀴`, `total += ⟦${price}⟧`, `total: ⟦${total}⟧`, { trains: [train('prices', prices, { walk: index })], road: { ...road, at: 0, lap: index + 1 }, bank: { value: total, old }, note: index === 0 ? '같은 저금통에 계속 넣음' : undefined })
  })
  if (!prices.length) beats.push(b('다음 칸?', '⟦더 꺼낼 칸⟧', '⟦없음 → 반복 끝⟧', { trains: [train('prices', [], { walk: 0 })], road: { ...road, at: 'head', lap: 0, off: [0] }, note: '본문은 0번' }))
  beats.push(b('출력', '⟦print(total)⟧', `⟦${total}⟧`, { trains: [train('prices', prices, { walk: prices.length })], road: { ...road, at: 'after', lap: prices.length }, bank: { value: total }, say: String(total), note: prices.length ? undefined : '준비한 0이 그대로 남음' }))
  return ex(label, { trains: [train('prices', prices)], road, bank: { value: 0 } }, beats)
}
const counting = (): LoopExample => {
  const road: Road = { head: 'for price in prices:', body: ['if price >= 5000:', '  count += 1'], after: 'print(count)' }
  let n = 0
  const beats = PRICES.map((price, index) => {
    const ok = price >= 5000
    if (ok) n += 1
    return b(`${index + 1}바퀴`, `if ⟦${price} >= 5000⟧:`, `if ⟦${py(ok)}⟧: · count: ⟦${n}⟧`, { trains: [train('prices', PRICES, { walk: index })], road: { ...road, at: ok ? 1 : 0, lap: index + 1, off: ok ? [] : [1] }, boxes: [box('count', n, ok)], note: ok && n === 1 ? '금액 대신 1을 더함' : undefined })
  })
  return ex('5,000원 이상 세기', { trains: [train('prices', PRICES)], road, boxes: [box('count', 0)] }, [...beats, b('출력', '⟦print(count)⟧', '⟦3⟧', { trains: [train('prices', PRICES, { walk: 4 })], road: { ...road, at: 'after', lap: 4 }, say: '3' })])
}

const resetInside = (): LoopExample => {
  const road: Road = { head: 'for price in prices:', body: ['total = 0', 'total += price'], after: 'print(total)' }
  return ex('안에서 준비', { trains: [train('prices', PAID)], road, bank: { value: 0, lost: [] } }, [
    ...PAID.map((price, index) => b(`${index + 1}바퀴`, `⟦total = 0⟧ · total += ${price}`, `total: ⟦${price}⟧`, { trains: [train('prices', PAID, { walk: index })], road: { ...road, at: 1, lap: index + 1 }, bank: { value: price, lost: PAID.slice(0, index) }, note: index === 1 ? '앞에서 모은 4,500원이 사라짐' : undefined })),
    b('출력', '⟦print(total)⟧', '⟦4500⟧', { trains: [train('prices', PAID, { walk: 3 })], road: { ...road, at: 'after', lap: 3 }, say: '4500', note: '마지막 값만 남음 · 에러 없음' }),
  ])
}
const resetEmpty = (): LoopExample => {
  const road: Road = { head: 'for price in prices:', body: ['total = 0', 'total += price'], after: 'print(total)' }
  return ex('안에서 준비 + 빈 목록', { trains: [train('prices', [])], road }, [
    b('다음 칸?', '⟦더 꺼낼 칸⟧', '⟦없음 → 반복 끝⟧', { trains: [train('prices', [], { walk: 0 })], road: { ...road, at: 'head', lap: 0, off: [0, 1] }, note: 'total = 0도 실행되지 않음' }),
    b('출력', '⟦print(total)⟧', "⟦!NameError: name 'total' is not defined⟧", { road: { ...road, at: 'after', lap: 0 }, note: '저금통을 만든 적이 없음' }),
  ], true)
}

const isLatte = (name: string) => name.includes('라테')
const sift = (nested: boolean): LoopExample => {
  const road: Road = { head: 'for name in menu:', body: ['if "라테" in name:', nested ? '  latte.append(name)' : '  print(name)', ...(nested ? [] : ['latte.append(name)'])], after: 'print(latte)' }
  const got: string[] = []
  const beats = MENU.map((name, index) => {
    const ok = isLatte(name)
    if (ok || !nested) got.push(name)
    return b(`${index + 1}바퀴`, `if ⟦"라테" in "${name}"⟧:`, `if ⟦${py(ok)}⟧:`, { trains: [train('menu', MENU, { walk: index }), train('latte', got, { plain: true, good: ok || !nested ? [got.length - 1] : [], bad: !nested && !ok ? [got.length - 1] : [] })], road: { ...road, at: nested ? (ok ? 1 : 0) : 2, lap: index + 1, off: ok ? [] : [1] }, say: ok && !nested ? name : undefined, note: nested ? (ok ? '통과한 것만 담음' : '담지 않고 다음 칸') : index === 0 ? '조건과 상관없이 담김' : undefined })
  })
  return ex(nested ? '라테만' : 'append를 if 밖에', { trains: [train('menu', MENU), train('latte', [], { plain: true })], road }, [...beats, b('다음 줄', '⟦print(latte)⟧', `⟦${show(got)}⟧`, { trains: [train('menu', MENU, { walk: 4 }), train('latte', got, { plain: true })], road: { ...road, at: 'after', lap: 4 }, say: show(got), note: nested ? undefined : '네 개가 모두 담김 · 에러 없음' })])
}

export const EMAILS = [['  Kim@Mail.com', 'kim@mail.com'], ['lee@mail.com ', 'lee@mail.com'], [' PARK@MAIL.COM ', 'park@mail.com']] as const
const clean = (): LoopExample => {
  const raw = EMAILS.map(([from]) => from), road: Road = { head: 'for email in emails:', body: ['clean_emails.append(…)'] }
  /* Not train(): an address contains @, which cars() reads as the mark of a repeated value. */
  const list = (name: string, items: readonly string[], marks: Marks = {}): TrainView => ({ names: [name], cars: items.map(text => ({ id: text, t: text.replaceAll(' ', '␣') })), tall: true, ...marks })
  return ex('이메일 다듬기', { trains: [list('emails', raw, {  })], road }, [
    ...EMAILS.map(([, to], index) => b(`${index + 1}바퀴`, '⟦email.strip().lower()⟧', `⟦${q(to)}⟧`, { trains: [list('emails', raw, { walk: index }), list('clean_emails', EMAILS.slice(0, index + 1).map(item => item[1]), { good: [index] })], road: { ...road, at: 0, lap: index + 1 }, note: index === 0 ? '다듬은 새 값을 새 리스트에' : undefined })),
    b('원본 확인', '⟦emails[0]⟧', `⟦${q(raw[0])}⟧`, { trains: [list('emails', raw, { on: [0] }), list('clean_emails', EMAILS.map(item => item[1]), {  })], road: { ...road, at: 'head', lap: 3 }, note: '원본은 그대로 · 칸 수도 같음' }),
  ], true)
}

const TWO = ['아메리카노', '아메리카노@2', '카페라테']
const removeWalking = (): LoopExample => {
  const road: Road = { head: 'for item in cart:', body: ['if item == "아메리카노":', '  cart.remove(item)'], after: 'print(cart)' }
  const rest = ['아메리카노@2', '카페라테']
  return ex('for 안에서 remove', { trains: [train('cart', TWO)], road }, [
    b('1바퀴 · 0번 칸', 'if ⟦"아메리카노" == "아메리카노"⟧:', 'if ⟦True⟧:', { trains: [train('cart', TWO, { walk: 0, bad: [0] })], road: { ...road, at: 0, lap: 1 } }),
    b('칸 빼기', '⟦cart.remove(item)⟧', 'cart: ⟦2칸⟧', { trains: [train('cart', rest, { walk: 0, on: [0] })], road: { ...road, at: 1, lap: 1 }, note: '뒤 칸이 0번 자리로 당겨짐' }),
    b('2바퀴 · 1번 칸', 'if ⟦"카페라테" == "아메리카노"⟧:', 'if ⟦False⟧:', { trains: [train('cart', rest, { walk: 1, bad: [0] })], road: { ...road, at: 0, lap: 2, off: [1] }, note: '0번으로 온 아메리카노를 지나침' }),
    b('다음 줄', '⟦print(cart)⟧', "⟦['아메리카노', '카페라테']⟧", { trains: [train('cart', rest, { walk: 2, bad: [0] })], road: { ...road, at: 'after', lap: 2 }, note: '하나가 남음 · 에러 없음' }),
  ], true)
}
const keepOthers = (): LoopExample => {
  const road: Road = { head: 'for item in cart:', body: ['if item != "아메리카노":', '  new_cart.append(item)'], after: 'print(new_cart)' }
  return ex('새 바구니에 거르기', { trains: [train('cart', TWO), train('new_cart', [], { plain: true })], road }, [
    ...TWO.map((item, index) => { const ok = plain(item) !== '아메리카노'; return b(`${index + 1}바퀴`, `if ⟦"${plain(item)}" != "아메리카노"⟧:`, `if ⟦${py(ok)}⟧:`, { trains: [train('cart', TWO, { walk: index }), train('new_cart', ok ? ['카페라테'] : [], { plain: true, good: ok ? [0] : [] })], road: { ...road, at: ok ? 1 : 0, lap: index + 1, off: ok ? [] : [1] }, note: index === 0 ? '도는 기차는 그대로 둠' : undefined }) }),
    b('다음 줄', '⟦print(new_cart)⟧', "⟦['카페라테']⟧", { trains: [train('cart', TWO, { walk: 3 }), train('new_cart', ['카페라테'], { plain: true })], road: { ...road, at: 'after', lap: 3 } }),
  ], true)
}

export const SCORES = [80, 55, 95, 60, 40]
const scoreSum = (): LoopExample => {
  const road: Road = { head: 'for score in scores:', body: ['total += score'], after: 'print(f"합계: {total}")' }
  let total = 0
  return ex('① 합계', { trains: [train('scores', SCORES)], road, boxes: [box('total', 0)] }, [
    ...SCORES.map((score, index) => { total += score; return b(`${index + 1}바퀴`, `total += ⟦${score}⟧`, `total: ⟦${total}⟧`, { trains: [train('scores', SCORES, { walk: index })], road: { ...road, at: 0, lap: index + 1 }, boxes: [box('total', total, true)] }) }),
    b('출력', '⟦print(f"합계: {total}")⟧', '⟦합계: 330⟧', { trains: [train('scores', SCORES, { walk: 5 })], road: { ...road, at: 'after', lap: 5 }, say: '합계: 330' }),
    b('sum()과 비교', '⟦total == sum(scores)⟧', '⟦True⟧', { say: 'True', note: '직접 더한 값과 같음' })])
}
const passed = (label: string, scores: readonly number[], limit: number): LoopExample => {
  const road: Road = { head: 'for score in scores:', body: [`if score >= ${limit}:`, '  passed.append(score)'], after: 'print(f"합격자 수: {len(passed)}")' }
  const got: number[] = []
  const beats = scores.map((score, index) => {
    const ok = score >= limit
    if (ok) got.push(score)
    return b(`${index + 1}바퀴`, `if ⟦${score} >= ${limit}⟧:`, `if ⟦${py(ok)}⟧:`, { trains: [train('scores', scores, { walk: index }), train('passed', got, { plain: true, good: ok ? [got.length - 1] : [] })], road: { ...road, at: ok ? 1 : 0, lap: index + 1, off: ok ? [] : [1] }, note: score === limit ? '기준과 같은 점수도 포함' : undefined })
  })
  if (!scores.length) beats.push(b('다음 칸?', '⟦더 꺼낼 칸⟧', '⟦없음 → 반복 끝⟧', { trains: [train('scores', [], { walk: 0 }), train('passed', [], { plain: true })], road: { ...road, at: 'head', lap: 0, off: [0, 1] } }))
  return ex(label, { trains: [train('scores', scores), train('passed', [], { plain: true })], road }, [...beats, b('출력', 'f"합격자 수: ⟦{len(passed)}⟧"', `합격자 수: ⟦${got.length}⟧`, { trains: [train('scores', scores, { walk: scores.length }), train('passed', got, { plain: true })], road: { ...road, at: 'after', lap: scores.length }, say: `합격자 수: ${got.length}` })])
}

/* ---------------------------------------------------------------- 6-5 */

const unpackAll = (): LoopExample => {
  let total = 0
  const beats: LoopBeat[] = []
  EXPENSES.forEach((row, index) => {
    const [category, item, amount] = row
    const boxes = (sum: number, on: boolean) => [box('category', category, !on), box('item', item, !on), box('amount', amount, !on), box('all_total', sum, on)]
    if (index === 0) beats.push(b('한 건 꺼내기', 'expense = ⟦expenses의 0번 줄⟧', "expense: ⟦('식비', '누리 카페', 14000)⟧", { trains: [ledger('expenses', EXPENSES, { walk: 0 })], note: '이름표에 튜플 하나가 담김' }),
      b('풀어 담기', '⟦category, item, amount⟧ = expense', '⟦"식비"⟧ · ⟦"누리 카페"⟧ · ⟦14000⟧', { boxes: boxes(0, false) }))
    total += amount
    beats.push(b(index === 0 ? '더하기' : `${index + 1}바퀴`, `all_total += ⟦${amount}⟧`, `all_total: ⟦${total}⟧`, { trains: [ledger('expenses', EXPENSES, { walk: index, cell: [index, 2] })], boxes: boxes(total, true) }))
  })
  beats.push(b('출력', '⟦print(all_total)⟧', '⟦24500⟧', { trains: [ledger('expenses', EXPENSES, { walk: 3 })], say: '24500', note: '14,000 + 1,500 + 9,000' }))
  return ex('세 건', { trains: [ledger('expenses', EXPENSES)], boxes: [box('category', '?'), box('item', '?'), box('amount', '?'), box('all_total', 0)] }, beats)
}

const pickFood = (target: string): LoopExample => {
  const got: Expense[] = []
  let total = 0
  const chosen = (marks: Marks = {}) => ledger('selected_expenses', got, marks)
  const beats: LoopBeat[] = []
  EXPENSES.forEach((row, index) => {
    const ok = row[0] === target
    beats.push(b(`${index + 1}바퀴 · 묻기`, `if ⟦"${row[0]}" == "${target}"⟧:`, `if ⟦${py(ok)}⟧:`, { trains: [ledger('expenses', EXPENSES, { walk: index, cell: [index, 0] }), chosen()], note: ok ? undefined : '담지도 더하지도 않음' }))
    if (ok) { got.push(row); total += row[2]; beats.push(b('담고 더하기', '⟦append(expense)⟧ · selected_total += ⟦amount⟧', `${got.length}건 · selected_total: ⟦${total}⟧`, { trains: [ledger('expenses', EXPENSES, { walk: index }), chosen({ good: [got.length - 1] })], boxes: [box('selected_total', total, true)], note: got.length === 1 ? '한 건 전체를 담고 금액만 더함' : undefined })) }
  })
  return ex(target, { trains: [ledger('expenses', EXPENSES), ledger('selected_expenses', [])], boxes: [box('selected_total', 0)] }, beats, true)
}

const summary = (rows: readonly Expense[], target: string) => {
  const got = rows.filter(row => row[0] === target)
  const sum = (items: readonly Expense[]) => items.reduce((total, row) => total + row[2], 0)
  return { got, all: sum(rows), part: sum(got), lines: [`전체 지출: ${rows.length}건 / ${sum(rows)}원`, `${target}: ${got.length}건 / ${sum(got)}원`] }
}
const report = (label: string, rows: readonly Expense[]): LoopExample => {
  const { got, lines } = summary(rows, '식비')
  return ex(label, { trains: [ledger('selected_expenses', got)] }, [
    b('건수와 합계', '⟦print(f"전체 지출: …")⟧', `⟦${lines[0]}⟧`, { say: lines, note: '반복이 끝난 뒤 한 번씩' }),
    b('비었나', `if ⟦not selected_expenses⟧:`, `if ⟦${py(!got.length)}⟧:`, { note: got.length ? '내역이 있음 → else 블록' : '빈 리스트는 False, not이 뒤집음' }),
    ...(got.length ? got.map((row, index) => b(`${index + 1}번째 내역`, '⟦print(f"- {item}: {amount}원")⟧', `⟦- ${row[1]}: ${row[2]}원⟧`, { trains: [ledger('selected_expenses', got, { walk: index })], say: `- ${row[1]}: ${row[2]}원`, note: index === 0 ? '고른 내역만 다시 돎' : undefined }))
      : [b('안내', '⟦print("선택한 분류의 내역이 없습니다")⟧', '⟦선택한 분류의 내역이 없습니다⟧', { say: '선택한 분류의 내역이 없습니다' })]),
  ])
}

const REFUND: Expense = ['식비', '카페 환불', -5000]
const change = (label: string, rows: readonly Expense[], act: string, target = '식비', note?: string): LoopExample => {
  const before = summary(EXPENSES, '식비'), after = summary(rows, target)
  const totals = (value: typeof before, on: boolean) => [box('all_total', value.all, on), box('selected_total', value.part, on)]
  const kept = rows.length > EXPENSES.length ? [rows.length - 1] : []
  return ex(label, { trains: [ledger('expenses', EXPENSES)], boxes: totals(before, false) }, [
    b(target === '식비' ? '자료 바꾸기' : '분류 바꾸기', `⟦${act}⟧`, target === '식비' ? `expenses: ⟦${rows.length}건⟧` : `target_category: ⟦"${target}"⟧`, { trains: [ledger('expenses', rows, { on: kept })], boxes: [box('all_total', '?'), box('selected_total', '?')], note: '반복문은 한 글자도 고치지 않음' }),
    b('다시 실행', '⟦for expense in expenses: …⟧', `⟦${after.all}⟧ · ⟦${after.part}⟧`, { trains: [ledger('expenses', rows, { good: rows.map((row, index) => row[0] === target ? index : -1).filter(index => index >= 0) })], boxes: totals(after, true), say: after.lines, note }),
  ])
}

const BIG: Expense = ['식비', '장보기', 15000]
const bigCount = (mixed: boolean): LoopExample => {
  const rows = [...EXPENSES, BIG]
  let total = 0, high = 0
  const boxes = (on: boolean) => mixed ? [box('selected_total', total, on)] : [box('selected_total', total, on), box('high_food_count', high, on && high > 0)]
  const start = boxes(false)
  const beats = rows.map((row, index) => {
    const food = row[0] === '식비', big = row[2] >= 15000
    if (food && (!mixed || big)) total += row[2]
    if (food && big) high += 1
    return b(`${index + 1}바퀴`, mixed ? `if ⟦${food ? '식비' : row[0]} and ${row[2]} >= 15000⟧:` : food ? `if ⟦${row[2]} >= 15000⟧:` : `if ⟦"${row[0]}" == "식비"⟧:`, mixed ? `if ⟦${py(food && big)}⟧: · 합계 ⟦${total}⟧` : `if ⟦${py(food && big)}⟧: · 합계 ⟦${total}⟧`,
      { trains: [ledger('expenses', rows, { walk: index })], boxes: boxes(food), note: !food ? '식비가 아니라 건너뜀' : mixed && !big ? '식비인데 합계에서 빠짐' : !mixed && index === 0 ? '합계는 더하고, 큰 금액은 따로 물음' : undefined })
  })
  return ex(mixed ? '합계 조건에 붙이면' : '따로 세기', { trains: [ledger('expenses', rows)], boxes: start }, [...beats,
    b('출력', '⟦print(…)⟧', mixed ? '⟦15000⟧' : '⟦38000⟧ · ⟦1⟧', { trains: [ledger('expenses', rows, { walk: 4 })], say: mixed ? '식비 합계: 15000원' : '식비 합계: 38000원 / 큰 금액: 1건', note: mixed ? '38,000원이어야 함 · 에러 없음' : '두 질문의 답이 따로 나옴' })])
}

const receipt = (label: string, cart: readonly string[], refund: number): LoopExample => {
  let total = 0
  const beats: LoopBeat[] = []
  const trains = (walk: number, at: number, step: number) => [train('cart', cart, { walk }), train('menu', MENU, step >= 1 ? { good: [at] } : {}), train('prices', PRICES, step >= 2 ? { good: [at] } : {})]
  cart.forEach((name, index) => {
    const at = MENU.indexOf(plain(name) as typeof MENU[number])
    if (index === 0) beats.push(b('번호 찾기', 'prices[⟦menu.index("아메리카노")⟧]', 'prices[⟦0⟧]', { trains: trains(0, at, 1), note: '메뉴판에서 몇 번 칸인가' }))
    total += PRICES[at]
    beats.push(b(index === 0 ? '가격 꺼내 더하기' : `${index + 1}바퀴`, index === 0 ? '⟦prices[0]⟧' : `prices[⟦menu.index("${plain(name)}")⟧]`, `⟦${PRICES[at]}⟧ · total: ⟦${total}⟧`, { trains: trains(index, at, 2), boxes: [box('total', total, true), box('refund', refund)], note: index === 0 ? '가격표의 같은 번호' : undefined }))
  })
  total -= refund
  beats.push(b('환불 빼고 출력', `total -= ⟦${refund}⟧`, `total: ⟦${total}⟧`, { trains: trains(cart.length, 0, 0), boxes: [box('total', total, true), box('refund', refund, refund > 0)], say: `주문: ${cart.length}잔 / 환불: ${refund}원 / 합계: ${total}원`, note: '환불은 한 번 · 반복 밖에서' }))
  return ex(label, { trains: trains(-1, 0, 0), boxes: [box('total', 0), box('refund', refund)] }, beats)
}

const find = (keyword: string): LoopExample => {
  const key = keyword.trim()
  const start: LoopView = { trains: [train('menu', MENU), train('found', [], { plain: true })], boxes: [box('keyword', key ? key : '""')] }
  if (!key) return ex('공백만', start, [b('다듬기', 'keyword = ⟦" ".strip()⟧', 'keyword: ⟦""⟧'), b('비었나', 'if ⟦not keyword⟧:', 'if ⟦True⟧:', { say: '검색어를 입력해 주세요', note: '검색을 시작하지 않음' })])
  const got: string[] = []
  const beats = MENU.map((name, index) => {
    const ok = name.includes(key)
    if (ok) got.push(name)
    return b(`${index + 1}바퀴`, `if ⟦"${key}" in "${name}"⟧:`, `if ⟦${py(ok)}⟧:`, { trains: [train('menu', MENU, { walk: index }), train('found', got, { plain: true, good: ok ? [got.length - 1] : [] })] })
  })
  const text = got.length ? `'${key}' 검색 결과 ${got.length}개: ${show(got)}` : `'${key}' 검색 결과가 없습니다`
  return ex(key, start, [...beats, b('안내', `if ⟦not found⟧:`, `if ⟦${py(!got.length)}⟧:`, { trains: [train('menu', MENU, { walk: 4 }), train('found', got, { plain: true })], say: text, note: got.length ? undefined : '검색은 했고, 결과가 0개' })])
}

/* ---------------------------------------------------------------- scenes */

export const loopScenes: readonly (readonly LoopScene[])[] = [
  [
    { label: '같은 줄 반복', title: '지출이 300건이면 300줄을 쓸까요?', aim: '같은 줄을 손으로 되풀이할 때의 한계',
      paragraphs: [
        '강의 05에서는 식비 2건, 23,000원을 **눈으로 읽어** 찾았습니다. 코드로 더하려면 `expenses[0][2]`, `expenses[1][2]`처럼 지출마다 한 줄씩 써야 합니다.',
        '자료가 4건이나 2건이 되면 어떻게 될까요? 세 예시를 비교하며 코드의 줄 수가 자료의 개수에 묶여 있는지 봅니다.',
      ], takeaway: '자료의 개수가 바뀌면 손으로 쓴 줄 수도 틀려집니다.',
      examples: [byHand('3건', EXPENSES, false), byHand('4건, 줄은 3개', [...EXPENSES, SNACK], false), byHand('4건, 줄도 4개', [...EXPENSES, SNACK], true), byHand('2건', EXPENSES.slice(0, 2), false)] },
    { label: '조건 확인', title: '참인 동안 묻고, 하고, 다시 물어요', aim: 'while의 조건 확인 → 본문 → 조건 재확인',
      paragraphs: [
        '`while 조건:`은 조건을 확인하고 `True`면 들여쓴 줄을 실행한 뒤 **맨 위로 돌아가 다시 확인**합니다. `False`가 되면 반복을 끝내고 아래 줄로 갑니다.',
        '강의 04의 `if`는 한 번 묻고 지나갑니다. `while`은 같은 질문을 참인 동안 계속 묻습니다. 지금 몇 바퀴째이고 `n`이 얼마인지 말하면서 버튼을 눌러 보세요.',
      ], takeaway: '조건을 확인한 횟수는 본문을 실행한 횟수보다 한 번 많습니다.',
      examples: [count('1부터 3까지', 1, '<= 3'), count('n < 3이면', 1, '< 3'), count('n = 5로 시작', 5, '<= 3')],
      why: { title: '조건은 언제 다시 확인할까?', items: [
        { head: '맨 위에서만', text: '본문 중간에 `n`이 4가 되어도 바로 멈추지 않습니다. 남은 본문을 다 실행하고 올라가서 확인합니다.' },
        { head: '처음에도 확인', text: '첫 바퀴 전에도 묻습니다. 처음부터 `False`면 본문은 0번 실행됩니다.' },
        { head: '마지막에도 확인', text: '`4 <= 3`이 `False`인 것을 확인해야 끝납니다. 본문 3번이면 확인은 4번입니다.' },
      ] } },
    { label: '있는 동안', title: '아메리카노가 있는 동안 계속 빼요', aim: 'while 값 in 리스트',
      paragraphs: [
        '조건 자리에는 `True`·`False`가 나오는 식이면 무엇이든 쓸 수 있습니다. `while "아메리카노" in cart:`는 리스트에 그 값이 **있는 동안** 반복합니다.',
        '`remove()`는 한 번에 하나만 뺍니다. 뺀 뒤에 “아직 있나?”를 다시 물으면 몇 잔이 들어 있든 전부 뺄 수 있습니다.',
      ], takeaway: '몇 번 반복할지 몰라도 멈출 조건은 말할 수 있습니다.',
      examples: [takeOut('while로', TWO), takeOut('if로 쓰면', TWO, true), takeOut('처음부터 없으면', ['카페라테'])] },
    { label: '빌 때까지', title: '대기 손님이 없을 때까지 입장해요', aim: 'while 리스트',
      paragraphs: [
        '`while waiting:`은 리스트가 **비어 있지 않은 동안** 반복합니다. 강의 05에서 본 것처럼 빈 리스트는 `False`, 값이 하나라도 있으면 `True`입니다.',
        '식당 대기 명단에서 맨 앞 손님을 부르고 명단에서 지웁니다. 마지막 손님이 들어가면 명단이 비고, 다음 확인에서 멈춥니다.',
      ], takeaway: '`pop(0)`이 명단을 줄이므로 언젠가 조건이 `False`가 됩니다.',
      examples: [enter('세 팀', ['김', '이', '박']), enter('빈 명단', [])] },
    { label: '무한 루프', title: '조건이 바뀌지 않으면 끝나지 않아요', aim: '무한 루프를 멈추고 고치기',
      paragraphs: [
        '**무한 루프**(infinite loop)는 조건이 계속 `True`라서 끝나지 않는 반복입니다. 노트북에서는 위쪽의 `■`(Interrupt)를 눌러 멈추고, 이때 `KeyboardInterrupt`가 나옵니다.',
        '쳇바퀴는 아무리 달려도 제자리입니다. 바퀴를 돌 때마다 `n`이 끝나는 쪽으로 움직이는지 확인해야 합니다.',
      ], takeaway: '`while`을 쓰면 “조건을 `False`로 만드는 줄이 안에 있나?”를 확인합니다.',
      examples: [forever('n += 1이 없으면', ['print(n)'], [1, 1, 1, 1], 'n이 계속 1'), forever('n -= 1이면', ['print(n)', 'n -= 1'], [1, 0, -1, -2], '3에서 점점 멀어짐'), { ...count('n += 1을 넣으면', 1, '<= 3') }] },
    { label: '쿠키 판매', title: '재고가 0이 될 때까지 팔아요', aim: '줄이고 출력하는 순서 정하기',
      paragraphs: [
        '본문도 위에서 아래로 실행됩니다. 재고를 **먼저 줄이고 출력**하면 판 뒤의 개수가, 출력하고 줄이면 팔기 전의 개수가 나옵니다.',
        '한정판 쿠키 3개를 하나씩 팝니다. 쟁반에서 쿠키가 하나 빠진 다음에 남은 수를 말해야 손님이 헷갈리지 않습니다.',
      ], takeaway: '줄 순서가 바뀌면 에러 없이 다른 숫자가 나옵니다.',
      examples: [cookies('재고 3개', 3), cookies('재고 0개', 0), cookies('출력을 먼저 하면', 3, true)],
      exercise: { question: '실습 1 · 쿠키 재고를 팔아 볼까요?', steps: ['`stock = 3`에서 0보다 큰 동안 1 줄이고 `쿠키 판매! 남은 재고: OO개`를 출력합니다.', '반복이 끝나면 `품절되었습니다`를 출력합니다(2 → 1 → 0).', '`stock = 0`이면 판매 줄이 몇 번 나올지 예상하고 확인한 뒤 3으로 되돌립니다.'] } },
  ],
  [
    { label: '찾으면 끝', title: '찾았으면 남은 손님은 확인하지 않아요', aim: 'break로 반복 끝내기',
      paragraphs: [
        '`break`는 조건이 아직 `True`여도 자신을 감싼 **반복문을 즉시 끝내고** 반복문 다음 줄로 가는 명령입니다. 보통 `if` 안에 둡니다.',
        '서랍에서 열쇠를 찾으면 나머지 서랍은 열지 않습니다. ‘정님 찾기’처럼 끝까지 없을 때는 `break`를 만나지 않고 조건이 `False`가 되어 끝납니다.',
      ], takeaway: '`break` 아래의 줄도, 남은 자료도 실행하지 않습니다.',
      examples: [search('박'), search('정')] },
    { label: '빈칸 넘기기', title: '빈 기록만 건너뛰고 계속해요', aim: 'continue로 이번 바퀴 건너뛰기',
      paragraphs: [
        '`continue`는 이번 바퀴의 **남은 줄을 건너뛰고** 조건 확인으로 돌아가는 명령입니다. 반복 자체는 끝나지 않습니다.',
        '서랍이 비어 있으면 닫고 다음 서랍을 엽니다. 빈 문자열은 `False`이므로 `if not log:`가 “비어 있으면”이 됩니다.',
      ], takeaway: '`continue`는 이번 바퀴만 접고 다음 바퀴로 갑니다.',
      examples: [skipBlank('기록 다섯 개', ['로그인', '', '주문', '', '결제'], 'continue'), skipBlank('continue가 없으면', ['로그인', '', '주문', '', '결제'], 'none')] },
    { label: '가는 곳', title: '낱말 하나로 가는 곳이 달라져요', aim: 'break와 continue 비교하기',
      paragraphs: [
        '두 명령은 **다음에 실행할 줄**이 다릅니다. `break`는 반복문 아래로, `continue`는 반복문 맨 위로 갑니다.',
        '같은 기록 네 개로 비교합니다. `break`는 “찾았다, 퇴근”, `continue`는 “여긴 비었네, 다음 서랍”입니다. 출력이 몇 줄일지 먼저 말해 보세요.',
      ], takeaway: '`break`는 아래로 나가고, `continue`는 위로 돌아갑니다.',
      examples: [skipBlank('continue', ['로그인', '', '주문', '결제'], 'continue'), skipBlank('break', ['로그인', '', '주문', '결제'], 'break')] },
    { label: '꺼내는 자리', title: '꺼내는 줄은 continue보다 먼저 와요', aim: 'continue가 만드는 무한 루프',
      paragraphs: [
        '`continue`는 아래 줄을 모두 건너뜁니다. 조건을 바꾸는 줄이 `continue` **아래에** 있으면 그 줄도 실행되지 않아 무한 루프가 됩니다.',
        '빈 서랍을 보고 “다음!”이라고 말만 하고 옮겨 가지 않으면 같은 서랍을 계속 봅니다. 먼저 꺼내고, 그다음에 확인합니다.',
      ], takeaway: '`pop(0)`처럼 다음으로 넘어가는 줄을 본문 맨 위에 둡니다.',
      examples: [stuckLog(), skipBlank('맨 위에서 꺼내면', ['로그인', '', '주문'], 'continue')],
      why: { title: '왜 꺼내는 줄이 먼저일까?', items: [
        { head: 'continue는 아래를 버림', text: '`continue`를 만나면 그 아래 줄은 이번 바퀴에 실행되지 않습니다.' },
        { head: '자료가 그대로', text: '아래에 있던 `logs.pop(0)`도 건너뛰므로 맨 앞은 계속 같은 빈칸입니다.' },
        { head: 'for는 걱정이 없음', text: '6-3의 `for`는 다음 값으로 스스로 넘어갑니다. `while`에서만 특히 조심합니다.' },
      ] } },
    { label: '반복 밖', title: '끝낼 반복문이 없으면 에러예요', aim: "SyntaxError: 'break' outside loop",
      paragraphs: [
        '`break`와 `continue`는 `while`이나 `for`의 **들여쓴 블록 안에서만** 쓸 수 있습니다. 밖에 쓰면 실행 전 문법 검사에서 `SyntaxError`로 멈춥니다.',
        '서랍을 열고 있지 않은데 “그만 열어”라고 말하는 것과 같습니다. `if`는 한 번만 묻는 문장이라 끝낼 반복이 없습니다.',
      ], takeaway: 'outside loop는 “반복문 밖에 있다”는 뜻입니다. 들여쓰기를 확인합니다.',
      examples: [outside('break', "'break' outside loop"), outside('continue', "'continue' not properly in loop"), inside()] },
    { label: '점검 기록', title: '빈칸은 넘기고, 점검이면 멈춰요', aim: 'continue와 break를 한 반복에서 쓰기',
      paragraphs: [
        '한 반복 안에 조건을 여러 개 둘 수 있습니다. 위에서부터 검사하므로 **빈칸 검사 → 점검 검사 → 처리** 순서로 읽습니다.',
        '주문 기록을 하나씩 처리하다가 빈 기록은 넘기고, `서버점검`을 만나면 그 뒤 주문은 손대지 않습니다.',
      ], takeaway: '건너뛸 것과 멈출 것을 먼저 거르고 남은 것만 처리합니다.',
      examples: [orders('기본 기록', ORDERS), orders('점검이 맨 앞', ['서버점검', '주문 101', '', '주문 102', '주문 103']), orders('점검이 없으면', ['주문 101', '', '주문 102', '주문 103'])],
      exercise: { question: '실습 2 · 주문 103은 처리될까요?', steps: ['`logs = ["주문 101", "", "주문 102", "서버점검", "주문 103"]`을 `while`로 하나씩 꺼냅니다.', '빈칸은 건너뛰고, `서버점검`이면 안내를 출력하고 멈춥니다.', '점검을 맨 앞에 두거나 빼면 처리되는 주문이 어떻게 달라질지 예상하고 확인합니다.'] } },
  ],
  [
    { label: '칸마다 한 줄', title: '몇 잔이 담길지 모르면 몇 줄을 쓸까요?', aim: '직접 꺼내는 방법과 for의 차이',
      paragraphs: [
        '`cart[0]`, `cart[1]`처럼 번호를 직접 쓰면 코드를 쓸 때 칸 수를 알아야 합니다. `for item in cart:`는 리스트에 **있는 값만큼** 본문을 실행합니다.',
        '장바구니는 손님마다 다릅니다. 세 줄을 써 두면 한 잔만 담은 손님에게 `IndexError`가 납니다. 같은 장바구니로 비교해 보세요.',
      ], takeaway: '칸이 1개든 100개든 `for`는 두 줄 그대로입니다.',
      examples: [direct('직접 · 세 잔', CART), direct('직접 · 한 잔', ['아메리카노']), walkCart('for · 한 잔', ['아메리카노'])] },
    { label: '검수원', title: '이름표에 값이 하나씩 담겨요', aim: 'for의 한 바퀴 따라가기',
      paragraphs: [
        '`for 이름 in 꾸러미:`는 꾸러미의 값을 앞에서부터 하나씩 **변수에 담고** 들여쓴 줄을 실행합니다. 더 꺼낼 값이 없으면 끝납니다.',
        '검수원이 화물 기차 옆을 걸으며 한 칸씩 열어 봅니다. 손에 든 짐(`item`)은 칸마다 바뀌고 하는 일은 같습니다. 열어 볼 뿐이라 기차의 짐은 그대로입니다.',
      ], takeaway: '헷갈리면 “지금 몇 바퀴째, 이름표에 무엇이?”를 묻습니다.',
      examples: [walkCart('장바구니', CART), letters(), walkCart('빈 리스트', [], '끝')],
      why: { title: 'item이라는 이름은 꼭 써야 할까?', items: [
        { head: '마음대로 지음', text: '`for x in cart:`도 똑같이 실행됩니다. `item`은 우리가 지은 변수 이름입니다.' },
        { head: '여러 개 → 하나', text: '꾸러미는 `names`, 이름표는 `name`으로 지으면 “names에서 name을 하나씩”으로 읽힙니다.' },
        { head: '끝나도 남음', text: '한 바퀴라도 돌았다면 마지막 값이 변수에 남습니다. 반복 뒤에는 이 값에 기대지 않습니다.' },
      ] } },
    { label: '안과 밖', title: '이 줄은 칸마다일까요, 끝나고 한 번일까요?', aim: '들여쓰기로 반복할 범위 정하기',
      paragraphs: [
        '`for` 아래 **들여쓴 줄**은 값마다 실행되고, 들여쓰지 않은 줄은 반복이 끝난 뒤 한 번 실행됩니다. 들여쓰기가 반복할 범위를 정합니다.',
        '검수원이 칸을 열 때마다 하는 검사와, 검수를 마치고 한 번 쓰는 보고서의 차이입니다. 안내가 몇 번 나올지 손을 들고 정한 뒤 실행하세요.',
      ], takeaway: '에러가 없으니 출력된 횟수를 세어 확인합니다.',
      examples: [ready(false), ready(true)],
      why: { title: '왜 들여쓰기가 반복 범위일까?', items: [
        { head: '닫는 표시가 없음', text: '파이썬에는 “여기까지 반복”이라는 기호가 따로 없습니다. 들여쓰기가 끝나는 곳이 블록의 끝입니다.' },
        { head: 'if와 같은 규칙', text: '강의 04의 `if` 블록과 같습니다. 같은 칸에 맞춘 줄이 한 묶음입니다.' },
        { head: '둘 다 맞는 문법', text: '안에 두든 밖에 두든 문법에 맞아 에러가 나지 않습니다. 뜻은 사람이 정합니다.' },
      ] },
      exercise: { question: '실습 3 · 총인원 안내는 몇 번 나와야 할까요?', steps: ['`names = ["김민수", "이서연", "박지훈", "최유진"]`의 이름마다 `OOO님 출석`을 출력합니다.', '끝난 뒤 `총 4명 출석`을 **한 번만** 출력합니다. 인원은 `len(names)`로 셉니다.', '한 명만 있는 목록과 `[]`로 바꾸면 몇 줄이 나올지 예상하고 확인합니다.'] } },
    { label: '세 에러', title: '일부러 틀려서 에러를 읽어요', aim: '콜론 · 들여쓰기 · 꺼낼 수 없는 값',
      paragraphs: [
        '콜론이나 들여쓰기가 빠지면 실행 전에 `SyntaxError`·`IndentationError`가 납니다. 정수처럼 **하나씩 꺼낼 수 없는 값**을 넣으면 실행 중에 `TypeError`가 납니다.',
        'iterable은 “하나씩 꺼낼 수 있는”이라는 뜻입니다. 숫자 5에는 칸이 없어 검수원이 열어 볼 것이 없습니다.',
      ], takeaway: '5번 반복하고 싶으면 `for i in range(5):`입니다.',
      examples: [
        broken('for item in cart', { head: 'for item in cart', body: ['print(item)'] }, 'head', "SyntaxError: expected ':'", '줄 끝에 콜론'),
        broken('print(item)', { head: 'for item in cart:', body: ['print(item)'] }, 0, "IndentationError: expected an indented block after 'for' statement on line 1", '4칸 들여써야 하는 줄'),
        broken('for i in 5:', { head: 'for i in 5:', body: ['print(i)'] }, 'head', "TypeError: 'int' object is not iterable", '실행 중에 멈춤 · 5에는 꺼낼 칸이 없음', false),
      ].map((item, index) => ({ ...item, label: ['콜론 빠짐', '들여쓰기 빠짐', '숫자를 넣음'][index] })) },
    { label: '번호표', title: 'range는 번호표를 차례로 뽑아요', aim: 'range(시작, 끝, 간격)',
      paragraphs: [
        '`range(시작, 끝, 간격)`은 시작 번호부터 끝 번호 **앞까지** 정수를 차례로 만듭니다. 시작을 쓰지 않으면 0부터, 간격을 쓰지 않으면 1씩입니다.',
        '번호표 발급기에 “몇 번부터, 몇 번 앞까지”를 정해 주는 것과 같습니다. `print(range(1, 6))`은 발급기 자체를 보여 주므로, 번호를 보려면 `list()`로 감쌉니다.',
      ], takeaway: '1부터 N까지는 `range(1, N + 1)`입니다.',
      examples: [machine('range(3)', 3, '3번 반복 · 3은 안 나옴'), machine('range(1, 6)', 6, '6 앞까지'), machine('range(0, 10, 2)', 10, '10은 안 나옴'), machine('range(5, 0, -1)', 0, '0 앞까지 거꾸로'),
        ex('range(2.5)', { tickets: { call: 'range(2.5)', made: [], shown: 0 } }, [b('실행', '⟦range(2.5)⟧', "⟦!TypeError: 'float' object cannot be interpreted as an integer⟧", { tickets: { call: 'range(2.5)', made: [], shown: 0, err: 'TypeError' }, note: '번호표를 2.5장 뽑을 수 없음' })], true)],
      why: { title: '왜 끝 번호는 안 나올까?', items: [
        { head: '개수가 바로 보임', text: '`range(5)`는 정확히 5번입니다. 끝을 포함하면 0~5로 6번이 됩니다.' },
        { head: '칸 번호와 맞음', text: '4칸 리스트의 번호는 0~3입니다. `range(len(menu))`가 그대로 0, 1, 2, 3입니다.' },
        { head: '자르기와 같은 규칙', text: '강의 05의 `menu[1:3]`도 3번 앞까지입니다. 규칙 하나로 기억합니다.' },
      ] } },
    { label: '번호 붙이기', title: '번호와 값을 함께 받아요', aim: 'enumerate(꾸러미, start=1)',
      paragraphs: [
        '`enumerate(꾸러미, start=1)`은 값마다 번호를 붙여 `(번호, 값)` **튜플**로 건넵니다. `for no, name in …`은 강의 05의 언패킹을 바퀴마다 하는 것입니다.',
        '검수원에게 짐을 건넬 때 번호표를 붙여 주므로 받는 손도 둘입니다. 순서는 언제나 번호가 먼저입니다.',
      ], takeaway: '번호를 보여 줄 때는 `enumerate`, 칸 번호가 필요하면 `range(len(…))`입니다.',
      examples: [
        numbered('enumerate', { head: 'for no, name in enumerate(menu, start=1):', body: ['print(f"{no}. {name}")'] }, index => ({ from: 'no, name = ⟦번호표와 값⟧', to: `⟦${index + 1}⟧ · ⟦${q(MENU[index])}⟧`, boxes: [box('no', index + 1, true), box('name', MENU[index], true)], say: `${index + 1}. ${MENU[index]}`, note: index === 0 ? '번호가 먼저, 값이 다음' : undefined })),
        numbered('range(len(menu))', { head: 'for i in range(len(menu)):', body: ['print(f"{i + 1}. {menu[i]}")'] }, index => ({ from: `⟦${index} + 1⟧ · ⟦menu[${index}]⟧`, to: `⟦${index + 1}⟧ · ⟦${q(MENU[index])}⟧`, boxes: [box('i', index, true)], say: `${index + 1}. ${MENU[index]}`, note: index === 0 ? 'i는 0부터 · 보여 줄 때 + 1' : undefined })),
        numbered('직접 세기', { head: 'for name in menu:', body: ['print(f"{no}. {name}")', 'no += 1'] }, index => ({ from: `⟦print(…)⟧ · no += 1`, to: `⟦${index + 1}. ${MENU[index]}⟧ · no: ⟦${index + 2}⟧`, boxes: [box('no', index + 2, true), box('name', MENU[index], true)], say: `${index + 1}. ${MENU[index]}`, note: index === 0 ? '반복 전에 no = 1을 준비' : undefined })),
        numbered('no += 1이 없으면', { head: 'for name in menu:', body: ['print(f"{no}. {name}")'] }, index => ({ from: '⟦print(f"{no}. {name}")⟧', to: `⟦1. ${MENU[index]}⟧`, boxes: [box('no', 1), box('name', MENU[index], true)], say: `1. ${MENU[index]}`, note: index === 1 ? '번호가 전부 1 · 에러 없음' : undefined })),
      ] },
    { label: '구구단', title: '번호표를 계산에 써요', aim: 'range와 enumerate로 출력 만들기',
      paragraphs: [
        '`range()`가 준 번호는 정수이므로 본문에서 **계산에 바로** 쓸 수 있습니다. `dan * i`의 `i`가 바퀴마다 1씩 커집니다.',
        '번호표에 적힌 숫자를 곱셈의 오른쪽 칸에 끼워 넣는 것과 같습니다. 끝을 `9`로 쓰면 마지막 곱셈이 무엇일지 먼저 말해 보세요.',
      ], takeaway: '9까지 필요하면 끝 번호는 `10`입니다.',
      examples: [times(10), times(9), ranking()],
      exercise: { question: '실습 4 · 7단과 인기 순위를 출력할까요?', steps: ['`dan = 7`로 `7 x 1 = 7`부터 `7 x 9 = 63`까지 9줄을 출력합니다.', '`ranking = ["콜드브루", "아메리카노", "카페라테"]`를 `1위 콜드브루`처럼 출력합니다.', '`range`의 끝을 9로 바꾸면 몇 줄일지, 순위에 음료를 더하면 어떻게 될지 예상하고 확인합니다.'] } },
    { label: '골라 쓰기', title: 'for일까요, while일까요?', aim: '반복문 고르기',
      paragraphs: [
        '꾸러미의 **값마다** 또는 정해진 횟수만큼 하면 `for`, **조건을 다시 확인하며** 계속할지 정하면 `while`을 씁니다. `for`는 스스로 끝나고, `while`은 조건을 바꾸는 줄이 필요합니다.',
        '검수원은 기차 칸을 끝까지 걸으면 퇴근하고, 설거지는 그릇이 없어질 때까지 합니다. 상황을 고르고 어느 쪽인지 먼저 말해 보세요.',
      ], takeaway: '개수를 몰라도 값마다 한 번이면 `for`입니다.', picture: 'choose' },
  ],
  [
    { label: '모으기', title: '저금통 하나에 바퀴마다 넣어요', aim: '합계와 개수 누적하기',
      paragraphs: [
        '**누적**(accumulation)은 반복 전에 변수를 준비하고 바퀴마다 값을 더해 가는 방법입니다. `total = 0`을 만들고 본문에서 `total += price`를 합니다.',
        '강의 03의 저금통을 하나 준비해 두고 칸을 열 때마다 넣습니다. 금액 대신 1을 넣으면 **개수 세기**가 됩니다.',
      ], takeaway: '준비는 한 번, 더하기는 칸마다.',
      examples: [sumUp('세 잔 합계', PAID), sumUp('빈 목록', []), counting()],
      why: { title: 'sum()이 있는데 왜 반복할까?', items: [
        { head: '다 더할 때는 sum()', text: '그냥 모두 더하면 `sum(prices)`가 짧고 정확합니다.' },
        { head: '골라서 더할 때', text: '“식비만”, “5,000원 이상만”처럼 조건이 붙으면 반복 안에서 `if`로 골라 더합니다.' },
        { head: '다른 일도 할 때', text: '더하면서 내역을 담거나 출력하는 일은 한 반복에서 함께 할 수 있습니다.' },
      ] } },
    { label: '새 저금통', title: '저금통을 안에서 준비하면 얼마일까요?', aim: '초기화 위치가 만드는 에러 없는 버그',
      paragraphs: [
        '**초기화**(initialization)는 변수에 처음 값을 넣는 일입니다. `total = 0`이 반복 안에 있으면 바퀴마다 다시 0이 되어 **마지막 값만** 남습니다.',
        '칸을 열 때마다 새 저금통을 꺼내면 앞에서 모은 돈은 버려집니다. 14,000원일지, 다른 값일지 먼저 적고 실행하세요.',
      ], takeaway: '합계가 이상하게 작으면 `total = 0`의 자리부터 봅니다.',
      examples: [resetInside(), { ...sumUp('밖에서 준비', PAID) }, resetEmpty()],
      why: { title: '왜 준비는 반복 밖일까?', items: [
        { head: '본문은 매번 실행', text: '들여쓴 줄은 바퀴마다 전부 실행됩니다. `total = 0`도 예외가 아닙니다.' },
        { head: '한 번만 할 일은 위로', text: '빈 바구니 `[]`, 합계 `0`, 번호 `1`처럼 한 번만 준비할 것은 `for` 위에 둡니다.' },
        { head: '빈 목록도 안전', text: '본문이 0번 실행되어도 밖에서 만든 `total`은 0으로 남아 출력할 수 있습니다.' },
      ] } },
    { label: '거르기', title: '빈 바구니에 통과한 것만 담아요', aim: '조건에 맞는 값만 새 리스트에 담기',
      paragraphs: [
        '**필터링**(filtering)은 값마다 조건을 확인해 `True`인 값만 새 리스트에 담는 방법입니다. 빈 리스트를 준비하고 `if` 안에서 `append()`합니다.',
        '빈 바구니 위에 체를 놓고 짐을 하나씩 올립니다. 강의 05의 `"아메리" in menu`는 `False`였지만, 칸마다 **글자 안에** 있는지 물으면 일부만 같아도 찾습니다.',
      ], takeaway: '`append`는 `for` 안, 그 안의 `if` 안에 둡니다.',
      examples: [sift(true), sift(false)] },
    { label: '바꾸기', title: '칸마다 같은 손질을 해서 담아요', aim: '모든 값을 다듬어 새 리스트 만들기',
      paragraphs: [
        '**매핑**(mapping)은 모든 값에 같은 처리를 하고 그 결과를 새 리스트에 담는 방법입니다. 조건이 없으므로 원본과 새 리스트의 칸 수가 같습니다.',
        '강의 02에서 이메일 하나에 `strip()`과 `lower()`를 썼습니다. 검수원이 칸마다 같은 손질을 하고, 손질한 값은 새 기차에 싣습니다.',
      ], takeaway: '원본은 그대로 두고 고친 값을 새 리스트에 담습니다.',
      examples: [clean()] },
    { label: '건너뛴 칸', title: '도는 중에 칸을 빼면 하나를 지나쳐요', aim: '반복 중인 리스트를 고치지 않기',
      paragraphs: [
        '`for`는 **칸 번호 순서로** 다음 값을 꺼냅니다. 도는 중에 `remove()`로 칸을 빼면 뒤 값의 번호가 당겨져 하나를 건너뜁니다.',
        '검수원이 0번 칸을 떼자 뒤 칸이 0번 자리로 왔습니다. 검수원은 이미 1번으로 걸어가서 그 칸을 보지 못합니다. 결과를 예상한 뒤 눌러 보세요.',
      ], takeaway: '새 바구니에 거르거나 `while … in cart:`로 뺍니다.',
      examples: [removeWalking(), keepOthers(), { ...takeOut('while로 빼기', TWO) }],
      why: { title: '왜 한 칸을 건너뛸까?', items: [
        { head: 'for는 번호로 걸음', text: '0번을 보고 나면 다음은 무조건 1번입니다. 칸이 당겨진 것을 알지 못합니다.' },
        { head: '연달아 있을 때만 보임', text: '아메리카노가 떨어져 있으면 우연히 모두 빠집니다. 그래서 늦게 발견됩니다.' },
        { head: '새 리스트는 안전', text: '도는 리스트와 고치는 리스트가 다르면 번호가 바뀌지 않습니다.' },
      ] } },
    { label: '한 줄 모양 (선택)', title: 'AI가 쓴 한 줄 반복문을 읽어요', aim: '리스트 컴프리헨션을 풀어 읽기',
      paragraphs: [
        '**리스트 컴프리헨션**(list comprehension)은 빈 리스트 준비, `for`, `if`, `append`를 대괄호 안 한 줄로 쓴 식입니다. 결과는 새 리스트입니다.',
        '가운데 `for`부터 읽고, `if`를 읽고, 맨 앞의 담을 값을 마지막에 읽습니다. 지금은 읽을 수 있으면 됩니다. 직접 쓸 때는 풀어 쓴 모양이 고치기 쉽습니다.',
      ], takeaway: '안 읽히면 AI에게 “풀어 쓴 for문으로 바꿔 달라”고 요청합니다.', picture: 'oneline',
      examples: [ex('한 줄', {}, [
        b('어디서 꺼내나', '[name ⟦for name in menu⟧ if "라테" in name]', '⟦for name in menu:⟧', { note: '가운데부터 읽음' }),
        b('어떤 것만', '[name for name in menu ⟦if "라테" in name⟧]', '⟦if "라테" in name:⟧'),
        b('무엇을 담나', '[⟦name⟧ for name in menu if "라테" in name]', '⟦latte.append(name)⟧'),
        b('결과', '⟦print(latte)⟧', "⟦['카페라테', '바닐라라테']⟧", { note: '거르기 장면과 같은 값' }),
      ], true)] },
    { label: '점수 정리', title: '모으고 거르고 세어 봐요', aim: '두 패턴을 한 자료에 쓰기',
      paragraphs: [
        '같은 자료에 패턴을 **이어서** 쓸 수 있습니다. 합계는 누적, 합격 점수는 필터링, 합격자 수는 `len(passed)`입니다.',
        '저금통과 빈 바구니를 각각 준비합니다. 기준을 80으로 바꾸거나 점수가 하나도 없을 때 결과가 어떻게 될지 먼저 말해 보세요.',
      ], takeaway: '기준이 바뀌어도 고칠 곳은 `if` 한 줄입니다.',
      examples: [scoreSum(), passed('② 60점 이상', SCORES, 60), passed('기준을 80으로', SCORES, 80), passed('빈 점수', [], 60)],
      exercise: { question: '실습 5 · 합격자는 몇 명일까요?', steps: ['`scores = [80, 55, 95, 60, 40]`의 합계를 `sum()` 없이 구합니다(`330`).', '60점 이상만 `passed`에 담아 목록과 인원을 출력합니다(`[80, 95, 60]`, 3명).', '구한 합계가 `sum(scores)`와 같은지 `==`로 확인합니다.', '기준을 80으로, 점수를 `[]`로 바꾸기 전에 결과를 예상합니다.'] } },
  ],
  [
    { label: '실습 안내', title: '눈으로 찾던 식비를 코드로 구해요', aim: '오늘 완성할 지출 정리 미리 보기',
      paragraphs: [
        '강의 05에서 만든 지출 3건을 그대로 씁니다. 한 건씩 풀고, 식비만 골라 더하고, 내역을 출력한 뒤 자료를 바꿔 봅니다.',
        '단계를 하나씩 눌러 질문, 쓰는 도구, 끝나면 보는 결과를 확인하세요. 코드는 노트북에서 직접 씁니다.',
      ], takeaway: '한 건씩 풀기 → 식비 고르기 → 내역 출력 → 값 바꾸기.', picture: 'guide' },
    { label: '한 건씩 풀기', title: '줄마다 세 이름으로 풀어 더해요', aim: '튜플을 풀며 전체 합계 구하기',
      paragraphs: [
        '`for expense in expenses:`는 바퀴마다 **튜플 한 건**을 담습니다. 본문 첫 줄에서 `category, item, amount = expense`로 풀면 이름으로 쓸 수 있습니다.',
        '검수원이 기록장의 한 줄을 읽고 분류, 항목, 금액을 세 상자에 나눠 담습니다. 다음 줄로 가면 상자의 값도 새 줄의 값으로 바뀝니다.',
      ], takeaway: '전체 24,500원. 분류와 상관없이 모두 더합니다.',
      examples: [unpackAll()] },
    { label: '식비 고르기', title: '식비일 때만 담고 더해요', aim: '거르기와 모으기를 한 반복에서',
      paragraphs: [
        '`if category == target_category:` 안에 `append(expense)`와 `selected_total += amount`를 함께 둡니다. 조건이 `True`인 바퀴에서만 **두 줄이 같이** 실행됩니다.',
        '식비라고 적힌 줄만 새 기록장에 옮겨 적고, 그 금액만 식비 저금통에 넣습니다. 강의 05에서 종이에 적은 23,000원과 비교하세요.',
      ], takeaway: '식비 2건, 23,000원. 눈으로 찾은 값과 같습니다.',
      examples: [pickFood('식비'), pickFood('교통비')] },
    { label: '내역 출력', title: '고른 내역이 없으면 없다고 알려 줘요', aim: '결과를 확인하고 출력하기',
      paragraphs: [
        '반복이 끝난 뒤 건수와 합계를 출력합니다. `if not selected_expenses:`로 **빈 결과를 먼저 확인**하고, 내역이 있으면 두 번째 `for`로 한 줄씩 출력합니다.',
        '검수를 마치고 쓰는 보고서입니다. 옮겨 적은 줄이 하나도 없으면 빈 종이 대신 “내역이 없습니다”라고 적습니다.',
      ], takeaway: '두 번째 반복은 첫 번째가 끝난 뒤 따로 실행됩니다.',
      examples: [report('식비 2건', EXPENSES), report('식비가 없으면', [BUS])] },
    { label: '값 바꾸기', title: '자료가 바뀌어도 반복문은 그대로예요', aim: '한 번에 하나씩 바꿔 결과 예상하기',
      paragraphs: [
        '**자료와 처리 규칙을 나눠** 두면 자료만 바꿔 다시 실행할 수 있습니다. 매번 기본 3건에서 시작해 하나만 바꾸고 전체와 식비를 예상합니다.',
        '환불은 `-5000`원짜리 지출 한 건으로 적습니다. 저금통에서 5,000원을 꺼내는 것과 같으므로 합계에서 따로 또 빼지 않습니다.',
      ], takeaway: '예상 → 실행 → 이유 말하기. 끝나면 기본 3건으로 되돌립니다.',
      examples: [
        change('빈 목록', [], 'expenses = []', '식비', '반복은 0번 · 준비한 0이 남음'),
        change('교통비만', [BUS], 'expenses = [버스 한 건]', '식비', '전체는 있고 식비만 0건'),
        change('간식 추가', [...EXPENSES, SNACK], '("식비", "간식", 3000) 추가'),
        change('같은 결제 또', [...EXPENSES, EXPENSES[0]], '("식비", "누리 카페", 14000) 추가', '식비', '같은 내용도 지우지 않고 두 건으로 셈'),
        change('교통비 고르기', EXPENSES, 'target_category = "교통비"', '교통비', '전체는 그대로, 고른 합계만 바뀜'),
        change('환불', [...EXPENSES, REFUND], '("식비", "카페 환불", -5000) 추가', '식비', '음수를 더해 줄어듦 · 또 빼면 이중 차감'),
      ] },
    { label: '큰 금액 세기', title: '식비 합계와 큰 금액은 다른 질문이에요', aim: '두 조건을 따로 검사하기',
      paragraphs: [
        '한 반복 안에서 **서로 다른 질문**을 할 수 있습니다. 식비면 합계에 더하고, 그 안에서 15,000원 이상인지 따로 물어 개수를 셉니다.',
        '식비를 모두 저금통에 넣으면서, 큰 영수증에만 따로 표시를 하는 것과 같습니다. 두 질문을 `and`로 묶으면 작은 식비가 합계에서 사라집니다.',
      ], takeaway: '합계 38,000원, 큰 금액 1건. 조건을 합치기 전에 질문이 몇 개인지 셉니다.',
      examples: [bigCount(false), bigCount(true)] },
    { label: '카페 영수증 (선택)', title: '이름으로 번호를 찾고, 번호로 가격을 꺼내요', aim: 'prices[menu.index(item)] 안쪽부터 읽기',
      paragraphs: [
        '`menu`와 `prices`는 **같은 번호끼리 짝**인 두 리스트입니다. `menu.index(item)`이 칸 번호를 돌려주고, 그 번호로 `prices[…]`에서 가격을 꺼냅니다.',
        '메뉴판에서 몇 번째 줄인지 손가락으로 짚고, 가격표의 같은 줄을 읽는 것과 같습니다. 14,000원 → 18,500원 → 13,500원을 다시 확인합니다.',
      ], takeaway: '한쪽 리스트만 고치면 가격이 어긋납니다. 강의 07의 딕셔너리가 해결합니다.',
      examples: [receipt('세 잔', ['아메리카노', '아메리카노@2', '카페라테'], 0), receipt('한 잔 추가', ['아메리카노', '아메리카노@2', '카페라테', '아메리카노@3'], 0), receipt('환불 5,000원', ['아메리카노', '아메리카노@2', '카페라테', '아메리카노@3'], 5000)] },
    { label: '메뉴 검색 (선택)', title: '이름의 일부만으로 메뉴를 찾아요', aim: '거르기로 부분 검색 만들기',
      paragraphs: [
        '**부분 검색**은 값마다 문자열 `in`으로 글자 일부가 들어 있는지 묻는 거르기입니다. 검색어는 `strip()`으로 다듬고, 비어 있으면 검색을 시작하지 않습니다.',
        '‘녹차’는 찾아봤지만 0개이고, 공백은 찾을 말이 없는 경우입니다. 체에 걸러 남은 것이 없는 것과 체를 쓰지도 않은 것은 다릅니다.',
      ], takeaway: '결과 0개와 빈 검색어는 서로 다른 안내를 합니다.',
      examples: [find('라테'), find('아메리'), find('녹차'), find(' ')] },
    { label: 'AI와 확인하기', title: '바퀴마다 표로 물어봐 달라고 해요', aim: '자료·규칙을 주고 질문을 받는 프롬프트',
      paragraphs: [
        '자료의 모양과 **합계를 둘로 나누는 규칙**을 알려 주지 않으면 AI가 조건을 마음대로 붙이거나 읽기 어려운 한 줄 코드를 줍니다.',
        '스위치를 하나씩 켜 보세요. 자료의 모양, 처리 규칙, 바퀴 표로 질문, 바꿔 볼 상황을 넣을 때마다 답이 달라집니다. 답은 미리 만든 예시이며 실제 AI를 부르지 않습니다.',
      ], takeaway: '반복문이 헷갈리면 “바퀴마다 표로”를 요청합니다.', picture: 'prompt' },
    { label: '다시 보기', title: '반복문 흐름을 다시 봐요', aim: '강의 06 정리와 강의 07 예고',
      paragraphs: [
        '참인 동안 반복하고(`while`), 끝내거나 건너뛰고(`break`·`continue`), 값마다 반복했습니다(`for`). 모으기·거르기·바꾸기로 식비 23,000원을 코드로 구했습니다.',
        '지출 튜플의 2번 칸이 금액이라는 것을 계속 외워야 했습니다. 강의 07의 **딕셔너리**에서는 번호 대신 `금액`이라는 이름표로 찾습니다.',
      ], takeaway: '준비는 반복 밖에서, 칸마다 할 일은 안에서.', picture: 'flow' },
  ],
]

/* 6-3 · 골라 쓰기 */
export const choices = [
  { label: '장바구니 메뉴마다 출력', each: true, why: '몇 잔인지 몰라도 값마다 한 번', code: 'for item in cart:' },
  { label: '아메리카노 전부 빼기', each: false, why: '뺄 때마다 아직 있는지 다시 확인', code: 'while "아메리카노" in cart:' },
  { label: '구구단 7단', each: true, why: '1부터 9까지 정해진 횟수', code: 'for i in range(1, 10):' },
  { label: '대기 손님 입장', each: false, why: '명단이 빌 때까지', code: 'while waiting:' },
  { label: '지출 합계', each: true, why: '지출 한 건마다 한 번', code: 'for expense in expenses:' },
] as const

/* ---------------------------------------------------------------- help */

export const stuck: readonly (readonly HelpItem[])[] = [
  [
    { q: "SyntaxError: expected ':'", at: [1, 2, 3], steps: ['`while` 줄 끝에 콜론 `:`이 있는지 봅니다.', '`^`가 가리키는 곳에 콜론을 넣습니다.'] },
    { q: "IndentationError: expected an indented block after 'while' statement", at: [1, 5], steps: ['`while` 다음 줄이 4칸 들여써졌는지 봅니다.', '반복할 줄을 모두 같은 칸에 맞춥니다.'] },
    { q: '셀이 끝나지 않고 [*]만 보여요', at: [4, 5], steps: ['위쪽의 `■`(Interrupt)를 눌러 멈춥니다.', '조건에 쓴 변수나 리스트를 바꾸는 줄이 **들여쓴 안쪽**에 있는지 봅니다.', '초기값을 만드는 줄부터 다시 실행합니다.'] },
    { q: '두 번째 실행하면 아무것도 안 나와요', at: [3, 5], steps: ['`pop(0)`이나 `stock -= 1`이 자료를 이미 다 썼는지 봅니다.', '`waiting = […]`처럼 초기값을 만드는 줄부터 다시 실행합니다.'] },
  ],
  [
    { q: "SyntaxError: 'break' outside loop", at: [0, 4], steps: ['`break`가 `while`이나 `for`의 들여쓴 블록 안에 있는지 봅니다.', '`if` 안에만 있고 반복문 안이 아니면 들여쓰기를 고칩니다.'] },
    { q: '(에러 없이) 첫 바퀴에서 바로 끝나요', at: [0, 5], steps: ['`break`가 `if`와 같은 칸에 있는지 봅니다. 그러면 조건과 상관없이 실행됩니다.', '`if` 안쪽으로 4칸 더 들여씁니다.'] },
    { q: 'continue를 쓴 뒤 셀이 끝나지 않아요', at: [1, 3], steps: ['`■`로 멈춥니다.', '`pop(0)`처럼 다음으로 넘어가는 줄이 `continue`보다 위에 있는지 봅니다.'] },
  ],
  [
    { q: "TypeError: 'int' object is not iterable", at: [3, 4], steps: ['`for i in 5:`처럼 숫자를 그대로 넣었는지 봅니다.', '`for i in range(5):`로 고칩니다.'] },
    { q: "TypeError: 'NoneType' object is not iterable", at: [1, 3], steps: ['위쪽에서 `cart = cart.append(…)`처럼 다시 담은 줄을 찾습니다.', '`cart =`를 지우고 리스트를 만드는 줄부터 실행합니다.'] },
    { q: '(에러 없이) 안내가 여러 번 나와요', at: [2], steps: ['한 번만 나와야 할 `print`가 들여써져 있는지 봅니다.', '맨 왼쪽으로 옮깁니다.'] },
    { q: '(에러 없이) 숫자 하나가 모자라요', at: [4, 6], steps: ['`range`의 끝 번호는 나오지 않습니다.', '1부터 10까지면 `range(1, 11)`로 씁니다.'] },
    { q: '(에러 없이) 번호와 이름이 바뀌어 나와요', at: [5], steps: ['`for name, no in enumerate(…)`로 썼는지 봅니다.', '번호가 먼저이므로 `for no, name in …`으로 씁니다.'] },
  ],
  [
    { q: '(에러 없이) 합계가 마지막 값이에요', at: [0, 1], steps: ['`total = 0`이 `for` 안에 들여써져 있는지 봅니다.', '`for` 위로 옮기고 처음부터 다시 실행합니다.'] },
    { q: "NameError: name 'total' is not defined", at: [0, 1], steps: ['`total = 0`을 만드는 줄이 있는지, 그 셀을 실행했는지 봅니다.', '빈 목록이라면 반복 안의 `total = 0`은 실행되지 않습니다. 밖으로 옮깁니다.'] },
    { q: '(에러 없이) 조건과 상관없이 다 담겨요', at: [2, 6], steps: ['`append` 줄이 `if`와 같은 칸에 있는지 봅니다.', '`if` 안쪽으로 4칸 더 들여씁니다.'] },
    { q: '(에러 없이) 하나가 남아요', at: [4], steps: ['`for`로 도는 리스트를 그 안에서 `remove`하는지 봅니다.', '새 리스트에 남길 것만 담거나 `while … in …:`으로 바꿉니다.'] },
  ],
  [
    { q: 'ValueError: not enough values to unpack', at: [1], steps: ['지출 한 건이 세 칸짜리 튜플인지 `print(expense)`로 봅니다.', '빠진 칸이 있는 자료를 고칩니다.'] },
    { q: "TypeError: unsupported operand type(s) for +=: 'int' and 'str'", at: [1, 2], steps: ['금액이 `"14,000원"`처럼 문자열인지 봅니다.', '강의 02의 다듬기와 `int()`로 정수로 바꾼 뒤 더합니다.'] },
    { q: '(에러 없이) 다시 실행하면 합계가 두 배예요', at: [2, 4], steps: ['반복 셀만 다시 실행했는지 봅니다. 커널은 앞의 합계를 기억합니다.', '`all_total = 0`과 빈 리스트를 만드는 줄부터 다시 실행합니다.'] },
    { q: '(에러 없이) 식비 합계가 너무 작아요', at: [2, 5], steps: ['식비 조건에 `amount >= 15000`을 `and`로 붙였는지 봅니다.', '큰 금액 검사는 합계를 더한 다음 줄에 따로 둡니다.'] },
    { q: 'ValueError: … is not in list', at: [6], steps: ['장바구니의 이름이 `menu`에 있는지 봅니다.', '담을 때 `if item not in menu:`로 먼저 막습니다.'] },
  ],
]

export const deeper: readonly (readonly HelpItem[])[] = [
  [{ q: 'while True:는 무엇인가요?', at: [4], steps: ['조건이 항상 참이라 스스로 끝나지 않는 반복입니다.', '안에서 조건을 확인해 `break`로 끝냅니다(6-2). `break`가 반드시 있어야 합니다.'] }],
  [{ q: '반복문 안에 반복문이 있으면 break는 어디까지 끝내나요?', at: [0, 2], steps: ['`break`를 바로 감싼 **안쪽 반복문 하나만** 끝냅니다.', '이 강의에서는 반복문 한 겹만 씁니다.'] }],
  [
    { q: '구구단 2단부터 9단까지 한 번에 출력하려면?', at: [6], steps: ['`for` 안에 `for`를 넣습니다. 바깥은 단, 안쪽은 1~9입니다.', '안쪽 반복이 다 돌아야 바깥이 한 칸 나아갑니다.'] },
    { q: '두 리스트를 함께 꺼내려면?', at: [5], steps: ['`for name, price in zip(menu, prices):`는 같은 번호끼리 짝지어 줍니다.', '6-5 (선택)에서는 `range(len(menu))`로 같은 일을 합니다.'] },
    { q: '줄을 바꾸지 않고 이어서 출력하려면?', at: [4], steps: ['``print(i, end=" ")``로 씁니다.', '줄바꿈 대신 공백이 붙어 `1 2 3 4 5`처럼 나옵니다.'] },
  ],
  [{ q: '컴프리헨션이 더 좋은 코드인가요?', at: [5], steps: ['짧은 거르기·바꾸기에는 실무에서도 많이 씁니다.', '조건이 길거나 여러 일을 하면 풀어 쓴 `for`가 읽고 고치기 쉽습니다.'] }],
  [
    { q: '금액이 "14,000원"처럼 글자면 어떻게 하나요?', at: [4], steps: ['강의 02의 `strip()`·`replace()`·`int()`로 먼저 정수로 바꿉니다.', '`"금액 미입력"`을 0원으로 바꾸지 않습니다. 0원과 모름은 다릅니다. 변환이 실패할 때의 처리는 강의 11에서 배웁니다.'] },
    { q: '예산 5,000원으로 살 수 있는 메뉴는?', at: [6, 7], steps: ['`for i in range(len(menu)):`로 돌며 `prices[i] <= budget`이면 `menu[i]`를 담습니다.', '예산 5,000·4,500·4,000원에서 각각 3개·1개·0개입니다. 선택 노트북에서 확인합니다.'] },
  ],
]
