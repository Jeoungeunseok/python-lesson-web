import { useState, type ReactNode } from 'react'
import { ChapterFrame, type ChapterScene } from './IntroLesson'
import { Icon } from './icons'
import { Rich } from './rich'
import { Receipt } from './Receipt'
import { pathNames, Setup, troubleItems } from './Setup'
import { HelpList, forScene, type HelpItem } from './help'
import { NotebookLink } from './notebooks'
import { ErrorPromptScene } from './askAi'
import { firstLecture, type SetupPath } from './course'
import { Legend, MetricRow } from './iso'
import { Arrow, Binary, Bubble, Card, Cell, CodeWindow, FileDoc, FitScene, Flow, Note, PyLine, Terminal } from './flow'
import { useExampleSteps } from './parts'
import { chapterOneIntro } from './concept01'

/* 1-4 실행이 막혔을 때: 버전·환경 → 노트북과 커널·입력 자리, 출력 → 셀 실행 */
const runScenes: readonly (readonly number[])[] = [[0, 1], [0], [2]]
const runTrouble = (path: SetupPath): HelpItem[] => troubleItems(path).map((item, index) => ({ ...item, at: runScenes[index] }))

const language = [
  { label: '요청과 코드', title: '말로 한 요청을 실행 규칙으로 바꿔요', aim: '요청과 코드 연결하기', paragraphs: ['아메리카노 4,500원 두 잔과 카페라테 5,000원 한 잔을 더해 달라고 요청합니다.', '파이썬으로는 이렇게 씁니다. 실행하면 `14000`이 출력됩니다. ``print(4500 * 2 + 5000)``'], takeaway: '누가 실행해도 같은 주문이면 같은 합계가 나옵니다.' },
  { label: '통역', title: '사람과 컴퓨터 사이에 언어가 있어요', aim: '고급 언어와 저급 언어 구분하기', paragraphs: ['프로그래밍 언어로 사람이 이해할 수 있는 규칙을 적습니다. 컴퓨터는 궁극적으로 0과 1로 표현한 기계어 명령을 실행합니다.'], takeaway: '저급은 기계에 더 가깝다는 뜻입니다. 품질을 평가하는 말은 아닙니다.' },
  { label: '통역 방식', title: '번역본을 만들까, 동시통역을 할까', aim: '두 가지 실행 방식 비교하기', paragraphs: ['**컴파일** 방식은 책 한 권을 통째로 번역해 번역본(실행 파일)을 만든 뒤 실행합니다. 번역이 끝나야 결과를 볼 수 있지만, 번역본은 빠르게 다시 실행됩니다.', '**인터프리터** 방식은 동시통역사처럼 한 줄씩 통역해 바로 결과를 보여 줍니다. 파이썬이 이 방식이라 “이렇게 쓰면 어떻게 되지?”를 바로 확인할 수 있습니다.', '위 버튼으로 두 방식을 바꿔 보며 결과가 나오는 때를 비교해 보세요.'], takeaway: '1-3의 `Select Interpreter`, 1-4의 `Select Kernel`에서 고르는 것이 바로 이 통역사(파이썬)입니다.' },
] satisfies ChapterScene[]

const python = [
  { label: '탄생', title: '모두가 쓰기 쉬운 언어를 만들어요', aim: '파이썬의 탄생 알아보기', paragraphs: ['귀도 반 로섬이 1989년 말 개발을 시작했고 1991년에 처음 공개했습니다.', '이름은 코미디 프로그램 Monty Python’s Flying Circus에서 왔습니다. 뱀 로고는 나중에 쓰였습니다.'], takeaway: '많은 사람이 프로그래밍을 쓸 수 있게 한다는 목표를 기억하세요.' },
  { label: '읽히는 코드', title: '말하는 순서와 코드 읽는 순서가 비슷해요', aim: '조건 코드를 말로 읽기', paragraphs: ['아래 줄은 “만약 4가 [1, 2, 3, 4] 안에 있으면”이라고 읽힙니다. ``if 4 in [1, 2, 3, 4]:``'], takeaway: '조건을 확인하고, 참이면 그 안의 코드를 실행합니다.' },
  { label: '들여쓰기', title: '칸을 띄워 어느 조건에 속하는지 표시해요', aim: '들여쓰기의 역할 확인하기', paragraphs: ['책의 목차에서 하위 항목을 안쪽에 쓰듯, 파이썬은 조건에 속한 코드를 안쪽에 씁니다.', '들여쓰기가 빠지거나 필요 없는 곳에 들어가면 `IndentationError`가 날 수 있습니다.'], takeaway: '들여쓰기는 화면 모양이 아니라 문법입니다.' },
  { label: '공구함', title: '이미 만들어진 도구를 꺼내 씁니다', aim: '라이브러리의 용도 구분하기', paragraphs: ['웹, 데이터, 그래프, AI, 엑셀에 쓰는 도구가 있습니다. 작업에 따라 다른 언어나 도구도 함께 씁니다.', '서비스에서는 DB나 네트워크 대기가 더 클 수 있습니다. 무거운 계산은 C 등으로 만든 도구에 맡기고 파이썬이 작업을 지휘하기도 합니다.'], takeaway: '어떤 도구가 실제로 일을 맡는지부터 살펴보세요.' },
] satisfies ChapterScene[]

