import type { CSSProperties, ReactNode } from 'react'
import { useBeat } from './flow'

export type Point = readonly [number, number]

/** Coordinates are percentages of a fixed scene box, so the motion scales with FitScene. */
export function MotionToken({ from, to, children, className = '', delay = 0 }: {
  from?: Point; to: Point; children?: ReactNode; className?: string; delay?: number
}) {
  const style = {
    left: `${to[0]}%`,
    top: `${to[1]}%`,
    '--motion-from-x': `${(from ?? to)[0]}%`,
    '--motion-from-y': `${(from ?? to)[1]}%`,
    '--motion-delay': `${delay}ms`,
  } as CSSProperties
  return <span className={`operator-token ${className}`} data-moving={Boolean(from)} style={style} aria-hidden="true">{children}</span>
}

export function useOperatorBeats(last: number, interval = 880) {
  return useBeat(last + 1, interval, 'once')
}

export type TraceFrame = readonly [input: string, operator: string, output: string]

/** Each example records the value before and after the operation the learner is following. */
export const exampleTraces: Readonly<Record<string, readonly (readonly TraceFrame[])[]>> = {
  '영수증부터': [[['4,500 × 2', '메뉴 금액', '9,000원'], ['9,000 + 5,000', '합계', '14,000원']]],
  '계산 순서': [
    [['10 − 2 × 3', '2 × 3 먼저', '10 − 6'], ['10 − 6', '빼기', '4']],
    [['(10 − 2) × 3', '10 − 2 먼저', '8 × 3'], ['8 × 3', '곱하기', '24']],
  ],
  '거듭제곱': [[['2 ** 3', '같은 수를 3번', '2 × 2 × 2'], ['2 × 2 × 2', '곱하기', '8'], ['10 ** 6', '같은 수를 6번', '1,000,000']]],
  '0으로 나누면': [
    [['14,000 / 0', '0으로 나누기', '중단']],
    [['14,000 // 0', '0으로 몫 구하기', '중단']],
    [['14,000 % 0', '0으로 나머지', '중단']],
  ],
  '환불 반영': [
    [['18,500원', '−0원', '18,500원']],
    [['18,500원', '−5,000원', '13,500원']],
  ],
  '=+ 함정': [
    [['+5000', '= 새로 담기', 'total: 5000']],
    [['9000 + 5000', '+= 결과 담기', 'total: 14000']],
  ],
  '다른 값에 쓰기': [
    [['stock: 10', '−= 1', 'stock: 9']],
    [['안녕 + 하세요', '+= 이어 붙이기', '안녕하세요']],
  ],
  '기준과 비교': [[['14,000원', '15,000원 이상?', 'False']]],
  '=와 ==': [
    [['15000과 15000', '== 같다?', 'True'], ['15000과 14000', '== 같다?', 'False']],
    [['15000과 15000', '!= 다르다?', 'False'], ['15000과 14000', '!= 다르다?', 'True']],
    [['total = 15000', 'print() 인자', '중단']],
  ],
  '자료형': [
    [['"15000" · 15000', '== 비교', 'False']],
    [['"15000" · 15000', '>= 크기 비교', '중단']],
    [['"15000"', 'int() 변환', '15000'], ['15000과 15000', '== 비교', 'True']],
  ],
  '문자열': [
    [['식비', '식비와 같은가?', 'True']],
    [['교통비', '식비와 같은가?', 'False']],
  ],
  '질문 둘': [[['식비', '식비인가?', 'True'], ['14,000원', '15,000원 이상?', 'False']]],
  'not': [
    [['False', 'not 뒤집기', 'True']],
    [['True', 'not 뒤집기', 'False']],
  ],
  '19세와 로그인': [
    [['19세', '19세 이상?', 'True'], ['True · True', 'and', 'True']],
    [['18세', '19세 이상?', 'False'], ['False · True', 'and', 'False']],
    [['19세', '19세 이상?', 'True'], ['True · False', 'and', 'False']],
  ],
  '완전한 질문': [
    [['19세', '19 ≤ age ≤ 65?', 'True']],
    [['and <= 65', '비교할 값 없음', '중단']],
    [['&&', '파이썬 문법 검사', '중단']],
    [['True · True', '괄호 안 and', 'True'], ['False · True', 'or', 'True']],
  ],
  '대소문자와 자료형': [
    [['a', 'Apple에 있나?', 'False']],
    [['정수 3', 'a3에서 찾기', '중단']],
    [['문자열 "3"', 'a3에서 찾기', 'True']],
  ],
  '이메일 조건': [
    [['  Nuri@Example.COM ', 'strip · lower', 'nuri@example.com'], ['@ 있음 · 공백 없음', 'and', 'True']],
    [['nuri.example.com', '@ 찾기', '없음'], ['False · True', 'and', 'False']],
    [['nuri @example.com', '일반 공백 찾기', '있음'], ['True · False', 'and', 'False']],
  ],
  '조건 하나 더': [
    [['a@b', '길이 세기', '3글자'], ['3글자', '6글자 이상?', 'False']],
    [['x@@abc', '길이 세기', '6글자'], ['@ · 공백 · 길이', '연습 조건 확인', 'True']],
  ],
  '코드 한눈에': [
    [['"2"', 'int() 입력 변환', '2']],
    [['두 잔 + 한 잔', '영수증 합계', '14,000원']],
    [['True · False', '식비 and 기준', 'False'], ['누리 카페', '카페 포함?', 'True']],
    [['14,000원', '3명에게 나누기', '4,666원씩 + 2원']],
  ],
  '분류 바꾸기': [
    [['14,000원 · 식비', 'True and False', 'False']],
    [['14,000원 · 교통비', 'False and False', 'False']],
    [['18,500원 · 식비', 'True and True', 'True']],
    [['18,500원 · 교통비', 'False and True', 'False']],
  ],
  '0명으로 나누면': [
    [['인원 3명', '0보다 큰가?', 'True'], ['14,000원', '3으로 나누기', '4,666원씩 + 2원']],
    [['인원 0명', '0보다 큰가?', 'False'], ['14,000원', '0으로 나누기', '중단']],
  ],
  '입력과 다음 강의': [
    [['"2"', 'int() 변환', '2']],
    [['"두잔"', 'int() 변환', '중단']],
  ],
}

export function TracePicture({ frame, phase, failed = false }: {
  frame: TraceFrame; phase: number; failed?: boolean
}) {
  const [input, operation, output] = frame
  const description = phase >= 2 ? `${input}, ${operation}, ${output}` : `${input}, ${operation}`
  return <div className="trace-picture" role="img" aria-label={description} data-phase={phase} data-failed={failed}>
    <div className="trace-places" aria-hidden="true">
      <span>시작 값</span><strong>{operation}</strong><span>{failed ? '실행 중단' : '결과'}</span>
    </div>
    {phase === 0 && <MotionToken to={[17, 36]}>{input}</MotionToken>}
    {phase === 1 && <MotionToken key="enter" from={[17, 36]} to={[50, 36]}>{input}</MotionToken>}
    {phase >= 2 && !failed && <MotionToken key="result" from={phase === 2 ? [50, 36] : undefined} to={[83, 36]} className="operator-result-token">{output}</MotionToken>}
    {phase >= 2 && failed && <MotionToken to={[50, 36]} className="operator-stop-token">{output}</MotionToken>}
  </div>
}

export function TimedCell({ shown, children }: { shown: boolean; children: ReactNode }) {
  return <div className="operator-cell-timing" data-output-visible={shown}>{children}</div>
}
