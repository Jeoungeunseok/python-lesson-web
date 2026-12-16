import type { ChapterScene } from './IntroLesson'
import type { HelpItem } from './help'
import type { Block, Run, RunBeat } from './pictures04'

/* Lecture 04 · 조건문. Scene texts give the IT definition first and the comparison after it
   (CLAUDE.md). Examples are data: the program as indented blocks and one press per line Python
   runs. Values and outputs were run with Python 3.13 (docs/chapters/chapter-04.md). */

export type ScenePicture = 'runs' | 'rail' | 'sign' | 'truth' | 'boolread' | 'receipt' | 'guide' | 'prompt' | 'flow'
export type Side = 'last' | 'umbrella' | 'height' | 'toc' | 'pages' | 'fork' | 'share' | 'order' | 'policy' | 'vars' | 'doors' | 'gates' | 'box' | 'gate' | 'food'

export type Why = { title: string; items: readonly { head: string; text: string }[] }

export type ConditionScene = ChapterScene & {
  picture?: ScenePicture
  runs?: readonly Run[]
  side?: Side
  why?: Why
  /** Printout beside the blocks even for a short program (the first scene shares its height with the goals). */
  row?: boolean
  exercise?: { question: string; steps: readonly string[] }
}

const b = (code: string, depth = 0): Block => ({ code, depth })
const h = (code: string, depth = 0): Block => ({ code, depth, head: true })
const say = (text: string, depth = 0): Block => ({ say: text, depth })
const r = (act: string, at: number, from: string, to: string, more: Partial<RunBeat> = {}): RunBeat => ({ act, at, from, to, ...more })
const out = (act: string, at: number, text: string, code: string, more: Partial<RunBeat> = {}): RunBeat =>
  ({ act, at, from: `⟦${code}⟧`, to: `⟦${text}⟧`, out: text, ...more })

/* ---------------------------------------------------------------- 4-1 */

const lastReceipt = (qty: string): Block[] => [
  b(`americano_qty = int("${qty}")`), b('total = 4500 * americano_qty + 5000'), b('can_split = people > 0'),
  b('print(total, can_split)'), b('per_person = total // people'),
]

const rain = (raining: boolean): Run => ({
  label: `is_raining = ${raining ? 'True' : 'False'}`,
  blocks: [b(`is_raining = ${raining ? 'True' : 'False'}`), h('if is_raining:'), say('우산을 챙긴다', 1), say('현관문을 나선다')],
  beats: [
    r('값 담기', 0, `is_raining = ⟦${raining ? 'True' : 'False'}⟧`, `is_raining: ⟦${raining ? 'True' : 'False'}⟧`, { val: raining ? 'True' : 'False' }),
    r('조건 확인', 1, 'if ⟦is_raining⟧:', `if ⟦${raining ? 'True' : 'False'}⟧:`, { val: raining ? 'True' : 'False', note: raining ? 'True → 들여 쓴 줄로' : 'False → 들여 쓴 줄을 건너뜀', skip: raining ? [] : [2] }),
    ...(raining ? [out('들여 쓴 줄', 2, '우산을 챙긴다', 'print("우산을 챙긴다")', { note: 'if에 속한 줄 · 조건이 True라 실행' })] : []),
    out('다음 줄', 3, '현관문을 나선다', 'print("현관문을 나선다")', { note: '맨 왼쪽 줄 · 조건과 상관없이 항상 실행' }),
  ],
})

const highTotal = (total: number): Run => {
  const high = total >= 15000
  return {
    label: `${total.toLocaleString('ko-KR')}원`,
    blocks: [b(`total = ${total}`), b('is_high_amount = total >= 15000'), b('print(is_high_amount)'), h('if is_high_amount:'), say('합계가 15000원 이상입니다', 1), say('영수증 확인이 끝났습니다')],
    beats: [
      r('값 담기', 0, `total = ⟦${total}⟧`, `total: ⟦${total}⟧`, { val: String(total) }),
      r('비교', 1, `is_high_amount = ⟦${total} >= 15000⟧`, `is_high_amount: ⟦${high ? 'True' : 'False'}⟧`, { val: high ? 'True' : 'False', note: total === 15000 ? '기준과 같은 값 · >=는 포함' : undefined }),
      out('답 출력', 2, high ? 'True' : 'False', 'print(is_high_amount)', { note: '답을 보여 줄 뿐 · 다음 줄은 그대로' }),
      r('조건 확인', 3, 'if ⟦is_high_amount⟧:', `if ⟦${high ? 'True' : 'False'}⟧:`, { val: high ? 'True' : 'False', skip: high ? [] : [4], note: high ? '기준 이상 안내를 실행' : '기준 이상 안내를 건너뜀' }),
      ...(high ? [out('안내 줄', 4, '합계가 15000원 이상입니다', 'print("합계가 15000원 이상입니다")')] : []),
      out('마지막 줄', 5, '영수증 확인이 끝났습니다', 'print("영수증 확인이 끝났습니다")', { note: '맨 왼쪽 줄 · 항상 실행' }),
    ],
  }
}

const ageBlock = (age: number): Run => {
  const adult = age >= 19
  return {
    label: `age = ${age}`,
    blocks: [b(`age = ${age}`), h('if age >= 19:'), say('성인입니다', 1), say('주류 주문 가능', 1), say('메뉴를 보여줍니다')],
    beats: [
      r('값 담기', 0, `age = ⟦${age}⟧`, `age: ⟦${age}⟧`, { val: String(age) }),
      r('조건 확인', 1, `if ⟦${age} >= 19⟧:`, `if ⟦${adult ? 'True' : 'False'}⟧:`, { val: adult ? 'True' : 'False', skip: adult ? [] : [2, 3], note: adult ? '들여 쓴 두 줄을 차례로 실행' : '들여 쓴 두 줄을 통째로 건너뜀' }),
      ...(adult ? [out('들여 쓴 줄 1', 2, '성인입니다', 'print("성인입니다")'), out('들여 쓴 줄 2', 3, '주류 주문 가능', 'print("주류 주문 가능")', { note: '같은 칸으로 들여 쓴 줄 · 같은 블록' })] : []),
      out('맨 왼쪽 줄', 4, '메뉴를 보여줍니다', 'print("메뉴를 보여줍니다")', { note: 'if와 상관없는 줄 · 항상 실행' }),
    ],
  }
}

const halt = (label: string, blocks: Block[], at: number, from: string, name: string, message: string, note: string): Run => ({
  label, blocks, beats: [r('실행', at, from, `⟦!${name}: ${message}⟧`, { err: name, halt: true, note })],
})

const pages = (posts: number): Run => {
  const left = posts % 10
  const full = Math.floor(posts / 10)
  return {
    label: `글 ${posts}개`,
    blocks: [b('pages = posts // per_page'), h('if posts % per_page > 0:'), b('pages += 1', 1), b('print(f"총 {pages}페이지")')],
    beats: [
      r('꽉 찬 페이지', 0, `pages = ⟦${posts} // 10⟧`, `pages: ⟦${full}⟧`, { val: String(full) }),
      r('나머지 질문', 1, `if ⟦${posts} % 10 > 0⟧:`, `if ⟦${left > 0 ? 'True' : 'False'}⟧:`, { val: left > 0 ? 'True' : 'False', skip: left > 0 ? [] : [2], note: left > 0 ? `${posts} % 10 → ${left} · 남는 글이 있음` : `${posts} % 10 → 0 · += 1을 건너뜀` }),
      ...(left > 0 ? [r('한 페이지 더', 2, 'pages ⟦+= 1⟧', `pages: ⟦${full + 1}⟧`, { val: String(full + 1) })] : []),
      out('출력', 3, `총 ${full + (left > 0 ? 1 : 0)}페이지`, 'f"총 {pages}페이지"'),
    ],
  }
}

/* ---------------------------------------------------------------- 4-2 */

const gate = (age: number): Run => {
  const adult = age >= 19
  return {
    label: `age = ${age}`,
    blocks: [b(`age = ${age}`), h('if age >= 19:'), say('입장하세요', 1), h('else:'), say('19세 이상만 입장 가능합니다', 1)],
    beats: [
      r('값 담기', 0, `age = ⟦${age}⟧`, `age: ⟦${age}⟧`, { val: String(age) }),
      r('조건 확인', 1, `if ⟦${age} >= 19⟧:`, `if ⟦${adult ? 'True' : 'False'}⟧:`, { val: adult ? 'True' : 'False', skip: adult ? [] : [2], note: adult ? (age === 19 ? '19 >= 19 · 같은 값 포함 → if 블록' : 'True → if 블록') : 'False → else 블록' }),
      adult
        ? out('if 블록', 2, '입장하세요', 'print("입장하세요")', { skip: [3, 4], note: 'else 블록은 건너뜀 · 둘 중 하나만' })
        : out('else 블록', 4, '19세 이상만 입장 가능합니다', 'print("19세 이상만 입장 가능합니다")', { also: [3], note: 'if 블록은 건너뛰었음 · 둘 중 하나만' }),
    ],
  }
}

const elseBlocks = (head: string, depth = 0): Block[] => [b('age = 17'), h('if age >= 19:'), say('입장하세요', 1), h(head, depth), say('19세 이상만 입장 가능합니다', depth + 1)]

const split = (people: number): Run => {
  const ok = people > 0
  const each = ok ? Math.floor(14000 / people) : 0
  const left = ok ? 14000 % people : 0
  return {
    label: `${people}명`,
    blocks: [b('can_split = people > 0'), h('if can_split:'), say('한 사람당 {total // people}원, 남는 돈 {total % people}원', 1), h('else:'), say('인원은 1명 이상이어야 합니다', 1)],
    beats: [
      r('질문 만들기', 0, `can_split = ⟦${people} > 0⟧`, `can_split: ⟦${ok ? 'True' : 'False'}⟧`, { val: ok ? 'True' : 'False', note: '강의 03과 같은 질문' }),
      r('조건 확인', 1, 'if ⟦can_split⟧:', `if ⟦${ok ? 'True' : 'False'}⟧:`, { val: ok ? 'True' : 'False', skip: ok ? [] : [2], note: ok ? '나눗셈이 든 블록으로' : '나눗셈 블록을 건너뜀' }),
      ok
        ? r('나누기', 2, `⟦14000 // ${people}⟧원, 남는 돈 ⟦14000 % ${people}⟧원`, `⟦${each}⟧원, 남는 돈 ⟦${left}⟧원`, { out: `한 사람당 ${each}원, 남는 돈 ${left}원`, skip: [3, 4] })
        : out('안내', 4, '인원은 1명 이상이어야 합니다', 'print("인원은 1명 이상이어야 합니다")', { also: [3], note: '0으로 나누는 줄은 실행되지 않음' }),
    ],
  }
}

