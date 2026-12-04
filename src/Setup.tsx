import { useState, type ReactNode } from 'react'
import { ChapterFrame, type ChapterScene } from './IntroLesson'
import { HelpList, type HelpItem } from './help'
import { NotebookLink } from './notebooks'
import { Arrow, brandUrl, Card, Cell, FitScene, Flow, Note, Terminal } from './flow'
import { useExampleSteps } from './parts'
import { chapterOneIntro } from './concept01'
import { Rich } from './rich'
import { firstLecture, setupPaths, type SetupPath } from './course'

export const pathNames: Record<SetupPath, string> = { vscode: 'VS Code', anaconda: 'Anaconda', colab: 'Colab' }

type SetupStep = {
  label: string
  title: string
  description: string
  takeaway: string
  steps: readonly string[]
  byOS?: readonly [readonly string[], readonly string[]]
  active: 'python' | 'editor' | 'notebook' | 'terminal'
  source?: readonly [string, string]
}

const setupContent: Record<SetupPath, readonly SetupStep[]> = {
  vscode: [
    { label: '설치할 것', title: '통역사와 작업실을 준비해요', description: 'Python은 통역사, VS Code는 작업실, Jupyter 확장은 셀을 실행하는 연습장입니다.', takeaway: '이 수업은 Python 3.13 기준이며, 이미 3.10 이상이면 이 강의 예제를 실행할 수 있어요.', steps: ['아래 경로 중 하나를 고르세요. 처음이라면 VS Code로 시작해도 좋아요.', 'Python, VS Code, Python·Jupyter 확장을 차례로 준비합니다.'], active: 'python' },
    { label: '터미널', title: '터미널에서 글자로 주문해요', description: '터미널은 명령을 적는 창입니다. 프롬프트는 입력할 차례라는 표시예요.', takeaway: '아래 명령은 노트북 셀이 아닌 터미널에서 입력합니다.', steps: [], byOS: [['시작 메뉴에서 PowerShell을 엽니다.', '아래 명령을 입력하고 Enter를 누릅니다. ``python --version``'], ['Spotlight에서 터미널을 엽니다.', '아래 명령을 입력하고 Enter를 누릅니다. ``python3 --version``']], active: 'terminal' },
    { label: 'Python 설치', title: 'Python 3.13을 설치해요', description: '컴퓨터에 파이썬 코드를 실행할 통역사를 준비합니다.', takeaway: '설치 후에는 터미널을 새로 열고 버전을 확인하세요.', steps: [], byOS: [['Python 3.13 버전의 개별 릴리스 페이지에서 PC에 맞는 Windows installer를 받습니다. 일반 Intel·AMD PC는 64-bit를 고릅니다.', 'Windows installer 첫 화면에서 `Add python.exe to PATH`를 체크하고 `Install Now`를 누릅니다.', '새 PowerShell에서 버전을 확인합니다. ``python --version`` 다른 버전이 나오면 Windows 런처로 3.13 설치 여부를 확인하세요. ``py -3.13 --version``'], ['공식 다운로드에서 3.13 계열 macOS 설치 파일(`.pkg`)을 받습니다.', '설치 파일을 열어 안내를 따라 설치합니다.', '새 터미널에서 버전을 확인합니다. ``python3 --version``']], active: 'python', source: ['Python 공식 다운로드', 'https://www.python.org/downloads/'] },
    { label: 'VS Code와 확장', title: '작업실에 연습장을 더해요', description: 'VS Code의 Python 확장과 Jupyter 확장을 설치합니다.', takeaway: '확장 이름이 비슷할 수 있으니 게시자가 Microsoft인지 확인하세요.', steps: ['운영체제에 맞는 VS Code를 내려받아 설치하고 엽니다.', '왼쪽 `Extensions`에서 `Python`과 `Jupyter`를 찾아 각각 `Install`을 누릅니다.'], active: 'editor', source: ['VS Code 다운로드', 'https://code.visualstudio.com/download'] },
    { label: '실습 폴더', title: '실습 파일을 한 폴더에 모아요', description: '영어로 쓰고 공백이 없는 `python-class` 폴더를 만듭니다.', takeaway: '폴더를 먼저 열면 노트북을 같은 위치에 보관하기 쉬워요.', steps: ['홈 폴더 또는 문서 폴더에 `python-class`를 만듭니다.', 'VS Code에서 `File → Open Folder`로 그 폴더를 엽니다.'], active: 'editor' },
    { label: '인터프리터 선택', title: '실행에 사용할 파이썬을 골라요', description: '`Select Interpreter`는 작업 폴더에서 쓸 파이썬을 정합니다. 노트북은 별도로 커널을 선택할 수 있어요.', takeaway: '다음 챕터에서는 노트북의 `Select Kernel`에서 실행 환경을 고릅니다.', steps: [], byOS: [['`Ctrl + Shift + P`로 명령 팔레트를 엽니다.', '`Python: Select Interpreter`에서 `Python 3.13`을 고릅니다. 이미 설치된 3.10 이상으로 수업을 따라가는 경우 그 버전을 고릅니다.'], ['`Cmd + Shift + P`로 명령 팔레트를 엽니다.', '`Python: Select Interpreter`에서 `Python 3.13`을 고릅니다. 이미 설치된 3.10 이상으로 수업을 따라가는 경우 그 버전을 고릅니다.']], active: 'notebook', source: ['VS Code 노트북 안내', 'https://code.visualstudio.com/docs/datascience/jupyter-notebooks'] },
  ],
  anaconda: [
    { label: '설치할 것', title: '통역사와 노트북 도구를 함께 준비해요', description: 'Anaconda는 Python과 노트북에 필요한 도구를 함께 설치하는 경로입니다.', takeaway: '이 경로에서는 VS Code를 따로 설치하지 않아도 됩니다.', steps: ['Anaconda Distribution을 내려받습니다.', '설치 후 Navigator에서 수업용 환경과 노트북을 준비합니다.'], active: 'python' },
    { label: '터미널', title: '명령을 넣을 자리를 알아봐요', description: '터미널은 프로그램에 글로 명령하는 자리입니다. 프롬프트 뒤에 명령을 적습니다.', takeaway: '설치가 끝난 뒤 conda 명령으로 준비 상태를 확인할 수 있어요.', steps: [], byOS: [['설치 후 시작 메뉴에서 Anaconda Prompt를 엽니다. 일반 PowerShell의 PATH를 바꿀 필요는 없어요.', '아래 명령으로 설치를 확인합니다. ``conda --version``'], ['설치 후 터미널을 엽니다.', '아래 명령으로 설치를 확인합니다. ``conda --version``']], active: 'terminal' },
    { label: 'Anaconda 설치', title: '내 컴퓨터에 맞는 설치 파일을 실행해요', description: '운영체제와 프로세서에 맞는 설치 파일을 고릅니다.', takeaway: '설치 후 Anaconda Navigator를 엽니다.', steps: [], byOS: [['Windows 11 24H2 이상인지, Intel·AMD 64비트(x86-64) PC인지 확인합니다. 이 요건에 맞지 않으면 VS Code 또는 Colab 경로를 선택하세요.', 'Anaconda Distribution의 Windows x86_64 `.exe`를 받아 열고 `Just Me`를 선택합니다.', '고급 옵션의 `Add Anaconda3 to my PATH environment variable`은 체크하지 않습니다.', '설치 후 시작 메뉴의 Anaconda Prompt에서 설치를 확인합니다. ``conda list``'], ['이 Mac에 관하여에서 칩과 macOS 버전을 확인합니다. 최신 Anaconda Distribution은 macOS 12.1 이상의 Apple Silicon Mac용입니다.', 'Apple Silicon은 arm64 `.pkg`를 받아 설치합니다. Intel Mac은 이 수업에서는 VS Code 또는 Colab을 선택하세요.']], active: 'python', source: ['Anaconda 지원 요건', 'https://www.anaconda.com/docs/getting-started/anaconda/system-requirements'] },
    { label: '수업용 환경', title: '수업용 환경을 만들어요', description: '환경은 이 수업에서 쓰는 Python과 도구를 한곳에 모아 둔 작업 공간입니다.', takeaway: '환경 이름 `python-class`와 뒤에서 만들 폴더 `python-class`는 서로 다른 대상입니다.', steps: ['Navigator에서 `Environments → Create`를 누릅니다.', '이름에 `python-class`를 적고 `Python 3.13`을 선택한 뒤 `Create`를 누릅니다.'], active: 'python', source: ['Anaconda 환경 안내', 'https://www.anaconda.com/docs/legacy/anaconda-navigator/tutorials/manage-environments'] },
    { label: '노트북 실행', title: '수업용 환경에서 노트북을 열어요', description: 'Navigator의 Home에서 수업용 환경을 지정한 뒤 Jupyter Notebook을 실행합니다.', takeaway: '브라우저가 열려도 계산은 내 컴퓨터의 Python이 합니다.', steps: ['`Home`의 환경 드롭다운에서 `python-class`를 선택합니다.', 'Jupyter Notebook 카드에서 `Install`이 보이면 설치한 뒤 `Launch`를 누릅니다. 카드 실행이 안 되면 해당 환경을 활성화한 터미널에서 실행할 수 있습니다. ``jupyter notebook``'], active: 'notebook' },
    { label: '폴더와 첫 노트북', title: '홈 폴더에 실습 폴더를 만들어요', description: 'Jupyter 파일 목록이 홈 폴더에서 열리면 화면 안에서 실습 폴더를 만들 수 있습니다.', takeaway: '만든 노트북은 `.ipynb` 파일입니다.', steps: ['Jupyter 파일 목록에서 `New`에 폴더 항목이 있으면 `New → New Folder`를 누릅니다. Notebook 7에서 폴더 아이콘(`New Folder`)이 보이면 그 버튼을 사용합니다. 둘 다 찾기 어렵다면 탐색기나 Finder에서 브라우저에 보이는 폴더를 열어 새 폴더를 만듭니다.', '폴더 이름을 `python-class`로 정하고 그 폴더를 엽니다.', '`New`에서 노트북을 만들고 커널 목록에서 수업용 Python을 고릅니다. 커널 표시는 `Python 3` 또는 `Python 3 (ipykernel)`처럼 다를 수 있습니다.'], active: 'notebook' },
  ],
  colab: [
    { label: '설치할 것', title: 'Google의 원격 컴퓨터로 실행해요', description: 'Colab은 브라우저에서 쓰는 노트북입니다.', takeaway: '내 컴퓨터에 Python이나 VS Code를 설치할 필요가 없어요.', steps: ['웹 브라우저와 인터넷 연결을 준비합니다.', '노트북을 저장할 Google 계정에 로그인합니다.'], active: 'python' },
    { label: 'Colab 접속', title: '브라우저에서 작업실을 열어요', description: 'Colab에 접속하고 계정에 로그인합니다.', takeaway: '다른 사람이 공유한 노트북은 사본을 만들어 편집할 수 있어요.', steps: ['Colab을 열고 Google 계정으로 로그인합니다.'], active: 'editor', source: ['Google Colab 열기', 'https://colab.research.google.com/'] },
    { label: '노트북 만들기', title: '노트북을 새로 만들거나 가져와요', description: '새 노트북을 만들거나 가지고 있는 `.ipynb` 파일을 업로드합니다.', takeaway: '수업용 노트북이 생기면 같은 방식으로 열 수 있어요.', steps: ['파일 메뉴에서 새 노트북을 선택합니다.', '기존 `.ipynb`를 올릴 때는 `파일 → 노트북 업로드`(Upload notebook)를 선택합니다.'], active: 'notebook' },
    { label: '실행 환경 연결', title: '노트북을 원격 컴퓨터에 연결해요', description: '연결 버튼을 누르면 코드가 실제로 실행될 런타임을 할당받습니다.', takeaway: '이 수업의 예제는 기본 CPU 환경으로 충분해요.', steps: ['오른쪽 위 연결 버튼을 누릅니다.', '연결이 끝난 뒤 코드 셀로 이동합니다.'], active: 'python' },
    { label: '첫 셀 실행', title: '한 줄을 보내고 응답을 확인해요', description: '셀을 실행하면 원격 컴퓨터에 코드가 전달되고 결과가 돌아옵니다.', takeaway: '첫 출력이 아래에 보이면 실행 환경이 연결된 상태입니다.', steps: ['코드 셀에 아래 코드를 입력합니다. ``print("안녕하세요")``', '셀 왼쪽 실행 버튼을 누르거나 `Shift + Enter`를 누릅니다.'], active: 'terminal' },
    { label: '저장과 실행 상태', title: '노트북과 런타임 상태를 구분해요', description: '노트북은 Drive에 저장할 수 있습니다. 실행 환경이 끊기면 변수와 임시 파일은 사라질 수 있습니다.', takeaway: '재연결 뒤에는 필요한 셀부터 다시 실행하세요.', steps: ['노트북 이름을 정하고 Drive에 저장된 위치를 확인합니다.', '다시 열었을 때 연결 상태를 확인합니다.'], active: 'notebook', source: ['Colab 도움말', 'https://research.google.com/colaboratory/faq.html'] },
  ],
}

