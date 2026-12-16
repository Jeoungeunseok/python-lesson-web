import { useState, type ReactNode } from 'react'
import { ChapterFrame } from './IntroLesson'
import { FitScene } from './flow'
import { forScene, HelpList } from './help'
import { Choice, VarBox } from './parts'
import { Rich } from './rich'
import { NotebookLink, type NotebookKey } from './notebooks'
import { fourthLecture, won } from './course'
import { chapterFourIntros } from './concept04'
import { ConditionPromptScene } from './askAi'
import { FlipSwitch, Gatekeepers, HeightBar, PiggyBank } from './illustrations03'
import { CalcTree, InputPour, ShareOut } from './pictures03'
import { PickStage, Printout, StepStage, step } from './pictures02'
import { Beside, ChapterFlow, DetourRoad, ForkRoad, NestedDoors, PagesPicture, PolicyTable, RunBlocks, Signpost, SortRail, Stations, TicketGate, TocPicture, TruthShelf, ValueBox, runState, truthValues, type Run } from './pictures04'
import { conditionScenes, deeper, qty, rails, stuck, type RailCase, type Side, type Why } from './conditions04'

/* Lecture 04 · 조건문 (docs/chapters/chapter-04.md). Same frame as lecture 03: every scene opens
   with a concept demo, the example shows which blocks run (lit) and which are skipped (faded),
   and the code of the current press is the one-line caption under the picture. */

const py = (value: boolean) => value ? 'True' : 'False'
const numberIn = (code?: string) => Number(code?.split('= ')[1])

/** A question such as 들여쓰기는 왜 문법일까? opened under the stage (lecture 02 슬라이싱 style). */
function WhyCard({ why }: { why: Why }) {
  const [open, setOpen] = useState(false)
  /* The answer opens over the picture (not below it), so the stage keeps its size. */
  return <div className="c4-why">
    <div className="chapter-switches center"><button type="button" className="quiet" aria-pressed={open} onClick={() => setOpen(value => !value)}>{why.title}</button></div>
    {open && <ol className="why-cut c4-why-card" aria-label={why.title}>{why.items.map(item => <li key={item.head}><b>{item.head}</b><span><Rich text={item.text} /></span></li>)}</ol>}
  </div>
}

/* ---------------------------------------------------------------- side pictures */

