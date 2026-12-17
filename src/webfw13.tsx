import { useState } from 'react'
import type { ChapterScene } from './IntroLesson'
import { FitScene, Note } from './flow'
import { useExampleSteps } from './parts'
import { ConceptDemo, type Concept } from './matplotlib12'
import { CodeLine, Stat, Swap, fmt } from './data13'
import { HBars } from './start13'

/* Lecture 13 · chapter 13-8: hypothesis 3 — is there a web framework that pays more, and where is
   FastAPI? The skills table holds several frameworks in one cell; split → explode → merge with
   the analysis table, blanks become '없음' (an assumption, written down), then mean pay by framework.
   '없음' ranks above FastAPI because that group has more experienced people, not because of the
   framework (same shape as Simpson's paradox in 13-6). Framework names stay as text: they are
   product names, so no logos or look-alike icons. Values: pandas 2.2.3 (notebooks-src/lecture13). */

/* ---------- 1. the skills table ---------- */

const firstFive = [[1, null], [2, 'Spring Boot'], [3, 'Next.js;Node.js;React'], [4, 'Spring Boot'], [5, 'Angular;ASP.NET;ASP.NET Core;Flask;jQuery']] as const

function SkillCells({ beat }: { beat: number }) {
  return <div className="c13-wf-cells">
    <table className="out-table c13-table">
      <thead><tr><th>일련번호</th><th>웹프레임워크</th></tr></thead>
      <tbody>{firstFive.map(([no, text]) => <tr key={no}>
        <th>{no}</th>
        <td data-kind={beat >= 1 ? (text === null ? 'nan' : text.includes(';') ? 'many' : 'one') : undefined}>
          {text === null ? 'NaN' : text.split(';').map((part, i) => <span key={i}>{i > 0 && <b className="c13-wf-semi">;</b>}{part}</span>)}
        </td>
      </tr>)}</tbody>
    </table>
    <div className="c13-wf-cells-key" data-on={beat >= 1 || undefined}>
      <p><i data-k="many" /> 한 칸에 여러 개</p>
      <p><i data-k="nan" /> 빈칸</p>
    </div>
  </div>
}

const lookSteps = ['head()', '빈칸 세기'] as const
const lookCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'skills["웹프레임워크"].head()', 'skills["웹프레임워크"].isna().sum()']
const lookNotes = ['13-1에서 euc-kr로 읽은 기술 표의 웹프레임워크 열을 봅니다.',
  '한 사람이 쓴 프레임워크 여러 개가 ; 로 이어져 한 칸에 들어 있습니다. 이대로는 프레임워크별로 셀 수 없습니다.',
  '빈칸은 26,199명으로 전체 49,191명의 53%입니다.'] as const

function LookSkills() {
  const { beat, controls } = useExampleSteps(lookSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <div className="c13-row">
      <SkillCells beat={beat} />
      <Stat label="빈칸" value={beat >= 2 ? '26,199명' : '?'} tone={beat >= 2 ? 'warn' : undefined} sub={beat >= 2 ? '49,191명 중 53%' : undefined} />
    </div>
    <CodeLine code={lookCode[beat]} />
    <Note tone="info">{lookNotes[beat]}</Note>
  </div>
}

/* ---------- 2. split ---------- */

const strip = ['Next.js', 'Node.js', 'React'] as const

/** Concept: a strip of text is cut at each ; and the pieces drop into list slots. */
function Scissors({ beat }: { beat: number }) {
  return <div className="c13-wf-cut" data-beat={beat}>
    <p className="c13-wf-strip">{strip.map((part, i) => <span key={part}>{i > 0 && <b className="c13-wf-semi">;<i className="c13-wf-snip" aria-hidden="true">✂</i></b>}<em style={{ transitionDelay: `${i * 0.12}s` }}>{part}</em></span>)}</p>
    <p className="c13-wf-list"><b>[</b>{strip.map((part, i) => <span key={part}><em style={{ transitionDelay: `${i * 0.15}s` }}>'{part}'</em>{i < strip.length - 1 && <b>,</b>}</span>)}<b>]</b></p>
  </div>
}

const splitSteps = ['split(";")', '빈칸은?'] as const
const splitCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'fw = skills["웹프레임워크"].str.split(";")', 'fw.head()']
const splitNotes = ['글자를 ; 자리에서 잘라 리스트로 만듭니다.',
  '칸마다 리스트가 들어갑니다. 3번 사람은 세 개짜리, 5번 사람은 다섯 개짜리 리스트입니다.',
  '빈칸(NaN)은 자를 글자가 없어 NaN 그대로 남습니다.'] as const

