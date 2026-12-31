import { useState } from 'react'
import { Icon } from './icons'
import { CopyButton } from './rich'
import { askOf, says, sentenceOf } from './sayIt13'

/* Lecture 13 · chapter 13-9, last scene: asking AI to redo the cleaning. It comes after every result is known,
   because its numbers include the monthly pay (13-5) and the two AI-use groups (13-8). */

/* Every sentence states one decision made in 13-3 to 13-5, so a real AI can reach the class result. The four that
   change the pay (blank, target, cut, pay) were run on the survey file in all 16 combinations; the AI's own choice
   when a sentence is missing (mean fill, everyone, IQR cut, 1,400 won) is an assumed example. */
const aiRules = ([
  ['korea', '한국이 두 나라로 나뉘어 있어요.'],
  ['blank', '연봉 빈칸을 모두 평균으로 채웠어요.'],
  ['years', '나이보다 긴 연차 53개를 그대로 뒀어요.'],
  ['target', '학생과 은퇴한 사람도 넣었어요.'],
  ['cut', 'IQR 경계 밖의 연봉을 지웠어요.'],
  ['pay', '환율을 1,400원으로 정했어요.'],
  ['compare', '두 그룹은 비교하지 않았어요.'],
] as const).map(([id, assumption]) => ({ id, assumption, from: says[id].from, sentence: sentenceOf(says[id]), ask: askOf(says[id]) }))

/** Rows left, mean pay, daily users' and never users' mean pay (만 원), keyed by blank · target · cut · pay. */
const aiResults: Record<string, readonly number[]> = {
  '0000': [38406, 1109, 1059, 1070],
  '0001': [38406, 1155, 1103, 1114],
  '0010': [48413, 1145, 1107, 1160],
  '0011': [48413, 1192, 1153, 1208],
  '0100': [28027, 1060, 990, 1014],
  '0101': [28027, 1103, 1031, 1056],
  '0110': [33694, 1157, 1118, 1195],
  '0111': [33694, 1205, 1165, 1244],
  '1000': [22895, 929, 897, 1000],
  '1001': [22895, 967, 934, 1042],
  '1010': [23177, 1098, 1075, 1143],
  '1011': [23177, 1144, 1119, 1191],
  '1100': [18623, 973, 933, 1059],
  '1101': [18623, 1014, 972, 1103],
  '1110': [19024, 1134, 1100, 1197],
  '1111': [19024, 1181, 1145, 1247],
}
const classResult = aiResults['1111']

/** A fuller example to compare with one's own: sent to ChatGPT on 2026-12-30, every number equal to the notebooks. */
const fullPrompt = `첨부한 SO2025_Salary.csv를 파이썬 pandas로 정리해 줘.
원본은 그대로 두고 복사본으로 작업해 줘.
아래 순서대로 실제로 코드를 실행하고, 단계마다 나온 숫자를 알려 줘.
내가 말하지 않은 처리는 하지 마.

1. 파일을 읽고 몇 행인지 알려 줘.
2. 거주국이 정확히 Republic of Korea인 것만 South Korea로 바꿔 줘.
   Korea가 들어간 나라 이름을 모두 보여 주고, South Korea가 몇 명인지 알려 줘.
3. 연봉이 비어 있는데 통화가 미국 달러(USD)이고 원래금액이 0보다 크면,
   원래금액을 연봉에 넣어 줘. 다른 빈칸은 채우지 마. 몇 칸 채웠는지 알려 줘.
4. 나이 구간에서 가장 많은 나이보다 연차가 더 길면 연차만 빈칸으로 바꿔 줘.
   65세 이상과 나이를 답하지 않은 사람은 그대로 둬. 몇 명인지 알려 줘.
5. 고용상태와 개발자구분에 어떤 답이 있는지 먼저 보여 줘.
   그다음 직장인이거나 프리랜서이고, 직업이 개발자인 사람만 남겨 줘.
   그중 연봉이 있는 사람이 몇 명인지 알려 줘.
6. 연봉이 비어 있거나, 1,000달러보다 적거나, 999,999달러 이상인 사람은 빼 줘.
   몇 명 남았는지 알려 줘.
7. 연봉을 12로 나누고 1458을 곱해서 월급(원)을 만들어 줘.
   평균과 중앙값을 만 원 단위로 알려 줘.
8. AI사용이 "Yes, I use AI tools daily"인 사람과
   "No, and I don't plan to"인 사람의 평균 월급과 인원을 비교해 줘.
9. 남은 사람 중 인원이 가장 많은 여섯 나라만 골라서 8번을 다시 해 줘.

마지막에 1~9번의 숫자를 표 하나로 정리해 줘.`