function sidePicture(side: Side, run: Run, pick: number, beat: number): ReactNode {
  const state = runState(run.beats, beat)
  const last = beat === run.beats.length
  switch (side) {
    case 'last':
      if (pick === 0) return <ShareOut amount="14,000원" people={0} op="//" shared={beat >= 5} />
      if (pick === 1) return <InputPour text="두잔" beat={beat} />
      return <Gatekeepers kind="and" on={-1} first={beat >= 1 ? true : undefined} second={beat >= 2 ? false : undefined} result={beat >= 3 ? false : undefined} />
    case 'umbrella': {
      const raining = run.blocks[0].code!.endsWith('True')
      return <DetourRoad question="비가 오나?" detour="우산 챙기기" end="현관문" rain={raining} result={beat >= 2 ? raining : undefined} done={last} />
    }
    case 'height': {
      const total = numberIn(run.blocks[0].code)
      return <HeightBar on={beat === 0 ? -1 : beat === 1 ? 0 : beat === 2 ? 3 : -1} value={beat >= 1 ? total : 0} answer={beat >= 2 ? total >= 15000 : undefined} />
    }
    case 'toc': return <TocPicture lit={[1, 2, 3, 4].map((line, row) => state.ran.has(line) ? row : -1).filter(row => row >= 0)}
      dimmed={[1, 2, 3, 4].map((line, row) => state.skip.has(line) ? row : -1).filter(row => row >= 0)} />
    case 'pages': {
      const posts = Number(run.label.match(/\d+/)![0])
      return <PagesPicture posts={posts} beat={beat === 0 ? 0 : posts % 10 ? Math.min(beat, 3) : Math.min(beat, 2)} extra={posts % 10 > 0} />
    }
    case 'fork': {
      const age = numberIn(run.blocks[0].code)
      return <ForkRoad question="19세 이상?" yes="입장" no="안내" result={beat >= 2 ? age >= 19 : undefined} />
    }
    case 'share': {
      const people = Number(run.label.replace('명', ''))
      if (people <= 0) return <ForkRoad question="나눌 수 있나?" yes="나누기" no="인원 안내" result={beat >= 2 ? false : undefined} />
      return <ShareOut amount="14,000원" people={people} op="//" shared={beat >= 3} each={won(Math.floor(14000 / people))} left={won(14000 % people)} />
    }
    case 'order': {
      if (pick < 2) {
        const no = Number(run.label.replace('번', ''))
        return <ForkRoad question="짝수 번호?" yes="A 창구" no="B 창구" result={beat >= 2 ? no % 2 === 0 : undefined} />
      }
      return <ForkRoad question="재고 있나?" yes="주문 받기" no="품절 안내" result={beat >= 2 ? pick === 3 : undefined} />
    }
    case 'policy': return <PolicyTable amount={Number(run.label.replace(/[^0-9]/g, ''))} beat={Math.min(beat, 3)} />
    case 'vars': {
      const made = run.blocks.some((block, index) => block.code?.startsWith('ship_fee =') && state.ran.has(index))
      const value = run.blocks.findIndex((block, index) => block.code?.startsWith('ship_fee =') && state.ran.has(index))
      return <figure className="c4-vars" aria-label="지금까지 만들어진 변수">
        <figcaption>커널이 아는 이름</figcaption>
        <div>
          {beat >= 1 ? <VarBox name="pay" value={numberIn(run.blocks[0].code)} kind="int" /> : <VarBox name="pay" value="?" ghost />}
          {made ? <VarBox name="ship_fee" value={numberIn(run.blocks[value].code)} kind="int" on />
            : <VarBox name="ship_fee" value="✕" ghost kind={beat >= 3 ? '만들어지지 않음' : '아직 없음'} />}
        </div>
      </figure>
    }
    case 'doors': {
      const [login, age] = [run.label.startsWith('로그인'), Number(run.label.match(/(\d+)세/)![1])]
      return <NestedDoors login={login} adult={age >= 19} stage={Math.min(beat, 2)} />
    }
    case 'gates': {
      const [login, age] = [run.label.startsWith('로그인'), Number(run.label.match(/(\d+)세/)![1])]
      return <Gatekeepers kind="and" on={-1} labels={['로그인?', '19세 이상?']} first={beat >= 1 ? login : undefined}
        second={beat >= 1 && login ? age >= 19 : undefined} result={beat >= 1 ? login && age >= 19 : undefined} />
    }
    case 'box': {
      if (pick < 2) {
        const nickname = pick === 1 ? '누리' : ''
        return <ValueBox shown={`"${nickname}"`} value={pick === 1} judged={beat >= 2} label="nickname" />
      }
      const stripped = pick === 3 && beat >= 1
      return <div className="c4-row">
        <ValueBox shown={stripped ? '""' : '"   "'} value={!stripped} judged={beat >= 2} label="email" />
        <FlipSwitch on={-1} value={!stripped} flipped={beat >= 2} name="not email" />
      </div>
    }
    case 'gate': {
      const text = run.label.split('"')[1]
      const guarded = !run.label.includes('검사 없음')
      return <TicketGate key={pick} text={text} guarded={guarded} beat={guarded ? (beat >= 4 ? 2 : beat >= 2 ? 1 : 0) : beat >= 2 ? 1 : 0} />
    }
    case 'food': {
      const isFood = !run.label.includes('교통비')
      return <ForkRoad question="식비?" yes="포함" no="제외" result={beat >= 1 ? isFood : undefined} />
    }
  }
}

/* ---------------------------------------------------------------- example scenes */

function RunScene({ runs, side, why, row }: { runs: readonly Run[]; side?: Side; why?: Why; row?: boolean }) {
  const picture = (pick: number, beat: number) => {
    const run = runs[pick]
    return <Beside side={side && sidePicture(side, run, pick, beat)}><RunBlocks blocks={run.blocks} beats={run.beats} beat={beat} row={row || !side} /></Beside>
  }
  const after = why ? () => <WhyCard why={why} /> : undefined
  if (runs.length === 1) return <StepStage steps={runs[0].beats} picture={beat => picture(0, beat)} after={after} />
  return <PickStage label="예시 선택" initial={0} options={runs.map((run, value) => ({ value, label: /^[^가-힣]+$/.test(run.label) ? <code>{run.label}</code> : run.label }))}
    steps={pick => runs[pick].beats} picture={picture} after={after && (() => after())} />
}

