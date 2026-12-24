import type { Box } from './pictures05'
import type { Arrow, FileBeat, FileExample, FileView, Mode, Page, Row, Wall } from './pictures09'
import { lockers } from './dicts07'

/* Lecture 09 · 파일, the examples. Examples are data: the whiteboard, the arrow and the notebook at
   the start and what each press changes. File text is built by the same rule as the code (one
   loop, one write), so the pages cannot drift from the notebooks. The scene texts and help are in
   scenes09.ts. Outputs and error texts were run with Python 3.13 (docs/chapters/chapter-09.md). */

/* ---------------------------------------------------------------- builders */

const b = (act: string, from: string, to: string, more: Partial<Omit<FileBeat, 'act' | 'from' | 'to'>> = {}): FileBeat => ({ act, from, to, ...more })
const ex = (label: string, start: FileView, beats: readonly FileBeat[]): FileExample => ({ label, start, beats })
export const box = (name: string, value: string | number, on = false): Box => ({ name, value: String(value), on, ghost: value === '?' })
export const page = (name: string, text?: string, more: Partial<Page> = {}): Page => ({ name, text, missing: text === undefined, ...more })
const open = (name: string, mode: Mode, text = '', more: Partial<Page> = {}): Page => ({ name, text, mode, ...more })
const out = (via: string): Arrow => ({ dir: 'out', via })
const into = (via: string): Arrow => ({ dir: 'in', via })
const cut = (via: string): Arrow => ({ dir: 'cut', via })
const W = (...boxes: Box[]): Wall => ({ boxes })
export const OFF: Wall = { wiped: true }
const lineOf = (text: string, index: number) => text.split('\n')[index]

export const MENU: readonly (readonly [string, number])[] = [['아메리카노', 4500], ['카페라테', 5000], ['바닐라라테', 5500], ['콜드브루', 5000]]
export const SCORES: readonly (readonly [string, number])[] = [['김민수', 85], ['이서연', 92], ['박지훈', 58], ['최유진', 74]]
type Pairs = readonly (readonly [string, number])[]
export const csv = (pairs: Pairs) => pairs.map(([name, value]) => `${name},${value}\n`).join('')
export const MENU_TXT = csv(MENU)
export const dict = (name: string, pairs: Pairs, marks: { on?: string[]; good?: string[]; bad?: string[] } = {}): Wall => ({ dict: lockers(name, pairs, marks) })
/** json.dump(…, ensure_ascii=False, indent=2) of a flat dictionary. */
export const jsonDict = (pairs: Pairs) => `{\n${pairs.map(([name, value]) => `  "${name}": ${value}`).join(',\n')}\n}`

export const EXP: readonly Row[] = [['식비', '누리 카페', 14000], ['교통비', '버스', 1500], ['식비', '점심', 9000]]
export const REFUND: Row = ['식비', '카페 환불', -5000]
export const SNACK: Row = ['식비', '간식', 3000]
const AGAIN: Row = ['식비', '누리 카페', 14000]
const MARKET: Row = ['식비', '장보기', 15000]
export const total = (list: readonly Row[], category?: string) => list.reduce((sum, row) => category && row[0] !== category ? sum : sum + row[2], 0)
/** The JSON list, one record per line and the category left out so that it fits (the page says so). */
export const jsonRows = (list: readonly Row[]) => list.length ? `[\n${list.map(([, item, amount]) => `  {… "${item}", "amount": ${amount}}`).join(',\n')}\n]` : '[]'
export const EXPFILE = 'ch9_expenses.json'
export const expPage = (list: readonly Row[], more: Partial<Page> = {}): Page => page(EXPFILE, jsonRows(list), { short: list.length > 0, ...more })
export const rows = (list: readonly Row[], marks: { good?: readonly number[]; bad?: readonly number[] } = {}, more: Partial<Wall> = {}): Wall => ({ rows: { name: 'expenses', list, ...marks }, ...more })

/* ---------------------------------------------------------------- 9-1 */

const ONE: readonly Row[] = [EXP[0]]
const TWO: readonly Row[] = [EXP[0], SNACK]
export const lost = [
  ex('Restart하면', { wall: rows(ONE) }, [
    b('간식 추가', 'expenses.⟦append(…)⟧', 'expenses: ⟦2건⟧', { wall: rows(TWO, { good: [1] }), note: '실행 중에 화이트보드에 적은 것' }),
    b('건수 확인', 'print(⟦len(expenses)⟧)', '⟦2⟧', { wall: rows(TWO), say: '2' }),
    b('커널 Restart', '⟦Restart⟧', '⟦변수가 모두 사라짐⟧', { wall: OFF, note: '노트북에 적은 코드는 남아 있음' }),
    b('다시 출력', 'print(⟦expenses⟧)', '⟦!NameError⟧', { say: "NameError: name 'expenses' is not defined", note: '추가했던 간식도 함께 사라짐' }),
  ]),
  ex('파일에 적어 두면', { wall: rows(TWO), pages: [page('지출 기록 파일')] }, [
    b('파일에 적기', '⟦expenses⟧', '파일: ⟦2건⟧', { arrow: out('저장'), pages: [page('지출 기록 파일', '누리 카페 14000\n간식 3000\n')], note: '적는 방법은 이제부터 배움' }),
    b('커널 Restart', '⟦Restart⟧', '⟦변수만 사라짐⟧', { wall: OFF, note: '파일은 디스크에 있어 그대로' }),
    b('다시 읽기', '⟦파일 읽기⟧', 'expenses: ⟦2건⟧', { arrow: into('불러오기'), wall: rows(TWO, { good: [0, 1] }), note: '간식까지 돌아옴' }),
  ]),
]

const TIP = '오늘의 추천: 바닐라라테'
const TIP2 = '오늘의 추천: 콜드브루'
export const threeSteps = [
  ex('memo.txt 만들기', { wall: W(box('f', '?')), pages: [page('memo.txt')] }, [
    b('① 열기', 'f = ⟦open("memo.txt", "w", …)⟧', 'f: ⟦열린 파일⟧', { wall: W(box('f', '열린 파일', true)), pages: [open('memo.txt', 'w')], note: '없던 파일이라 새로 만듦' }),
    b('② 쓰기', 'f.write(⟦"오늘의 추천: 바닐라라테"⟧)', '⟦13글자⟧', { arrow: out('f.write()'), pages: [open('memo.txt', 'w', TIP, { good: [0] })], note: '준 글자를 그대로 적음' }),
    b('③ 닫기', '⟦f.close()⟧', '⟦memo.txt 완성⟧', { wall: W(box('f', '닫힌 파일')), pages: [page('memo.txt', TIP)], note: '셀 아래에는 출력이 없음 · 탐색기에서 열어 봄' }),
  ]),
  ex('열지 않고 쓰면', { wall: W(), pages: [page('memo.txt')] }, [
    b('바로 쓰기', '⟦f⟧.write("오늘의 추천: 바닐라라테")', '⟦!NameError⟧', { arrow: cut('f.write()'), say: "NameError: name 'f' is not defined", note: 'open()이 돌려준 파일을 f에 담아야 함' }),
  ]),
]

export const openParts = [
  ex('네 칸 짚기', { parts: {}, pages: [open('memo.txt', 'w')] }, [
    b('① 파일 이름', 'open(⟦"memo.txt"⟧, …)', '⟦현재 작업 폴더에 생김⟧', { parts: { at: 0 }, note: '폴더 없이 이름만 쓴 경우' }),
    b('② 모드', 'open(…, ⟦"w"⟧, …)', '⟦쓰기⟧', { parts: { at: 1 }, note: 'write의 w · 새로 쓰기' }),
    b('③ 글자표', 'open(…, ⟦encoding="utf-8"⟧)', '⟦UTF-8⟧', { parts: { at: 2 }, note: '이름을 붙여 넣은 인수(8-2)' }),
    b('④ 파일 객체', '⟦f⟧ = open(…)', 'f.write() · f.close()', { parts: { at: 3 }, note: 'open()의 반환값(8-3)' }),
  ]),
  ex('글자표가 다르면', { wall: W(box('text', '?')), pages: [page('memo.txt', '누리 카페', { tag: 'utf-8로 저장' })] }, [
    b('cp949로 읽기', 'open("memo.txt", encoding=⟦"cp949"⟧).read()', '⟦!UnicodeDecodeError⟧', { arrow: cut('cp949'), pages: [open('memo.txt', 'r', '누리 카페', { bad: [0], tag: 'utf-8로 저장' })], note: '적을 때와 다른 글자표로 읽음' }),
    b('utf-8로 읽기', 'open("memo.txt", encoding=⟦"utf-8"⟧).read()', '⟦"누리 카페"⟧', { arrow: into('utf-8'), wall: W(box('text', '누리 카페', true)), pages: [open('memo.txt', 'r', '누리 카페', { good: [0], tag: 'utf-8로 저장' })], note: '쓰기와 읽기의 글자표를 같게' }),
  ]),
]

