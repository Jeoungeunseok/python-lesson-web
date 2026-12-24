import { useState } from 'react'
import { ChapterFrame } from './IntroLesson'
import { FitScene } from './flow'
import { forScene, HelpList } from './help'
import { Choice } from './parts'
import { Rich } from './rich'
import { NotebookLink, type NotebookKey } from './notebooks'
import { tenthLecture } from './course'
import { chapterTenIntros } from './concept10'
import { ModulePromptScene } from './askAi'
import { PickStage, StepStage, step } from './pictures02'
import { ModFlow, ModPicture, ModStage, type ModExample, type ModView } from './pictures10'
import { EXP, REFUND, SNACK } from './files09'
import { book, CALC, filePage, OFF, shelf, STORE } from './modules10'
import { deeper, modScenes, stuck } from './scenes10'
import { WhyCard, type Why } from './whyCard'

/* Lecture 10 · 모듈과 클래스 (docs/chapters/chapter-10.md). Same frame as lectures 03 to 09: a concept
   demo opens every scene, the example is a picture that changes with each press, and the code of that
   press is the one-line caption under the picture. */

function ExampleScene({ examples, why }: { examples: readonly ModExample[]; why?: Why }) {
  const after = why && (() => <WhyCard why={why} />)
  if (examples.length === 1) return <StepStage steps={examples[0].beats} picture={beat => <ModPicture example={examples[0]} beat={beat} />} after={after} hold />
  return <PickStage label="예시 선택" initial={0} options={examples.map((example, value) => ({ value, label: /^[^가-힣]+$/.test(example.label) ? <code>{example.label}</code> : example.label }))}
    steps={pick => examples[pick].beats} picture={(pick, beat) => <ModPicture example={examples[pick]} beat={beat} />} after={after} hold />
}

/* 10-6 · practice guide: what each step asks, which tools it uses, what it shows at the end. */
const guide: readonly { name: string; question: string; tools: readonly string[]; result: string; note: string; view: ModView }[] = [
  { name: '모듈 두 개', question: '함수를 파일로 옮겨도 합계가 같을까요?', tools: ['%%writefile', 'from … import …'], result: '24500 · 23000', note: '계산과 저장을 나눔', view: { shelf: shelf(CALC, STORE) } },
  { name: '사람별 장부', question: '서연이 간식을 사면 민수의 합계도 늘어날까요?', tools: ['class ExpenseBook', 'self.records', 'add() · total()'], result: '민수 24500 · 서연 3000', note: '장부마다 목록이 따로', view: { items: [book('book1', '김민수', EXP), book('book2', '이서연', [SNACK])] } },
  { name: '다시 켜기', question: 'Restart하면 무엇을 다시 준비해야 할까요?', tools: ['save() · load()', 'Restart', '클래스 정의'], result: '4건 · 19500 · 18000', note: '틀은 코드에서, 기록은 파일에서', view: { bench: OFF, pages: [filePage([...EXP, REFUND])] } },
  { name: '자료 바꾸기', question: '큰 금액을 세는 기능만 더하려면?', tools: ['새 장부로 다시 읽기', 'class ReviewBook', 'large_count()'], result: '27500 · 1건 → 2건 → 0건', note: '있는 기능은 다시 적지 않음', view: { items: [book('check', '김민수', [...EXP, SNACK], { good: [3] })] } },
]

function PracticeGuide() {
  const [pick, setPick] = useState(0)
  const item = guide[pick]
  return <div className="operator-wide op-guide c5-guide c7-guide c9-guide c10-guide">
    <p className="op-guide-data">민수: 누리 카페 14,000원 · 버스 1,500원 · 점심 9,000원 / 서연: 간식 3,000원</p>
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
        <ModStage view={item.view} />
        <code className="op-guide-out">{item.result}</code>
        <small>{item.note}</small>
      </div>
    </div>
  </div>
}

