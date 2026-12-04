import { useContext, useState, type ComponentProps, type ReactNode } from 'react'
import { Arrow, Card, Cell, CodeWindow, FileDoc, Flow, Note, ProbeContext } from './flow'
import { Choice, ErrorOut } from './parts'
import { Icon } from './icons'
import { EggStage as MovingEggStage, lay, type Egg, type TrayBox } from './eggs12'
import { ArrayGrid, BarChart, FolderTree, ListBox, Mask, Toolbox, sixPartData, type ArrayData, type TreeRow } from './data12'

/* Lecture 12 · part 12-1 NumPy scenes (chapters 12-1-1 to 12-1-5). Every printed result is the
   notebook's expected output from the Notion original (checked against the data on 2026-12-01). */

const won = (value: number) => value.toLocaleString('ko-KR')

function EggStage(props: ComponentProps<typeof MovingEggStage>) {
  return <div className="numpy-egg-viewport"><MovingEggStage {...props} /></div>
}

/** Each action advances one example state. Only FitScene's invisible measuring copy shows the end immediately. */
function useExampleSteps(actions: readonly string[]) {
  const probe = useContext(ProbeContext)
  const [progress, setProgress] = useState(0)
  const beat = probe?.ghost != null ? actions.length : progress
  const controls = <div className="chapter-switches center numpy-example-steps" role="group" aria-label="예시 동작">
    <button type="button" className="quiet" aria-label="이전 동작" disabled={beat === 0}
      onClick={() => setProgress(current => Math.max(0, current - 1))}>◀</button>
    <button type="button" className="primary" disabled={beat === actions.length}
      onClick={() => setProgress(current => Math.min(actions.length, current + 1))}>{actions[beat] ?? '완료'}</button>
  </div>
  return { beat, controls, reset: () => setProgress(0) }
}

function Out({ lines, title }: { lines: readonly string[]; title?: string }) {
  return <div className="nb-cell output-only">{title && <p className="output-title">{title}</p>}<pre className="nb-out">{lines.join('\n')}</pre></div>
}

function Dimmed({ children, dim }: { children: ReactNode; dim: boolean }) {
  return <div className="cell-wrap" data-dim={dim}>{children}</div>
}

/* ---------- 12-1-1 라이브러리 ---------- */

export const records = [
  { title: '오디세이', rating: '15세이상관람가', audience: 9010125 },
  { title: '스파이더맨: 브랜드 뉴 데이', rating: '12세이상관람가', audience: 6916620 },
  { title: '호프', rating: '15세이상관람가', audience: 680033 },
  { title: '명탐정 코난: 하이웨이의 타천사', rating: '12세이상관람가', audience: 406167 },
] as const

const forCode = [
  'totals = {}',
  'for record in records:',
  '    rating = record["rating"]',
  '    if rating not in totals:',
  '        totals[rating] = 0',
  '    totals[rating] += record["audience"]',
  'print(totals)',
]

function ForLoopScene() {
  const { beat, controls } = useExampleSteps(['첫 영화 더하기', '두 번째 영화 더하기', '세 번째 영화 더하기', '네 번째 영화 더하기', '합계 출력'])
  const done = Math.min(beat, 4)
  const totals: [string, number][] = []
  records.slice(0, done).forEach(record => {
    const found = totals.find(([key]) => key === record.rating)
    if (found) found[1] += record.audience
    else totals.push([record.rating, record.audience])
  })
  const printed = beat >= 5
  return <div className="flow-stack">
    {controls}
    <Flow label="영화 4편의 관람등급별 합계를 for로 구하기">
      <Card title="records" sub="2026년 8월 영화 4편 · KOBIS" icon="table" className="records-card">
        <table className="mini-table">
          <thead><tr><th scope="col">title</th><th scope="col">rating</th><th scope="col">audience</th></tr></thead>
          <tbody>{records.map((record, index) => <tr key={record.title} data-on={index === done - 1 && !printed} data-done={index < done}>
            <td>{record.title}</td><td>{record.rating}</td><td>{record.audience}</td>
          </tr>)}</tbody>
        </table>
      </Card>
      <Arrow key={done} on={done > 0 && !printed} tone="data" label="한 편씩" />
      <div className="flow-col wide">
        <Cell n={printed ? 1 : '*'} lines={printed ? forCode : forCode.slice(0, done > 0 ? 6 : 1)} mark={printed ? [6] : done > 0 ? [1, 5] : [0]} out={[printed ? "{'15세이상관람가': 9690158, '12세이상관람가': 7322787}" : ' ']} on />
        <div className="dict-box" aria-label="totals 딕셔너리">
          <span className="dict-name">totals</span>
          {totals.length === 0 ? <code>{'{}'}</code> : totals.map(([key, value]) => <code key={key}>{key}: {value}</code>)}
        </div>
      </div>
    </Flow>
    {printed && <div className="chip-row question-chips" data-on>
      <span>이 결과를</span><b className="chip">표로 보기</b><b className="chip">100만 명 넘는 영화만</b><b className="chip">파일로 저장</b><b className="chip">막대그래프</b><span>까지 하려면?</span>
    </div>}
  </div>
}

const handCases = [
  {
    label: '100만 명 넘는 영화만',
    hand: ['big = []', 'for record in records:', '    if record["audience"] >= 1000000:', '        big.append(record)'],
    handNote: '딕셔너리 두 개가 든 리스트 · 표로 보려면 출력 코드가 또 필요',
    lib: ['big = df.loc[df["audience"] >= 1000000]'],
    libNote: '조건 한 줄 · 결과가 바로 표(DataFrame)',
  },
  {
    label: '파일로 저장',
    hand: ['with open("ch12_big.csv", "w", encoding="utf-8-sig") as f:', '    f.write("title,rating,audience\\n")', '    for r in big:', '        f.write(f\'{r["title"]},{r["rating"]},{r["audience"]}\\n\')'],
    handNote: '열 이름·쉼표·줄바꿈을 직접 적음 · 제목에 쉼표가 있으면 칸이 밀림',
    lib: ['big.to_csv("ch12_big.csv", index=False, encoding="utf-8-sig")'],
    libNote: '쉼표나 따옴표가 든 값도 pandas가 알아서 감쌈',
  },
  {
    label: '막대그래프',
    hand: ['for rating, total in totals.items():', '    print(rating, "■" * (total // 1000000))'],
    handOut: ['15세이상관람가 ■■■■■■■■■', '12세이상관람가 ■■■■■■■'],
    handNote: '글자로 흉내 낸 막대 · 백만 명 아래는 버려짐',
    lib: ['summary = df.groupby("rating")["audience"].sum()', 'plt.bar(summary.index, summary.values)'],
    libNote: '묶어서 합계 → 진짜 그래프',
  },
] as const

function WhyLibrary() {
  const [pick, setPick] = useState(-1)
  const item = handCases[pick]
  return <>
    <Choice label="하고 싶은 일" value={pick} onChange={setPick} options={handCases.map((item, index) => ({ value: index, label: item.label }))} />
    {item ? <>
    <div className="flow why-table" role="group" aria-label="직접 짠 코드와 라이브러리 코드 비교">
      <div className="why-row">
        <p className="why-head" data-kind="hand"><b>직접 짜기</b><small>Chapter 6~9 문법<br />{item.hand.length}줄</small></p>
        <div className="why-body">
          <Cell key={'h' + pick} n={2} lines={item.hand} out={'handOut' in item ? item.handOut : undefined} />
          <Note tone="warn">{item.handNote}</Note>
        </div>
      </div>
      <div className="why-row">
        <p className="why-head" data-kind="lib"><b>라이브러리</b><small>{item.lib.length}줄</small></p>
        <div className="why-body">
          <Cell key={'l' + pick} n={3} lines={item.lib} on />
          {pick === 2 && <BarChart bars={[{ label: '12세이상관람가', value: 732.2787 }, { label: '15세이상관람가', value: 969.0158 }]} unit="만 명" height={60} format={value => String(Math.round(value))} />}
          <Note tone="good">{item.libNote}</Note>
        </div>
      </div>
    </div>
    <ul className="why-reasons">
      <li><b>짧다</b> 자주 하는 일이 함수 한 줄</li>
      <li><b>믿을 만하다</b> 많은 사람이 써 보며 예외를 고쳐 둠</li>
      <li><b>빠르다</b> 무거운 계산은 C로 만든 부분이 맡음</li>
    </ul>
    </> : <Note>할 일을 고르면 두 가지 코드를 비교할 수 있습니다.</Note>}
  </>
}

const toolboxParts = [
  { thing: '공구함 사 오기', means: '설치 · 한 번', code: '%pip install numpy' },
  { thing: '공구함 열기', means: '가져오기 · 실행할 때마다', code: 'import numpy' },
  { thing: '짧은 이름표', means: '별명', code: 'as np' },
  { thing: '공구 꺼내 쓰기', means: '도구 사용', code: 'np.array([...])' },
] as const

function LibraryMeaning() {
  const { beat, controls } = useExampleSteps(['공구함 설치', '공구함 열기', 'np 이름표 붙이기', '공구 꺼내기'])
  const active = beat - 1
  return <div className="flow-stack meaning" role="group" aria-label="라이브러리의 정의와 공구함 비유">
    {controls}
    <Card title="라이브러리 (library)" sub="IT 용어로서의 뜻" icon="book" className="define-card">
      <dl className="define">
        <div><dt>정의</dt><dd>자주 쓰는 기능을 미리 만들어 <b>모아 둔 코드 묶음</b></dd></div>
        <div><dt>파이썬에서</dt><dd>설치한 뒤 <code className="inline-code keep">import</code>로 가져와 <code className="inline-code keep">이름.도구(재료)</code>로 씀</dd></div>
        <div><dt>특징</dt><dd>함수·모듈을 여러 개 담고 있고, 다른 개발자가 만든 것을 그대로 씀</dd></div>
      </dl>
    </Card>
    <div className="analogy">
      <p className="analogy-title">비유 · 공구가 든 공구함</p>
      <Toolbox on={active} />
      <div className="analogy-side">
        <ol className="analogy-map">{toolboxParts.map(({ thing, means, code }, index) => <li key={thing} data-on={active === index}>
          <span className="analogy-no">{index + 1}</span><b>{thing}</b><span>→ {means}</span><code>{code}</code>
        </li>)}</ol>
        <p className="size-strip"><span>함수<small>레시피 카드 한 장</small></span><span>모듈<small>카드를 모은 파일</small></span><span>라이브러리<small>공구함</small></span></p>
      </div>
    </div>
  </div>
}

export const previewCode = [
  'import numpy as np',
  'import pandas as pd',
  'import matplotlib.pyplot as plt',
  'audience = np.array([9010125, 6916620, 680033, 406167])',
  'print(audience / 10000)',
  'df = pd.DataFrame(records)',
  'big = df.loc[df["audience"] >= 1000000]',
  'print(big)',
  'df.to_csv("ch12_preview.csv", index=False, encoding="utf-8-sig")',
  'saved = pd.read_csv("ch12_preview.csv", encoding="utf-8-sig")',
  'summary = saved.groupby("rating")["audience"].sum()',
  'print(summary)',
  'plt.figure(figsize=(5, 3))',
  'plt.bar(summary.index, summary.values / 10000)',
  'plt.title("관람등급별 관객 수 합계")',
  'plt.ylabel("관객 수 (만 명)")',
  'plt.show()',
]
export const previewParts = [[0, 1, 2], [3, 4], [5, 6, 7], [8, 9], [10, 11], [12, 13, 14, 15, 16]]
const previewTags = previewCode.map((_, line) => {
  const part = previewParts.findIndex(lines => lines[0] === line)
  return part >= 0 ? sixPartData[part].no : ''
})
const ratingBars = [{ label: '12세이상관람가', value: 732.2787 }, { label: '15세이상관람가', value: 969.0158 }]

/* What each part of the preview prints or makes, labelled with the part and the line that made it. */
function PartResult({ part, line, children }: { part: number; line: string; children: ReactNode }) {
  return <section className={'part-result p' + (part + 1)}>
    <p className="part-result-head"><span className="part-badge">{sixPartData[part].no}</span><span>{sixPartData[part].name}</span><code>{line}</code></p>
    {children}
  </section>
}