const run = [
  { label: '노트북과 커널', title: '셀은 연습장의 한 칸, 커널은 계산하는 파이썬', aim: '노트북 실행 환경 연결하기', paragraphs: ['노트북(`.ipynb`)은 칸이 나뉜 연습장입니다. 셀을 실행하면 바로 아래에 결과가 나오고 `[1]` 같은 숫자가 실행 순서를 알려 줍니다.'], takeaway: '저장 표시 ●가 남아 있으면 노트북을 저장하세요.' },
  { label: '입력 자리', title: '터미널과 노트북 셀에 넣는 것이 달라요', aim: '터미널과 코드 셀 구분하기', paragraphs: ['터미널은 안내데스크입니다. `python --version` 같은 버전 확인은 터미널에서, `print(3 + 7)` 같은 코드는 노트북 셀에서 실행합니다.'], takeaway: '셀에 `python --version`을 넣으면 `NameError`가 납니다.' },
  { label: '셀 실행', title: '셀은 위에서 아래로 실행해요', aim: '출력과 계산 결과 비교하기', paragraphs: ['`Shift + Enter`로 셀을 실행합니다. 셀은 마지막 줄의 값만 자동으로 보여 줍니다.', '`print("3 + 7")`은 글자를 그대로, `print(3 + 7)`은 계산 결과 `10`을 출력합니다.'], takeaway: '중간 값도 보고 싶다면 `print()`로 감쌉니다.' },
  { label: '첫 에러', title: '에러는 어디서 왜 멈췄는지 알려 줘요', aim: 'SyntaxError의 위치와 이유 읽기', paragraphs: ['택배 배송 조회처럼 오류의 종류, 이유, 줄 번호, 위치를 확인합니다.', '문법 오류가 있는 셀은 실행되기 전에 멈춥니다.'], takeaway: '맨 아래 오류 한 줄부터 읽어요.' },
  { label: '긴 에러 읽기', title: 'Traceback은 맨 아래부터 읽어요', aim: 'NameError가 난 위치 찾기', paragraphs: ['`NameError`는 실행하다가 모르는 이름을 만나면 발생합니다. 파이썬은 대문자와 소문자를 구분하므로 `Print`를 `print`로 고치면 됩니다.'], takeaway: '맨 아래 줄 → `line` 번호 → 위치 표시 순서로 확인하세요.' },
  { label: 'AI에게 물어보기', title: '무엇을 함께 보내야 AI가 정확히 답할까요?', aim: '코드·기대 결과·에러를 담아 질문하기', paragraphs: ['“에러가 났어요, 고쳐 주세요”만 보내면 AI는 코드도 에러도 모릅니다. 되묻거나 짐작으로 답할 수밖에 없습니다.', '가운데에서 실행한 코드, 기대한 결과, 에러 전문을 하나씩 넣어 보세요. 넣을수록 AI가 모르는 것이 줄고 답이 정확해집니다.'], takeaway: '질문에는 실행한 코드, 기대한 결과, 에러 전문 세 가지를 함께 붙입니다.' },
] satisfies ChapterScene[]

const receipt = [
  { label: '계산기', title: '파이썬을 계산기로 써 봐요', aim: '가격과 수량 계산하기', paragraphs: ['4,500원 두 잔과 5,000원 한 잔을 더합니다. 코드의 숫자에는 쉼표를 빼고(`4,500` → `4500`) 곱하기에 `*`를 씁니다.'], takeaway: '`4500 * 2 + 5000`의 값은 `14000`입니다.' },
  { label: '영수증 출력', title: '영수증을 줄마다 출력해요', aim: 'print로 글자와 계산 출력하기', paragraphs: ['`print`를 여러 줄 쓰면 영수증을 줄마다 출력합니다. 괄호 안에 쉼표로 이어 적은 값은 한 칸씩 띄어 출력합니다.'], takeaway: '글자는 따옴표 안에, 계산은 따옴표 밖에 둡니다.' },
  { label: '수량과 환불', title: '문구와 계산을 따로 바꿔 봐요', aim: '출력 문구와 처리 규칙 구분하기', paragraphs: ['합계를 예상한 뒤 실행하세요. 3잔으로 적는 문구와 실제 계산 수량을 따로 바꿔 보세요.', '수량은 계산에 쓰는 값이고, 환불을 빼는 것은 처리 규칙입니다.'], takeaway: '출력 문구만 바꿔도 합계는 그대로입니다. 실습 뒤 기본 주문으로 되돌려 저장하세요.' },
  { label: '에러 세 개', title: '세 가지 에러를 직접 구분해요', aim: '문법·이름·들여쓰기 오류 구분하기', paragraphs: ['예제의 줄을 읽고 오류 유형을 골라 보세요. 들여쓰기가 필요한데 비었을 때도, 필요 없는 곳에 들어갔을 때도 오류가 납니다.'], takeaway: '실행이 멈춘 줄과 에러 이름을 함께 확인하세요.' },
  { label: '셀 번호와 Restart', title: '셀 번호는 실행한 순서입니다', aim: '재시작 후 셀 번호 확인하기', paragraphs: ['같은 셀을 다시 실행해도 번호가 커집니다. `Restart` 뒤에는 첫 실행이 `[1]`입니다.'], takeaway: '수정한 노트북을 저장하며 강의 01을 마무리합니다.' },
] satisfies ChapterScene[]

