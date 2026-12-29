import { Icon } from './icons'

/* Pictures for the text-only openers of lecture 13. Each one draws what the question is about with the survey's own
   tables and files, in plain HTML so it stays readable at any size. A value the scene is about to show is a '?'. */

const Ask = () => <b className="op13-ask">?</b>

/** 13-1 scene 2: the code runs without an error, but is the result worth trusting? */
export function CodeTrust() {
  return <div className="op13 op13-trust">
    <code className="op13-code">data.groupby("직무")["연봉"].mean()</code>
    <Icon name="arrow" size={26} />
    <div className="op13-card">
      <header><span>직무별 평균 연봉</span><b data-tone="ok"><Icon name="check" size={16} /> 에러 없음</b></header>
      {['백엔드', '프론트엔드', 'AI/ML'].map(name => <p className="op13-row" key={name}><span>{name}</span><Ask /></p>)}
    </div>
  </div>
}

/** 13-1 scene 4: a blank and one dollar in the same column; the other answers are still covered. */
export function TwoAnswers() {
  return <div className="op13 op13-answers">
    {[['응답 하나', ''], ['다른 응답', '1달러']].map(([name, pay]) => <div className="op13-card" key={name}>
      <header><span>{name}</span></header>
      <p className="op13-pay" data-blank={!pay || undefined}><small>연봉</small><strong>{pay || '빈칸'}</strong></p>
      <p className="op13-row"><span>통화</span><Ask /></p>
      <p className="op13-row"><span>원래금액</span><Ask /></p>
    </div>)}
  </div>
}

/** 13-1 scene 6: the three questions, each with an empty line for the student's own guess. */
export function MyGuess() {
  return <ol className="op13 op13-guess">
    {['어떤 직무가 가장 많이 받을까?', '언어가 많으면 월급도 많을까?', 'AI를 매일 쓰면 도움이 될까?'].map((question, i) => <li className="op13-card" key={question}>
      <b>{i + 1}</b><div><strong>{question}</strong><p>내 예상<i /></p></div>
    </li>)}
  </ol>
}

/** 13-1 scene 8: two files saved in different ways go to the same reading code. */
export function TwoFiles() {
  return <div className="op13 op13-files">
    {[['연봉 표', 'SO2025_Salary.csv', 'utf8'], ['기술 표', 'SO2025_Skills.csv', 'euc-kr']].map(([name, file, encoding]) => <div className="op13-card" key={file} data-tone={encoding}>
      <Icon name="file" size={34} /><strong>{name}</strong><code>{file}</code><b>{encoding}</b>
    </div>)}
    <code className="op13-code">pd.read_csv( <Ask /> )</code>
  </div>
}
