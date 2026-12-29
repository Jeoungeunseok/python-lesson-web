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

/** 13-2 scene 7: a blank and one dollar in the same column; the other answers are still covered. */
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

/** 13-1 scene 4: the three questions, each with an empty line for the student's own guess. */
export function MyGuess() {
  return <ol className="op13 op13-guess">
    {['어떤 직무가 가장 많이 받을까?', '언어가 많으면 월급도 많을까?', 'AI를 매일 쓰면 도움이 될까?'].map((question, i) => <li className="op13-card" key={question}>
      <b>{i + 1}</b><div><strong>{question}</strong><p>내 예상<i /></p></div>
    </li>)}
  </ol>
}

/** 13-1 scene 6: two files saved in different ways go to the same reading code. */
export function TwoFiles() {
  return <div className="op13 op13-files">
    {[['연봉 표', 'SO2025_Salary.csv', 'utf8'], ['기술 표', 'SO2025_Skills.csv', 'euc-kr']].map(([name, file, encoding]) => <div className="op13-card" key={file} data-tone={encoding}>
      <Icon name="file" size={34} /><strong>{name}</strong><code>{file}</code><b>{encoding}</b>
    </div>)}
    <code className="op13-code">pd.read_csv( <Ask /> )</code>
  </div>
}

/* ---------- 13-2 to 13-4 ---------- */

/** 13-2 scene 2: every column has the same number of cells; how far each is filled is not shown yet. */
export function FilledCells() {
  return <div className="op13"><div className="op13-card">
    <header><span>전체 행</span><span>49,191개</span></header>
    {['나이', '연봉', '거주국'].map(name => <p className="op13-row op13-track" key={name}><span>{name}</span><i /><Ask /></p>)}
  </div></div>
}

/** 13-2 scene 6: one country under two names. */
export function TwoNames() {
  return <div className="op13 op13-pair">
    {[['South Korea', '48명'], ['Republic of Korea', '38명']].map(([name, count]) => <div className="op13-card op13-tag" key={name}><strong>{name}</strong><b>{count}</b></div>)}
    <p className="op13-card op13-sum">한국에 사는 응답자 <Ask /> 명</p>
  </div>
}

/** 13-3 scene 3: the same mean goes into every blank. About half of the pay column is blank. */
export function SameFill() {
  const blank = [1, 2, 4, 7, 8, 11, 12, 14, 15, 17]
  return <div className="op13"><div className="op13-card">
    <header><span>연봉 열</span><span>빈칸 25,244칸</span></header>
    <div className="op13-cells" aria-hidden="true">{Array.from({ length: 20 }, (_, i) => <i key={i} data-blank={blank.includes(i) || undefined} />)}</div>
    <p className="op13-row"><span>빈칸마다 넣을 값</span><strong>평균 연봉</strong></p>
    <p className="op13-row"><span>채운 뒤의 자료</span><Ask /></p>
  </div></div>
}

/** 13-4 scene 2: pay in order, with no border drawn yet. */
export function WhereToCut() {
  return <div className="op13"><div className="op13-card">
    <header><span>작은 순으로 세운 연봉</span></header>
    <div className="op13-line" aria-hidden="true">{[3, 24, 32, 38, 43, 47, 50, 53, 57, 62, 69, 97].map(x => <i key={x} style={{ left: `${x}%` }} />)}</div>
    <p className="op13-row"><span>가장 작은 값</span><strong>1달러</strong></p>
    <p className="op13-row"><span>가운데 값</span><strong>75,410달러</strong></p>
    <p className="op13-row"><span>가장 큰 값</span><strong>5.6 × 10<sup>74</sup>달러</strong></p>
    <p className="op13-row"><span>선을 그을 곳</span><Ask /></p>
  </div></div>
}

/** 13-4 scene 4: the two answers on one time line; the start age is left for the student to work out. */
export function StartAge() {
  return <div className="op13"><div className="op13-card op13-age">
    <p><span>일을 시작한 나이</span><Ask /></p>
    <div><strong>연차 40년</strong><Icon name="arrow" size={24} /></div>
    <p><span>지금 나이</span><strong>25~34세</strong></p>
  </div></div>
}

/** 13-4 scene 8: three cut-offs, one unknown result each. */
export function ThreeCuts() {
  return <div className="op13"><div className="op13-card op13-table">
    <header><span>이보다 적으면 보류</span><span>평균 월급</span></header>
    {['100달러', '1,000달러', '10,000달러'].map(cut => <p className="op13-row" key={cut}><strong>{cut}</strong><Ask /></p>)}
  </div></div>
}

/* ---------- 13-5 to 13-6 ---------- */

/** 13-5 scene 2: from yearly dollars to monthly won, the two steps missing. */
export function PaySteps() {
  return <div className="op13"><div className="op13-card op13-path">
    <p><small>있는 값</small><strong>연봉 · 달러</strong></p>
    <span><Icon name="arrow" size={24} /><Ask /><Ask /><Icon name="arrow" size={24} /></span>
    <p><small>필요한 값</small><strong>월급 · 원</strong></p>
  </div>
  <p className="op13-card op13-sum">1달러 = 1,458원</p></div>
}