/* 1-1 · step 0: a spoken request becomes one line of Python and then a printed result. */
function RequestScene() {
  const { beat, controls } = useExampleSteps(['파이썬 코드 보기', '실행 결과 보기'])
  return <>{controls}<Flow label="말로 한 요청이 파이썬 코드와 실행 결과로 이어지는 흐름">
    <Bubble who="사람의 요청" on={beat === 0} text="아메리카노 4,500원 2잔과 카페라테 5,000원 1잔, 합계를 구해 줘" />
    <Arrow on={beat === 1} tone="person" label="코드로" />
    <CodeWindow file="cafe.py" lines={[beat >= 1 ? 'print(4500 * 2 + 5000)' : '# 합계를 계산하는 코드']} on={beat === 1} mark={beat === 1 ? [0] : []} />
    <Arrow on={beat === 2} tone="result" label="실행" />
    <Card title="실행 결과" icon="terminal" tone="teal" on={beat >= 2} dim={beat < 2}>
      <span className="big-output">{beat >= 2 ? '14000' : '…'}</span>
    </Card>
  </Flow></>
}

/* 1-1 · step 1: people's words → a programming language → machine code, with the high/low scale under it. */
function TranslateScene() {
  const { beat, controls } = useExampleSteps(['파이썬 코드 보기', '기계어 모양 보기'])
  return <div className="flow-stack">
    {controls}
    <Flow label="사람의 말이 프로그래밍 언어를 거쳐 기계어가 되는 흐름">
      <Bubble who="사람의 말" on={beat === 0} text="“3 + 7 구해 줘”" />
      <Arrow on={beat === 1} tone="person" label="파이썬으로" />
      <div className="flow-col">
        <CodeWindow lines={[beat >= 1 ? 'print(3 + 7)' : '# 프로그래밍 언어']} on={beat === 1} />
        <Note tone="info">프로그래밍 언어 · 사람이 읽고 씀</Note>
      </div>
      <Arrow on={beat === 2} label="기계어로" />
      <Card title="기계어" sub="0과 1 · CPU가 실행" icon="binary" on={beat >= 2}>
        <Binary rows={beat >= 2 ? ['1100 0011', '0100 1010', '1011 0001'] : ['···· ····', '···· ····', '···· ····']} />
      </Card>
    </Flow>
    <div className="level-bar" aria-label="고급 언어와 저급 언어">
      <span><b>고급 언어</b> 사람 말에 가까움 · C, Java, <b>Python</b></span>
      <span><b>저급 언어</b> 기계어에 가까움 · 기계어, 어셈블리어</span>
    </div>
  </div>
}

const deeper = [
  { q: '파이썬도 번역을 하긴 하나요?', steps: ['실행 직전에 파일 전체를 훑어 **바이트코드**라는 중간 형태로 정리합니다.', '다만 C처럼 기계어 번역본을 남기지 않아서, 실행할 때마다 통역사(파이썬)가 필요합니다.'] },
  { q: '에러마다 멈추는 때가 왜 다른가요?', steps: ['문법이 틀리면 훑어보는 단계에서 걸려 한 줄도 실행되지 않습니다(`SyntaxError`).', '문법이 맞으면 실행을 시작하고, 모르는 이름을 만난 그 줄에서 멈춥니다(`NameError`).'] },
] as const

const program = ['print("1번째 줄")', 'print("2번째 줄")', 'print("3번째 줄")']
const printed = ['1번째 줄', '2번째 줄', '3번째 줄']

/* 1-1 · step 2: compile the whole book first, or interpret line by line.
   Compile: all lines are translated into a file, and only then do all results appear at once.
   Interpret: each line goes through the interpreter and its result appears right away. */
