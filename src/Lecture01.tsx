import { useState, type ReactNode } from 'react'
import { ChapterFrame, type ChapterScene } from './IntroLesson'
import { LessonDetail } from './Lecture'
import { Receipt } from './Receipt'
import { pathNames, Setup, Troubleshooting } from './Setup'
import { firstLecture, type SetupPath } from './course'
import { IsoScene, Legend, MetricRow, type BlockSpec, type SceneSpec, type Tone } from './iso'

const language = [
  { label: '요청과 코드', title: '말로 한 요청을 실행 규칙으로 바꿔요', aim: '요청과 코드 연결하기', paragraphs: ['아메리카노 4,500원 두 잔과 카페라테 5,000원 한 잔을 더해 달라고 요청합니다.', 'print(4500 * 2 + 5000)은 같은 규칙을 실행해 14000을 보여 줍니다.'], takeaway: '누가 실행해도 같은 주문이면 같은 합계가 나옵니다.' },
  { label: '통역', title: '사람과 컴퓨터 사이에 언어가 있어요', aim: '고급 언어와 저급 언어 구분하기', paragraphs: ['프로그래밍 언어로 사람이 이해할 수 있는 규칙을 적습니다. 컴퓨터는 궁극적으로 0과 1로 표현한 기계어 명령을 실행합니다.'], takeaway: '저급은 기계에 더 가깝다는 뜻입니다. 품질을 평가하는 말은 아닙니다.' },
  { label: '통역 방식', title: '통째로 번역할 수도, 실행하면서 처리할 수도 있어요', aim: '두 가지 실행 방식 비교하기', paragraphs: ['책을 통째로 번역하는 것은 컴파일을, 대화 중 통역하는 것은 인터프리터를 이해하는 데 도움이 됩니다.', '파이썬은 코드를 실행해 바로 결과를 확인할 수 있어요.'], takeaway: '설치할 때 인터프리터를 고르고, 노트북에서는 커널을 고릅니다.' },
] satisfies ChapterScene[]

const python = [
  { label: '탄생', title: '모두가 쓰기 쉬운 언어를 만들어요', aim: '파이썬의 탄생 알아보기', paragraphs: ['귀도 반 로섬이 1989년 말 개발을 시작했고 1991년에 처음 공개했습니다.', '이름은 코미디 프로그램 Monty Python’s Flying Circus에서 왔습니다. 뱀 로고는 나중에 쓰였습니다.'], takeaway: '많은 사람이 프로그래밍을 쓸 수 있게 한다는 목표를 기억하세요.' },
  { label: '읽히는 코드', title: '말하는 순서와 코드 읽는 순서가 비슷해요', aim: '조건 코드를 말로 읽기', paragraphs: ['if 4 in [1, 2, 3, 4]:를 “4가 이 목록에 들어 있으면”이라고 읽습니다.'], takeaway: '조건을 확인하고, 참이면 그 안의 코드를 실행합니다.' },
  { label: '들여쓰기', title: '칸을 띄워 어느 조건에 속하는지 표시해요', aim: '들여쓰기의 역할 확인하기', paragraphs: ['책의 목차에서 하위 항목을 안쪽에 쓰듯, 파이썬은 조건에 속한 코드를 안쪽에 씁니다.', '들여쓰기가 빠지거나 필요 없는 곳에 들어가면 IndentationError가 날 수 있습니다.'], takeaway: '들여쓰기는 화면 모양이 아니라 문법입니다.' },
  { label: '공구함', title: '이미 만들어진 도구를 꺼내 씁니다', aim: '라이브러리의 용도 구분하기', paragraphs: ['웹, 데이터, 그래프, AI, 엑셀에 쓰는 도구가 있습니다. 작업에 따라 다른 언어나 도구도 함께 씁니다.', '서비스에서는 DB나 네트워크 대기가 더 클 수 있습니다. 무거운 계산은 C 등으로 만든 도구에 맡기고 파이썬이 작업을 지휘하기도 합니다.'], takeaway: '어떤 도구가 실제로 일을 맡는지부터 살펴보세요.' },
] satisfies ChapterScene[]