const request = '이 데이터 정리해 줘.'
const resultNames = ['남은 사람', '평균 월급', 'AI 매일 사용', 'AI 쓸 계획 없음']

/** The seven sentences collected in 13-3 to 13-8. Each line is a switch: off, it says what the AI decided on its own;
    on, it says the student's sentence. Every line keeps its height, so the board never moves. */
export function AskAi() {
  const [on, setOn] = useState<ReadonlySet<string>>(new Set())
  const toggle = (id: string) => setOn(current => {
    const next = new Set(current)
    if (!next.delete(id)) next.add(id)
    return next
  })
  const picked = aiRules.filter(rule => on.has(rule.id))
  const all = picked.length === aiRules.length
  const result = aiResults[['blank', 'target', 'cut', 'pay'].map(id => on.has(id) ? '1' : '0').join('')]
  const compared = on.has('compare')
  const same = compared && result.every((value, i) => value === classResult[i])
  const mine = picked.length ? ['첨부한 SO2025_Salary.csv를 파이썬 pandas로 정리해 줘. 순서대로 실제로 실행하고, 단계마다 나온 숫자를 알려 줘.', '내가 말하지 않은 처리는 하지 마.', '', ...picked.map((rule, i) => `${i + 1}. ${rule.ask}`)].join('\n') : request
  const show = (value: number, i: number) => value.toLocaleString() + (i ? '만' : '명')
  return <div className="c13-ask" role="group" aria-label="기준을 한 문장씩 넣을 때마다 AI의 처리와 결과 숫자가 바뀌는 실험">
    <section className="c13-ask-mine">
      <header><b>“{request}”</b><span>{picked.length} / {aiRules.length} 문장 붙임</span></header>
      <div className="c13-ask-lines">{aiRules.map(rule => <button key={rule.id} type="button" aria-pressed={on.has(rule.id)} onClick={() => toggle(rule.id)}>
        <i>{rule.from}</i>
        <span className="c13-ask-swap">
          <span data-on={!on.has(rule.id)} aria-hidden={on.has(rule.id)}><small>AI가 정함</small>{rule.assumption}</span>
          <span data-on={on.has(rule.id)} aria-hidden={!on.has(rule.id)}>{rule.sentence}</span>
        </span>
        <Icon name="check" size={18} />
      </button>)}</div>
    </section>
    <section className="c13-ask-reply" data-all={all || undefined}>
      <header><b>AI의 답</b><span>{all ? '수업과 같음' : same ? '숫자만 같음' : '수업과 다름'}</span></header>
      <dl>{resultNames.map((name, i) => {
        const blank = i > 1 && !compared
        return <div key={name} data-same={blank ? undefined : result[i] === classResult[i]}>
          <dt>{name}</dt><dd>{blank ? '비교 안 함' : show(result[i], i)}</dd>
          <small>수업 {show(classResult[i], i)}{blank ? '' : result[i] === classResult[i] ? ' ✓' : ' ≠'}</small></div>
      })}</dl>
      <footer><div><CopyButton text={mine} label="내 프롬프트 복사" /><CopyButton text={fullPrompt} label="아홉 단계 예시 복사" /></div>
        <small>수업용 예시입니다. 숫자는 그 처리로 실제 자료를 계산한 값입니다.</small></footer>
    </section>
  </div>
}