function CompileScene({ compiled }: { compiled: boolean }) {
  const { beat, controls } = useExampleSteps(compiled
    ? ['원고 확인', '전체 번역하기', '번역본 만들기', '번역본 실행']
    : ['첫 줄 실행', '두 번째 줄 실행', '세 번째 줄 실행'])
  if (compiled) return <>{controls}<Flow row label="컴파일 방식: 코드 전체를 번역본 파일로 만든 뒤 실행">
    <CodeWindow file="원고 · 3줄" lines={program} mark={beat >= 1 && beat <= 2 ? [0, 1, 2] : []} on={beat === 1} compact />
    <Arrow on={beat === 1 || beat === 2} label="통째로" />
    <Card title="컴파일러" sub="책 한 권을 번역" icon="book" tone="blue" on={beat === 2}>
      <span className="progress" data-full={beat >= 2}><i /></span>
      <small className="progress-label">{beat < 2 ? '번역 대기' : beat === 2 ? '번역 중…' : '번역 완료'}</small>
    </Card>
    <Arrow on={beat === 3} label="파일로" />
    <FileDoc name="번역본" sub="app.exe · 기계어" on={beat === 3} ghost={beat < 3}><Binary rows={['1011', '0110', '1100']} /></FileDoc>
    <Arrow on={beat === 4} tone="result" label="실행" />
    <Terminal title="실행 결과" on={beat >= 4} rows={beat >= 4 ? printed.map(text => ({ text, tone: 'out' as const, mark: beat === 4 })) : [{ text: '(번역이 끝나면', tone: 'out' }, { text: ' 한꺼번에 출력)', tone: 'out' }, { text: ' ' }]} />
  </Flow></>
  const line = Math.min(beat, 3)
  return <>{controls}<Flow row label="인터프리터 방식: 한 줄씩 통역하고 바로 결과 확인">
    <CodeWindow file="코드 · 3줄" lines={program} mark={beat >= 1 && beat <= 3 ? [beat - 1] : []} on={beat >= 1 && beat <= 3} compact />
    <Arrow key={beat + '-in'} on={beat >= 1 && beat <= 3} label="한 줄씩" />
    <Card title="인터프리터" sub="동시통역사 · 파이썬" icon="translate" tone="blue" on={beat >= 1 && beat <= 3}>
      <small className="progress-label">{beat >= 1 && beat <= 3 ? `${beat}번째 줄 통역 중` : beat === 0 ? '대기' : '번역본 파일 없음'}</small>
    </Card>
    <Arrow key={beat + '-out'} on={beat >= 1 && beat <= 3} tone="result" label="바로" />
    <Terminal title="실행 결과" on={beat >= 1} rows={[0, 1, 2].map(index => ({
      text: index < line ? printed[index] : index === 0 && !line ? '(실행 전)' : ' ', tone: 'out', mark: beat === index + 1,
    }))} />
  </Flow></>
}

function LanguageScene({ step }: { step: number }) {
  const [compiled, setCompiled] = useState(true)
  if (step === 0) return <RequestScene />
  if (step === 1) return <TranslateScene />
  return <>
    <div className="chapter-switches" role="group" aria-label="번역 방식 고르기">
      <button className="quiet" aria-pressed={compiled} onClick={() => setCompiled(true)}>컴파일 방식 (번역본)</button>
      <button className="quiet" aria-pressed={!compiled} onClick={() => setCompiled(false)}>인터프리터 방식 (동시통역)</button>
    </div>
    <MetricRow metrics={compiled
      ? [{ label: '결과가 나오는 때', value: '번역이 끝난 뒤 한꺼번에', icon: 'book' }, { label: '남는 것', value: '번역본 파일(app.exe)', icon: 'file', tone: 'info' }, { label: '이런 언어', value: 'C, C++, Go', icon: 'code' }]
      : [{ label: '결과가 나오는 때', value: '한 줄마다 바로', icon: 'translate', tone: 'good' }, { label: '남는 것', value: '없음 · 통역사가 계속 필요', icon: 'file' }, { label: '이런 언어', value: 'Python', icon: 'code', tone: 'info' }]} />
    <CompileScene key={String(compiled)} compiled={compiled} />
    <Legend items={[{ tone: 'data', label: '코드' }, { tone: 'result', label: '실행 결과' }]} />
  </>
}

/* 1-2 · step 0: a timeline instead of a box per year. */
const history = [
  { year: '1989년 말', title: '개발 시작', text: '네덜란드의 귀도 반 로섬이 만들기 시작', icon: 'calendar' },
  { year: '1991년', title: '처음 공개', text: '누구나 쓸 수 있게 세상에 공개', icon: 'flag' },
  { year: '이름', title: 'Monty Python', text: '뱀이 아니라 영국 코미디 프로그램에서', icon: 'chat' },
] as const

function BirthScene() {
  const { beat, controls } = useExampleSteps(['개발 시작 보기', '처음 공개 보기', '이름의 유래 보기', '만든 목적 보기'])
  return <div className="flow-stack">
    {controls}
    <ol className="timeline" aria-label="파이썬의 탄생">
      {history.map(({ year, title, text, icon }, index) => <li key={year} data-on={beat === index + 1} data-past={beat > index}>
        <span className="timeline-dot"><Icon name={icon} size={18} /></span>
        <span className="timeline-year">{year}</span>
        <strong>{title}</strong>
        <span>{text}</span>
      </li>)}
    </ol>
    <div className="motto" data-on={beat === 4}>
      <Icon name="user" size={20} />
      <p><b>모두를 위한 프로그래밍</b><span>Computer Programming for Everybody · 전문가가 아니어도 쓸 수 있는 언어</span></p>
    </div>
  </div>
}