const run = [
  { label: '노트북과 커널', title: '셀은 연습장의 한 칸, 커널은 계산하는 파이썬', aim: '노트북 실행 환경 연결하기', paragraphs: ['노트북(.ipynb)은 칸이 나뉜 연습장입니다. 셀을 실행하면 바로 아래에 결과가 나오고 [1] 같은 숫자가 실행 순서를 알려 줍니다.'], takeaway: '저장 표시 ●가 남아 있으면 노트북을 저장하세요.' },
  { label: '입력 자리', title: '터미널과 노트북 셀에 넣는 것이 달라요', aim: '터미널과 코드 셀 구분하기', paragraphs: ['터미널은 안내데스크입니다. 버전 확인은 터미널에서, 계산식이나 print는 노트북 코드 셀에서 실행합니다.'], takeaway: '셀에 python --version을 넣으면 일반적인 빈 커널에서 NameError가 납니다.' },
  { label: '셀 실행', title: '셀은 위에서 아래로 실행해요', aim: '출력과 계산 결과 비교하기', paragraphs: ['Shift + Enter로 셀을 실행합니다. 기본 노트북 설정에서는 마지막 줄의 식 값만 자동 표시됩니다.', '따옴표 속 3 + 7은 글자입니다. 따옴표 밖의 3 + 7은 계산합니다.'], takeaway: '중간 값도 보고 싶다면 print를 씁니다.' },
  { label: '첫 에러', title: '에러는 어디서 왜 멈췄는지 알려 줘요', aim: 'SyntaxError의 위치와 이유 읽기', paragraphs: ['택배 배송 조회처럼 오류의 종류, 이유, 줄 번호, 위치를 확인합니다.', '문법 오류가 있는 셀은 실행되기 전에 멈춥니다.'], takeaway: '맨 아래 오류 한 줄부터 읽어요.' },
  { label: '긴 에러 읽기', title: 'Traceback은 맨 아래부터 읽어요', aim: 'NameError가 난 위치 찾기', paragraphs: ['NameError는 실행하다가 정의되지 않은 이름을 만나면 발생합니다. 파이썬은 대문자와 소문자를 구분합니다.'], takeaway: '맨 아래 줄 → line 번호 → 위치 표시 순서로 확인하세요.' },
] satisfies ChapterScene[]

const receipt = [
  { label: '계산기', title: '파이썬을 계산기로 써 봐요', aim: '가격과 수량 계산하기', paragraphs: ['4,500원 두 잔과 5,000원 한 잔을 더합니다. 코드의 숫자에는 쉼표를 빼고 곱하기에 *를 씁니다.'], takeaway: '4500 * 2 + 5000의 값은 14000입니다.' },
  { label: '영수증 출력', title: '영수증을 줄마다 출력해요', aim: 'print로 글자와 계산 출력하기', paragraphs: ['print를 여러 줄 쓰면 영수증을 줄마다 출력합니다. 쉼표로 이어 적은 항목은 보통 공백 한 칸씩 띄어 출력합니다.'], takeaway: '글자는 따옴표 안에, 계산은 따옴표 밖에 둡니다.' },
  { label: '수량과 환불', title: '문구와 계산을 따로 바꿔 봐요', aim: '출력 문구와 처리 규칙 구분하기', paragraphs: ['합계를 예상한 뒤 실행하세요. 3잔으로 적는 문구와 실제 계산 수량을 따로 바꿔 보세요.', '수량은 계산에 쓰는 값이고, 환불을 빼는 것은 처리 규칙입니다.'], takeaway: '출력 문구만 바꿔도 합계는 그대로입니다. 실습 뒤 기본 주문으로 되돌려 저장하세요.' },
  { label: '에러 세 개', title: '세 가지 에러를 직접 구분해요', aim: '문법·이름·들여쓰기 오류 구분하기', paragraphs: ['예제의 줄을 읽고 오류 유형을 골라 보세요. 들여쓰기가 필요한데 비었을 때도, 필요 없는 곳에 들어갔을 때도 오류가 납니다.'], takeaway: '실행이 멈춘 줄과 에러 이름을 함께 확인하세요.' },
  { label: '셀 번호와 Restart', title: '셀 번호는 실행한 순서입니다', aim: '재시작 후 셀 번호 확인하기', paragraphs: ['같은 셀을 다시 실행해도 번호가 커집니다. Restart 뒤에는 첫 실행이 [1]입니다.'], takeaway: '수정한 노트북을 저장하며 강의 01을 마무리합니다.' },
] satisfies ChapterScene[]

