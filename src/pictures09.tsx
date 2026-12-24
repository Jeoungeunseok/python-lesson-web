import type { ReactNode } from 'react'
import { VarBox } from './parts'
import { Printout } from './pictures02'
import type { Box } from './pictures05'
import { Lockers, Ways, type LockerView, type Way } from './pictures07'
import type { Step } from './operators03'

/* Lecture 09 · 파일 (2026-12-24). One picture for the whole lecture: the whiteboard on the left is
   what the kernel remembers (variables), the notebook on the right is a file, and the tool that
   carries the text between them stands on the arrow. Restart wipes the whiteboard and leaves the
   notebook. A page keeps the real file text, so every line break is drawn as ↵ and the lines on
   screen cannot drift from the code. */

/* ---------------------------------------------------------------- the notebook (a file) */

export type Mode = 'w' | 'a' | 'r'
export type Page = {
  name: string
  /** The text in the file, line breaks included. */
  text?: string
  /** Set while the file is open. */
  mode?: Mode
  missing?: boolean
  /** Lines the "w" mode rubbed out on this press. */
  wiped?: string
  /** Written but still waiting to be moved into the file. */
  waiting?: string
  /** The line being read; the line count = walked off the end. */
  at?: number
  /** Everything is read at once. */
  all?: boolean
  good?: readonly number[]
  bad?: readonly number[]
  /** f.closed is shown. */
  closed?: boolean
  tag?: string
  err?: string
  /** The page is drawn with fewer words than the file has. */
  short?: boolean
}

const modeSay: Record<Mode, string> = { w: '지우고 새로 쓰기', a: '끝에 이어 쓰기', r: '읽기' }
export const linesOf = (text: string) => {
  const parts = text.split('\n')
  const ends = parts.length - 1
  if (parts.at(-1) === '') parts.pop()
  return parts.map((line, index) => ({ line, end: index < ends }))
}
const Line = ({ line, end }: { line: string; end: boolean }) => <code>{line}{end && <i className="c9-end" aria-label="줄바꿈">↵</i>}</code>

export function Notebook({ name, text = '', mode, missing, wiped, waiting, at, all, good = [], bad = [], closed, tag, err, short }: Page) {
  const lines = linesOf(text)
  const state = missing ? 'missing' : mode ? 'open' : 'shut'
  return <div className="c9-page" data-state={state} data-all={all || undefined} data-long={lines.length > 8 || undefined} role="img"
    aria-label={`파일 ${name} · ${missing ? '없음' : mode ? `"${mode}"로 열림` : '닫힘'} · ${lines.length ? lines.map(item => item.line).join(' / ') : '비어 있음'}`}>
    <header><b>{name}</b>{mode ? <span className="c9-mode" data-mode={mode}>"{mode}" {modeSay[mode]}</span> : <span className="c9-mode">{missing ? '파일 없음' : closed ? '닫힘 · f.closed True' : '닫힘'}</span>}</header>
    {missing ? <p className="c9-none">✕ 이 이름의 공책이 없음</p> : <ol className="c9-lines">
      {wiped !== undefined && linesOf(wiped).map(({ line }, index) => <li key={`old${index}`} className="c9-wiped"><s>{line}</s></li>)}
      {lines.map((item, index) => <li key={index} data-state={bad.includes(index) ? 'bad' : at === index ? 'now' : good.includes(index) ? 'good' : undefined}><Line {...item} /></li>)}
      {!lines.length && wiped === undefined && <li className="c9-empty">비어 있음 · 0글자</li>}
      {at !== undefined && at >= lines.length && <li className="c9-empty">더 읽을 줄이 없음</li>}
    </ol>}
    {waiting !== undefined && <div className="c9-wait"><small>대기 칸 · 버퍼</small>{waiting ? linesOf(waiting).map((item, index) => <Line key={index} {...item} />) : <em>비었음</em>}</div>}
    {(tag || short) && <small className="c9-tag">{[tag, short && '글자를 줄여 그림'].filter(Boolean).join(' · ')}</small>}
    {err && <b className="c9-err">{err}</b>}
  </div>
}

/* ---------------------------------------------------------------- the whiteboard (kernel memory) */

export type Row = readonly [string, string, number]
export type Wall = {
  boxes?: readonly Box[]
  rows?: { name: string; list: readonly Row[]; good?: readonly number[]; bad?: readonly number[] }
  dict?: LockerView
  list?: { name: string; items: readonly string[]; good?: readonly number[] }
  /** Restart: everything is wiped. */
  wiped?: boolean
  /** Function names that are ready to use. */
  tools?: readonly string[]
}

