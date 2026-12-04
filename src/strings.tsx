import { useState } from 'react'
import { Arrow, Card, Cell, Flow, Note } from './flow'
import { Choice, Str, VarBox, useExampleSteps } from './parts'
import { ValueButtons } from './illustrations'

/* 2-3 · strings. A string is drawn as a train of characters: indexes are the car numbers
   above (and the negative ones below), slicing cuts between cars at numbered marks. */

/* step 0: quotes. One example at a time, with what to remember beside it. */
const quoteExamples = [
  {
    label: '따옴표 세 종류',
    lines: ['shop_name = "누리 카페"', "item_name = '아메리카노'", 'notice = """주문 내역을 확인하세요.', '환불은 아래에 표시됩니다."""', 'print(shop_name)', 'print(item_name)', 'print(notice)'],
    out: ['누리 카페', '아메리카노', '주문 내역을 확인하세요.', '환불은 아래에 표시됩니다.'],
    points: [['"누리 카페"', '큰따옴표'], ["'아메리카노'", '작은따옴표 · 같은 문자열'], ['"""…"""', '세 개짜리 · 여러 줄']],
    note: '따옴표는 시작과 끝 표시 · 출력에는 나오지 않음',
  },
  {
    label: '따옴표 안의 따옴표 · 줄 바꿈',
    lines: ['print("메뉴는 \'아메리카노\'입니다.")', 'print("누리 카페\\n주문 내역")'],
    out: ["메뉴는 '아메리카노'입니다.", '누리 카페', '주문 내역'],
    points: [["\"…'아메리카노'…\"", '안쪽은 바깥과 다른 따옴표'], ['\\n', '줄을 바꾸라는 표시']],
    note: '\\n 자리에서 다음 줄로 넘어감',
  },
] as const

function MakeScene() {
  const [pick, setPick] = useState(-1)
  const item = quoteExamples[Math.max(0, pick)]
  return <>
    <Choice label="예제 고르기" value={pick} onChange={setPick} options={quoteExamples.map((item, index) => ({ value: index, label: item.label }))} />
    <Flow label="따옴표로 문자열을 만들고 출력하는 예">
      <div className="flow-col wide grow">
        <Cell key={pick} n={pick >= 0 ? pick + 1 : undefined} lines={item.lines} out={pick >= 0 ? item.out : item.out.map(() => ' ')} on={pick >= 0} />
      </div>
      <Card title="기억할 것" icon="text" className="help-card">
        <dl className="anatomy">{item.points.map(([code, what]) => <div key={code}><dt><code>{code}</code></dt><dd>{what}</dd></div>)}</dl>
        <Note tone="info">{item.note}</Note>
      </Card>
    </Flow>
  </>
}

/* step 1: indexing the train 아메리카노. */
const menu = ['아', '메', '리', '카', '노']
const indexPicks = [
  { label: '[0]', code: 'item_name[0]', car: 0, out: '아' },
  { label: '[1]', code: 'item_name[1]', car: 1, out: '메' },
  { label: '[4]', code: 'item_name[4]', car: 4, out: '노' },
  { label: '[-1]', code: 'item_name[-1]', car: 4, out: '노' },
  { label: 'len()', code: 'len(item_name)', car: -1, out: '5' },
  { label: '[5]', code: 'item_name[5]', car: 5, error: 'IndexError: string index out of range' },
] as const

export function Train({ chars, lit, ghost }: { chars: readonly string[]; lit: (index: number) => boolean; ghost?: boolean }) {
  return <div className="train" aria-hidden="true">
    {chars.map((char, index) => <div key={index} className="train-car" data-on={lit(index)}>
      <small>{index}</small><span>{char}</span><small className="train-neg">{index - chars.length}</small>
    </div>)}
    {ghost && <div className="train-car train-missing" data-on><small>{chars.length}</small><span>✕</span><small className="train-neg">없음</small></div>}
  </div>
}

function IndexScene() {
  const [pick, setPick] = useState(-1)
  const item = indexPicks[Math.max(0, pick)]
  const error = 'error' in item
  return <>
    <Choice label="꺼낼 번호" value={pick} onChange={setPick} options={indexPicks.map((item, index) => ({ value: index, label: <code>{item.label}</code> }))} />
    <Flow label="문자열 기차에서 번호로 글자를 꺼내는 그림">
      <Card title='item_name = "아메리카노"' sub="위는 앞에서부터, 아래는 뒤에서부터 번호" icon="text" className="train-card">
        <Train chars={menu} lit={index => pick >= 0 && (item.car === -1 || index === item.car)} ghost={error} />
      </Card>
      <Arrow key={pick} on={pick >= 0} tone={error ? 'error' : 'result'} label="꺼내기" />
      <div className="flow-col wide">
        <Cell key={pick} n={pick >= 0 ? 3 : undefined} lines={[`print(${item.code})`]} out={pick < 0 ? [' '] : 'out' in item ? [item.out] : undefined}
          error={error ? [item.error] : undefined} errorMark={0} on={pick >= 0} />
      </div>
    </Flow>
    <Note tone={pick < 0 ? undefined : error ? 'warn' : 'good'}>
      {pick < 0 ? '번호를 골라 꺼낼 글자를 확인해 보세요.' : error ? '5글자의 마지막 번호는 4 · 5번 칸은 없음' : item.car === -1 ? '글자 수(길이)는 5' : `${item.car}번 칸 → ${item.out}`}
    </Note>
  </>
}