function SplitRows() {
  const { beat, controls } = useExampleSteps(splitSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <table className="out-table c13-table c13-wf-lists">
      <thead><tr><th>일련번호</th><th>웹프레임워크</th></tr></thead>
      <tbody>{firstFive.map(([no, text]) => <tr key={no}><th>{no}</th>
        <td data-nan={beat >= 2 && text === null || undefined}>{text === null ? 'NaN' : beat >= 1 ? '[' + text.split(';').map(p => `'${p}'`).join(', ') + ']' : text}</td></tr>)}</tbody>
    </table>
    <CodeLine code={splitCode[beat]} />
    <Note tone="info">{splitNotes[beat]}</Note>
  </div>
}

/* ---------- 3. explode ---------- */

/** Concept: a three-pack is opened and each item goes on its own shelf row, keeping person 3's tag. */
function Unpack({ beat }: { beat: number }) {
  return <div className="c13-wf-pack" data-beat={beat}>
    <div className="c13-wf-box"><span className="c13-wf-tag">3번</span><span className="c13-wf-box-items">{strip.map(p => <i key={p}>{p}</i>)}</span><b>묶음 1개</b></div>
    <span className="c13-wf-arrow">→</span>
    <div className="c13-wf-shelf">{strip.map((p, i) => <div key={p} className="c13-wf-row" style={{ transitionDelay: `${i * 0.2}s` }}><span className="c13-wf-tag">3번</span><i>{p}</i></div>)}</div>
  </div>
}

const exploded = [[1, 'NaN'], [2, 'Spring Boot'], [3, 'Next.js'], [3, 'Node.js'], [3, 'React'], [4, 'Spring Boot'], [5, 'Angular'], [5, 'ASP.NET'], [5, 'ASP.NET Core'], [5, 'Flask'], [5, 'jQuery']] as const

const explodeSteps = ['explode()', '행 수', '빈칸 · 종류'] as const
const explodeCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'fw = fw.explode()', 'len(fw)', 'fw.isna().sum(), fw.nunique()']
const explodeNotes = ['리스트 속 값마다 한 줄씩 펼칩니다.',
  '다섯 사람이 열한 줄이 되었습니다. 펼친 줄은 같은 일련번호를 그대로 달고 있습니다.',
  '전체는 49,191행에서 113,183행으로 늘었습니다.',
  '빈칸 26,199개는 펼칠 것이 없어 한 줄씩 그대로 남고, 프레임워크는 28종입니다.'] as const