/* 10-6 · lecture 10 at a glance and the next lecture */
export const flowSteps = [
  step('상자 가져오기', '⟦import random⟧ · ⟦from random import choice⟧', '⟦random.choice()⟧ · ⟦choice()⟧', '상자째 · 한 장만'),
  step('내 상자 만들기', '⟦%%writefile cafe_tools.py⟧', '⟦import cafe_tools⟧', '고친 뒤에는 Restart'),
  step('틀 만들기', '⟦class Drink:⟧ · ⟦Drink("아메리카노", 4500)⟧', '⟦d1.name⟧ · ⟦d1.price⟧', '속성은 저마다 따로'),
  step('일 시키기', '⟦americano.label()⟧', '⟦아메리카노 4500원⟧', '점 앞이 self로'),
  step('물려받기', '⟦class SignatureDrink(Drink):⟧', '⟦label()⟧ · ⟦badge()⟧', '부모 → 자식'),
  step('사람별 장부', '⟦book1.total()⟧ · ⟦book1.category_total()⟧', '⟦24500⟧ · ⟦23000⟧', '자리가 바뀌어도 같은 값'),
  step('강의 11 예고', '⟦깨진 파일 → 멈춤⟧', '⟦try · except⟧', '알리고 이어 가기'),
]

const goals = [
  '`import`의 세 모양으로 모듈을 가져옵니다.',
  '내 함수를 `.py` 파일로 옮겨 다시 씁니다.',
  '`class`로 틀을 만들고 상속으로 기능을 더합니다.',
  '오늘의 결과물: 사람마다 따로 쓰는 지출 장부',
]

/* One practice notebook per chapter, offered on the chapter's first scene. */
const chapterNotebooks: readonly NotebookKey[] = ['modImport', 'modMine', 'modClass', 'modMethod', 'modInherit', 'modExpense']

export function Lecture10({ index, go }: { index: number; go: (index: number) => void }) {
  const scenes = modScenes[index]
  const opening = index === 0 ? <section className="panel intro-goals">
    <h2>강의 전체 목표</h2>
    <ul>{goals.map(goal => <li key={goal}><Rich text={goal} /></li>)}</ul>
  </section> : undefined
  return <ChapterFrame lecture={10} lectureName="모듈과 클래스" number={index + 1} title={tenthLecture[index].title}
    scenes={scenes} stageTitles={scenes.map(scene => scene.label)} opening={opening}
    sceneIntros={chapterTenIntros(index, scenes)} manualScene={(_, intro) => !intro}
    nextChapter={index + 1 < tenthLecture.length ? () => go(index + 1) : undefined}
    help={at => {
      const exercise = scenes[at].exercise
      const blocked = forScene(stuck[index], at)
      const more = forScene(deeper[index], at)
      if (at !== 0 && !exercise && !blocked.length && !more.length) return undefined
      return <>
        {at === 0 && <NotebookLink notebook={chapterNotebooks[index]} note={index === 5 ? '이번에는 혼자서 씁니다. 막히면 10-1~10-5 노트북을 다시 봅니다. Restart한 뒤에는 기본 3건 셀과 환불 셀을 건너뜁니다.' : index === 1 ? '화면에서 예상한 결과를 노트북에 직접 써서 확인합니다. 만들어진 .py 파일도 열어 봅니다.' : '화면에서 예상한 결과를 노트북에 직접 써서 확인합니다.'} />}
        {index === 5 && at === 8 && <NotebookLink notebook="modCafe" note="선택 활동입니다. 테이블마다 주문서를 만들고 장부 하나에 결제를 남깁니다." />}
        {exercise && <HelpList title="직접 확인하기" icon="notebook" items={exercise.map(({ question, steps }) => ({ q: question, steps }))} />}
        {blocked.length > 0 && <HelpList title="막혔을 때" items={blocked} />}
        {more.length > 0 && <HelpList title="한 걸음 더" icon="search" items={more} />}
      </>
    }}
    renderScene={at => {
      const scene = scenes[at]
      const key = `${index}-${at}`
      if (scene.picture === 'prompt') return <FitScene key={key} min={0.68}><ModulePromptScene /></FitScene>
      return <FitScene key={key} min={0.68} probe>
        {scene.picture === 'guide' ? <PracticeGuide />
          : scene.picture === 'flow' ? <StepStage steps={flowSteps} picture={beat => <ModFlow beat={beat} />} hold />
          : <ExampleScene examples={scene.examples!} why={scene.why} />}
      </FitScene>
    }} />
}