/* step 2: slicing a date between numbered cuts. */
const dates = ['2026-09-25', '2026-10-15', '2026-9-5'] as const
const ranges = [
  { code: '[0:4]', start: 0, end: 4 }, { code: '[5:7]', start: 5, end: 7 }, { code: '[8:10]', start: 8, end: 10 },
  { code: '[:4]', start: 0, end: 4 }, { code: '[5:]', start: 5, end: null }, { code: '[-2:]', start: -2, end: null },
] as const

function SliceScene() {
  const [date, setDate] = useState(0)
  const [pick, setPick] = useState(-1)
  const text = dates[date]
  const range = ranges[pick < 0 ? 1 : pick]
  const sliced = pick >= 0
  const from = Math.min(range.start < 0 ? text.length + range.start : range.start, text.length)
  const to = Math.min(range.end ?? text.length, text.length)
  const result = text.slice(from, to)
  const odd = date === 2 && (pick === 1 || pick === 2)
  const [why, setWhy] = useState(true)
  /* Where to split the string in two for the third reason: the start of the slice, or its end when it starts at 0. */
  const split = from > 0 ? from : to
  return <>
    <div className="choice-pair">
      <Choice label="날짜" value={date} onChange={setDate} options={dates.map((value, index) => ({ value: index, label: <code>"{value}"</code> }))} />
      <Choice label="자를 범위" value={pick} onChange={setPick} options={ranges.map((item, index) => ({ value: index, label: <code>{item.code}</code> }))} />
      <div className="chapter-switches"><button type="button" className="quiet" aria-pressed={why} onClick={() => setWhy(value => !value)}>왜 끝 번호 앞까지일까?</button></div>
    </div>
    <Flow label="글자 사이 칼집 번호로 문자열을 자르는 그림">
      <Card title={`today = "${text}"`} sub="위: 글자 사이 칼집 번호 · 아래: 글자의 인덱스" icon="calendar" className="train-card">
        <div className="cuts" aria-hidden="true">
          {[...text].map((char, index) => <span key={index} className="cut-pair">
            <span className="cut" data-on={sliced && (index === from || index === to)}><small>{index}</small></span>
            <span className="cut-char" data-on={sliced && index >= from && index < to}>{char}<small className="cut-index">[{index}]</small></span>
          </span>)}
          <span className="cut" data-on={sliced && (text.length === to || text.length === from)}><small>{text.length}</small></span>
        </div>
      </Card>
      <Arrow key={date + '-' + pick} on={sliced} tone="result" label="자르기" />
      <div className="flow-col wide">
        <Cell key={date + '-' + pick} n={sliced ? 4 : undefined} lines={[`today = "${text}"`, `print(today${range.code})`]} out={[sliced ? result || ' ' : ' ']} on={sliced} />
      </div>
    </Flow>
    <Note tone={!sliced ? undefined : odd || !result ? 'warn' : 'good'}>
      {!sliced ? '자를 범위를 골라 어느 글자가 남는지 확인해 보세요.' : result ? `${from}번 칼집과 ${to}번 칼집 사이 → "${result}"` : '두 칼집 사이에 글자가 없음 → 빈 문자열 ""'}{odd ? ' · 자리가 바뀌어 원하는 값이 아님' : ''}
    </Note>
    {sliced && why && <ol className="why-cut" aria-label="슬라이싱이 끝 번호 앞까지 자르는 이유">
      <li><b>번호는 글자 사이를 가리킴</b><span>{from}번과 {to}번 칼집 사이에는 <code>[{from}]</code>{to - from > 1 ? <>~<code>[{to - 1}]</code></> : ''} 글자만 있음. <code>[{to}]</code> 글자는 {to}번 칼집 오른쪽이라 빠짐</span></li>
      <li><b>글자 수 = 끝 − 시작</b><span><code>{to} - {from} = {to - from}</code>글자 · 세지 않아도 길이가 바로 나옴</span></li>
      <li><b>이어 자르면 딱 맞음</b><span><code>today[:{split}]</code> + <code>today[{split}:]</code> = <code>"{text.slice(0, split)}"</code> + <code>"{text.slice(split)}"</code> → 원래 날짜, 겹치거나 빠지는 글자 없음</span></li>
    </ol>}
  </>
}

