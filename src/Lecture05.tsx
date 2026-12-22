import { useState } from 'react'
import { ChapterFrame } from './IntroLesson'
import { FitScene } from './flow'
import { forScene, HelpList } from './help'
import { Choice } from './parts'
import { Rich } from './rich'
import { NotebookLink, type NotebookKey } from './notebooks'
import { fifthLecture } from './course'
import { chapterFiveIntros } from './concept05'
import { ListPromptScene } from './askAi'
import { PickStage, StepStage, step } from './pictures02'
import { ForkRoad } from './pictures04'
import { ExamplePicture, ListFlow, Stack, Yard, type Example, type View } from './pictures05'
import { cars, choices, deeper, EXPENSES, ledger, listScenes, stuck } from './lists05'
import { WhyCard, type Why } from './whyCard'

/* Lecture 05 · 리스트와 튜플 (docs/chapters/chapter-05.md). Same frame as lectures 03 and 04:
   a concept demo opens every scene, the example is a train that changes with each press, and the
   code of that press is the one-line caption under the picture. */

function ExampleScene({ examples, why }: { examples: readonly Example[]; why?: Why }) {
  const after = why && (() => <WhyCard why={why} />)
  if (examples.length === 1) return <StepStage steps={examples[0].beats} picture={beat => <ExamplePicture example={examples[0]} beat={beat} />} after={after} hold />
  return <PickStage label="예시 선택" initial={0} options={examples.map((example, value) => ({ value, label: /^[^가-힣]+$/.test(example.label) ? <code>{example.label}</code> : example.label }))}
    steps={pick => examples[pick].beats} picture={(pick, beat) => <ExamplePicture example={examples[pick]} beat={beat} />} after={after} hold />
}

/* 5-5 · list or tuple: guess the road first, then press. */
function ChooseScene() {
  return <PickStage label="상황 고르기" initial={0} options={choices.map((item, value) => ({ value, label: item.label }))}
    steps={pick => {
      const item = choices[pick]
      return [step('나중에 바꾸나요?', `${item.label} · ⟦나중에 바꾸나?⟧`, item.list ? '⟦예 → 리스트⟧' : '⟦아니오 → 튜플⟧', item.why), step('코드로 보기', `⟦${item.label}⟧`, `⟦${item.code}⟧`, item.list ? '대괄호 [ ]' : '소괄호 ( )')]
    }}
    picture={(pick, beat) => <Stack><p className="c4-clean">{choices[pick].label}</p><ForkRoad question="나중에 바꾸나?" yes="리스트 [ ]" no="튜플 ( )" result={beat >= 1 ? choices[pick].list : undefined} /></Stack>} hold />
}

/* 5-6 · practice guide: what each step asks, which tools it uses, what it shows at the end. */
const guide: readonly { name: string; question: string; tools: readonly string[]; result: string; note: string; view: View }[] = [
  { name: '한 건 묶기', question: '지출 한 건을 어떤 순서로 묶고 풀까요?', tools: ['( )', 'a, b, c = 튜플', 'f-string'], result: '식비 / 누리 카페 / 14000원', note: '분류 · 항목 · 금액 순서', view: { trains: [{ names: ['expense'], kind: 'tuple', cars: cars(['식비', '누리 카페', 14000]), good: [0, 1, 2] }] } },
  { name: '여러 건 담기', question: '지출은 몇 건이고, 첫 지출의 금액은 얼마인가요?', tools: ['[ ]', 'len()', 'expenses[0][2]'], result: '지출 3건 · 14000', note: '한 줄이 지출 한 건', view: { trains: [ledger('expenses', EXPENSES, { on: [0], cell: [0, 2] })] } },
  { name: '추가와 교체', question: '간식을 더하고 버스 금액을 고치려면?', tools: ['append(( ))', 'expenses[1] = ( )'], result: '지출 4건 · 버스 1700원', note: '한 건을 새 튜플로 교체', view: { trains: [ledger('expenses', [EXPENSES[0], ['교통비', '버스', 1700], EXPENSES[2], ['식비', '간식', 3000]], { good: [1, 3] })] } },
  { name: '꺼내고 복원', question: '기본 3건으로 되돌리면 식비는 몇 건, 얼마일까요?', tools: ['pop()', 'len()', '눈으로 읽기'], result: '식비 2건 · 23000원(예상)', note: '코드로 고르기는 강의 06', view: { trains: [ledger('expenses', EXPENSES, { good: [0, 2], dim: [1] })] } },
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
        <Yard view={item.view} />
        <code className="op-guide-out">{item.result}</code>
        <small>{item.note}</small>
      </div>
    </div>
  </div>
}

