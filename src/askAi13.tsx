import { PromptLab, type PromptAnswer, type PromptRule } from './promptLab'

/* Lecture 13 · chapter 13-9, last scene: asking AI to redo the cleaning. It comes after every result is known,
   because its numbers include the monthly pay (13-5) and the two AI-use groups (13-8). */

/* Every sentence states one decision made in 13-3 to 13-5, so a real AI can reach the class result. The four that
   change the pay (blank, target, cut, pay) were run on the survey file in all 16 combinations; the AI's own choice
   when a sentence is missing (mean fill, everyone, IQR cut, 1,400 won) is an assumed example. */
const aiRules: readonly PromptRule[] = [
  { id: 'korea', label: '한국 이름', sentence: '거주국이 정확히 Republic of Korea인 것만 South Korea로 바꿔 줘.', assumption: '한국이 두 나라로 나뉘어 있어요.' },
  { id: 'blank', label: '연봉 빈칸', sentence: '연봉이 비어 있는데 통화가 미국 달러이고 원래금액이 0보다 크면 그 금액을 연봉에 넣어 줘. 다른 빈칸은 채우지 마.', assumption: '연봉 빈칸을 모두 평균으로 채웠어요.' },
  { id: 'years', label: '연차 모순', sentence: '나이 구간에서 가장 많은 나이보다 연차가 더 길면 연차만 빈칸으로 바꿔 줘.', assumption: '나이보다 긴 연차 53개를 그대로 뒀어요.' },
  { id: 'target', label: '분석 대상', sentence: '직장인이거나 프리랜서이고, 직업이 개발자인 사람만 남겨 줘.', assumption: '학생과 은퇴한 사람도 넣었어요.' },
  { id: 'cut', label: '연봉 기준', sentence: '연봉이 비어 있거나, 1,000달러보다 적거나, 999,999달러 이상인 사람은 빼 줘.', assumption: 'IQR 경계 밖의 연봉을 지웠어요.' },
  { id: 'pay', label: '월급 계산', sentence: '연봉을 12로 나누고 1458을 곱해서 월급을 만들어 줘.', assumption: '환율을 1,400원으로 정했어요.' },
]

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

function aiAnswer(on: ReadonlySet<string>): PromptAnswer {
  const count = aiRules.filter(rule => on.has(rule.id)).length
  const result = aiResults[['blank', 'target', 'cut', 'pay'].map(id => on.has(id) ? '1' : '0').join('')]
  const same = result.every((value, i) => value === classResult[i])
  const all = count === aiRules.length
  return {
    verdict: all ? '수업과 같음' : same ? '숫자만 같음' : '수업과 다름', tone: all ? 'good' : same ? 'info' : 'warn',
    text: <p>{all ? '알려 준 기준대로 처리했어요. 네 숫자가 모두 수업과 같습니다.' : same ? '네 숫자는 수업과 같아요. 그런데 자료에는 정리되지 않은 곳이 남아 있습니다.' : count ? '알려 준 기준은 지켰어요. 나머지는 제가 정했습니다.' : '정리했어요. 기준은 모두 제가 정했습니다.'}</p>,
    detail: <><table className="out-table c13-table c13-ai-result">
      <thead><tr><th /><th>AI</th><th>수업</th></tr></thead>
      <tbody>{['남은 사람', '평균 월급', '매일 사용', '계획 없음'].map((name, i) => <tr key={name}><th>{name}</th>
        <td data-same={result[i] === classResult[i]}>{result[i].toLocaleString()}{i ? '만' : '명'} {result[i] === classResult[i] ? '✓' : '≠'}</td><td>{classResult[i].toLocaleString()}{i ? '만' : '명'}</td></tr>)}</tbody>
    </table><small>수업용 예시입니다. 숫자는 그 처리로 실제 자료를 계산한 값입니다.</small></>,
  }
}

/** The prompt sent to ChatGPT on 2026-12-30: nine steps, every number equal to the notebooks. */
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

export function AskAi() {
  return <PromptLab label="기준을 한 문장씩 넣을 때마다 AI의 처리와 결과 숫자가 바뀌는 실험" request="이 데이터 정리해 줘." rules={aiRules} answer={aiAnswer} fullPrompt={fullPrompt} />
}