const A = '아메리카노 4500', L = '카페라테 5000'
const two = (end: string): FileBeat[] => [
  b('첫 번째 write', `f.write(⟦"${A}${end ? '\\n' : ''}"⟧)`, end ? '⟦한 줄 + 줄바꿈⟧' : '⟦한 줄⟧', { arrow: out('f.write()'), pages: [open('menu.txt', 'w', A + end, { good: [0] })] }),
  b('두 번째 write', `f.write(⟦"${L}${end ? '\\n' : ''}"⟧)`, end ? '⟦두 줄⟧' : '⟦한 줄에 붙음⟧', { arrow: out('f.write()'), pages: [open('menu.txt', 'w', A + end + L + end, end ? { good: [0, 1] } : { bad: [0] })], note: end ? '↵가 있는 자리에서 줄이 바뀜' : '에러 없음 · 파일을 열어 봐야 알 수 있음' }),
]
export const newline = [
  ex('그냥 두 번 쓰면', { pages: [open('menu.txt', 'w')] }, two('')),
  ex('\\n을 붙이면', { pages: [open('menu.txt', 'w')] }, two('\n')),
  ex('print()와 비교', { pages: [open('menu.txt', 'w')] }, [
    b('print 두 번', `print("${A}") · print("${L}")`, '⟦두 줄 출력⟧', { say: [A, L], note: 'print()는 끝에 줄바꿈을 자동으로 붙임' }),
    b('write 두 번', `f.write("${A}") · f.write("${L}")`, '⟦한 줄에 붙음⟧', { arrow: out('f.write()'), pages: [open('menu.txt', 'w', A + L, { bad: [0] })], note: 'write()는 준 글자만 적음' }),
  ]),
]

export const onlyText = [
  ex('숫자를 그대로', { wall: W(box('price', 4500)), pages: [open('price.txt', 'w')] }, [
    b('정수 쓰기', 'f.write(⟦4500⟧)', '⟦!TypeError⟧', { arrow: cut('4500'), say: 'TypeError: write() argument must be str, not int', note: 'str을 넣어야 하는데 int가 옴' }),
    b('str()로 바꾸기', 'f.write(⟦str(4500)⟧)', '⟦"4500"⟧', { arrow: out('str(4500)'), pages: [open('price.txt', 'w', '4500', { good: [0] })], note: '에러가 났어도 파일은 아직 열려 있음' }),
    b('닫기', '⟦f.close()⟧', '⟦price.txt 완성⟧', { pages: [page('price.txt', '4500')] }),
  ]),
  ex('f-string으로', { wall: W(box('price', 4500)), pages: [open('price.txt', 'w')] }, [
    b('문장으로 쓰기', 'f.write(⟦f"아메리카노 {price}원\\n"⟧)', '⟦"아메리카노 4500원\\n"⟧', { arrow: out('f.write()'), pages: [open('price.txt', 'w', '아메리카노 4500원\n', { good: [0] })], note: 'f-string의 결과는 언제나 문자열' }),
  ]),
  ex('딕셔너리를 그대로', { wall: dict('menu', MENU), pages: [open('menu.txt', 'w')] }, [
    b('딕셔너리 쓰기', 'f.write(⟦menu⟧)', '⟦!TypeError⟧', { arrow: cut('menu'), say: 'TypeError: write() argument must be str, not dict', note: '한 줄씩 쓰는 법은 9-2, 통째로 쓰는 법은 9-5' }),
  ]),
]

export const rewrite = [
  ex('"w"로 다시 열기', { wall: W(box('f', '?')), pages: [page('memo.txt', TIP)] }, [
    b('다시 열기', 'f = open("memo.txt", ⟦"w"⟧, …)', '⟦예전 내용이 지워짐⟧', { wall: W(box('f', '열린 파일', true)), pages: [open('memo.txt', 'w', '', { wiped: TIP })], note: '아직 아무것도 쓰지 않았는데 이미 비었음' }),
    b('새로 쓰기', 'f.write(⟦"오늘의 추천: 콜드브루"⟧)', '⟦12글자⟧', { arrow: out('f.write()'), pages: [open('memo.txt', 'w', TIP2, { good: [0] })] }),
    b('닫기', '⟦f.close()⟧', '⟦콜드브루 한 줄⟧', { wall: W(box('f', '닫힌 파일')), pages: [page('memo.txt', TIP2)], note: '이어 적힌 것이 아니라 새로 적힘' }),
  ]),
  ex('열기만 해도', { wall: W(box('f', '?')), pages: [page('memo.txt', TIP2)] }, [
    b('"w"로 열기', 'f = open("memo.txt", ⟦"w"⟧, …)', '⟦예전 내용이 지워짐⟧', { wall: W(box('f', '열린 파일', true)), pages: [open('memo.txt', 'w', '', { wiped: TIP2 })] }),
    b('그냥 닫기', '⟦f.close()⟧', '⟦빈 파일⟧', { wall: W(box('f', '닫힌 파일')), pages: [page('memo.txt', '')], note: '에러도 없고 되돌릴 수도 없음' }),
  ]),
]

const HOURS = ['영업시간: 08:00 ~ 22:00', '매주 월요일 휴무']
export const hours = [
  ex('두 번에 나눠 쓰기', { pages: [page('hours.txt')] }, [
    b('열기', 'f = ⟦open("hours.txt", "w", …)⟧', '⟦새 파일⟧', { pages: [open('hours.txt', 'w')] }),
    b('첫 줄', 'f.write(⟦"영업시간: 08:00 ~ 22:00\\n"⟧)', '⟦한 줄⟧', { pages: [open('hours.txt', 'w', HOURS[0] + '\n', { good: [0] })] }),
    b('둘째 줄', 'f.write(⟦"매주 월요일 휴무\\n"⟧)', '⟦두 줄⟧', { pages: [open('hours.txt', 'w', HOURS.join('\n') + '\n', { good: [1] })] }),
    b('닫기', '⟦f.close()⟧', '⟦hours.txt 완성⟧', { pages: [page('hours.txt', HOURS.join('\n') + '\n')] }),
  ]),
  ex('휴무일을 바꾸면', { pages: [page('hours.txt', HOURS.join('\n') + '\n')] }, [
    b('같은 셀 다시 실행', 'open(…, ⟦"w"⟧) → write 두 번 → close', '⟦두 줄 그대로⟧', { pages: [page('hours.txt', `${HOURS[0]}\n매주 화요일 휴무\n`, { good: [1] })], note: '네 줄이 아님 · "w"가 지우고 새로 씀' }),
  ]),
]

/* ---------------------------------------------------------------- 9-2 */

const NOTE = '닫기 전에 적은 글'
export const forgotten = [
  ex('close()를 잊으면', { wall: W(box('f', '열린 파일')), pages: [open('note.txt', 'w', '', { waiting: '' })] }, [
    b('쓰기', 'f.write(⟦"닫기 전에 적은 글"⟧)', '⟦10⟧', { arrow: out('f.write()'), pages: [open('note.txt', 'w', '', { waiting: NOTE })], say: '10', note: '10은 write()의 반환값 · 적은 글자 수' }),
    b('파일 열어 보기', '⟦note.txt⟧', '⟦비어 있을 수 있음⟧', { note: '글은 아직 대기 칸에 있음' }),
    b('닫기', '⟦f.close()⟧', '⟦대기 칸 → 파일⟧', { wall: W(box('f', '닫힌 파일')), pages: [page('note.txt', NOTE, { good: [0], waiting: '' })], note: '닫을 때 한꺼번에 옮김' }),
  ]),
]

