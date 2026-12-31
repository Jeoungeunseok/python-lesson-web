import { useState } from 'react'
import { Note } from './flow'
import { Choice, useExampleSteps } from './parts'
import type { Concept } from './matplotlib12'
import { Icon } from './icons'
import { CodeSteps, Swap, fmt } from './data13'

/* Lecture 13 · two scenes of chapter 13-2 (moved from 13-1 on 2026-12-29): who wrote a pay of one dollar, and what
   preprocessing is, right before the chapters that do it (13-3 and 13-4). */

/* ---------- the lowest pay: who wrote it, and what did they write? ---------- */

const firstRows = [[1, 'Ukraine', 61256], [2, 'Netherlands', 104413], [3, 'Ukraine', 53061], [4, 'Ukraine', 36197], [5, 'Ukraine', 60000]] as const
/* Three of the 28 respondents whose converted yearly pay is $1, with the amount they wrote. */
const lowRows = [[13305, 'India', '56 루피(INR)'], [14469, 'Singapore', '100 엔(JPY)'], [9013, 'Turkey', '27 리라(TRY)']] as const

/** One respondent. `no` is the 일련번호 (row id), not a rank. */
function PersonCard({ no, country, pay, wrote, tone }: { no: number; country: string; pay: string; wrote?: string; tone?: 'bad' }) {
  return <div className="c13-person" data-tone={tone}>
    <span className="c13-person-face"><Icon name="user" size={20} /></span>
    <span className="c13-person-no">일련번호 {no}</span>
    <span className="c13-person-country">{country}</span>
    <span className="c13-person-pay">연봉 <b>{pay}</b></span>
    {wrote && <span className="c13-person-wrote">응답 금액 <b>{wrote}</b></span>}
  </div>
}

const lowSteps = ['낮은 순으로 정렬하기', '몇 명인지 세기', '원래 응답 금액 보기', '다른 답도 보기'] as const
const lowCode = ['data["연봉"].min()  # describe의 min과 같은 1.0', 'data.sort_values("연봉").head(3)', '(data["연봉"] == 1).sum()',
  'data.loc[data["연봉"] == 1, ["통화", "원래금액"]]', 'data.loc[11065]']
const lowNotes = [
  'describe에서 본 연봉 최솟값은 1달러였습니다. 몇 명이나 될까요? 예상한 인원을 적은 뒤 버튼을 눌러 보세요.',
  '낮은 순으로 정렬하니 1달러가 이어집니다. 그중 세 개만 표시했습니다.',
  '연봉이 1달러인 응답자는 28명입니다. 조건에 맞는 행은 True이고, sum()\u2060이 True의 개수를 셉니다.',
  '56루피를 달러로 바꾸면 약 1달러입니다. 28명 중 17명은 이처럼 1이 아닌 금액을 다른 통화로 답했습니다.',
]

export function LowestPay() {
  const { beat, controls } = useExampleSteps(lowSteps)
  const [vote, setVote] = useState<'' | 'use' | 'check'>('')
  const lowCards = (wrote: boolean) => lowRows.map(([no, country, amount]) => <PersonCard key={no} no={no} country={country} pay="$1" wrote={wrote ? amount : undefined} tone="bad" />)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat} className="c13-people-stage">
      {[
        <div className="c13-people" key="a">{firstRows.map(([no, country, pay]) => <PersonCard key={no} no={no} country={country} pay={'$' + fmt(pay)} />)}<span className="c13-people-cap">파일의 앞 다섯 줄 · 정렬하기 전</span></div>,
        <div className="c13-people" key="b">{lowCards(false)}<span className="c13-people-cap">응답 예시 · 연봉이 같아 순위를 매기지 않습니다</span></div>,
        <div className="c13-people" key="c">{lowCards(false)}<span className="c13-people-cap"><span className="c13-low-count">연봉 1달러 · <b>28명</b></span></span></div>,
        <div className="c13-people" key="d">{lowCards(true)}<span className="c13-people-cap">응답자가 자기 통화로 답한 금액 → 달러로 바꾼 연봉</span></div>,
        <div className="c13-odd" key="e">
          <PersonCard no={11065} country="United States" pay="$100" tone="bad" />
          <ul className="c13-odd-facts">
            <li><span>나이</span><b>25~34세</b></li>
            <li data-tone="bad"><span>연차</span><b>100년</b></li>
          </ul>
        </div>,
      ]}
    </Swap>
    <CodeSteps codes={lowCode} beat={beat} />
    {beat < 4 ? <Note tone={beat >= 1 ? 'warn' : 'info'}>{lowNotes[beat]}</Note>
      : <div className="c13-vote">
        <b>{vote ? '계산하기 전에 확인이 필요합니다. 코드는 이런 값도 그대로 평균에 넣습니다.' : '입력된 숫자를 모두 그대로 계산해도 될까요?'}</b>
        <Choice label="내 생각 고르기" value={vote} onChange={setVote} center options={[{ value: 'use', label: '그대로 계산한다' }, { value: 'check', label: '먼저 확인한다' }]} />
      </div>}
  </div>
}

