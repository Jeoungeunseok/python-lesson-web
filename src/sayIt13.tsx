import type { ReactNode } from 'react'
import { CodeSteps, Swap } from './data13'
import { Note } from './flow'
import { useExampleSteps } from './parts'

/* Lecture 13: after a practice that changes the data, students say the same work in one sentence for an AI.
   Each line pairs the code they just ran (dark half) with the words for it (light half). The words stay blank
   first, so students write their own before the example shows. The last scene (askAi13) joins the same sentences. */
type Pair = readonly [code: string, words: string]
export type Say = {
  from: string; what: readonly Pair[]; how: readonly Pair[]; check: readonly Pair[]
  /** The loose request, and what the AI then has to decide. */
  vague: string; why: string
  /** What to look for in the student's own sentence. */
  look: string
}

export const says = {
  blank: { from: '13-3', what: [['data["연봉"].isna()', '연봉이 비어 있는데'], ['data["통화"]\n== "USD United States dollar"', '통화가 미국 달러이고'], ['data["원래금액"] > 0', '원래금액이 0보다 크면']],
    how: [['data["연봉"].fillna(\n    data.loc[usd, "원래금액"])', '그 금액을 연봉에 넣어 줘. 다른 빈칸은 채우지 마.']], check: [['filled.sum()', '몇 칸 채웠는지 알려 줘.']],
    vague: '연봉 빈칸을 채워 줘', why: '무엇으로 채울지 AI가 정합니다', look: '어떤 빈칸만 채울지 적었나요?' },
  korea: { from: '13-3', what: [['"Republic of Korea"', '거주국이 정확히 Republic of Korea인 것만']],
    how: [['.replace(\n  {"Republic of Korea":\n   "South Korea"})', 'South Korea로 바꿔 줘.']], check: [['(data["거주국"]\n == "South Korea").sum()', '한국이 몇 명인지 알려 줘.']],
    vague: '한국 이름을 합쳐 줘', why: '북한 표기까지 합칠지 AI가 정합니다', look: '바꿀 이름을 표에 적힌 그대로 적었나요?' },
  years: { from: '13-4', what: [['data["연차"] > age_max', '나이 구간의 끝 나이보다 연차가 더 길면(예: 18~24세인데 연차가 25년 이상)']],
    how: [['data.loc[wrong, "연차"] = np.nan', '연차만 빈칸으로 바꿔 줘.']], check: [['wrong.sum()', '몇 명인지 알려 줘.']],
    vague: '이상한 연차를 정리해 줘', why: '사람을 지울지 칸만 비울지 AI가 정합니다', look: '무엇보다 길면 비울지, 예를 하나 들어 적었나요?' },
  target: { from: '13-4', what: [['data["고용상태"].isin(work)', '고용상태가 직장인이거나 프리랜서이고,'], ['data["개발자구분"]\n== "I am a developer by profession"', '개발자구분이 직업 개발자인']],
    how: [['is_working & is_developer', '사람만 남겨 줘.']], check: [['(target & has).sum()', '그중 연봉이 있는 사람이 몇 명인지 알려 줘.']],
    vague: '개발자만 남겨 줘', why: '학생이나 취미로 하는 사람을 넣을지 AI가 정합니다', look: '두 조건을 열 이름과 함께 적었나요?' },
  cut: { from: '13-4', what: [['data["연봉"].isna()', '연봉이 비어 있거나,'], ['data["연봉"] < 1000', '1,000달러보다 적거나,'], ['data["연봉"] >= 999999', '999,999달러 이상인 사람은']],
    how: [['data.loc[target & ~hold]', '빼 줘.']], check: [['len(clean)', '몇 명 남았는지 알려 줘.']],
    vague: '이상한 연봉은 빼 줘', why: '얼마부터 이상한지 AI가 정합니다', look: '기준이 되는 숫자를 적었나요?' },
  pay: { from: '13-5', what: [['clean["연봉"] / 12', '연봉을 12로 나누고'], ['clean["월급"] * 1458', '1458을 곱해서']],
    how: [['clean["월급"] = …', '월급을 만들어 줘.']], check: [['clean["월급"].mean()', '평균을 알려 줘.']],
    vague: '월급으로 바꿔 줘', why: '환율을 얼마로 할지 AI가 정합니다', look: '환율 숫자를 적었나요?' },
  compare: { from: '13-8', what: [['"Yes, I use AI tools daily"', 'AI를 매일 쓰는 사람과'], ['"No, and I don\'t plan to"', '쓸 계획이 없는 사람의']],
    how: [['clean.groupby("AI사용")\n["월급"].mean()', '평균 월급을 비교해 줘.']], check: [['clean.groupby("AI사용")\n["월급"].count()', '몇 명씩인지도 알려 줘.']],
    vague: 'AI와 월급의 관계를 알려 줘', why: '누구와 누구를 비교할지 AI가 정합니다', look: '비교할 두 그룹을 적었나요?' },
} as const satisfies Record<string, Say>

/** The sentence without its check, the way 13-9 joins it. */
export const sentenceOf = (say: Say) => [...say.what, ...say.how].map(([, words]) => words).join(' ')

/** The same sentence with its check, one line of the prompt that is copied. */
export const askOf = (say: Say) => sentenceOf(say) + ' ' + say.check[0][1]

const parts = [['무엇을', 'what'], ['어떻게 해 줘', 'how'], ['몇 개인지 알려 줘', 'check']] as const

function SayIt({ say, shown }: { say: Say; shown: boolean }) {
  return <div className="c13-say" data-shown={shown || undefined}>
    <div className="c13-say-head"><span /><b>실행한 코드</b><b>AI에게 하는 말</b></div>
    {parts.map(([name, key]) => <div key={key} className="c13-say-part" data-k={key}>
      <strong>{name}</strong>
      <ul>{say[key].map(([code, words]) => <li key={code}><code>{code}</code><span><b>{words}</b></span></li>)}</ul>
    </div>)}
  </div>
}

/** Takes the place of the code line, since the board already shows the code. */
const Vague = ({ say }: { say: Say }) => <p className="c13-say-vague"><span>막연하게 말하면</span><b>“{say.vague}”</b><em>{say.why}</em></p>

/** useExampleSteps with two more buttons at the end: the blank board, then the example. `beat` stops at the
    scene's own last step, so the scene itself does not need to know about them. */
export function useSaySteps(steps: readonly string[], say: Say) {
  const { beat: at, controls } = useExampleSteps([...steps, '말로 바꾸기', '예시 문장 보기'])
  const beat = Math.min(at, steps.length)
  const extra = at - steps.length
  return {
    beat, controls,
    stage: (picture: ReactNode) => <Swap show={extra > 0 ? 1 : 0}>{[<div key="0" className="c13-say-before">{picture}</div>, <SayIt key="1" say={say} shown={extra > 1} />]}</Swap>,
    code: (codes: readonly ReactNode[]) => <CodeSteps codes={[...codes, <Vague key="v" say={say} />]} beat={extra > 0 ? codes.length : beat} />,
    note: (tone: 'good' | 'warn' | 'info', text: ReactNode) => extra > 0
      ? <Note tone={extra > 1 ? 'good' : 'info'}>{extra > 1 ? say.look + ' 이 문장은 모아 두었다가 13-9에서 하나로 붙입니다.' : '방금 한 일을 AI에게 시킨다면 뭐라고 말할까요? 노트에 한 문장으로 먼저 적어 보세요.'}</Note>
      : <Note tone={tone}>{text}</Note>,
  }
}
