import { ChapterNav, LessonDetail } from './Lecture'
import { useState, type FormEvent } from 'react'
import { cafeTotal, notebookUrl, readAmount, won } from './course'
import { Icon } from './icons'

const steps = ['예상', '결과 확인', '조건 변경', '이유 설명']
const studyOrder = [
  '실행 전에 자료와 규칙을 보고 합계를 예상합니다.',
  '영수증이 나오면 예상과 비교하고, 차이가 있으면 가격·수량·계산식을 확인합니다.',
  '아메리카노 수량이나 환불 중 하나씩만 바꾸고 다시 예상합니다.',
  '무엇을 바꿨고 그 때문에 합계가 얼마나 달라졌는지 말합니다.',
]

function Cup({ x, y, added }: { x: number; y: number; added: boolean }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <ellipse cy="74" rx="23" ry="9" fill="#829fc7" opacity=".3" />
      {added && <ellipse cy="66" rx="29" ry="12" fill="#b6e2fa" stroke="#368ccd" strokeWidth="2" />}
      <path d="M-20 13 -15 64Q0 76 15 64L20 13Z" fill="#8c5a45" stroke="#2f3c56" strokeWidth="2" />
      <path d="M-13 23 -10 59" stroke="#e4ac87" strokeWidth="4" strokeLinecap="round" opacity=".75" />
      <ellipse cy="13" rx="20" ry="8" fill="#c78154" stroke="#2f3c56" strokeWidth="2" />
      <path d="M3 17 10-17" stroke="#e9f8ff" strokeWidth="7" strokeLinecap="round" />
      <path d="M3 17 10-17" stroke="#2c8f94" strokeWidth="2.5" strokeLinecap="round" />
      <path d="m-10 8 6-3 6 5-3 5-8 0zm14 8 4-5 8 1-2 6-6 2" fill="#f9d3a2" opacity=".88" />
    </g>
  )
}