/* ---------- preprocessing: a blank and a very small pay side by side ---------- */

/** Two real answers. The pay column alone cannot say whether either is an error; the person's other answers help. */
const doubts = [
  { no: 14, seen: '빈칸 (NaN)', kind: '결측치', more: [['통화', '인도 루피(INR)'], ['원래금액', '빈칸'], ['직무', '풀스택 개발자']], why: '금액을 적지 않아 채울 근거가 없습니다' },
  { no: 14469, seen: '1달러', kind: '이상치 후보', more: [['통화', '일본 엔(JPY)'], ['원래금액', '100'], ['연차', '20년']], why: '100엔을 바꾼 값은 맞지만, 1년 급여인지 확인할 수 없습니다' },
] as const

function DoubtCards({ beat }: { beat: number }) {
  return <div className="c13-doubts">{doubts.map((item, i) => <article key={item.no} className="c13-doubt" data-on={beat >= i + 1 || undefined}>
    <header><span>{item.no}번 응답</span>{beat >= i + 1 && <b>{item.kind}</b>}</header>
    <p className="c13-doubt-pay">연봉 <strong>{item.seen}</strong></p>
    <dl data-on={beat >= 3 || undefined}>{item.more.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{beat >= 3 ? v : '?'}</dd></div>)}</dl>
    <p className="c13-doubt-why" data-on={beat >= 4 || undefined}><b>보류</b>{item.why}</p>
  </article>)}</div>
}

const doubtSteps = ['빈칸 찾기', '작은 연봉 찾기', '다른 답 확인하기', '처리 정하기'] as const
const doubtCode = ['# 위 버튼을 눌러 한 단계씩 보세요', 'data[data["연봉"].isna()].head()', 'data[data["연봉"] == 1].head()',
  'data.loc[[14, 14469], ["통화", "원래금액", "연차"]]', '# 근거가 없는 두 연봉은 고치지 않고 분석에서 빼 둡니다']
const doubtNotes = ['설문에서 고른 두 응답입니다. 연봉만 보고 잘못된 값이라고 말할 수 있을까요?',
  '14번은 연봉이 비어 있습니다. 값이 빠진 칸을 결측치라고 합니다.', '14469번은 연봉이 1달러입니다. 다른 값과 유난히 멀리 떨어진 값은 이상치 후보로 놓고 확인합니다.',
  '같은 사람이 적은 통화, 원래금액, 연차를 봅니다. 이처럼 원래 답과 맞춰 보는 일을 원자료 대조라고 합니다.',
  '두 연봉 모두 진짜 값을 알려 줄 근거가 없습니다. 마음대로 고치지 않고 보류한 뒤 이유를 적습니다. 빈칸은 13-3, 이상치는 13-4에서 자세히 다룹니다.']

export function Doubts() {
  const { beat, controls } = useExampleSteps(doubtSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <DoubtCards beat={beat} />
    <CodeSteps codes={doubtCode} beat={beat} />
    <Note tone={beat >= 4 ? 'good' : 'info'}>{doubtNotes[beat]}</Note>
  </div>
}

/** Concept: preprocessing as four small jobs, each with its survey example. */
const prepJobs = [
  { name: '찾기', icon: 'search', note: '연봉 빈칸, 이상한 숫자, 한국의 두 이름' },
  { name: '확인하기', icon: 'receipt', note: '같은 사람의 통화 · 원래금액 · 나이' },
  { name: '정하기', icon: 'calculator', note: '근거가 있으면 고치고, 없으면 보류' },
  { name: '기록하기', icon: 'lock', note: '무엇을 몇 개 바꾸고 뺐는지' },
] as const
function PrepJobs({ beat }: { beat: number }) {
  return <ul className="c13-ways">{prepJobs.map((job, i) => <li key={job.name} data-on={i <= beat} data-mark={i === beat || undefined}>
    <Icon name={job.icon} size={20} /><b>{i + 1}. {job.name}</b><small>{job.note}</small></li>)}</ul>
}

export const prepConcept: Concept =
  { title: '데이터 전처리', definition: '**데이터 전처리**(Data Preprocessing)는 원본 데이터를 분석에 쓸 수 있는 상태로 정리하는 작업입니다. 값이 빠진 칸(**결측치**)과 유난히 크거나 작은 값(**이상치**)을 찾고, 단위와 이름, 자료형도 맞춥니다.',
    guide: '연봉이 비어 있거나 1달러라고 적힌 응답이 있습니다. 바로 지우거나 고치지 않습니다. 같은 사람이 적은 통화와 원래금액을 먼저 보고, 고칠 근거가 있는지 확인합니다.',
    takeaway: '근거가 있으면 고치고, 근거가 없으면 **보류**합니다.',
    captions: ['연봉 열에서 눈에 띄는 값을 찾습니다', '같은 사람의 다른 답을 봅니다', '고칠지 보류할지 정합니다', '무엇을 바꿨는지 적어 둡니다'],
    picture: beat => <PrepJobs beat={beat} /> }