function RailScene({ cases, why }: { cases: readonly RailCase[]; why?: Why }) {
  return <PickStage label="예시 선택" initial={0} options={cases.map((item, value) => ({ value, label: item.label }))}
    steps={pick => cases[pick].steps}
    picture={(pick, beat) => {
      const rail = cases[pick]
      const asking = rail.steps.length - 1
      const checked = rail.error ? (beat >= 1 ? 1 : 0) : Math.min(beat, asking)
      return <div className="c4-railbox">
        {rail.letters !== undefined && <p className="c4-clean"><code>clean_email</code> = <code>"{rail.letters}"</code></p>}
        <div className="c4-rail-row">
          <SortRail item={rail.item} doors={rail.doors} basket={rail.basket} answers={rail.answers} checked={checked} error={rail.error} />
          {rail.out !== undefined && <Printout lines={beat === rail.steps.length ? [rail.out] : []} />}
        </div>
      </div>
    }}
    after={why && (() => <WhyCard why={why} />)} />
}

/* 4-2 · one-line conditional expression */
const signs = [
  { label: '17세 · label', yes: '"성인"', cond: 'age >= 19', no: '"미성년"', value: 17, limit: 19, into: 'label' },
  { label: '20세 · label', yes: '"성인"', cond: 'age >= 19', no: '"미성년"', value: 20, limit: 19, into: 'label' },
  { label: '재고 0 · status', yes: '"주문 가능"', cond: 'stock > 0', no: '"품절"', value: 0, limit: 0, into: 'status' },
  { label: 'print에 바로', yes: '"주문 가능"', cond: 'stock > 0', no: '"품절"', value: 0, limit: 0, into: 'print()' },
  { label: 'else 빼기', yes: '"성인"', cond: 'age >= 19', value: 17, limit: 19, into: 'label' },
] as const

function SignScene() {
  return <PickStage label="예시 선택" initial={0} options={signs.map((sign, value) => ({ value, label: sign.label }))}
    steps={pick => {
      const sign = signs[pick]
      const answer = sign.cond.includes('>=') ? sign.value >= sign.limit : sign.value > sign.limit
      const name = sign.cond.split(' ')[0]
      if (!('no' in sign)) return [step('실행', `label = ⟦"성인" if age >= 19⟧`, "⟦!SyntaxError: expected 'else' after 'if' expression⟧", '두 값을 모두 정해야 하나를 고를 수 있음')]
      return [
        step('조건 먼저', `${sign.yes} if ⟦${sign.cond}⟧ else ${sign.no}`, `${sign.yes} if ⟦${py(answer)}⟧ else ${sign.no}`, `가운데 조건부터 · ${name} = ${sign.value}`),
        step('값 고르기', `⟦${sign.yes} if ${py(answer)} else ${sign.no}⟧`, sign.into === 'print()' ? `⟦${(answer ? sign.yes : sign.no).slice(1, -1)}⟧` : `${sign.into}: ⟦${answer ? sign.yes : sign.no}⟧`,
          answer ? 'True → 왼쪽 값' : 'False → else 오른쪽 값'),
      ]
    }}
    picture={(pick, beat) => {
      const sign = signs[pick]
      const answer = sign.cond.includes('>=') ? sign.value >= sign.limit : sign.value > sign.limit
      const broken = !('no' in sign)
      return <div className="c4-stack">
        <p className="c4-clean"><code>{sign.cond.split(' ')[0]} = {sign.value}</code></p>
        <Signpost yes={sign.yes} cond={sign.cond} no={'no' in sign ? sign.no : undefined} answer={answer} beat={beat} into={sign.into === 'print()' ? undefined : sign.into} broken={broken} />
        {sign.into === 'print()' && <Printout lines={beat >= 2 ? [(answer ? sign.yes : sign.no).slice(1, -1)] : []} label="print() · 바로 출력" />}
      </div>
    }} />
}

/* 4-4 · truth values */
function TruthScene() {
  const steps = truthValues.map(item => step(`${item.note} 판정`, `bool(⟦${item.shown}⟧)`, `⟦${py(item.value)}⟧`,
    item.shown === '"0"' ? '따옴표 안에 글자 0이 있음 → True' : item.shown === '" "' ? '공백도 글자 → True · strip()으로 다듬고 검사' : `${item.note} → ${py(item.value)}`))
  return <StepStage steps={steps} picture={beat => <TruthShelf beat={beat} />} />
}