type Station = readonly [id: string, label: string, tone: Tone, sub?: string]
function Diagram({ stations, step, steps, active, feedback = false, translation }: {
  stations: readonly Station[]; step: number; steps: number; active: readonly string[]; feedback?: boolean; translation?: 'whole' | 'line'
}) {
  function build(narrow: boolean): SceneSpec {
    const blocks: BlockSpec[] = stations.map(([id, label, tone, sub], index) => ({
      id, label, sub, tone, kind: id === 'result' ? 'file' : id === 'items' ? 'tray' : 'box', slots: id === 'items' ? 4 : undefined,
      x: narrow ? 0 : index * 4, y: narrow ? index * 4 : (index % 2) * 2,
      state: active.includes(id) ? 'active' : 'idle',
    }))
    const routes = blocks.slice(1).map((block, index) => ({ id: block.id, from: blocks[index].id, to: block.id, warn: feedback && index === 0 }))
    const packets: NonNullable<SceneSpec['packets']> = translation === 'whole'
      ? [{ route: routes[0].id, tone: 'data', cycle: 4, start: .1, end: 1.65 }, { route: routes[1].id, tone: 'result', cycle: 4, start: 2.2, end: 3.4 }]
      : translation === 'line'
        ? [0, 1.2].flatMap(start => [
          { route: routes[0].id, tone: 'data' as const, cycle: 3, start, end: start + .5 },
          { route: routes[1].id, tone: 'result' as const, cycle: 3, start: start + .5, end: start + 1 },
        ])
        : routes.map((route, index) => ({ route: route.id, tone: route.warn ? 'error' : index === routes.length - 1 ? 'result' : 'data', cycle: 4, start: index * .6, end: 1.6 + index * .6 }))
    return { blocks, routes, packets }
  }
  return <><IsoScene build={build} step={step} steps={steps} label="현재 학습 단계를 나타내는 흐름도" /><Legend items={[feedback ? { tone: 'error', label: '실행 오류' } : { tone: 'data', label: '입력과 처리' }, { tone: 'result', label: '실행 결과' }]} /></>
}

function Code({ children }: { children: ReactNode }) {
  return <pre className="chapter-code"><code>{children}</code></pre>
}

function LanguageScene({ step }: { step: number }) {
  const [compiled, setCompiled] = useState(true)
  const stations: readonly Station[] = step === 0 ? [['ask', '사람의 요청', 'indigo'], ['code', 'Python 코드', 'blue'], ['result', '실행 결과', 'teal', '14000']]
    : step === 1 ? [['ask', '사람의 말', 'indigo'], ['code', '프로그래밍 언어', 'blue', '고급 언어'], ['result', '기계어', 'teal', '0과 1 · 저급 언어']]
    : [['ask', compiled ? '원고 전체' : '입력 코드', 'indigo'], ['code', compiled ? '번역본 파일' : '인터프리터', 'blue'], ['result', compiled ? '번역 후 실행' : '실행 결과', 'teal']]
  return <>
    {step === 2 && <div className="chapter-switches"><button className="quiet" aria-pressed={compiled} onClick={() => setCompiled(true)}>컴파일 방식 보기</button><button className="quiet" aria-pressed={!compiled} onClick={() => setCompiled(false)}>인터프리터 방식 보기</button><LessonDetail label="한 걸음 더"><p>CPython은 코드를 바이트코드로 컴파일한 뒤 실행합니다. 셀의 문법이 틀리면 SyntaxError, 문법이 맞아도 실행 중에 모르는 이름을 만나면 NameError가 납니다.</p></LessonDetail></div>}
    <MetricRow metrics={[{ label: '처리 방식', value: step === 2 ? (compiled ? '번역한 뒤 실행' : '실행 환경에서 결과 확인') : '순서대로 실행' }]} />
    <Diagram stations={stations} step={step} steps={3} active={['code']} translation={step === 2 ? (compiled ? 'whole' : 'line') : undefined} />
    {step === 0 && <Code>{'print(4500 * 2 + 5000)\n14000'}</Code>}
  </>
}

const toolCases = [['웹', 'FastAPI · Django · Flask'], ['데이터', 'pandas · NumPy'], ['그래프', 'Matplotlib'], ['AI', 'PyTorch · scikit-learn'], ['업무 자동화', 'openpyxl']]