/* step 3: an f-string is a form with blanks. */
function FormatScene() {
  const { beat, controls } = useExampleSteps(['값과 빈칸 짝짓기', '문장 출력'])
  const [qty, setQty] = useState(2)
  const [plain, setPlain] = useState(false)
  const sentence = plain ? '{item_name} {qty}잔 = {price * qty}원' : `아메리카노 ${qty}잔 = ${4500 * qty}원`
  return <>
    <div className="choice-pair">
      <Choice label="수량" value={qty} onChange={setQty} options={[{ value: 2, label: 'qty = 2' }, { value: 3, label: 'qty = 3' }]} />
      <div className="chapter-switches"><button type="button" className="quiet" aria-pressed={plain} onClick={() => setPlain(value => !value)}>{plain ? 'f 다시 붙이기' : 'f 빼 보기'}</button></div>
    </div>
    {controls}
    <div className="flow-stack" role="group" aria-label="f-string 양식의 빈칸에 값이 채워지는 흐름">
      <div className="flow-row-center">
        <VarBox name="item_name" value='"아메리카노"' kind="str" on={beat === 1} />
        <VarBox name="qty" value={String(qty)} kind="int" on={beat === 1} />
        <VarBox name="price" value="4500" kind="int" on={beat === 1} />
        <Arrow key={qty} on={beat === 1 && !plain} label="빈칸에" />
        <Card title="빈칸 채우기 양식" icon="text" tone="blue" on={beat === 0} className="form-card">
          <p className="form-line"><span className="form-f" data-off={plain}>{plain ? ' ' : 'f'}</span>"<span className="blank">{'{item_name}'}</span> <span className="blank">{'{qty}'}</span>잔 = <span className="blank">{'{price * qty}'}</span>원"</p>
          <Note tone={plain ? 'warn' : 'info'}>{plain ? 'f가 없으면 빈칸이 아니라 그냥 글자' : '따옴표 앞 f가 양식이라는 표시'}</Note>
        </Card>
      </div>
      <div className="flow-row-center">
        <Cell n={beat === 2 ? 5 : undefined} lines={[`print(${plain ? '' : 'f'}"{item_name} {qty}잔 = {price * qty}원")`, 'print(f"{today[5:7]}월 {today[8:10]}일 영수증")']} out={beat === 2 ? [sentence, '09월 25일 영수증'] : [' ', ' ']} on={beat === 2} />
        <Note tone={plain ? 'warn' : 'good'}>{plain ? '에러 없이 중괄호가 그대로 · 결과를 확인해야 함' : 'qty만 바꿔도 문구와 금액이 함께 바뀜'}</Note>
      </div>
    </div>
  </>
}

/* step 4: methods tidy a string one call at a time. */
const chains = {
  amount: { start: ' 10,000원 ', name: 'raw_amount', steps: [{ call: '.strip()', value: '10,000원', what: '앞뒤 공백 지우기' }, { call: '.replace(",", "")', value: '10000원', what: '쉼표 지우기' }, { call: '.replace("원", "")', value: '10000', what: '단위 지우기' }], result: 'amount_text', press: [0, 1, 1], finish: ["print(type(amount_text))", "<class 'str'>"] },
  email: { start: '   EunSeok@Gmail.COM ', name: 'raw', steps: [{ call: '.strip()', value: 'EunSeok@Gmail.COM', what: '앞뒤 공백 지우기' }, { call: '.lower()', value: 'eunseok@gmail.com', what: '영문 소문자로' }], result: 'clean_email', press: [0, 3], finish: ['print(f"가입 이메일: {clean_email}")', '가입 이메일: eunseok@gmail.com'] },
} as const

function MethodScene() {
  const [which, setWhich] = useState<'amount' | 'email'>('amount')
  return <>
    <Choice label="다듬을 값" value={which} onChange={setWhich} options={[{ value: 'amount', label: '금액 다듬기' }, { value: 'email', label: '이메일 다듬기 · 실습 4' }]} />
    <MethodChain key={which} which={which} />
  </>
}