/* 4-4 · reading a bool variable */
const reads = [
  { label: '== True', steps: [step('비교', 'if ⟦is_login == True⟧:', 'if ⟦True⟧:', 'True == True → True · 한 번 더 물었을 뿐')] },
  { label: '변수만', steps: [step('조건 확인', 'if ⟦is_login⟧:', 'if ⟦True⟧:', '이미 bool · 같은 답 · “로그인 상태면”')] },
  { label: '== False', steps: [step('비교', 'if ⟦is_sold_out == False⟧:', 'if ⟦True⟧:', 'False == False → True · 읽기 어려움')] },
  { label: 'not', steps: [step('조건 확인', 'if ⟦not is_sold_out⟧:', 'if ⟦True⟧:', 'not False → True · “품절이 아니면”')] },
] as const

function BoolReadScene() {
  return <PickStage label="쓰는 모양" initial={0} options={reads.map((item, value) => ({ value, label: <code>{item.label}</code> }))}
    steps={pick => reads[pick].steps}
    picture={(pick, beat) => <div className="c4-stack">
      <p className="c4-clean"><code>{pick < 2 ? 'is_login = True' : 'is_sold_out = False'}</code></p>
      {pick === 0 ? <CalcTree trees={[{ op: '==', l: { t: 'True', sub: 'is_login' }, r: { t: 'True' }, v: 'True' }]} folded={beat} label="is_login == True" />
        : pick === 1 ? <CalcTree trees={[{ t: beat ? 'True' : 'is_login', sub: beat ? 'is_login' : undefined }]} folded={0} label="is_login" />
        : pick === 2 ? <CalcTree trees={[{ op: '==', l: { t: 'False', sub: 'is_sold_out' }, r: { t: 'False' }, v: 'True' }]} folded={beat} label="is_sold_out == False" />
        : <FlipSwitch on={beat ? 1 : 0} value={false} flipped={beat >= 1} name="is_sold_out" />}
      <small className="c4-read">{['“로그인이 True와 같으면”', '“로그인 상태면”', '“품절이 False와 같으면”', '“품절이 아니면”'][pick]}</small>
    </div>} />
}

/* 4-5 · the receipt with input checks, the rule message and the split */
type Case = { label: string; text: string; refund?: number; category?: string; people?: number }
const stageNames = ['수량 검사', '합계', '확인 안내', '인원 검사', '나누기'] as const

function receiptOf({ text, refund = 0, category = '식비', people = 3 }: Case) {
  const clean = text.trim()
  const digits = /^[0-9]+$/.test(clean)
  const fail = !clean ? 0 : !digits ? 1 : Number(clean) === 0 ? 2 : -1
  const exits = ['수량을 입력해 주세요', '숫자만 입력해 주세요', '1개 이상 주문해 주세요']
  if (fail >= 0) {
    const code = [`if ⟦not "${clean}"⟧:`, `elif ⟦not "${clean}".isdecimal()⟧:`, `elif ⟦int("${clean}") == 0⟧:`][fail]
    return { fail, clean, steps: [
      { ...step('수량 검사', code, code.replace(/⟦.*⟧/, '⟦True⟧'), `${exits[fail]} · 영수증·나눗셈 블록은 건너뜀`), out: [exits[fail]] },
      { ...step('마지막 안내', '⟦print("입력 확인이 끝났습니다")⟧', '⟦입력 확인이 끝났습니다⟧', '맨 왼쪽 줄 · 항상 실행 · 주문 성공은 아님'), out: ['입력 확인이 끝났습니다'] },
    ] }
  }
  const cups = Number(clean)
  const total = 4500 * cups + 5000 - refund
  const isFood = category === '식비'
  const high = total >= 15000
  const matches = isFood && high
  const ok = people > 0
  const each = ok ? Math.floor(total / people) : 0
  const left = ok ? total % people : 0
  const note = left > 0 ? `${left}원은 방장이 더 냅니다` : '딱 나누어떨어집니다'
  const message = matches ? '확인 대상입니다' : '확인 대상이 아닙니다'
  return { fail, clean, total, isFood, high, matches, ok, people, each, left, steps: [
    { ...step('수량 검사', `if ⟦not "${clean}"⟧: … elif ⟦not "${clean}".isdecimal()⟧: … elif ⟦int("${clean}") == 0⟧:`, 'if ⟦False⟧: … elif ⟦False⟧: … elif ⟦False⟧:', '세 검사 모두 아니오 → else 블록으로'), out: [] },
    { ...step('합계', `total = ⟦0 + 4500 * ${cups} + 5000 * 1 - ${refund}⟧`, `total: ⟦${total}⟧`, refund ? '환불을 뺐음' : undefined), out: [] },
    { ...step('확인 안내', `matches_rule = ⟦${py(isFood)} and ${py(high)}⟧`, `matches_rule: ⟦${py(matches)}⟧`, `message = "${message}" · 영수증 네 줄 출력`),
      out: ['=== 누리 카페 영수증 ===', `아메리카노 ${cups}잔, 카페라테 1잔`, `환불: ${refund}원 / 합계: ${total}원`, `식비이고 15000원 이상: ${py(matches)} → ${message}`] },
    { ...step('인원 검사', 'if ⟦not can_split⟧:', `if ⟦${py(!ok)}⟧:`, `can_split = ${people} > 0 → ${py(ok)}, not → ${py(!ok)}`), out: [] },
    ok ? { ...step('나누기', `per_person = ⟦${total} // ${people}⟧ · left = ⟦${total} % ${people}⟧`, `⟦${each}⟧ · ⟦${left}⟧`, left > 0 ? `left > 0 → ${note}` : 'left == 0 → else'), out: [`한 사람당 ${each}원 (${note})`] }
      : { ...step('인원 안내', '⟦print("인원은 1명 이상이어야 합니다")⟧', '⟦인원은 1명 이상이어야 합니다⟧', '나눗셈은 else 블록 안 · 건너뜀'), out: ['인원은 1명 이상이어야 합니다'] },
    { ...step('마지막 안내', '⟦print("입력 확인이 끝났습니다")⟧', '⟦입력 확인이 끝났습니다⟧', '맨 왼쪽 줄 · 항상 실행'), out: ['입력 확인이 끝났습니다'] },
  ] }
}

