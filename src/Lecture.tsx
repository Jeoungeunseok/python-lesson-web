import { useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Icon } from './icons'
import { chapters, chapterActions, expenses, lessons, won } from './course'
import { ChapterFrame, type ChapterScene } from './IntroLesson'

const expenseQuestions = [
  ['기간', '어느 날부터 어느 날까지 계산할까요?'],
  ['분류', '어떤 내역을 식비에 포함할까요?'],
  ['환불', '환불 내역은 합계에서 뺄까요?'],
  ['누락', '금액이 비어 있으면 어떻게 할까요?'],
  ['출력', '합계를 화면에 보여줄까요, 파일로 저장할까요?'],
]

const aiPrompt = '지출 내역에서 식비 합계를 계산하고 싶어요. 코드를 쓰기 전에 어떤 자료가 필요하고 어떤 처리 규칙을 정해야 하는지 질문해 주세요. 처음 배우는 사람이 이해할 수 있게 설명해 주세요.'

export function LessonDetail({ label, children }: { label: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()
  return <>
    <button className="quiet" type="button" onClick={() => dialog.current?.showModal()}>{label}</button>
    <dialog className="lesson-dialog" ref={dialog} aria-labelledby={title}>
      <header><h2 id={title}>{label}</h2><form method="dialog"><button className="quiet">닫기</button></form></header>
      <div className="lesson-dialog-body">{children}</div>
    </dialog>
  </>
}

/* Timeline helpers: every moving part is a CSS animation with a delay, so the shared
   replay (remount) and pause (.intro-paused) controls apply to the whole scene. */
type Span = readonly [number, number]

function at(name: string, delay: number, duration: number, fill: 'both' | 'forwards' | 'backwards' | 'none' = 'both'): CSSProperties {
  return { animationName: name, animationDelay: delay + 'ms', animationDuration: duration + 'ms', animationFillMode: fill }
}

function during(name: string, spans: readonly Span[], fill: 'forwards' | 'none' = 'forwards'): CSSProperties {
  return {
    animationName: spans.map(() => name).join(', '),
    animationDelay: spans.map(([start]) => start + 'ms').join(', '),
    animationDuration: spans.map(([start, end]) => end - start + 'ms').join(', '),
    animationFillMode: fill,
  }
}

type CodeLine = { code: string; note?: string; spans?: readonly Span[]; hold?: number }

function CodePanel({ file, lines }: { file: string; lines: readonly CodeLine[] }) {
  return <figure className="code-panel">
    <figcaption><Icon name="terminal" size={15} />{file}</figcaption>
    <pre><code>{lines.map(({ code, note, spans, hold }, index) => <span key={index} className="code-line mv"
      style={hold !== undefined ? at('code-hold', hold, 400, 'forwards') : spans ? during('code-focus', spans) : undefined}>
      {code || ' '}{note && <span className="code-note">{'  # ' + note}</span>}
    </span>)}</code></pre>
  </figure>
}

const reviews = [
  { message: '배송이 빨랐어요.', label: '긍정' },
  { message: '포장이 찢어졌어요.', label: '부정' },
]

function Sentiment({ label, style }: { label: string; style?: CSSProperties }) {
  return <strong className="sentiment-tag mv" data-positive={label === '긍정'} style={style}>{label}</strong>
}

/* 0-2 · scene 1: read the file into a list, or show the except branch. */
function ReadReviews() {
  const [missing, setMissing] = useState(false)
  return <div className="py-scene">
    <div className="py-figure">
      <div className="lane-flow read-flow" data-missing={missing} key={String(missing)}>
        <div className="flow-box">
          <p className="flow-label"><Icon name="file" size={16} />reviews.txt</p>
          {missing
            ? <p className="flow-missing">파일 없음</p>
            : reviews.map(({ message }) => <span className="flow-row" key={message}><span className="flow-text">{message}</span></span>)}
        </div>
        <div className="flow-link" aria-hidden="true">
          <span className="flow-line" />
          {missing && <b className="flow-break mv" style={at('pop-in', 900, 300)}>✕</b>}
        </div>
        <div className="flow-box list-box">
          <p className="flow-label"><Icon name="list" size={16} />reviews</p>
          {missing
            ? <p className="flow-empty mv" style={at('fade-in', 1300, 300)}>[ ] 비어 있음</p>
            : reviews.map(({ message }, index) => <span className="flow-row" key={message}>
              <i className="slot-index">[{index}]</i>
              <span className="flow-text data-chip mv" style={at('chip-travel', 1300 + index * 900, 750)}>{message}</span>
            </span>)}
        </div>
      </div>
      <div className="py-footer">
        {missing
          ? <p key="alert" className="py-alert mv" role="status" style={at('pop-in', 1700, 350)}>안내: reviews.txt 파일을 찾을 수 없어요</p>
          : <p key="done" className="py-status mv" style={at('fade-in', 3000, 400)}>리스트에 문장 2개를 담았습니다.</p>}
        <button type="button" className="quiet" aria-pressed={missing} onClick={() => setMissing(value => !value)}>
          {missing ? '파일이 있을 때로 돌아가기' : '파일이 없을 때 보기'}
        </button>
      </div>
    </div>
    <CodePanel key={String(missing)} file="read_reviews.py" lines={[
      { code: 'reviews = []', spans: [[0, 600]] },
      { code: 'try:', spans: [[500, 1200]] },
      { code: '    with open("reviews.txt") as f:', spans: [[600, 1200]] },
      ...(missing
        ? ([
          { code: '        for line in f:' },
          { code: '            reviews.append(line.strip())' },
          { code: 'except FileNotFoundError:', hold: 1200 },
          { code: '    print("reviews.txt 파일을 찾을 수 없어요")', hold: 1600 },
        ] satisfies CodeLine[])
        : ([
          { code: '        for line in f:', spans: [[1200, 3000]] },
          { code: '            reviews.append(line.strip())', spans: [[1300, 2050], [2200, 2950]] },
          { code: 'except FileNotFoundError:' },
          { code: '    print("reviews.txt 파일을 찾을 수 없어요")' },
        ] satisfies CodeLine[])),
    ]} />
  </div>
}

/* 0-2 · scene 2: the loop hands one sentence at a time to the model. */
const loopStart = 900
const loopGap = 1600
function ClassifyReviews() {
  const turn = (index: number) => loopStart + index * loopGap
  return <div className="py-scene">
    <div className="py-figure">
      <ol className="loop-turns" aria-label="반복 순서">
        {reviews.map((_, index) => <li key={index} className="mv" style={at('turn-on', turn(index), 300)}><code>review = reviews[{index}]</code></li>)}
      </ol>
      <div className="classify-flow">
        <p className="flow-label classify-head">reviews</p>
        <div className="model-box mv" style={during('model-think', reviews.map((_, index) => [turn(index) + 500, turn(index) + 1150] as const))}>
          <Icon name="chip" size={24} /><strong>감정 모델</strong><small>예시 모듈</small>
        </div>
        <p className="flow-label classify-head result-head">결과</p>
        {reviews.map(({ message, label }, index) => <div className="classify-lane" key={message} style={{ gridRow: index + 2 }}>
          <span className="queue-cell">
            <span className="flow-text">{message}</span>
            <span className="flow-text data-chip send-ghost mv" aria-hidden="true" style={at('send-to-model', turn(index), 700, 'forwards')}>{message}</span>
          </span>
          <span className="result-cell">
            <span className="result-wire mv" aria-hidden="true" style={at('wire-draw', turn(index) + 1050, 250)} />
            <Sentiment label={label} style={at('tag-out', turn(index) + 1250, 350)} />
          </span>
        </div>)}
      </div>
      <p className="py-status role-note">판단은 모델이, 준비와 전달은 파이썬이 맡습니다.</p>
    </div>
    <CodePanel file="classify.py" lines={[
      { code: 'from sentiment import predict', note: '예시 모듈', spans: [[0, 500]] },
      { code: '' },
      { code: 'def classify(text):', spans: [[400, 850]] },
      { code: '    return predict(text)', note: '긍정 또는 부정', spans: reviews.map((_, index) => [turn(index) + 500, turn(index) + 1150] as const) },
      { code: '' },
      { code: 'for review in reviews:', spans: [[loopStart - 100, turn(1) + 1700]] },
      { code: '    label = classify(review)', spans: reviews.map((_, index) => [turn(index) + 150, turn(index) + 1250] as const) },
      { code: '    print(review, label)', spans: reviews.map((_, index) => [turn(index) + 1250, turn(index) + 1600] as const) },
    ]} />
  </div>
}

/* 0-2 · scene 3: label each pair with a dictionary, then write the rows to a file. */
const pairStart = 300
const pairGap = 1100
const saveStart = 2700
function SaveResults() {
  const pair = (index: number) => pairStart + index * pairGap
  const write = (index: number) => saveStart + 500 + index * 700
  return <div className="py-scene">
    <div className="py-figure">
      <div className="lane-flow save-flow">
        <div className="dict-stack">
          <p className="flow-label">results</p>
          {reviews.map(({ message, label }, index) => <div className="dict-card mv" key={message} style={at('card-glow', pair(index) + 350, 700)}>
            <span className="dict-brace" aria-hidden="true">{'{'}</span>
            <span className="dict-row"><b className="dict-key mv" style={at('key-in', pair(index) + 350, 350)}>"원문":</b><span className="flow-text mv" style={at('pair-left', pair(index), 400)}>{message}</span></span>
            <span className="dict-row"><b className="dict-key mv" style={at('key-in', pair(index) + 500, 350)}>"감정":</b><Sentiment label={label} style={at('pair-right', pair(index), 400)} /></span>
            <span className="dict-brace" aria-hidden="true">{'}'}</span>
          </div>)}
        </div>
        <div className="flow-link" aria-hidden="true">
          <span className="flow-line" />
          {reviews.map((_, index) => <span key={index} className="row-packet mv" style={at('packet-run', write(index) - 450, 450, 'none')}>{'{ }'}</span>)}
        </div>
        <div className="flow-box csv-box">
          <p className="flow-label"><Icon name="file" size={16} />result.csv</p>
          <table>
            <thead className="mv" style={at('row-write', saveStart + 350, 450)}><tr><th scope="col">원문</th><th scope="col">감정</th></tr></thead>
            <tbody>{reviews.map(({ message, label }, index) => <tr key={message} className="mv" style={at('row-write', write(index), 450)}><td>{message}</td><td>{label}</td></tr>)}</tbody>
          </table>
        </div>
      </div>
    </div>
    <CodePanel file="save_results.py" lines={[
      { code: 'import csv' },
      { code: 'results = []' },
      { code: 'for review in reviews:', spans: [[pairStart - 100, pair(1) + 900]] },
      { code: '    label = classify(review)', spans: reviews.map((_, index) => [pair(index), pair(index) + 400] as const) },
      { code: '    row = {"원문": review, "감정": label}', spans: reviews.map((_, index) => [pair(index) + 350, pair(index) + 850] as const) },
      { code: '    results.append(row)', spans: reviews.map((_, index) => [pair(index) + 800, pair(index) + 1050] as const) },
      { code: 'with open("result.csv", "w") as f:', spans: [[saveStart, saveStart + 500]] },
      { code: '    writer = csv.writer(f)', spans: [[saveStart + 150, saveStart + 500]] },
      { code: '    writer.writerow(["원문", "감정"])', spans: [[saveStart + 350, saveStart + 800]] },
      { code: '    for row in results:', spans: [[saveStart + 450, write(1) + 450]] },
      { code: '        writer.writerow(row.values())', spans: reviews.map((_, index) => [write(index) - 450, write(index) + 300] as const) },
    ]} />
  </div>
}

/* 0-3 · scene 1: the same file gives a different total under a different rule. */
function RuleGate() {
  const [foodOnly, setFoodOnly] = useState(true)
  const step = 900
  const start = 300
  const arrive = (index: number) => start + index * step + 850
  let running = 0
  const totals = expenses.flatMap(({ category, amount }, index) => {
    if (foodOnly && category !== '식비') return []
    running += amount
    return [{ at: arrive(index), value: running }]
  })
  const excluded = expenses.filter(({ category }) => foodOnly && category !== '식비').length
  return <div className="gate-scene">
    <div className="gate-flow" key={String(foodOnly)}>
      <p className="flow-label gate-head">지출 내역 예시</p>
      <div className="gate mv" style={during('gate-check', expenses.map((_, index) => [start + index * step + 300, start + index * step + 700] as const))}>
        <Icon name="fork" size={20} /><strong>규칙</strong><span>{foodOnly ? '식비만' : '전체 지출'}</span>
        {excluded > 0 && <small className="gate-out mv" style={at('fade-in', arrive(2) - 200, 300)}>제외 {excluded}건</small>}
      </div>
      <div className="sum-box">
        <p className="flow-label">{foodOnly ? '식비 합계' : '전체 합계'}</p>
        <strong className="sum-values">
          <span className="sum-value is-start mv" style={at('number-window', 0, totals[0].at, 'none')}>0원</span>
          {totals.map(({ at: time, value }, index) => index < totals.length - 1
            ? <span key={value} className="sum-value is-start mv" style={at('number-window', time, totals[index + 1].at - time, 'none')}>{won(value)}</span>
            : <span key={value} className="sum-value mv" style={at('fade-in', time, 300)}>{won(value)}</span>)}
        </strong>
      </div>
      {expenses.map(({ name, category, amount }, index) => {
        const passes = !foodOnly || category === '식비'
        return <div className="expense-cell" key={name} style={{ gridRow: index + 2 }}>
          <span className="expense-chip mv" data-out={!passes} style={passes ? undefined : at('row-out', start + index * step + 450, 300)}><strong>{name}</strong><small>{category}</small><b className="mv" style={passes ? undefined : at('row-out-text', start + index * step + 450, 300)}>{won(amount)}</b></span>
          <span className="expense-chip expense-ghost mv" aria-hidden="true" data-pass={passes}
            style={{ ...at(passes ? 'expense-pass' : 'expense-drop', start + index * step, 850, 'forwards'), '--i': index } as CSSProperties}>
            <strong>{name}</strong><small>{category}</small><b>{won(amount)}</b>
          </span>
        </div>
      })}
    </div>
    <div className="choice-row" role="group" aria-label="합계 규칙 고르기">
      <button type="button" className="option" aria-pressed={foodOnly} onClick={() => setFoodOnly(true)}>식비만 더하기</button>
      <button type="button" className="option" aria-pressed={!foodOnly} onClick={() => setFoodOnly(false)}>전체 지출 더하기</button>
    </div>
  </div>
}

/* 0-3 · scene 2: one row stops at every checkpoint that needs a decision. */
function RuleCheckpoints() {
  const arrive = (index: number) => 300 + index * 1000
  return <>
    <div className="checkpoints">
      <span className="checkpoint-track" aria-hidden="true"><span className="checkpoint-progress mv" /></span>
      <span className="checkpoint-chip flow-text data-chip mv" aria-hidden="true">점심 {won(9000)}</span>
      <ol>{expenseQuestions.map(([name, question], index) => <li key={name} className="mv" style={at('stop-on', arrive(index), 300)}>
        <span className="stop-mark" aria-hidden="true">
          <span className="stop-open mv" style={at('number-window', 0, arrive(index) + 700, 'none')}>?</span>
          <span className="stop-done mv" style={at('pop-in', arrive(index) + 700, 250)}><Icon name="check" size={14} /></span>
        </span>
        <strong>{name}</strong>
        <p>{question}</p>
      </li>)}</ol>
    </div>
    <div className="intro-resources"><LessonDetail label="AI와 함께 생각해 보기"><p>{aiPrompt}</p></LessonDetail></div>
  </>
}

/* 0-3 · scene 3: the unknown amount travels down the branch of the chosen rule. */
const rulesExample = [8000, 12000]
const recordedTotal = won(rulesExample.reduce((total, amount) => total + amount, 0))
const ruleMethods = [
  {
    name: '0원으로 처리',
    method: '8,000 + 12,000 + 0',
    result: '합계 ' + recordedTotal,
    arrival: '빈칸 → 0원',
    effect: '계산을 마칩니다. 실제 지출이 있었다면 합계가 작아질 수 있습니다.',
    use: '빈칸을 0원으로 취급하기로 이미 합의했다면 적용할 수 있습니다.',
  },
  {
    name: '누락 따로 표시',
    method: '입력된 금액만 합산',
    result: '확인된 합계 ' + recordedTotal,
    arrival: '확인 필요 1건',
    effect: '기록된 금액은 먼저 보여주고, 전체 합계는 아직 확정되지 않았음을 알립니다.',
    use: '지금까지 확인한 합계가 필요하고 누락 내역은 따로 확인할 수 있을 때 적절합니다.',
  },
  {
    name: '계산 보류',
    method: '누락 금액을 먼저 확인',
    result: '최종 합계 보류',
    arrival: '확인 후 계산',
    effect: '빠진 금액을 채운 뒤 계산합니다. 합계를 확정할 때까지 기다려야 합니다.',
    use: '최종 정산처럼 누락 없이 정확한 금액이 필요할 때 적절합니다.',
  },
]

function ExpenseRules() {
  const [selection, setSelection] = useState<number | null>(null)
  const rule = selection === null ? undefined : ruleMethods[selection]
  return <div className="rule-diagram">
    <div className="fork-inputs">
      {rulesExample.map(amount => <span className="flow-text" key={amount}>{won(amount)}</span>)}
      <span className="flow-text unknown-chip">?원</span>
    </div>
    <div className="rule-tracks" aria-hidden="true" key={selection ?? 'wait'}>
      {ruleMethods.map(({ name }, index) => <div key={name} className="rule-track" data-active={selection === index} />)}
      {selection === null
        ? <span className="unknown-token waiting mv" style={at('token-drop', 200, 600)}>?원</span>
        : <span className="unknown-token mv" data-route={selection} style={at('token-route', 0, 700)}>?원</span>}
    </div>
    <div className="rules-comparison">{ruleMethods.map(({ name, result, arrival }, index) => <div className="rules-case" data-selected={selection === index} key={name}>
      <button type="button" className="option" aria-pressed={selection === index} onClick={() => setSelection(index)}>{name}</button>
      <strong>{result}</strong>
      {selection === index && <span className="case-arrival mv" style={at('pop-in', 650, 300)}>
        {index === 2 && <Icon name="lock" size={14} />}{index === 1 && <span className="unknown-chip small">?원</span>}{arrival}
      </span>}
    </div>)}</div>
    <div className="rules-takeaway" role="status">{rule
      ? <><strong>{rule.method}</strong><p>{rule.effect} {rule.use}</p></>
      : <p>규칙을 골라 미입력 금액이 어느 갈래로 가는지 확인해 보세요.</p>}</div>
    <p className="rules-key">같은 {recordedTotal}이라도 최종 합계와 확인된 중간 합계는 뜻이 다릅니다.</p>
  </div>
}

const pythonScenes: readonly ChapterScene[] = [
  {
    title: '모델에 넣을 문장 준비하기', aim: '파일에서 읽어 리스트에 담기',
    paragraphs: ['파일에서 문장을 읽고 리스트에 담습니다. 파일을 열 수 없으면 예외 처리로 이유를 안내합니다.', '가운데의 ‘파일이 없을 때 보기’로 예외 처리 흐름을 확인해 보세요.'],
    takeaway: '모델에 전달할 입력을 준비하는 단계입니다.',
  },
  {
    title: '문장을 하나씩 분류하기', aim: '반복문과 함수로 모델에 전달하기',
    paragraphs: ['모듈에서 모델 도구를 불러오고 분류 작업을 함수로 묶습니다. 반복문으로 리스트의 문장을 하나씩 함수에 전달합니다.'],
    takeaway: '긍정·부정을 판단하는 일은 모델이 맡습니다.',
  },
  {
    title: '원문과 결과를 함께 저장하기', aim: '딕셔너리로 결과 정리하기',
    paragraphs: ['딕셔너리로 원문과 결과에 이름표를 붙입니다. 그래야 결과 파일을 열었을 때 어느 문장이 긍정이었는지 알 수 있습니다.'],
    takeaway: '지출 정리에서도 자료를 읽고, 처리하고, 결과를 저장합니다.',
  },
]

const expenseScenes: readonly ChapterScene[] = [
  {
    title: '먼저 결과를 정합니다', aim: '지출 정리 요청 구체화하기',
    paragraphs: ['매번 지출 파일을 열어 식비를 더하고 있습니다. AI에 합계를 요청하면, 어떤 자료와 규칙이 필요한지 물어볼 수 있습니다.', '가운데에서 규칙을 바꿔 합계가 어떻게 달라지는지 확인해 보세요.'],
    takeaway: '같은 파일도 어떤 규칙을 주느냐에 따라 결과가 달라집니다.',
  },
  {
    title: '판단이 필요한 규칙을 정합니다', aim: 'AI가 물어볼 다섯 가지 확인하기',
    paragraphs: ['계산 기간과 식비 범위를 정합니다. 환불과 빈칸을 어떻게 처리할지, 결과를 어디에 남길지도 선택합니다.'],
    takeaway: 'AI에게 각 선택의 영향을 설명해 달라고 할 수 있습니다.',
  },
  {
    title: '미입력 금액을 어떻게 처리할까요?', aim: '세 규칙의 결과 비교하기',
    paragraphs: ['0원은 금액이고, 미입력은 아직 모르는 상태입니다. 가운데에서 같은 자료에 세 규칙을 적용한 결과를 비교해 보세요.'],
    takeaway: '중간 집계와 최종 정산에 필요한 규칙은 다를 수 있습니다.',
  },
]

const mapScenes: readonly ChapterScene[] = [
  {
    title: '작은 계산부터 시작합니다', aim: '실행·변수·연산 이해하기',
    paragraphs: ['카페 주문 금액을 계산해 화면에 표시합니다. 수량과 가격을 변수에 담고 연산자로 계산합니다.'],
    takeaway: '강의 01에서는 파이썬을 실행하고 결과를 출력합니다.',
  },
  {
    title: '여러 건의 지출을 정리합니다', aim: '조건에 맞는 내역을 골라 반복 처리하기',
    paragraphs: ['여러 내역을 묶고, 식비인 항목만 골라 합산합니다. 같은 계산은 함수로 묶어 다시 씁니다.'],
    takeaway: '자료가 늘어나도 같은 규칙을 적용할 수 있습니다.',
  },
  {
    title: '파일을 다루고 오류에 대비합니다', aim: '파일 저장과 예외 대응까지 연결하기',
    paragraphs: ['파일로 자료를 읽고 결과를 저장합니다. 코드가 길어지면 역할별로 나누고, 파일이나 값에 문제가 생겼을 때 이유를 안내합니다.'],
    takeaway: '여기까지 익히면 AI 실습에서 입력 자료와 결과를 다룰 수 있습니다.',
  },
]

const mapGroups = [[0, 3], [3, 8], [8, 11]]

export function Lecture({ index, go }: { index: number; go: (index: number) => void }) {
  if (index === 1) return <ChapterFrame number={2} title={lessons[index].title} scenes={pythonScenes}
    stageTitles={['감정 분류 · 입력 준비', '감정 분류 · 모델 실행', '감정 분류 · 결과 정리']}
    renderScene={step => step === 0 ? <ReadReviews /> : step === 1 ? <ClassifyReviews /> : <SaveResults />}
    nextChapter={() => go(2)} />

  if (index === 2) return <ChapterFrame number={3} title={lessons[index].title} scenes={expenseScenes}
    stageTitles={['지출 내역을 식비 합계로', 'AI가 물어볼 수 있는 것', '같은 자료에 세 규칙 적용하기']}
    prompts={['이 폴더의 지출 내역을 모아서 식비 합계를 계산해 줘.', undefined, '식비 ' + won(rulesExample[0]) + '과 ' + won(rulesExample[1]) + ', 금액 미입력 1건']}
    renderScene={step => step === 0 ? <RuleGate /> : step === 1 ? <RuleCheckpoints /> : <ExpenseRules />}
    nextChapter={() => go(4)} />

  return <ChapterFrame number={4} title={lessons[index].title} scenes={mapScenes}
    stageTitles={['강의 01~03 · 계산과 출력', '강의 04~08 · 여러 건 처리', '강의 09~11 · 저장과 오류 대응']}
    renderScene={step => {
      const [start, end] = mapGroups[step]
      return <ol className="chapter-map-grid" start={start + 1} style={{ '--stops': end - start } as CSSProperties}>
        {chapters.slice(start, end).map((chapter, i) => <li key={chapter}><span className="map-stop" aria-hidden="true">{String(start + i + 1).padStart(2, '0')}</span><strong>{chapter}</strong><p>{chapterActions[start + i]}</p></li>)}
      </ol>
    }} />
}
