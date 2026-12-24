import { useState } from 'react'
import { ChapterFrame } from './IntroLesson'
import { FitScene } from './flow'
import { forScene, HelpList } from './help'
import { Choice } from './parts'
import { Rich } from './rich'
import { NotebookLink, type NotebookKey } from './notebooks'
import { ninthLecture } from './course'
import { chapterNineIntros } from './concept09'
import { FilePromptScene } from './askAi'
import { PickStage, StepStage, step } from './pictures02'
import { FileFlow, FilePicture, FileStage, type FileExample, type FileView } from './pictures09'
import { EXP, expPage, OFF, page, REFUND, reportText, rows, SNACK } from './files09'
import { deeper, fileScenes, stuck } from './scenes09'
import { WhyCard, type Why } from './whyCard'

/* Lecture 09 · 파일 (docs/chapters/chapter-09.md). Same frame as lectures 03 to 08: a concept demo
   opens every scene, the example is a picture that changes with each press, and the code of that
   press is the one-line caption under the picture. */

function ExampleScene({ examples, why }: { examples: readonly FileExample[]; why?: Why }) {
  const after = why && (() => <WhyCard why={why} />)
  if (examples.length === 1) return <StepStage steps={examples[0].beats} picture={beat => <FilePicture example={examples[0]} beat={beat} />} after={after} hold />
  return <PickStage label="예시 선택" initial={0} options={examples.map((example, value) => ({ value, label: /^[^가-힣]+$/.test(example.label) ? <code>{example.label}</code> : example.label }))}
    steps={pick => examples[pick].beats} picture={(pick, beat) => <FilePicture example={examples[pick]} beat={beat} />} after={after} hold />
}

/* 9-6 · practice guide: what each step asks, which tools it uses, what it shows at the end. */
const guide: readonly { name: string; question: string; tools: readonly string[]; result: string; note: string; view: FileView }[] = [
  { name: '저장·불러오기', question: '저장한 목록을 다시 읽으면 같은 합계일까요?', tools: ['json.dump() · json.load()', 'os.path.exists()', 'return'], result: '3건 · 24500 · 23000', note: '저장 함수와 불러오기 함수', view: { pages: [expPage(EXP)] } },
  { name: '다시 켜기', question: 'Restart하면 추가한 환불도 남아 있을까요?', tools: ['save_expenses()', 'Restart', 'load_expenses()'], result: '4건 · 19500 · 18000', note: '초기화 셀은 건너뜀', view: { wall: OFF, pages: [expPage([...EXP, REFUND])] } },
  { name: '보고서', question: '사람이 읽을 요약은 어디에 남길까요?', tools: ['강의 08의 집계 함수', 'f.write()', '\\n'], result: '선택한 식비: 2건 / 23000원', note: '원본은 JSON, 요약은 txt', view: { pages: [page('ch9_report.txt', reportText(EXP))] } },
  { name: '자료 바꾸기', question: '간식을 추가하고 저장하면 합계는 얼마일까요?', tools: ['append()', 'save_expenses()', 'load_expenses()'], result: '4건 · 27500 · 26000', note: '함수는 그대로', view: { wall: rows([...EXP, SNACK], { good: [3] }) } },
]

function PracticeGuide() {
  const [pick, setPick] = useState(0)
  const item = guide[pick]
  return <div className="operator-wide op-guide c5-guide c7-guide c9-guide">
    <p className="op-guide-data">누리 카페 14,000원 · 버스 1,500원 · 점심 9,000원</p>
    <Choice label="실습 단계 고르기" value={pick} onChange={setPick} center options={guide.map((part, index) => ({ value: index, label: <>{index + 1} {part.name}</> }))} />
    <div className="op-guide-panel" key={pick}>
      <div className="op-guide-ask">
        <span className="op-guide-tag">질문</span>
        <p>{item.question}</p>
        <span className="op-guide-tag">쓰는 도구</span>
        <ul aria-label="쓰는 도구">{item.tools.map(tool => <li key={tool}><code>{tool}</code></li>)}</ul>
      </div>
      <div className="op-guide-result">
        <span className="op-guide-tag">끝나면 보는 결과</span>
        <FileStage view={item.view} />
        <code className="op-guide-out">{item.result}</code>
        <small>{item.note}</small>
      </div>
    </div>
  </div>
}