function PreviewRun() {
  const [view, setView] = useState(-1)
  const run = view === 1
  return <>
    <Choice label="미리 보기 실행" value={view} onChange={setView} options={[{ value: 0, label: '실행 전 · 코드와 예상' }, { value: 1, label: '실행 결과 · 칸별로 보기' }]} />
    {run
      ? <div className="flow part-results" role="group" aria-label="미리 보기 코드의 칸별 실행 결과">
        <PartResult part={1} line="print(audience / 10000)"><pre className="nb-out">[901.0125 691.662   68.0033  40.6167]</pre><small className="part-note">관객 수를 만 명 단위로 · 네 칸을 한 번에</small></PartResult>
        <PartResult part={2} line="print(big)">
          <table className="out-table"><thead><tr><th /><th>title</th><th>rating</th><th>audience</th></tr></thead>
            <tbody><tr><th>0</th><td>오디세이</td><td>15세이상관람가</td><td>9010125</td></tr><tr><th>1</th><td>스파이더맨: 브랜드 뉴 데이</td><td>12세이상관람가</td><td>6916620</td></tr></tbody></table>
          <small className="part-note">100만 명 넘는 두 편</small>
        </PartResult>
        <PartResult part={3} line='df.to_csv("ch12_preview.csv", …)'><p className="part-file"><Icon name="file" size={18} />ch12_preview.csv<small>현재 작업 폴더에 생김 · 화면 출력은 없음</small></p></PartResult>
        <PartResult part={4} line="print(summary)">
          <table className="out-table"><thead><tr><th>rating</th><th /></tr></thead>
            <tbody><tr><th>12세이상관람가</th><td>7322787</td></tr><tr><th>15세이상관람가</th><td>9690158</td></tr></tbody></table>
          <small className="part-note">for 7줄의 결과와 같은 합계</small>
        </PartResult>
        <PartResult part={5} line="plt.bar(…) · plt.show()">
          <BarChart title="관람등급별 관객 수 합계" unit="만 명" bars={ratingBars} format={value => (Math.round(value * 10) / 10).toLocaleString('ko-KR')} height={90} />
        </PartResult>
      </div>
      : view === 0 ? <Flow label="완성품 코드와 예상">
        <div className="dense-code"><CodeWindow file="미리 보기 · 여섯 칸" lines={previewCode} tags={previewTags} compact on /></div>
        <div className="predict-card">
          <p><b>실행하기 전에 예상해 보세요</b></p>
          <ul><li>출력이 몇 가지 나올까요?</li><li>등급별 합계는 for 7줄의<br />결과와 같을까요?</li><li>지금은 문법을 몰라도 됩니다.</li></ul>
        </div>
      </Flow> : null}
    <Note tone={run ? 'good' : undefined}>{run ? '화면에 나오는 출력은 세 가지(②③⑤), 파일 하나(④), 그래프 하나(⑥) · ① 도구 꺼내기는 출력이 없음' : view === 0 ? '①~⑥ 표시는 코드가 하는 일에 따라 나눈 여섯 칸입니다.' : '코드를 먼저 읽거나 실행 결과를 열어 보세요.'}</Note>
  </>
}

function SixPartsScene() {
  const [pick, setPick] = useState(-1)
  const lines = previewParts[pick]
  return <>
    <Choice label="여섯 칸 고르기" value={pick} onChange={setPick} center
      options={sixPartData.map((part, index) => ({ value: index, label: <>{part.no} {part.name}</> }))} />
    {lines ? <div className="flow-stack">
      <div className="dense-code"><CodeWindow file={sixPartData[pick].name} lines={lines.map(index => previewCode[index])} start={lines[0] + 1} compact on /></div>
      <Note tone="info">{sixPartData[pick].like} · 12-3-3에서 여섯 칸을 다시 조립합니다.</Note>
    </div> : <Note>칸을 고르면 그 일을 하는 코드만 열립니다.</Note>}
  </>
}

function InstallScene() {
  const [method, setMethod] = useState(-1)
  const restart = method === 1
  return <>
    <Choice label="실행 방법" value={method} onChange={setMethod} options={[{ value: 0, label: '위에서부터 실행' }, { value: 1, label: 'Restart 후 아래 셀만 실행' }]} />
    <div className="flow-stack">
      <Flow label="설치와 가져오기">
        <Card title="설치" sub="컴퓨터(환경)에 한 번" icon="download" tone="slate">
          <code className="code-line-block">%pip install numpy pandas matplotlib</code>
          <small className="card-note">공구함을 사 와서 창고에 둡니다.</small>
        </Card>
        <Card title="가져오기" sub="노트북을 실행할 때마다" icon="package" tone="blue" on={method === 0}>
          <code className="code-line-block">import numpy as np</code>
          <small className="card-note">이번 실행에서 쓸 공구함을 엽니다.</small>
        </Card>
      </Flow>
      <Flow label="노트북 셀 실행">
        <div className="flow-col wide">
          <Dimmed dim={restart}><Cell n={method === 0 ? 1 : undefined} lines={['import numpy as np']} /></Dimmed>
          <Cell n={method === -1 ? undefined : restart ? 1 : 2} lines={['arr1 = np.array([1, 2, 3, 4, 5])', 'print(arr1)']} on
            out={method === 0 ? ['[1 2 3 4 5]'] : undefined}
            error={restart ? ['NameError                                 Traceback (most recent call last)', 'Cell In[1], line 1', '----> 1 arr1 = np.array([1, 2, 3, 4, 5])', '      2 print(arr1)', '', "NameError: name 'np' is not defined"] : undefined}
            errorMark={restart ? 5 : undefined} />
        </div>
      </Flow>
    </div>
    <Note tone={restart ? 'warn' : 'good'}>{restart ? 'Restart하면 커널이 가져온 이름을 잊습니다 → import 셀부터 다시 실행' : '이미 설치된 라이브러리만 import할 수 있습니다.'}</Note>
  </>
}

const aliasReads = [
  { alias: 'pd', box: 'pandas', tool: 'read_csv', does: '파일을 표로 읽기', stuff: '("ch12_preview.csv")', where: '12-2-3' },
  { alias: 'plt', box: 'matplotlib.pyplot', tool: 'bar', does: '막대그래프 그리기', stuff: '(x, y)', where: '12-3-1' },
  { alias: 'np', box: 'numpy', tool: 'array', does: '목록을 배열로', stuff: '([1, 2, 3, 4, 5])', where: '12-1-2' },
] as const

function ImportScene() {
  const [pick, setPick] = useState(-1)
  const commands = [
    { code: 'import pandas as pd', alias: 'pd' },
    { code: 'import matplotlib.pyplot as plt', alias: 'plt' },
    { code: 'from matplotlib import pyplot as plt', alias: 'plt' },
    { code: 'import numpy as np', alias: 'np' },
  ] as const
  const command = commands[pick]
  const tool = command && aliasReads.find(row => row.alias === command.alias)
  return <div className="flow-stack">
    <Choice label="실행할 import 문장" value={pick} onChange={setPick}
      options={commands.map(({ code }, index) => ({ value: index, label: <code>{code}</code> }))} />
    {command && tool ? <Flow label="고른 import 문장 실행">
      <div className="flow-col wide">
        <Cell n={pick + 1} lines={[command.code, `print(${tool.alias}.__name__)`]} out={[tool.box]} on />
      </div>
    </Flow> : <Note>문장 하나를 고르면 가져온 도구의 이름을 확인할 수 있습니다.</Note>}
    <Card title="가져온 별명으로 도구 꺼내 쓰기" sub="별명 · 점(공구함 안의) · 도구 이름 · 재료" icon="search" className="read-card">
      <table className="alias-table">
        <tbody>{aliasReads.map(row => <tr key={row.alias} data-on={row.alias === tool?.alias}>
          <td><code className="alias">{row.alias}</code><small>{row.box}</small></td>
          <td><code>.</code></td>
          <td><code className="tool">{row.tool}</code><small>{row.does}</small></td>
          <td><code>{row.stuff}</code><small>재료</small></td>
          <td className="alias-where">챕터 {row.where}</td>
        </tr>)}</tbody>
      </table>
    </Card>
  </div>
}

export function LibraryScene({ step }: { step: number }) {
  if (step === 0) return <ForLoopScene />
  if (step === 1) return <WhyLibrary />
  if (step === 2) return <LibraryMeaning />
  if (step === 3) return <PreviewRun />
  if (step === 4) return <SixPartsScene />
  if (step === 5) return <InstallScene />
  return <ImportScene />
}

/* ---------- 12-1-2 배열 ---------- */

const eggParts = [
  { thing: '달걀 하나', means: '원소(값 하나)', code: 'arr2[0, 0]', mark: ['0,0'] },
  { thing: '한 줄', means: '행', code: '[1, 2, 3]', mark: ['0,0', '0,1', '0,2'] },
  { thing: '판의 모양', means: '모양(shape)', code: '(2, 3)', mark: ['0,0', '0,1', '0,2', '1,0', '1,1', '1,2'] },
  { thing: '한 종류 달걀', means: '자료형(dtype)', code: 'int64', mark: [] as string[] },
] as const

function ArrayMeaning() {
  const { beat, controls } = useExampleSteps(['원소 하나 보기', '한 행 보기', '배열 모양 보기', '자료형 보기'])
  const active = beat - 1
  return <div className="flow-stack meaning" role="group" aria-label="배열의 정의와 달걀판 비유">
    {controls}
    <Card title="배열 (array)" sub="NumPy의 자료형" icon="grid" className="define-card">
      <dl className="define">
        <div><dt>정의</dt><dd>같은 자료형의 값을 <b>일정한 모양</b>(행·열)으로 늘어놓은 NumPy의 자료형</dd></div>
        <div><dt>파이썬에서</dt><dd><code className="inline-code keep">np.array(리스트)</code>로 만들고, 출력에 쉼표가 없음</dd></div>
        <div><dt>특징</dt><dd>한 배열에는 한 가지 자료형만, for 없이 칸마다 한 번에 계산</dd></div>
      </dl>
    </Card>
    <div className="analogy">
      <p className="analogy-title">비유 · 칸 크기가 일정한 달걀판</p>
      <ArrayGrid data={[[1, 2, 3], [4, 5, 6]]} mark={eggParts[active]?.mark} hit={active === 3 ? ['0,0', '0,1', '0,2', '1,0', '1,1', '1,2'] : []} caption={active === 3 ? '모두 정수(int64)' : 'arr2 · 2줄 × 3칸'} />
      <ol className="analogy-map">{eggParts.map(({ thing, means, code }, index) => <li key={thing} data-on={active === index}>
        <span className="analogy-no">{index + 1}</span><b>{thing}</b><span>→ {means}</span><code>{code}</code>
      </li>)}</ol>
    </div>
  </div>
}

function ListToArray() {
  const [two, setTwo] = useState(false)
  const { beat, controls, reset } = useExampleSteps(['배열로 바꾸기'])
  const moved = beat === 1
  /* The list stays; a copy of every value moves down into the array tray and turns round. */
  const values = two ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5]
  const listAt = (index: number) => two ? { x: index < 3 ? index : index + 0.6, y: 0 } : { x: index, y: 0 }
  const eggs: Egg[] = [
    ...values.map((value, index) => ({ id: 'l' + index, value, ...listAt(index), tone: 'list' as const })),
    ...values.map((value, index) => moved
      ? { id: 'a' + index, value, x: two ? index % 3 : index, y: two ? 2 + Math.floor(index / 3) : 2, delay: (two ? Math.floor(index / 3) * 420 : 0) + index % 3 * 90 + (two ? 0 : index * 30) }
      : { id: 'a' + index, value, ...listAt(index), tone: 'list' as const }),
  ]
  const trays: TrayBox[] = two
    ? [{ id: 'l0', x: 0, y: 0, w: 3, h: 1, label: 'list2[0]', tone: 'list' }, { id: 'l1', x: 3.6, y: 0, w: 3, h: 1, label: 'list2[1]', tone: 'list' }, { id: 'a', x: 0, y: 2, w: 3, h: 2, label: moved ? 'arr2 · 안쪽 리스트 하나 → 한 행' : 'arr2', tone: moved ? undefined : 'ghost' }]
    : [{ id: 'l0', x: 0, y: 0, w: 5, h: 1, label: 'list1 · [1, 2, 3, 4, 5]', tone: 'list' }, { id: 'a', x: 0, y: 2, w: 5, h: 1, label: moved ? 'arr1 · [1 2 3 4 5] 쉼표 없음' : 'arr1', tone: moved ? undefined : 'ghost' }]
  return <>
    <Choice label="차원" value={two ? 1 : 0} onChange={value => { setTwo(value === 1); reset() }} options={[{ value: 0, label: '리스트 → 1차원 배열' }, { value: 1, label: '리스트 안의 리스트 → 2차원 배열' }]} />
    {controls}
    <Flow wrap label="리스트로 배열 만들기">
      <EggStage key={String(two)} eggs={eggs} trays={trays} w={two ? 6.6 : 5} h={two ? 4 : 3} label="리스트의 값이 같은 순서로 배열 칸에 옮겨 담기는 그림" />
      <div className="flow-col wide">
        {two
          ? <Cell n={2} lines={['list2 = [[1, 2, 3], [4, 5, 6]]', 'arr2 = np.array(list2)', 'print(arr2)']} out={moved ? ['[[1 2 3]', ' [4 5 6]]'] : [' ', ' ']} on />
          : <Cell n={1} lines={['list1 = [1, 2, 3, 4, 5]', 'arr1 = np.array(list1)', 'print(list1)', 'print(arr1)']} out={moved ? ['[1, 2, 3, 4, 5]', '[1 2 3 4 5]'] : [' ', ' ']} on />}
        <Note tone="info">{two ? '안쪽 리스트 하나가 배열의 한 행이 됩니다.' : '출력에 쉼표가 없으면 배열 — 리스트 list1은 그대로'}</Note>
      </div>
    </Flow>
  </>
}