function PythonScene({ step }: { step: number }) {
  const [indentWrong, setIndentWrong] = useState(false)
  const wrong = step === 2 && indentWrong
  if (step === 3) {
    function build(narrow: boolean): SceneSpec {
      const blocks: BlockSpec[] = [{ id: 'python', x: 0, y: 0, tone: 'blue', label: 'Python', sub: '필요한 도구 호출', state: 'active' }]
      const positions = [[-4, -2], [1, -4], [4, -2], [4, 3], [-2, 4]]
      toolCases.forEach(([label, sub], index) => blocks.push({ id: label, x: narrow ? (index % 2) * 4 - 2 : positions[index][0], y: narrow ? Math.floor(index / 2) * 4 + 4 : positions[index][1], label, sub: narrow ? undefined : sub, tone: 'teal', kind: 'file' }))
      return { blocks, routes: toolCases.map(([label]) => ({ id: label, from: 'python', to: label })), packets: toolCases.map(([label], index) => ({ route: label, tone: 'data', cycle: 5, start: index * .6, end: index * .6 + 1.5 })) }
    }
    return <><IsoScene build={build} step={step} steps={4} label="파이썬을 둘러싼 라이브러리 공구함" /><dl className="tool-list">{toolCases.map(([name, tools]) => <div key={name}><dt>{name}</dt><dd>{tools}</dd></div>)}</dl></>
  }
  const stations: readonly Station[] = step === 0 ? [['start', '1989년 말', 'indigo', '개발 시작'], ['result', '1991년', 'teal', '처음 공개']]
    : step === 1 ? [['items', '리스트', 'slate', '1 · 2 · 3 · 4'], ['gate', 'if 검문소', 'blue', '4가 있나요?'], ['result', 'print', 'teal', '있어요']]
    : [['gate', 'if 조건', 'blue'], ['indent', wrong ? '들여쓰기 없음' : '4칸 들여쓰기', wrong ? 'amber' : 'blue'], ['result', wrong ? 'IndentationError' : 'print 실행', wrong ? 'amber' : 'teal']]
  return <>
    {step === 2 && <div className="chapter-switches"><button className="quiet" aria-pressed={indentWrong} onClick={() => setIndentWrong(value => !value)}>칸을 잘못 띄운 예시</button></div>}
    <Diagram stations={stations} step={step} steps={4} active={['gate', 'indent', 'start']} feedback={wrong} />
    {step > 0 && <Code>{'if 4 in [1, 2, 3, 4]:\n' + (wrong ? '' : '    ') + 'print("있어요")'}</Code>}
  </>
}

const kernelHelp: Record<SetupPath, string> = {
  vscode: 'VS Code에서 Create: New Jupyter Notebook으로 노트북을 만들고 python-class에 .ipynb로 저장합니다. Select Kernel에서 수업에 쓸 Python을 고릅니다. 목록에 없으면 Select Another Kernel… → Python Environments를 사용하세요. 요청이 나오면 ipykernel을 설치합니다.',
  anaconda: 'Navigator에서 python-class 환경을 고른 뒤 Jupyter Notebook을 실행합니다. 새 노트북을 만들 때 수업용 Python 커널을 고릅니다. 열어 둔 노트북에서 바꿀 때는 Kernel 메뉴의 커널 변경을 사용하세요.',
  colab: '오른쪽 위 연결(Connect)을 누릅니다. 런타임 → 런타임 유형 변경에서 기본 CPU를 사용합니다. Colab의 Python 버전은 제공되는 런타임을 따릅니다.',
}

function RunScene({ step, path }: { step: number; path: SetupPath }) {
  const [action, setAction] = useState(false)
  const [review, setReview] = useState(0)
  const stationGroups: readonly (readonly Station[])[] = [
    [['cell', '코드 셀', 'slate', '[1]'], ['kernel', 'Python 커널', 'blue', pathNames[path]], ['result', '셀 아래 결과', 'teal']],
    [['terminal', '터미널', 'indigo', '버전 확인'], ['cell', '노트북 셀', 'slate', 'Python 코드'], ['result', action ? 'NameError' : '계산 출력', action ? 'amber' : 'teal']],
    [['first', '3 + 7', 'slate'], ['second', '10 * 2', 'blue'], ['result', '결과', 'teal', '20']],
    [['source', '코드 셀', 'slate'], ['parser', '문법 확인', 'blue'], ['result', 'SyntaxError', 'amber', '실행 전 중단']],
    [['source', '실행 코드', 'slate'], ['line', '줄 번호', 'blue', 'line 2'], ['result', 'NameError', 'amber', 'total이 정의되지 않음']],
  ]
  const stations = stationGroups[step]
  return <>
    <MetricRow metrics={[{ label: '실행 경로', value: pathNames[path] }]} />
    <Diagram stations={stations} step={step} steps={5} active={['kernel', 'second', 'parser', 'line']} feedback={step > 2 || (step === 1 && action)} />
    {step === 0 && <p className="chapter-note">{kernelHelp[path]}</p>}
    {step === 1 && <div className="chapter-switches"><button className="quiet" aria-pressed={action} onClick={() => setAction(previous => !previous)}>버전 명령을 셀에 넣어 보기</button><Code>{action ? 'python --version\nNameError: name \'python\' is not defined' : '터미널: python --version (Mac: python3 --version)\n노트북 셀: print(3 + 7)'}</Code></div>}
    {step === 2 && <div className="chapter-switches"><button className="quiet" type="button" onClick={() => setAction(value => !value)}>{action ? '예상으로 돌아가기' : '예상 후 결과 보기'}</button><Code>{'3 + 7\n10 * 2\n' + (action ? '→ 20\nprint("3 + 7") → 3 + 7\nprint(3 + 7) → 10' : 'print("3 + 7")과 print(3 + 7)의 결과는?')}</Code></div>}
    {step === 3 && <Code>{'print("영수증"\n              ↑ 위치\nSyntaxError: 괄호가 닫히지 않았습니다 · 1번째 줄'}</Code>}
    {step === 4 && <><pre className="chapter-code"><code>{['NameError: name \'total\' is not defined', 'Cell In[1], line 2', '----> 2 print(total)'].map((line, i) => <span className={i === review ? 'trace-focus' : undefined} key={line}>{line}{'\n'}</span>)}</code></pre><div className="chapter-switches" aria-label="Traceback 읽는 순서">{['오류 이름·이유', '줄 번호', '위치 표시'].map((label, index) => <button className="quiet" aria-pressed={review === index} key={label} onClick={() => setReview(index)}>{label}</button>)}</div></>}
  </>
}