/* What to check when installing or running does not work, per path (Notion 1-3·1-4 '설치·실행이 안 될 때'). */
export function troubleItems(path: SetupPath): HelpItem[] {
  return [
    { q: '버전이 나오지 않아요', steps: path === 'colab'
      ? ['오른쪽 위 `연결`로 실행 환경을 연결합니다.', '코드 셀에 아래 두 줄을 넣고 실행합니다. ``import sys`` ``print(sys.version)``']
      : path === 'anaconda'
        ? ['Windows는 Anaconda Prompt를, Mac은 Anaconda가 초기화된 터미널을 엽니다.', '수업용 환경을 켭니다. ``conda activate python-class``', '그 환경의 버전을 확인합니다. ``python --version``']
        : ['열려 있던 터미널을 닫고 새로 엽니다.', 'Windows는 아래 명령으로 확인합니다. ``python --version``', 'Mac은 아래 명령으로 확인합니다. ``python3 --version``'] },
    { q: '실행할 환경이 없어요', steps: path === 'vscode'
      ? ['`Extensions`에서 `Python`과 `Jupyter` 확장이 설치됐는지 확인합니다.', '노트북 오른쪽 위 `Select Kernel`을 누릅니다.', '원하는 환경이 없으면 `Select Another Kernel… → Python Environments`에서 찾습니다.']
      : path === 'anaconda'
        ? ['Navigator `Home`의 환경 목록에서 `python-class`를 선택합니다.', '그 환경에서 Jupyter Notebook을 실행합니다.']
        : ['오른쪽 위 `연결`을 누릅니다.', '오류가 나면 실행 환경에 다시 연결합니다.'] },
    { q: '출력이 보이지 않아요', steps: ['실행하려는 코드 셀을 클릭해 선택합니다.', '`Shift + Enter`를 누릅니다.', '셀 바로 아래에 나온 출력이나 오류를 확인합니다.'] },
  ]
}