function ReceiptPart({ data, beat, text }: { data: ReturnType<typeof receiptOf>; beat: number; text: string }) {
  const rail = qty(text.trim() === '' ? '' : text.trim())
  if (data.fail >= 0 || beat <= 1) return <SortRail item={`"${text}"`} doors={rail.doors} basket="계산으로" answers={rail.answers} checked={beat >= 1 ? 3 : 0} />
  if (beat === 2) return <PiggyBank on={-1} value={data.total!} drop="in" />
  if (beat === 3) return <Gatekeepers kind="and" on={-1} first={data.isFood} second={data.high} result={data.matches} />
  if (beat === 4 || !data.ok) return <ForkRoad question="1명 이상?" yes="나누기" no="인원 안내" result={data.ok} />
  return <ShareOut amount={won(data.total!)} people={data.people!} op="//" shared each={won(data.each!)} left={won(data.left!) + (data.left ? ' · 방장' : '')} />
}

const receiptCases: Record<number, readonly Case[]> = {
  3: [{ label: '기본 · 2잔', text: '2' }],
  4: [{ label: '3잔', text: '3' }, { label: '3잔·환불 5,000원', text: '3', refund: 5000 }, { label: '3잔·교통비', text: '3', category: '교통비' }, { label: '0명', text: '2', people: 0 }, { label: '-2명', text: '2', people: -2 }, { label: '1명', text: '2', people: 1 }],
  5: [{ label: '빈칸', text: '' }, { label: '공백만', text: '   ' }, { label: '두잔', text: '두잔' }, { label: '0', text: '0' }, { label: '3.5', text: '3.5' }, { label: '-3', text: '-3' }, { label: '²', text: '²' }],
}

function ReceiptScene({ cases }: { cases: readonly Case[] }) {
  const picture = (pick: number, beat: number) => {
    const item = cases[pick]
    const data = receiptOf(item)
    const lines = data.steps.slice(0, beat).flatMap(stepItem => stepItem.out)
    const failed = data.fail >= 0
    return <div className="c4-receipt">
      <Stations names={stageNames} active={failed ? (beat >= 1 ? -1 : 0) : beat - 1} done={failed ? Math.min(beat, 1) : beat} skipped={failed && beat >= 1 ? [1, 2, 3, 4] : []} />
      <p className="c4-clean">입력 <code>"{item.text}"</code> · 환불 {won(item.refund ?? 0)} · {item.category ?? '식비'} · {item.people ?? 3}명</p>
      <div className="c4-rail-row"><div className="c4-part" key={failed ? 0 : Math.min(beat, 5)}><ReceiptPart data={data} beat={beat} text={item.text} /></div><Printout lines={lines} /></div>
    </div>
  }
  if (cases.length === 1) return <StepStage steps={receiptOf(cases[0]).steps} picture={beat => picture(0, beat)} />
  return <PickStage label="예시 선택" initial={0} options={cases.map((item, value) => ({ value, label: item.label }))} steps={pick => receiptOf(cases[pick]).steps} picture={picture} />
}