const WITH = 'with 로 적은 글'
export const autoClose = [
  ex('with로 열기', { wall: W(box('f', '?')), pages: [page('note.txt', NOTE)] }, [
    b('블록 시작', '⟦with open("note.txt", "w", …) as f:⟧', 'f: ⟦열린 파일⟧', { wall: W(box('f', '열린 파일', true)), pages: [open('note.txt', 'w', '', { wiped: NOTE })], note: 'f = open(…)과 같은 일' }),
    b('들여쓴 줄', 'f.write(⟦"with 로 적은 글"⟧)', '⟦11글자⟧', { arrow: out('f.write()'), pages: [open('note.txt', 'w', WITH, { good: [0] })] }),
    b('블록 끝', '⟦들여쓰기가 끝남⟧', '⟦자동으로 close()⟧', { wall: W(box('f', '닫힌 파일')), pages: [page('note.txt', WITH, { closed: true })], note: 'close()를 쓰지 않아도 닫힘' }),
    b('닫혔는지 확인', 'print(⟦f.closed⟧)', '⟦True⟧', { say: 'True' }),
  ]),
  ex('에러가 나도', { wall: W(box('f', '열린 파일')), pages: [open('price.txt', 'w')] }, [
    b('블록 안에서 에러', 'f.write(⟦4500⟧)', '⟦!TypeError⟧', { arrow: cut('4500'), wall: W(box('f', '닫힌 파일')), pages: [page('price.txt', '', { closed: true })], say: 'TypeError: write() argument must be str, not int', note: '에러로 나가면서도 닫음' }),
    b('닫혔는지 확인', 'print(⟦f.closed⟧)', '⟦True⟧', { say: 'True' }),
  ]),
]

const byLine = (file: string, name: string, pairs: Pairs, code: (key: string, value: number) => string): FileBeat[] => [
  b('열기', `with open("${file}", ⟦"w"⟧, …) as f:`, '⟦빈 파일⟧', { pages: [open(file, 'w')] }),
  ...pairs.map(([key, value], index) => b(`${index + 1}바퀴`, code(key, value), `⟦"${key},${value}\\n"⟧`, { arrow: out('f.write()'), wall: dict(name, pairs, { on: [key] }), pages: [open(file, 'w', csv(pairs.slice(0, index + 1)), { good: [index] })] })),
  b('블록 끝', '⟦들여쓰기가 끝남⟧', `⟦${pairs.length}줄 저장⟧`, { wall: dict(name, pairs), pages: [page(file, csv(pairs))] }),
]
const NEWMENU: Pairs = MENU.map(([name, price]) => name === '카페라테' ? [name, 5300] : [name, price])
export const menuLines = [
  ex('한 줄씩 쓰기', { wall: dict('menu', MENU), pages: [page('menu.txt')] }, byLine('menu.txt', 'menu', MENU, () => 'f.write(⟦f"{name},{price}\\n"⟧)')),
  ex('가격을 바꾸면', { wall: dict('menu', MENU), pages: [page('menu.txt', MENU_TXT)] }, [
    b('변수만 바꾸기', 'menu["카페라테"] = ⟦5300⟧', 'menu: ⟦5300⟧', { wall: dict('menu', NEWMENU, { good: ['카페라테'] }), note: '파일은 아직 5000' }),
    b('쓰기 셀 다시 실행', '⟦with open("menu.txt", "w", …)⟧ …', '⟦네 줄⟧', { arrow: out('f.write()'), pages: [page('menu.txt', csv(NEWMENU), { good: [1] })], note: '여덟 줄이 아님 · "w"로 다시 썼기 때문' }),
  ]),
]

export const outside = [
  ex('들여쓰지 않으면', { wall: W(box('f', '?')), pages: [page('note.txt')] }, [
    b('블록 안', '    f.write(⟦"첫 줄\\n"⟧)', '⟦한 줄⟧', { arrow: out('f.write()'), wall: W(box('f', '열린 파일', true)), pages: [open('note.txt', 'w', '첫 줄\n', { good: [0] })] }),
    b('블록 밖', '⟦f.write("둘째 줄\\n")⟧', '⟦!ValueError⟧', { arrow: cut('f.write()'), wall: W(box('f', '닫힌 파일')), pages: [page('note.txt', '첫 줄\n', { closed: true })], say: 'ValueError: I/O operation on closed file.', note: '첫 줄은 이미 저장됨' }),
  ]),
  ex('안으로 옮기면', { wall: W(box('f', '?')), pages: [page('note.txt')] }, [
    b('첫 줄', '    f.write(⟦"첫 줄\\n"⟧)', '⟦한 줄⟧', { arrow: out('f.write()'), wall: W(box('f', '열린 파일', true)), pages: [open('note.txt', 'w', '첫 줄\n', { good: [0] })] }),
    b('둘째 줄', '    f.write(⟦"둘째 줄\\n"⟧)', '⟦두 줄⟧', { arrow: out('f.write()'), pages: [open('note.txt', 'w', '첫 줄\n둘째 줄\n', { good: [1] })] }),
    b('블록 끝', '⟦들여쓰기가 끝남⟧', '⟦두 줄 저장⟧', { wall: W(box('f', '닫힌 파일')), pages: [page('note.txt', '첫 줄\n둘째 줄\n', { closed: true })] }),
  ]),
]

const FIXED: Pairs = SCORES.map(([name, score]) => name === '박지훈' ? [name, 68] : [name, score])
export const scoreFile = [
  ex('네 명 쓰기', { wall: dict('scores', SCORES), pages: [page('scores.txt')] }, byLine('scores.txt', 'scores', SCORES, () => 'f.write(⟦f"{name},{score}\\n"⟧)')),
  ex('한 명만 바꾸면', { wall: dict('scores', SCORES), pages: [page('scores.txt', csv(SCORES))] }, [
    b('점수 바꾸기', 'scores["박지훈"] = ⟦68⟧', 'scores: ⟦68⟧', { wall: dict('scores', FIXED, { good: ['박지훈'] }) }),
    b('다시 저장', '⟦with open("scores.txt", "w", …)⟧ …', '⟦네 줄⟧', { arrow: out('f.write()'), pages: [page('scores.txt', csv(FIXED), { good: [2] })], note: '줄 수는 그대로, 내용만 바뀜' }),
  ]),
]

/* ---------------------------------------------------------------- 9-3 */

const SHOWN = MENU.map(([name, price]) => `${name},${price}`)
export const wholeRead = [
  ex('read()로 읽기', { wall: W(box('text', '?')), pages: [page('menu.txt', MENU_TXT)] }, [
    b('읽기로 열기', 'with open("menu.txt", ⟦"r"⟧, …) as f:', '⟦열린 파일⟧', { pages: [open('menu.txt', 'r', MENU_TXT)], note: '"r"은 보기만 함 · 지우지 않음' }),
    b('통째로 읽기', 'text = ⟦f.read()⟧', 'text: ⟦문자열 하나⟧', { arrow: into('f.read()'), wall: W(box('text', '문자열 1개', true)), pages: [open('menu.txt', 'r', MENU_TXT, { all: true })] }),
    b('출력하기', 'print(⟦text⟧)', '⟦네 줄과 빈 줄⟧', { pages: [page('menu.txt', MENU_TXT)], say: [...SHOWN, ' '], note: '맨 아래 빈 줄은 마지막 \\n' }),
    b('자료형 보기', 'print(⟦type(text)⟧)', "⟦<class 'str'>⟧", { say: "<class 'str'>" }),
  ]),
  ex('두 번 읽으면', { wall: W(box('first', '?'), box('second', '?')), pages: [open('menu.txt', 'r', MENU_TXT, { at: 0 })] }, [
    b('첫 번째', 'first = ⟦f.read()⟧', 'first: ⟦네 줄⟧', { arrow: into('f.read()'), wall: W(box('first', '네 줄', true), box('second', '?')), pages: [open('menu.txt', 'r', MENU_TXT, { at: 4 })], note: '읽던 자리가 맨 끝으로 감' }),
    b('두 번째', 'second = ⟦f.read()⟧', "second: ⟦''⟧", { arrow: into('f.read()'), wall: W(box('first', '네 줄'), box('second', "''", true)), note: '에러 없이 빈 문자열 · 다시 열면 처음부터' }),
  ]),
]