function ExplodeRows() {
  const { beat, controls } = useExampleSteps(explodeSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <div className="c13-row">
      <table className="out-table c13-table c13-wf-long">
        <thead><tr><th>일련번호</th><th>웹프레임워크</th></tr></thead>
        <tbody>{exploded.map(([no, name], i) => <tr key={i} data-on={beat >= 1 || i === 0 || [1, 2, 5, 6].includes(i) || undefined} data-same={beat >= 1 && (no === 3 || no === 5) || undefined}><th>{no}</th><td>{beat >= 1 || ![3, 4, 7, 8, 9, 10].includes(i) ? name : ''}</td></tr>)}</tbody>
      </table>
      <div className="c13-wf-stats">
        <Stat label="행 수" value={beat >= 2 ? '113,183' : '49,191'} tone={beat >= 2 ? 'info' : undefined} sub={beat >= 2 ? '49,191에서 늘어남' : 'explode 전'} />
        <Stat label="빈칸 · 종류" value={beat >= 3 ? '26,199 · 28종' : '?'} />
      </div>
    </div>
    <CodeLine code={explodeCode[beat]} />
    <Note tone="info">{explodeNotes[beat]}</Note>
  </div>
}

/* ---------- 4. merge ---------- */

const roster = [[1, '민수'], [2, '지영'], [3, '서준'], [4, '하나']] as const
const clubs = [[1, '축구'], [1, '코딩'], [3, '미술'], [5, '밴드']] as const

/** Concept: a class roster and a club list are matched by number; only matched pairs stay (inner). */
function MatchLists({ beat }: { beat: number }) {
  return <div className="c13-wf-match" data-beat={beat}>
    <div className="c13-wf-list-a"><span className="c13-tag">학생 명부</span>{roster.map(([no, name]) => <p key={no} data-hit={beat >= 1 && (no === 1 || no === 3) || undefined}><b>{no}</b>{name}</p>)}</div>
    <div className="c13-wf-links" aria-hidden="true">{beat >= 1 && <svg viewBox="0 0 60 150"><path d="M0 39 60 39 M0 39 60 69 M0 99 60 99" /></svg>}</div>
    <div className="c13-wf-list-b"><span className="c13-tag">동아리 명단</span>{clubs.map(([no, club], i) => <p key={i} data-hit={beat >= 1 && no !== 5 || undefined}><b>{no}</b>{club}</p>)}</div>
    <span className="c13-wf-arrow">→</span>
    <table className="out-table c13-table c13-wf-result" data-on={beat >= 2 || undefined}>
      <thead><tr><th>번호</th><th>이름</th><th>동아리</th></tr></thead>
      <tbody><tr><th>1</th><td>민수</td><td>축구</td></tr><tr><th>1</th><td>민수</td><td>코딩</td></tr><tr><th>3</th><td>서준</td><td>미술</td></tr></tbody>
    </table>
  </div>
}

const hows = [['inner', '68,022', '두 표에 모두 있는 번호만'], ['left', '68,022', 'clean의 번호는 모두 남김'], ['right', '113,183', '펼친 표의 줄은 모두 남김'], ['outer', '113,183', '어느 한쪽에라도 있으면 남김']] as const

const mergeSteps = ['번호 확인', 'merge(inner)', 'how 비교'] as const
const mergeCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', '(~clean.index.isin(fw.index)).sum()',
  'merged = pd.merge(clean[["거주국", "연차", "월급"]], fw_table, left_index=True, right_index=True, how="inner")', 'pd.merge(…, how="left")  # right · outer도 바꿔 보기']
const mergeNotes = ['월급은 clean(23,177명)에, 프레임워크는 펼친 표(113,183줄)에 있습니다. 일련번호로 두 표를 합칩니다.',
  'clean의 일련번호가 펼친 표에 모두 있는지 먼저 확인합니다. 없는 번호는 0개입니다.',
  '같은 일련번호끼리 붙여 68,022줄이 되었습니다. 한 사람이 프레임워크 수만큼 여러 줄로 들어갑니다.',
  'clean의 번호가 모두 펼친 표에 있어서 left는 inner와 같습니다. right · outer는 보류한 사람의 줄까지 남아 월급이 NaN인 줄이 생깁니다.'] as const