/* 4-5 · practice guide: what each part asks, which syntax it uses, what it shows at the end. */
const guideSteps = [
  { name: '식비 고르기', question: '이 지출을 식비 합계에 넣을까요?', tools: ['==', 'if', 'else'], result: '식비 계산에 반영할 금액: 14000원', note: '교통비면 0원 · 지출이 사라진 것은 아님' },
  { name: '확인 안내', question: '식비이면서 15,000원 이상이라 확인할 대상인가요?', tools: ['and', 'if', 'elif', 'else'], result: '확인 대상 아님: 식비이지만 합계가 15000원 미만입니다', note: '18,500원이면 확인 대상' },
  { name: '수량 검사', question: '입력한 수량으로 계산해도 되나요?', tools: ['strip()', 'not', 'isdecimal()', 'int()'], result: '아메리카노 2잔, 카페라테 1잔', note: '"두잔"이면 숫자만 입력해 주세요' },
  { name: '나누기', question: '몇 명이 나누고, 남은 돈은 누가 내나요?', tools: ['if not can_split', '//', '%'], result: '한 사람당 4666원 (2원은 방장이 더 냅니다)', note: '0명이면 인원 안내' },
  { name: '이메일', question: '이메일이 연습 조건을 통과하지 못한 첫 이유는?', tools: ['if-elif', 'in', 'len()'], result: 'a@b → 연습 조건 통과: False 너무 짧습니다 (6글자 이상)', note: '검사 순서가 안내를 바꿈' },
] as const

function GuidePicture({ part }: { part: number }) {
  if (part === 0) return <ForkRoad question="식비?" yes="포함" no="제외" result />
  if (part === 1) return <Gatekeepers kind="and" on={-1} first second={false} result={false} />
  if (part === 2) return <SortRail item='"2"' doors={[{ q: '비었나?', exit: '입력 안내' }, { q: '숫자가 아닌가?', exit: '숫자 안내' }, { q: '0인가?', exit: '1개 이상 안내' }]} basket="계산으로" answers={[false, false, false]} checked={3} />
  if (part === 3) return <ShareOut amount="14,000원" people={3} op="//" shared each="4,666원" left="2원 · 방장" />
  return <SortRail item='"a@b"' doors={[{ q: '비었나?', exit: '입력 안내' }, { q: '@가 없나?', exit: '@ 안내' }, { q: '공백이 있나?', exit: '공백 안내' }, { q: '6글자 미만?', exit: '너무 짧음' }]} basket="통과" answers={[false, false, false, true]} checked={4} />
}

function PracticeGuide() {
  const [pick, setPick] = useState(0)
  const item = guideSteps[pick]
  return <div className="operator-wide op-guide">
    <p className="op-guide-data">누리 카페 영수증 · 아메리카노 4,500원 × 입력 수량 · 카페라테 5,000원 × 1 · 환불 0원 · 식비 · 3명</p>
    <Choice label="실습 단계 고르기" value={pick} onChange={setPick} center options={guideSteps.map((part, index) => ({ value: index, label: <>{index + 1} {part.name}</> }))} />
    <div className="op-guide-panel" key={pick}>
      <div className="op-guide-ask">
        <span className="op-guide-tag">질문</span>
        <p>{item.question}</p>
        <span className="op-guide-tag">쓰는 도구</span>
        <ul aria-label="쓰는 도구">{item.tools.map(tool => <li key={tool}><code>{tool}</code></li>)}</ul>
      </div>
      <div className="op-guide-result">
        <span className="op-guide-tag">끝나면 보는 결과</span>
        <GuidePicture part={pick} />
        <code className="op-guide-out">{item.result}</code>
        <small>{item.note}</small>
      </div>
    </div>
  </div>
}