const order = (no: number): Run => {
  const even = no % 2 === 0
  return {
    label: `${no}번`,
    blocks: [h('if order_no % 2 == 0:'), say('짝수 번호 → A 창구', 1), h('else:'), say('홀수 번호 → B 창구', 1)],
    beats: [
      r('나머지', 0, `if ⟦${no} % 2⟧ == 0:`, `if ⟦${no % 2}⟧ == 0:`, { note: '2로 나눈 나머지' }),
      r('비교', 0, `if ⟦${no % 2} == 0⟧:`, `if ⟦${even ? 'True' : 'False'}⟧:`, { val: even ? 'True' : 'False', skip: even ? [] : [1] }),
      even ? out('if 블록', 1, '짝수 번호 → A 창구', 'print("짝수 번호 → A 창구")', { skip: [2, 3] })
        : out('else 블록', 3, '홀수 번호 → B 창구', 'print("홀수 번호 → B 창구")', { also: [2] }),
    ],
  }
}

const stock = (count: number): Run => ({
  label: `재고 ${count}`,
  blocks: [b(`stock = ${count}`), h('if stock > 0:'), b('stock -= 1', 1), b('print(f"주문 완료! 남은 재고: {stock}")', 1), h('else:'), say('품절입니다', 1)],
  beats: count > 0 ? [
    r('값 담기', 0, `stock = ⟦${count}⟧`, `stock: ⟦${count}⟧`, { val: String(count) }),
    r('조건 확인', 1, `if ⟦${count} > 0⟧:`, 'if ⟦True⟧:', { val: 'True' }),
    r('재고 빼기', 2, 'stock ⟦-= 1⟧', `stock: ⟦${count - 1}⟧`, { val: String(count - 1), note: 'if 블록 안에 여러 줄' }),
    out('주문 완료', 3, `주문 완료! 남은 재고: ${count - 1}`, 'f"주문 완료! 남은 재고: {stock}"', { skip: [4, 5] }),
  ] : [
    r('값 담기', 0, `stock = ⟦${count}⟧`, `stock: ⟦${count}⟧`, { val: String(count) }),
    r('조건 확인', 1, `if ⟦${count} > 0⟧:`, 'if ⟦False⟧:', { val: 'False', skip: [2, 3], note: '재고를 빼는 줄도 건너뜀' }),
    out('else 블록', 5, '품절입니다', 'print("품절입니다")', { also: [4] }),
  ],
})

/* ---------------------------------------------------------------- 4-3 */

const fee = (amount: number): Run => {
  const first = amount >= 50000
  const second = !first && amount >= 30000
  const value = first ? 0 : second ? 1500 : 3000
  const beats: RunBeat[] = [r('첫 조건', 0, `if ⟦${amount} >= 50000⟧:`, `if ⟦${first ? 'True' : 'False'}⟧:`, { val: first ? 'True' : 'False', skip: first ? [] : [1], note: first ? '이 블록을 실행' : '다음 조건으로' })]
  if (first) beats.push(r('블록 실행', 1, 'fee = ⟦0⟧', 'fee: ⟦0⟧', { val: '0', skip: [2, 3, 4, 5], note: 'elif·else는 검사하지 않음' }))
  else {
    beats.push(r('둘째 조건', 2, `elif ⟦${amount} >= 30000⟧:`, `elif ⟦${second ? 'True' : 'False'}⟧:`, { val: second ? 'True' : 'False', skip: second ? [] : [3], note: second ? '이 블록을 실행' : '남은 것은 else' }))
    beats.push(second ? r('블록 실행', 3, 'fee = ⟦1500⟧', 'fee: ⟦1500⟧', { val: '1500', skip: [4, 5], note: 'else는 검사하지 않음' })
      : r('else 블록', 5, 'fee = ⟦3000⟧', 'fee: ⟦3000⟧', { val: '3000', also: [4], note: '위 조건이 모두 False' }))
  }
  beats.push(out('출력', 6, `배송비: ${value}원`, 'f"배송비: {fee}원"', { note: '실행된 블록은 하나' }))
  return {
    label: `${amount.toLocaleString('ko-KR')}원`,
    blocks: [h('if amount >= 50000:'), b('fee = 0', 1), h('elif amount >= 30000:'), b('fee = 1500', 1), h('else:'), b('fee = 3000', 1), b('print(f"배송비: {fee}원")')],
    beats,
  }
}

const shipName = (pay: number, withElse: boolean): Run => {
  const first = pay >= 50000
  const second = !first && pay >= 30000
  const blocks = [b(`pay = ${pay}`), h('if pay >= 50000:'), b('ship_fee = 0', 1), h('elif pay >= 30000:'), b('ship_fee = 1500', 1),
    ...(withElse ? [h('else:'), b('ship_fee = 3000', 1)] : []), b('print(ship_fee)')]
  const last = blocks.length - 1
  const beats: RunBeat[] = [
    r('값 담기', 0, `pay = ⟦${pay}⟧`, `pay: ⟦${pay}⟧`, { val: String(pay) }),
    r('첫 조건', 1, `if ⟦${pay} >= 50000⟧:`, 'if ⟦False⟧:', { val: 'False', skip: [2] }),
    r('둘째 조건', 3, `elif ⟦${pay} >= 30000⟧:`, `elif ⟦${second ? 'True' : 'False'}⟧:`, { val: second ? 'True' : 'False', skip: second ? [] : [4], note: second ? undefined : withElse ? '남은 것은 else' : '맞는 조건이 없음 · 실행할 블록 없음' }),
  ]
  if (second) beats.push(r('블록 실행', 4, 'ship_fee = ⟦1500⟧', 'ship_fee: ⟦1500⟧', { val: '1500', skip: withElse ? [5, 6] : [], note: '이 줄이 실행될 때 ship_fee가 만들어짐' }))
  else if (withElse) beats.push(r('else 블록', 6, 'ship_fee = ⟦3000⟧', 'ship_fee: ⟦3000⟧', { val: '3000', also: [5], note: '어느 갈래로 가도 ship_fee가 만들어짐' }))
  beats.push(second || withElse
    ? out('출력', last, second ? '1500' : '3000', 'print(ship_fee)')
    : r('출력', last, 'print(⟦ship_fee⟧)', "⟦!NameError: name 'ship_fee' is not defined⟧", { err: 'NameError', note: 'ship_fee = … 줄이 한 번도 실행되지 않음' }))
  return { label: `${pay.toLocaleString('ko-KR')}원 · ${withElse ? 'else 추가' : 'else 없음'}`, blocks, beats }
}

/* ---------------------------------------------------------------- 4-4 */

const nested = (login: boolean, age: number): Run => {
  const adult = age >= 19
  const beats: RunBeat[] = [r('바깥 조건', 0, 'if ⟦is_login⟧:', `if ⟦${login ? 'True' : 'False'}⟧:`, { val: login ? 'True' : 'False', skip: login ? [] : [1, 2, 3, 4], note: login ? '바깥 문 통과 → 안쪽 if로' : '안쪽 if 전체를 건너뜀' })]
  if (!login) beats.push(out('바깥 else', 6, '로그인을 먼저 해 주세요', 'print("로그인을 먼저 해 주세요")', { also: [5], note: '같은 칸의 else가 바깥 if의 짝' }))
  else {
    beats.push(r('안쪽 조건', 1, `if ⟦${age} >= 19⟧:`, `if ⟦${adult ? 'True' : 'False'}⟧:`, { val: adult ? 'True' : 'False', skip: adult ? [] : [2] }))
    beats.push(adult ? out('안쪽 if 블록', 2, '주문 가능합니다', 'print("주문 가능합니다")', { skip: [3, 4, 5, 6] })
      : out('안쪽 else', 4, '성인 인증이 필요합니다', 'print("성인 인증이 필요합니다")', { also: [3], skip: [5, 6], note: '4칸 들여 쓴 else가 안쪽 if의 짝' }))
  }
  return {
    label: `${login ? '로그인' : '로그아웃'} · ${age}세`,
    blocks: [h('if is_login:'), h('if age >= 19:', 1), say('주문 가능합니다', 2), h('else:', 1), say('성인 인증이 필요합니다', 2), h('else:'), say('로그인을 먼저 해 주세요', 1)],
    beats,
  }
}

const flat = (login: boolean, age: number): Run => {
  const ok = login && age >= 19
  return {
    label: `${login ? '로그인' : '로그아웃'} · ${age}세`,
    blocks: [h('if is_login and age >= 19:'), say('주문 가능합니다', 1), h('else:'), say('주문할 수 없습니다', 1)],
    beats: [
      r('조건 확인', 0, 'if ⟦is_login and age >= 19⟧:', `if ⟦${ok ? 'True' : 'False'}⟧:`, {
        val: ok ? 'True' : 'False', skip: ok ? [] : [1],
        note: !login ? 'False and … → 오른쪽은 보지 않음' : `True and ${age >= 19 ? 'True' : 'False'} → ${ok ? 'True' : 'False'}`,
      }),
      ok ? out('if 블록', 1, '주문 가능합니다', 'print("주문 가능합니다")', { skip: [2, 3] })
        : out('else 블록', 3, '주문할 수 없습니다', 'print("주문할 수 없습니다")', { also: [2], note: '왜 안 되는지는 알 수 없음' }),
    ],
  }
}

const greet = (nickname: string): Run => {
  const has = nickname !== ''
  return {
    label: `nickname = "${nickname}"`,
    blocks: [b(`nickname = "${nickname}"`), h('if nickname:'), b('print(f"{nickname}님 환영합니다")', 1), h('else:'), say('손님 환영합니다', 1)],
    beats: [
      r('값 담기', 0, `nickname = ⟦"${nickname}"⟧`, `nickname: ⟦"${nickname}"⟧`, { val: `"${nickname}"` }),
      r('조건 확인', 1, `if ⟦"${nickname}"⟧:`, `if ⟦${has ? 'True' : 'False'}⟧:`, { val: has ? 'True' : 'False', skip: has ? [] : [2], note: has ? '글자가 있음 → True' : '빈 문자열 → False' }),
      has ? out('if 블록', 2, `${nickname}님 환영합니다`, 'f"{nickname}님 환영합니다"', { skip: [3, 4] })
        : out('else 블록', 4, '손님 환영합니다', 'print("손님 환영합니다")', { also: [3] }),
    ],
  }
}

const blankEmail = (strip: boolean): Run => ({
  label: strip ? 'email = "   ".strip()' : 'email = "   "',
  blocks: [b(strip ? 'email = "   ".strip()' : 'email = "   "'), h('if not email:'), say('이메일을 입력해 주세요', 1)],
  beats: strip ? [
    r('다듬어 담기', 0, 'email = ⟦"   ".strip()⟧', 'email: ⟦""⟧', { val: '""', note: '공백을 지우면 빈 문자열' }),
    r('조건 확인', 1, 'if ⟦not ""⟧:', 'if ⟦True⟧:', { val: 'True', note: '"" → False, not → True' }),
    out('if 블록', 2, '이메일을 입력해 주세요', 'print("이메일을 입력해 주세요")'),
  ] : [
    r('값 담기', 0, 'email = ⟦"   "⟧', 'email: ⟦"   "⟧', { val: '"   "' }),
    r('조건 확인', 1, 'if ⟦not "   "⟧:', 'if ⟦False⟧:', { val: 'False', skip: [2], note: '공백 세 칸도 글자 → True, not → False · 안내를 건너뜀' }),
  ],
})