function MergeTables() {
  const { beat, controls } = useExampleSteps(mergeSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <div className="c13-wf-merge">
      <div className="c13-wf-pair">
        <Stat label="clean" value="23,177명" sub="월급이 있는 표" />
        <span className="c13-wf-plus">+</span>
        <Stat label="펼친 표" value="113,183줄" sub="웹프레임워크" />
        <span className="c13-wf-plus">=</span>
        <Stat label="merged" value={beat >= 2 ? '68,022줄' : '?'} tone={beat >= 2 ? 'info' : undefined} sub={beat >= 1 ? '없는 번호 0개' : '일련번호로 맞춤'} />
      </div>
      <div className="c13-wf-hows" data-on={beat >= 3 || undefined}>{hows.map(([how, n, what]) => <div key={how} data-how={how}><code>how="{how}"</code><b>{n}</b><small>{what}</small></div>)}</div>
    </div>
    <CodeLine code={mergeCode[beat]} />
    <Note tone="info">{mergeNotes[beat]}</Note>
  </div>
}

/* ---------- 5. blanks become 없음 ---------- */

const mergedRows = [[1, 'NaN', 744], [2, 'Spring Boot', 1269], [3, 'Next.js', 645], [3, 'Node.js', 645], [3, 'React', 645]] as const

const noneSteps = ['빈칸 보기', 'fillna("없음")', '세기'] as const
const noneCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'merged["웹프레임워크"].isna().sum()', 'merged["웹프레임워크"] = merged["웹프레임워크"].fillna("없음")', '(merged["웹프레임워크"] == "없음").sum()']
const noneNotes = ['합친 표에도 프레임워크 빈칸이 있습니다. 월급은 있지만 프레임워크를 하나도 고르지 않은 사람입니다.',
  '빈칸은 7,024줄입니다. 이 사람들을 빼면 웹 프레임워크를 안 쓰는 사람과의 비교를 할 수 없습니다.',
  '빈칸을 "없음"이라는 범주로 채웁니다. 안 쓰는 사람과 답을 건너뛴 사람이 섞여 있으므로 "없음(답 안 함 포함)으로 본다"는 가정을 적어 둡니다.',
  '"없음"은 7,024줄입니다. 연봉을 평균으로 채울 때는 없던 숫자를 지어냈지만, "없음"은 범주에 이름만 붙여 따로 셉니다.'] as const