/** 13-5 scene 3: one person's two answers in different units; which one is high among all answers is open. */
export function TwoUnits() {
  return <div className="op13 op13-pair">
    {[['연봉', '61,256', '달러'], ['연차', '8', '년']].map(([name, value, unit]) => <div className="op13-card op13-tag" key={name}><span>{name}</span><b>{value}</b><strong>{unit}</strong></div>)}
    <p className="op13-card op13-sum">다른 응답자보다 큰 쪽 <Ask /></p>
  </div>
}

/** 13-5 scene 5: answers from many countries in one pile. */
export function MixedCountries() {
  const people = [0, 1, 2, 0, 0, 2, 1, 0, 2, 0, 1, 0, 2, 0, 1, 0, 0, 2, 1, 0]
  return <div className="op13"><div className="op13-card">
    <header><span>나라가 섞인 응답</span><span>19,024명</span></header>
    <div className="op13-people" aria-hidden="true">{people.map((country, i) => <i key={i} data-c={country} />)}</div>
    {['미국', '인도', '독일'].map((name, i) => <p className="op13-row" key={name}><span className="op13-key" data-c={i}>{name} 평균</span><Ask /></p>)}
  </div></div>
}

/** 13-6 scene 3: the same job in two countries. */
export function SameJob() {
  return <div className="op13 op13-pair">
    {['미국', '인도'].map(name => <div className="op13-card op13-tag" key={name}><Icon name="user" size={34} /><strong>AI/ML 엔지니어</strong><span>{name} 거주</span><p>평균 월급 <Ask /></p></div>)}
  </div>
}

/** 13-6 scene 5: hypothesis 1 split into its two claims. */
export function TwoClaims() {
  return <ol className="op13 op13-guess">
    {['직무에 따라 월급이 다르다', 'AI/ML 엔지니어가 가장 많이 받는다'].map((claim, i) => <li className="op13-card" key={claim}>
      <b>{i + 1}</b><div><strong>{claim}</strong><p>판단 <Ask /></p></div>
    </li>)}
  </ol>
}

/* ---------- 13-7 to 13-9 ---------- */

/** 13-7 scene 2: pay and languages sit in different tables; the shared column is not named. */
export function TwoTables() {
  return <div className="op13 op13-pair op13-join">
    {[['월급', '19,024명'], ['사용언어', '49,191명']].map(([name, count]) => <div className="op13-card op13-tag" key={name}><Icon name="table" size={34} /><strong>{name}</strong><span>{count}</span></div>)}
    <p className="op13-card op13-sum">두 표를 잇는 열 <Ask /></p>
  </div>
}

/** 13-7 scene 4: which column moves with pay the most? */
export function WithPay() {
  return <div className="op13"><div className="op13-card">
    <header><span>월급과 함께 움직일까?</span></header>
    {['언어 개수', '연차', '코딩기간'].map(name => <p className="op13-row op13-with" key={name}><span>{name}</span><i /><Ask /><i /><span>월급</span></p>)}
  </div></div>
}

/** 13-8 scene 3: the two means just seen, drawn from zero; the reason is open. */
export function PayGap() {
  return <div className="op13"><div className="op13-card">
    <header><span>평균 월급</span></header>
    {([['매일 사용', 1145], ['사용 안 함 · 계획 없음', 1247]] as const).map(([name, pay]) => <div className="op13-bar" key={name}>
      <p><span>{name}</span><strong>{pay.toLocaleString('ko-KR')}만 원</strong></p><i style={{ width: `${pay / 1247 * 100}%` }} />
    </div>)}
    <p className="op13-row"><span>차이가 나는 이유</span><Ask /></p>
  </div></div>
}

/** 13-8 scene 5: one direction is known, two are not. */
export function WhichHigher() {
  return <div className="op13"><div className="op13-card op13-table">
    <header><span>비교하는 범위</span><span>평균이 높은 쪽</span></header>
    <p className="op13-row"><span>전체 나라</span><strong>계획 없음</strong></p>
    <p className="op13-row"><span>여섯 나라를 합치면</span><Ask /></p>
    <p className="op13-row"><span>나라별로 나누면</span><Ask /></p>
  </div></div>
}

/** 13-9 scene 2: three bare results without what they mean. */
export function BareNumbers() {
  return <ol className="op13 op13-bare">
    {[['가설 1 · AI/ML 순위', '5위'], ['가설 2 · 상관계수', '0.05'], ['가설 3 · 전체와 여섯 나라', '방향이 다름']].map(([name, value]) => <li className="op13-card" key={name}><span>{name}</span><strong>{value}</strong></li>)}
  </ol>
}

/** 13-9 scene 4: the three judgements and an empty answer to Jiwoo. */
export function AnswerJiwoo() {
  return <div className="op13"><div className="op13-card">
    {[['직무', '일부 지지'], ['언어 개수', '근거 부족'], ['AI 사용', '보류']].map(([name, verdict]) => <p className="op13-row" key={name}><span>{name}</span><b className="op13-verdict">{verdict}</b></p>)}
  </div>
  <div className="op13-card op13-letter"><strong><Icon name="user" size={24} /> 지우에게</strong><i /><i /></div></div>
}