const walkLines = (strip: boolean): FileBeat[] => MENU.map(([name, price], index) => b(`${index + 1}번째 줄`, strip ? 'print(⟦line.strip()⟧)' : 'print(⟦line⟧)', strip ? `⟦${name},${price}⟧` : `⟦${name},${price}↵⟧ + ⟦줄바꿈⟧`, {
  arrow: into('for line in f'), wall: W(box('line', strip ? `${name},${price}` : `${name},${price}↵`, true)), pages: [open('menu.txt', 'r', MENU_TXT, { at: index })], say: strip ? `${name},${price}` : [`${name},${price}`, ' '],
  note: index ? undefined : strip ? 'strip()이 줄 끝의 ↵를 떼어 냄' : 'print()도 줄을 바꿔 빈 줄이 생김',
}))
export const byLines = [
  ex('그대로 출력하면', { wall: W(box('line', '?')), pages: [open('menu.txt', 'r', MENU_TXT)] }, walkLines(false)),
  ex('strip()을 붙이면', { wall: W(box('line', '?')), pages: [open('menu.txt', 'r', MENU_TXT)] }, walkLines(true)),
]

const RAWLINES = MENU.map(([name, price]) => `'${name},${price}\\n'`)
export const lineList = [
  ex('readlines()', { wall: { list: { name: 'lines', items: [] } }, pages: [open('menu.txt', 'r', MENU_TXT)] }, [
    b('줄마다 담기', 'lines = ⟦f.readlines()⟧', 'lines: ⟦4칸 리스트⟧', { arrow: into('f.readlines()'), wall: { list: { name: 'lines', items: RAWLINES } }, pages: [open('menu.txt', 'r', MENU_TXT, { all: true })], note: '줄마다 \\n이 붙어 있음' }),
    b('줄 수 세기', 'print(⟦len(lines)⟧)', '⟦4⟧', { pages: [page('menu.txt', MENU_TXT)], say: '4' }),
    b('번호로 꺼내기', 'print(⟦lines[1].strip()⟧)', '⟦카페라테,5000⟧', { wall: { list: { name: 'lines', items: RAWLINES, good: [1] } }, say: '카페라테,5000' }),
  ]),
]

const stages = [
  { code: 'line', values: ['카페라테,5000↵'], kind: 'str' },
  { code: '.strip()', values: ['카페라테,5000'], kind: 'str' },
  { code: '.split(",")', values: ['"카페라테"', '"5000"'], kind: 'list' },
  { code: 'int(price)', values: ['5000'], kind: 'num' },
] as const
export const lab = (at: number) => ({ parts: stages, at })
export const backToDict = [
  ex('한 줄 따라가기', { lab: lab(0), wall: { ...dict('loaded', []), boxes: [box('name', '?'), box('price', '?')] } }, [
    b('① 줄 끝 떼기', '⟦line.strip()⟧', '⟦"카페라테,5000"⟧', { lab: lab(1), note: '강의 02의 strip()' }),
    b('② 쉼표로 자르기', '….⟦split(",")⟧', '⟦["카페라테", "5000"]⟧', { lab: lab(2), note: '강의 05의 split()' }),
    b('③ 두 상자에 담기', '⟦name, price⟧ = …', 'name: ⟦"카페라테"⟧ · price: ⟦"5000"⟧', { wall: { ...dict('loaded', []), boxes: [box('name', '카페라테', true), box('price', '"5000"', true)] }, note: '언패킹 · 둘 다 아직 문자열' }),
    b('④ 숫자로 바꿔 담기', 'loaded[name] = ⟦int(price)⟧', 'loaded["카페라테"]: ⟦5000⟧', { lab: lab(3), wall: { ...dict('loaded', [['카페라테', 5000]], { good: ['카페라테'] }), boxes: [box('name', '카페라테'), box('price', '"5000"')] }, note: '이제 계산할 수 있음' }),
  ]),
  ex('네 줄 모두', { wall: dict('loaded', []), pages: [open('menu.txt', 'r', MENU_TXT)] }, [
    ...MENU.map(([name, price], index) => b(`${index + 1}번째 줄`, 'loaded[⟦name⟧] = ⟦int(price)⟧', `"${name}": ⟦${price}⟧`, { arrow: into('strip · split · int'), wall: dict('loaded', MENU.slice(0, index + 1), { good: [name] }), pages: [open('menu.txt', 'r', MENU_TXT, { at: index })] })),
    b('계산해 보기', 'print(⟦loaded["카페라테"] + 500⟧)', '⟦5500⟧', { wall: dict('loaded', MENU, { on: ['카페라테'] }), pages: [page('menu.txt', MENU_TXT)], say: '5500' }),
  ]),
]

const TEXTS = MENU.map(([name, price]) => [name, String(price)] as const)
export const noInt = [
  ex('int() 없이 담으면', { wall: { dict: lockers('loaded', []) }, pages: [open('menu.txt', 'r', MENU_TXT)] }, [
    b('그대로 담기', 'loaded[name] = ⟦price⟧', 'loaded: ⟦값이 모두 문자열⟧', { arrow: into('strip · split'), wall: { dict: lockers('loaded', TEXTS) }, pages: [page('menu.txt', MENU_TXT)], note: '에러 없음' }),
    b('500원 더하기', '⟦loaded["카페라테"] + 500⟧', '⟦!TypeError⟧', { wall: { dict: lockers('loaded', TEXTS, { bad: ['카페라테'] }) }, say: 'TypeError: can only concatenate str (not "int") to str', note: '강의 02의 "3" + 7과 같은 까닭' }),
  ]),
  ex('int()로 바꾸면', { wall: dict('loaded', []), pages: [open('menu.txt', 'r', MENU_TXT)] }, [
    b('숫자로 담기', 'loaded[name] = ⟦int(price)⟧', 'loaded: ⟦값이 모두 정수⟧', { arrow: into('strip · split · int'), wall: dict('loaded', MENU), pages: [page('menu.txt', MENU_TXT)] }),
    b('500원 더하기', '⟦loaded["카페라테"] + 500⟧', '⟦5500⟧', { wall: dict('loaded', MENU, { good: ['카페라테'] }), say: '5500' }),
  ]),
]

const NOFILE = 'ch9_missing_read.txt'
export const absent = [
  ex('"r"로 열면', { pages: [page(NOFILE)] }, [
    b('없는 파일 읽기', `open("${NOFILE}", ⟦"r"⟧, …)`, '⟦!FileNotFoundError⟧', { say: `FileNotFoundError: [Errno 2] No such file or directory: '${NOFILE}'`, note: '이름 오타이거나 다른 폴더에 있는 경우가 많음' }),
  ]),
  ex('"w"로 열면', { pages: [page('ch9_new.txt')] }, [
    b('없는 파일에 쓰기', 'open("ch9_new.txt", ⟦"w"⟧, …)', '⟦새 파일이 생김⟧', { pages: [open('ch9_new.txt', 'w')], note: '이름을 잘못 적어도 에러가 없음' }),
  ]),
]

const SCORE_TXT = csv(SCORES)
export const average = [
  ex('점수 되돌리기', { wall: dict('scores2', []), pages: [open('scores.txt', 'r', SCORE_TXT)] }, [
    ...SCORES.map(([name, score], index) => b(`${index + 1}번째 줄`, 'scores2[⟦name⟧] = ⟦int(score)⟧', `"${name}": ⟦${score}⟧`, { arrow: into('strip · split · int'), wall: dict('scores2', SCORES.slice(0, index + 1), { good: [name] }), pages: [open('scores.txt', 'r', SCORE_TXT, { at: index })] })),
    b('평균 구하기', '⟦sum(scores2.values()) / len(scores2)⟧', '⟦77.25⟧', { wall: dict('scores2', SCORES), pages: [page('scores.txt', SCORE_TXT)], say: '77.25', note: '309를 4로 나눔' }),
  ]),
]

/* ---------------------------------------------------------------- 9-4 */