export function Whiteboard({ boxes = [], rows, dict, list, wiped, tools = [] }: Wall) {
  const empty = !boxes.length && !rows && !dict && !list && !tools.length
  return <div className="c9-wall" data-wiped={wiped || undefined}>
    <small className="c9-wall-name">화이트보드 · 커널의 기억</small>
    {empty ? <p className="c9-wall-empty">{wiped ? 'Restart · 모두 지워짐' : '아직 비어 있음'}</p> : <div className="c9-wall-in">
      {tools.length > 0 && <p className="c9-tools"><small>함수</small>{tools.map(tool => <code key={tool}>{tool}</code>)}</p>}
      {rows && <div className="c9-rows" role="img" aria-label={`${rows.name} · ${rows.list.length}건: ${rows.list.map(row => row.join(' ')).join(' / ')}`}>
        <b className="c5-tag">{rows.name}</b>
        {rows.list.length ? <ol>{rows.list.map(([category, item, amount], index) => <li key={index} data-state={rows.bad?.includes(index) ? 'bad' : rows.good?.includes(index) ? 'good' : undefined}><small>{category}</small><span>{item}</span><b>{amount}</b></li>)}</ol> : <p>빈 목록 [ ]</p>}
      </div>}
      {list && <div className="c9-rows c9-strs" role="img" aria-label={`${list.name} · ${list.items.length}칸: ${list.items.join(' / ')}`}>
        <b className="c5-tag">{list.name}</b>
        {list.items.length ? <ol>{list.items.map((item, index) => <li key={index} data-state={list.good?.includes(index) ? 'good' : undefined}><small>{index}</small><code>{item}</code></li>)}</ol> : <p>빈 목록 [ ]</p>}
      </div>}
      {dict && <Lockers {...dict} />}
      {boxes.length > 0 && <div className="c9-boxes">{boxes.map(box => <VarBox key={box.name} {...box} />)}</div>}
    </div>}
  </div>
}

/* ---------------------------------------------------------------- the arrow */

export type Arrow = { dir: 'out' | 'in' | 'cut'; via: string }

function Carry({ dir, via }: Arrow) {
  return <div className="c9-carry" data-dir={dir}><code>{via}</code><span aria-hidden="true">{dir === 'out' ? '→' : dir === 'in' ? '←' : '✕'}</span><small>{dir === 'out' ? '파일로' : dir === 'in' ? '읽어 오기' : '전해지지 않음'}</small></div>
}

/* ---------------------------------------------------------------- one line turned back into values */

export type Lab = { parts: readonly { code: string; values: readonly string[]; kind: 'str' | 'list' | 'num' | 'bad' }[]; at: number }

export function LineLab({ parts, at }: Lab) {
  return <ol className="c9-lab">{parts.map((part, index) => <li key={part.code} data-on={index === at || undefined} data-yet={index > at || undefined}>
    <code>{part.code}</code>
    <span data-kind={part.kind}>{(index > at ? ['?'] : part.values).map((value, place) => <b key={place}>{value}</b>)}</span>
  </li>)}</ol>
}

/* ---------------------------------------------------------------- the four parts of open() */

const openParts = [
  { code: '"memo.txt"', name: '① 파일 이름', say: '표지의 제목' },
  { code: '"w"', name: '② 모드', say: '무엇을 하려고 펴는지' },
  { code: 'encoding="utf-8"', name: '③ 글자표', say: '글자를 숫자로 바꾸는 표' },
  { code: 'f', name: '④ 파일 객체', say: '펼친 공책' },
] as const
export function OpenParts({ at }: { at?: number }) {
  return <ol className="c9-open">{openParts.map((part, index) => <li key={part.name} data-on={at === index || undefined}><small>{part.name}</small><code>{part.code}</code><span>{part.say}</span></li>)}</ol>
}

/* ---------------------------------------------------------------- the drawer (a folder) */

export type Drawer = { files: readonly string[]; ask?: string; gone?: string; list?: boolean }

export function Folder({ files, ask, gone, list }: Drawer) {
  const found = ask !== undefined && files.includes(ask)
  return <div className="c9-folder" role="img" aria-label={`현재 폴더 · ${files.join(', ') || '비어 있음'}${ask ? ` · ${ask} ${found ? '있음' : '없음'}` : ''}`}>
    <small>서랍 · 현재 작업 폴더</small>
    <ol>{files.map(file => <li key={file} data-on={ask === file || list || undefined}>{file}</li>)}
      {gone && <li className="c9-gone"><s>{gone}</s></li>}
      {ask !== undefined && !found && <li className="c9-gone">{ask} 없음</li>}</ol>
  </div>
}