const dims = [
  { name: '0차원', like: '달걀 하나', pick: '필요 없음', data: 7 as ArrayData, code: ['one = np.array(7)', 'print(one)', 'print("모양:", one.shape)', 'print("차원 수:", one.ndim)'], out: ['7', '모양: ()', '차원 수: 0'], shape: '()', brackets: '없음' },
  { name: '1차원', like: '달걀 한 줄', pick: '[칸] 1개', data: [1, 2, 3] as ArrayData, code: ['line = np.array([1, 2, 3])', 'print(line)', 'print("모양:", line.shape)', 'print("차원 수:", line.ndim)'], out: ['[1 2 3]', '모양: (3,)', '차원 수: 1'], shape: '(3,)', brackets: '[' },
  { name: '2차원', like: '달걀 한 판', pick: '[줄, 칸] 2개', data: [[1, 2, 3], [4, 5, 6]] as ArrayData, code: ['arr2 = np.array([[1, 2, 3], [4, 5, 6]])', 'print(arr2)', 'print("모양:", arr2.shape)', 'print("차원 수:", arr2.ndim)'], out: ['[[1 2 3]', ' [4 5 6]]', '모양: (2, 3)', '차원 수: 2'], shape: '(2, 3)', brackets: '[[' },
  { name: '3차원', like: '판을 쌓은 상자', pick: '[판, 줄, 칸] 3개', data: [[[1, 2, 3], [4, 5, 6]], [[7, 8, 9], [10, 11, 12]]] as ArrayData, code: ['cube = np.array([[[1, 2, 3], [4, 5, 6]],', '                 [[7, 8, 9], [10, 11, 12]]])', 'print("모양:", cube.shape)', 'print("차원 수:", cube.ndim)', 'print("원소 수:", cube.size)'], out: ['모양: (2, 2, 3)', '차원 수: 3', '원소 수: 12'], shape: '(2, 2, 3)', brackets: '[[[' },
] as const

/* The same eggs rearrange when another dimension is picked: one egg, a line, a tray, two trays. */
function dimStage(pick: number): { eggs: Egg[]; trays: TrayBox[] } {
  const ids = Array.from({ length: 12 }, (_, index) => 'd' + index)
  if (pick === 0) return { eggs: [{ id: 'd0', value: 7, x: 0, y: 0 }], trays: [{ id: 'p0', x: 0, y: 0, w: 1, h: 1, label: 'one' }] }
  if (pick === 1) return { eggs: lay([1, 2, 3], 0, 0, 3, ids), trays: [{ id: 'p0', x: 0, y: 0, w: 3, h: 1, label: 'line · (3,)' }] }
  if (pick === 2) return { eggs: lay([1, 2, 3, 4, 5, 6], 0, 0, 3, ids), trays: [{ id: 'p0', x: 0, y: 0, w: 3, h: 2, label: 'arr2 · (2, 3)' }] }
  return { eggs: [...lay([1, 2, 3, 4, 5, 6], 0, 0, 3, ids), ...lay([7, 8, 9, 10, 11, 12], 3.8, 0, 3, ids.slice(6)).map(egg => ({ ...egg, tone: 'new' as const }))],
    trays: [{ id: 'p0', x: 0, y: 0, w: 3, h: 2, label: '판 0' }, { id: 'p1', x: 3.8, y: 0, w: 3, h: 2, label: '판 1 · cube (2, 2, 3)' }] }
}

function Dimensions() {
  const [pick, setPick] = useState(-1)
  const dim = dims[pick]
  return <>
    <Choice label="차원 고르기" value={pick} onChange={setPick} options={dims.map((item, index) => ({ value: index, label: item.name }))} />
    <div className="flow-stack">
    <Flow label="차원별 배열 모양">
      {dim && <Card title={dim.name} sub={dim.like} icon="egg" className="help-card">
        <dl className="anatomy facts">
          <div><dt>칸을 말하는 번호</dt><dd><code>{dim.pick}</code></dd></div>
          <div><dt>모양(shape)</dt><dd><code>{dim.shape}</code> · 숫자 {pick}개</dd></div>
          <div><dt>맨 앞 여는 괄호</dt><dd><code>{dim.brackets}</code> · {pick}겹</dd></div>
        </dl>
        <Note>차원 수 = 칸을 말할 때 필요한 번호의 수</Note>
      </Card>}
      <EggStage {...dimStage(dim ? pick : 2)} w={6.8} h={2} label="고른 차원에 따라 같은 달걀이 하나, 한 줄, 한 판, 두 판으로 다시 놓이는 그림" />
    </Flow>
    {dim ? <Flow label="차원 확인 코드">
      <div className="flow-col wide">
        <Cell key={pick} n={pick + 1} lines={dim.code} out={dim.out} on />
      </div>
    </Flow> : <Note>차원을 고르면 판의 모양과 확인 코드가 나옵니다.</Note>}
    </div>
  </>
}

const checkTargets = [
  { name: 'arr1', code: 'arr1 = np.array([1, 2, 3, 4, 5])', data: [1, 2, 3, 4, 5] as ArrayData, values: ['(5,)', '1', '5', 'int64'] },
  { name: 'arr2', code: 'arr2 = np.array([[1, 2, 3], [4, 5, 6]])', data: [[1, 2, 3], [4, 5, 6]] as ArrayData, values: ['(2, 3)', '2', '6', 'int64'] },
  { name: 'arr3', code: 'arr3 = np.array([1.0, 2.0, 3.0])', data: ['1.', '2.', '3.'] as ArrayData, values: ['(3,)', '1', '3', 'float64'] },
] as const
const checkRows = [['모양', 'shape', '판이 몇 줄 × 몇 칸인가'], ['차원 수', 'ndim', '몇 방향으로 늘어놓았나'], ['원소 수', 'size', '달걀이 모두 몇 개인가'], ['자료형', 'dtype', '어떤 종류의 달걀인가']] as const

function FourChecks() {
  const [pick, setPick] = useState(1)
  const [shown, setShown] = useState(false)
  const target = checkTargets[pick]
  return <>
    <div className="chapter-switches center">
      <Choice label="확인할 배열" value={pick} onChange={value => { setPick(value); setShown(false) }} options={checkTargets.map((item, index) => ({ value: index, label: <code>{item.name}</code> }))} />
      <button type="button" className="primary" onClick={() => setShown(value => !value)}>{shown ? '다시 예상하기' : '결과 공개'}</button>
    </div>
    <Flow label="배열을 받으면 먼저 확인하는 네 가지">
      <div className="flow-col">
        <ArrayGrid data={target.data} label={<code>{target.code}</code>} />
      </div>
      <table className="trace-table check-table">
        <thead><tr><th scope="col">확인</th><th scope="col">코드</th><th scope="col">달걀판 비유</th><th scope="col">{target.name}</th></tr></thead>
        <tbody>{checkRows.map(([what, attr, like], index) => <tr key={attr}>
          <td>{what}</td><td><code>{target.name}.{attr}</code></td><td>{like}</td><td><code className="reveal" data-shown={shown}>{shown ? target.values[index] : '?'}</code></td>
        </tr>)}</tbody>
      </table>
    </Flow>
    <Note tone={pick === 2 && shown ? 'info' : undefined}>{pick === 2 && shown ? '소수점이 있으면 실수(float64)' : <><code>(5,)</code>처럼 숫자가 하나면 1차원 — 끝의 쉼표는 튜플 표시</>}</Note>
  </>
}

const reshapeCases = [
  { label: 'np.arange(12)', code: ['twelve = np.arange(12)', 'print(twelve, twelve.shape)'], out: ['[ 0  1  2  3  4  5  6  7  8  9 10 11] (12,)'], data: Array.from({ length: 12 }, (_, i) => i) as ArrayData, note: 'arange(시작, 끝)은 range처럼 끝값을 포함하지 않음', tone: 'info' },
  { label: '.reshape(3, 4)', code: ['tray = twelve.reshape(3, 4)', 'print(tray)', 'print("모양:", tray.shape, "차원 수:", tray.ndim)'], out: ['[[ 0  1  2  3]', ' [ 4  5  6  7]', ' [ 8  9 10 11]]', '모양: (3, 4) 차원 수: 2'], data: [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11]] as ArrayData, note: '3 × 4 = 12 — 원소 수가 같아서 다시 담을 수 있음', tone: 'good' },
  { label: '.reshape(2, 2, 3)', code: ['box = twelve.reshape(2, 2, 3)', 'print("모양:", box.shape, "차원 수:", box.ndim)'], out: ['모양: (2, 2, 3) 차원 수: 3'], data: [[[0, 1, 2], [3, 4, 5]], [[6, 7, 8], [9, 10, 11]]] as ArrayData, note: '2 × 2 × 3 = 12 — 값과 순서는 그대로, 모양만 바뀐 새 배열', tone: 'good' },
  { label: '.reshape(5, 3)', code: ['twelve.reshape(5, 3)'], error: ['ValueError: cannot reshape array of size 12 into shape (5,3)'], data: [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11]] as ArrayData, empty: 3, note: '5 × 3 = 15 ≠ 12 — 달걀 12개로 15칸 판은 못 채움', tone: 'warn' },
] as const

const twelveIds = Array.from({ length: 12 }, (_, index) => 'e' + index)
const twelveValues = Array.from({ length: 12 }, (_, index) => index)

/* One line of 12 eggs; reshape slides every egg into the new tray in the same order. */
function reshapeStage(pick: number, moved: boolean): { eggs: Egg[]; trays: TrayBox[] } {
  const T = 1.55
  const line = lay(twelveValues, 0, 0, 12, twelveIds)
  if (pick === 0) return { eggs: line.map((egg, index) => ({ ...egg, tone: moved ? 'new' : 'out', delay: index * 70 })), trays: [{ id: 'line', x: 0, y: 0, w: 12, h: 1, label: moved ? 'twelve · (12,)' : 'np.arange(12) → 0부터 11까지' }] }
  const source: TrayBox = { id: 'line', x: 0, y: 0, w: 12, h: 1, label: 'twelve · (12,) — 그대로' }
  const keep = lay(twelveValues, 0, 0, 12, twelveIds.map(id => 'o' + id))
  if (!moved) return { eggs: [...keep, ...line], trays: [source] }
  const delay = (egg: Egg, index: number) => ({ ...egg, delay: index * 60 })
  if (pick === 1) return { eggs: [...keep, ...lay(twelveValues, 0, T, 4, twelveIds).map(delay)], trays: [source, { id: 't', x: 0, y: T, w: 4, h: 3, label: 'tray · (3, 4)' }] }
  if (pick === 2) return {
    eggs: [...keep, ...[...lay(twelveValues.slice(0, 6), 0, T, 3, twelveIds.slice(0, 6)), ...lay(twelveValues.slice(6), 4, T, 3, twelveIds.slice(6))].map(delay)],
    trays: [source, { id: 't', x: 0, y: T, w: 3, h: 2, label: 'box[0]' }, { id: 't2', x: 4, y: T, w: 3, h: 2, label: 'box[1] · (2, 2, 3)' }],
  }
  return {
    eggs: [...keep, ...lay(twelveValues, 0, T, 3, twelveIds).map(delay), ...[12, 13, 14].map(index => ({ id: 'x' + index, value: '', x: index % 3, y: T + Math.floor(index / 3), tone: 'empty' as const }))],
    trays: [source, { id: 't', x: 0, y: T, w: 3, h: 5, label: '(5, 3) = 15칸 ≠ 12개', tone: 'warn' }],
  }
}