const O1 = '아메리카노 2잔\n', O2 = '카페라테 1잔\n', LOG = 'order_log.txt'
export const addLines = [
  ex('같은 셀을 두 번', { pages: [page(LOG, '')] }, [
    b('첫 번째 실행', 'open("order_log.txt", ⟦"a"⟧, …) → write', '⟦한 줄⟧', { pages: [page(LOG, O1, { good: [0] })] }),
    b('두 번째 실행', 'open("order_log.txt", ⟦"a"⟧, …) → write', '⟦두 줄⟧', { pages: [page(LOG, O1 + O1, { good: [1] })], note: '실행할 때마다 한 줄씩 쌓임' }),
    b('다른 주문', 'f.write(⟦"카페라테 1잔\\n"⟧)', '⟦세 줄⟧', { pages: [page(LOG, O1 + O1 + O2, { good: [2] })] }),
  ]),
  ex('"w"였다면', { pages: [page(LOG, '')] }, [
    b('첫 번째 실행', 'open("order_log.txt", ⟦"w"⟧, …) → write', '⟦한 줄⟧', { pages: [page(LOG, O1, { good: [0] })] }),
    b('두 번째 실행', 'open("order_log.txt", ⟦"w"⟧, …) → write', '⟦한 줄⟧', { pages: [page(LOG, O1, { wiped: O1, good: [0] })], note: '앞 주문이 지워지고 새로 적힘' }),
    b('다른 주문', 'f.write(⟦"카페라테 1잔\\n"⟧)', '⟦한 줄⟧', { pages: [page(LOG, O2, { wiped: O1, bad: [0] })], note: '아메리카노 주문이 사라짐 · 에러 없음' }),
  ]),
]

export const modeWays = [
  { code: '"w" · write', say: '지우고 새로 쓰기' },
  { code: '"a" · append', say: '끝에 이어 쓰기' },
  { code: '"r" · read', say: '보기만 하기' },
]
const ways = (lit?: number) => ({ list: modeWays, lit, label: '세 가지 모드' })
const OLD = '어제 주문\n', NEW = '오늘 주문\n'
export const modes = [
  ex('파일이 있을 때', { ways: ways(), pages: [page('log.txt', OLD)] }, [
    b('"w"로 쓰기', 'open("log.txt", ⟦"w"⟧, …)', '⟦오늘 주문만⟧', { ways: ways(0), pages: [page('log.txt', NEW, { wiped: OLD, good: [0] })] }),
    b('"a"로 쓰기', 'open("log.txt", ⟦"a"⟧, …)', '⟦어제 + 오늘⟧', { ways: ways(1), pages: [page('log.txt', OLD + NEW, { good: [1] })], note: '같은 파일에서 다시 시작한 결과' }),
    b('"r"로 읽기', 'open("log.txt", ⟦"r"⟧, …)', '⟦그대로⟧', { ways: ways(2), pages: [open('log.txt', 'r', OLD, { all: true })], note: '쓰려고 하면 UnsupportedOperation: not writable' }),
  ]),
  ex('파일이 없을 때', { ways: ways(), pages: [page('log.txt')] }, [
    b('"w"로 쓰기', 'open("log.txt", ⟦"w"⟧, …)', '⟦새로 만듦⟧', { ways: ways(0), pages: [page('log.txt', NEW, { good: [0] })] }),
    b('"a"로 쓰기', 'open("log.txt", ⟦"a"⟧, …)', '⟦새로 만듦⟧', { ways: ways(1), pages: [page('log.txt', NEW, { good: [0] })] }),
    b('"r"로 읽기', 'open("log.txt", ⟦"r"⟧, …)', '⟦!FileNotFoundError⟧', { ways: ways(2), pages: [page('log.txt', undefined, { err: 'FileNotFoundError' })] }),
  ]),
]

const FILES = ['memo.txt', 'menu.txt', 'note.txt', 'scores.txt']
export const looking = [
  ex('있는 파일', { folder: { files: FILES }, pages: [page('menu.txt', MENU_TXT)] }, [
    b('서랍 보기', '⟦os.path.exists("menu.txt")⟧', '⟦True⟧', { folder: { files: FILES, ask: 'menu.txt' }, say: 'True' }),
    b('있으니 열기', 'if not ⟦True⟧: … ⟦else:⟧', '⟦파일을 읽음⟧', { pages: [open('menu.txt', 'r', MENU_TXT, { all: true })] }),
  ]),
  ex('없는 파일', { folder: { files: FILES }, pages: [page(NOFILE)] }, [
    b('서랍 보기', `⟦os.path.exists("${NOFILE}")⟧`, '⟦False⟧', { folder: { files: FILES, ask: NOFILE }, say: 'False' }),
    b('없으니 안내', 'if not ⟦False⟧:', '⟦안내만 출력⟧', { say: `${NOFILE} 파일이 없습니다`, note: '펼치려 하지 않아 에러가 나지 않음' }),
  ]),
]

export const listing = [
  ex('폴더 안 이름 보기', { folder: { files: FILES } }, [
    b('목록 받기', '⟦os.listdir(".")⟧', '⟦이름 리스트⟧', { folder: { files: FILES, list: true }, note: '"."은 현재 작업 폴더 · 순서는 정해져 있지 않음' }),
    b('정렬해서 보기', 'print(⟦sorted(os.listdir("."))⟧)', '⟦글자 순서대로⟧', { say: "['memo.txt', 'menu.txt', 'note.txt', 'scores.txt']", note: '노트북 파일도 함께 보일 수 있음' }),
  ]),
]

const REST = FILES.filter(name => name !== 'note.txt')
export const removing = [
  ex('지우기', { folder: { files: FILES } }, [
    b('지우기', '⟦os.remove("note.txt")⟧', '⟦파일이 사라짐⟧', { folder: { files: REST, gone: 'note.txt' }, note: '휴지통으로 가지 않음' }),
    b('확인하기', 'print(⟦os.path.exists("note.txt")⟧)', '⟦False⟧', { folder: { files: REST, ask: 'note.txt' }, say: 'False' }),
  ]),
  ex('한 번 더 지우면', { folder: { files: REST } }, [
    b('없는 파일 지우기', '⟦os.remove("note.txt")⟧', '⟦!FileNotFoundError⟧', { folder: { files: REST, ask: 'note.txt' }, say: "FileNotFoundError: [Errno 2] No such file or directory: 'note.txt'" }),
    b('먼저 확인하기', 'if ⟦os.path.exists("note.txt")⟧:', '⟦False⟧ · 지우지 않음', { note: '열 때도 지울 때도 먼저 확인' }),
  ]),
]

const MSGS = ['문 열기', '원두 입고', '마감 정산']
const logText = (count: number) => MSGS.slice(0, count).map(text => text + '\n').join('')
const LOGTOOLS = { tools: ['add_log(message)', 'show_log()'] }
export const logBook = [
  ex('세 번 기록하기', { wall: LOGTOOLS, pages: [page('log.txt')] }, MSGS.map((text, index) => b(`${text}`, `add_log(⟦"${text}"⟧)`, `⟦${index + 1}줄⟧`, { arrow: out('add_log()'), pages: [page('log.txt', logText(index + 1), { good: [index] })], note: index ? undefined : '파일이 없어서 새로 만듦' }))),
  ex('번호 붙여 보기', { wall: LOGTOOLS, pages: [page('log.txt', logText(3))] }, [
    b('기록 보기', '⟦show_log()⟧', '⟦세 줄 출력⟧', { arrow: into('show_log()'), say: MSGS.map((text, index) => `${index + 1}. ${text}`), note: 'enumerate(f, start=1)' }),
    b('파일 지우기', '⟦os.remove("log.txt")⟧', '⟦파일이 사라짐⟧', { pages: [page('log.txt')] }),
    b('다시 보기', '⟦show_log()⟧', '⟦안내 한 줄⟧', { arrow: into('show_log()'), say: '기록이 없습니다', note: '먼저 확인해서 에러가 나지 않음' }),
  ]),
]

/* ---------------------------------------------------------------- 9-5 */

const cutLab = (line: string, at: number) => { const pieces = line.split(','); return { parts: [{ code: 'line', values: [line], kind: 'str' as const }, { code: '.split(",")', values: pieces.map(piece => `"${piece}"`), kind: pieces.length > 2 ? 'bad' as const : 'list' as const }], at } }
export const comma = [
  ex('쉼표가 하나면', { lab: cutLab('콜드브루,5000', 0), wall: W(box('name', '?'), box('price', '?')) }, [
    b('자르기', 'line.⟦split(",")⟧', '⟦두 조각⟧', { lab: cutLab('콜드브루,5000', 1) }),
    b('담기', '⟦name, price⟧ = …', 'name: ⟦콜드브루⟧ · price: ⟦"5000"⟧', { wall: W(box('name', '콜드브루', true), box('price', '"5000"', true)) }),
  ]),
  ex('이름에 쉼표가 있으면', { lab: cutLab('복숭아 아이스티, 레몬 추가,5500', 0), wall: W(box('name', '?'), box('price', '?')) }, [
    b('자르기', 'line.⟦split(",")⟧', '⟦세 조각⟧', { lab: cutLab('복숭아 아이스티, 레몬 추가,5500', 1), note: '이름 안의 쉼표에서도 잘림' }),
    b('담기', '⟦name, price⟧ = …', '⟦!ValueError⟧', { say: 'ValueError: too many values to unpack (expected 2)', note: '상자는 둘인데 조각은 셋' }),
  ]),
]

