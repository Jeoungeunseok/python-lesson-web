import { Fragment } from 'react'
import { Arrow, Card, FitScene, Flow, Note, useBeat } from './flow'
import type { IconName } from './icons'
import { Rich } from './rich'

type Concept = {
  title: string
  definition: string
  takeaway: string
  parts: readonly { title: string; icon: IconName; example: string; caption: string }[]
}

const concepts = [
  {
    title: '프로그래밍 언어',
    definition: '컴퓨터에 어떤 일을 어떤 순서로 하라고 지시할 때 쓰는 언어입니다.',
    takeaway: '예시에서는 카페 주문의 합계를 코드로 쓰고 실행 결과를 확인합니다.',
    parts: [
      { title: '사람의 요청', icon: 'user', example: '3과 7을 더해 주세요.', caption: '먼저 원하는 작업을 말로 정합니다.' },
      { title: '파이썬 코드', icon: 'code', example: '`print(3 + 7)`', caption: '계산하고 결과를 보여 달라고 코드로 지시합니다.' },
      { title: '실행 결과', icon: 'terminal', example: '`10`', caption: '실행하면 계산한 값이 화면에 표시됩니다.' },
    ],
  },
  {
    title: '파이썬',
    definition: '사람이 읽기 쉬운 문법으로 컴퓨터에 할 일을 지시할 수 있는 프로그래밍 언어입니다.',
    takeaway: '예시에서는 파이썬의 탄생부터 조건문과 도구 모음까지 살펴봅니다.',
    parts: [
      { title: '조건 쓰기', icon: 'code', example: '`if 4 > 3:`', caption: 'if 다음에 확인할 조건을 적습니다.' },
      { title: '할 일 정하기', icon: 'list', example: '`print("참입니다")`', caption: '조건이 참일 때 할 일을 한 단계 들여씁니다.' },
      { title: '결과 보기', icon: 'terminal', example: '참입니다', caption: '조건이 참이므로 들여쓴 줄이 실행됩니다.' },
    ],
  },
  {
    title: '파이썬 개발 환경',
    definition: '코드를 작성할 도구와 실행할 파이썬을 갖춘 작업 공간입니다.',
    takeaway: '예시에서 VS Code, Anaconda, Colab 중 수업에서 쓸 환경을 고릅니다.',
    parts: [
      { title: '작업실', icon: 'editor', example: '코드를 쓰는 도구', caption: '작업할 도구를 엽니다.' },
      { title: '연습장', icon: 'notebook', example: '`.ipynb` 노트북', caption: '노트북에 코드와 결과를 담습니다.' },
      { title: '통역사', icon: 'translate', example: '실행할 파이썬', caption: '코드를 실행할 파이썬 환경을 연결합니다.' },
    ],
  },
  {
    title: '노트북 셀과 커널',
    definition: '셀은 코드를 적는 칸입니다. 커널은 그 코드를 실제로 실행합니다.',
    takeaway: '예시에서 키를 눌러 셀을 실행하고 결과가 나타나는 위치를 확인합니다.',
    parts: [
      { title: '셀에 입력', icon: 'notebook', example: '`2 * 3`', caption: '셀에 실행할 식을 적습니다.' },
      { title: '커널에서 실행', icon: 'translate', example: '`[*]` 계산 중', caption: '셀을 실행하면 연결된 커널이 식을 계산합니다.' },
      { title: '셀 아래에 출력', icon: 'terminal', example: '`[1]` · `6`', caption: '첫 실행 번호가 표시되고 결과는 셀 아래에 나옵니다.' },
    ],
  },
  {
    title: '계산과 출력',
    definition: '계산식은 값을 구합니다. print는 값이나 글자를 화면에 출력합니다.',
    takeaway: '예시에서는 카페 주문을 계산하고, 코드 한 줄씩 실행해 영수증을 만듭니다.',
    parts: [
      { title: '가격과 수량', icon: 'list', example: '4,500원 × 2잔', caption: '금액과 수량을 확인합니다.' },
      { title: '합계 계산', icon: 'calculator', example: '`4500 * 2`', caption: '파이썬의 곱하기 기호는 *입니다.' },
      { title: '영수증 출력', icon: 'receipt', example: '합계 9,000원', caption: '계산한 값을 영수증 문구와 함께 보여줍니다.' },
    ],
  },
] as const satisfies readonly Concept[]

function ConceptDemo({ concept }: { concept: Concept }) {
  const [beat, ref] = useBeat(concept.parts.length, 1250, 'once')
  return <FitScene>
    <div className="lesson-one-concept">
      <h2>{concept.title}</h2>
      <p><Rich text={concept.definition} /></p>
      <Flow beatRef={ref} label={concept.title + ' 개념 시연'}>
        {concept.parts.map(({ title, icon, example }, index) => <Fragment key={title}>
          {index > 0 && <Arrow on={beat === index} />}
          <Card title={title} icon={icon} tone={index === concept.parts.length - 1 ? 'teal' : 'blue'} on={index === beat}>
            <p data-ready={index <= beat}><Rich text={example} /></p>
          </Card>
        </Fragment>)}
      </Flow>
      <Note tone="info">{concept.parts[beat].caption}</Note>
    </div>
  </FitScene>
}

export function chapterOneIntro(index: number) {
  const concept = concepts[index]
  return [{
    content: <ConceptDemo concept={concept} />,
    guide: { title: concept.title, paragraphs: [concept.definition], takeaway: concept.takeaway },
  }]
}