function NoneFill() {
  const { beat, controls } = useExampleSteps(noneSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <div className="c13-wf-none">
      <table className="out-table c13-table">
        <thead><tr><th>일련번호</th><th>웹프레임워크</th><th>월급(만 원)</th></tr></thead>
        <tbody>{mergedRows.map(([no, name, pay], i) => <tr key={i}><th>{no}</th>
          <td data-nan={name === 'NaN' && beat >= 1 && beat < 2 || undefined} data-fill={name === 'NaN' && beat >= 2 || undefined}>{name === 'NaN' && beat >= 2 ? '없음' : name}</td><td>{fmt(pay)}</td></tr>)}</tbody>
      </table>
      <div className="c13-wf-vs" data-on={beat >= 3 || undefined}>
        <div data-tone="bad"><span className="c13-tag">13-3 연봉 빈칸</span><b>평균 101,762달러로 채움</b><small>없던 숫자를 지어냄 → 분포 · 관계가 바뀜</small></div>
        <div data-tone="good"><span className="c13-tag">13-8 프레임워크 빈칸</span><b>"없음"이라는 이름만 붙임</b><small>따로 세어 비교 · 가정은 적어 둠</small></div>
      </div>
    </div>
    <CodeLine code={noneCode[beat]} />
    <Note tone={beat === 2 ? 'warn' : 'info'}>{noneNotes[beat]}</Note>
  </div>
}

/* ---------- 6. pay by framework ---------- */

/** All 29 (28 frameworks + 없음), mean monthly pay in 만 원 and rows; every one has 300+ rows. */
const frameworks = [['Ruby on Rails', 1467, 1062], ['Phoenix', 1383, 411], ['Axum', 1285, 384], ['없음', 1192, 7024], ['Fastify', 1171, 472], ['Deno', 1162, 585],
  ['React', 1155, 7559], ['Svelte', 1152, 1146], ['Drupal', 1151, 356], ['Flask', 1148, 2222], ['AngularJS', 1137, 1215], ['Blazor', 1136, 1239], ['FastAPI', 1122, 2494],
  ['ASP.NET Core', 1120, 3555], ['Node.js', 1118, 8034], ['Spring Boot', 1114, 2494], ['ASP.NET', 1071, 2455], ['Next.js', 1070, 3427], ['Angular', 1046, 3182],
  ['jQuery', 1040, 3874], ['Vue.js', 1031, 2973], ['Astro', 1029, 687], ['Express', 1023, 3116], ['Django', 1016, 1975], ['WordPress', 977, 2157], ['Nuxt.js', 958, 638],
  ['NestJS', 947, 1131], ['Symfony', 916, 726], ['Laravel', 802, 1429]] as const
const iNone = 3, iFast = 12

function FwBars({ counts, marks, blank }: { counts: boolean; marks: boolean; blank: boolean }) {
  const rows = frameworks.map(([name, mean, n], i) => ({ label: <><b className="c13-jp-rank">{i + 1}</b>{name}{counts && <small className="c13-wf-n">{fmt(n)}</small>}</>, value: blank ? 0 : mean }))
  return <div className="c13-jp-bars c13-wf-bars">
    <HBars small unit="만" max={1467} blank={blank} mark={marks ? [iNone, iFast] : []} rows={rows.slice(0, 15)} />
    <HBars small unit="만" max={1467} blank={blank} rows={rows.slice(15)} />
  </div>
}

/** Why '없음' ranks above FastAPI: longer experience in that group, and FastAPI is higher inside each country. */
function WhyNone() {
  const groups = [['없음', 7024, [19, 21, 30, 29], '14.5년'], ['FastAPI', 2494, [23, 26, 32, 19], '11.5년']] as const
  const inCountry = [['미국', 2090, 2156], ['독일', 1068, 1108], ['영국', 1362, 1679]] as const
  return <div className="c13-wf-why">
    <div className="c13-wf-why-exp">
      <span className="c13-tag">연차 분포</span>
      {groups.map(([name, n, shares, avg]) => <div key={name} className="c13-wf-exp-row">
        <b>{name}<small>{fmt(n)}줄</small></b>
        <span className="c13-wf-exp-bar">{shares.map((s, i) => <i key={i} data-k={i} style={{ width: `${s}%` }}>{s}%</i>)}</span>
        <em>평균 {avg}</em>
      </div>)}
      <p className="c13-jp-key"><i data-k="0" /> 5년 미만 <i data-k="1" /> 5-9년 <i data-k="2" /> 10-19년 <i data-k="3" /> 20년 이상</p>
    </div>
    <div className="c13-wf-why-country">
      <span className="c13-tag">같은 나라 안에서 평균 월급(만 원)</span>
      <table className="out-table c13-table">
        <thead><tr><th /><th>없음</th><th>FastAPI</th></tr></thead>
        <tbody>{inCountry.map(([c, none, fast]) => <tr key={c}><th>{c}</th><td>{fmt(none)}</td><td data-mark>{fmt(fast)}</td></tr>)}</tbody>
      </table>
    </div>
  </div>
}

function Verdict3() {
  const [pick, setPick] = useState<number | null>(null)
  return <div className="c13-jp-judge">
    <p className="c13-jp-judge-h"><span className="c13-tag">가설 3</span>월급이 높은 웹 프레임워크가 있을 것이다. FastAPI는 몇 위일까?</p>
    <div className="c13-jp-piece" data-shown={pick !== null || undefined}>
      <span className="c13-jp-piece-text">프레임워크에 따라 월급이 높은 것이 있다</span>
      <span className="c13-jp-piece-btns" role="group" aria-label="가설 3 판단">
        {['지지', '반대', '보류'].map((label, v) => <button type="button" key={label} className="quiet" aria-pressed={pick === v}
          data-right={pick !== null && v === 2 || undefined} onClick={() => setPick(v)}>{label}</button>)}
      </span>
      <span className="c13-jp-piece-why" data-tone="warn">… 보류 — 평균 차이는 있지만 연차 · 나라가 섞여 프레임워크 때문인지 말할 수 없음</span>
    </div>
    <div className="c13-jp-verdict" data-on={pick !== null || undefined}>
      <b className="c13-jp-verdict-stamp">보류</b>
      <ul>
        <li><b>근거</b> FastAPI는 29개 중 13위(1,122만 원), 1위는 Ruby on Rails 1,467만 원입니다.</li>
        <li><b>한계</b> 안 쓰는 '없음'이 FastAPI보다 높습니다. 함께 나타난 것이지 원인이 아닙니다.</li>
        <li><b>가정</b> 프레임워크 빈칸을 '없음(답 안 함 포함)'으로 보았습니다.</li>
      </ul>
    </div>
  </div>
}

const payKSteps = ['평균 순위', '인원 함께', '300명 이상', 'FastAPI · 없음', '왜 없음이 높을까', '가설 판단하기'] as const
const payKCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'fw_pay = merged.groupby("웹프레임워크")["월급"].agg(["mean", "count"])', 'fw_pay["count"]',
  'top = fw_pay[fw_pay["count"] >= 300].sort_values("mean", ascending=False)', 'list(top.index).index("FastAPI") + 1', 'merged.groupby("웹프레임워크")["연차"].mean()', 'list(top.index).index("FastAPI") + 1']