function ArangeReshape() {
  const [pick, setPick] = useState(1)
  const { beat, controls, reset } = useExampleSteps([pick === 0 ? '배열 만들기' : '선택한 모양으로 바꾸기'])
  const item = reshapeCases[pick]
  const moved = beat === 1
  const stage = reshapeStage(pick, moved)
  const height = [1, 4.55, 3.55, 6.55][pick]
  return <>
    <Choice label="만들기와 모양 바꾸기" value={pick} onChange={value => { setPick(value); reset() }} options={reshapeCases.map((item, index) => ({ value: index, label: <code>{item.label}</code> }))} />
    {controls}
    <div className="numpy-reshape" data-shape={pick} role="group" aria-label="arange로 만들고 reshape로 모양 바꾸기">
      <EggStage key={pick} {...stage} w={12} h={height} unit={40} label="12칸 한 줄이 같은 순서로 새 모양의 판에 옮겨 담기는 그림" />
      <div className="flow-col numpy-reshape-output">
        <Cell key={pick} n={pick + 1} lines={item.code} out={'out' in item ? (moved ? item.out : item.out.map(() => ' ')) : undefined} error={'error' in item && moved ? item.error : undefined} errorMark={'error' in item ? 0 : undefined} on />
        {moved && <Note tone={item.tone}>{item.note}</Note>}
      </div>
    </div>
  </>
}

const dtypeCases = [
  { label: '정수 + 실수', code: ['print(np.array([1, 2.5, 3]))'], out: ['[1.  2.5 3. ]'], before: [1, 2.5, 3], after: ['1.', '2.5', '3.'], kind: 'float64 · 모두 실수', note: '섞어 넣으면 넓은 쪽으로 맞춰짐 — 오류 없음', tone: 'warn' },
  { label: '문자열 섞임', code: ['print(np.array([1, "2", 3.0]))'], out: ["['1' '2' '3.0']"], before: [1, '"2"', 3.0], after: ["'1'", "'2'", "'3.0'"], kind: '<U32 · 모두 문자열', note: '문자열 > 실수 > 정수 순으로 넓음', tone: 'warn' },
  { label: 'astype', code: ['arr7 = np.array([1, 2, 3], dtype="float64")', 'arr7_int = arr7.astype("int32")', 'print(arr7, arr7.dtype)', 'print(arr7_int, arr7_int.dtype)', 'print("원본 자료형:", arr7.dtype)'], out: ['[1. 2. 3.] float64', '[1 2 3] int32', '원본 자료형: float64'], before: ['1.', '2.', '3.'], after: [1, 2, 3], kind: 'arr7_int · int32', note: 'astype은 새 배열을 돌려줌 — 원본 arr7은 그대로', tone: 'good' },
  { label: '소수 버림', code: ['floats = np.array([1.5, 2.5, 3.9])', 'print(floats.astype("int64"))'], out: ['[1 2 3]'], before: ['1.5', '2.5', '3.9'], after: [1, 2, 3], kind: 'int64 · 소수점 아래 버림', note: '반올림이 아니라 버림 — 3.9도 3', tone: 'warn' },
] as const

function DtypeScene() {
  const [pick, setPick] = useState(0)
  const { beat, controls, reset } = useExampleSteps(['자료형 바꾸기'])
  const item = dtypeCases[pick]
  const moved = beat === 1
  const fromList = pick < 2
  /* The values move into a new array and change kind on the way (beat 1); the source stays. */
  const eggs: Egg[] = [
    ...item.before.map((value, index) => ({ id: 'b' + index, value: String(value), x: index, y: 0, tone: fromList ? 'list' as const : undefined })),
    ...item.before.map((value, index) => moved
      ? { id: 'n' + index, value: String(item.after[index]), x: index, y: 2, tone: 'hit' as const, delay: index * 120 }
      : { id: 'n' + index, value: String(value), x: index, y: 0, tone: fromList ? 'list' as const : undefined }),
  ]
  const trays: TrayBox[] = [
    { id: 'src', x: 0, y: 0, w: 3, h: 1, label: fromList ? '넣은 값' : pick === 2 ? 'arr7 · float64 (그대로)' : 'floats · float64', tone: fromList ? 'list' : undefined },
    { id: 'dst', x: 0, y: 2, w: 3, h: 1, label: moved ? item.kind : (fromList ? 'np.array' : 'astype'), tone: moved ? 'result' : 'ghost' },
  ]
  return <>
    <Choice label="자료형 사례" value={pick} onChange={value => { setPick(value); reset() }} options={dtypeCases.map((item, index) => ({ value: index, label: item.label }))} />
    {controls}
    <Flow label="배열의 자료형이 정해지고 바뀌는 모습">
      <div className="flow-col wide"><Cell key={pick} n={pick + 1} lines={item.code} out={moved ? item.out : item.out.map(() => ' ')} on /></div>
      <EggStage key={pick} eggs={eggs} trays={trays} w={3} h={3} label="값이 새 배열로 옮겨 가며 한 가지 자료형으로 맞춰지는 그림" />
    </Flow>
    {moved && <Note tone={item.tone}>{item.note}</Note>}
  </>
}

export function ArrayScene({ step }: { step: number }) {
  if (step === 0) return <ArrayMeaning />
  if (step === 1) return <ListToArray />
  if (step === 2) return <Dimensions />
  if (step === 3) return <FourChecks />
  if (step === 4) return <ArangeReshape />
  return <DtypeScene />
}

/* ---------- 12-1-3 배열 연산과 숫자 파일 ---------- */

function TimesTwo() {
  const [plus, setPlus] = useState(false)
  const { beat, controls, reset } = useExampleSteps(['리스트와 배열 계산하기'])
  const moved = beat === 1
  const op = plus ? '+ 10' : '* 2'
  /* list * 2 copies the whole list behind itself; arr1 * 2 doubles every egg into a new array. */
  const listEggs: Egg[] = [
    ...[1, 2, 3].map((value, index) => ({ id: 'l' + index, value, x: index, y: 0, tone: 'list' as const })),
    ...(plus ? [] : [0, 1].flatMap(round => [1, 2, 3].map((value, index) => ({ id: `c${round}${index}`, value, x: moved ? 4 + round * 3 + index : index, y: 0, tone: moved ? 'list' as const : 'out' as const, delay: round * 350 + index * 80 })))),
  ]
  const arrEggs: Egg[] = [
    ...[1, 2, 3].map((value, index) => ({ id: 'a' + index, value, x: index, y: 0 })),
    ...[1, 2, 3].map((value, index) => ({ id: 'r' + index, value: moved ? (plus ? value + 10 : value * 2) : value, x: moved ? 4 + index : index, y: 0, tone: moved ? 'hit' as const : 'out' as const, delay: index * 90 })),
  ]
  const tokens = [0, 1, 2].map(index => ({ id: 't' + index, text: op, x: moved ? 4 + index : 3.4, y: 0, gone: moved, delay: index * 90 }))
  return <>
    <Choice label="계산" value={plus ? 1 : 0} onChange={value => { setPlus(value === 1); reset() }} options={[{ value: 0, label: <code>* 2</code> }, { value: 1, label: <code>+ 10</code> }]} />
    {controls}
    <div className="flow compare-grid eggs" role="group" aria-label="리스트와 배열의 같은 계산 비교">
      <div className="compare-line">
        <p className="compare-head"><b>리스트</b><small>Chapter 5</small></p>
        <EggStage key={'l' + plus} eggs={listEggs} trays={[{ id: 'l', x: 0, y: 0, w: 3, h: 1, label: 'list1', tone: 'list' }, ...(plus ? [] : [{ id: 'r', x: 4, y: 0, w: 6, h: 1, label: moved ? '이어 붙이기 · 6개' : 'list1 * 2', tone: moved ? 'list' as const : 'ghost' as const }])]}
          w={10} h={1} unit={40} label="리스트에 2를 곱하면 같은 리스트가 뒤에 한 번 더 붙는 그림" />
        {plus ? (moved ? <ErrorOut lines={['TypeError: can only concatenate list (not "int") to list']} mark={0} /> : <Cell lines={['print(list1 + 10)']} />) : <Cell n={1} lines={['print(list1 * 2)']} out={[moved ? '[1, 2, 3, 1, 2, 3]' : ' ']} />}
      </div>
      <div className="compare-line">
        <p className="compare-head"><b>배열</b><small>NumPy</small></p>
        <EggStage key={'a' + plus} eggs={arrEggs} tokens={tokens} trays={[{ id: 'a', x: 0, y: 0, w: 3, h: 1, label: 'arr1' }, { id: 'r', x: 4, y: 0, w: 3, h: 1, label: moved ? '칸마다 계산' : `arr1 ${op}`, tone: moved ? 'result' : 'ghost' }]}
          w={10} h={1} unit={40} label="배열은 숫자가 칸마다 한 번에 계산되어 새 배열이 되는 그림" />
        <Cell n={2} lines={[`print(arr1 ${op})`]} out={[moved ? (plus ? '[11 12 13]' : '[2 4 6]') : ' ']} on />
      </div>
    </div>
    <Note tone="info">리스트는 달걀을 하나씩 꺼내 손질하고, 배열은 판째로 한 번에 씻습니다.</Note>
  </>
}

const numberOps = [
  { op: '+ 10', after: [11, 12, 13], out: '[11 12 13]' },
  { op: '/ 2', after: ['0.5', '1.', '1.5'], out: '[0.5 1.  1.5]' },
  { op: '>= 2', after: ['False', 'True', 'True'], out: '[False  True  True]' },
] as const

function ArrayNumber() {
  const [pick, setPick] = useState(0)
  const { beat, controls, reset } = useExampleSteps(['숫자를 각 칸에 놓기', '계산 결과 보기'])
  const item = numberOps[pick]
  /* arr1 stays; its eggs are copied into a new tray (beat 1), the number is copied once per egg
     and lands in every copy at the same time (beat 2). */
  const keep: Egg[] = [1, 2, 3].map((value, index) => ({ id: 'k' + index, value, x: 1.8 + index, y: 0, tone: beat === 1 ? 'mark' : undefined }))
  const copies: Egg[] = [1, 2, 3].map((value, index) => ({ id: 'a' + index, value: beat === 2 ? item.after[index] : value, x: 1.8 + index, y: beat === 0 ? 0 : 2.2, tone: beat === 2 ? 'hit' : beat === 0 ? 'out' : undefined, delay: index * 80 }))
  const tokens = [0, 1, 2].map(index => ({ id: 't' + index, text: item.op, x: beat === 0 ? 0 : 1.8 + index, y: beat === 0 ? 2.2 : beat === 1 ? 0.95 : 2.2, gone: beat === 2 }))
  const eggs = [...keep, ...copies]
  return <>
    <Choice label="배열과 숫자의 계산" value={pick} onChange={value => { setPick(value); reset() }} options={numberOps.map((item, index) => ({ value: index, label: <code>arr1 {item.op}</code> }))} />
    {controls}
    <Flow label="배열과 숫자의 계산이 모든 칸에 적용되는 모습">
      <EggStage key={pick} eggs={eggs} tokens={tokens} trays={[{ id: 'arr', x: 1.8, y: 0, w: 3, h: 1, label: 'arr1 — 그대로' }, { id: 'res', x: 1.8, y: 2.2, w: 3, h: 1, label: beat === 2 ? <>arr1 {item.op} · 세 칸 동시에</> : '새 배열', tone: beat === 2 ? 'result' : 'ghost' }]} w={4.9} h={3.2} label="숫자 하나가 칸 수만큼 복사되어 모든 칸에 한 번에 계산되는 그림" />
      <div className="flow-col wide"><Cell n={pick + 1} lines={[`print(arr1 ${item.op})`]} out={[beat === 2 ? item.out : ' ']} on /></div>
    </Flow>
    <Note tone={pick === 2 ? 'info' : undefined}>{pick === 2 ? '비교하면 칸마다 True·False — 12-1-4에서 체로 씁니다' : pick === 1 ? '나누기 결과는 실수(float64)' : '숫자 하나가 칸 수만큼 늘어나 모든 칸에 적용'}</Note>
  </>
}