/* 5-6 · lecture 05 at a glance and the next lecture */
const flowSteps = [
  step('담기', 'menu = ⟦["아메리카노", …]⟧', 'menu: ⟦4칸 기차⟧', '이름 하나에 값 여러 개'),
  step('꺼내기', 'menu⟦[0]⟧ · menu⟦[1:3]⟧', '⟦값 하나⟧ · ⟦새 리스트⟧', '0번부터 · 끝 번호 앞까지'),
  step('고치기', 'cart.⟦append(…)⟧ · cart.⟦pop()⟧', '⟦원본이 바뀜⟧', 'append는 None, pop은 꺼낸 값'),
  step('묻고 정리하기', '⟦"녹차" in menu⟧ · ⟦sorted(menu)⟧', '⟦False⟧ · ⟦정렬된 사본⟧', '빈 목록은 if not으로 먼저 막기'),
  step('튜플', 'open_time, close_time = ⟦hours⟧', '⟦"09:00"⟧ · ⟦"22:00"⟧', '고칠 수 없는 한 묶음'),
  step('지출 목록', '⟦len(expenses)⟧', '⟦3⟧', '한 건은 튜플, 여러 건은 리스트'),
  step('강의 06 예고', '식비를 ⟦눈으로 찾기⟧', '식비를 ⟦반복문으로 찾기⟧', '한 건씩 꺼내 같은 검사를 되풀이'),
]

const goals = [
  '리스트 `[ ]`에 여러 값을 담고 번호와 슬라이싱으로 꺼냅니다.',
  '`append`·`insert`·`remove`·`pop`으로 고치고, `None` 함정을 피합니다.',
  '`in`·`sum`·`sorted`·`split`·`join`으로 찾고 계산하고 정리합니다.',
  '오늘의 결과물: (분류, 항목, 금액) 튜플을 모은 지출 목록 `expenses`',
]

/* One practice notebook per chapter, offered on the chapter's first scene. */
const chapterNotebooks: readonly NotebookKey[] = ['listMake', 'listPick', 'listEdit', 'listTools', 'tuple', 'expenseList']

export function Lecture05({ index, go }: { index: number; go: (index: number) => void }) {
  const scenes = listScenes[index]
  const opening = index === 0 ? <section className="panel intro-goals">
    <h2>강의 전체 목표</h2>
    <ul>{goals.map(goal => <li key={goal}><Rich text={goal} /></li>)}</ul>
  </section> : undefined
  return <ChapterFrame lecture={5} lectureName="리스트와 튜플" number={index + 1} title={fifthLecture[index].title}
    scenes={scenes} stageTitles={scenes.map(scene => scene.label)} opening={opening}
    sceneIntros={chapterFiveIntros(index, scenes)} manualScene={(_, intro) => !intro}
    nextChapter={index + 1 < fifthLecture.length ? () => go(index + 1) : undefined}
    help={at => {
      const exercise = scenes[at].exercise
      const blocked = forScene(stuck[index], at)
      const more = forScene(deeper[index], at)
      if (at !== 0 && !exercise && !blocked.length && !more.length) return undefined
      return <>
        {at === 0 && <NotebookLink notebook={chapterNotebooks[index]} note={index === 5 ? '이번에는 혼자서 씁니다. 막히면 5-1~5-5 노트북을 다시 봅니다. 준비 셀부터 실행합니다.' : '화면에서 예상한 결과를 노트북에 직접 써서 확인합니다. 에러 셀은 한 칸씩 실행합니다.'} />}
        {index === 5 && (at === 6 || at === 7) && <NotebookLink notebook="listCafe" note="선택 활동입니다. 메뉴판과 장바구니를 만들며 같은 문법을 다른 자료에 씁니다." />}
        {exercise && <HelpList title="직접 확인하기" icon="notebook" items={[{ q: exercise.question, steps: exercise.steps }]} />}
        {blocked.length > 0 && <HelpList title="막혔을 때" items={blocked} />}
        {more.length > 0 && <HelpList title="한 걸음 더" icon="search" items={more} />}
      </>
    }}
    renderScene={at => {
      const scene = scenes[at]
      const key = `${index}-${at}`
      if (scene.picture === 'prompt') return <FitScene key={key} min={0.68}><ListPromptScene /></FitScene>
      return <FitScene key={key} min={0.68} probe>
        {scene.picture === 'choose' ? <ChooseScene /> : scene.picture === 'guide' ? <PracticeGuide />
          : scene.picture === 'flow' ? <StepStage steps={flowSteps} picture={beat => <ListFlow beat={beat} />} hold />
          : <ExampleScene examples={scene.examples!} why={scene.why} />}
      </FitScene>
    }} />
}