const errorKinds = ['SyntaxError', 'NameError', 'IndentationError']
const errorSamples = [`print("누리 카페"`, 'prnt("누리 카페")', 'print("누리 카페")\n    print("합계")']
function ErrorQuiz() {
  const [answers, setAnswers] = useState<(string | undefined)[]>([])
  return <div className="chapter-error-grid">{errorSamples.map((sample, index) => <div key={sample}>
    <Code>{sample}</Code><label>셀 {index + 1}의 오류 <select value={answers[index] ?? ''} onChange={event => setAnswers(current => Object.assign([...current], { [index]: event.target.value }))}><option value="">고르세요</option>{errorKinds.map(kind => <option key={kind}>{kind}</option>)}</select></label>
    {answers[index] && <p role="status">{answers[index] === errorKinds[index] ? `맞았어요. ${index === 2 ? 2 : 1}번째 줄입니다.` : '다시 살펴보세요.'}</p>}
  </div>)}</div>
}

function RestartScene({ path }: { path: SetupPath }) {
  const [runs, setRuns] = useState(0)
  return <>
    <MetricRow metrics={[{ label: '셀 실행 번호', value: runs ? '[' + runs + ']' : '[ ]' }]} />
    <Diagram stations={ [['cell', '첫 셀', 'slate'], ['kernel', '커널', 'blue'], ['result', '실행 번호', 'teal', runs ? '[' + runs + ']' : '[ ]']] } step={4} steps={5} active={['kernel']} />
    <div className="chapter-switches"><button className="primary" onClick={() => setRuns(value => value + 1)}>셀 실행</button><button className="quiet" onClick={() => setRuns(0)}>Restart</button></div>
    <p className="chapter-note">{path === 'colab' ? 'Colab에서는 런타임 메뉴의 세션 다시 시작을 사용합니다.' : path === 'anaconda' ? 'Jupyter Notebook에서는 Kernel 메뉴에서 Restart를 선택합니다.' : 'VS Code에서는 노트북 도구 모음의 Restart를 선택합니다.'}</p>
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
  const details = index === 3 ? (step: number) => <div className="chapter-switches"><Troubleshooting path={path} run />
    {step >= 3 && <LessonDetail label="AI에게 물어보기"><p>실행한 코드, 기대한 결과, 에러 전문을 함께 전달하세요.</p><Code>{'실행한 코드: prnt("안녕하세요")\n기대한 결과: 안녕하세요가 출력됩니다.\n에러 전문: 셀에 보이는 Traceback 전체를 붙입니다.'}</Code></LessonDetail>}
  </div> : undefined

  return <ChapterFrame lecture={1} lectureName="파이썬 시작하기" number={index + 1} title={firstLecture[index].title}
    scenes={scenes} stageTitles={scenes.map(scene => scene.label)} opening={opening}
    nextChapter={index < firstLecture.length - 1 ? () => go(index + 1) : undefined}
    details={details}
    renderScene={step => {
      if (index === 0) return <LanguageScene step={step} />
      if (index === 1) return <PythonScene step={step} />
      if (index === 3) return <RunScene key={step} step={step} path={path} />
      if (step === 3) return <>
        <Diagram stations={ [['cell', '코드 셀', 'slate'], ['check', '실행 확인', 'blue'], ['result', '오류 안내', 'amber']] } step={step} steps={5} active={['check']} feedback />
        <ErrorQuiz />
      </>
      if (step === 4) return <RestartScene path={path} />
      return <Receipt key={step} step={step} />
    }} />
}
