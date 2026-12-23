import { useState } from 'react'
import { ChapterFrame } from './IntroLesson'
import { FitScene } from './flow'
import { forScene, HelpList } from './help'
import { Choice } from './parts'
import { Rich } from './rich'
import { NotebookLink, type NotebookKey } from './notebooks'
import { seventhLecture } from './course'
import { chapterSevenIntros } from './concept07'
import { DictPromptScene } from './askAi'
import { PickStage, StepStage, step } from './pictures02'
import { Stack } from './pictures05'
import { bagWays, DictFlow, DictPicture, DictStage, openWays, Ways, type DictExample, type DictView, type Way } from './pictures07'
import { bagChoices, board, deeper, dictScenes, EXP, lockers, openChoices, SNACK, stuck } from './dicts07'
import { WhyCard, type Why } from './whyCard'

/* Lecture 07 · 딕셔너리 (docs/chapters/chapter-07.md). Same frame as lectures 03 to 06: a concept
   demo opens every scene, the example is a picture that changes with each press, and the code of
   that press is the one-line caption under the picture. */

function ExampleScene({ examples, why }: { examples: readonly DictExample[]; why?: Why }) {
  const after = why && (() => <WhyCard why={why} />)
  if (examples.length === 1) return <StepStage steps={examples[0].beats} picture={beat => <DictPicture example={examples[0]} beat={beat} />} after={after} hold />
  return <PickStage label="예시 선택" initial={0} options={examples.map((example, value) => ({ value, label: /^[^가-힣]+$/.test(example.label) || /^[^ ]+ in |^menu\[/.test(example.label) ? <code>{example.label}</code> : example.label }))}
    steps={pick => examples[pick].beats} picture={(pick, beat) => <DictPicture example={examples[pick]} beat={beat} />} after={after} hold />
}

/* 7-2 · how to open, 7-5 · which bag: guess first, then press. */
function ChooseScene({ choices, ways, ask }: { choices: readonly { label: string; way: number; why: string; code: string }[]; ways: readonly Way[]; ask: string }) {
  return <PickStage label="상황 고르기" initial={0} options={choices.map((item, value) => ({ value, label: item.label }))}
    steps={pick => {
      const item = choices[pick]
      return [step(ask, `⟦${ask}⟧`, `⟦${ways[item.way].code}⟧`, item.why), step('코드로 보기', `⟦${item.label}⟧`, `⟦${item.code}⟧`)]
    }}
    picture={(pick, beat) => <Stack><p className="c4-clean">{choices[pick].label}</p><Ways ways={ways} lit={beat >= 1 ? choices[pick].way : undefined} label={ask} /></Stack>} hold />
}

/* 7-6 · practice guide: what each step asks, which tools it uses, what it shows at the end. */
const hide = ['date'] as const
const guide: readonly { name: string; question: string; tools: readonly string[]; result: string; note: string; view: DictView }[] = [
  { name: '이름표 붙이기', question: '튜플 한 줄을 어떻게 딕셔너리 한 건으로 바꿀까요?', tools: ['a, b, c, d = 튜플', '{"date": date, …}', 'append()'], result: 'len(expenses) → 3', note: '메모 세 줄 → 양식 세 장', view: { boards: [board('expenses', EXP)] } },
  { name: '모양 점검', question: '첫 기록의 날짜와 금액은 무엇인가요?', tools: ['len()', 'expenses[0]["amount"]', 'KeyError 읽기'], result: '2026-09-25 · 14000', note: '번호로 읽던 줄은 KeyError', view: { boards: [board('expenses', EXP, { on: [0], field: [0, 'amount'] })] } },
  { name: '분류별 집계', question: '분류마다 몇 건, 얼마인가요?', tools: ['counts.get(…, 0) + 1', 'totals.get(…, 0) + amount', 'items()'], result: '식비: 2건 / 23000원', note: '강의 06의 결과와 비교', view: { lockers: [lockers('counts', [['식비', 2], ['교통비', 1]]), lockers('totals', [['식비', 23000], ['교통비', 1500]], { good: ['식비'] })] } },
  { name: '값 바꾸기', question: '간식 한 건을 더하면 어디를 고쳐야 할까요?', tools: ['자료만 바꾸기', '처음부터 다시 실행'], result: '식비: 3건 / 26000원', note: '집계 코드는 그대로', view: { boards: [board('expenses', [...EXP, SNACK], { hide, good: [3] })] } },
]

function PracticeGuide() {
  const [pick, setPick] = useState(0)
  const item = guide[pick]
  return <div className="operator-wide op-guide c5-guide c7-guide">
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
        <DictStage view={item.view} />
        <code className="op-guide-out">{item.result}</code>
        <small>{item.note}</small>
      </div>
    </div>
  </div>
}

/* 7-6 · lecture 07 at a glance and the next lecture */
export const flowSteps = [
  step('찾기', '⟦menu["카페라테"]⟧', '⟦5000⟧', '없는 키는 KeyError'),
  step('넣고 묻기', '⟦menu.get("녹차", 0)⟧', '⟦0⟧', '없을 때 할 일을 먼저 정함'),
  step('돌고 세기', 'counts[x] = ⟦counts.get(x, 0) + 1⟧', '⟦이름마다 횟수⟧', '둘 다 필요하면 items()'),
  step('리스트와 함께', 'orders⟦[0]["menu"]⟧', '⟦"아메리카노"⟧', '숫자면 리스트, 문자열이면 딕셔너리'),
  step('집합', '⟦set(menu) - set(orders)⟧', "⟦{'바닐라라테'}⟧", '전체 − 있는 것 = 없는 것'),
  step('분류별 집계', 'totals["식비"] = ⟦14000 + 9000⟧', '⟦23000⟧', '강의 06과 같은 결과'),
  step('강의 08 예고', '⟦같은 집계 코드를 또 쓰기⟧', '⟦이름을 붙여 부르기⟧', '한 번 만들어 여러 번 쓰는 함수'),
]

const goals = [
  '`{키: 값}`으로 묶고 `menu["아메리카노"]`처럼 키로 바로 꺼냅니다.',
  '`menu[키] = 값`·`pop()`으로 고치고, `in`·`get()`으로 `KeyError`를 피합니다.',
  '`items()`로 돌고, 세기 패턴과 집합으로 횟수와 종류를 구합니다.',
  '오늘의 결과물: 지출 기록에서 분류별 건수와 합계를 구하는 코드',
]

/* One practice notebook per chapter, offered on the chapter's first scene. */
const chapterNotebooks: readonly NotebookKey[] = ['dictMake', 'dictEdit', 'dictLoop', 'dictList', 'setBasics', 'expenseDict']

export function Lecture07({ index, go }: { index: number; go: (index: number) => void }) {
  const scenes = dictScenes[index]
  const opening = index === 0 ? <section className="panel intro-goals">
    <h2>강의 전체 목표</h2>
    <ul>{goals.map(goal => <li key={goal}><Rich text={goal} /></li>)}</ul>
  </section> : undefined
  return <ChapterFrame lecture={7} lectureName="딕셔너리" number={index + 1} title={seventhLecture[index].title}
    scenes={scenes} stageTitles={scenes.map(scene => scene.label)} opening={opening}
    sceneIntros={chapterSevenIntros(index, scenes)} manualScene={(_, intro) => !intro}
    nextChapter={index + 1 < seventhLecture.length ? () => go(index + 1) : undefined}
    help={at => {
      const exercise = scenes[at].exercise
      const blocked = forScene(stuck[index], at)
      const more = forScene(deeper[index], at)
      if (at !== 0 && !exercise && !blocked.length && !more.length) return undefined
      return <>
        {at === 0 && <NotebookLink notebook={chapterNotebooks[index]} note={index === 5 ? '이번에는 혼자서 씁니다. 막히면 7-1~7-5 노트북을 다시 봅니다. 준비 셀부터 실행합니다.' : '화면에서 예상한 결과를 노트북에 직접 써서 확인합니다. 에러 셀은 한 칸씩 실행합니다.'} />}
        {index === 5 && at === 7 && <NotebookLink notebook="dictCafe" note="선택 활동입니다. 두 리스트를 딕셔너리로 바꾸고, 깨진 줄을 찾아 고칩니다." />}
        {exercise && <HelpList title="직접 확인하기" icon="notebook" items={exercise.map(({ question, steps }) => ({ q: question, steps }))} />}
        {blocked.length > 0 && <HelpList title="막혔을 때" items={blocked} />}
        {more.length > 0 && <HelpList title="한 걸음 더" icon="search" items={more} />}
      </>
    }}
    renderScene={at => {
      const scene = scenes[at]
      const key = `${index}-${at}`
      if (scene.picture === 'prompt') return <FitScene key={key} min={0.68}><DictPromptScene /></FitScene>
      return <FitScene key={key} min={0.68} probe>
        {scene.picture === 'open' ? <ChooseScene choices={openChoices} ways={openWays} ask="없으면 어떻게 하나?" />
          : scene.picture === 'bags' ? <ChooseScene choices={bagChoices} ways={bagWays} ask="어떻게 꺼내나?" />
          : scene.picture === 'guide' ? <PracticeGuide />
          : scene.picture === 'flow' ? <StepStage steps={flowSteps} picture={beat => <DictFlow beat={beat} />} hold />
          : <ExampleScene examples={scene.examples!} why={scene.why} />}
      </FitScene>
    }} />
}