const payKNotes = ['프레임워크로 묶어 평균 월급과 줄 수를 냅니다.',
  '평균이 높은 순으로 세웠습니다. 1위는 Ruby on Rails 1,467만 원입니다. 한 사람이 여러 프레임워크에 들어가므로 인원은 사람 수가 아니라 줄 수입니다.',
  '줄 수를 붙여 봅니다. React · Node.js는 7,000줄이 넘고 Drupal은 356줄입니다.',
  '300줄 이상만 남기면 29종이 모두 남습니다. 기준을 적용해 보고 걸러진 것이 없는 것도 확인 결과입니다.',
  'FastAPI는 13위(1,122만 원)입니다. 그런데 웹 프레임워크를 안 쓰는 "없음"이 4위(1,192만 원)로 FastAPI보다 높습니다.',
  '"없음" 무리는 연차가 깁니다(평균 14.5년). 같은 나라 안에서 비교하면 미국 · 독일 · 영국 모두 FastAPI가 더 높습니다. 13-6 심슨의 역설과 같은 구조입니다.',
  '가설 3을 판단해 보세요. 고르면 근거가 나오고 판단 도장이 찍힙니다.'] as const

function FrameworkPay() {
  const { beat, controls } = useExampleSteps(payKSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat >= 6 ? 2 : beat >= 5 ? 1 : 0}>
      {[<FwBars key="0" counts={beat >= 2} marks={beat >= 4} blank={beat === 0} />, <WhyNone key="1" />, <div key="2" className="c13-wf-big"><Verdict3 /></div>]}
    </Swap>
    <CodeLine code={payKCode[beat]} />
    <Note tone={beat === 4 || beat === 5 ? 'warn' : 'info'}>{payKNotes[beat]}</Note>
  </div>
}

/* ---------- 7. same conditions: juniors only, then one country ---------- */

const juniors = [['Ruby on Rails', 668, 99], ['Axum', 624, 95], ['없음', 600, 1282], ['Deno', 583, 113], ['Phoenix', 570, 51], ['Blazor', 566, 222],
  ['Flask', 555, 499], ['Svelte', 554, 267], ['React', 522, 1513], ['FastAPI', 510, 556], ['ASP.NET', 509, 400], ['Node.js', 506, 1505]] as const

const juniorSteps = ['연차 5년 미만', '50줄 이상', '미국만'] as const
const juniorCode = ['# 위 버튼을 눌러 한 단계씩 실행하세요', 'junior = merged[merged["연차"] < 5]', 'jp = jp[jp["count"] >= 50].sort_values("mean", ascending=False)',
  'us = merged[merged["거주국"] == "United States of America"]\nus.groupby("웹프레임워크")["월급"].mean()[["FastAPI", "없음"]]']
const juniorNotes = ['연차가 섞인 것이 문제였다면, 비슷한 연차끼리만 비교해 봅니다.',
  '연차 5년 미만은 4,101명입니다. 사람이 줄어 기준을 300줄에서 50줄로 낮춥니다.',
  '50줄 이상 28종 중 FastAPI는 10위(510만 원, 556줄)입니다. 위 12개만 그렸습니다. 신입끼리는 프레임워크 사이 차이가 더 작습니다.',
  '이번에는 나라를 맞춥니다. 미국만 보면 FastAPI 2,156만 원(478줄)이 "없음" 2,090만 원(1,578줄)보다 높습니다. 조건을 맞추면 순서가 뒤집힐 수 있습니다.'] as const