/* Follow the instructions one at a time, with copyable commands. */
function Steps({ steps }: { steps: readonly string[] }): ReactNode {
  const { beat, controls } = useExampleSteps(steps.slice(1).map((_, index) => `설치 ${index + 2}단계 보기`))
  const item = steps[beat]
  if (!item) return null
  return <>
    <ol className="setup-steps" start={beat + 1}>
      <li aria-current="step"><span className="step-no" aria-hidden="true">{beat + 1}</span><div><Rich text={item} /></div></li>
    </ol>
    {steps.length > 1 && controls}
  </>
}

const commandOutput: Record<string, string> = {
  'python --version': 'Python 3.13.x',
  'python3 --version': 'Python 3.13.x',
  'py -3.13 --version': 'Python 3.13.x',
  'conda --version': 'conda (버전 번호)',
  'conda list': '(설치된 패키지 목록)',
  'jupyter notebook': '(브라우저에 노트북 화면이 열림)',
  'print("안녕하세요")': '안녕하세요',
}
const commandsIn = (steps: readonly string[]) => steps.flatMap(step => [...step.matchAll(/``([^`]+)``/g)].map(match => match[1]))
const promptFor = (path: SetupPath, mac: boolean) => mac ? '%' : path === 'anaconda' ? '(base) C:\\Users\\me>' : 'PS C:\\Users\\me>'

/* The workroom, the interpreter and the notebook, with a terminal or cell showing this step's command. */
function SetupPicture({ path, step, mac }: { path: SetupPath; step: SetupStep; mac: boolean }) {
  const active = step.active === 'terminal' && path === 'colab' ? 'notebook' : step.active
  const steps = step.byOS ? step.byOS[mac ? 1 : 0] : step.steps
  const commands = commandsIn(steps)
  const { beat, controls } = useExampleSteps(commands.map((_, index) => path === 'colab'
    ? '셀 실행' : commands.length === 1 ? '명령 실행' : `${index + 1}번째 명령 실행`))
  const output = (command: string, index: number) => index < beat ? commandOutput[command] ?? '' : ' '
  const editor = path === 'vscode' ? { title: 'VS Code', sub: '작업실 · 코드를 쓰는 곳', logo: 'vscode' } : path === 'anaconda' ? { title: 'Anaconda Navigator', sub: '환경과 도구 관리', logo: 'anaconda' } : { title: 'Google Colab', sub: '브라우저 속 작업실', logo: 'colab' }
  return <div className="setup-picture">
    {commands.length > 0 && controls}
    <Flow row label="작업실, 통역사, 연습장이 이어지는 개발 환경">
      <Card title={editor.title} sub={editor.sub} logo={editor.logo} icon="editor" on={active === 'editor'} dim={active === 'terminal'} />
      <Arrow key={beat + '-code'} on={active === 'editor' && beat > 0} label="코드" />
      <Card title={path === 'colab' ? 'Colab 런타임' : 'Python 3.13'} sub={path === 'colab' ? '원격 컴퓨터의 통역사' : '통역사 · 코드를 실행'} logo="python" icon="translate" tone="blue" on={active === 'python'} dim={active === 'terminal'} />
      <Arrow key={beat + '-run'} on={(active === 'python' || active === 'notebook') && beat > 0} tone="result" label="실행" />
      <Card title="노트북" sub=".ipynb 연습장" logo="jupyter" icon="notebook" tone="teal" on={active === 'notebook'} dim={active === 'terminal'} />
    </Flow>
    {path === 'colab'
      ? commands.length > 0 && <Cell n={beat || undefined} lines={commands} out={commands.map(output)}
        on focus={beat > 0 ? 'output' : 'input'} />
      : commands.length > 0
        ? <Terminal title={path === 'anaconda' && !mac ? 'Anaconda Prompt' : mac ? '터미널' : 'PowerShell'} on={active === 'terminal' || active === 'python'}
          rows={commands.flatMap((command, index) => [{ prompt: promptFor(path, mac), text: command, mark: beat === 0 && index === 0 },
            { text: output(command, index), tone: 'out' as const, mark: beat === index + 1 }])} />
        : null}
  </div>
}

export function Setup({ path, choosePath, nextChapter }: { path: SetupPath; choosePath: (path: SetupPath) => void; nextChapter: () => void }) {
  const content = setupContent[path]
  const scenes: ChapterScene[] = content.map(item => ({ label: item.label, title: item.title, aim: item.label + ' 확인하기', paragraphs: [item.description], takeaway: item.takeaway }))
  const [mac, setMac] = useState(() => typeof navigator !== 'undefined' && /Mac/i.test(navigator.platform || navigator.userAgent))
  return <ChapterFrame lecture={1} lectureName="파이썬 시작하기" title={firstLecture[2].title} number={3} scenes={scenes}
    stageTitles={content.map(item => item.label)} nextChapter={nextChapter}
    sceneIntros={chapterOneIntro(2)} manualScene={(_, intro) => !intro}
    help={step => step === content.length - 1 ? <NotebookLink notebook="setup" note="설치가 끝났다면 첫 노트북으로 버전과 연결을 확인합니다." /> : null}
    renderScene={step => <FitScene key={path + step + mac}>
      {step === 0 && <div className="chapter-switches" role="group" aria-label="설치 경로">
        {setupPaths.map(option => <button key={option} className="quiet path-button" type="button" aria-pressed={path === option} onClick={() => choosePath(option)}><img src={brandUrl(option)} alt="" />{pathNames[option]}</button>)}
      </div>}
      <SetupPicture path={path} step={content[step]} mac={mac} />
    </FitScene>}
    details={step => <section className="setup-instructions" aria-label="실제 설치 순서">
      <header className="setup-head">
        <p><span>{pathNames[path]}</span> 따라 하기</p>
        {content[step].byOS && <div className="os-tabs" role="group" aria-label="운영체제">
          <button type="button" aria-pressed={!mac} onClick={() => setMac(false)}>Windows</button>
          <button type="button" aria-pressed={mac} onClick={() => setMac(true)}>Mac</button>
        </div>}
      </header>
      <Steps key={`${path}-${step}-${mac}`} steps={content[step].byOS ? content[step].byOS[mac ? 1 : 0] : content[step].steps} />
      {content[step].source && <a className="text-link setup-source" href={content[step].source[1]} target="_blank" rel="noreferrer">{content[step].source[0]} ↗</a>}
      <HelpList title="설치가 막혔을 때" items={troubleItems(path)} />
    </section>}
  />
}