/* ---------------------------------------------------------------- one example */

export type FileView = {
  wall?: Wall | null
  arrow?: Arrow | null
  pages?: readonly Page[]
  lab?: Lab | null
  folder?: Drawer | null
  parts?: { at?: number } | null
  ways?: { list: readonly Way[]; lit?: number; label: string } | null
}
export type FileBeat = Step & FileView & { say?: string | readonly string[] }
export type FileExample = { label: string; start: FileView; beats: readonly FileBeat[] }

const lines = (say: FileBeat['say']) => say === undefined ? [] : typeof say === 'string' ? [say] : [...say]
const keys = ['wall', 'pages', 'lab', 'folder', 'parts', 'ways'] as const

/** The view after `beat` presses: each press replaces only the parts it names; the arrow belongs to one press. */
export function fileAt(example: FileExample, beat: number): FileView & { out: string[] } {
  const view: FileView = { ...example.start }
  const out: string[] = []
  example.beats.slice(0, beat).forEach(item => {
    keys.forEach(key => { if (item[key] !== undefined) (view as Record<string, unknown>)[key] = item[key] })
    view.arrow = item.arrow
    out.push(...lines(item.say))
  })
  return { ...view, out }
}

export function FileStage({ view, room = 0, arrows }: { view: FileView & { out?: readonly string[] }; /** Printed lines the whole example needs, so the paper keeps its size. */ room?: number; /** Some press uses the arrow: keep its place. */ arrows?: boolean }) {
  const { wall, arrow, pages = [], lab, folder, parts, ways, out = [] } = view
  const paper: ReactNode[] = [...out]
  while (paper.length < room) paper.push(' ')
  const middle = !wall || !pages.length ? null : arrow ? <Carry {...arrow} /> : <div className="c9-carry" data-rest={arrows || undefined} aria-hidden="true"><span>·</span></div>
  return <div className="c6-stage c7-stage c9-stage">
    {ways && <Ways ways={ways.list} lit={ways.lit} label={ways.label} />}
    {parts && <OpenParts at={parts.at} />}
    {folder && <Folder {...folder} />}
    {(wall || pages.length > 0) && <div className="c9-desk" data-wall={Boolean(wall) || undefined}>
      {wall && <Whiteboard {...wall} />}
      {middle}
      {pages.length > 0 && <div className="c9-pages" data-n={pages.length}>{pages.map(page => <Notebook key={page.name} {...page} />)}</div>}
    </div>}
    {lab && <LineLab {...lab} />}
    {room > 0 && <Printout lines={paper} />}
  </div>
}

export function FilePicture({ example, beat }: { example: FileExample; beat: number }) {
  return <FileStage view={fileAt(example, beat)} arrows room={example.beats.reduce((sum, item) => sum + lines(item.say).length, 0)} />
}

/* ---------------------------------------------------------------- lecture 09 at a glance */

const stations = [
  { name: 'open · write', pic: '공책 펴고 적기', say: '"w"는 지우고 새로' },
  { name: 'with', pic: '저절로 덮는 공책', say: '블록이 끝나면 닫힘' },
  { name: 'read · for', pic: '공책 읽기', say: '읽은 것은 모두 글자' },
  { name: '"a" · exists', pic: '장부 · 서랍 확인', say: '끝에 쓰기 · 먼저 보기' },
  { name: 'dump · load', pic: '정해진 양식', say: '숫자는 숫자 그대로' },
  { name: '저장 → 복원', pic: '지출 기록', say: '24,500원 · 식비 23,000원' },
] as const

export function FileFlow({ beat }: { beat: number }) {
  const next = beat > stations.length
  return <div className="c4-flow">
    <ol className="c4-flow-steps">{stations.map((station, index) => <li key={station.name} data-on={index < beat || undefined} data-now={index === beat - 1 || undefined}>
      <code>{station.name}</code><b>{station.pic}</b><small>{station.say}</small>
    </li>)}</ol>
    <div className="c4-next" data-on={next || undefined}>
      <small>강의 10 · 모듈과 클래스</small>
      <span className="c4-list">{['함수를 .py 파일에', 'import', '다른 노트북에서도'].map((item, index) => <code key={item} style={{ animationDelay: `${index * 160}ms` }}>{item}{index < 2 ? ' →' : ''}</code>)}</span>
      <b>저장·집계 함수를 파일에 모아 꺼내 씁니다</b>
    </div>
  </div>
}