const MENU_JSON = jsonDict(MENU)
export const dumping = [
  ex('json.dump()', { wall: dict('menu', MENU), pages: [page('menu.json')] }, [
    b('쓰기로 열기', 'with open("menu.json", ⟦"w"⟧, …) as f:', '⟦새 파일⟧', { pages: [open('menu.json', 'w')] }),
    b('통째로 저장', '⟦json.dump(menu, f, ensure_ascii=False, indent=2)⟧', '⟦여섯 줄⟧', { arrow: out('json.dump()'), pages: [open('menu.json', 'w', MENU_JSON, { all: true })], note: 'for도 write도 \\n도 쓰지 않음' }),
    b('블록 끝', '⟦들여쓰기가 끝남⟧', '⟦menu.json 완성⟧', { pages: [page('menu.json', MENU_JSON)], note: '파일을 여닫는 방법은 9-2와 같음' }),
  ]),
  ex('write()로는', { wall: dict('menu', MENU), pages: [open('menu.json', 'w')] }, [
    b('그대로 쓰기', 'f.write(⟦menu⟧)', '⟦!TypeError⟧', { arrow: cut('f.write()'), say: 'TypeError: write() argument must be str, not dict' }),
    b('json이 바꿔 쓰기', '⟦json.dump(menu, f, …)⟧', '⟦글자로 바꿔 저장⟧', { arrow: out('json.dump()'), pages: [open('menu.json', 'w', MENU_JSON, { all: true })] }),
  ]),
]

export const loading = [
  ex('json.load()', { wall: dict('loaded', []), pages: [page('menu.json', MENU_JSON)] }, [
    b('통째로 읽기', 'loaded = ⟦json.load(f)⟧', 'loaded: ⟦딕셔너리⟧', { arrow: into('json.load()'), wall: dict('loaded', MENU, { good: MENU.map(([name]) => name) }), pages: [open('menu.json', 'r', MENU_JSON, { all: true })] }),
    b('자료형 보기', 'print(⟦type(loaded)⟧)', "⟦<class 'dict'>⟧", { wall: dict('loaded', MENU), pages: [page('menu.json', MENU_JSON)], say: "<class 'dict'>" }),
    b('500원 더하기', 'print(⟦loaded["카페라테"] + 500⟧)', '⟦5500⟧', { wall: dict('loaded', MENU, { on: ['카페라테'] }), say: '5500', note: 'int()를 쓰지 않아도 숫자' }),
  ]),
  ex('9-3과 비교하면', { ways: { label: '되돌리는 두 방법', list: [{ code: 'menu.txt', say: 'for → strip → split → int → 담기' }, { code: 'menu.json', say: 'json.load(f) 한 번' }] } }, [
    b('한 줄씩 되돌리기', 'loaded[name] = ⟦int(price)⟧', '⟦네 바퀴⟧', { ways: { label: '되돌리는 두 방법', lit: 0, list: [{ code: 'menu.txt', say: 'for → strip → split → int → 담기' }, { code: 'menu.json', say: 'json.load(f) 한 번' }] }, note: '어디서 자를지, 무엇을 숫자로 바꿀지 직접 정함' }),
    b('JSON으로 되돌리기', 'loaded = ⟦json.load(f)⟧', '⟦한 줄⟧', { ways: { label: '되돌리는 두 방법', lit: 1, list: [{ code: 'menu.txt', say: 'for → strip → split → int → 담기' }, { code: 'menu.json', say: 'json.load(f) 한 번' }] }, note: '파일에 적힌 양식이 알려 줌' }),
  ]),
]

const ASCII = '{"\\uc544\\uba54…": 4500, …}'
export const hangul = [
  ex('옵션을 빼면', { wall: dict('menu', MENU), pages: [page('menu_ascii.json')] }, [
    b('저장하기', '⟦json.dump(menu, f)⟧', '⟦한 줄 · 한글이 \\uc544…⟧', { arrow: out('json.dump()'), pages: [page('menu_ascii.json', ASCII, { bad: [0], short: true })], note: '고장이 아니라 번호로 적은 한글' }),
    b('다시 읽기', '⟦json.load(f)⟧', '⟦한글로 돌아옴⟧', { arrow: into('json.load()'), wall: dict('menu', MENU, { good: MENU.map(([name]) => name) }), note: '파이썬은 읽지만 사람이 열어 보면 알 수 없음' }),
  ]),
  ex('옵션을 넣으면', { wall: dict('menu', MENU), pages: [page('menu.json')] }, [
    b('한글 그대로', 'json.dump(menu, f, ⟦ensure_ascii=False⟧)', '⟦한 줄 · 한글⟧', { arrow: out('json.dump()'), pages: [page('menu.json', '{"아메리카노": 4500, "카페라테": 5000, …}', { good: [0], short: true })] }),
    b('줄도 나누기', 'json.dump(menu, f, ensure_ascii=False, ⟦indent=2⟧)', '⟦여섯 줄⟧', { arrow: out('json.dump()'), pages: [page('menu.json', MENU_JSON)], note: '두 칸씩 들여써서 읽기 쉬움' }),
  ]),
]

const ORDERS_PY = ['{"menu": "아메리카노", "qty": 2, "paid": True}', '{"menu": "카페라테", "qty": 1, "paid": False}']
const ORDERS_JSON = '[\n  {\n    "menu": "아메리카노",\n    "qty": 2,\n    "paid": true\n  },\n  {\n    "menu": "카페라테",\n    "qty": 1,\n    "paid": false\n  }\n]'
export const listSave = [
  ex('주문서 저장하기', { wall: { list: { name: 'orders', items: ORDERS_PY } }, pages: [page('orders.json')] }, [
    b('통째로 저장', '⟦json.dump(orders, f, …)⟧', '⟦목록 하나⟧', { arrow: out('json.dump()'), pages: [page('orders.json', ORDERS_JSON)], note: '리스트 안의 딕셔너리도 그대로' }),
    b('True 찾아보기', '파이썬 ⟦True⟧ · ⟦False⟧', 'JSON ⟦true⟧ · ⟦false⟧', { pages: [page('orders.json', ORDERS_JSON, { good: [4, 9] })], note: '파일에서는 소문자' }),
    b('다시 읽기', 'back = ⟦json.load(f)⟧', 'back[1]["paid"]: ⟦False⟧', { arrow: into('json.load()'), note: '파이썬 값으로 돌아옴' }),
  ]),
  ex('튜플을 넣으면', { wall: W(box('pair', '(4500, 5000)')), pages: [page('pair.json')] }, [
    b('저장하기', 'json.dump(⟦(4500, 5000)⟧, f)', '⟦[4500, 5000]⟧', { arrow: out('json.dump()'), pages: [page('pair.json', '[4500, 5000]', { good: [0] })], note: 'JSON에는 튜플이 없음' }),
    b('다시 읽기', '⟦json.load(f)⟧', '⟦[4500, 5000]⟧', { arrow: into('json.load()'), wall: W(box('pair', '[4500, 5000]', true)), note: '리스트로 돌아옴' }),
  ]),
]

const BROKEN = '{"amount": 14000,}'
export const notJson = [
  ex('txt를 load하면', { wall: W(box('loaded', '?')), pages: [page('menu.txt', MENU_TXT)] }, [
    b('읽어 보기', '⟦json.load(f)⟧', '⟦!JSONDecodeError⟧', { arrow: cut('json.load()'), pages: [page('menu.txt', MENU_TXT, { bad: [0], closed: true })], say: 'JSONDecodeError: Expecting value: line 1 column 1 (char 0)', note: '1번 줄 1번째 칸부터 양식이 아님' }),
  ]),
  ex('쉼표가 남으면', { wall: W(box('loaded', '?')), pages: [page('ch9_broken.json', BROKEN)] }, [
    b('읽어 보기', '⟦json.load(f)⟧', '⟦!JSONDecodeError⟧', { arrow: cut('json.load()'), pages: [page('ch9_broken.json', BROKEN, { bad: [0], closed: true })], say: 'JSONDecodeError: Illegal trailing comma before end of object: line 1 column 17 (char 16)', note: '손으로 고칠 때 자주 생김' }),
    b('쉼표 지우기', '{"amount": 14000⟦,⟧}', '⟦{"amount": 14000}⟧', { pages: [page('ch9_broken.json', '{"amount": 14000}', { good: [0] })] }),
    b('다시 읽기', '⟦json.load(f)⟧', "⟦{'amount': 14000}⟧", { arrow: into('json.load()'), wall: W(box('loaded', "{'amount': 14000}", true)), pages: [page('ch9_broken.json', '{"amount": 14000}')] }),
  ]),
]