/* 1-2 · step 1: read the code word by word, then watch `in` check the list. */
const reading = [
  { code: 'if', say: '만약' },
  { code: '4 in [1, 2, 3, 4]', say: '4가 [1, 2, 3, 4] 안에 있으면' },
  { code: 'print("4가 있습니다.")', say: '“4가 있습니다.”를 출력해라' },
] as const

function ReadScene() {
  const { beat, controls } = useExampleSteps(['if 읽기', '조건 읽기', 'print 읽기', '1 확인', '2 확인', '3 확인', '4 확인', '출력 확인'])
  const scan = beat - 4
  return <>{controls}<Flow label="if 문을 말로 읽고 리스트에서 4를 찾는 흐름">
    <Card title="코드를 말로 읽기" icon="chat" className="reading-card" on={beat > 0 && beat <= 3}>
      <dl className="reading">{reading.map(({ code, say }, index) => <div key={code} data-on={beat === index + 1}>
        <dt><code><PyLine code={code} /></code></dt><dd>{say}</dd>
      </div>)}</dl>
    </Card>
    <Arrow key={beat} on={scan >= 0 && scan <= 3} label="4 찾기" />
    <div className="flow-col">
      <div className="chip-row" aria-label="리스트 [1, 2, 3, 4]">{[1, 2, 3, 4].map((value, index) =>
        <span key={value} className="chip" data-on={scan === index} data-hit={value === 4 && scan >= 3}>{value}</span>)}</div>
      <Note tone={scan >= 3 ? 'good' : undefined}>{scan < 0 ? '리스트를 앞에서부터 확인' : scan < 3 ? `${scan + 1}은(는) 4가 아님` : '4를 찾음 → 조건이 참'}</Note>
      <Cell n={beat === 8 ? 1 : undefined} lines={['if 4 in [1, 2, 3, 4]:', '    print("4가 있습니다.")']}
        out={[beat === 8 ? '4가 있습니다.' : ' ']} on={beat === 8} focus={beat === 8 ? 'output' : undefined} />
    </div>
  </Flow></>
}

/* 1-2 · step 2: a table of contents and a code block share the same idea of indentation. */
function IndentScene({ wrong }: { wrong: boolean }) {
  const { beat, controls } = useExampleSteps(['코드 들여쓰기 확인', '실행 결과 보기'])
  return <>{controls}<Flow label="책 목차와 코드 들여쓰기 비교">
    <Card title="책의 목차" icon="book" on={beat === 0}>
      <ol className="toc">
        <li>1장. 준비</li><li className="toc-in" data-on={beat === 0}>1-1. 설치</li><li className="toc-in" data-on={beat === 0}>1-2. 실행</li><li>2장. 변수</li>
      </ol>
      <Note>안으로 들여 쓴 줄은 위 줄에 속함</Note>
    </Card>
    <Arrow on={beat === 1} label="같은 원리" />
    <div className="flow-col wide">
      <CodeWindow file="if 문" lines={['if 4 in [1, 2, 3, 4]:', (wrong ? '' : '    ') + 'print("4가 있습니다.")']} mark={beat >= 1 ? [1] : []} on={beat === 1 || (beat === 2 && !wrong)} />
      {wrong
        ? <Terminal title="실행 결과" on={beat === 2} rows={[{ text: beat === 2 ? "IndentationError: expected an indented block after 'if' statement on line 1" : '실행 대기', tone: 'error', mark: beat === 2 }]} />
        : <Note tone="good">{beat === 2 ? '조건이 참이므로 출력 · 4가 있습니다.' : '4칸 들여쓴 print는 if 조건이 맞을 때만 실행'}</Note>}
    </div>
  </Flow></>
}

/* 1-2 · step 3: Python conducts; the toolbox holds ready-made tools. */
const tools = [
  { job: '웹 서버(API) 만들기', libs: ['FastAPI', 'Django', 'Flask'], icon: 'globe' },
  { job: '데이터 분석', libs: ['pandas', 'NumPy'], icon: 'table' },
  { job: '그래프 그리기', libs: ['Matplotlib'], icon: 'chart' },
  { job: 'AI 모델 만들기', libs: ['PyTorch', 'scikit-learn'], icon: 'chip' },
  { job: '업무 자동화', libs: ['openpyxl'], icon: 'gear' },
] as const