/* 4-5 · lecture 04 at a glance and the next lecture */
const flowSteps = [
  step('if', 'if ⟦is_raining⟧:', 'if ⟦True⟧:', '우산 · True일 때만 들여 쓴 블록'),
  step('if-else', 'if ⟦age >= 19⟧: … else:', 'if ⟦False⟧: → else', '갈림길 · 둘 중 하나'),
  step('if-elif-else', 'if … ⟦elif amount >= 30000⟧: … else:', 'elif ⟦True⟧ → 끝', '분류 레일 · 처음 맞는 하나'),
  step('실무 모양', 'if ⟦not age_text.isdecimal()⟧:', 'if ⟦True⟧: → 안내', '중첩 · 빈 값 · 먼저 막기'),
  step('종합', 'if ⟦not can_split⟧: … else:', '⟦4666원 (2원은 방장이 더 냅니다)⟧', '안내와 입력 검사를 붙인 영수증'),
  step('강의 05 예고', '지출 ⟦한 건⟧', '지출 ⟦여러 건 → 리스트⟧', '(분류, 항목, 금액) 튜플을 리스트에 담습니다'),
]

function FlowScene() {
  return <StepStage steps={flowSteps} picture={beat => <ChapterFlow beat={beat} />} />
}

/* ---------------------------------------------------------------- frame */

const goals = [
  '`if 조건:` 아래 들여 쓴 블록은 조건이 `True`일 때만 실행됩니다.',
  '`else`로 두 갈래, `elif`로 여러 갈래 중 처음 맞는 한 곳을 실행합니다.',
  '빈 값은 `False`로 판정하고, 잘못된 입력은 `if not 값:`으로 먼저 막습니다.',
  '오늘의 결과물: 입력을 검사하고 확인 이유를 알려 주는 누리 카페 영수증',
]

/* One practice notebook per chapter, offered on the chapter's first scene. */
const chapterNotebooks: readonly NotebookKey[] = ['ifStatement', 'elseStatement', 'elifStatement', 'conditionPatterns', 'receiptIf']

export function Lecture04({ index, go }: { index: number; go: (index: number) => void }) {
  const scenes = conditionScenes[index]
  const opening = index === 0 ? <section className="panel intro-goals">
    <h2>강의 전체 목표</h2>
    <ul>{goals.map(goal => <li key={goal}><Rich text={goal} /></li>)}</ul>
  </section> : undefined
  return <ChapterFrame lecture={4} lectureName="조건문" number={index + 1} title={fourthLecture[index].title}
    scenes={scenes} stageTitles={scenes.map(scene => scene.label)} opening={opening}
    sceneIntros={chapterFourIntros(index, scenes)} manualScene={(_, intro) => !intro}
    nextChapter={index + 1 < fourthLecture.length ? () => go(index + 1) : undefined}
    help={step => {
      const exercise = scenes[step].exercise
      const blocked = forScene(stuck[index], step)
      const more = forScene(deeper[index], step)
      if (step !== 0 && !exercise && !blocked.length && !more.length) return undefined
      return <>
        {step === 0 && <NotebookLink notebook={chapterNotebooks[index]} note={index === 4 ? '이번에는 혼자서 씁니다. 막히면 4-1~4-4 노트북을 다시 봅니다. input() 셀은 입력 칸에 값을 넣습니다.' : '화면에서 예상한 결과를 노트북에 직접 써서 확인합니다. 에러 셀은 한 칸씩 실행합니다.'} />}
        {exercise && <HelpList title="직접 확인하기" icon="notebook" items={[{ q: exercise.question, steps: exercise.steps }]} />}
        {blocked.length > 0 && <HelpList title="막혔을 때" items={blocked} />}
        {more.length > 0 && <HelpList title="한 걸음 더" icon="search" items={more} />}
      </>
    }}
    renderScene={step => {
      const scene = scenes[step]
      const key = `${index}-${step}`
      let picture
      switch (scene.picture) {
        case 'rail': picture = <RailScene cases={rails[key]} why={scene.why} />; break
        case 'sign': picture = <SignScene />; break
        case 'truth': picture = <TruthScene />; break
        case 'boolread': picture = <BoolReadScene />; break
        case 'receipt': picture = <ReceiptScene cases={receiptCases[step]} />; break
        case 'guide': picture = <PracticeGuide />; break
        case 'flow': picture = <FlowScene />; break
        case 'prompt': return <FitScene key={key} min={0.68}><ConditionPromptScene /></FitScene>
        default: picture = <RunScene runs={scene.runs!} side={scene.side} why={scene.why} row={scene.row} />
      }
      return <FitScene key={key} min={0.68} probe>{picture}</FitScene>
    }} />
}