const MEMBERS = [['김민수', '일반'], ['이서연', 'VIP'], ['박지훈', '골드'], ['최유진', 'VIP']] as const
const memberLines = MEMBERS.map(([name, grade]) => `${name} · ${grade}`)
const MEMBER_JSON = `[\n${MEMBERS.map(([name, grade]) => `  {"name": "${name}", "grade": "${grade}"}`).join(',\n')}\n]`
const people = (name: string, good: readonly number[] = []): Wall => ({ list: { name, items: memberLines, good } })
export const vip = [
  ex('저장하고 고르기', { wall: people('members'), pages: [page('members.json')] }, [
    b('저장하기', '⟦json.dump(members, f, …)⟧', '⟦네 명⟧', { arrow: out('json.dump()'), pages: [page('members.json', MEMBER_JSON, { tag: '한 명을 한 줄로 줄여 그림' })] }),
    b('불러오기', 'back = ⟦json.load(f)⟧', 'back: ⟦네 명⟧', { arrow: into('json.load()'), wall: people('back') }),
    b('VIP 고르기', 'if member["grade"] ⟦== "VIP"⟧:', '⟦두 명⟧', { wall: people('back', [1, 3]), say: "['이서연', '최유진']", note: '강의 06의 거르기' }),
  ]),
]

/* ---------------------------------------------------------------- 9-6 */

const SAVE = ['save_expenses()', 'load_expenses()']
export const saveTools = [
  ex('저장하고 불러오기', { wall: rows(EXP), pages: [page(EXPFILE)] }, [
    b('저장하기', '⟦save_expenses(EXPENSE_FILE, expenses)⟧', '⟦파일에 3건⟧', { arrow: out('save_expenses()'), pages: [expPage(EXP)], note: '돌려주는 값은 None' }),
    b('불러오기', 'back = ⟦load_expenses(EXPENSE_FILE)⟧', 'back: ⟦3건⟧', { arrow: into('load_expenses()'), wall: { rows: { name: 'back', list: EXP, good: [0, 1, 2] } }, note: '읽은 목록을 return으로 돌려줌' }),
  ]),
  ex('파일이 없으면', { wall: { tools: SAVE }, pages: [page('ch9_none.json')] }, [
    b('불러오기', 'back = ⟦load_expenses("ch9_none.json")⟧', 'back: ⟦[]⟧', { arrow: into('load_expenses()'), wall: { rows: { name: 'back', list: [] } }, note: '먼저 확인하고 빈 목록을 돌려줌' }),
  ]),
]

const counted = (list: readonly Row[]) => [String(list.length), String(total(list)), String(total(list, '식비'))]
export const firstThree = [
  ex('기본 3건 저장', { wall: rows(EXP), pages: [page(EXPFILE)] }, [
    b('저장하기', '⟦save_expenses(EXPENSE_FILE, expenses)⟧', '⟦파일에 3건⟧', { arrow: out('save_expenses()'), pages: [expPage(EXP)] }),
    b('전체 합계', '⟦calc_expense_total(expenses)⟧', '⟦24500⟧', { say: '24500' }),
    b('식비 합계', 'calc_expense_total(⟦select_expenses(expenses)⟧)', '⟦23000⟧', { wall: rows(EXP, { good: [0, 2] }), say: '23000', note: '강의 08의 함수를 그대로 부름' }),
    b('건수', '⟦len(expenses)⟧', '⟦3⟧', { wall: rows(EXP), say: '3' }),
  ]),
]

const FOUR = [...EXP, REFUND]
export const unsaved = [
  ex('저장하지 않으면', { wall: rows(EXP), pages: [expPage(EXP)] }, [
    b('환불 추가', 'expenses.⟦append(…)⟧', '전체: ⟦19500⟧', { wall: rows(FOUR, { good: [3] }), say: '19500', note: '화이트보드에만 적음' }),
    b('다시 불러오기', 'expenses = ⟦load_expenses(EXPENSE_FILE)⟧', '전체: ⟦24500⟧', { arrow: into('load_expenses()'), wall: rows(EXP), say: '24500', note: '파일에는 환불이 없었음' }),
  ]),
  ex('저장하면', { wall: rows(EXP), pages: [expPage(EXP)] }, [
    b('환불 추가', 'expenses.⟦append(…)⟧', '전체: ⟦19500⟧', { wall: rows(FOUR, { good: [3] }) }),
    b('저장하기', '⟦save_expenses(EXPENSE_FILE, expenses)⟧', '⟦파일에 4건⟧', { arrow: out('save_expenses()'), pages: [expPage(FOUR, { good: [4] })], note: '목록 전체를 "w"로 다시 씀' }),
    b('확인하기', 'len · 전체 · 식비', '⟦4⟧ · ⟦19500⟧ · ⟦18000⟧', { wall: rows(FOUR), say: counted(FOUR) }),
  ]),
]

const TOOLS = ['calc_expense_total', 'select_expenses', 'summarize_categories', 'save_expenses', 'load_expenses', 'save_report']
export const restart = [
  ex('껐다 켜고 복원하기', { wall: rows(FOUR), pages: [expPage(FOUR)] }, [
    b('커널 Restart', '⟦Restart⟧', '⟦변수와 함수가 사라짐⟧', { wall: OFF, note: '파일은 그대로' }),
    b('함수 셀 실행', '⟦def …⟧ 세 셀', '⟦함수만 준비됨⟧', { wall: { tools: TOOLS }, note: '기본 3건 셀과 환불 셀은 실행하지 않음' }),
    b('불러오기', 'expenses = ⟦load_expenses(EXPENSE_FILE)⟧', 'expenses: ⟦4건⟧', { arrow: into('load_expenses()'), wall: rows(FOUR, { good: [0, 1, 2, 3] }) }),
    b('확인하기', 'len · 전체 · 식비', '⟦4⟧ · ⟦19500⟧ · ⟦18000⟧', { wall: rows(FOUR), say: counted(FOUR), note: '환불 셀을 실행하지 않았는데도 남아 있음' }),
    b('금액의 자료형', '⟦type(expenses[0]["amount"])⟧', "⟦<class 'int'>⟧", { say: "<class 'int'>" }),
  ]),
  ex('Restart 뒤 초기화하면', { wall: OFF, pages: [expPage(FOUR)] }, [
    b('기본 3건 셀 실행', 'expenses = ⟦[…]⟧ → save_expenses(…)', '⟦파일이 3건으로⟧', { arrow: out('save_expenses()'), wall: rows(EXP), pages: [expPage(EXP)], note: '환불이 사라짐 · 처음 시작할 때만 실행' }),
  ]),
]