/* 9-6 · lecture 09 at a glance and the next lecture */
export const flowSteps = [
  step('열고 쓰기', '⟦open(…, "w")⟧ · ⟦f.write()⟧ · ⟦f.close()⟧', '⟦memo.txt⟧', '"w"는 여는 순간 지움'),
  step('자동으로 닫기', '⟦with open(…) as f:⟧', 'f.closed: ⟦True⟧', '블록이 끝나면 닫힘'),
  step('읽어서 되돌리기', '⟦line.strip().split(",")⟧ · ⟦int(price)⟧', '⟦5000⟧', '읽은 것은 모두 글자'),
  step('이어 쓰고 확인하기', '⟦open(…, "a")⟧ · ⟦os.path.exists()⟧', '⟦한 줄 추가⟧ · ⟦True⟧'),
  step('통째로 저장하기', '⟦json.dump()⟧ · ⟦json.load()⟧', '⟦딕셔너리 그대로⟧', '숫자도 숫자로 돌아옴'),
  step('지출 기록 복원', '⟦load_expenses(EXPENSE_FILE)⟧', '⟦24500⟧ · ⟦23000⟧', 'Restart해도 같은 결과'),
  step('강의 10 예고', '⟦함수를 .py 파일에⟧', '⟦import로 꺼내 쓰기⟧', '정의를 복사하지 않음'),
]

const goals = [
  '`with open()`으로 파일을 열고 읽고 씁니다.',
  '`"w"`, `"a"`, `"r"`을 상황에 맞게 고릅니다.',
  '`json`으로 목록을 통째로 저장하고 되돌립니다.',
  '오늘의 결과물: 커널을 껐다 켜도 남는 지출 기록',
]

/* One practice notebook per chapter, offered on the chapter's first scene. */
const chapterNotebooks: readonly NotebookKey[] = ['fileWrite', 'fileWith', 'fileRead', 'fileAppend', 'fileJson', 'fileExpense']

export function Lecture09({ index, go }: { index: number; go: (index: number) => void }) {
  const scenes = fileScenes[index]
  const opening = index === 0 ? <section className="panel intro-goals">
    <h2>강의 전체 목표</h2>
    <ul>{goals.map(goal => <li key={goal}><Rich text={goal} /></li>)}</ul>
  </section> : undefined
  return <ChapterFrame lecture={9} lectureName="파일" number={index + 1} title={ninthLecture[index].title}
    scenes={scenes} stageTitles={scenes.map(scene => scene.label)} opening={opening}
    sceneIntros={chapterNineIntros(index, scenes)} manualScene={(_, intro) => !intro}
    nextChapter={index + 1 < ninthLecture.length ? () => go(index + 1) : undefined}
    help={at => {
      const exercise = scenes[at].exercise
      const blocked = forScene(stuck[index], at)
      const more = forScene(deeper[index], at)
      if (at !== 0 && !exercise && !blocked.length && !more.length) return undefined
      return <>
        {at === 0 && <NotebookLink notebook={chapterNotebooks[index]} note={index === 5 ? '이번에는 혼자서 씁니다. 막히면 9-1~9-5 노트북을 다시 봅니다. Restart한 뒤에는 기본 3건 셀을 건너뜁니다.' : '화면에서 예상한 결과를 노트북에 직접 써서 확인합니다. 셀을 실행한 뒤 만들어진 파일도 열어 봅니다.'} />}
        {index === 5 && at === 8 && <NotebookLink notebook="fileCafe" note="선택 활동입니다. 메뉴판은 통째로 저장하고 주문은 한 줄씩 쌓습니다." />}
        {exercise && <HelpList title="직접 확인하기" icon="notebook" items={exercise.map(({ question, steps }) => ({ q: question, steps }))} />}
        {blocked.length > 0 && <HelpList title="막혔을 때" items={blocked} />}
        {more.length > 0 && <HelpList title="한 걸음 더" icon="search" items={more} />}
      </>
    }}
    renderScene={at => {
      const scene = scenes[at]
      const key = `${index}-${at}`
      if (scene.picture === 'prompt') return <FitScene key={key} min={0.68}><FilePromptScene /></FitScene>
      return <FitScene key={key} min={0.68} probe>
        {scene.picture === 'guide' ? <PracticeGuide />
          : scene.picture === 'flow' ? <StepStage steps={flowSteps} picture={beat => <FileFlow beat={beat} />} hold />
          : <ExampleScene examples={scene.examples!} why={scene.why} />}
      </FitScene>
    }} />
}
