import { useLayoutEffect, useRef, type RefObject } from 'react'
import { ArrayGrid, BarChart, sixPartData } from './data12'
import { Icon } from './icons'
import { records } from './numpy12'

export type LibraryConceptProps = { beat: number; revision: number; onPick: (beat: number) => void }

/** The result stays in the layout. Its visual copy starts over the corresponding source. */
function useCopyMotion<T extends HTMLElement>(source: RefObject<HTMLElement | null>) {
  const result = useRef<T>(null)
  useLayoutEffect(() => {
    if (!source.current || !result.current) return
    const from = source.current.getBoundingClientRect()
    const to = result.current.getBoundingClientRect()
    result.current.style.setProperty('--copy-x', `${from.left + (from.width - to.width) / 2 - to.left}px`)
    result.current.style.setProperty('--copy-y', `${from.top + (from.height - to.height) / 2 - to.top}px`)
  }, [source])
  return result
}

const audienceLimit = 1_000_000
const qualifyingRecords = records.filter(record => record.audience >= audienceLimit)
const movieTotals = [...new Set(records.map(record => record.rating))].sort().map(rating => ({
  label: rating.slice(0, 3),
  value: records.filter(record => record.rating === rating).reduce((sum, record) => sum + record.audience, 0),
}))

function AudienceRow({ record, rowRef, copy = false, passed = true }: {
  record: typeof records[number]; rowRef?: RefObject<HTMLTableRowElement | null>; copy?: boolean; passed?: boolean
}) {
  return <tr ref={rowRef} data-pass={passed} className={copy ? 'library-copy' : undefined}>
    <th scope="row">{record.title.split(':')[0]}</th><td>{Math.round(record.audience / 10000).toLocaleString('ko-KR')}만</td>
  </tr>
}

function AudienceCopy({ record, origin }: { record: typeof records[number]; origin: RefObject<HTMLTableRowElement | null> }) {
  return <AudienceRow record={record} rowRef={useCopyMotion<HTMLTableRowElement>(origin)} copy />
}

function AudienceFilter() {
  const origins = useRef(records.map(() => ({ current: null as HTMLTableRowElement | null })))
  return <div className="library-workline library-filter">
    <table className="library-audience"><caption>영화 4편</caption>
      <thead><tr><th scope="col">영화</th><th scope="col">관객 수</th></tr></thead>
      <tbody>{records.map((record, index) => <AudienceRow key={record.title} record={record} rowRef={origins.current[index]} passed={record.audience >= audienceLimit} />)}</tbody>
    </table>
    <div className="library-link"><b>100만 명 이상</b><Icon name="arrow" /></div>
    <table className="library-audience" data-result="true"><caption>조건에 맞는 두 편</caption>
      <thead><tr><th scope="col">영화</th><th scope="col">관객 수</th></tr></thead>
      <tbody>{qualifyingRecords.map(record => <AudienceCopy key={record.title} record={record} origin={origins.current[records.indexOf(record)]} />)}</tbody>
    </table>
  </div>
}

const workbenchIcons = ['package', 'grid', 'table', 'file', 'folder', 'chart'] as const

function WorkbenchResult({ beat }: { beat: number }) {
  switch (beat) {
    case 0: return <div className="library-tiles" aria-label="세 라이브러리 가져오기">
      {['np', 'pd', 'plt'].map(alias => <div className="library-tool" key={alias}><Icon name="package" /><code>{alias}</code></div>)}
    </div>
    case 1: return <div className="library-workline">
      <ArrayGrid data={records.slice(0, 2).map(record => record.audience)} label="관객 수 앞 두 값" />
      <div className="library-link"><code>÷ 10000</code><Icon name="arrow" /></div>
      <div className="library-reveal"><ArrayGrid data={records.slice(0, 2).map(record => record.audience / 10000)} label="만 명 단위" /></div>
    </div>
    case 2: return <AudienceFilter />
    case 3: return <div className="library-workline">
      <div className="library-file"><Icon name="table" /><b>영화 표 4행</b></div>
      <div className="library-link"><code>to_csv()</code><Icon name="arrow" /></div>
      <div className="library-file library-reveal"><Icon name="file" /><code>ch12_preview.csv</code></div>
    </div>
    case 4: return <div className="library-tiles" aria-label="관람등급별 관객 수 합계">
      {movieTotals.map(({ label, value }) => <div className="library-group" key={label}>
        <Icon name="folder" /><b>{label}</b><span className="library-reveal">{value.toLocaleString('ko-KR')}명</span>
      </div>)}
    </div>
    default: return <div className="library-growing-chart">
      <BarChart bars={movieTotals.map(({ label, value }) => ({ label, value: value / 10000 }))} unit="만 명" height={80}
        format={value => Math.round(value).toLocaleString('ko-KR')} />
    </div>
  }
}