const ageInput = (text: string, guarded: boolean): Run => {
  const ok = /^[0-9]+$/.test(text)
  const read = r('입력', 0, 'age_text = ⟦input("나이를 입력하세요: ").strip()⟧', `age_text: ⟦"${text}"⟧`, { val: `"${text}"` })
  if (!guarded) return {
    label: `"${text}" · 검사 없음`,
    blocks: [b('age_text = input(…).strip()'), b('age = int(age_text)'), h('if age >= 19:'), say('성인입니다', 1)],
    beats: [read, r('변환', 1, `age = ⟦int("${text}")⟧`, '⟦!ValueError⟧', { err: 'ValueError', skip: [2, 3], note: `invalid literal for int() with base 10: '${text}' · 검사 없이 들여보내 멈춤` })],
  }
  const age = ok ? Number(text) : 0
  const why = text === '2O' ? '알파벳 O는 숫자가 아님' : text === '-3' ? '빼기 기호는 숫자가 아님' : text === '스물' ? '한글은 숫자가 아님' : '십진 숫자로만 됨'
  return {
    label: `"${text}"`,
    blocks: [b('age_text = input(…).strip()'), h('if not age_text.isdecimal():'), say('숫자만 입력해 주세요', 1), h('else:'), b('age = int(age_text)', 1), h('if age >= 19:', 1), say('성인입니다', 2), h('else:', 1), say('미성년자입니다', 2)],
    beats: ok ? [
      read,
      r('입구 검사', 1, `if ⟦not "${text}".isdecimal()⟧:`, 'if ⟦False⟧:', { val: 'False', skip: [2], note: `${why} → isdecimal() True, not → False` }),
      r('변환', 4, `age = ⟦int("${text}")⟧`, `age: ⟦${age}⟧`, { val: String(age), also: [3], note: '검사를 통과한 뒤에만 변환' }),
      r('나이 판단', 5, `if ⟦${age} >= 19⟧:`, `if ⟦${age >= 19 ? 'True' : 'False'}⟧:`, { val: age >= 19 ? 'True' : 'False', skip: age >= 19 ? [] : [6] }),
      age >= 19 ? out('출력', 6, '성인입니다', 'print("성인입니다")', { skip: [7, 8] }) : out('출력', 8, '미성년자입니다', 'print("미성년자입니다")', { also: [7] }),
    ] : [
      read,
      r('입구 검사', 1, `if ⟦not "${text}".isdecimal()⟧:`, 'if ⟦True⟧:', { val: 'True', note: `${why} → isdecimal() False, not → True` }),
      out('안내', 2, '숫자만 입력해 주세요', 'print("숫자만 입력해 주세요")', { skip: [3, 4, 5, 6, 7, 8], note: 'int() 줄은 실행되지 않음 · 에러 없이 안내' }),
    ],
  }
}

/* ---------------------------------------------------------------- 4-5 */

const food = (category: string, item: string, amount: number): Run => {
  const isFood = category === '식비'
  return {
    label: `${item} ${amount.toLocaleString('ko-KR')}원${isFood ? '' : ` (${category})`}`,
    blocks: [h('if category == "식비":'), b('selected_amount = amount', 1), b('message = f"식비에 포함: {item} {amount}원"', 1), h('else:'),
      b('selected_amount = 0', 1), b('message = f"식비에서 제외: {item} {amount}원"', 1), b('print(message)'), b('print(f"식비 계산에 반영할 금액: {selected_amount}원")')],
    beats: [
      r('조건 확인', 0, `if ⟦"${category}" == "식비"⟧:`, `if ⟦${isFood ? 'True' : 'False'}⟧:`, { val: isFood ? 'True' : 'False', skip: isFood ? [] : [1, 2], note: isFood ? (amount < 15000 ? '최소 금액 조건은 없음' : undefined) : '식비가 아님 → else 블록' }),
      isFood
        ? r('if 블록', 2, 'selected_amount = ⟦amount⟧ · message = ⟦f"식비에 포함…"⟧', `selected_amount: ⟦${amount}⟧ · message: ⟦포함⟧`, { also: [1], val: undefined, skip: [3, 4, 5], note: '두 변수를 만듦' })
        : r('else 블록', 5, 'selected_amount = ⟦0⟧ · message = ⟦f"식비에서 제외…"⟧', 'selected_amount: ⟦0⟧ · message: ⟦제외⟧', { also: [3, 4], note: '같은 두 변수를 만듦' }),
      out('메시지 출력', 6, `${isFood ? '식비에 포함' : '식비에서 제외'}: ${item} ${amount}원`, 'print(message)', { note: '어느 갈래로 가도 같은 이름' }),
      out('금액 출력', 7, `식비 계산에 반영할 금액: ${isFood ? amount : 0}원`, 'f"식비 계산에 반영할 금액: {selected_amount}원"', { note: isFood ? undefined : '반영 0원 · 지출이 0원이 된 것은 아님' }),
    ],
  }
}

/* ---------------------------------------------------------------- scenes */