const pairOps = [
  { label: 'arr1 + arr2', a: [1, 2, 3], b: [4, 5, 6], sign: '+', c: [5, 7, 9], out: ['[5 7 9]'] },
  { label: 'arr2 - arr1', a: [4, 5, 6], b: [1, 2, 3], sign: '-', c: [3, 3, 3], out: ['[3 3 3]'] },
  { label: 'arr1 * arr2', a: [1, 2, 3], b: [4, 5, 6], sign: '*', c: [4, 10, 18], out: ['[ 4 10 18]'] },
  { label: 'arr1 == arr2', a: [1, 2, 3], b: [4, 5, 6], sign: '==', c: ['False', 'False', 'False'], out: ['[False False False]'] },
  { label: '2차원 arr3 + arr4', a: [[1, 2, 3], [4, 5, 6]], b: [[7, 8, 9], [10, 11, 12]], sign: '+', c: [[8, 10, 12], [14, 16, 18]], out: ['[[ 8 10 12]', ' [14 16 18]]'] },
  { label: '2차원 arr3 + 2', a: [[1, 2, 3], [4, 5, 6]], b: 2, sign: '+', c: [[3, 4, 5], [6, 7, 8]], out: ['[[3 4 5]', ' [6 7 8]]'] },
] as const

function ArrayArray() {
  const [pick, setPick] = useState(0)
  const { beat, controls, reset } = useExampleSteps(['같은 자리끼리 짝짓기', '계산 결과 보기'])
  const item = pairOps[pick]
  const flat = (data: unknown): (string | number)[] => Array.isArray(data) ? data.flatMap(flat) : [data as string | number]
  const two = Array.isArray(item.a[0])
  const cols = 3
  const rows = two ? 2 : 1
  const a = flat(item.a), c = flat(item.c)
  const num = typeof item.b === 'number'
  const b = num ? [] : flat(item.b)
  const gap = cols + 1.2
  const at = (index: number, slot: number) => ({ x: slot * gap + index % cols, y: Math.floor(index / cols) })
  /* Beat 1: a copy of each left egg and its partner on the right meet in the same result seat.
     Beat 2: they merge into one value. */
  const eggs: Egg[] = [
    ...a.map((value, index) => ({ id: 'a' + index, value, ...at(index, 0) })),
    ...b.map((value, index) => ({ id: 'b' + index, value, ...at(index, 1) })),
    ...a.map((value, index) => ({ id: 'ca' + index, value: beat === 2 ? c[index] : value, ...(beat === 0 ? at(index, 0) : at(index, 2)), tone: beat === 0 ? 'out' as const : beat === 2 ? 'hit' as const : 'mark' as const, delay: index * 70 })),
    ...b.map((value, index) => ({ id: 'cb' + index, value, ...(beat === 0 ? at(index, 1) : at(index, 2)), tone: beat === 1 ? 'mark' as const : 'out' as const, delay: index * 70 })),
  ]
  const tokens = [
    { id: 'sign', text: item.sign, x: cols + 0.1, y: (rows - 1) / 2 },
    { id: 'eq', text: '=', x: 2 * gap - 1.1, y: (rows - 1) / 2 },
    ...(num ? a.map((_, index) => ({ id: 'n' + index, text: `${item.sign} ${item.b}`, ...(beat === 0 ? at(0, 1) : at(index, 2)), y: (beat === 0 ? 0 : Math.floor(index / cols)) - (beat === 1 ? 0.45 : 0), gone: beat === 2, delay: index * 70 })) : []),
  ]
  return <>
    <Choice label="배열끼리 계산" value={pick} onChange={value => { setPick(value); reset() }} options={pairOps.map((item, index) => ({ value: index, label: <code>{item.label}</code> }))} />
    {controls}
    <Flow wrap label="같은 자리끼리 계산하는 모습">
      <EggStage key={pick} eggs={eggs} tokens={tokens} unit={44}
        trays={[{ id: 'A', x: 0, y: 0, w: cols, h: rows, label: '왼쪽' }, ...(num ? [] : [{ id: 'B', x: gap, y: 0, w: cols, h: rows, label: '오른쪽' }]), { id: 'C', x: 2 * gap, y: 0, w: cols, h: rows, label: '같은 자리끼리', tone: beat === 2 ? 'result' as const : 'ghost' as const }]}
        w={3 * gap - 1.2} h={rows + 0.2} label="왼쪽과 오른쪽 배열에서 같은 자리의 달걀이 결과 칸에서 만나 하나의 값이 되는 그림" />
      <div className="flow-col wide"><Cell key={pick} n={pick + 1} lines={[`print(${item.label.replace('2차원 ', '')})`]} out={beat === 2 ? item.out : item.out.map(() => ' ')} on /></div>
    </Flow>
    <Note>리스트끼리 <code>+</code>는 이어 붙이기(<code>[1, 2, 3, 4, 5, 6]</code>), 배열끼리는 같은 번호의 칸끼리 — 모양이 같아야 짝을 지을 수 있습니다.</Note>
  </>
}

const treeRows: TreeRow[] = [
  { key: 'root', name: '절별_실습/', level: 0, kind: 'folder' },
  { key: 'nb', name: '12-1-3_배열_연산과_숫자_파일.ipynb', level: 1, kind: 'notebook' },
  { key: 'data', name: 'data/', level: 1, kind: 'folder' },
  { key: 'file', name: 'height_weight.txt', level: 2, kind: 'file' },
  { key: 'teacher', name: '강사용/', level: 1, kind: 'folder' },
  { key: 'tnb', name: '12-1-3_배열_연산과_숫자_파일.ipynb', level: 2, kind: 'notebook' },
]
const pathCases = [
  { label: 'data/height_weight.txt', here: 'root', path: ['root', 'data', 'file'], steps: ['현재 작업 폴더(절별_실습)에서', 'data 폴더로 들어가', 'height_weight.txt'], exists: ['True', 'data/height_weight.txt', 'True'] },
  { label: './data/height_weight.txt', here: 'root', path: ['root', 'data', 'file'], steps: ['. = 현재 폴더(절별_실습)', 'data 폴더로 들어가', 'height_weight.txt'], exists: ['True', './data/height_weight.txt', 'True'] },
  { label: '../data/height_weight.txt', here: 'teacher', path: ['teacher', 'root', 'data', 'file'], steps: ['강사용/에서 .. = 한 단계 바깥(절별_실습)', 'data 폴더로 들어가', 'height_weight.txt'], exists: ['True', '../data/height_weight.txt', 'True'] },
] as const

function RelativePath() {
  const [pick, setPick] = useState(-1)
  const item = pathCases[pick]
  return <>
    <Choice label="상대경로" value={pick} onChange={setPick} options={pathCases.map((item, index) => ({ value: index, label: <code>{item.label}</code> }))} />
    <Flow label="현재 작업 폴더에서 출발하는 길 안내">
      <Card title="폴더 구조" icon="folder" className="tree-card">
        <FolderTree rows={treeRows} here={item?.here ?? 'root'} path={item?.path} target={item ? 'file' : undefined} />
      </Card>
      <div className="flow-col wide">
        {item ? <>
        <ol className="path-steps">{item.steps.map(step => <li key={step}>{step}</li>)}</ol>
        <Cell key={pick} n={1} lines={[`folder = "${item.label.replace('height_weight.txt', '')}"`, 'path = folder + "height_weight.txt"', 'print("data 폴더가 있나:", os.path.exists(folder))', 'print("읽을 파일:", path)', 'print("파일이 있나:", os.path.exists(path))']}
          out={['data 폴더가 있나: ' + item.exists[0], '읽을 파일: ' + item.exists[1], '파일이 있나: ' + item.exists[2]]} on />
        </> : <Note>경로를 골라 어느 폴더에서 출발하는지 확인하세요.</Note>}
        <Card title="절대경로" sub="전체 주소 · 컴퓨터마다 다름" icon="globe" tone="amber" className="abs-card">
          <code className="code-line-block">/Users/이름/Desktop/…/절별_실습/data/height_weight.txt</code>
        </Card>
      </div>
    </Flow>
  </>
}

const heights = [175.2, 180.3, 175, 169.2, 185.2, 188.0, 177.6, 178.2, 177, 179.0]
const weights = [58.2, 69.8, 72.5, 98.7, 121.2, 81.9, 160.8, 51.8, 109.6, 43.7]
const fmt1 = (value: number) => Number.isInteger(value) ? value + '.' : String(value)

function LoadTxt() {
  const { beat, controls } = useExampleSteps(['파일에서 숫자 읽기'])
  return <div className="flow-stack">
    {controls}
    <Flow label="텍스트 파일을 배열로 읽기">
      <FileDoc name="height_weight.txt" sub="메모장으로 연 모습 · 쉼표로 나눔" on={beat === 0}>
        <pre className="memo">{'175.2,180.3,175,169.2,…\n58.2,69.8,72.5,98.7,…'}</pre>
      </FileDoc>
      <Arrow on={beat === 1} tone="data" label="loadtxt" />
      <div className="flow-col wide">
        <Cell n={2} lines={['data = np.loadtxt(path, delimiter=",")', 'print("모양:", data.shape)', 'print("차원 수:", data.ndim)', 'print("자료형:", data.dtype)']} out={beat === 1 ? ['모양: (2, 10)', '차원 수: 2', '자료형: float64'] : undefined} on={beat === 1} />
      </div>
    </Flow>
    {beat === 1 && <Flow label="읽은 배열">
      <ArrayGrid data={[heights.map(fmt1), weights.map(fmt1)]} index names={['0 키', '1 몸무게']} small on={beat === 1} label="data · 2줄 × 10칸" />
    </Flow>}
  </div>
}

const meters = ['1.752', '1.803', '1.75', '1.692', '1.852', '1.88', '1.776', '1.782', '1.77', '1.79']
const bmis = ['18.96', '21.47', '23.67', '34.48', '35.34', '23.17', '50.98', '16.31', '34.98', '13.64']

function Bmi() {
  const { beat: progress, controls } = useExampleSteps(['키를 m로 바꾸기', '몸무게 꺼내기', 'BMI 계산하기'])
  const beat = progress - 1
  const ids = meters.map((_, index) => index)
  /* Beat 2: every height and weight pair drops into the BMI row at once, ten seats in one formula. */
  const eggs: Egg[] = [
    ...ids.map(index => ({ id: 'h' + index, value: beat < 0 ? fmt1(heights[index]) : meters[index], x: index, y: 0, tone: beat === 0 ? 'mark' as const : undefined })),
    ...ids.map(index => ({ id: 'w' + index, value: fmt1(weights[index]), x: index, y: 1.6, tone: beat === 1 ? 'mark' as const : undefined })),
    ...ids.map(index => ({ id: 'ch' + index, value: meters[index], x: index, y: beat === 2 ? 3.2 : 0, tone: 'out' as const, delay: index * 40 })),
    ...ids.map(index => ({ id: 'b' + index, value: beat === 2 ? bmis[index] : fmt1(weights[index]), x: index, y: beat === 2 ? 3.2 : 1.6, tone: beat === 2 ? 'hit' as const : 'out' as const, delay: index * 40 })),
  ]
  return <div className="flow-stack">
    {controls}
    <Flow label="키와 몸무게로 BMI 한 번에">
      <EggStage eggs={eggs} unit={46} trays={[
        { id: 'h', x: 0, y: 0, w: 10, h: 1, label: beat < 0 ? '키(cm)' : <>키(m) <code>height_meter = data[0] / 100</code></> },
        { id: 'w', x: 0, y: 1.6, w: 10, h: 1, label: <>몸무게(kg) <code>weight = data[1]</code></> },
        { id: 'b', x: 0, y: 3.2, w: 10, h: 1, label: <>BMI <code>weight / (height_meter * height_meter)</code></>, tone: beat === 2 ? 'result' : 'ghost' }]}
        w={10} h={4.2} label="키와 몸무게 배열의 같은 자리 값이 BMI 배열의 같은 자리로 한꺼번에 계산되는 그림" />
    </Flow>
    <Flow label="BMI 계산 코드">
      <div className="flow-col wide">
        <Cell n={3} lines={['height_meter = data[0] / 100', 'weight = data[1]', 'BMI = weight / (height_meter * height_meter)', 'print("BMI:", np.round(BMI, 2))'].slice(0, [1, 1, 2, 4][progress])} mark={[Math.max(0, beat)]}
          out={[beat === 2 ? 'BMI: [18.96 21.47 23.67 34.48 35.34 23.17 50.98 16.31 34.98 13.64]' : ' ']} on />
      </div>
    </Flow>
    <Note tone="info">for라면 10명에 반복 10번 · 배열은 공식 한 번으로 10칸을 한꺼번에 · <code>np.round(배열, 2)</code>는 칸마다 소수 둘째 자리까지</Note>
  </div>
}

