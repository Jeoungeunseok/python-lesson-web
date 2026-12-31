import { useState, type ReactNode } from 'react'
import { fmt } from './data13'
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
type RuleId = typeof aiRules[number]['id']

/* Six real answers from SO2025_Salary.csv, chosen so that every sentence changes at least one cell.
   `pay` is the answer as given (49124 left it blank and wrote 175,000 USD in another column). */
const people = [
  { no: 3855, country: '', age: '25-34', years: '6', ai: '매일', pay: 62836 },
  { no: 49124, country: '미국', age: '35-44', years: '20', ai: '매일', pay: null },
  { no: 2057, country: '미국', age: '18-24', years: '50', ai: '가끔', pay: 136450 },
  { no: 119, country: '벨기에', age: '18-24', years: '1', ai: '계획 없음', pay: 48726, student: true },
  { no: 132, country: '미국', age: '45-54', years: '25', ai: '매일', pay: 350000 },
  { no: 66, country: '일본', age: '25-34', years: '6', ai: '계획 없음', pay: 3 },
] as const

/** Why a person is out, or null. Without the cut-off sentence the AI's IQR fences remove 132 in every combination;
    they catch the 3-dollar answer only while the blanks are filled with the mean (pandas, all 16 combinations). */
function outOf(person: typeof people[number], on: ReadonlySet<RuleId>): { rule: RuleId; why: string } | null {
  if ('student' in person && on.has('target')) return { rule: 'target', why: '학생이라 뺌' }
  if (person.no === 132 && !on.has('cut')) return { rule: 'cut', why: 'AI가 지움' }
  if (person.no === 66 && on.has('cut')) return { rule: 'cut', why: '3달러라 뺌' }
  if (person.no === 66 && !on.has('blank')) return { rule: 'cut', why: 'AI가 지움' }
  return null
}

/** What the last press did, [with the sentence, without it]. */
const changes: Record<RuleId, readonly [string, string]> = {
  korea: ['한국 이름 38칸을 맞췄습니다', '한국이 두 이름으로 나뉘어 있습니다'],
  blank: ['근거가 있는 17칸만 채웠습니다', '빈칸 25,244칸을 모두 평균으로 채웠습니다'],
  years: ['53명의 연차만 비웠습니다', '나이보다 긴 연차 53칸이 그대로 있습니다'],
  target: ['직업 개발자만 남겼습니다', '학생과 은퇴한 사람도 들어 있습니다'],
  cut: ['우리가 정한 기준으로 뺐습니다', '35만 달러를 AI가 지웠습니다'],
  pay: ['1달러를 1,458원으로 계산했습니다', '1달러를 AI가 1,400원으로 정했습니다'],
  compare: ['매일 쓰는 사람과 쓸 계획이 없는 사람을 비교했습니다', '두 그룹을 비교하지 않았습니다'],
}

/** The seven sentences collected in 13-3 to 13-8. Each line is a switch: off, it says what the AI decided on its own;
    on, it says the student's sentence. The table on the right shows the same six people after every press. */