export const conditionScenes: readonly (readonly ConditionScene[])[] = [
  [
    {
      label: '지난 영수증', title: '판단만 하면 무엇이 남았나요?', aim: '강의 03 영수증의 세 문제 찾기',
      paragraphs: [
        '강의 03 영수증은 `can_split = people > 0`, `matches_rule`로 질문의 답을 `True`·`False`로 담았습니다. 하지만 답을 **담기만** 해서 아래 줄은 그대로 실행됐습니다.',
        '세 경우를 골라 어디에서 멈추는지 보세요. `people = 0`이면 출력까지 한 뒤 나눗셈에서 `ZeroDivisionError`, 수량 `"두잔"`이면 `int()`에서 `ValueError`, `matches_rule`이 `False`면 답만 출력하고 이유는 안내하지 않습니다.',
        '이번 강의는 질문의 답으로 **실행할 줄을 고르는** 조건문을 배웁니다.',
      ],
      takeaway: '판단(`True`·`False`)과 실행할 줄 고르기는 다른 일입니다. 고르는 문법이 `if`입니다.',
      picture: 'runs', side: 'last',
      runs: [
        { label: '0명', blocks: lastReceipt('2'), beats: [
          r('수량 바꾸기', 0, 'americano_qty = ⟦int("2")⟧', 'americano_qty: ⟦2⟧', { val: '2' }),
          r('합계', 1, 'total = ⟦4500 * 2 + 5000⟧', 'total: ⟦14000⟧', { val: '14000' }),
          r('질문', 2, 'can_split = ⟦0 > 0⟧', 'can_split: ⟦False⟧', { val: 'False', note: '답을 담기만 함' }),
          out('출력', 3, '14000 False', 'print(total, can_split)'),
          r('나눗셈', 4, 'per_person = ⟦14000 // 0⟧', '⟦!ZeroDivisionError⟧', { err: 'ZeroDivisionError', note: 'can_split이 False여도 이 줄은 실행됨' }),
        ] },
        { label: '두잔', blocks: lastReceipt('두잔'), beats: [
          r('수량 바꾸기', 0, 'americano_qty = ⟦int("두잔")⟧', '⟦!ValueError⟧', { err: 'ValueError', skip: [1, 2, 3, 4], note: "invalid literal for int() with base 10: '두잔' · 합계도 출력도 하기 전에 멈춤" }),
        ] },
        { label: '판단만', blocks: [b('is_food = category == "식비"'), b('is_high_amount = total >= 15000'), b('matches_rule = is_food and is_high_amount'), b('print(matches_rule)'), { say: '이유를 안내하는 줄', ghost: true }], beats: [
          r('식비인가', 0, 'is_food = ⟦"식비" == "식비"⟧', 'is_food: ⟦True⟧', { val: 'True' }),
          r('15,000원 이상인가', 1, 'is_high_amount = ⟦14000 >= 15000⟧', 'is_high_amount: ⟦False⟧', { val: 'False' }),
          r('묶기', 2, 'matches_rule = ⟦True and False⟧', 'matches_rule: ⟦False⟧', { val: 'False' }),
          out('출력', 3, 'False', 'print(matches_rule)', { note: '답만 출력 · 왜 False인지 안내하는 줄은 없음' }),
        ] },
      ],
    },
    {
      label: '우산', title: '비가 오면 우산을 챙겨요', aim: 'if 블록이 실행되는 조건',
      paragraphs: [
        '`if 조건:` 아래에 **들여 쓴 줄**은 조건이 `True`일 때만 실행됩니다. 조건이 `False`면 그 줄들을 건너뛰고, 들여 쓰지 않은 다음 줄로 갑니다.',
        '비가 오면 우산을 챙기고, 안 오면 그냥 나갑니다. 어느 쪽이든 현관문은 나갑니다. `is_raining`을 바꿔 몇 줄이 출력될지 먼저 예상해 보세요.',
      ],
      takeaway: '들여 쓴 줄은 건너뛸 수 있고, 맨 왼쪽 줄은 항상 실행됩니다.',
      picture: 'runs', side: 'umbrella', runs: [rain(true), rain(false)],
    },
    {
      label: '영수증 질문', title: '합계 질문의 답으로 줄을 골라요', aim: '비교식을 if 조건에 쓰기',
      paragraphs: [
        '`if` 뒤의 **조건** 자리에는 강의 03의 비교·논리·`in` 식이나 bool 변수가 그대로 들어갑니다. `print(is_high_amount)`는 답을 보여 주고, `if is_high_amount:`는 그 답으로 안내 줄을 실행할지 고릅니다.',
        '합계를 14,000·14,999·15,000·15,001원으로 바꾸기 전에 어떤 줄이 출력될지 예상해 보세요. `>=`는 기준과 같은 값을 포함합니다.',
      ],
      takeaway: '14,000원은 `False`와 마지막 안내만, 15,000원부터는 기준 이상 안내까지 출력합니다.',
      picture: 'runs', side: 'height', runs: [highTotal(14000), highTotal(14999), highTotal(15000), highTotal(15001)],
      exercise: { question: '실습 1 · 장바구니 금액으로 쿠폰을 발급해 볼까요?', steps: [
        '`cart_total`이 50,000원 이상이면 `"무료 배송 쿠폰이 발급되었습니다"`, 마지막에는 금액과 상관없이 `"주문 완료"`를 출력합니다.',
        '49,999·50,000·50,001원에서 어느 줄이 실행될지 먼저 예상하고 실행합니다.',
        '조건을 `>`로 바꾸면 50,000원에서 결과가 왜 달라지는지 설명합니다.',
      ] },
    },
    {
      label: '들여쓰기', title: '콜론과 들여쓰기가 블록을 정해요', aim: 'if 문의 세 부분과 들여쓰기',
      paragraphs: [
        '**들여쓰기**(indentation)는 줄 앞에 넣는 공백입니다. 파이썬은 같은 칸만큼 들여 쓴 연이은 줄을 **하나의 코드 블록**으로 읽고, 블록은 바로 위 콜론(`:`) 줄에 속합니다. if 문은 `if` · 조건 · 콜론 · 4칸 들여 쓴 블록으로 이루어집니다.',
        '강의 01에서 들여쓰기를 책 목차에 비유했습니다. 1장 아래 들여 쓴 1-1, 1-2는 1장에 속하고, 맨 왼쪽의 2장은 1장과 상관없습니다.',
        'VS Code에서 콜론 뒤 `Enter`를 치면 4칸이 자동으로 들어가고, `Tab` 한 번도 4칸입니다.',
      ],
      takeaway: '들여 쓴 두 줄은 한 덩어리로 실행되거나 함께 건너뜁니다.',
      picture: 'runs', side: 'toc', runs: [ageBlock(15), ageBlock(20)],
      why: { title: '들여쓰기는 왜 문법일까?', items: [
        { head: '블록의 시작과 끝', text: '다른 언어는 `{ }`로 블록을 감싸지만, 파이썬은 들여쓰기 칸 수로 어디까지가 `if`에 속하는지 정합니다.' },
        { head: '보이는 모양 = 실행되는 모양', text: '들여 쓴 모양만 봐도 어느 줄이 함께 건너뛰어지는지 보입니다. 모양과 실행이 어긋나지 않습니다.' },
        { head: '그래서 칸이 틀리면 에러', text: '들여 쓸 줄이 없으면 `IndentationError`, 2칸·4칸을 섞으면 `unindent does not match any outer indentation level`입니다.' },
      ] },
    },
    {
      label: '3대 에러', title: '일부러 틀려 보고 에러를 읽어요', aim: '콜론·들여쓰기·= 실수의 에러',
      paragraphs: [
        '`SyntaxError`는 파이썬이 셀을 **실행하기 전에** 문법을 검사하다 규칙에 어긋난 곳을 찾으면 내는 에러입니다. 그 셀의 줄은 **하나도 실행되지 않습니다**. `IndentationError`도 SyntaxError의 한 종류입니다.',
        '세 실수를 하나씩 골라 맨 아래 줄을 먼저 읽어 보세요. 에러 문장이 고칠 방법을 알려 줍니다.',
        '첫 줄 `age = 20`도 실행되지 않았습니다. 고친 뒤 그 셀을 다시 실행해야 아래 셀에서 `NameError`가 나지 않습니다.',
      ],
      takeaway: '맨 아래 줄 → `line` 번호 → `^` 위치 순서로 읽습니다.',
      picture: 'runs',
      runs: [
        halt('콜론 빠짐', [b('age = 20'), h('if age >= 19'), say('입장하세요', 1)], 1, '⟦if age >= 19⟧', 'SyntaxError', "expected ':'", '^가 2번 줄 끝을 가리킴 · 줄 끝에 콜론을 붙입니다'),
        halt('들여쓰기 없음', [b('age = 20'), h('if age >= 19:'), say('입장하세요')], 2, '⟦print("입장하세요")⟧', 'IndentationError', "expected an indented block after 'if' statement on line 2", 'if에 속한 줄이 없음 · 다음 줄을 4칸 들여 씁니다'),
        halt('= 하나', [b('age = 20'), h('if age = 19:'), say('딱 19살', 1)], 1, 'if ⟦age = 19⟧:', 'SyntaxError', "invalid syntax. Maybe you meant '==' or ':=' instead of '='?", '묻기는 ==입니다 · :=는 몰라도 됩니다'),
      ],
    },
    {
      label: '페이지 수', title: '나머지가 있으면 한 페이지 더', aim: '조건이 맞을 때만 한 번 더 계산',
      paragraphs: [
        '강의 03에서 글 23개를 10개씩 보여 주면 꽉 찬 페이지는 `23 // 10`인 2, 남는 글은 `23 % 10`인 3이었습니다. 남는 글이 있으면 페이지가 하나 더 필요합니다.',
        '`if posts % per_page > 0:` 아래에 `pages += 1`을 들여 쓰면, 나머지가 있을 때만 1을 더합니다. 글이 20개면 나머지가 0이라 그 줄을 건너뜁니다.',
      ],
      takeaway: '`//`, `%`, `>`, `+=`가 if 하나로 엮였습니다. 23개는 3페이지, 20개는 2페이지입니다.',
      picture: 'runs', side: 'pages', runs: [pages(23), pages(20)],
    },
  ],
  [
    {
      label: '갈림길', title: '조건이 틀리면 다른 길로 가요', aim: 'if-else의 두 갈래',
      paragraphs: [
        '`else`는 `if` 조건이 `False`일 때 실행할 블록을 정하는 문장입니다. `if-else`는 **두 블록 중 반드시 하나만** 실행합니다.',
        '갈림길 이정표에 “19세 이상?”이라고 적혀 있습니다. 예면 왼쪽 길(입장), 아니오면 오른쪽 길(안내)로 갑니다. 두 길을 동시에 갈 수도, 둘 다 안 갈 수도 없습니다.',
        '`age`를 17·19·20으로 바꿔 어느 길로 갈지 먼저 예상해 보세요.',
      ],
      takeaway: '조건이 `True`면 if 블록, `False`면 else 블록 — 반드시 한쪽만 실행됩니다.',
      picture: 'runs', side: 'fork', runs: [gate(17), gate(19), gate(20)],
    },
    {
      label: 'else 규칙', title: 'else에는 조건을 쓰지 않아요', aim: 'else의 위치·콜론·조건 없음',
      paragraphs: [
        '`else`는 짝인 `if`와 **같은 칸**(같은 벽)에 붙이고, 뒤에 바로 콜론을 씁니다. `else` 뒤에는 **조건을 쓰지 않습니다**. “위 조건이 아닌 모든 경우”라서 물어볼 것이 없기 때문입니다.',
        '`else age < 19:`처럼 조건을 붙이면 `SyntaxError: expected \':\'`이고, `^`가 `age`를 가리킵니다. 다른 언어의 `else if`도 같은 에러입니다. 조건이 필요하면 4-3의 `elif`를 씁니다.',
        '`else:`를 if 블록 안쪽으로 들여 쓰면 짝이 맞지 않아 `SyntaxError: invalid syntax`입니다.',
      ],
      takeaway: '`else:` — if와 같은 칸, 콜론, 조건 없음.',
      picture: 'runs',
      runs: [
        { ...gate(17), label: '맞게 쓰기' },
        halt('else 뒤 조건', elseBlocks('else age < 19:'), 3, 'else ⟦age < 19⟧:', 'SyntaxError', "expected ':'", '^가 age를 가리킴 · else 뒤에는 콜론만'),
        halt('else if', elseBlocks('else if age < 19:'), 3, 'else ⟦if⟧ age < 19:', 'SyntaxError', "expected ':'", '파이썬은 elif 한 단어입니다'),
        halt('들여 쓴 else', elseBlocks('else:', 1), 3, '⟦    else:⟧', 'SyntaxError', 'invalid syntax', 'else가 짝인 if와 다른 칸에 있음'),
      ],
      why: { title: 'else는 왜 조건이 없을까?', items: [
        { head: '나머지 전부', text: '`if age >= 19`가 `False`인 경우는 이미 “19 미만”입니다. 다시 물을 필요가 없습니다.' },
        { head: '빈틈이 없음', text: '조건을 직접 쓰면 `age < 18`처럼 실수로 빈 구간(18세)이 생길 수 있습니다. `else`는 남은 경우를 모두 받습니다.' },
        { head: '더 물으려면 elif', text: '“아니면, 만약 ~라면”은 4-3의 `elif`입니다. `else`는 맨 끝에 한 번만 씁니다.' },
      ] },
      exercise: { question: '실습 2 · 비밀번호 길이를 검사해 볼까요?', steps: [
        '`password`가 8글자 이상이면 `"사용 가능한 비밀번호입니다"`, 아니면 `"8글자 이상 입력해 주세요"`를 출력합니다.',
        '글자 수는 강의 02의 `len()`으로 셉니다.',
        '7·8·9글자로 바꿔 경계값을 확인합니다. 실제 비밀번호 정책 전체를 검사하는 예제는 아닙니다.',
      ] },
    },
    {
      label: '인원 확인', title: '인원이 있을 때만 나눠요', aim: 'can_split으로 나눗셈 고르기',
      paragraphs: [
        '강의 03에서 `can_split = people > 0`을 계산했지만 나눗셈 줄은 맨 왼쪽에 있어 그대로 실행됐습니다. 이번에는 나눗셈을 `if can_split:` 블록 **안에** 넣고, `else`에 안내를 둡니다.',
        '질문을 만드는 줄(`can_split = …`)과 실행할 줄을 고르는 줄(`if can_split:`)을 구분해 보세요. 3명이면 4,666원과 2원, 0명·-2명이면 계산하지 않고 안내합니다.',
      ],
      takeaway: '계산할 수 없는 값이면 계산 줄을 실행하지 않습니다. 남은 2원을 누가 낼지는 4-5에서 정합니다.',
      picture: 'runs', side: 'share', runs: [split(3), split(0), split(-2), split(1)],
    },
    {
      label: '창구와 재고 (선택)', title: '같은 원리를 다른 상황에 써요', aim: '% 2 짝수 판정과 재고 확인',
      paragraphs: [
        '`order_no % 2 == 0`이 `True`면 짝수, `False`면 홀수입니다. 강의 03에서는 나머지로 구분만 했고, 이제 창구를 나눠 보냅니다.',
        '재고가 있으면 `stock -= 1`로 하나를 빼고 주문을 받고, 없으면 품절을 안내합니다. if 블록 안에 여러 줄을 넣을 수 있습니다.',
      ],
      takeaway: '질문만 바뀌고 if-else 모양은 같습니다.',
      picture: 'runs', side: 'order', runs: [order(1027), order(1028), stock(0), stock(3)],
    },
    {
      label: '한 줄 조건식', title: '값 하나만 고를 땐 한 줄로', aim: 'A if 조건 else B 읽기',
      paragraphs: [
        '**한 줄 조건식**(조건 표현식)은 `A if 조건 else B` 모양으로, 조건이 `True`면 A, `False`면 B를 **값으로** 돌려주는 식입니다. 고른 값은 변수에 담거나 `print()`에 바로 넣을 수 있습니다. 다른 자료에서는 삼항 연산자라고도 부릅니다.',
        '갈림길을 한 줄짜리 이정표로 줄인 것입니다. 가운데 `if` 뒤의 **조건부터** 읽고 왼쪽 또는 오른쪽 값을 고릅니다. 고른 쪽만 계산합니다.',
        '`else`를 빼면 `SyntaxError: expected \'else\' after \'if\' expression`입니다. 두 값을 모두 정해야 하나를 고를 수 있습니다. 다른 언어의 `조건 ? A : B`는 파이썬에 없습니다.',
      ],
      takeaway: '갈래마다 값 하나를 고를 때만 한 줄로 씁니다. 여러 문장이나 세 갈래 이상은 풀어 씁니다.',
      picture: 'sign',
      exercise: { question: '한 줄로 바꿔 보기 · 실습 2를 한 줄로', steps: [
        '실습 2의 비밀번호 검사를 `message = … if … else …` 한 줄로 바꿉니다.',
        '`print(message)`로 출력하고, 7글자·8글자에서 실습 2와 같은 결과인지 확인합니다.',
      ] },
    },
  ],
  [
    {
      label: '세 갈래', title: '갈래가 셋이면 elif를 끼워요', aim: 'if-elif-else의 모양',
      paragraphs: [
        '`elif`는 위 조건이 `False`일 때 **새 조건을 하나 더** 검사하는 문장입니다(else if의 줄임). `if`와 `else` 사이에 여러 개 쓸 수 있고, 조건이 `True`인 첫 블록 하나만 실행됩니다.',
        '배송비는 50,000원 이상 무료, 30,000원 이상 1,500원, 그 밖 3,000원으로 갈래가 셋입니다. 금액을 고르고 몇 번째 블록이 실행될지 예상해 보세요.',
      ],
      takeaway: '갈래가 몇 개든 실행되는 블록은 하나입니다.',
      picture: 'runs', side: 'policy', runs: [fee(35000), fee(60000), fee(12000)],
    },
    {
      label: '분류 레일', title: '위에서부터, 처음 맞는 곳에서 끝', aim: 'elif의 검사 순서',
      paragraphs: [
        'if-elif-else는 **위에서부터 차례로** 조건을 검사하고, 처음 `True`가 나온 블록만 실행한 뒤 문장 전체를 끝냅니다. 그 아래 조건은 **검사하지 않습니다**.',
        '택배 분류 레일에서 상자가 첫째 문, 둘째 문을 차례로 지나다가 조건이 맞는 문으로 빠지면 더 내려가지 않습니다. 어떤 문에도 맞지 않으면 맨 끝 바구니(`else`)에 떨어집니다.',
        '`elif`는 “위 조건들이 전부 아니었고, 만약 ~라면”이라는 뜻입니다.',
      ],
      takeaway: '35,000원은 둘째 문으로 빠지고, else는 검사하지 않습니다.',
      picture: 'rail',
    },
    {
      label: '순서 버그', title: '95점인데 D가 나와요', aim: '넓은 조건이 위에 있을 때',
      paragraphs: [
        '조건의 범위가 겹치면 **순서가 결과를 정합니다**. `score >= 60`을 맨 위에 두면 95점도 60 이상이라 첫 문으로 빠지고, 아래 조건은 검사하지 않아 D가 나옵니다. 에러는 나지 않습니다.',
        '높은 점수 조건부터 검사하면 `elif score >= 80`에 “90 미만”을 쓰지 않아도 80~89점만 들어옵니다. 90 이상은 이미 위 문으로 빠졌기 때문입니다.',
        '모든 조건을 숫자 크기로 정렬하라는 규칙은 아닙니다. 실제로 적용할 규칙과 안내 우선순위에 따라 순서를 정합니다.',
      ],
      takeaway: '겹치는 조건은 까다로운(좁은) 조건을 위에, 넓은 조건을 아래에 둡니다.',
      picture: 'rail',
      why: { title: 'elif 순서는 왜 중요할까?', items: [
        { head: '처음 맞는 곳에서 끝', text: '첫 `True`에서 문장이 끝나므로 아래 조건은 계산조차 하지 않습니다.' },
        { head: '범위가 겹침', text: '95점은 `>= 60`, `>= 70`, `>= 80`, `>= 90`을 모두 만족합니다. 어느 문이 먼저 있느냐가 답을 정합니다.' },
        { head: '에러가 없음', text: '문법이 맞아 에러 없이 틀린 결과가 나옵니다. 경계값(90·89·60·59)을 넣어 확인합니다.' },
      ] },
    },
    {
      label: 'if 여러 개', title: 'elif를 if로 바꾸면 결과가 달라요', aim: 'if 여러 개와 if-elif 비교',
      paragraphs: [
        '`if`를 따로 여러 개 쓰면 **각각 독립된 질문**이라 조건이 맞는 블록이 **모두** 실행됩니다. 60,000원이면 “무료 배송”과 “배송비 1,500원”이 둘 다 나옵니다.',
        'if-elif-else는 하나만 고르기(배송비, 학점), if 여러 개는 각각 따로 확인하기(쿠폰 확인, 적립금 확인)입니다.',
        '실무에서는 섞어 씁니다. 배송비를 if-elif-else로 하나 고른 다음, 도서산간이면 별도의 `if`로 3,000원을 더합니다.',
      ],
      takeaway: '하나만 고를 땐 elif, 따로따로 확인할 땐 if 여러 개.',
      picture: 'runs',
      runs: [
        { label: 'if-elif · 60,000원', blocks: [h('if amount >= 50000:'), say('무료 배송', 1), h('elif amount >= 30000:'), say('배송비 1,500원', 1)], beats: [
          r('첫 조건', 0, 'if ⟦60000 >= 50000⟧:', 'if ⟦True⟧:', { val: 'True' }),
          out('블록 실행', 1, '무료 배송', 'print("무료 배송")', { skip: [2, 3], note: 'elif는 검사하지 않음 · 한 줄만 출력' }),
        ] },
        { label: 'if 두 개 · 60,000원', blocks: [h('if amount >= 50000:'), say('무료 배송', 1), h('if amount >= 30000:'), say('배송비 1,500원', 1)], beats: [
          r('첫 if', 0, 'if ⟦60000 >= 50000⟧:', 'if ⟦True⟧:', { val: 'True' }),
          out('블록 실행', 1, '무료 배송', 'print("무료 배송")'),
          r('둘째 if', 2, 'if ⟦60000 >= 30000⟧:', 'if ⟦True⟧:', { val: 'True', note: '독립된 질문 · 다시 검사' }),
          out('블록 실행', 3, '배송비 1,500원', 'print("배송비 1,500원")', { note: '맞는 블록이 모두 실행됨 · 두 줄 출력' }),
        ] },
        { label: '섞어 쓰기 · 12,000원 도서산간', blocks: [h('if amount >= 50000:'), b('fee = 0', 1), h('elif amount >= 30000:'), b('fee = 1500', 1), h('else:'), b('fee = 3000', 1), h('if is_island:'), b('fee += 3000', 1), b('print(f"배송비: {fee}원")')], beats: [
          r('첫 조건', 0, 'if ⟦12000 >= 50000⟧:', 'if ⟦False⟧:', { val: 'False', skip: [1] }),
          r('둘째 조건', 2, 'elif ⟦12000 >= 30000⟧:', 'elif ⟦False⟧:', { val: 'False', skip: [3] }),
          r('else 블록', 5, 'fee = ⟦3000⟧', 'fee: ⟦3000⟧', { val: '3000', also: [4], note: '배송비 하나를 골랐음' }),
          r('별도 질문', 6, 'if ⟦is_island⟧:', 'if ⟦True⟧:', { val: 'True', note: '위 if-elif와 상관없는 새 if' }),
          r('더하기', 7, 'fee ⟦+= 3000⟧', 'fee: ⟦6000⟧', { val: '6000' }),
          out('출력', 8, '배송비: 6000원', 'f"배송비: {fee}원"'),
        ] },
      ],
    },
    {
      label: 'else 빠뜨리면', title: 'else가 없으면 변수가 안 만들어질 수 있어요', aim: '모든 갈래에서 변수 만들기',
      paragraphs: [
        '변수는 `=` 줄이 **실행될 때** 만들어집니다. 12,000원은 어느 조건에도 맞지 않아 `ship_fee = …` 줄이 한 번도 실행되지 않았고, 아래 `print(ship_fee)`에서 `NameError`가 납니다.',
        '`else`가 없으면 모든 조건이 `False`일 때 아무 블록도 실행되지 않습니다. `else`를 추가하거나, 모든 갈래에서 같은 변수를 만들었는지 확인합니다.',
        '앞에서 같은 이름을 만든 적이 있으면 에러 없이 옛 값이 출력될 수 있습니다. 새 커널에서 확인합니다.',
      ],
      takeaway: '아래에서 쓸 변수는 모든 갈래에서 만들어지게 합니다.',
      picture: 'runs', side: 'vars', runs: [shipName(12000, false), shipName(35000, false), shipName(12000, true)],
      exercise: { question: '실습 3 · 사이즈마다 추가 요금을 붙여 볼까요?', steps: [
        '`size`를 `strip().upper()`로 다듬어 `clean_size`에 담고, 처음에는 `has_size = True`로 둡니다.',
        '`S`는 0원, `M`은 500원, `L`은 1,000원을 `extra`에 담고, 그 밖의 값이면 `has_size = False`로 바꿉니다.',
        '별도의 `if has_size:`로 지원하는 사이즈일 때만 `음료 금액: …원`(기본 4,500원 + `extra`)을, 아니면 `없는 사이즈입니다`를 출력합니다.',
        '`S`, `M`, `L`, `XL`, `" m "`을 비교하고, `XL`일 때 `extra`를 쓰는 줄까지 가지 않는 이유를 설명합니다.',
      ] },
    },
  ],
  [
    {
      label: '문 안의 문', title: '바깥 문을 지나야 안쪽 문을 만나요', aim: '중첩 if 읽기',
      paragraphs: [
        '**중첩 조건문**은 if 블록 안에 또 다른 if 문을 쓴 것입니다. 안쪽 if는 한 칸(4칸) 더 들여 쓰고, 바깥 조건이 `True`일 때만 검사됩니다.',
        '회사 건물에 들어가려면 먼저 출입문에서 사원증을 찍고, 안에서 사무실 문 비밀번호를 누릅니다. 출입문을 통과하지 못하면 사무실 문 앞에도 가지 못합니다.',
        '어느 `else`가 어느 `if`의 짝인지는 들여쓰기로 봅니다. **같은 칸에 붙은 것끼리 짝**입니다.',
      ],
      takeaway: '로그인 → 나이 순서로 검사해 실패 이유를 각각 다르게 안내합니다.',
      picture: 'runs', side: 'doors', runs: [nested(true, 17), nested(true, 20), nested(false, 20)],
    },
    {
      label: 'and로 펴기', title: '안내가 하나면 and로 펴요', aim: '중첩 if와 and 비교',
      paragraphs: [
        '실패 이유를 따로 알려 줄 필요가 없으면 두 조건을 강의 03의 `and`로 묶어 **한 층**으로 펼 수 있습니다. `if is_login and age >= 19:`는 두 문지기를 모두 통과해야 `True`입니다.',
        '실패 이유를 각각 다르게 안내해야 하면 중첩 `if`나 `if-elif`, 되나 안 되나 하나만 알면 되면 `and`·`or`로 한 줄에 씁니다.',
        '들여쓰기가 3단계 이상 깊어지면 읽기 어렵습니다. 현업에서도 깊어지면 `and`나 `elif`로 펴는 방법을 먼저 찾습니다.',
      ],
      takeaway: '“왜 안 되는지”까지 알려 줘야 하면 중첩, “되나 안 되나”만 알면 `and`.',
      picture: 'runs', side: 'gates', runs: [flat(true, 17), flat(true, 20), flat(false, 20)],
    },
    {
      label: '빈 값은 False', title: '비교식이 없어도 판단해요', aim: '빈 문자열과 0의 판정',
      paragraphs: [
        '`if` 뒤에는 비교식이 아닌 **값 하나**도 올 수 있습니다. 파이썬은 그 값을 `True`·`False`로 판정합니다(진릿값 판정). 빈 문자열 `""`과 숫자 `0`, `0.0`은 `False`, 그 밖의 문자열과 숫자는 `True`입니다.',
        '문자열은 상자처럼 볼 수 있습니다. 빈 상자는 `False`, 글자가 하나라도 들어 있으면 `True`입니다. 숫자는 0만 `False`입니다. 상자 비유를 모든 자료형의 규칙으로 넓히지는 않습니다.',
        '`bool(값)`은 그 값이 어느 쪽으로 판정되는지 보여 주는 형변환 함수입니다. 글자 `"0"`, `"False"`, 공백 한 칸 `" "`은 따옴표 안에 무언가 들어 있어 `True`입니다.',
      ],
      takeaway: '입력값은 `strip()`으로 공백을 지운 뒤 검사합니다.',
      picture: 'truth',
    },
    {
      label: '비었으면 막기', title: '비어 있으면 손님으로 불러요', aim: 'if 값:과 if not 값:',
      paragraphs: [
        '`if nickname:`은 “닉네임에 뭐라도 들어 있으면”이라고 읽습니다. 반대로 “비어 있으면”은 `not`을 붙여 `if not email:`로 씁니다.',
        '공백만 입력한 `"   "`은 `True`라서 그대로 검사하면 안내를 건너뜁니다. `strip()`으로 다듬어 빈 문자열로 만든 뒤 검사합니다.',
      ],
      takeaway: '입력은 다듬고(`strip()`), 비었는지 먼저 확인합니다.',
      picture: 'runs', side: 'box', runs: [greet(''), greet('누리'), blankEmail(false), blankEmail(true)],
    },
    {
      label: '== True 대신 (선택)', title: 'bool 변수는 그대로 조건에 써요', aim: '== True 대신 변수 이름만',
      paragraphs: [
        '`is_login`에는 이미 `True`·`False`가 들어 있습니다. `if is_login == True:`도 동작하지만, 다시 같은지 물을 필요 없이 `if is_login:`으로 씁니다. `== False`는 `if not is_sold_out:`으로 씁니다.',
        '“로그인 상태면”, “품절이 아니면”처럼 문장으로 읽힙니다. 강의 03에서 `is_`, `has_`, `can_`으로 이름을 지은 이유가 여기에 있습니다.',
      ],
      takeaway: '`if is_login:` · `if not is_sold_out:`',
      picture: 'boolread',
    },
    {
      label: '입구에서 막기', title: '이상한 값은 입구에서 먼저 막아요', aim: 'isdecimal()로 입력 검사',
      paragraphs: [
        '`int("스물")`은 `ValueError`로 프로그램을 멈춥니다. 변환하기 전에 **값을 먼저 검사**하고, 통과한 값만 변환·계산합니다. 이것을 입력값 검사라고 합니다.',
        '놀이공원은 입구에서 표부터 확인합니다. 표가 없는 사람을 들여보낸 뒤 안에서 문제를 찾지 않습니다.',
        '`isdecimal()`은 문자열이 비어 있지 않고 **십진 숫자로만** 이루어졌으면 `True`인 메서드입니다. `"25"`는 `True`, `"스물"`, `"2O"`(알파벳 O), `"-3"`, `"3.5"`는 `False`입니다.',
      ],
      takeaway: '검사를 통과한 `else` 블록 안에서만 `int()`를 합니다. 에러로 멈추지 않고 안내합니다.',
      picture: 'runs', side: 'gate', runs: [ageInput('스물', false), ageInput('스물', true), ageInput('25', true), ageInput('2O', true), ageInput('-3', true)],
    },
    {
      label: '검사 순서', title: '수량 검사도 순서가 안전장치예요', aim: 'if-elif로 수량 검사',
      paragraphs: [
        '수량은 ① 비어 있으면 입력 안내 ② 숫자가 아니면 숫자 안내 ③ 0이면 1개 이상 안내 ④ 그 밖에는 주문 완료입니다. if-elif-else 하나로 씁니다.',
        '③에서 `int(qty_text)`를 해도 되는 이유는 ①·②를 이미 통과했기 때문입니다. 순서를 바꿔 `int()` 검사를 맨 위에 두면 `"abc"`에서 `ValueError`가 납니다.',
        '`isdecimal()`은 `"²"`를 `False`로 봅니다(`isdigit()`은 `True`지만 `int("²")`는 실패). 전각 숫자 `"３"`은 통과해 3이 됩니다.',
      ],
      takeaway: '검사의 순서가 곧 안전장치입니다.',
      picture: 'rail',
      exercise: { question: '실습 4 · 수량 입력을 검사해 볼까요?', steps: [
        '`input()`으로 받은 수량을 `strip()`으로 다듬습니다.',
        '비어 있으면 `"수량을 입력해 주세요"`, 숫자가 아니면 `"숫자만 입력해 주세요"`, 0이면 `"1개 이상 주문해 주세요"`, 그 밖에는 `"3개 주문 완료"`처럼 출력합니다.',
        '빈 칸, `abc`, `두잔`, `-3`, `3.5`, `0`, `3`을 넣어 봅니다. 셋째 검사에서 `int()`를 언제 해야 하는지 생각합니다.',
      ] },
    },
  ],
  [
    {
      label: '실습 안내', title: '이번 실습에서 무엇을 하나요?', aim: '실습의 다섯 부분과 결과',
      paragraphs: [
        '4-5 노트북은 강의 03 영수증에 조건문을 붙입니다. 시작하기 전에 다섯 부분에서 무엇을 묻고, 어떤 문법을 쓰고, 끝나면 무엇이 보여야 하는지 확인합니다.',
        '단계를 눌러 질문과 결과를 보세요. 노트북 셀도 같은 순서입니다.',
        '막히면 해당 절의 4-1~4-4 노트북을 다시 봅니다. 갈래마다 같은 변수를 만드는 것은 4-3, 입력 검사는 4-4입니다.',
      ],
      takeaway: '결과를 예상 → 실행 → 값 바꾸기 → 이유 설명 순서로 확인합니다.',
      picture: 'guide',
    },
    {
      label: '식비 고르기', title: '식비이면 금액을 반영해요', aim: '분류로 포함·제외 고르기',
      paragraphs: [
        '자료는 분류·항목·금액이고, 규칙은 **분류가 식비이면 그 금액을 반영하기**입니다. if 블록과 else 블록에서 같은 두 변수(`selected_amount`, `message`)를 만들고, 마지막에 한 번 출력합니다.',
        '식비가 아니어서 반영할 금액이 0인 것과 실제 지출이 0원인 것은 다릅니다. 버스비 1,500원은 지출로 남아 있고 식비 계산에만 넣지 않습니다.',
        '금액만 9,000원으로 바꿔도 식비에는 포함됩니다. 이 규칙에는 최소 금액 조건이 없습니다.',
      ],
      takeaway: '식비 합계에 넣을지는 분류만으로 정합니다.',
      picture: 'runs', side: 'food', runs: [food('식비', '누리 카페', 14000), food('식비', '누리 카페', 9000), food('교통비', '버스', 1500)],
    },
    {
      label: '확인 안내', title: '확인할 대상인지 이유와 함께 알려요', aim: 'matches_rule과 elif is_food',
      paragraphs: [
        '“식비 합계에 넣을지”와 “식비이면서 15,000원 이상이라 확인할지”는 다른 질문입니다. 14,000원은 식비 합계에 포함되지만 큰 금액 확인 대상은 아닙니다.',
        '`if matches_rule:`이 `False`라 `elif is_food:`까지 내려왔다면 첫 조건이 `False`였다는 뜻입니다. 그때 식비가 `True`라면 남은 실패 이유는 금액입니다.',
        '금액을 18,500원으로, 그 금액에서 분류만 교통비로 바꿔 세 가지 안내를 비교합니다. 14,999·15,000·15,001원도 넣어 봅니다.',
      ],
      takeaway: '갈래마다 다른 안내를 `message`에 담고 마지막에 한 번 출력합니다.',
      picture: 'rail',
    },
    {
      label: '예상하고 실행', title: '영수증 결과를 먼저 예상해요', aim: '입력 검사 → 계산 → 안내 → 나누기',
      paragraphs: [
        '강의 03 영수증에 조건문을 붙인 완성 예제입니다. 수량 2·환불 0·인원 3이면 합계 14,000원, 조건 `False`, 한 사람당 4,666원, 나머지 2원입니다. 버튼을 누르기 전에 예상해 보세요.',
        '이번에는 나머지를 **방장이 더 낸다**는 규칙을 붙였습니다. 방장은 4,668원, 나머지 둘은 4,666원을 내서 합계가 맞습니다.',
        '수량 검사를 통과하지 못해도 맨 왼쪽의 마지막 안내 `입력 확인이 끝났습니다`는 실행됩니다.',
      ],
      takeaway: '입력이 맞으면 계산하고, 계산할 수 없으면 이유를 안내합니다.',
      picture: 'receipt',
    },
    {
      label: '값 바꾸기', title: '자료와 규칙을 바꿔 봐요', aim: '수량·환불·분류·인원 변경과 이유',
      paragraphs: [
        '수량 3이면 합계 18,500원, 조건 `True`, 한 사람당 6,166원, 나머지 2원입니다. 환불 5,000원을 더하면 13,500원, 조건 `False`, 4,500원, 나머지 0원입니다.',
        '환불 0·수량 3에서 분류만 교통비로 바꾸면 합계는 같지만 조건과 안내가 바뀝니다. 인원을 0·-2로 바꾸면 영수증은 출력되고 나눗셈만 건너뜁니다.',
        '초기값이 들어 있는 셀 전체를 다시 실행하므로 합계가 중복으로 누적되지 않습니다.',
      ],
      takeaway: '무엇을 바꿨고, 그 때문에 어느 줄의 결과가 바뀌었는지 말합니다.',
      picture: 'receipt',
      exercise: { question: '직접 해 보기 1 · 인원을 == 0으로만 검사하면?', steps: [
        '인원 검사를 `if not can_split:` 대신 `if people == 0:`으로만 썼다고 생각합니다.',
        '수량 2·환불 0·인원 -2에서 어떤 계산을 하게 될지 예상합니다.',
        '확인: -2가 검사를 통과해 `14000 // -2`인 -7000원을 출력합니다. 인원은 양수라는 규칙을 빠뜨린 결과입니다.',
      ] },
    },
    {
      label: '잘못된 입력', title: '수량이 이상하면 영수증을 건너뛰어요', aim: '입력별로 걸리는 검사',
      paragraphs: [
        '빈 칸·공백만은 `수량을 입력해 주세요`, `두잔`·`3.5`·`-3`·`²`는 `숫자만 입력해 주세요`, `0`은 `1개 이상 주문해 주세요`입니다. 어느 경우든 영수증과 나눗셈 줄은 `else` 블록 안이라 실행되지 않습니다.',
        '맨 왼쪽의 `입력 확인이 끝났습니다`는 나오지만, 주문이 성공했다는 뜻은 아닙니다.',
      ],
      takeaway: '에러로 멈추던 셀이 안내를 하고 끝까지 갑니다.',
      picture: 'receipt',
    },
    {
      label: '이메일 이유', title: '통과하지 못한 첫 이유를 알려요', aim: '처음 실패한 이유 안내',
      paragraphs: [
        '강의 02의 `clean_email`과 강의 03의 `passes_rule` 이름을 이어 씁니다. 빈 값 → `@` → 공백 → 길이 순서로 검사하고, **처음 실패한 이유 하나**를 `reason`에 담습니다. 모두 통과하면 `reason`은 빈 문자열이고 `passes_rule = reason == ""`은 `True`입니다.',
        '검사 범위는 `@` 포함, 일반 공백 없음, 길이 6 이상뿐입니다. `x@@abc`도 통과하므로 실제 이메일 형식이나 가입 가능 여부를 보장하지 않습니다.',
        '빈 값 검사를 맨 아래로 옮기면 빈 이메일에도 `@가 빠졌습니다`가 먼저 나옵니다. 순서가 사용자가 받는 안내를 바꿉니다.',
      ],
      takeaway: '검사 순서가 안내 문구를 정합니다.',
      picture: 'rail',
      exercise: { question: '직접 해 보기 2·3 · 순서를 바꾸고 갈래를 더하면?', steps: [
        '첫 `if not clean_email:` 갈래를 마지막 검사로 옮깁니다. `@` 검사를 `if`로 시작하고, 옮긴 빈 값 검사는 `elif not clean_email:`로 씁니다.',
        '빈 이메일을 넣으면 어떤 이유가 먼저 나올지 예상하고 실행합니다(`@가 빠졌습니다`).',
        '`admin`이 들어 있으면 `사용할 수 없는 단어가 들어 있습니다`라고 안내하는 갈래를 `else` 바로 위에 추가합니다. ``elif "admin" in clean_email:``',
      ] },
    },
    {
      label: 'AI와 확인하기', title: 'AI에게 정답 대신 질문을 받아요', aim: '실행할 줄을 예상하게 돕는 프롬프트',
      paragraphs: [
        '정답 코드보다 **자료·규칙·예상 결과**부터 설명합니다. 자료와 규칙이 없으면 AI가 가격·조건·순서를 마음대로 정합니다.',
        '스위치를 하나씩 켜 보세요. 정답 대신 질문을 요청하면, 어느 줄이 실행될지 먼저 예상하게 하는 답이 옵니다. 답은 미리 만든 예시이며 실제 AI를 부르지 않습니다.',
        '에러가 나면 코드·기대한 결과·실제 에러 전체를 함께 전달하고, 고친 뒤 다시 실행해 확인합니다.',
      ],
      takeaway: 'AI에게는 자료·규칙·바꿔 볼 값을 주고, 정답 대신 질문을 요청합니다.',
      picture: 'prompt',
    },
    {
      label: '다시 보기', title: '조건문 흐름을 다시 봐요', aim: '강의 04 정리와 강의 05 예고',
      paragraphs: [
        '강의 03의 질문(`True`·`False`)으로 `if`가 줄을 고르고, `else`로 두 갈래, `elif`로 여러 갈래를 만들었습니다. 실무에서는 중첩·빈 값 판정·먼저 막기를 씁니다.',
        '오늘은 지출 한 건을 다뤘습니다. 카페 14,000원, 버스 1,500원, 점심 9,000원처럼 여러 건이면 어떻게 한데 모을까요? 강의 05에서 한 건을 (분류, 항목, 금액) 튜플로 묶고, 여러 건을 리스트에 담습니다.',
      ],
      takeaway: '조건문은 질문의 답으로 실행할 블록을 고릅니다. 다음은 여러 건을 담는 리스트입니다.',
      picture: 'flow',
    },
  ],
]