export function ArrayMathScene({ step }: { step: number }) {
  if (step === 0) return <TimesTwo />
  if (step === 1) return <ArrayNumber />
  if (step === 2) return <ArrayArray />
  if (step === 3) return <RelativePath />
  if (step === 4) return <LoadTxt />
  return <Bmi />
}

/* ---------- 12-1-4 고르기 ---------- */

const cube = [[[1, 2, 3], [4, 5, 6]], [[7, 8, 9], [10, 11, 12]]]
const rowColCases = [
  { label: 'arr7[0][1]', data: [[1, 2, 3], [4, 5, 6]], mark: ['0,1'], out: ['2'], note: '0행을 꺼낸 뒤 그 안에서 1번 — 리스트 방식' },
  { label: 'arr7[0, 1]', data: [[1, 2, 3], [4, 5, 6]], mark: ['0,1'], out: ['2'], note: '[행, 열]을 한 대괄호에 — 결과는 같음' },
  { label: 'cube[1, 0, 2]', data: cube, mark: ['1,0,2'], out: ['9'], note: '번호 3개 → 값 하나 (0차원)' },
  { label: 'cube[1, 0]', data: cube, mark: ['1,0,0', '1,0,1', '1,0,2'], out: ['[7 8 9]'], note: '번호 2개 → 한 줄 (1차원)' },
  { label: 'cube[1].shape', data: cube, mark: ['1,0,0', '1,0,1', '1,0,2', '1,1,0', '1,1,1', '1,1,2'], out: ['(2, 3)'], note: '번호 1개 → 판 하나 (2차원)' },
] as const

function RowCol() {
  const [pick, setPick] = useState(1)
  const { beat, controls, reset } = useExampleSteps(['고른 칸을 결과로 옮기기'])
  const item = rowColCases[pick]
  const isCube = pick >= 2
  const seat = (key: string) => {
    const parts = key.split(',').map(Number)
    return isCube ? { x: parts[0] * 3.6 + parts[2], y: parts[1] } : { x: parts[1], y: parts[0] }
  }
  const keys = isCube ? [0, 1].flatMap(p => [0, 1].flatMap(r => [0, 1, 2].map(c => `${p},${r},${c}`))) : [0, 1].flatMap(r => [0, 1, 2].map(c => `${r},${c}`))
  const value = (key: string) => { const n = key.split(',').map(Number); return isCube ? cube[n[0]][n[1]][n[2]] : rowColCases[0].data[n[0]][n[1]] }
  const picked = item.mark as readonly string[]
  const resultCols = pick === 4 ? 3 : picked.length
  const rx = isCube ? 7.8 : 4.2
  /* Beat 1: copies of the picked eggs lift out of the tray into the result, in the result's shape. */
  const eggs: Egg[] = [
    ...keys.map(key => ({ id: 'o' + key, value: value(key), ...seat(key), tone: picked.includes(key) && beat === 0 ? 'mark' as const : undefined })),
    ...picked.map((key, index) => beat === 1
      ? { id: 'p' + key, value: value(key), x: rx + index % resultCols, y: Math.floor(index / resultCols) + (pick === 4 ? 0 : 0.5), tone: 'hit' as const, delay: index * 80 }
      : { id: 'p' + key, value: value(key), ...seat(key), tone: 'out' as const }),
  ]
  const trays: TrayBox[] = isCube
    ? [{ id: 'p0', x: 0, y: 0, w: 3, h: 2, label: '판 0' }, { id: 'p1', x: 3.6, y: 0, w: 3, h: 2, label: '판 1 · cube' }]
    : [{ id: 'p0', x: 0, y: 0, w: 3, h: 2, label: 'arr7' }]
  trays.push({ id: 'r', x: rx, y: pick === 4 ? 0 : 0.5, w: resultCols, h: pick === 4 ? 2 : 1, label: beat === 1 ? `결과 · ${item.out[0]}` : '결과', tone: beat === 1 ? 'result' : 'ghost' })
  return <>
    <Choice label="자리로 고르기" value={pick} onChange={value => { setPick(value); reset() }} options={rowColCases.map((item, index) => ({ value: index, label: <code>{item.label}</code> }))} />
    {controls}
    <Flow wrap label="행과 열 번호로 칸 고르기">
      <Card title="극장 좌석표" sub="줄(행) 먼저, 칸(열) 다음" icon="grid" className="help-card">
        <dl className="anatomy facts">
          <div><dt>1차원</dt><dd><code>[칸]</code></dd></div>
          <div><dt>2차원</dt><dd><code>[줄, 칸]</code></dd></div>
          <div><dt>3차원</dt><dd><code>[판, 줄, 칸]</code></dd></div>
        </dl>
        <Note>번호 개수 = 차원 수, 덜 쓰면 차원이 남은 묶음</Note>
      </Card>
      <EggStage key={pick} eggs={eggs} trays={trays} w={rx + 3} h={2} unit={42} label="고른 자리의 달걀이 판에서 들려 나와 결과가 되는 그림" />
      <div className="flow-col wide"><Cell key={pick} n={pick + 1} lines={[`print(${item.label})`]} out={beat === 1 ? item.out : item.out.map(() => ' ')} on /><Note tone="info">{item.note}</Note></div>
    </Flow>
  </>
}

const board = Array.from({ length: 5 }, (_, r) => Array.from({ length: 10 }, (_, c) => r * 10 + c))
const cells = (rows: readonly number[], cols: readonly number[]) => rows.flatMap(r => cols.map(c => r + ',' + c))
const range = (from: number, to: number) => Array.from({ length: to - from }, (_, i) => from + i)
const boardCases = [
  { label: 'arr8[0:2]', mark: cells([0, 1], range(0, 10)), out: ['[[ 0  1  2  3  4  5  6  7  8  9]', ' [10 11 12 13 14 15 16 17 18 19]]'], ask: '0~1행, 모든 열' },
  { label: 'arr8[2:4, 5]', mark: cells([2, 3], [5]), out: ['[25 35]'], ask: '2~3행의 5열' },
  { label: 'arr8[:, 0]', mark: cells(range(0, 5), [0]), out: ['[ 0 10 20 30 40]'], ask: '모든 행의 0열' },
  { label: 'arr8[2, 5]', mark: cells([2], [5]), out: ['25'], ask: '연습 1 · 25 한 개' },
  { label: 'arr8[1, 3:6]', mark: cells([1], [3, 4, 5]), out: ['[13 14 15]'], ask: '연습 2 · 13, 14, 15' },
  { label: 'arr8[2, 6:8]', mark: cells([2], [6, 7]), out: ['[26 27]'], ask: '연습 3 · 26, 27' },
  { label: 'arr8[2:4, 1]', mark: cells([2, 3], [1]), out: ['[21 31]'], ask: '연습 4 · 21, 31' },
  { label: 'arr8[[2, 3], [1, 2]]', mark: ['2,1', '3,2'], out: ['[21 32]'], ask: '(선택) 떨어진 칸 두 개' },
] as const

function Board() {
  const [pick, setPick] = useState(-1)
  const [shown, setShown] = useState(false)
  const { beat, controls, reset } = useExampleSteps(['고른 칸을 결과로 옮기기'])
  const item = boardCases[pick] ?? boardCases[0]
  const exercise = pick >= 3 && pick < 7
  const picked = shown ? item.mark as readonly string[] : []
  const twoD = item.out[0].startsWith('[[')
  const cols = twoD ? Math.max(1, new Set(picked.map(key => key.split(',')[1])).size) : Math.max(1, picked.length)
  const moved = beat === 1 && shown
  /* Beat 1: copies of the covered eggs leave the board and line up as the result, in its shape. */
  const eggs: Egg[] = [
    ...board.flatMap((row, r) => row.map((value, c) => ({ id: `o${r},${c}`, value, x: c, y: r, tone: picked.includes(`${r},${c}`) ? 'mark' as const : undefined }))),
    ...picked.map((key, index) => {
      const [r, c] = key.split(',').map(Number)
      return moved ? { id: 'p' + key, value: board[r][c], x: index % cols, y: 5.7 + Math.floor(index / cols), tone: 'hit' as const, delay: index * 40 } : { id: 'p' + key, value: board[r][c], x: c, y: r, tone: 'out' as const }
    }),
  ]
  return <>
    <div className="chapter-switches center">
      <Choice label="번호판에서 고르기" value={pick} onChange={value => { setPick(value); setShown(value < 3 || value === 7); reset() }} options={boardCases.map((item, index) => ({ value: index, label: <code>{index >= 3 && index < 7 ? '연습 ' + (index - 2) : item.label}</code> }))} />
      {exercise && <button type="button" className="primary" onClick={() => { setShown(value => !value); reset() }}>{shown ? '숨기기' : '정답 보기'}</button>}
    </div>
    {shown && controls}
    <Flow wrap label="5행 10열 번호판에서 범위로 고르기">
      <EggStage key={pick + String(shown)} eggs={eggs} unit={34}
        trays={[{ id: 'b', x: 0, y: 0, w: 10, h: 5, label: 'arr8 = np.arange(50).reshape(5, 10) · 값 = 행 × 10 + 열' }, { id: 'r', x: 0, y: 5.7, w: twoD ? cols : Math.max(1, picked.length), h: twoD ? picked.length / cols : 1, label: moved ? `결과 · ${twoD ? '2차원' : picked.length === 1 ? '값 하나' : '1차원'}` : '결과', tone: moved ? 'result' : 'ghost' }]}
        w={10} h={7.7} label="번호판에서 고른 범위의 달걀이 결과로 내려오는 그림" />
      <div className="flow-col wide">
        {pick < 0 ? <Note>범위나 연습을 고르세요.</Note> : <p className="ask-line">{shown ? item.ask : "값을 먼저 예상해 보세요."}</p>}
        {pick >= 0 && <Cell key={pick + String(shown)} n={pick + 1} lines={[shown ? `print(${item.label})` : 'print(arr8[ ?, ? ])']} out={shown && beat === 1 ? item.out : item.out.map(() => ' ')} on />}
        <Note>콜론(<code>:</code>)만 쓰면 그 방향 전체, 열을 생략하면 모든 열</Note>
      </div>
    </Flow>
  </>
}

const score = [30, 40, 70, 60, 85]
const passMask = score.map(value => value >= 60)

function Sieve() {
  const { beat, controls } = useExampleSteps(['점수마다 조건 확인', 'True인 점수 고르기'])
  let kept = 0
  const keep: Egg[] = score.map((value, index) => ({ id: 's' + index, value, x: index, y: 0, tone: beat >= 1 ? (passMask[index] ? 'mark' : beat === 2 ? 'dim' : undefined) : undefined }))
  const copies: Egg[] = score.flatMap((value, index) => passMask[index] ? [{ id: 'c' + index, value, x: beat === 2 ? kept++ : index, y: beat === 2 ? 2.7 : 0, tone: beat === 2 ? 'hit' as const : 'out' as const, delay: index * 90 }] : [])
  const eggs = [...keep, ...copies]
  const tokens = score.map((_, index) => ({ id: 'm' + index, text: passMask[index] ? 'True' : 'False', tone: passMask[index] ? 'true' as const : 'false' as const, x: index, y: 1.1, gone: beat !== 1, delay: index * 80 }))
  return <>
    {controls}
    <Flow label="조건으로 고르기, 불리언 색인">
    <EggStage eggs={eggs} tokens={beat >= 1 ? tokens : []}
      trays={[{ id: 'score', x: 0, y: 0, w: 5, h: 1, label: beat === 1 ? <>체 · <code>score &gt;= 60</code></> : beat === 2 ? 'score — 그대로' : 'score' }, { id: 'out', x: 0, y: 2.7, w: 3, h: 1, label: beat === 2 ? <>통과 · <code>score[bool1]</code> 3칸</> : '통과한 칸', tone: beat === 2 ? 'result' : 'ghost' }]}
      w={5} h={3.7} label="점수 배열 아래에 True·False 체가 생기고 True 칸만 통과 배열로 내려가는 그림" />
    <div className="flow-col wide">
      <Cell n={1} lines={['bool1 = score >= 60', 'print(bool1)', 'print(score[bool1])', 'print(score[score >= 60])'].slice(0, [1, 2, 4][beat])} mark={[beat === 0 ? 0 : beat === 1 ? 1 : 2]}
        out={beat === 2 ? ['[False False  True  True  True]', '[70 60 85]', '[70 60 85]'] : beat === 1 ? ['[False False  True  True  True]'] : undefined} on />
      <Card title="for + if로 하면" icon="loop" className="mini-compare">
        <code className="code-line-block">{'for s in score:\n    if s >= 60:\n        print(s)'}</code>
      </Card>
    </div>
    </Flow>
  </>
}

