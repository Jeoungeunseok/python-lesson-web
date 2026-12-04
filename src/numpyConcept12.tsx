import { useState, type ComponentType, type ReactNode } from 'react'
import type { ChapterScene } from './IntroLesson'
import { ArrayGrid, BarChart, FolderTree, ListBox, Mask, Toolbox, type ArrayData } from './data12'
import { EggStage, lay } from './eggs12'
import { useBeat } from './flow'
import { ImportPaths, InstallTimeline, LibraryWorkbench, type LibraryConceptProps } from './libraryConcept12'
import { numpyExamples, records } from './numpy12'

type ConceptStep = { label: string; figure: ReactNode; caption: string }
type Concept = {
  title: string; definition: string; guide: string; takeaway?: string; steps: readonly ConceptStep[]
  illustration?: (beat: number) => ReactNode
  interactive?: ComponentType<LibraryConceptProps>
}

const step = (label: string, figure: ReactNode, caption: string): ConceptStep => ({ label, figure, caption })
const code = (...lines: string[]) => <pre className="numpy-concept-code"><code>{lines.join('\n')}</code></pre>
const tray = (data: ArrayData, mark?: readonly string[], index?: boolean) => <ArrayGrid data={data} mark={mark} index={index} />
const facts = (pairs: readonly (readonly [string, ReactNode])[]) => <dl className="numpy-concept-facts">
  {pairs.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
</dl>

const sample = [1, 2, 3]
const twoRows = [sample, [4, 5, 6]]
const dimensions: readonly ArrayData[] = [1, sample, twoRows, [twoRows, [[7, 8, 9], [10, 11, 12]]]]
const range = [0, 1, 2, 3, 4, 5]
const firstTwo = [0, 1].map(i => [numpyExamples.heights[i], numpyExamples.weights[i]])
const { score, passMask, names, original, arr9, firstRows } = numpyExamples
const ratings = [...new Set(records.map(record => record.rating))].map(rating => ({
  rating, total: records.filter(record => record.rating === rating).reduce((count, record) => count + record.audience, 0),
}))

const library: readonly Concept[] = [
  {
    title: '묶어서 더하기', definition: '여러 기록을 같은 등급끼리 나눠 등급마다 합계를 구합니다.',
    guide: '등급이 같은 영화를 만날 때마다 같은 합계에 관객 수를 더합니다. 이 작업을 뒤에서 pandas로 다시 해 봅니다.',
    steps: [
      step('영화 기록', facts(records.map(({ title, rating, audience }) => [title, <>{rating}<br />{audience.toLocaleString('ko-KR')}명</>])), '영화마다 관람등급과 관객 수가 있습니다.'),
      step('등급별 합계', facts(ratings.map(({ rating, total }) => [rating, total.toLocaleString('ko-KR') + '명'])), '등급이 같은 기록의 관객 수를 한 합계에 더합니다.'),
    ],
  },
  {
    title: '이미 있는 도구로 같은 일 하기', definition: '라이브러리에는 반복해서 쓰는 처리가 함수나 메서드로 준비되어 있습니다.',
    guide: '두 코드가 답하는 질문은 “관객이 100만 명 이상인 영화는 무엇인가?”입니다.',
    steps: [
      step('한 편씩 직접 검사', code('big = []', 'for record in records:', '    if record["audience"] >= 1000000:', '        big.append(record)'), '반복하며 조건에 맞는 기록을 직접 모읍니다.'),
      step('표에서 조건에 맞는 행 고르기', code('big = df.loc[df["audience"] >= 1000000]'), '조건을 표에 적용하면 같은 두 편을 고릅니다.'),
    ],
  },
  {
    title: '라이브러리', definition: '자주 쓰는 기능을 모아 둔 코드 묶음입니다.',
    guide: 'NumPy를 준비하고 가져온 뒤, 공구함에서 도구를 꺼내듯 배열을 만드는 함수를 씁니다.',
    illustration: beat => <Toolbox on={beat} />,
    steps: [
      step('설치', null, '파이썬 환경에 NumPy를 준비합니다.'),
      step('가져오기', null, 'import로 현재 실행에서 쓸 도구를 가져옵니다.'),
      step('별명 붙이기', null, 'as np로 짧은 이름을 붙입니다.'),
      step('함수 쓰기', null, 'np.array()로 배열을 만듭니다.'),
    ],
  },
  {
    title: '같은 자료로 표와 그래프 만들기', definition: '같은 영화 기록을 골라 표로 보고, 등급별 합계를 그래프로 나타낼 수 있습니다.',
    guide: '결과마다 어떤 질문에 답하는지 생각해 봅니다. 예시 화면에서 결과와 코드를 짝지어 확인할 수 있습니다.',
    steps: [
      step('자료 준비', facts([['입력', '영화 기록 4편'], ['기록마다', '제목 · 등급 · 관객 수']]), '자료를 읽고 배열과 표를 만듭니다.'),
      step('조건에 맞는 표', facts([['조건', '관객 100만 명 이상'], ['결과', '조건에 맞는 영화 2편']]), '조건을 통과한 행으로 새 표를 만듭니다.'),
      step('등급별 합계', <BarChart height={118} unit="만 명" bars={ratings.map(({ rating, total }) => ({ label: rating.slice(0, 3), value: total / 10000 }))} format={value => Math.round(value).toLocaleString('ko-KR')} />, '등급별 관객 합계를 막대 길이로 비교합니다.'),
    ],
  },
  {
    title: '작업대를 하나씩 둘러봐요', definition: '여섯 칸을 눌러 영화 자료로 어떤 일을 하는지 확인합니다.',
    guide: '표 칸에서는 100만 명 이상인 두 행을 새 표로 옮깁니다. 예시 보기에서 각 칸에 해당하는 코드도 볼 수 있습니다.',
    takeaway: '자료를 읽고 계산하는 일을 여섯 칸으로 나눕니다.',
    interactive: LibraryWorkbench,
    steps: [
      step('도구', null, '가져온 세 라이브러리에 짧은 이름을 붙입니다.'), step('숫자 판', null, '관객 수를 각각 10,000으로 나눕니다.'), step('표', null, '조건을 통과한 두 행이 새 표에 들어갑니다.'),
      step('파일', null, '영화 네 편의 전체 표를 CSV로 저장합니다.'), step('묶기', null, '같은 등급끼리 관객 수를 더합니다.'), step('그림', null, '막대 높이로 관람등급별 합계를 비교합니다.'),
    ],
  },
  {
    title: '설치한 곳과 이름을 쓰는 곳', definition: '설치는 파이썬 환경에, import는 현재 커널에 영향을 줍니다.',
    guide: '같은 환경에서 커널을 다시 시작하면 `import numpy as np`를 다시 실행해 이름을 가져옵니다.',
    takeaway: '설치된 NumPy는 환경에 남습니다.',
    interactive: InstallTimeline,
    steps: [
      step('환경에 설치', null, '파이썬 환경에 NumPy가 설치됩니다.'),
      step('커널에서 가져오기', null, '현재 커널에 np라는 이름표가 생깁니다.'),
      step('커널 다시 시작', null, '커널의 np 이름표가 사라지고 환경에는 NumPy가 남습니다.'),
    ],
  },
  {
    title: '두 문장을 같은 이름표에 연결해요', definition: '두 문장 모두 matplotlib 안의 pyplot을 가져옵니다.',
    guide: '문장에서 `pyplot`이 놓인 자리를 비교해 보세요. 두 번 모두 `plt`라는 이름으로 같은 기능을 쓸 수 있습니다.',
    takeaway: '`as plt`는 `pyplot`에 붙이는 별명입니다.',
    interactive: ImportPaths,
    steps: [
      step('전체 경로로', null, '점 뒤의 pyplot이 plt에 연결됩니다.'),
      step('라이브러리 안에서', null, 'import 뒤의 pyplot도 같은 plt에 연결됩니다.'),
    ],
  },
]

const array: readonly Concept[] = [
  {
    title: 'NumPy 배열', definition: '같은 자료형의 값을 정해진 모양으로 늘어놓은 자료입니다.',
    guide: 'NumPy는 이런 배열로 여러 값을 한꺼번에 계산합니다. 달걀판에서 달걀 하나는 값 하나입니다.',
    illustration: beat => tray(twoRows, [['0,0'], ['0,0', '0,1', '0,2'], ['0,0', '0,1', '0,2', '1,0', '1,1', '1,2']][beat]),
    steps: [step('원소', null, '칸 하나에 값 하나가 들어갑니다.'), step('행', null, '판의 가로 한 줄이 한 행입니다.'), step('모양', null, '이 배열은 정수 6개가 들어 있는 2행 3열입니다.')],
  },
  {
    title: '안쪽 리스트와 행', definition: 'np.array()로 2차원 배열을 만들면 안쪽 리스트 하나가 한 행이 됩니다.',
    guide: '안쪽 리스트 개수로 행을 세고, 리스트 안 값의 개수로 열을 셉니다.',
    steps: [step('리스트 안의 리스트', code('[[1, 2, 3],', ' [4, 5, 6]]'), '같은 길이의 안쪽 리스트 두 개가 있습니다.'),
      step('np.array()', tray(twoRows), '첫 리스트와 둘째 리스트가 각각 한 행에 들어갑니다.')],
  },
  {
    title: '차원', definition: '값 하나의 자리를 지정할 때 필요한 위치 번호의 개수입니다.',
    guide: '숫자 하나, 한 줄, 한 판, 판 두 개를 순서대로 보며 필요한 번호를 세어 봅니다.',
    illustration: beat => tray(dimensions[beat]),
    steps: [step('0차원', null, '0차원 값 하나는 위치 번호 없이 읽습니다.'), step('1차원', null, '1차원 한 줄에서는 칸 번호 하나를 씁니다.'),
      step('2차원', null, '2차원 한 판에서는 행과 열 번호를 씁니다.'), step('3차원', null, '3차원에서는 판과 행과 열 번호를 씁니다.')],
  },
  {
    title: '계산 전 확인할 네 가지', definition: '속성으로 배열의 모양, 차원 수, 원소 수, 자료형을 읽습니다.',
    guide: '이 판에서 shape는 (2, 3), ndim은 2, size는 6입니다. dtype으로 칸의 자료형도 확인합니다.',
    steps: [step('확인할 배열', tray(twoRows), '2행 3열에 정수 6개가 있는 판입니다.'),
      step('크기와 자료형 확인', facts([['shape', '(2, 3)'], ['ndim', '2'], ['size', '6'], ['dtype', '정수형']]), '네 속성은 괄호 없이 읽습니다.')],
  },
  {
    title: 'arange로 만들고 reshape로 바꾸기', definition: 'arange는 일정한 간격의 수를 만들고, reshape는 값의 순서를 유지한 채 모양을 바꿉니다.',
    guide: '여섯 값을 2행 3열로 놓을 수 있습니다. 예시 보기에서 열두 값으로 더 큰 판도 만들어 봅니다.',
    takeaway: '모양을 바꾸려면 새 판의 칸 수가 원소 수와 같아야 합니다.',
    illustration: beat => <EggStage w={6} h={2} unit={36} label={beat === 0 ? '0부터 5까지 한 줄' : '같은 값이 2행 3열에 놓인 판'}
      trays={[{ id: 'range', x: 0, y: 0, w: beat === 0 ? 6 : 3, h: beat === 0 ? 1 : 2, label: beat === 0 ? 'np.arange(6)' : 'reshape(2, 3)' }]}
      eggs={lay(range, 0, 0, beat === 0 ? 6 : 3)} />,
    steps: [step('np.arange(6)', null, '0부터 시작해 끝값 6 바로 앞까지 만듭니다.'),
      step('reshape(2, 3)', null, '행 2 × 열 3이므로 여섯 값이 순서대로 들어갑니다.')],
  },
  {
    title: '자료형 맞추기', definition: '배열은 한 자료형을 사용합니다. astype()으로 원하는 자료형으로 바꿀 수 있습니다.',
    guide: '실수를 정수로 바꾸면 소수점 아래를 버립니다. 예시에서 어떤 값이 바뀌는지 확인합니다.',
    steps: [step('실수 배열', tray([1.5, 2.5, 3.9]), '원본 배열은 실수 세 개를 담고 있습니다.'),
      step('astype("int32")', tray(sample), '소수 부분을 버린 정수 배열을 얻습니다.')],
  },
]

const arithmetic: readonly Concept[] = [
  {
    title: '같은 * 2의 두 결과', definition: '리스트의 곱셈은 반복해서 이어 붙이고, 숫자 배열의 곱셈은 값마다 계산합니다.',
    guide: '같은 세 값으로 시작합니다. 결과가 여섯 값인지 세 값인지 비교합니다.',
    steps: [step('리스트 · list1 * 2', <ListBox values={[...sample, ...sample]} />, '같은 세 값을 한 번 더 이어 붙입니다.'),
      step('배열 · arr1 * 2', tray([2, 4, 6]), '배열의 세 값 각각에 2를 곱합니다.')],
  },
  {
    title: '배열과 숫자의 계산', definition: '숫자 하나와 배열을 계산하면 같은 연산이 모든 칸에 적용됩니다.',
    guide: '1, 2, 3에 각각 10을 더합니다. 예시에서는 나누기와 비교도 해 볼 수 있습니다.',
    steps: [step('arr1', tray(sample), '원본에 세 값이 있습니다.'), step('arr1 + 10', tray([11, 12, 13], ['0', '1', '2']), '세 칸 모두에 같은 10을 더합니다.')],
  },
  {
    title: '같은 자리끼리 계산', definition: '이 예제에서는 모양이 같은 두 배열에서 같은 위치의 값을 짝지어 계산합니다.',
    guide: '첫 칸의 1과 4가 결과의 첫 칸 5를 만듭니다. 다음 두 칸도 같은 규칙을 따릅니다.',
    steps: [step('arr1', tray(sample, ['0']), '첫째 배열의 위치 0은 1입니다.'), step('arr2', tray(twoRows[1], ['0']), '둘째 배열의 위치 0은 4입니다.'),
      step('arr1 + arr2', tray([5, 7, 9], ['0']), '같은 위치 0끼리 더해서 결과의 위치 0에 놓습니다.')],
  },
  {
    title: '상대경로', definition: '현재 작업 폴더부터 파일까지의 위치를 적은 경로입니다.',
    guide: '현재 작업 폴더가 달라지면 같은 상대경로가 다른 위치를 가리킬 수 있습니다.',
    illustration: beat => <FolderTree here="root" path={['root', 'data', 'file'].slice(0, beat + 1)} target={beat === 2 ? 'file' : undefined}
      rows={[{ key: 'root', name: '절별_실습/', kind: 'folder', level: 0 }, { key: 'data', name: 'data/', kind: 'folder', level: 1 }, { key: 'file', name: 'height_weight.txt', kind: 'file', level: 2 }]} />,
    steps: [step('출발', null, '현재 작업 폴더에서 출발합니다.'), step('폴더', null, 'data 폴더로 한 단계 들어갑니다.'),
      step('파일', null, 'data/height_weight.txt에서 파일을 찾습니다.')],
  },
  {
    title: '텍스트의 숫자를 배열로 읽기', definition: 'np.loadtxt()는 줄바꿈을 행으로 읽고 구분자로 값을 나눕니다.',
    guide: '원래 파일은 열마다 한 사람입니다. 시연에서는 처음 두 명만 보여 줍니다.',
    steps: [step('height_weight.txt 앞부분', code(firstTwo.map(([height]) => height).join(', '), firstTwo.map(([, weight]) => weight).join(', ')), '첫 줄은 키, 둘째 줄은 몸무게이고 쉼표가 값을 나눕니다.'),
      step('delimiter=","', tray([firstTwo.map(([height]) => height), firstTwo.map(([, weight]) => weight)]), '숫자 두 줄이 배열의 두 행이 됩니다.')],
  },
  {
    title: '배열로 BMI 구하기', definition: 'BMI는 몸무게(kg)를 키(m)의 제곱으로 나눈 값입니다.',
    guide: 'cm는 먼저 m로 바꿉니다. 시연에서는 두 사람으로 짝을 맞추고 예시에서는 열 사람 전부를 계산합니다.',
    steps: [step('키(m)', tray(numpyExamples.meters.slice(0, 2)), '키를 100으로 나눠 m로 바꿉니다.'), step('몸무게(kg)', tray(numpyExamples.weights.slice(0, 2)), '같은 자리끼리 같은 사람입니다.'),
      step('몸무게 ÷ 키²', tray(numpyExamples.bmis.slice(0, 2)), '배열 한 번의 계산으로 사람마다 BMI가 나옵니다.')],
  },
]

const selection: readonly Concept[] = [
  {
    title: '행 먼저, 열 다음', definition: '2차원 배열은 [행, 열] 순서로 칸을 찾습니다. 번호는 0부터 셉니다.',
    guide: '극장 좌석처럼 먼저 줄을 고르고 그 줄 안에서 칸을 찾습니다.',
    illustration: beat => tray(twoRows, [['0,0', '0,1', '0,2'], ['0,1']][beat], true),
    steps: [step('행', null, 'arr7[0, 1]의 앞 0은 첫 행입니다.'), step('열', null, '뒤 1은 두 번째 열입니다. 값 2가 나옵니다.')],
  },
  {
    title: '번호로 범위 고르기', definition: '슬라이싱은 시작 위치를 포함하고 끝 위치 바로 앞에서 멈춥니다.',
    guide: '번호판 열 하나를 고른 뒤 실습에서 다른 행·열 범위를 비교합니다.',
    steps: [step('번호판 앞부분', tray([0, 1, 2, 3, 4], ['1', '2', '3'], true), '열 위치 1에서 시작해 위치 4 바로 앞에서 멈춥니다.'),
      step('arr8[0, 1:4]', tray([1, 2, 3]), '위치 1, 2, 3의 값이 나옵니다.')],
  },
  {
    title: '불리언 색인', definition: 'True·False를 배열에 적용해 True인 자리의 값만 고릅니다.',
    guide: '비교와 고르기는 두 단계입니다. 비교 결과의 각 위치는 원래 점수의 위치와 짝이 맞습니다.',
    steps: [step('score', tray(score), '점수마다 조건을 확인합니다.'), step('score >= 60', <Mask values={passMask} />, '60점 이상인 자리에 True가 생깁니다.'),
      step('score[체]', tray(score.filter((_, index) => passMask[index])), 'True인 70, 60, 85만 새 배열에 남습니다.')],
  },
  {
    title: '같은 체를 이름 배열에 쓰기', definition: '같은 순서로 대응하는 배열에는 비교 결과를 다시 쓸 수 있습니다.',
    guide: '점수와 이름을 사람별로 같은 순서에 두었기 때문에 점수로 만든 체를 이름에도 쓸 수 있습니다.',
    steps: [step('점수로 만든 체', <Mask values={passMask} />, '점수 배열의 2, 3, 4번 자리가 True입니다.'),
      step('names[체]', tray(names.filter((_, index) => passMask[index])), '같은 위치에 있던 하은, 도윤, 지아가 나옵니다.')],
  },
  {
    title: '고른 칸만 바꾸기', definition: '조건으로 고른 칸에 대입하면 해당 자리의 값만 바뀝니다.',
    guide: '원본 판을 유지하려면 copy()로 복사한 배열에 대입합니다. 여기서는 비교하기 쉽게 원래 판의 첫 세 칸을 봅니다.',
    steps: [step('원본', tray(original[0].slice(0, 3)), '원본 값을 남겨 둡니다.'),
      step('짝수인 복사본 칸 → 0', tray(original[0].slice(0, 3).map(value => value % 2 === 0 ? 0 : value), ['0', '2']), '복사한 배열에서 짝수였던 0번과 2번 칸만 0이 됩니다.')],
  },
  {
    title: '배열 계산 함수의 두 결과', definition: '합계나 평균은 값 하나를 만들고, 절댓값이나 제곱근은 칸마다 값을 계산합니다.',
    guide: '함수를 쓰기 전에 결과가 숫자 하나인지 같은 칸 수의 배열인지 예상해 봅니다.',
    steps: [step('arr9', tray(arr9), '다섯 칸을 준비합니다.'), step('np.sum(arr9)', tray(50), '합계는 다섯 값을 하나로 모읍니다.'),
      step('np.abs(arr9)', tray(arr9.map(Math.abs)), '절댓값은 각 칸을 계산해 다섯 값을 돌려줍니다.')],
  },
]

const movies: readonly Concept[] = [
  {
    title: '숫자 읽기를 멈추게 하는 글자', definition: '숫자 배열로 읽을 때 글자를 숫자로 바꿀 수 없으면 오류가 납니다.',
    guide: '원본에는 제목과 열 이름이 있습니다. 이 실습은 숫자 열을 골라 놓은 파일을 사용합니다.',
    steps: [step('원본 CSV 첫 줄', code('BASE_MONTH,NO,MOVIE_NM,…'), '첫 줄에 열 이름이 들어 있습니다.'),
      step('숫자로 읽은 결과', code('ValueError', "'BASE_MONTH'를 숫자로 바꿀 수 없음"), '숫자 열만 담은 파일을 골라 읽습니다.')],
  },
  {
    title: '어떤 열을 읽었는지 확인하기', definition: '모양은 자료의 크기를, 열 번호와 뜻은 계산할 위치를 알려 줍니다.',
    guide: '기준월은 0번 열, 관객 수는 3번 열입니다. 배열을 읽은 뒤 두 열부터 찾습니다.',
    steps: [step('파일의 한 줄', code(firstRows[0].join(', ')), '첫 번째 영화 기록을 숫자 네 개로 읽습니다.'),
      step('열의 뜻', facts([['0 · 기준월', '202501'], ['1 · 순위', '1'], ['2 · 스크린', '2,125개'], ['3 · 관객', '2,068,565명']]), '전체 파일에는 이 구조가 2,000행 있습니다.')],
  },
  {
    title: '평균과 중복 없는 목록', definition: 'mean()은 값의 평균을, unique()는 중복을 뺀 값을 돌려줍니다.',
    guide: '관객 수의 평균과 기준월 목록은 서로 다른 열에서 각각 구합니다.',
    steps: [step('3번 열 · 전체 평균', code('np.mean(data[:, 3])', '91113.993'), '전체 영화 기록에서 관객 수만 꺼내 평균을 냅니다.'),
      step('0번 열 · 기준월 목록', code('np.unique(data[:, 0])', '[202501 202502 202503 … 202608]'), '같은 기준월이 여러 번 있어도 목록에는 한 번씩 들어갑니다.')],
  },
  {
    title: '한 달로 확인한 뒤 반복하기', definition: '한 달의 행을 골라 평균을 낸 뒤 같은 계산을 모든 달에 적용합니다.',
    guide: '2026년 8월을 먼저 계산해 방법을 확인한 다음, 다른 달도 같은 방식으로 계산합니다.',
    steps: [step('2026년 8월', facts([['선택한 행', '100편'], ['한 편당 평균', '193,277.75명']]), '기준월이 202608인 행의 관객 수를 평균 냅니다.'),
      step('20개월 반복', code('for month in months:', '    # 이 달의 평균을 구해 짝으로 저장'), '달마다 [기준월, 평균]을 한 쌍으로 모읍니다.')],
  },
  {
    title: '전체 평균보다 높은 달 고르기', definition: '달별 평균을 전체 평균과 비교해 조건을 만족한 달의 행만 남깁니다.',
    guide: '이 수는 그달 목록에 제공된 영화 한 편당 평균입니다. 달 전체 관객 합계와 단위가 다릅니다.',
    steps: [step('비교 기준', facts([['전체 기록에서 한 편당', '약 91,114명'], ['2026년 8월 한 편당', '약 193,278명']]), '두 평균을 같은 단위로 비교합니다.'),
      step('조건을 통과한 달', facts([['전체 평균 초과', '9개월'], ['가장 높은 달', '2026년 8월']]), '달별 평균이 기준보다 큰 행이 남습니다.')],
  },
  {
    title: '저장하고 다시 읽어 확인하기', definition: '배열을 파일로 저장한 뒤 다시 열어 행과 열의 개수를 확인합니다.',
    guide: '저장 파일의 한 행은 기준월과 그달 평균 한 쌍입니다. 모양은 정상적으로 읽었는지 보는 첫 확인입니다.',
    steps: [step('np.savetxt()', code('ch12_month_result.txt', '202507,115210', '202508,132165'), '쉼표를 사이에 두고 결과를 정수로 씁니다.'),
      step('np.loadtxt()', code('saved.shape', '(9, 2)'), '다시 읽은 결과도 9행에 두 열입니다.')],
  },
]

const numpyConcepts = [library, array, arithmetic, selection, movies] as const

function NumpyConcept({ concept }: { concept: Concept }) {
  const [automaticBeat, stage] = useBeat(concept.steps.length, concept.interactive ? 2100 : 1150, 'once')
  const [pick, setPick] = useState<{ beat: number; revision: number } | null>(null)
  const beat = pick?.beat ?? automaticBeat
  const current = concept.steps[beat]
  const Interactive = concept.interactive
  return <section className="numpy-concept-scene" aria-label={concept.title + ' 개념 시연'}>
    <h2>{concept.title}</h2>
    <p>{concept.definition}</p>
    <div className="numpy-concept-diagram" ref={stage}>
      {Interactive ? <Interactive beat={beat} revision={pick?.revision ?? 0}
        onPick={next => setPick(previous => ({ beat: next, revision: (previous?.revision ?? 0) + 1 }))} /> : concept.illustration ? concept.illustration(beat) :
        <div className="numpy-concept-sequence" data-parts={concept.steps.length}>
          {concept.steps.map(({ label, figure }, index) => <div className="numpy-concept-card" key={label}
            data-current={index === beat} data-visible={index <= beat}>
            <h3>{label}</h3>
            <div className="numpy-concept-figure">{figure}</div>
          </div>)}
        </div>}
      <p className="numpy-concept-caption" aria-live={pick || beat === concept.steps.length - 1 ? 'polite' : 'off'}>{current.caption}</p>
    </div>
  </section>
}

export function numpySceneIntros(chapter: number, scenes: readonly ChapterScene[]) {
  return numpyConcepts[chapter]?.map((concept, index) => ({
    content: <NumpyConcept key={index} concept={concept} />,
    guide: { title: scenes[index].title, paragraphs: [concept.guide], takeaway: concept.takeaway ?? scenes[index].takeaway },
  }))
}
