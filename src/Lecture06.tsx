import { useState } from 'react'
import { ChapterFrame } from './IntroLesson'
import { FitScene } from './flow'
import { forScene, HelpList } from './help'
import { Choice } from './parts'
import { Rich } from './rich'
import { NotebookLink, type NotebookKey } from './notebooks'
import { sixthLecture } from './course'
import { chapterSixIntros } from './concept06'
import { LoopPromptScene } from './askAi'
import { PickStage, StepStage, step } from './pictures02'
import { ForkRoad } from './pictures04'
import { Stack } from './pictures05'
import { LoopFlow, LoopPicture, LoopStage, OneLine, type LoopExample, type LoopView } from './pictures06'
import { EXPENSES, ledger } from './lists05'
import { choices, deeper, loopScenes, SNACK, stuck } from './loops06'
import { WhyCard, type Why } from './whyCard'

/* Lecture 06 · 반복문 (docs/chapters/chapter-06.md). Same frame as lectures 03 to 05: a concept demo
   opens every scene, the example is a picture that moves one lap (or one line) per press, and the
   code of that press is the one-line caption under the picture. */

function ExampleScene({ examples, why, oneLine }: { examples: readonly LoopExample[]; why?: Why; oneLine?: boolean }) {
  const after = why && (() => <WhyCard why={why} />)
  const picture = (example: LoopExample, beat: number) => oneLine ? <OneLine beat={beat} /> : <LoopPicture example={example} beat={beat} />
  if (examples.length === 1) return <StepStage steps={examples[0].beats} picture={beat => picture(examples[0], beat)} after={after} hold />
  return <PickStage label="예시 선택" initial={0} options={examples.map((example, value) => ({ value, label: /^[^가-힣]+$/.test(example.label) ? <code>{example.label}</code> : example.label }))}
    steps={pick => examples[pick].beats} picture={(pick, beat) => picture(examples[pick], beat)} after={after} hold />
}

/* 6-3 · for or while: guess the road first, then press. */
function ChooseScene() {
  return <PickStage label="상황 고르기" initial={0} options={choices.map((item, value) => ({ value, label: item.label }))}
    steps={pick => {
      const item = choices[pick]
      return [step('값마다 한 번인가요?', '⟦값마다 한 번?⟧', item.each ? '⟦예 → for⟧' : '⟦아니오 → while⟧', item.why), step('코드로 보기', `⟦${item.label}⟧`, `⟦${item.code}⟧`, item.each ? '값이 끝나면 스스로 멈춤' : '본문에서 조건을 바꿔 줌')]
    }}
    picture={(pick, beat) => <Stack><p className="c4-clean">{choices[pick].label}</p><ForkRoad question="값마다 한 번?" yes="for" no="while" result={beat >= 1 ? choices[pick].each : undefined} /></Stack>} hold />
}

/* 6-5 · practice guide: what each step asks, which tools it uses, what it shows at the end. */
const guide: readonly { name: string; question: string; tools: readonly string[]; result: string; note: string; view: LoopView }[] = [
  { name: '한 건씩 풀기', question: '지출을 모두 더하면 얼마인가요?', tools: ['for expense in expenses:', 'a, b, c = 튜플', '+='], result: '24500', note: '분류와 상관없이 전부', view: { trains: [ledger('expenses', EXPENSES, { on: [0, 1, 2] })] } },
  { name: '식비 고르기', question: '식비만 담고 더하면 몇 건, 얼마인가요?', tools: ['if category == …:', 'append(expense)', '+='], result: '식비: 2건 / 23000원', note: '눈으로 찾은 값과 비교', view: { trains: [ledger('expenses', EXPENSES, { good: [0, 2], dim: [1] })] } },
  { name: '내역 출력', question: '고른 내역이 있으면 한 줄씩, 없으면 어떻게 알릴까요?', tools: ['if not 리스트:', 'for … in …:', 'f-string'], result: '- 누리 카페: 14000원 · - 점심: 9000원', note: '없으면 “내역이 없습니다”', view: { trains: [ledger('selected_expenses', [EXPENSES[0], EXPENSES[2]])] } },
  { name: '값 바꾸기', question: '한 건을 더하면 반복문도 고쳐야 할까요?', tools: ['목록만 바꾸기', '다시 실행'], result: '식비: 3건 / 26000원', note: '반복문은 그대로', view: { trains: [ledger('expenses', [...EXPENSES, SNACK], { good: [3] })] } },
]

function PracticeGuide() {
  const [pick, setPick] = useState(0)
  const item = guide[pick]
  return <div className="operator-wide op-guide c5-guide">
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
        <LoopStage view={item.view} />
        <code className="op-guide-out">{item.result}</code>
        <small>{item.note}</small>
      </div>
    </div>
  </div>
}