function ToolScene() {
  const { beat, controls } = useExampleSteps(tools.map(({ job }) => job + ' 공구 보기'))
  return <>{controls}<Flow label="파이썬이 공구함의 라이브러리를 꺼내 쓰는 그림">
    <Card title="Python" sub="공구를 꺼내 지휘" icon="translate" tone="blue" logo="python" />
    <Arrow key={beat} on={beat > 0} label="꺼내 쓰기" />
    <div className="tool-grid">{tools.map(({ job, libs, icon }, index) => <Card key={job} title={job} icon={icon} tone="teal" on={beat === index + 1}>
      <div className="chip-row start" data-revealed={beat > index}>{libs.map(lib => <span key={lib} className="chip">{lib}</span>)}</div>
    </Card>)}</div>
  </Flow></>
}

function PythonScene({ step }: { step: number }) {
  const [wrong, setWrong] = useState(false)
  if (step === 0) return <BirthScene />
  if (step === 1) return <ReadScene />
  if (step === 3) return <ToolScene />
  return <>
    <div className="chapter-switches"><button className="quiet" aria-pressed={wrong} onClick={() => setWrong(value => !value)}>{wrong ? '바르게 들여쓰기' : '칸을 잘못 띄운 예시'}</button></div>
    <IndentScene key={String(wrong)} wrong={wrong} />
  </>
}

const kernelNames: Record<SetupPath, string> = { vscode: 'Python 3.13.x', anaconda: 'Python 3 (ipykernel)', colab: 'Python 3 · Colab' }
const kernelHelp: Record<SetupPath, string> = {
  vscode: '`python-class` 폴더에 `ch1_hello.ipynb`를 만듭니다. 오른쪽 위 `Select Kernel` → `Python Environments` → `Python 3.13.x`를 고릅니다. 목록에 없으면 `Select Another Kernel…`부터 누르고, `ipykernel` 설치 안내가 뜨면 `Install`을 누릅니다.',
  anaconda: 'Navigator에서 `python-class` 환경을 고른 뒤 Jupyter Notebook을 실행합니다. `New → Notebook`으로 만들 때 Python 커널을 고르고, 이름을 `ch1_hello.ipynb`로 바꿉니다. 열어 둔 노트북에서 바꿀 때는 `Kernel` 메뉴를 사용하세요.',
  colab: '오른쪽 위 `연결`(Connect)을 누르면 커널이 자동으로 붙습니다. 기본 CPU로 충분하며, Python 버전은 Colab이 제공하는 런타임을 따릅니다.',
}
const prompts: Record<SetupPath, string> = { vscode: 'PS C:\\python-class>', anaconda: '(python-class) C:\\Users\\me>', colab: '$' }

/* Notion 1-4: the NameError traceback as the notebook shows it. The buttons follow the reading order. */
const traceLines = ['NameError        Traceback (most recent call last)', 'Cell In[6], line 2', '      1 # 나의 첫 파이썬 프로그램', '----> 2 Print("안녕하세요")', '', "NameError: name 'Print' is not defined"]
const traceFocus = [5, 1, 3]
const syntaxLines = ['  Cell In[5], line 1', '    print("안녕하세요)', '          ^', 'SyntaxError: unterminated string literal (detected at line 1)']
const parcel = [
  { part: 'SyntaxError', role: '배송 상태', read: '무슨 종류? 문법 에러', line: 3 },
  { part: 'unterminated string literal', role: '사유', read: '왜? 문자열이 끝나지 않음 = 닫는 따옴표 없음', line: 3 },
  { part: 'Cell In[5], line 1', role: '멈춘 장소', read: '어디서? 5번째로 실행한 셀의 1번째 줄', line: 0 },
  { part: '^', role: '정확한 위치', read: '그 줄의 어디? 여는 따옴표부터 끝나지 않음', line: 2 },
] as const

