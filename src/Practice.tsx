import { useState, type FormEvent } from 'react'
import { expenseSum, expenses, foodSum, missingPolicies, notebookUrl, problems, readAmount, won } from './course'
import { Icon } from './icons'

type Feedback = { ok: boolean; message: string }

export function Practice({ index, navigate, completed, markCompleted }: {
  index: number; navigate: (index: number) => void; completed: (id: string) => boolean; markCompleted: (id: string) => void
}) {
  const [answers, setAnswers] = useState(['', ''])
  const [choice, setChoice] = useState('')
  const [hint, setHint] = useState(false)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const problemId = 'practice-' + index
  const problem = problems[index]
  const isDone = completed(problemId)
  const isAmount = index < 2

  function setAnswer(position: number, value: string) {
    setAnswers(current => current.map((answer, i) => i === position ? value : answer))
    setFeedback(null)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    let result: Feedback
    if (index === 0) {
      const total = readAmount(answers[0])
      const food = readAmount(answers[1])
      if (total === null || food === null) result = { ok: false, message: '두 칸에 금액을 숫자로 입력해 주세요.' }
      else if (total === expenseSum && food === foodSum) result = { ok: true, message: '전체 지출은 ' + won(expenseSum) + ', 식비 합계는 ' + won(foodSum) + '이에요. 식비에는 버스 요금이 들어가지 않아요.' }
      else if (total !== expenseSum && food !== foodSum) result = { ok: false, message: '전체 지출에는 세 항목을 모두, 식비에는 식비 두 항목만 더해 보세요.' }
      else result = { ok: false, message: total !== expenseSum ? '식비 합계는 맞았어요. 전체 지출에 세 항목을 모두 더했는지 확인해 보세요.' : '전체 지출은 맞았어요. 식비에 교통비를 포함했는지 확인해 보세요.' }
    } else if (index === 1) {
      const amount = readAmount(answers[0])
      result = amount === foodSum - 5000
        ? { ok: true, message: '기존 식비 ' + won(foodSum) + '에서 환불 5,000원을 한 번 빼면 ' + won(foodSum - 5000) + '이에요.' }
        : { ok: false, message: amount === null ? '환불 반영 식비를 숫자로 입력해 주세요.' : '카페와 점심을 더한 식비에서 환불을 한 번만 빼 보세요.' }
    } else if (index === 2) {
      const policy = missingPolicies[Number(choice)]
      result = choice !== '' && policy && answers[0].trim()
        ? { ok: true, message: '선택한 규칙의 결과를 확인해 보세요. ' + policy.outcome }
        : { ok: false, message: '처리할 방법을 선택하고 이유를 적어 주세요.' }
    } else {
      result = choice === 'join'
        ? { ok: true, message: '숫자는 더해서 20000이 되고, 문자열은 이어 붙여서 10,000원10,000원이 돼요.' }
        : { ok: false, message: '따옴표 안에 있는 금액은 글자예요. 두 글자를 그대로 이어 붙여 보세요.' }
    }
    setFeedback(result)
    if (result.ok) markCompleted(problemId)
  }

  const goals = [
    ['전체 지출 예상하기', '식비 합계 예상하기'], ['환불을 한 번 빼기'],
    ['처리 규칙 고르기', '선택한 이유 설명하기'], ['숫자의 덧셈과 문자열 이어 붙이기 구분하기'],
  ]

  return (
    <>
      <main id="main" className="main-content">
        <div className="page-heading"><div><p className="eyebrow">강의 00 · AI와 코딩 <span>/</span> 문제 {index + 1}</p><h1 tabIndex={-1}>{problem.title}</h1><p>{problem.prompt}</p></div></div>
        <form className="panel problem" onSubmit={submit}>
          {isAmount && <table className="expense-table">
            <caption className="sr-only">지출 내역</caption>
            <thead><tr><th scope="col">내역</th><th scope="col">분류</th><th scope="col">금액</th></tr></thead>
            <tbody>
              {(index === 0 ? expenses : expenses.filter(item => item.category === '식비')).map(item => <tr key={item.name}><th scope="row">{item.name}</th><td><span className={'category ' + (item.category === '식비' ? 'food' : '')}>{item.category}</span></td><td>{won(item.amount)}</td></tr>)}
              {index === 1 && <tr><th scope="row">카페 환불</th><td><span className="category">환불</span></td><td>−5,000원</td></tr>}
            </tbody>
          </table>}
          {isAmount && <div className="answer-fields">
            {(index === 0 ? ['전체 지출', '식비 합계'] : ['환불 반영 식비']).map((label, i) => <label className="field" key={label}>{label}<span className="money-input"><input value={answers[i]} inputMode="numeric" autoComplete="off" onChange={event => setAnswer(i, event.target.value)} /><span aria-hidden="true">원</span></span></label>)}
          </div>}
          {index === 2 && <>
            <fieldset><legend>처리 방법 선택</legend><div className="options">{missingPolicies.map((policy, i) => <label className="option" key={policy.name}><input type="radio" name="policy" value={i} checked={choice === String(i)} onChange={event => { setChoice(event.target.value); setFeedback(null) }} />{policy.name}</label>)}</div></fieldset>
            <label className="field">이 방법을 고른 이유<textarea rows={3} value={answers[0]} onChange={event => setAnswer(0, event.target.value)} /></label>
          </>}
          {index === 3 && <>
            <pre className="sample-code"><code>{'print(10000 + 10000)\nprint("10,000원" + "10,000원")'}</code></pre>
            <fieldset><legend>두 번째 줄의 출력은 무엇일까요?</legend><div className="options">
              {[['number', '20000'], ['format', '20,000원'], ['join', '10,000원10,000원']].map(([value, label]) => <label className="option" key={value}><input type="radio" name="output" value={value} checked={choice === value} onChange={event => { setChoice(event.target.value); setFeedback(null) }} />{label}</label>)}
            </div></fieldset>
          </>}
          <div className="actions"><button className="primary" type="submit">{index === 2 ? '처리 결과 확인' : '답 확인'}</button><button type="button" className="quiet" aria-expanded={hint} onClick={() => setHint(value => !value)}>{hint ? '힌트 닫기' : '힌트 보기'}</button></div>
          {hint && <p className="hint" role="status">{problem.hint}</p>}
          {feedback && <p className={'feedback ' + (feedback.ok ? 'success' : 'try-again')} role="status">{feedback.message}</p>}
        </form>
        <nav className="problem-nav" aria-label="문제 이동">
          <span>문제 {index + 1} / {problems.length}</span>
          <div className="actions">
            {index > 0 && <button className="quiet" onClick={() => navigate(index - 1)}>이전 문제</button>}
            {index < problems.length - 1 && <button className="quiet" onClick={() => navigate(index + 1)}>다음 문제</button>}
          </div>
        </nav>
      </main>
      <aside aria-label="풀이 안내" className="right-rail">
        <section className="panel guide"><h2>풀이 안내</h2><p>답을 먼저 예상해 보고, 확인한 뒤 실제 결과와 비교해 보세요.</p>{index === 2 && <p>선택한 규칙에 따라 합계가 달라질 수 있어요.</p>}</section>
        <section className="panel"><h2>실습 자료</h2><a className="text-link" href={notebookUrl} target="_blank" rel="noreferrer"><Icon name="file" /> 원본 노트북 열기</a></section>
        <section className="panel"><h2>학습 목표</h2><ul className="checklist">
          {goals[index].map(goal => <li key={goal}><span className={'checkmark' + (isDone ? ' checked' : '')} aria-label={isDone ? '완료' : '아직 완료하지 않음'}>{isDone && <Icon name="check" size={14} />}</span>{goal}</li>)}
        </ul></section>
        {index === 3 && isDone && <section className="panel"><h2>AI와 함께 생각해 보기</h2><p>코드를 요청하기 전에 지출 정리에 필요한 자료와 처리 규칙부터 질문해 달라고 해 보세요.</p></section>}
      </aside>
    </>
  )
}