function JuniorOnly() {
  const { beat, controls } = useExampleSteps(juniorSteps)
  return <div className="flow-stack c13-scene">
    {controls}
    <Swap show={beat >= 3 ? 1 : 0}>{[
      <div key="0" className="c13-wide">
        <HBars small unit="만" max={700} blank={beat < 2} mark={beat >= 2 ? [9] : []}
          rows={juniors.map(([name, mean, n], i) => ({ label: <><b className="c13-jp-rank">{i + 1}</b>{name}{beat >= 2 && <small className="c13-wf-n">{fmt(n)}줄</small>}</>, value: beat >= 2 ? mean : 0 }))} />
      </div>,
      <div key="1" className="c13-row c13-wf-us">
        <Stat label="미국 · FastAPI (478줄)" value="2,156만" tone="good" />
        <Stat label="미국 · 없음 (1,578줄)" value="2,090만" />
      </div>]}
    </Swap>
    <CodeLine code={juniorCode[beat]} />
    <Note tone="info">{juniorNotes[beat]}</Note>
  </div>
}

/* ---------- intros ---------- */

/* A hidden variable: experience drives both "no web framework" and pay, so the two show up
   together without one causing the other. Values: pandas 2.2.3, notebooks-src/lecture13 13-8. */
function Hidden({ beat }: { beat: number }) {
  return <div className="c13-hid" data-beat={beat}>
    <div className="c13-hid-pair">
      {([['없음', '4위', '1,192만', '14.5년', '29%'], ['FastAPI', '13위', '1,122만', '11.5년', '18%']] as const).map(([name, rank, pay, yrs, old]) =>
        <div key={name} className="c13-hid-card"><b>{name}</b><span>{rank} · {pay}</span>
          {beat >= 1 && <small>평균 연차 <strong>{yrs}</strong> · 20년 이상 <strong>{old}</strong></small>}</div>)}
    </div>
    {beat >= 2 && <svg className="c13-hid-arrows" viewBox="0 0 360 150" aria-hidden="true">
      <defs><marker id="c13-hid-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" /></marker></defs>
      <path className="c13-hid-cause" d="M160 30L80 104" markerEnd="url(#c13-hid-head)" />
      <path className="c13-hid-cause" d="M200 30L280 104" markerEnd="url(#c13-hid-head)" />
      <path className="c13-hid-link" data-cut={beat >= 3 || undefined} d="M110 124H250" />
      <text x="180" y="22" className="c13-hid-box" data-kind="hidden">연차 (숨은 변수)</text>
      <text x="62" y="130" className="c13-hid-box">프레임워크 없음</text>
      <text x="298" y="130" className="c13-hid-box">월급</text>
      <text x="180" y="146" className="c13-hid-note">{beat >= 3 ? '함께 나타날 뿐 · 원인이 아님' : '함께 나타남'}</text>
    </svg>}
  </div>
}

/* Comparing like with like: narrow to people who share the hidden variable, then rank again. */
const sameRows = [
  ['전체', '13위 · 1,122만', '4위 · 1,192만', '2,494'],
  ['연차 5년 미만', '10위 · 510만', '3위 · 600만', '556'],
  ['미국만', '2,156만', '2,090만', '478'],
  ['미국 · 5년 미만', '1,077만', '1,106만', '64'],
] as const
function SameGround({ beat }: { beat: number }) {
  return <table className="c13-same">
    <thead><tr><th>조건</th><th>FastAPI</th><th>없음</th><th>FastAPI 인원</th></tr></thead>
    <tbody>{sameRows.map(([cond, fast, none, n], i) => <tr key={cond} data-on={i <= beat || undefined} data-mark={i === beat || undefined}
      data-flip={i === 2 && beat >= 2 || undefined} data-few={i === 3 && beat >= 3 || undefined}>
      <th>{cond}</th><td>{fast}</td><td>{none}</td><td>{n}명</td></tr>)}</tbody>
  </table>
}