/* 6-5 · lecture 06 at a glance and the next lecture */
export const flowSteps = [
  step('while', '⟦while waiting:⟧', '⟦빌 때까지⟧', '조건을 바꾸는 줄이 안에 있어야 함'),
  step('break · continue', '⟦break⟧ · ⟦continue⟧', '⟦아래로⟧ · ⟦위로⟧', '끝내기와 건너뛰기'),
  step('for', 'for ⟦item⟧ in cart:', '⟦값마다 한 번⟧', '번호가 필요하면 range · enumerate'),
  step('세 패턴', '⟦total = 0⟧ · ⟦[ ]⟧', '⟦모으기⟧ · ⟦거르기⟧ · ⟦바꾸기⟧', '준비는 반복 밖에서'),
  step('지출 정리', 'if ⟦category == "식비"⟧:', '⟦2건 · 23000⟧', '강의 05에서 눈으로 찾은 값'),
  step('강의 07 예고', '⟦expense[2]⟧', '⟦expense["금액"]⟧', '번호를 외우지 않고 이름표로'),
]

const goals = [
  '`while`의 조건을 다시 확인하는 순서를 말하고 무한 루프를 고칩니다.',
  '`break`·`continue`로 반복을 끝내거나 이번 바퀴만 건너뜁니다.',
  '`for`·`range`·`enumerate`로 값과 번호를 하나씩 처리합니다.',
  '오늘의 결과물: 지출 목록에서 식비만 골라 합계를 내는 코드',
]

/* One practice notebook per chapter, offered on the chapter's first scene. */
const chapterNotebooks: readonly NotebookKey[] = ['whileLoop', 'breakContinue', 'forLoop', 'loopPatterns', 'expenseTotal']

export function Lecture06({ index, go }: { index: number; go: (index: number) => void }) {
  const scenes = loopScenes[index]
  const opening = index === 0 ? <section className="panel intro-goals">
    <h2>강의 전체 목표</h2>
    <ul>{goals.map(goal => <li key={goal}><Rich text={goal} /></li>)}</ul>
  </section> : undefined
  return <ChapterFrame lecture={6} lectureName="반복문" number={index + 1} title={sixthLecture[index].title}
    scenes={scenes} stageTitles={scenes.map(scene => scene.label)} opening={opening}
    sceneIntros={chapterSixIntros(index, scenes)} manualScene={(_, intro) => !intro}
    nextChapter={index + 1 < sixthLecture.length ? () => go(index + 1) : undefined}
    help={at => {
      const exercise = scenes[at].exercise
      const blocked = forScene(stuck[index], at)
      const more = forScene(deeper[index], at)
      const stopping = index === 0 && at === 4
      if (at !== 0 && !exercise && !blocked.length && !more.length) return undefined
      return <>
        {at === 0 && <NotebookLink notebook={chapterNotebooks[index]} note={index === 4 ? '이번에는 혼자서 씁니다. 막히면 6-1~6-4 노트북을 다시 봅니다. 준비 셀부터 실행합니다.' : '화면에서 예상한 결과를 노트북에 직접 써서 확인합니다. 값을 바꿀 때는 초기값 줄부터 다시 실행합니다.'} />}
        {stopping && <NotebookLink notebook="loopStop" note="선택 활동입니다. ■ 버튼의 위치를 확인한 뒤 강사와 함께 한 셀만 실행합니다." />}
        {index === 4 && (at === 6 || at === 7) && <NotebookLink notebook="loopCafe" note="선택 활동입니다. 메뉴판, 검색, 영수증, 한꺼번에 빼기를 같은 패턴으로 만듭니다." />}
        {exercise && <HelpList title="직접 확인하기" icon="notebook" items={[{ q: exercise.question, steps: exercise.steps }]} />}
        {blocked.length > 0 && <HelpList title="막혔을 때" items={blocked} />}
        {more.length > 0 && <HelpList title="한 걸음 더" icon="search" items={more} />}
      </>
    }}
    renderScene={at => {
      const scene = scenes[at]
      const key = `${index}-${at}`
      if (scene.picture === 'prompt') return <FitScene key={key} min={0.68}><LoopPromptScene /></FitScene>
      return <FitScene key={key} min={0.68} probe>
        {scene.picture === 'choose' ? <ChooseScene /> : scene.picture === 'guide' ? <PracticeGuide />
          : scene.picture === 'flow' ? <StepStage steps={flowSteps} picture={beat => <LoopFlow beat={beat} />} hold />
          : <ExampleScene examples={scene.examples!} why={scene.why} oneLine={scene.picture === 'oneline'} />}
      </FitScene>
    }} />
}