function MethodChain({ which }: { which: keyof typeof chains }) {
  const chain = chains[which]
  const { beat, controls } = useExampleSteps(chain.steps.map(step => step.what))
  return <>
    {controls}
    <div className="flow-stack">
      <div className="flow-row-center match">
        <ValueButtons buttons={['strip()', 'replace()', 'split()', 'lower()']} pressed={beat === 0 ? -1 : chain.press[beat - 1]} screen={(beat === 0 ? chain.start : chain.steps[beat - 1].value).replaceAll(' ', '␣')} />
        <ol className="method-table" aria-label="메서드를 차례로 적용한 결과">
          <li data-on={beat === 0} data-done="true"><code className="mt-call">{chain.name}</code><span className="mt-what">처음 값</span><span className="mt-value"><Str text={chain.start} /></span></li>
          {chain.steps.map((step, index) => <li key={step.call} data-on={beat === index + 1} data-done={beat > index}>
            <code className="mt-call">{step.call}</code><span className="mt-what">{step.what}</span><span className="mt-value">{beat > index ? <Str text={step.value} /> : '…'}</span>
          </li>)}
        </ol>
      </div>
      <div className="flow-row-center">
        <Cell n={6} lines={[`${chain.result} = ${chain.name}${chain.steps.map(step => step.call).join('')}`, chain.finish[0]]} out={beat === chain.steps.length ? [chain.finish[1]] : [' ']} on={beat === chain.steps.length} />
      </div>
      <Note tone={which === 'amount' ? 'warn' : 'info'}>{which === 'amount' ? '모양은 숫자처럼 바뀌었지만 자료형은 그대로 str' : '점으로 이으면 왼쪽 결과에 다음 기능을 적용'}</Note>
      <div className="chip-row" aria-label="자주 쓰는 문자열 메서드">{[['strip()', '앞뒤 공백 정리'], ['replace(A, B)', 'A를 B로'], ['split("-")', '기준으로 나누기 → [\'2026\', \'09\', \'25\']'], ['lower() / upper()', '소문자 / 대문자']].map(([code, what]) =>
        <span key={code} className="chip method-chip"><code>{code}</code> {what}</span>)}</div>
    </div>
  </>
}

/* step 5: methods return a new string; the original stays as it was. */
function OriginalScene() {
  const [mode, setMode] = useState<'drop' | 'keep' | 'new' | ''>('')
  const cells = {
    drop: { lines: ['raw_amount = " 10,000원 "', 'raw_amount.strip()', 'print(raw_amount)'], out: [<Str key="a" text=" 10,000원 " quote={false} />], note: '공백이 그대로 · 다듬은 결과를 아무 데도 담지 않음', tone: 'warn' as const },
    keep: { lines: ['raw_amount = " 10,000원 "', 'trimmed_amount = raw_amount.strip()', 'print(raw_amount)', 'print(trimmed_amount)'], out: [<Str key="a" text=" 10,000원 " quote={false} />, '10,000원'], note: '원본과 결과를 다른 이름으로 보관', tone: 'good' as const },
    new: { lines: ['shop_name = "누리 카페"', 'shop_name = "우리" + shop_name[2:]', 'print(shop_name)'], out: ['우리 카페'], note: '일부만 고칠 수 없어 새 문자열을 만들어 다시 담음', tone: 'good' as const },
  }[mode || 'drop']
  return <>
    <Choice label="결과 다루기" value={mode} onChange={setMode} options={[{ value: 'drop', label: '변수에 담지 않기' }, { value: 'keep', label: '변수에 담기' }, { value: 'new', label: '새 문자열 만들기' }]} />
    <Flow label="메서드의 결과를 변수에 담을 때와 담지 않을 때">
      <div className="flow-col wide">
        <div className="nb-cell" data-on="true">
          <div className="nb-in"><span className="nb-count">{mode ? '[7]:' : '[ ]:'}</span><pre><code>{cells.lines.map((line, index) => <span key={index} className="code-row" data-mark={!!mode && index === 1}><span className="code-text">{line}</span></span>)}</code></pre></div>
          <pre className="nb-out">{mode ? cells.out.map((line, index) => <span key={index}>{line}{'\n'}</span>) : ' '}</pre>
        </div>
        <Note tone={mode ? cells.tone : undefined}>{mode ? cells.note : '다듬은 결과를 어디에 둘지 골라 보세요.'}</Note>
      </div>
      <Arrow key={mode} on={!!mode} tone="person" label="상자" />
      <div className="flow-col">
        {mode === 'new'
          ? <VarBox name="shop_name" value='"우리 카페"' old='"누리 카페"' kind="새 문자열로 재할당" on />
          : <>
            <VarBox name="raw_amount" value={<Str text=" 10,000원 " />} kind="원본 그대로" on={mode === 'drop'} />
            {mode === 'keep' ? <VarBox name="trimmed_amount" value='"10,000원"' kind="다듬은 결과" on /> : mode === 'drop' && <Note tone="warn">.strip()의 결과는 버려짐</Note>}
          </>}
        <Note>␣는 공백을 보이게 표시한 것</Note>
      </div>
    </Flow>
  </>
}

export function StringScene({ step }: { step: number }) {
  if (step === 0) return <MakeScene />
  if (step === 1) return <IndexScene />
  if (step === 2) return <SliceScene />
  if (step === 3) return <FormatScene />
  if (step === 4) return <MethodScene />
  return <OriginalScene />
}