/* ---------------------------------------------------------------- rails */

export type RailCase = { label: string; item: string; doors: readonly { q: string; exit: string }[]; basket?: string; answers: readonly boolean[]
  error?: { door: number; name: string }; steps: readonly RunBeat[]; out?: string; letters?: string }

export const ship = (amount: number): RailCase => {
  const a = [amount >= 50000, amount >= 30000]
  const fee = a[0] ? 0 : a[1] ? 1500 : 3000
  const steps: RunBeat[] = [r('첫째 문', 0, `if ⟦${amount} >= 50000⟧:`, `if ⟦${a[0] ? 'True' : 'False'}⟧:`, { note: a[0] ? '예 → 이 문으로 빠짐 · fee = 0' : '아니오 → 다음 문으로' })]
  if (!a[0]) steps.push(r('둘째 문', 1, `elif ⟦${amount} >= 30000⟧:`, `elif ⟦${a[1] ? 'True' : 'False'}⟧:`, { note: a[1] ? '예 → 이 문으로 빠짐 · fee = 1500' : '아니오 → 맨 끝 else 바구니로 · fee = 3000' }))
  steps.push(r('출력', 2, '⟦f"배송비: {fee}원"⟧', `⟦배송비: ${fee}원⟧`, { note: a[0] || a[1] ? '아래 문과 else는 검사하지 않음' : '위 조건이 모두 False' }))
  return { label: `${amount.toLocaleString('ko-KR')}원`, item: `${amount.toLocaleString('ko-KR')}원`, doors: [{ q: '50,000원 이상?', exit: '무료' }, { q: '30,000원 이상?', exit: '1,500원' }], basket: '3,000원', answers: a, steps, out: `배송비: ${fee}원` }
}