function RunScene({ step, path }: { step: number; path: SetupPath }) {
  const [action, setAction] = useState(false)
  const [review, setReview] = useState(0)
  const { beat, controls } = useExampleSteps(step === 3
    ? ['에러 종류 보기', '멈춘 이유 보기', '줄 번호 찾기', '정확한 위치 보기']
    : step === 2 ? ['첫 번째 셀 실행', '두 번째 셀 실행'] : ['셀 실행', '결과 확인'])
  const kernel = kernelNames[path]
  if (step === 0) return <>{controls}<Flow label="노트북 셀을 실행하면 커널이 계산하고 결과가 셀 아래에 나오는 그림">
    <div className="flow-col wide">
      <Cell kernel={kernel} n={beat === 1 ? '*' : beat === 2 ? 1 : undefined} lines={['3 + 7']}
        out={[beat === 2 ? '10' : ' ']} on focus={(['input', 'kernel', 'output'] as const)[beat]} />
    </div>
    <Card title="커널 고르기" sub={pathNames[path]} icon="translate" className="help-card"><p className="help-text"><Rich text={kernelHelp[path]} /></p></Card>
  </Flow>
    <div className="cell-notes" data-phase={beat}>
      <Note tone="info">[1] 실행한 순서</Note><Note tone="good">결과는 셀 바로 아래</Note><Note>오른쪽 위 = 커널(통역사)</Note>
    </div>
  </>
  if (step === 1) return <>
    <div className="chapter-switches"><button className="quiet" aria-pressed={action} onClick={() => setAction(value => !value)}>{action ? '제자리에 넣기' : '버전 명령을 셀에 넣어 보기'}</button></div>
    <Flow label="터미널과 노트북 셀에 넣는 것 비교">
      <div className="flow-col wide">
        <Terminal title="터미널 · 안내데스크" on={!action} rows={path === 'colab'
          ? [{ text: 'Colab에서는 터미널 대신 셀만 사용합니다.', tone: 'out' }]
          : [{ prompt: prompts[path], text: 'python --version' }, { text: 'Python 3.13.x', tone: 'out' }]} />
        <Note>컴퓨터(운영체제)에게 하는 명령 · Mac은 <code className="inline-code keep">python3 --version</code></Note>
      </div>
      <div className="flow-col wide">
        <Cell n={1} lines={[action ? 'python --version' : 'print(3 + 7)']} out={action ? undefined : ['10']}
          error={action ? ['NameError: name \'python\' is not defined'] : undefined} on={action} focus={action ? 'error' : undefined} />
        <Note tone={action ? 'warn' : undefined}>{action ? '셀은 파이썬 코드만 알아들어요' : '파이썬 코드를 쓰는 연습장'}</Note>
      </div>
    </Flow>
  </>
  if (step === 2) return <>
    {controls}
    <Flow label="셀 실행 결과 비교">
      <div className="flow-col wide">
        <Cell n={beat >= 1 ? 1 : undefined} lines={['3 + 7', '10 * 2']} out={[beat >= 1 ? '20' : '?']}
          on={beat === 1} focus={beat === 1 ? 'output' : undefined} />
        <Note tone="info">셀은 마지막 줄의 값만 자동으로 보여 줌</Note>
      </div>
      <div className="flow-col wide">
        <Cell n={beat === 2 ? 2 : undefined} lines={['print("3 + 7")', 'print(3 + 7)']} out={beat === 2 ? ['3 + 7', '10'] : ['?', '?']}
          on={beat === 2} focus={beat === 2 ? 'output' : undefined} />
        <Note tone="info">따옴표가 있으면 글자, 없으면 계산</Note>
      </div>
    </Flow>
  </>
  if (step === 3) return <>{controls}<Flow row label="SyntaxError 메시지를 택배 배송 조회처럼 읽기">
    <div className="flow-col wide">
      <Cell n={5} lines={['print("안녕하세요)']} error={syntaxLines} errorMark={parcel[beat - 1]?.line} on={beat > 0} focus={beat > 0 ? 'error' : undefined} />
    </div>
    <Card title="택배 배송 조회로 읽기" icon="search" className="parcel-card">
      <dl className="parcel">{parcel.map(({ part, role, read }, index) => <div key={role} data-on={beat === index + 1}>
        <dt>{role}<code className="inline-code keep">{part}</code></dt><dd>{read}</dd>
      </div>)}</dl>
    </Card>
  </Flow></>
  return <Flow row label="Traceback을 맨 아래 줄부터 읽기">
    <div className="flow-col wide">
      <Cell n={6} lines={['# 나의 첫 파이썬 프로그램', 'Print("안녕하세요")']} error={traceLines} errorMark={traceFocus[review]} on focus="error" />
    </div>
    <Card title="읽는 순서" icon="search" className="parcel-card">
      <div className="order-buttons" role="group" aria-label="Traceback 읽는 순서">{['① 맨 아래 줄 · 결론', '② line 숫자 · 몇 번째 줄', '③ ----> · 문제가 된 줄'].map((label, index) =>
        <button className="quiet" aria-pressed={review === index} key={label} onClick={() => setReview(index)}>{label}</button>)}</div>
      <p className="help-text">위쪽 <code className="inline-code keep">Traceback</code> 머리말은 경로 안내라 처음엔 건너뛰어도 됩니다. <code className="inline-code keep">Print</code>를 <code className="inline-code keep">print</code>로 고치면 해결됩니다.</p>
    </Card>
  </Flow>
}

const errorKinds = ['SyntaxError', 'NameError', 'IndentationError']
const errorSamples = [['print("합계: 14000원)'], ['prnt("합계")'], ['print("합계")', '    print("끝")']]
const errorOutputs = [['SyntaxError: unterminated string literal (detected at line 1)'], ["NameError: name 'prnt' is not defined"], ['IndentationError: unexpected indent']]
const errorReasons = ['1번째 줄 · 닫는 따옴표가 없음', '1번째 줄 · 철자가 틀림 → print', '2번째 줄 · 들여쓸 이유가 없는 줄을 들여씀']