const names = ['민지', '서준', '하은', '도윤', '지아']
const nameCases = [
  { label: 'names[bool2]', mask: [false, true, true, true, false], out: ["['서준' '하은' '도윤']"], note: '직접 만든 True·False 배열' },
  { label: 'names[names == "민지"]', mask: [true, false, false, false, false], out: ["['민지']"], note: '이름 배열 자신으로 만든 체' },
  { label: 'names[score >= 60]', mask: passMask, out: ["['하은' '도윤' '지아']"], note: '점수로 만든 체를 이름 배열에 — 칸 수가 같아서 가능' },
] as const

function SameSieve() {
  const [pick, setPick] = useState(2)
  const { beat, controls, reset } = useExampleSteps(['True·False 체 보기', 'True인 이름 고르기'])
  const item = nameCases[pick]
  let kept = 0
  /* Beat 1: the True·False sieve; beat 2: copies of the names under True drop into the result. */
  const eggs: Egg[] = [
    ...(pick === 2 ? score.map((value, index) => ({ id: 's' + index, value, x: index, y: 0, tone: beat >= 1 && item.mask[index] ? 'mark' as const : undefined })) : []),
    ...names.map((name, index) => ({ id: 'n' + index, value: name, x: index, y: 1.9, tone: beat >= 1 && item.mask[index] ? 'mark' as const : undefined })),
    ...names.flatMap((name, index) => item.mask[index] ? [beat === 2 ? { id: 'c' + index, value: name, x: kept++, y: 3.5, tone: 'hit' as const, delay: index * 90 } : { id: 'c' + index, value: name, x: index, y: 1.9, tone: 'out' as const }] : []),
  ]
  const tokens = beat === 1 ? item.mask.map((value, index) => ({ id: 'm' + index, text: value ? 'True' : 'False', tone: value ? 'true' as const : 'false' as const, x: index, y: 1.0, delay: index * 70 })) : []
  return <>
    <Choice label="체 고르기" value={pick} onChange={value => { setPick(value); reset() }} options={nameCases.map((item, index) => ({ value: index, label: <code>{item.label}</code> }))} />
    {controls}
    <Flow wrap label="같은 체를 다른 배열에 쓰기">
      <EggStage key={pick} eggs={eggs} tokens={tokens}
        trays={[...(pick === 2 ? [{ id: 'sc', x: 0, y: 0, w: 5, h: 1, label: 'score' }] : []), { id: 'nm', x: 0, y: 1.9, w: 5, h: 1, label: <>names · <code>{'<U2'}</code></> }, { id: 'out', x: 0, y: 3.5, w: item.mask.filter(Boolean).length, h: 1, label: beat === 2 ? '통과한 이름' : '결과', tone: beat === 2 ? 'result' : 'ghost' }]}
        w={5} h={4.5} label="True·False 체를 이름 배열에 대어 True 자리의 이름만 결과로 내려오는 그림" />
      <div className="flow-col wide">
        <Cell key={pick} n={pick + 1} lines={[`print(${item.label})`]} out={beat === 2 ? item.out : item.out.map(() => ' ')} on />
        <Note tone="info">{item.note}</Note>
        <Note><code>{'<U2'}</code> — 두 글자까지 담는 문자열(U = 유니코드)</Note>
      </div>
    </Flow>
  </>
}

const original = [[6, 1, 6, 8, 7], [2, 7, 9, 1, 5]]
const evenKeys = original.flatMap((row, r) => row.flatMap((value, c) => value % 2 === 0 ? [r + ',' + c] : []))

function Replace() {
  const { beat, controls } = useExampleSteps(['복사본 만들기', '복사본에서 짝수 찾기', '짝수 칸을 0으로 바꾸기'])
  const cells = original.flatMap((row, r) => row.map((value, c) => ({ key: `${r},${c}`, value, r, c })))
  const replaced = beat === 3
  const eggs: Egg[] = [
    ...cells.map(cell => ({ id: 'o' + cell.key, value: cell.value, x: cell.c, y: cell.r })),
    ...cells.map(cell => {
      const even = cell.value % 2 === 0
      const tone = beat === 0 ? 'out' : beat < 2 || !even ? undefined : replaced ? 'hit' : 'mark'
      return { id: 'c' + cell.key, value: replaced && even ? 0 : cell.value, x: cell.c, y: cell.r + (beat === 0 ? 0 : 2.8), tone, delay: cell.c * 60 + cell.r * 200 }
    }),
  ]
  return <>
    {controls}
    <Flow wrap label="조건에 맞는 칸에 새 값 넣기">
    <EggStage eggs={eggs} trays={[{ id: 'o', x: 0, y: 0, w: 5, h: 2, label: 'arr · 원본 — 그대로' }, { id: 'c', x: 0, y: 2.8, w: 5, h: 2, label: replaced ? 'even_zero · 짝수 칸 = 0' : 'even_zero = arr.copy()', tone: beat === 0 ? 'ghost' : undefined }]} w={5} h={4.8} unit={44}
      label="원본을 복사한 판에서 짝수 칸만 0으로 바뀌고 원본은 그대로인 그림" />
    <div className="flow-col wide">
      <Cell n={1} lines={['even_zero = arr.copy()', 'even_zero[even_zero % 2 == 0] = 0', 'print(even_zero)', 'print(arr)'].slice(0, [1, 1, 2, 4][beat])} mark={beat < 2 ? [0] : [1]}
        out={replaced ? ['[[0 1 0 0 7]', ' [0 7 9 1 5]]', '[[6 1 6 8 7]', ' [2 7 9 1 5]]'] : undefined} on />
      <Note tone="good">짝수 = 2로 나눈 나머지가 0 · 원본은 copy() 덕분에 그대로</Note>
    </div>
    </Flow>
  </>
}

const arr9 = [10, -20, 30, -20, 50]
const funcCases = [
  { label: 'np.sum', out: ['합계: 50'], result: '50' },
  { label: 'np.mean', out: ['평균: 10.0'], result: '10.0' },
  { label: 'np.max · np.min', out: ['최댓값: 50', '최솟값: -20'], result: '50 · -20' },
  { label: 'np.abs', out: ['절댓값: [10 20 30 20 50]'], grid: [10, 20, 30, 20, 50] },
  { label: 'np.sqrt', out: ['제곱근: [3.16227766        nan 5.47722558        nan 7.07106781]'], warn: 'RuntimeWarning: invalid value encountered in sqrt', grid: ['3.16', 'nan', '5.48', 'nan', '7.07'] },
  { label: 'abs 다음 sqrt', out: ['절댓값의 제곱근: [3.16 4.47 5.48 4.47 7.07]'], grid: ['3.16', '4.47', '5.48', '4.47', '7.07'] },
] as const

function Functions() {
  const [pick, setPick] = useState(4)
  const { beat, controls, reset } = useExampleSteps(['계산할 값 모으기', '함수 결과 보기'])
  const item = funcCases[pick]
  const code = pick === 0 ? 'print("합계:", np.sum(arr9))' : pick === 1 ? 'print("평균:", np.mean(arr9))' : pick === 2 ? 'print("최댓값:", np.max(arr9))\nprint("최솟값:", np.min(arr9))' : pick === 3 ? 'print("절댓값:", np.abs(arr9))' : pick === 4 ? 'print("제곱근:", np.sqrt(arr9))' : 'print("절댓값의 제곱근:", np.round(np.sqrt(np.abs(arr9)), 2))'
  const each = 'grid' in item
  /* Whole-array functions fold every egg into one result; element functions send each egg down and change it. */
  const target = (index: number) => {
    if (each) return { x: index, y: 2 }
    if (pick === 2) return arr9[index] === 50 ? { x: 1.5, y: 2 } : arr9[index] === -20 && index === 1 ? { x: 2.5, y: 2 } : { x: 2, y: 2 }
    return { x: 2, y: 2 }
  }
  const resultValue = (index: number) => {
    if (each) return String((item as { grid: readonly (string | number)[] }).grid[index])
    if (pick === 2) return arr9[index] === 50 ? '50' : index === 1 ? '-20' : String(arr9[index])
    return index === 0 ? String((item as { result: string }).result) : String(arr9[index])
  }
  const visible = (index: number) => each || (pick === 2 ? arr9[index] === 50 || index === 1 : index === 0)
  const eggs: Egg[] = [
    ...arr9.map((value, index) => ({ id: 'o' + index, value, x: index, y: 0, tone: pick === 4 && (index === 1 || index === 3) ? 'mark' as const : undefined })),
    ...arr9.map((value, index) => beat === 0
      ? { id: 'c' + index, value, x: index, y: 0, tone: 'out' as const }
      : { id: 'c' + index, value: beat === 2 ? resultValue(index) : value, ...target(index), tone: beat === 2 ? (visible(index) ? (resultValue(index) === 'nan' ? 'dim' as const : 'hit' as const) : 'out' as const) : 'mark' as const, delay: index * 70 }),
  ]
  return <>
    <Choice label="계산 함수" value={pick} onChange={value => { setPick(value); reset() }} options={funcCases.map((item, index) => ({ value: index, label: <code>{item.label}</code> }))} />
    {controls}
    <div className="flow-stack">
    <Flow label="자주 쓰는 계산 함수">
      <EggStage key={pick} eggs={eggs} trays={[{ id: 'a', x: 0, y: 0, w: 5, h: 1, label: 'arr9' }, each ? { id: 'r', x: 0, y: 2, w: 5, h: 1, label: beat === 2 ? `${item.label} · 칸마다` : '칸마다', tone: beat === 2 ? 'result' : 'ghost' } : { id: 'r', x: pick === 2 ? 1.5 : 2, y: 2, w: pick === 2 ? 2 : 1, h: 1, label: beat === 2 ? `${item.label} · 값 ${pick === 2 ? '두' : '하나'}` : '하나로 접기', tone: beat === 2 ? 'result' : 'ghost' }]}
        w={5} h={3} label="배열 전체를 하나로 접는 함수와 칸마다 바꾸는 함수의 차이를 보여 주는 그림" />
    </Flow>
    <Flow label="계산 함수 실행 결과">
      <div className="flow-col wide">
        <Cell key={pick} n={pick + 1} lines={code.split('\n')} out={beat === 2 ? item.out : item.out.map(() => ' ')} error={'warn' in item && beat === 2 ? [item.warn] : undefined} errorMark={0} on />
      </div>
    </Flow>
    </div>
    {beat === 2 && <Note tone={pick === 4 ? 'warn' : undefined}>{pick === 4 ? '음수의 제곱근은 실수로 나타낼 수 없어 nan(숫자가 아님) — 경고를 숨기지 말고 자료를 확인' : each ? '칸마다 계산 — 결과도 5칸 배열' : '배열 전체를 하나로 접는 함수 · arr9.sum()처럼 써도 같습니다.'}</Note>}
  </>
}

export function SelectScene({ step }: { step: number }) {
  if (step === 0) return <RowCol />
  if (step === 1) return <Board />
  if (step === 2) return <Sieve />
  if (step === 3) return <SameSieve />
  if (step === 4) return <Replace />
  return <Functions />
}

/* ---------- 12-1-5 NumPy 실습 — 영화 관객 수 ---------- */

function CsvFail() {
  const { beat, controls } = useExampleSteps(['원본 CSV 읽어 보기'])
  return <>
    {controls}
    <div className="flow-stack">
    <Flow label="원본 CSV 파일">
      <FileDoc name="kobis_monthly_202501_202608.csv" sub="원본 · 글자 열과 열 이름이 섞인 표" on={beat === 0}>
        <pre className="memo"><span className={beat === 1 ? "memo-bad" : undefined}>BASE_MONTH</span>{',NO,MOVIE_NM,…\n2025-01,1,하얼빈,…\n2025-01,2,히트맨2,…'}</pre>
      </FileDoc>
      <Note>첫 줄은 열 이름,<br />제목·장르 열은 글자</Note>
    </Flow>
    <Flow label="글자가 섞인 CSV를 NumPy로 읽으면">
      <div className="flow-col wide">
        <Cell n={1} lines={['csv_path = data_dir + "kobis_monthly_202501_202608.csv"', 'try:', '    np.loadtxt(csv_path, delimiter=",", encoding="utf-8-sig")', 'except ValueError as error:', '    print("읽기 실패:", error)']}
          out={[beat === 1 ? "읽기 실패: could not convert string 'BASE_MONTH' to float64 at row 0, column 1." : ' ']} mark={[2]} on />
      </div>
    </Flow>
    </div>
    <Note tone="info">배열은 한 가지 자료형의 숫자 판 → 숫자 열만 뽑은 kobis_numbers.txt를 쓰고, 글자가 섞인 표는 pandas(12-2)가 맡습니다.</Note>
  </>
}