export const grade = (score: number, wide: boolean): RailCase => {
  const order = wide ? [60, 70, 80, 90] : [90, 80, 70, 60]
  const names: Record<number, string> = { 90: 'A', 80: 'B', 70: 'C', 60: 'D' }
  const answers = order.map(limit => score >= limit)
  const hit = answers.findIndex(Boolean)
  const result = hit >= 0 ? names[order[hit]] : 'F'
  const steps: RunBeat[] = order.slice(0, hit >= 0 ? hit + 1 : order.length).map((limit, index) => r(`${index + 1}번째 문`, index,
    `${index ? 'elif' : 'if'} ⟦${score} >= ${limit}⟧:`, `${index ? 'elif' : 'if'} ⟦${answers[index] ? 'True' : 'False'}⟧:`,
    { note: answers[index] ? `예 → ${names[limit]}로 빠짐${wide && score >= 90 ? ' · 아래 문은 검사 안 함' : ''}` : '아니오 → 다음 문으로' }))
  steps.push(r('출력', order.length, 'print(⟦grade⟧)', `⟦${result}⟧`, { note: wide && score >= 90 ? '95점인데 D · 에러는 없음' : !wide && score >= 80 && score < 90 ? '“90 미만”을 쓰지 않아도 B' : undefined }))
  return {
    label: `${wide ? '넓은 문이 위' : '좁은 문이 위'} · ${score}점`, item: `${score}점`,
    doors: order.map(limit => ({ q: `${limit}점 이상?`, exit: names[limit] })), basket: 'F', answers, steps, out: result,
  }
}