export function AskAi() {
  const [on, setOn] = useState<ReadonlySet<RuleId>>(new Set())
  const [last, setLast] = useState<RuleId | null>(null)
  const toggle = (id: RuleId) => {
    setLast(id)
    setOn(current => {
      const next = new Set(current)
      if (!next.delete(id)) next.add(id)
      return next
    })
  }
  const picked = aiRules.filter(rule => on.has(rule.id))
  const all = picked.length === aiRules.length
  const result = aiResults[(['blank', 'target', 'cut', 'pay'] as const).map(id => on.has(id) ? '1' : '0').join('')]
  const compared = on.has('compare')
  const same = compared && result.every((value, i) => value === classResult[i])
  const mine = picked.length ? ['첨부한 SO2025_Salary.csv를 파이썬 pandas로 정리해 줘. 순서대로 실제로 실행하고, 단계마다 나온 숫자를 알려 줘.', '내가 말하지 않은 처리는 하지 마.', '', ...picked.map((rule, i) => `${i + 1}. ${rule.ask}`)].join('\n') : request
  /* A cell that a sentence decides: green once the sentence is on, amber while the AI decides; it flashes when its line is pressed. */
  const cell = (rule: RuleId, value: ReactNode) => <td key={rule} data-by={on.has(rule) ? 'me' : 'ai'} data-now={last === rule || undefined}><span key={String(on.has(rule))}>{value}</span></td>
  const totals: readonly [string, string, boolean][] = [
    ['한국 인원', on.has('korea') ? '86명' : '48명', on.has('korea')],
    ['남은 사람', fmt(result[0]) + '명', result[0] === classResult[0]],
    ['평균 월급', fmt(result[1]) + '만', result[1] === classResult[1]],
    ['매일 / 계획 없음', compared ? `${fmt(result[2])}만 / ${fmt(result[3])}만` : '비교 안 함', same],
  ]
  return <div className="c13-ask" role="group" aria-label="기준을 한 문장씩 넣을 때마다 표와 결과 숫자가 바뀌는 실험">
    <section className="c13-ask-mine">
      <header><b>“{request}”</b><span>{picked.length} / {aiRules.length} 문장 붙임</span></header>
      <div className="c13-ask-lines">{aiRules.map(rule => <button key={rule.id} type="button" aria-pressed={on.has(rule.id)} data-last={last === rule.id || undefined} onClick={() => toggle(rule.id)}>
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
      <p className="c13-ask-change" data-by={last && on.has(last) ? 'me' : 'ai'} aria-live="polite">{last ? changes[last][on.has(last) ? 0 : 1] : '왼쪽 줄을 하나씩 누르면 표가 바뀝니다'}</p>
      <div className="c13-ask-table"><table>
        <thead><tr>{['번호', '거주국', '나이', '연차', 'AI 사용', '연봉(달러)', '월급'].map(name => <th key={name}>{name}</th>)}</tr></thead>
        <tbody>{people.map(person => {
          const out = outOf(person, on)
          const pay = person.pay ?? (on.has('blank') ? 175000 : 101762)
          const won = pay / 12 * (on.has('pay') ? 1458 : 1400)
          const monthly = won < 10000 ? fmt(Math.floor(won)) + '원' : fmt(Math.round(won / 10000)) + '만'
          return <tr key={person.no} data-out={out ? '' : undefined}>
            <th scope="row">{person.no}</th>
            {person.no === 3855 ? cell('korea', on.has('korea') ? 'South Korea' : <>Republic<br />of Korea</>) : <td>{person.country}</td>}
            <td>{person.age}</td>
            {person.no === 2057 ? cell('years', on.has('years') ? '빈칸' : person.years) : <td>{person.years}</td>}
            {person.ai !== '가끔' && compared && !out ? cell('compare', person.ai) : <td>{person.ai}</td>}
            {person.pay === null ? cell('blank', fmt(pay)) : <td>{fmt(pay)}</td>}
            {out ? <td className="c13-ask-why" data-by={on.has(out.rule) ? 'me' : 'ai'} data-now={last === out.rule || undefined}><span key={out.why}>{out.why}</span></td>
              : person.no === 132 || person.no === 66 ? <td data-by={on.has('cut') ? 'me' : 'ai'} data-now={last === 'cut' || last === 'pay' || undefined}><span key={monthly}>{monthly}</span></td>
                : <td data-now={last === 'pay' || undefined}><span key={monthly}>{monthly}</span></td>}
          </tr>
        })}</tbody>
      </table></div>
      <dl>{totals.map(([name, value, ok]) => <div key={name} data-same={ok}><dt>{name}</dt><dd key={value}>{value}</dd></div>)}</dl>
    </section>
    <footer><small>실제 응답 여섯 개입니다. AI가 고른 처리는 수업용 예시이고, 숫자는 그 처리로 실제 자료를 계산한 값입니다.</small>
      <CopyButton text={mine} label="내 프롬프트 복사" /><CopyButton text={fullPrompt} label="아홉 단계 예시 복사" /></footer>
  </div>
}
