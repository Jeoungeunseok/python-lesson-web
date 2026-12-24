import { useState } from 'react'
import { ChapterFrame } from './IntroLesson'
import { FitScene } from './flow'
import { forScene, HelpList } from './help'
import { Choice } from './parts'
import { Rich } from './rich'
import { NotebookLink, type NotebookKey } from './notebooks'
import { eighthLecture } from './course'
import { chapterEightIntros } from './concept08'
import { FunctionPromptScene } from './askAi'
import { PickStage, StepStage, step } from './pictures02'
import { Stack } from './pictures05'
import { Ways } from './pictures07'
import { FnFlow, FnPicture, FnStage, type FnExample, type FnView } from './pictures08'
import { COUNTL, crew, nameChoices, num, over, paper, SUMALL } from './functions08'
import { deeper, fnScenes, stuck } from './scenes08'
import { EXP, SNACK } from './dicts07'
import { WhyCard, type Why } from './whyCard'

/* Lecture 08 · 함수 (docs/chapters/chapter-08.md). Same frame as lectures 03 to 07: a concept demo
   opens every scene, the example is a picture that changes with each press, and the code of that
   press is the one-line caption under the picture. */

function ExampleScene({ examples, why }: { examples: readonly FnExample[]; why?: Why }) {
  const after = why && (() => <WhyCard why={why} />)
  if (examples.length === 1) return <StepStage steps={examples[0].beats} picture={beat => <FnPicture example={examples[0]} beat={beat} />} after={after} hold />
  return <PickStage label="예시 선택" initial={0} options={examples.map((example, value) => ({ value, label: /^[^가-힣]+$/.test(example.label) ? <code>{example.label}</code> : example.label }))}
    steps={pick => examples[pick].beats} picture={(pick, beat) => <FnPicture example={examples[pick]} beat={beat} />} after={after} hold />
}

/* 8-5 · which name tells what the function does: guess first, then press. */
function NameScene() {
  return <PickStage label="하는 일 고르기" initial={0} options={nameChoices.map((item, value) => ({ value, label: item.label }))}
    steps={pick => {
      const item = nameChoices[pick]
      return [step('어느 이름이 좋을까?', `⟦${item.names.join(' · ')}⟧`, `⟦${item.names[item.good]}⟧`, item.why), step('부르는 코드 보기', `⟦${item.names[item.good]}⟧`, `⟦${item.code}⟧`)]
    }}
    picture={(pick, beat) => <Stack><p className="c4-clean">이 함수가 하는 일 · {nameChoices[pick].label}</p><Ways ways={nameChoices[pick].names.map((name, index) => ({ code: name, say: beat < 1 ? '?' : index === nameChoices[pick].good ? '하는 일이 보임' : '하는 일이 안 보임' }))} lit={beat >= 1 ? nameChoices[pick].good : undefined} label="이름 후보" /></Stack>} hold />
}

/* 8-6 · practice guide: what each step asks, which tools it uses, what it shows at the end. */
const guide: readonly { name: string; question: string; tools: readonly string[]; result: string; note: string; view: FnView }[] = [
  { name: '함수 네 개', question: '무엇을 받아 무엇을 돌려줄까요?', tools: ['def', 'for · if · get()', 'return'], result: '24500', note: '합계 · 고르기 · 세기 · 분류별', view: { card: { ...SUMALL, call: 'calc_expense_total(expenses)', blanks: [{ name: 'records', value: 'expenses', state: 'on' }], at: 3, give: num('24500') } } },
  { name: '보고서', question: '네 결과를 어떻게 한 장에 보여 줄까요?', tools: ['함수 안에서 함수 부르기', 'print()', 'items()'], result: '선택한 식비: 2건 / 23000원', note: '계산은 네 함수에 맡김', view: { crew: crew(EXP, 4, '식비', true) } },
  { name: '자료 바꾸기', question: '간식 한 건을 더하면 어디를 고칠까요?', tools: ['append()', '같은 함수 다시 부르기'], result: '선택한 식비: 3건 / 26000원', note: '함수는 그대로', view: { boards: [paper([...EXP, SNACK], { good: [3] })] } },
  { name: '기준 바꾸기', question: '기준을 14,000원으로 낮추면 몇 건일까요?', tools: ['threshold=14000', '기본값 고치기', 'def 다시 실행'], result: '1건 → 2건', note: '합계 38,000원은 그대로', view: { boards: [over(14000)], card: { ...COUNTL, body: [], call: 'count_large(food, threshold=14000)', blanks: [{ name: 'records', value: 'food', state: 'on' }, { name: 'threshold', value: '14000', state: 'on' }], give: num('2') } } },
]