const concepts: readonly (Concept | undefined)[] = [
  undefined,
  { title: 'split', definition: '`str.split(";")`는 글자를 `;` 자리에서 잘라 **리스트**로 만듭니다. 한 칸에 여러 값이 이어 붙어 있을 때 하나씩 떼어 내는 첫 단계입니다.',
    guide: '긴 종이 띠를 점선마다 가위로 잘라 낱장으로 나누는 것과 같습니다.',
    takeaway: '자르면 칸마다 **리스트**가 들어갑니다. 빈칸은 그대로 NaN입니다.',
    captions: ['; 로 이어 붙인 글자 한 줄', '; 자리마다 자르기', '조각이 리스트 칸에 담김'], picture: beat => <Scissors beat={beat} /> },
  { title: 'explode', definition: '`explode()`는 리스트 속 값마다 **한 줄씩** 펼칩니다. 펼친 줄은 원래 줄의 일련번호를 그대로 가집니다.',
    guide: '세 개들이 묶음 상품을 뜯어 진열대에 낱개로 한 줄씩 놓는 것과 같습니다. 낱개마다 원래 묶음 번호표를 붙여 둡니다.',
    takeaway: '펼치면 **행이 늘어나고**, 같은 사람이 여러 줄이 됩니다.',
    captions: ['3번 사람의 묶음 1개', '묶음을 뜯음', '낱개마다 한 줄, 번호표는 그대로'], picture: beat => <Unpack beat={beat} /> },
  { title: 'merge', definition: '**merge**(병합)는 두 표를 같은 기준 값(열이나 행 이름표)끼리 짝지어 옆으로 붙여 한 표로 만드는 일입니다. `pd.merge(왼쪽, 오른쪽, left_index=True, right_index=True, how="inner")`는 일련번호가 **같은 행끼리** 붙이고, `how`는 짝이 없는 번호를 남길지 정합니다.',
    guide: '학생 명부와 동아리 명단을 학생 번호로 맞춰 "누가 어느 동아리인지" 한 표로 만드는 것과 같습니다.',
    takeaway: '`inner`는 **두 표에 모두 있는 번호**만 남깁니다.',
    captions: ['명부와 명단, 번호가 공통', '같은 번호끼리 연결', 'inner: 짝이 있는 줄만 남음'], picture: beat => <MatchLists beat={beat} /> },
  undefined,
  { title: '숨은 변수 — 상관은 원인이 아님', definition: '두 값이 **함께 나타난다고** 한쪽이 다른 쪽의 원인은 아닙니다. 둘 모두에 영향을 주는 제3의 값을 **숨은 변수(교란 변수)**라고 합니다.',
    guide: '아이스크림이 많이 팔리는 날 물놀이 사고도 많습니다. 아이스크림이 사고를 부른 것이 아니라, 더운 날씨가 둘 다를 늘렸습니다.',
    takeaway: '“없음”이 FastAPI보다 높은 것은 **연차가 긴 사람이 많아서**일 수 있습니다. 프레임워크가 월급을 정했다고 말하지 않습니다.',
    captions: ['“없음” 4위가 FastAPI 13위보다 높음', '“없음” 무리는 연차가 더 김', '연차가 프레임워크 선택과 월급 둘 다에 영향', '함께 나타날 뿐 원인이 아님 · 가설 3은 보류'],
    picture: beat => <Hidden beat={beat} /> },
  { title: '조건을 맞춰 비교하기', definition: '숨은 변수가 의심되면 그 값이 **비슷한 사람끼리만** 골라 다시 비교합니다. 연차나 나라를 맞추는 식입니다.',
    guide: '1학년과 3학년이 섞인 두 반의 달리기 기록은 바로 비교하지 않습니다. 같은 학년끼리 비교해야 반의 차이가 보입니다.',
    takeaway: '조건을 맞추면 **순서가 바뀔 수 있습니다.** 다만 조건을 맞출수록 사람 수가 줄어드니 인원도 함께 봅니다.',
    captions: ['전체: FastAPI 13위 · 없음 4위', '연차 5년 미만만: FastAPI 10위', '미국만: FastAPI가 없음보다 높아짐', '조건을 겹칠수록 인원이 줄어 흔들림 (64명)'],
    picture: beat => <SameGround beat={beat} /> },
]

export function webIntros(scenes: readonly ChapterScene[]) {
  return concepts.map((concept, index) => concept && {
    content: <FitScene key={index} min={0.7} probe><ConceptDemo concept={concept} /></FitScene>,
    guide: { title: scenes[index].title, paragraphs: [concept.guide], takeaway: concept.takeaway },
  })
}

export function WebScene({ step }: { step: number }) {
  return [<LookSkills />, <SplitRows />, <ExplodeRows />, <MergeTables />, <NoneFill />, <FrameworkPay />, <JuniorOnly />][step]
}