function ErrorQuiz() {
  const [answers, setAnswers] = useState<(string | undefined)[]>([])
  return <div className="error-quiz">{errorSamples.map((sample, index) => {
    const answer = answers[index]
    const right = answer === errorKinds[index]
    return <div key={index} className="flow-col wide">
      <Cell n={answer ? index + 1 : undefined} lines={sample} error={answer ? errorOutputs[index] : undefined}
        on={Boolean(answer)} focus={answer ? 'error' : undefined} />
      <label className="quiz-pick">셀 {index + 1}의 에러 종류 <select value={answer ?? ''} onChange={event => setAnswers(current => Object.assign([...current], { [index]: event.target.value }))}>
        <option value="">고르세요</option>{errorKinds.map(kind => <option key={kind}>{kind}</option>)}</select></label>
      {answer && <Note tone={right ? 'good' : 'warn'}>{right ? '맞았어요 · ' + errorReasons[index] : '맨 아래 줄의 에러 이름을 다시 보세요'}</Note>}
    </div>
  })}</div>
}

function RestartScene({ path }: { path: SetupPath }) {
  const [runs, setRuns] = useState(0)
  const [restarted, setRestarted] = useState(false)
  return <>
    <MetricRow metrics={[{ label: '셀 실행 번호', value: runs ? '[' + runs + ']' : '[ ]', icon: 'hash' }, { label: '커널', value: restarted && runs === 0 ? '새 통역사 · 앞의 일을 모름' : '실행 중', icon: 'translate', tone: restarted ? 'warn' : undefined }]} />
    <Flow label="셀을 실행할 때마다 번호가 커지고 Restart 후 1부터 다시 시작하는 그림">
      <div className="flow-col wide">
        <Cell kernel={kernelNames[path]} n={runs || undefined} lines={['4500 * 2 + 5000']} out={[runs ? '14000' : ' ']}
          on={runs > 0 || restarted} focus={restarted ? 'kernel' : runs > 0 ? 'output' : undefined} />
        <div className="chapter-switches center">
          <button className="primary" onClick={() => { setRuns(value => value + 1); setRestarted(false) }}>셀 실행 (Shift + Enter)</button>
          <button className="quiet" onClick={() => { setRuns(0); setRestarted(true) }}>Restart</button>
        </div>
        <Note><Rich text={path === 'colab' ? 'Colab에서는 `런타임` 메뉴의 `세션 다시 시작`을 사용합니다.' : path === 'anaconda' ? 'Jupyter Notebook에서는 `Kernel` 메뉴에서 `Restart`를 선택합니다.' : 'VS Code에서는 노트북 위쪽 도구 모음의 `Restart`를 누릅니다.'} /></Note>
      </div>
    </Flow>
  </>
}

export function Lecture01({ index, path, choosePath, go }: {
  index: number; path: SetupPath; choosePath: (path: SetupPath) => void; go: (index: number) => void
}) {
  if (index === 2) return <Setup path={path} choosePath={choosePath} nextChapter={() => go(3)} />
  const scenes = index === 0 ? language : index === 1 ? python : index === 3 ? run : receipt
  const opening = index === 0 ? <section className="panel intro-goals">
    <h2>강의 전체 목표</h2><ul>
      <li>프로그래밍 언어가 필요한 이유와 파이썬의 특징을 설명합니다.</li>
      <li>나에게 맞는 실행 환경을 준비하고 직접 실행합니다.</li>
      <li>터미널과 노트북 셀을 구분하고 실행 오류를 읽습니다.</li>
      <li>오늘의 결과물: 누리 카페 영수증 · 합계 14000 원</li>
    </ul>
  </section> : undefined
  /* The practice notebook is offered once, on the chapter's first scene. */
  const help = index === 3
    ? (step: number) => <>
      {step === 0 && <NotebookLink notebook="run" />}
      {forScene(runTrouble(path), step).length > 0 && <HelpList title="실행이 막혔을 때" items={forScene(runTrouble(path), step)} />}
    </>
    : index === 4
      ? (step: number) => step === 0 ? <NotebookLink notebook="receipt" note="이번에는 혼자서 합니다. 막히면 1-4 노트북을 다시 봅니다." /> : null
    : index === 0
      ? (step: number) => step === 2 ? <HelpList title="한 걸음 더" icon="search" items={deeper} /> : null
      : undefined

  return <ChapterFrame lecture={1} lectureName="파이썬 시작하기" number={index + 1} title={firstLecture[index].title}
    scenes={scenes} stageTitles={scenes.map(scene => scene.label)} opening={opening}
    sceneIntros={chapterOneIntro(index)}
    manualScene={(_, intro) => !intro}
    nextChapter={index < firstLecture.length - 1 ? () => go(index + 1) : undefined}
    help={help}
    renderScene={step => <FitScene key={index + '-' + step}>{(() => {
      if (index === 0) return <LanguageScene step={step} />
      if (index === 1) return <PythonScene step={step} />
      if (index === 3) return step === 5 ? <ErrorPromptScene /> : <RunScene key={step} step={step} path={path} />
      if (step === 3) return <ErrorQuiz />
      if (step === 4) return <RestartScene path={path} />
      return <Receipt key={step} step={step} />
    })()}</FitScene>} />
}