export function LibraryWorkbench({ beat, revision, onPick }: LibraryConceptProps) {
  return <div className="library-demo">
    <div className="library-workbench" role="group" aria-label="여섯 칸 작업대">
      {sixPartData.map(({ name }, index) => <button type="button" className="quiet library-pick" key={name}
        aria-pressed={beat === index} onClick={() => onPick(index)}><Icon name={workbenchIcons[index]} /><b>{name}</b></button>)}
    </div>
    <div className="library-workresult" key={`${beat}-${revision}`}><WorkbenchResult beat={beat} /></div>
  </div>
}

const installSteps = ['%pip install numpy', 'import numpy as np', '커널 다시 시작']

export function InstallTimeline({ beat, revision, onPick }: LibraryConceptProps) {
  return <div className="library-demo library-install" role="group" aria-label="설치, 가져오기, 커널 다시 시작">
    {installSteps.map((command, index) => <div key={command} className="library-install-frame" data-reached={beat >= index} data-current={beat === index}>
      <button type="button" className="quiet library-pick" aria-pressed={beat === index} onClick={() => onPick(index)}>
        {index === 2 ? command : <code>{command}</code>}
      </button>
      <div className="library-environment"><b>파이썬 환경</b>
        <code className={beat === 0 && index === 0 ? 'library-package library-reveal' : 'library-package'} key={index === 0 ? revision : undefined}>NumPy</code>
      </div>
      <div className="library-kernel"><b>{index === 2 ? '새 커널' : '현재 커널'}</b>
        <span className="library-name-slot" aria-label={index === 1 && beat >= 1 ? 'np 이름 사용 가능' : '아직 이름 없음'}>
          {index === 1 && <code className="library-alias library-reveal" key={`${beat >= 1}-${revision}`} aria-hidden="true">np</code>}
          {index === 2 && beat === 2 && <code className="library-alias library-expire" key={revision} aria-hidden="true">np</code>}
        </span>
      </div>
    </div>)}
  </div>
}

const importCommands = [
  { label: '경로를 이어 쓰기', prefix: 'import matplotlib.' },
  { label: '안에서 꺼내기', prefix: 'from matplotlib import ' },
]

function ImportedModule({ origin }: { origin: RefObject<HTMLElement | null> }) {
  return <div className="library-import-slot">
    <code className="library-alias">plt</code>
    <code className="library-package library-copy" ref={useCopyMotion<HTMLElement>(origin)}>pyplot</code>
  </div>
}

export function ImportPaths({ beat, revision, onPick }: LibraryConceptProps) {
  const origins = useRef(importCommands.map(() => ({ current: null as HTMLElement | null })))
  return <div className="library-demo library-import">
    <div className="library-import-choices" role="group" aria-label="두 import 문법">
      {importCommands.map(({ label, prefix }, index) => <button type="button" className="quiet library-pick" key={label}
        aria-pressed={beat === index} onClick={() => onPick(index)}>
        <span>{label}</span><code>{prefix}<mark ref={origins.current[index]}>pyplot</mark> <span>as plt</span></code>
      </button>)}
    </div>
    <div className="library-import-path" aria-hidden="true"><i data-current={beat === 0}>↘</i><i data-current={beat === 1}>↗</i></div>
    <ImportedModule key={`${beat}-${revision}`} origin={origins.current[beat]} />
    <span className="library-link"><Icon name="arrow" /></span>
    <div className="library-import-chart" key={`chart-${beat}-${revision}`}>
      <span className="library-import-bars" aria-hidden="true"><i /><i /></span><code>plt.bar(x, y)</code>
    </div>
  </div>
}