export const reportText = (list: readonly Row[], category = '식비') => {
  const names = [...new Set(list.map(row => row[0]))]
  const picked = list.filter(row => row[0] === category)
  return [`전체 지출: ${list.length}건 / ${total(list)}원`, ...names.map(name => `${name}: ${list.filter(row => row[0] === name).length}건 / ${total(list, name)}원`), `선택한 ${category}: ${picked.length}건 / ${total(list, category)}원`].map(line => line + '\n').join('')
}
const REPORT = 'ch9_report.txt'
export const reports = [
  ex('보고서 저장', { wall: rows(EXP), pages: [page(REPORT)] }, [
    b('저장하기', '⟦save_report(REPORT_FILE, expenses)⟧', '⟦네 줄⟧', { arrow: out('save_report()'), pages: [page(REPORT, reportText(EXP))], note: '계산은 강의 08의 함수에 맡김' }),
    b('선택한 분류', 'category=⟦"식비"⟧', '⟦23000원⟧', { wall: rows(EXP, { good: [0, 2] }), pages: [page(REPORT, reportText(EXP), { good: [3] })], note: '비워 두면 기본값 식비' }),
  ]),
  ex('교통비를 고르면', { wall: rows(EXP), pages: [page(REPORT, reportText(EXP))] }, [
    b('다시 저장', 'save_report(…, ⟦category="교통비"⟧)', '⟦마지막 줄만 바뀜⟧', { arrow: out('save_report()'), wall: rows(EXP, { good: [1] }), pages: [page(REPORT, reportText(EXP, '교통비'), { good: [3] })], note: '전체 24,500원은 그대로' }),
  ]),
  ex('파일 두 개의 역할', { pages: [expPage(EXP), page(REPORT, reportText(EXP))] }, [
    b('다시 계산할 때', '⟦ch9_expenses.json⟧', '⟦load_expenses()로 읽음⟧', { pages: [expPage(EXP, { all: true }), page(REPORT, reportText(EXP))], note: '프로그램이 읽는 원본' }),
    b('사람이 볼 때', '⟦ch9_report.txt⟧', '⟦바로 열어 봄⟧', { pages: [expPage(EXP), page(REPORT, reportText(EXP), { all: true })], note: '원본에서 언제든 다시 만들 수 있음' }),
  ]),
]

const change = (label: string, row: Row, note: string) => {
  const list = [...EXP, row]
  return ex(label, { wall: rows(EXP), pages: [expPage(EXP)] }, [
    b('추가하고 저장', `append(⟦${row[1]} ${row[2]}⟧) → ⟦save_expenses(…)⟧`, '⟦파일에 4건⟧', { arrow: out('save_expenses()'), wall: rows(list, { good: [3] }), pages: [expPage(list, { good: [4] })] }),
    b('다시 읽어 집계', '⟦load_expenses(…)⟧ → 전체 · 식비', `⟦${total(list)}⟧ · ⟦${total(list, '식비')}⟧`, { arrow: into('load_expenses()'), wall: rows(list), pages: [expPage(list)], say: `4 ${total(list)} ${total(list, '식비')}`, note }),
  ])
}
const SHOP = [...EXP, MARKET]
export const changes = [
  change('간식 추가', SNACK, '함수는 고치지 않음'),
  change('같은 결제 또', AGAIN, '별도 결제라 지우지 않음'),
  change('환불', REFUND, '음수 한 건 · 두 번 빼지 않음'),
  ex('빈 목록', { wall: rows(EXP), pages: [expPage(EXP)] }, [
    b('빈 목록 저장', 'save_expenses(EXPENSE_FILE, ⟦[]⟧)', '⟦[ ] 한 줄⟧', { arrow: out('save_expenses()'), wall: rows([]), pages: [expPage([])], note: '0건도 올바른 JSON' }),
    b('다시 읽어 집계', '⟦load_expenses(…)⟧ → 전체 · 식비', '⟦0⟧ · ⟦0⟧', { arrow: into('load_expenses()'), say: '0 0 0' }),
  ]),
  ex('장보기와 기준', { wall: rows(SHOP), pages: [expPage(SHOP)] }, [15000, 14000, 15001].map((limit, index) => {
    const hit = SHOP.map((row, place) => row[0] === '식비' && row[2] >= limit ? place : -1).filter(place => place >= 0)
    return b(`기준 ${limit}`, `count_large(food, ⟦threshold=${limit}⟧)`, `⟦${hit.length}건⟧`, { wall: rows(SHOP, { good: hit }), say: String(hit.length), note: index ? undefined : '식비 38,000원은 기준과 상관없음' })
  })),
]

export const broken = [
  ex('깨진 파일 읽기', { wall: { tools: SAVE }, pages: [page('ch9_broken.json', BROKEN)] }, [
    b('불러오기', '⟦load_expenses("ch9_broken.json")⟧', '⟦!JSONDecodeError⟧', { arrow: cut('load_expenses()'), pages: [page('ch9_broken.json', BROKEN, { bad: [0] })], say: 'JSONDecodeError: Illegal trailing comma before end of object: line 1 column 17 (char 16)', note: '파일은 있지만 양식이 깨짐' }),
    b('올바르게 고치기', 'save_expenses("ch9_broken.json", ⟦[]⟧)', '⟦[ ]⟧', { arrow: out('save_expenses()'), pages: [page('ch9_broken.json', '[]', { good: [0] })], note: '연습 파일이라서 새로 씀' }),
    b('다시 불러오기', '⟦load_expenses("ch9_broken.json")⟧', '⟦[]⟧', { arrow: into('load_expenses()'), wall: { rows: { name: 'back', list: [] } }, say: '[]' }),
  ]),
  ex('"a"로 이어 붙이면', { wall: rows(EXP), pages: [page('ch9_twice.json', '[]')] }, [
    b('한 번 더 dump', 'open(…, ⟦"a"⟧) → json.dump(…)', '⟦목록이 두 개⟧', { arrow: out('json.dump()'), pages: [page('ch9_twice.json', '[][]', { bad: [0], tag: '빈 목록 두 개로 줄여 그림' })], note: 'JSON 파일에는 문서 하나만' }),
    b('읽어 보기', '⟦json.load(f)⟧', '⟦!JSONDecodeError⟧', { arrow: cut('json.load()'), say: 'JSONDecodeError: Extra data: line 1 column 3 (char 2)', note: '목록에 append한 뒤 전체를 "w"로 저장' }),
  ]),
]

const BERRY: Pairs = [...MENU, ['딸기라테', 6000]]
const BIG = '아메리카노, 카페라테, 아메리카노, 콜드브루, 바닐라라테 | 22050원\n'
export const cafe = [
  ex('메뉴판은 "w"', { wall: dict('menu', MENU), pages: [page('cafe_menu.json')] }, [
    b('새 메뉴', '⟦set_menu("딸기라테", 6000)⟧', '⟦메뉴 5개⟧', { arrow: out('save_menu()'), wall: dict('menu', BERRY, { good: ['딸기라테'] }), pages: [page('cafe_menu.json', jsonDict(BERRY), { good: [5] })], say: '새 메뉴 추가: 딸기라테 6000원 (메뉴 5개)', note: '바뀔 때마다 통째로 저장' }),
    b('커널 Restart', '⟦Restart⟧', '⟦메뉴판 변수가 사라짐⟧', { wall: OFF }),
    b('준비 칸 실행', 'menu = ⟦load_menu()⟧', '⟦메뉴 5개⟧', { arrow: into('load_menu()'), wall: dict('menu', BERRY, { good: ['딸기라테'] }), say: '메뉴 5개를 불러왔습니다', note: '딸기라테까지 돌아옴' }),
  ]),
  ex('주문 장부는 "a"', { pages: [page('cafe_orders.txt')] }, [
    b('첫 결제', '⟦checkout()⟧', '⟦한 줄⟧', { pages: [page('cafe_orders.txt', BIG, { good: [0] })], note: '24,500원에서 10% 할인 → 22,050원' }),
    b('둘째 결제', '⟦checkout()⟧', '⟦두 줄⟧', { pages: [page('cafe_orders.txt', BIG + '딸기라테 | 6000원\n', { good: [1] })] }),
    b('Restart 뒤 보기', '⟦show_orders()⟧', '⟦총 2건⟧', { say: ['1. ' + lineOf(BIG, 0), '2. 딸기라테 | 6000원', '총 2건'], note: '장부는 남고 장바구니는 비어 있음' }),
  ]),
  ex('파일만 고치면', { wall: dict('menu', MENU), pages: [page('cafe_menu.json', jsonDict(MENU))] }, [
    b('파일을 손으로 수정', 'cafe_menu.json · 카페라테 ⟦5300⟧', '⟦파일만 바뀜⟧', { pages: [page('cafe_menu.json', jsonDict(NEWMENU), { good: [2] })] }),
    b('변수 출력', 'print(⟦menu["카페라테"]⟧)', '⟦5000⟧', { wall: dict('menu', MENU, { on: ['카페라테'] }), say: '5000', note: '준비 칸에서 한 번만 읽었기 때문' }),
    b('다시 읽기', 'menu = ⟦load_menu()⟧', 'menu["카페라테"]: ⟦5300⟧', { arrow: into('load_menu()'), wall: dict('menu', NEWMENU, { good: ['카페라테'] }), say: '5300' }),
  ]),
]