export const qty = (text: string, swapped = false): RailCase => {
  const clean = text.trim()
  const checks = [
    { q: '비었나?', exit: '수량을 입력해 주세요', code: `not "${clean}"`, ok: !clean },
    { q: '숫자가 아닌가?', exit: '숫자만 입력해 주세요', code: `not "${clean}".isdecimal()`, ok: !/^[0-9]+$/.test(clean) },
    { q: '0인가?', exit: '1개 이상 주문해 주세요', code: `int("${clean}") == 0`, ok: /^[0-9]+$/.test(clean) && Number(clean) === 0 },
  ]
  if (swapped) {
    return { label: '순서를 바꾸면 · abc', item: '"abc"', doors: [checks[2], checks[0], checks[1]].map(({ q, exit }) => ({ q, exit })), basket: '주문 완료', answers: [false, false, true],
      error: { door: 0, name: 'ValueError' },
      steps: [r('첫째 문', 0, 'if ⟦int("abc") == 0⟧:', "⟦!ValueError: invalid literal for int() with base 10: 'abc'⟧", { note: '숫자인지 확인하기 전에 int()를 함 · 멈춤' })] }
  }
  const answers = checks.map(check => check.ok)
  const hit = answers.findIndex(Boolean)
  const steps: RunBeat[] = checks.slice(0, hit >= 0 ? hit + 1 : 3).map((check, index) => r(`${index + 1}번째 검사`, index,
    `${index ? 'elif' : 'if'} ⟦${check.code}⟧:`, `${index ? 'elif' : 'if'} ⟦${check.ok ? 'True' : 'False'}⟧:`,
    { note: check.ok ? `예 → ${check.exit}` : index === 1 ? '숫자로만 됨 → 다음 검사에서 int()를 해도 안전' : '아니오 → 다음 검사로' }))
  const result = hit >= 0 ? checks[hit].exit : `${Number(clean)}개 주문 완료`
  steps.push(r('출력', 3, hit >= 0 ? `⟦print("${result}")⟧` : '⟦f"{qty}개 주문 완료"⟧', `⟦${result}⟧`))
  return { label: text === '' ? '빈칸' : text, item: `"${text}"`, doors: checks.map(({ q, exit }) => ({ q, exit })), basket: hit >= 0 ? '주문 완료' : `${Number(clean)}개 주문 완료`, answers, steps, out: result }
}

export const rule = (category: string, total: number): RailCase => {
  const isFood = category === '식비'
  const high = total >= 15000
  const matches = isFood && high
  const message = matches ? '확인 대상: 식비이고 합계가 15000원 이상입니다' : isFood ? '확인 대상 아님: 식비이지만 합계가 15000원 미만입니다' : '확인 대상 아님: 식비가 아닙니다'
  const steps: RunBeat[] = [r('첫째 문', 0, `if ⟦${isFood ? 'True' : 'False'} and ${high ? 'True' : 'False'}⟧:`, `if ⟦${matches ? 'True' : 'False'}⟧:`, { note: matches ? '예 → 확인 대상' : '아니오 → 다음 문으로' })]
  if (!matches) steps.push(r('둘째 문', 1, 'elif ⟦is_food⟧:', `elif ⟦${isFood ? 'True' : 'False'}⟧:`, { note: isFood ? '첫 문이 False였고 식비는 True → 남은 이유는 금액' : '아니오 → else · 식비가 아님' }))
  steps.push(r('출력', 2, '⟦print(message)⟧', `⟦${message}⟧`))
  return {
    label: `${category} ${total.toLocaleString('ko-KR')}원`, item: `${category} ${total.toLocaleString('ko-KR')}원`,
    doors: [{ q: 'matches_rule?', exit: '확인 대상' }, { q: 'is_food?', exit: '금액이 미달' }], basket: '식비가 아님', answers: [matches, isFood], steps, out: message,
  }
}