function Scene({ cups, refunded, receipt, preview, playing, paused, sequence, onPrinted }: {
  cups: number; refunded: boolean; receipt: boolean; preview: boolean; playing: boolean; paused: boolean;
  sequence: number; onPrinted: () => void
}) {
  const total = cafeTotal(cups, refunded ? 5000 : 0)
  const formula = '4,500 × ' + cups + ' + 5,000' + (refunded ? ' − 5,000' : '')
  return (
    <svg className="scene-svg" viewBox="0 0 800 380" role="img" aria-label={'주문에서 계산대와 영수증으로 이어지는 흐름. 아메리카노 ' + cups + '잔, 카페라테 1잔.'}>
      <defs>
        <marker id="arrowhead" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto">
          <path d="m1 1 8 4-8 4z" fill="#627ab0" />
        </marker>
      </defs>
      <path d="M55 297 194 242 282 278 142 335ZM55 297v22l87 36v-20m0 20 140-57v-20" fill="#aac5e9" stroke="#344b76" strokeWidth="2" strokeLinejoin="round" />
      <path d="M55 297 194 242 282 278 142 335Z" fill="#e3edf9" stroke="#344b76" strokeWidth="2" strokeLinejoin="round" />
      {Array.from({ length: cups }, (_, i) => <Cup key={i} x={84 + i * 35} y={222 - i * 13} added={i === 2} />)}
      <g transform="translate(206 283)">
        <ellipse cy="9" rx="31" ry="13" fill="#f7fbff" stroke="#3d527e" strokeWidth="2" />
        <path d="M17-10c20-13 26 12 4 14" fill="none" stroke="#48628a" strokeWidth="4" />
        <path d="M-23-14Q-22 10 0 12 22 10 23-14" fill="#e0e9fa" stroke="#405984" strokeWidth="2" />
        <ellipse cy="-14" rx="23" ry="10" fill="#be8567" stroke="#405984" strokeWidth="2" />
        <path d="M0-10c-8-4-9-8-4-9 2 0 3 1 4 2 2-3 7-3 7 0 0 2-3 5-7 7Z" fill="#fff0d7" />
      </g>
      <path d="M272 253 335 223M480 192l75-36" fill="none" stroke="#627ab0" strokeDasharray="6 6" strokeWidth="2" markerEnd="url(#arrowhead)" />
      <g key={'register-' + sequence} transform="translate(323 177)" stroke="#304b83" strokeWidth="2" strokeLinejoin="round">
        <path d="M0 68 104 29 169 58 65 101 0 84Z" fill="#a9bfe7" />
        <path d="M0 68 104 29 169 58 65 101Z" fill="#e5edf9" />
        <path d="M19 57 25 9 115-22l36 50-79 33v20Z" fill="#829ad1" />
        <path d="M25 9 82 32l-10 49-53-24Z" fill="#5274ac" />
        <path d="M82 32 115-22l36 50-79 33Z" fill="#bdcefb" />
        <path d="m88 27 19-28 24-10-18 28Z" fill="#a9f0e5" className="register-screen" />
        <path d="m95 43 10-5 6 5-10 5zm17-7 10-5 6 5-10 5zm16-7 10-5 6 5-10 5zm-33 25 10-5 6 5-10 5zm17-7 10-5 6 5-10 5zm16-7 10-5 6 5-10 5z" fill="#f9fbff" strokeWidth="1" />
      </g>
      <g transform="translate(590 177)" stroke="#425894" strokeWidth="2" strokeLinejoin="round">
        <path d="M0 4 85-25l72 30v18l-84 35L0 25Z" fill="#a9bdf4" />
        <path d="M0 4 85-25l72 30-84 34Z" fill="#cddaff" />
        <path d="m34 7 53-21 37 15-53 20Z" fill="#728cc6" />
      </g>
      <g key={sequence} className={'scene-motion' + (paused ? ' is-paused' : '')} data-motion={preview ? 'preview' : playing ? 'run' : 'idle'}>
        {(preview || playing) && <g className="order-ticket" aria-hidden="true">
          <circle r="27" fill="#9eaaff" opacity=".32" />
          <rect x="-20" y="-14" width="40" height="28" rx="5" fill="#4156cc" stroke="#fff" strokeWidth="2" />
          <path d="M-8-3H8M-8 2H3" stroke="#fff" strokeWidth="2" />
        </g>}
        <g className={playing ? 'receipt-print' : preview ? 'receipt-preview' : undefined} onAnimationEnd={playing ? onPrinted : undefined}>
          <path d="M603 194Q626 168 638 131l17-52q6-17 24-12l69 22q-13 1-17 19l-16 55q-10 34-27 53Z" fill="#fff" stroke="#304b83" strokeWidth="2.5" strokeLinejoin="round" />
          <text x="661" y="111" className="svg-receipt-label">영수증</text>
          <text x="642" y="142" className="svg-total">{receipt ? won(total) : '—'}</text>
          <path d="m634 155 57 16m-62-4 38 11" stroke="#b8cae9" strokeWidth="3" strokeLinecap="round" />
        </g>
      </g>
      <g className="svg-label">
        <text x="126" y="375">주문</text><text x="379" y="302">계산대</text><text x="635" y="264">영수증 출력</text>
      </g>
      <g transform="translate(325 87)">
        <rect width="238" height="41" rx="8" fill="#fff" stroke="#c7d7ee" />
        <text x="119" y="26" textAnchor="middle" className="svg-formula">{formula}</text>
      </g>
      {cups === 3 && <g transform="translate(147 158)">
        <rect width="55" height="27" rx="8" fill="#425ade" />
        <text x="27" y="19" textAnchor="middle" fill="white" fontSize="13" fontWeight="750">+1잔</text>
      </g>}
    </svg>
  )
}