const numberColumns = [['0', '기준월', '202608 = 2026년 8월'], ['1', '순위 번호', '그달 목록 안의 번호'], ['2', '스크린 수', '개'], ['3', '관객 수', '명']] as const
const firstRows = [[202501, 1, 2125, 2068565], [202501, 2, 1507, 1654428], [202501, 3, 1662, 1267798]]

function NumbersCheck() {
  const { beat, controls } = useExampleSteps(['숫자 파일 읽기', '기준월 열 보기', '순위 열 보기', '스크린 수 열 보기', '관객 수 열 보기'])
  const column = beat - 2
  return <div className="flow-stack">
    {controls}
    <table className="data-table" aria-label="kobis_numbers.txt의 열 번호와 앞의 세 줄">
      <caption>kobis_numbers.txt · 열 번호와 앞의 세 줄</caption>
      <thead>
        <tr>{numberColumns.map(([no, name, unit], index) => <th key={no} scope="col" data-on={column === index}><span className="col-no">{no}번 열</span><b>{name}</b><small>{unit}</small></th>)}</tr>
      </thead>
      <tbody>{firstRows.map(row => <tr key={row[1]}>{row.map((value, index) => <td key={index} data-on={column === index}>{value}</td>)}</tr>)}</tbody>
      <tfoot><tr><td colSpan={4}>… 모두 2,000줄 · 달마다 100편씩 20개월</td></tr></tfoot>
    </table>
    <Flow label="숫자 파일을 읽고 먼저 확인하기">
      <div className="flow-col wide">
        <Cell n={2} lines={['path = data_dir + "kobis_numbers.txt"', 'data = np.loadtxt(path, delimiter=",", dtype="int64")', 'print("모양:", data.shape)', 'print("원소 수:", data.size)', 'print("자료형:", data.dtype)', 'print(data[:3])']}
          out={beat > 0 ? ['모양: (2000, 4)', '원소 수: 8000', '자료형: int64', '[[ 202501       1    2125 2068565]', ' [ 202501       2    1507 1654428]', ' [ 202501       3    1662 1267798]]'] : undefined} on={beat > 0} />
      </div>
    </Flow>
  </div>
}

const sampleMonths = [202501, 202501, 202502, 202502, 202503, 202503]

function MeanMonths() {
  const { beat, controls } = useExampleSteps(['전체 평균 계산', '중복 없는 기준월 찾기'])
  /* An example strip of the month column (two rows a month, not the real 2,000): np.unique keeps one of each. */
  const eggs: Egg[] = [
    ...sampleMonths.map((value, index) => ({ id: 'm' + index, value, x: index % 2, y: Math.floor(index / 2), tone: beat === 2 ? 'mark' as const : undefined })),
    ...sampleMonths.map((value, index) => ({ id: 'u' + index, value, x: beat === 2 ? 2.5 : index % 2, y: Math.floor(index / 2), tone: beat === 2 ? (index % 2 === 0 ? 'hit' as const : 'out' as const) : 'out' as const, delay: index * 60 })),
  ]
  return <>
    {controls}
    <Flow wrap label="전체 평균과 기준월 목록">
    <div className="flow-col wide">
      <Cell n={3} lines={['audience = data[:, 3]', 'print("합계 ÷ 개수:", np.sum(audience) / audience.size)', 'avg = np.mean(audience)', 'print("전체 평균 관객 수:", np.round(avg))']}
        out={beat >= 1 ? ['합계 ÷ 개수: 91113.993', '전체 평균 관객 수: 91114.0'] : [' ', ' ']} on={beat === 1} />
      <Note tone={beat >= 1 ? 'good' : undefined}><code>data[:, 3]</code> = 모든 행의 3열(관객 수){beat >= 1 ? ' · 한 편당 평균 약 91,114명' : ''}</Note>
      <Cell n={4} lines={['months = np.unique(data[:, 0])', 'print(months)', 'print("개월 수:", months.size)']}
        out={beat >= 2 ? ['[202501 202502 202503 202504 202505 202506 202507 202508 202509 202510', ' 202511 202512 202601 202602 202603 202604 202605 202606 202607 202608]', '개월 수: 20'] : [' ', ' ', ' ']} on={beat === 2} />
      <Note tone={beat >= 2 ? 'good' : undefined}><code>np.unique</code> — 같은 달 100번 → 중복 없이 한 번씩, 작은 값부터</Note>
    </div>
    <EggStage eggs={eggs} unit={62} eggWidth={56} trays={[{ id: 'col', x: 0, y: 0, w: 2, h: 3, label: 'data[:, 0] · 예시' }, { id: 'u', x: 2.5, y: 0, w: 1, h: 3, label: beat === 2 ? 'unique' : 'unique', tone: beat === 2 ? 'result' : 'ghost' }]}
      w={3.5} h={3} label="같은 기준월이 여러 번 나오는 열에서 np.unique가 한 번씩만 남기는 그림" />
    </Flow>
  </>
}

export const monthMeans = [86419, 52726, 61737, 52387, 83163, 74062, 115210, 132165, 70227, 95107, 10330, 135162, 79657, 119455, 111217, 62110, 103849, 77050, 106968, 193278]
export const monthNames = monthMeans.map((_, index) => {
  const year = index < 12 ? 25 : 26
  const month = index < 12 ? index + 1 : index - 11
  return `${year}.${String(month).padStart(2, '0')}`
})

function MonthLoop() {
  const [pick, setPick] = useState(-1)
  const { beat, controls, reset } = useExampleSteps(['첫 달 계산', '다음 달 계산', '20개월 계산 결과 보기'])
  const loop = pick === 1
  const finished = beat === 3
  return <>
    <Choice label="한 달 또는 달마다" value={pick} onChange={value => { setPick(value); reset() }} options={[{ value: 0, label: '한 달만 먼저' }, { value: 1, label: 'for로 20개월' }]} />
    {loop && controls}
    <Flow wrap label="조건으로 한 달을 고르고 for로 반복하기">
      <div className="flow-col wide">
        {loop
          ? <Cell n={6} lines={['month_mean = []', 'for month in months:', '    mask = data[:, 0] == month', '    this_month = data[mask]', '    mean = this_month[:, 3].mean()', '    month_mean.append([month, mean])', 'print("모은 달 수:", len(month_mean))'].slice(0, finished ? 7 : beat > 0 ? 6 : 1)}
            out={finished ? ['모은 달 수: 20'] : beat > 0 ? ['모은 달 수: ' + beat] : undefined} mark={finished ? [6] : beat > 0 ? [2, 3, 4, 5] : [0]} on />
          : pick === 0 ? <Cell n={5} lines={['mask = data[:, 0] == 202608', 'one_month = data[mask]', 'print("고른 모양:", one_month.shape)', 'print("2026년 8월 평균 관객 수:", one_month[:, 3].mean())']}
            out={['고른 모양: (100, 4)', '2026년 8월 평균 관객 수: 193277.75']} on /> : <Note>한 달이나 20개월 반복을 골라 계산합니다.</Note>}
      </div>
      <div className="flow-col">
        <div className="month-chips" aria-label="반복한 달">
          {monthNames.map((name, index) => <span key={name} className="chip" data-on={loop ? !finished && index === beat - 1 : pick === 0 && index === 19} data-hit={loop && (finished || index < beat)}>{name}</span>)}
        </div>
        <Note tone="info">{loop ? (beat === 0 ? '첫 달부터 차례로 계산합니다.' : !finished ? `${monthNames[beat - 1]} — 100행의 관객 수 평균을 모읍니다.` : '20개월의 [기준월, 평균] 짝이 모였습니다') : pick === 0 ? '체 하나로 2,000행 중 100행만 통과' : '기준월 20개월'}</Note>
      </div>
    </Flow>
  </>
}

const aboveCases = [
  { label: '배열로 바꾸고 반올림', code: ['arr_mean = np.round(np.array(month_mean), 0)', 'print(arr_mean[:3])', 'print("자료형:", arr_mean.dtype)'], out: ['[[202501.  86419.]', ' [202502.  52726.]', ' [202503.  61737.]]', '자료형: float64'], note: '기준월이 202501.로 보임 — 실수 평균과 한 판에 담겨 넓은 쪽(실수)으로 맞춰짐', tone: 'warn' },
  { label: 'astype으로 정수', code: ['arr_mean = arr_mean.astype("int64")', 'print(arr_mean[:3])'], out: ['[[202501  86419]', ' [202502  52726]', ' [202503  61737]]'], note: '반올림했으니 정수 배열로 바꿈', tone: 'good' },
  { label: '평균보다 많은 달', code: ['bool1 = arr_mean[:, 1] > avg', 'result = arr_mean[bool1]', 'print("전체 평균보다 많은 달:", result[:, 0])'], out: ['전체 평균보다 많은 달: [202507 202508 202510 202512 202602 202603 202605 202607 202608]'], note: '20개월 중 9개월 · 2026년 8월이 약 19만 3천 명으로 가장 높음', tone: 'good' },
] as const

function AboveAverage() {
  const [pick, setPick] = useState(-1)
  const item = aboveCases[pick]
  const avg = 91114
  return <>
    <Choice label="단계" value={pick} onChange={setPick} options={aboveCases.map((item, index) => ({ value: index, label: item.label }))} />
    <div className="flow-stack above-stack">
      <BarChart compact height={130} title="달별 한 편당 평균 관객 수" unit="명" line={{ value: avg, label: '전체 평균 91,114' }}
        bars={monthMeans.map((value, index) => ({ label: monthNames[index], value, on: pick === 2 && value > avg }))} format={value => won(Math.round(value / 1000)) + '천'} />
      {item && <Flow label="달별 평균을 배열로 바꾸고 고르기">
        <div className="flow-col wide"><Cell key={pick} n={7 + pick} lines={item.code} out={item.out} on /></div>
      </Flow>}
    </div>
    {item ? <Note tone={item.tone}>{item.note}</Note> : <Note>단계를 고르면 해당 코드와 결과가 나옵니다.</Note>}
    <Note tone="warn">해석 주의 · 달마다 제공된 100편의 평균이지 그달 극장 전체의 관객 수가 아닙니다.</Note>
  </>
}

function SaveLoad() {
  const { beat, controls } = useExampleSteps(['결과를 파일로 저장', '저장한 파일 다시 읽기'])
  return <div className="flow-stack">
    {controls}
    <Flow label="결과를 텍스트 파일로 저장하기">
      <div className="flow-col wide">
        <Cell n={10} lines={['np.savetxt("ch12_month_result.txt", result,', '           delimiter=",", fmt="%d")']} on={beat === 0} />
      </div>
      <Arrow on={beat === 1} tone="result" label="저장" />
      <FileDoc name="ch12_month_result.txt" sub={beat >= 1 ? '현재 작업 폴더 · 9줄' : '저장할 파일'} on={beat === 1} ghost={beat === 0}>
        <pre className="memo">{beat >= 1 && '202507,115210\n202508,132165\n202510,95107\n…\n202608,193278'}</pre>
      </FileDoc>
    </Flow>
    {beat >= 1 && <Flow label="저장한 파일을 다시 읽어 확인하기">
      <div className="flow-col wide">
        <Cell n={11} lines={['saved = np.loadtxt("ch12_month_result.txt",', '                   delimiter=",", dtype="int64")', 'print("저장한 모양:", saved.shape)', 'print(saved[:2])']}
          out={beat === 2 ? ['저장한 모양: (9, 2)', '[[202507 115210]', ' [202508 132165]]'] : [' ', ' ', ' ']} on={beat === 2} />
      </div>
    </Flow>}
    <Note tone={beat === 2 ? 'good' : undefined}>저장한 뒤 다시 읽어 모양이 같은지 확인 · <code>%d</code>는 정수로 적기</Note>
  </div>
}

export function NumpyMoviesScene({ step }: { step: number }) {
  if (step === 0) return <CsvFail />
  if (step === 1) return <NumbersCheck />
  if (step === 2) return <MeanMonths />
  if (step === 3) return <MonthLoop />
  if (step === 4) return <AboveAverage />
  return <SaveLoad />
}

export const numpyExamples = { heights, weights, meters, bmis, score, passMask, names, original, arr9, firstRows }