export const email = (value: string, emptyLast = false): RailCase => {
  const clean = value.trim().toLowerCase()
  const all = [
    { q: '비었나?', exit: '이메일을 입력해 주세요', code: `not "${clean}"`, ok: !clean },
    { q: '@가 없나?', exit: '@가 빠졌습니다', code: `"@" not in "${clean}"`, ok: !clean.includes('@') },
    { q: '공백이 있나?', exit: '중간에 공백이 있습니다', code: `" " in "${clean}"`, ok: clean.includes(' ') },
    { q: '6글자 미만?', exit: '너무 짧습니다 (6글자 이상)', code: `len("${clean}") < 6`, ok: clean.length < 6 },
  ]
  const checks = emptyLast ? [...all.slice(1), all[0]] : all
  const answers = checks.map(check => check.ok)
  const hit = answers.findIndex(Boolean)
  const reason = hit >= 0 ? checks[hit].exit : ''
  const steps: RunBeat[] = checks.slice(0, hit >= 0 ? hit + 1 : 4).map((check, index) => r(`${index + 1}번째 검사`, index,
    `${index ? 'elif' : 'if'} ⟦${check.code}⟧:`, `${index ? 'elif' : 'if'} ⟦${check.ok ? 'True' : 'False'}⟧:`,
    { note: check.ok ? `예 → reason = "${check.exit}"` : '아니오 → 다음 검사로' }))
  const line = `${clean} → 연습 조건 통과: ${hit < 0 ? 'True' : 'False'} ${reason}`
  steps.push(r('출력', 4, 'passes_rule = ⟦reason == ""⟧', `⟦${line.trim() || line}⟧`, { note: emptyLast ? '빈 값인데 @ 안내가 먼저 나옴' : hit < 0 ? '다듬은 뒤 세 조건 통과' : undefined }))
  return {
    label: emptyLast ? '빈 값 · 순서 바꿈' : value === '' ? '빈 값' : value, item: `"${clean}"`, letters: clean,
    doors: checks.map(({ q, exit }) => ({ q, exit })), basket: '통과 · reason = ""', answers, steps, out: line,
  }
}

/** Rail examples by chapter and scene. */
export const rails: Record<string, readonly RailCase[]> = {
  '2-1': [ship(35000), ship(60000), ship(12000)],
  '2-2': [grade(95, true), grade(95, false), grade(85, false), grade(55, false)],
  '3-6': [qty(''), qty('두잔'), qty('0'), qty('3'), qty('abc', true)],
  '4-2': [rule('식비', 14000), rule('식비', 18500), rule('교통비', 18500), rule('식비', 15000)],
  '4-6': [email('a@b'), email(''), email('nuri.example.com'), email('nuri @example.com'), email('  Nuri@Example.COM '), email('', true)],
}

/* ---------------------------------------------------------------- help */

export const stuck: readonly (readonly HelpItem[])[] = [
  [
    { q: "SyntaxError: expected ':'", at: [4], steps: ['`if` 줄 끝에 콜론(`:`)이 있는지 봅니다. `^`가 줄 끝을 가리킵니다.', '`else`, `elif` 줄 끝에도 콜론이 필요합니다.'] },
    { q: 'IndentationError: expected an indented block', at: [3, 4], steps: ['`if` 다음 줄을 `Tab`(4칸)으로 들여 씁니다.', '할 일을 아직 못 정했으면 `pass` 한 줄을 씁니다(4-4 한 걸음 더).'] },
    { q: 'IndentationError: unindent does not match any outer indentation level', at: [3], steps: ['들여쓰기를 2칸·3칸으로 섞어 썼는지 봅니다.', '항상 `Tab` 한 번(4칸)으로 맞춥니다.'] },
    { q: "SyntaxError: invalid syntax. Maybe you meant '=='", at: [4], steps: ['조건에서 `=` 하나로 물었는지 봅니다. `=`는 담기, `==`는 묻기입니다.', '`if age == 19:`처럼 `==`로 고칩니다.'] },
    { q: '문법 에러를 고쳤는데 아래 셀에서 NameError', at: [4], steps: ['문법 에러가 난 셀은 첫 줄(`age = 20`)도 실행되지 않았습니다.', '고친 셀을 다시 실행한 뒤 아래 셀을 실행합니다.'] },
    { q: '30,000원에서 아무것도 안 나와요', at: [2], steps: ['`print("주문 완료")`까지 들여 썼는지 봅니다. 들여 쓰면 if에 속해 조건이 `False`일 때 함께 건너뜁니다.', '항상 실행할 줄은 맨 왼쪽에 둡니다.'] },
  ],
  [
    { q: "SyntaxError: expected ':' (else 줄)", at: [1], steps: ['`else` 뒤에 조건을 썼는지(`else age < 19:`), `else if`라고 썼는지 봅니다.', '조건이 필요하면 `elif`를 씁니다.'] },
    { q: 'SyntaxError: invalid syntax (else 줄)', at: [1], steps: ['`else:`를 if 블록 안쪽으로 들여 썼는지 봅니다.', '`else`는 짝인 `if`와 같은 칸에 붙입니다.'] },
    { q: 'ZeroDivisionError가 그대로 나요', at: [2], steps: ['나눗셈 줄이 `if can_split:` 아래 4칸 들여 쓴 블록 안에 있는지 봅니다.', '맨 왼쪽에 있으면 조건과 상관없이 실행됩니다.'] },
    { q: "SyntaxError: expected 'else' after 'if' expression", at: [4], steps: ['한 줄 조건식에서 `else 값`을 빠뜨렸는지 봅니다.', '`"성인" if age >= 19 else "미성년"`처럼 두 값을 모두 씁니다.'] },
  ],
  [
    { q: '(에러 없이) 95점이 D예요', at: [2], steps: ['넓은 조건(`>= 60`)이 맨 위에 있는지 봅니다.', '겹치는 조건은 좁은 조건(`>= 90`)부터 씁니다.'] },
    { q: '(에러 없이) 두 줄이 나와요', at: [3], steps: ['`elif` 대신 `if`를 여러 개 썼는지 봅니다.', '하나만 골라야 하면 `elif`로 씁니다.'] },
    { q: "NameError: name 'ship_fee' is not defined", at: [4], steps: ['모든 조건이 `False`라 `ship_fee = …` 줄이 실행되지 않았는지 봅니다.', '`else`를 추가하거나, 갈래마다 같은 변수를 만듭니다.'] },
  ],
  [
    { q: 'else가 어느 if의 짝인지 헷갈려요', at: [0], steps: ['`else`와 같은 칸에 있는 바로 위 `if`를 찾습니다.', '화면에서 손가락으로 같은 칸을 짚어 봅니다.'] },
    { q: '(에러 없이) 공백만 입력했는데 통과해요', at: [2, 3], steps: ['`" "`은 글자가 있어 `True`입니다.', '입력값은 `strip()`으로 다듬은 뒤 검사합니다.'] },
    { q: 'ValueError: invalid literal for int() with base 10', at: [5, 6], steps: ['`int()` 줄이 `isdecimal()` 검사보다 위에 있는지 봅니다.', '`int()`는 숫자 표기를 확인한 갈래 안에서만 합니다.'] },
  ],
  [
    { q: "NameError: name 'message' is not defined", at: [1, 2], steps: ['갈래 하나에서만 `message`를 만들었는지 봅니다.', 'if·elif·else 모든 갈래에서 같은 이름을 만들고, 출력은 맨 아래 한 번만 합니다.'] },
    { q: '실행할 때마다 합계가 커져요', at: [3, 4], steps: ['`total = 0`을 포함한 셀 전체를 다시 실행했는지 봅니다.', '`+=` 줄만 다시 실행하면 이전 합계에 더해집니다.'] },
    { q: 'ZeroDivisionError', at: [4], steps: ['나눗셈이 `if not can_split:`의 `else` 블록 안에 있는지 봅니다.', '인원 검사는 `<= 0`까지 막아야 음수도 걸립니다.'] },
    { q: 'ValueError: invalid literal for int()', at: [5], steps: ['`int()` 줄이 수량 검사의 `else` 블록 안에 있는지 봅니다.', '`isdecimal()` 검사가 `int()`보다 위에 있어야 합니다.'] },
    { q: '(에러 없이) 빈 이메일에 @ 안내가 나와요', at: [6], steps: ['빈 값 검사가 `@` 검사보다 아래에 있는지 봅니다.', '빈 문자열에도 `@`가 없으므로 위 검사가 먼저 걸립니다.'] },
  ],
]

export const deeper: readonly (readonly HelpItem[])[] = [
  [
    { q: '한 줄로 if age >= 19: print("성인")도 되나요?', at: [3], steps: ['동작은 합니다. 할 일이 한 줄일 때만 되고, 읽기 어려워 현업에서는 거의 쓰지 않습니다.', '줄을 바꿔 들여 씁니다.'] },
    { q: '들여쓰기를 꼭 4칸으로 해야 하나요?', at: [3], steps: ['같은 블록 안에서 칸 수만 같으면 2칸도 동작합니다.', '파이썬 공식 약속(PEP 8)이 4칸이고, 이 수업도 `Tab` 한 번 = 4칸으로 맞춥니다.'] },
  ],
  [
    { q: 'if만 쓰고 else 없이 끝내도 되나요?', at: [0], steps: ['됩니다. 4-1 우산이 그 모양입니다. 조건이 `False`일 때 따로 할 일이 없으면 `else`를 쓰지 않습니다.', '다만 if 안에서 만든 변수를 아래에서 쓰면, 그 변수가 없을 수 있습니다(4-3 else 빠뜨리면).'] },
    { q: '언제 한 줄로 쓰고, 언제 풀어 쓰나요?', at: [4], steps: ['둘 중 **값 하나**를 골라 변수에 담거나 바로 출력할 때 한 줄 조건식을 씁니다.', '갈래마다 **여러 문장**을 실행하거나 한 줄로 쓰면 읽기 어려우면 if-else로 풀어 씁니다.', '갈래가 셋 이상이면 if-elif-else(4-3)로 씁니다. 한 줄 조건식을 여러 개 이어 붙이지 않습니다.'] },
    { q: '다른 언어의 조건 ? A : B는요?', at: [4], steps: ['파이썬에는 없습니다. `age >= 19 ? "성인" : "미성년"`은 `SyntaxError: invalid syntax`입니다.', '파이썬은 영어 문장처럼 `A if 조건 else B`로 씁니다.'] },
  ],
  [
    { q: 'elif가 20개쯤 되면요?', at: [0], steps: ['그때는 뒤 강의의 딕셔너리로 “값 → 결과” 표를 만들어 찾는 방법을 많이 씁니다.', '지금은 elif로 충분합니다.'] },
  ],
  [
    { q: 'pass와 match는 무엇인가요?', at: [6], steps: ['`pass`는 “아무것도 하지 않음” 자리 표시입니다. if 안을 비워 두면 `IndentationError`이므로, 할 일을 정하기 전에는 `pass`를 씁니다.', '`match`는 값 하나를 여러 경우와 맞춰 보는 문법입니다(파이썬 3.10부터). `if-elif`로 모두 대신할 수 있어 이 수업에서는 다루지 않습니다.'] },
    { q: 'isdigit()도 있는데 왜 isdecimal()을 쓰나요?', at: [6], steps: ['`isdigit()`은 `"²"`도 `True`로 보지만 `int("²")`는 실패합니다.', '이번에는 십진 숫자 수량을 받으므로 `isdecimal()`을 씁니다. 아주 긴 숫자까지 변환을 보장하는 검사는 아닙니다.'] },
    { q: 'if not 대신 == False로 쓰면 안 되나요?', at: [4], steps: ['동작은 합니다.', '처음엔 소리 내서 읽어 보세요. “만약 숫자가 **아니면**” — `not`이 “아니면”입니다.'] },
  ],
  [
    { q: 'x@@abc도 통과해요', at: [6], steps: ['이번 검사는 `@` 포함·공백 없음·길이 6 이상만 봅니다.', '실제 이메일 형식이나 가입 가능 여부를 보장하지 않습니다. 정한 조건만 통과했다는 뜻입니다.'] },
  ],
]