export function Cafe({ completed, markCompleted }: { completed: (id: string) => boolean; markCompleted: (id: string) => void }) {
  const [step, setStep] = useState(0)
  const [cups, setCups] = useState(2)
  const [refunded, setRefunded] = useState(false)
  const [prediction, setPrediction] = useState('')
  const [message, setMessage] = useState('')
  const [result, setResult] = useState<number | null>(null)
  const [previous, setPrevious] = useState<number | null>(null)
  const [sequence, setSequence] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [paused, setPaused] = useState(() => typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [reason, setReason] = useState('')
  const total = cafeTotal(cups, refunded ? 5000 : 0)
  const initial = cafeTotal(2)
  const preview = step === 0

  function replay() {
    if (!preview) return play()
    setSequence(value => value + 1)
    setPaused(false)
  }

  function play() {
    setSequence(value => value + 1)
    setPlaying(true)
    setPaused(false)
  }

  function finishPrint() {
    setPlaying(false)
    setResult(total)
    if (step === 1) markCompleted('cafe-result')
    if (step === 2 && previous !== null) markCompleted('cafe-change')
  }

  function submitPrediction(event: FormEvent) {
    event.preventDefault()
    if (readAmount(prediction) === null) {
      setMessage('금액을 숫자로 입력해 주세요.')
      return
    }
    markCompleted('cafe-predict')
    setMessage('')
    setStep(1)
    play()
  }

  function changeOrder(quantity: number, refund: boolean) {
    if (quantity < 1 || quantity > 5) return
    setPrevious(result ?? initial)
    setCups(quantity)
    setRefunded(refund)
    play()
  }

  function navigate(index: number) {
    setStep(index)
    setMessage('')
    setPlaying(false)
    setPaused(false)
    if (index <= 1) {
      setCups(2)
      setRefunded(false)
      setPrevious(null)
      setResult(index === 1 ? initial : null)
    }
  }

  const guideTitles = ['합계를 먼저 예상해 보세요', '예상과 결과를 비교해 보세요', '조건을 하나 바꿔 보세요', '합계가 왜 바뀌었나요?']
  const aims = [
    ['cafe-predict', '주문 금액 예상하기'], ['cafe-result', '예상과 결과 비교하기'],
    ['cafe-change', '조건 하나 바꿔 보기'], ['cafe-reason', '합계 변화 설명하기'],
  ]
  return (
    <>
      <main id="main" className="main-content cafe-lesson">
        <div className="page-heading cafe-heading">
          <div><p className="eyebrow">Chapter 0 <span>/</span> 0-4</p><h1 tabIndex={-1}>카페 영수증 실험</h1><p>수량이나 환불이 달라지면 합계는 어떻게 바뀔까요?</p></div>
          <dl className="totals" aria-live="polite">
            {previous !== null && <div><dt>이전 합계</dt><dd>{won(previous)}</dd></div>}
            <div className="current-total"><dt>현재 합계</dt><dd>{playing ? '계산 중' : result === null ? '—' : won(result)}</dd></div>
          </dl>
        </div>
        <ChapterNav index={3} />
        <div className="workbench">
          <div className="transport">
            <button className="quiet" type="button" onClick={replay}><Icon name="replay" size={16} /> 다시 보기</button>
            <button className="quiet" type="button" disabled={!preview && !playing} onClick={() => setPaused(value => !value)}><Icon name={paused ? 'play' : 'pause'} size={16} /> {paused ? '재생' : '일시정지'}</button>
          </div>
          <Scene cups={cups} refunded={refunded} receipt={result !== null && !playing} preview={preview} playing={playing} paused={paused} sequence={sequence} onPrinted={finishPrint} />
          <p className="motion-caption">{preview ? '주문 흐름 미리보기 · 예상 금액을 입력하면 실제 합계를 확인할 수 있어요.' : '주문 → 계산대 → 영수증'}</p>
        </div>
        <nav aria-label="실습 순서" className="stepbar">
          <strong>실습 순서</strong>
          {steps.map((label, index) => <button key={label} className={index === step ? 'selected' : ''} aria-current={index === step ? 'step' : undefined} type="button" disabled={playing || index > step} onClick={() => navigate(index)}>{label}</button>)}
          <span>{step + 1} / 4</span>
        </nav>
        <div className="cafe-notes">
          <LessonDetail label="실습 방법·오류 확인">
            <p>이번 챕터에서는 실습 순서를 익힙니다. 파이썬 설치와 첫 코드 실행은 Chapter 1에서 합니다.</p>
            <ol className="lesson-list-notes">{studyOrder.map((description, index) => <li key={description}><strong>{steps[index]}</strong><span>{description}</span></li>)}</ol>
            <p>에러 메시지에서 위치와 이유를 확인하세요. AI에게 물어볼 때는 실행한 코드, 예상한 결과, 실제 결과나 오류 메시지를 함께 전달하세요. 설명을 읽은 뒤 같은 예제를 직접 실행해 확인합니다.</p>
          </LessonDetail>
        </div>
      </main>
      <aside className="right-rail" aria-label="실습 안내">
        <section className="panel guide">
          <p className="eyebrow">{step + 1} / 4단계</p><h2>{guideTitles[step]}</h2>
          {step === 0 && <form onSubmit={submitPrediction}>
            <p>아메리카노 4,500원 × 2잔<br />카페라테 5,000원 × 1잔</p>
            <label className="field">예상 금액<input placeholder="예상한 금액을 입력하세요" inputMode="numeric" autoComplete="off" value={prediction} onChange={event => setPrediction(event.target.value)} /></label>
            {message && <p className="error" role="alert">{message}</p>}
            <button className="primary" type="submit">결과 확인</button>
          </form>}
          {step === 1 && <>
            <p>내 예상은 <strong>{readAmount(prediction) === null ? '입력 전' : won(readAmount(prediction) ?? 0)}</strong>이고, 기본 주문의 합계는 {playing ? '계산 중이에요.' : <strong>{won(initial)}</strong>}입니다.</p>
            {playing && <p className="hint" role="status">주문표가 계산대로 이동하고 있어요.</p>}
            <div className="actions"><button className="quiet" disabled={playing} onClick={() => navigate(0)}>이전</button><button className="primary" disabled={playing} onClick={() => navigate(2)}>조건 바꾸기</button></div>
          </>}
          {step === 2 && <>
            <p>아메리카노 수량 또는 환불 중 하나를 바꾸면 합계가 어떻게 달라질지 말해 보고 조작하세요.</p>
            <div className="quantity"><button className="quiet" aria-label="아메리카노 한 잔 빼기" disabled={playing || cups === 1} onClick={() => changeOrder(cups - 1, refunded)}>−</button><output>{cups}잔</output><button className="quiet" aria-label="아메리카노 한 잔 더하기" disabled={playing || cups === 5} onClick={() => changeOrder(cups + 1, refunded)}>+</button></div>
            <label className="check-label"><input type="checkbox" checked={refunded} disabled={playing} onChange={event => changeOrder(cups, event.target.checked)} /> 환불 5,000원 반영</label>
            {previous !== null && !playing && result !== null && <p className="hint" role="status">합계가 {won(Math.abs(result - previous))} {result >= previous ? '늘었어요.' : '줄었어요.'}</p>}
            <div className="actions"><button className="quiet" disabled={playing} onClick={() => navigate(1)}>이전</button><button className="primary" disabled={playing || previous === null} onClick={() => navigate(3)}>이유 설명하기</button></div>
          </>}
          {step === 3 && <form onSubmit={event => { event.preventDefault(); if (reason.trim()) markCompleted('cafe-reason') }}>
            <p>어떤 조건을 바꿨는지, 그 조건 때문에 합계가 얼마나 달라졌는지 적어 보세요.</p>
            <label className="field">내 설명<textarea value={reason} onChange={event => setReason(event.target.value)} rows={3} /></label>
            {completed('cafe-reason') && <p className="hint" role="status">설명을 기록했어요. 실습 탭에서 다른 지출도 확인해 보세요.</p>}
            <div className="actions"><button className="quiet" type="button" onClick={() => navigate(2)}>이전</button><button className="primary" disabled={!reason.trim()} type="submit">설명 완료</button></div>
          </form>}
        </section>
        <section className="panel"><h2>학습 목표</h2><ul className="checklist">
          {aims.map(([id, label]) => <li key={id}><span className={'checkmark' + (completed(id) ? ' checked' : '')} aria-label={completed(id) ? '완료' : '아직 완료하지 않음'}>{completed(id) && <Icon name="check" size={14} />}</span>{label}</li>)}
        </ul></section>
        <a className="text-link rail-link" href={notebookUrl} target="_blank" rel="noreferrer"><Icon name="file" /> 챕터 0 실습 노트북</a>
      </aside>
    </>
  )
}