function PracticeGuide() {
  const [pick, setPick] = useState(0)
  const item = guide[pick]
  return <div className="operator-wide op-guide c5-guide c7-guide c8-guide">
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
        <FnStage view={item.view} />
        <code className="op-guide-out">{item.result}</code>
        <small>{item.note}</small>
      </div>
    </div>
  </div>
}

/* 8-6 · lecture 08 at a glance and the next lecture */
export const flowSteps = [
  step('만들고 부르기', '⟦def calc_total(items):⟧ … · ⟦calc_total(lunch)⟧', '⟦14000⟧', '만들기는 기억, 부르기는 실행'),
  step('빈칸으로 받기', 'order(⟦"카페라테", qty=2⟧)', '⟦카페라테 2잔⟧', '순서로 넣거나 이름으로 넣기'),
  step('돌려주기', 'per, left = ⟦split_bill(14000, 3)⟧', '⟦4666⟧ · ⟦2⟧', 'return이 없으면 None'),
  step('안과 밖', '⟦print(recipe_note)⟧', '⟦!NameError⟧', '밖으로 나오는 것은 return한 값뿐'),
  step('설명 붙이기', '⟦"""합계를 돌려준다."""⟧ · ⟦*prices⟧', '⟦help()로 보임⟧ · ⟦튜플로 모임⟧'),
  step('지출 보고서', '⟦show_expense_report(expenses)⟧', '⟦24500⟧ · ⟦23000⟧', '강의 07과 같은 결과'),
  step('강의 09 예고', '⟦커널 다시 시작⟧', '⟦자료를 파일에 남기기⟧', '함수는 자료를 저장하지 않음'),
]

const goals = [
  '`def`로 함수를 만들고 `이름()`으로 부릅니다.',
  '매개변수로 값을 받고 기본값을 정합니다.',
  '`return`으로 결과를 돌려받습니다.',
  '오늘의 결과물: 다시 부를 수 있는 지출 보고서',
]

/* One practice notebook per chapter, offered on the chapter's first scene. */
const chapterNotebooks: readonly NotebookKey[] = ['fnMake', 'fnParams', 'fnReturn', 'fnScope', 'fnDocs', 'fnExpense']

export function Lecture08({ index, go }: { index: number; go: (index: number) => void }) {
  const scenes = fnScenes[index]
  const opening = index === 0 ? <section className="panel intro-goals">
    <h2>강의 전체 목표</h2>
    <ul>{goals.map(goal => <li key={goal}><Rich text={goal} /></li>)}</ul>
  </section> : undefined
  return <ChapterFrame lecture={8} lectureName="함수" number={index + 1} title={eighthLecture[index].title}
    scenes={scenes} stageTitles={scenes.map(scene => scene.label)} opening={opening}
    sceneIntros={chapterEightIntros(index, scenes)} manualScene={(_, intro) => !intro}
    nextChapter={index + 1 < eighthLecture.length ? () => go(index + 1) : undefined}
    help={at => {
      const exercise = scenes[at].exercise
      const blocked = forScene(stuck[index], at)
      const more = forScene(deeper[index], at)
      if (at !== 0 && !exercise && !blocked.length && !more.length) return undefined
      return <>
        {at === 0 && <NotebookLink notebook={chapterNotebooks[index]} note={index === 5 ? '이번에는 혼자서 씁니다. 막히면 8-1~8-5 노트북을 다시 봅니다. 준비 셀부터 실행합니다.' : '화면에서 예상한 결과를 노트북에 직접 써서 확인합니다. 에러 셀은 한 칸씩 실행합니다.'} />}
        {index === 5 && at === 8 && <NotebookLink notebook="fnCafe" note="선택 활동입니다. 할인 규칙을 함수 하나에 두고 영수증과 요약에서 함께 부릅니다." />}
        {exercise && <HelpList title="직접 확인하기" icon="notebook" items={exercise.map(({ question, steps }) => ({ q: question, steps }))} />}
        {blocked.length > 0 && <HelpList title="막혔을 때" items={blocked} />}
        {more.length > 0 && <HelpList title="한 걸음 더" icon="search" items={more} />}
      </>
    }}
    renderScene={at => {
      const scene = scenes[at]
      const key = `${index}-${at}`
      if (scene.picture === 'prompt') return <FitScene key={key} min={0.68}><FunctionPromptScene /></FitScene>
      return <FitScene key={key} min={0.68} probe>
        {scene.picture === 'names' ? <NameScene />
          : scene.picture === 'guide' ? <PracticeGuide />
          : scene.picture === 'flow' ? <StepStage steps={flowSteps} picture={beat => <FnFlow beat={beat} />} hold />
          : <ExampleScene examples={scene.examples!} why={scene.why} />}
      </FitScene>
    }} />
}
