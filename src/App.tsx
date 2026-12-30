import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { IntroLesson, PresentationContext } from './IntroLesson'
import { chapters, getRoute, lectureGroups, lectureParts, routeHash, type Route, type SetupPath } from './course'
import { Icon, type IconName } from './icons'

const Lecture = lazy(() => import('./Lecture').then(({ Lecture }) => ({ default: Lecture })))
const Lecture01 = lazy(() => import('./Lecture01').then(({ Lecture01 }) => ({ default: Lecture01 })))
const Lecture02 = lazy(() => import('./Lecture02').then(({ Lecture02 }) => ({ default: Lecture02 })))
const Lecture03 = lazy(() => import('./Lecture03').then(({ Lecture03 }) => ({ default: Lecture03 })))
const Lecture04 = lazy(() => import('./Lecture04').then(({ Lecture04 }) => ({ default: Lecture04 })))
const Lecture05 = lazy(() => import('./Lecture05').then(({ Lecture05 }) => ({ default: Lecture05 })))
const Lecture06 = lazy(() => import('./Lecture06').then(({ Lecture06 }) => ({ default: Lecture06 })))
const Lecture07 = lazy(() => import('./Lecture07').then(({ Lecture07 }) => ({ default: Lecture07 })))
const Lecture08 = lazy(() => import('./Lecture08').then(({ Lecture08 }) => ({ default: Lecture08 })))
const Lecture09 = lazy(() => import('./Lecture09').then(({ Lecture09 }) => ({ default: Lecture09 })))
const Lecture10 = lazy(() => import('./Lecture10').then(({ Lecture10 }) => ({ default: Lecture10 })))
const Lecture12 = lazy(() => import('./Lecture12').then(({ Lecture12 }) => ({ default: Lecture12 })))
const Lecture13 = lazy(() => import('./Lecture13').then(({ Lecture13 }) => ({ default: Lecture13 })))

class LectureLoadBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children

    return <main className="main-content" id="main">
      <section className="panel">
        <h1 tabIndex={-1}>강의를 열 수 없습니다</h1>
        <button className="quiet" type="button" onClick={() => location.reload()}>다시 불러오기</button>
      </section>
    </main>
  }
}

const chapterIcons: IconName[] = ['terminal', 'tag', 'calculator', 'fork', 'list', 'loop', 'book', 'terminal', 'file', 'book', 'fork', 'grid', 'chart']
/* The outline shows a chapter's name without its subtitle ("변수 — 데이터에 이름표 붙이기" → "변수");
   the full title is the page heading. */
const shortTitle = (title: string) => title.split(' — ')[0]
/* One list in course order (00-12). Lectures that have pages are always shown and open to their
   chapters; lectures without pages are listed by name, and when folded only the first five stay.
   The fold button sits at the end of the list, so it never splits the lectures apart. */
const openedNumbers = new Set<number>(lectureGroups.map(group => group.number))
const unopened = chapters.map((title, index) => ({ title, number: index + 1 })).filter(item => !openedNumbers.has(item.number))
const pad = (number: number) => String(number).padStart(2, '0')

type KeyboardLock = { lock?: (keys?: string[]) => Promise<void>; unlock?: () => void }
const keyboardLock = () => (navigator as Navigator & { keyboard?: KeyboardLock }).keyboard

/* Keyboard Lock only works in native full screen; browsers without it ignore the call. */
async function lockEscape() {
  await keyboardLock()?.lock?.(['Escape']).catch(() => undefined)
}

function unlockEscape() {
  keyboardLock()?.unlock?.()
}

export function App() {
  const [route, setRoute] = useState(() => getRoute(location.hash))
  const [openMenu, setOpenMenu] = useState(false)
  const [preferredPath, setPreferredPath] = useState<SetupPath>(() => route.path ?? 'vscode')
  const [outlineCollapsed, setOutlineCollapsed] = useState(false)
  const [guideCollapsed, setGuideCollapsed] = useState(() => {
    try { return localStorage.getItem('guide-open') !== 'true' } catch { return true }
  })
  const [presenting, setPresenting] = useState(false)
  const workspace = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLElement>(null)
  /* Set by the fold button; the effect below brings lecture 07 and the rows after it into view. */

  useEffect(() => {
    function handleHash() {
      const next = getRoute(location.hash)
      /* Old practice and cafe addresses land on 0-1; show its real address. */
      if (location.hash !== routeHash(next)) history.replaceState(null, '', routeHash(next))
      if (next.path) setPreferredPath(next.path)
      setRoute(next)
      setOpenMenu(false)
    }
    handleHash()
    window.addEventListener('hashchange', handleHash)
    return () => window.removeEventListener('hashchange', handleHash)
  }, [])

  /* Full screen closes only from the 전체 화면 닫기 button, so a stray Esc during class keeps the stage.
     Chromium lets the page take Esc with the Keyboard Lock API (holding Esc still leaves browser full screen).
     Where the browser drops native full screen anyway (Esc in Safari or Firefox, F11), the in-page full-screen
     layout stays until the button is pressed. */
  useEffect(() => {
    const syncFullscreen = () => {
      if (workspace.current && document.fullscreenElement === workspace.current) setPresenting(true)
      else unlockEscape()
    }
    document.addEventListener('fullscreenchange', syncFullscreen)
    return () => document.removeEventListener('fullscreenchange', syncFullscreen)
  }, [])

  /* The explanation starts folded so the stage fills the window; the choice is remembered in this browser. */
  function toggleGuide() {
    setGuideCollapsed(!guideCollapsed)
    try { localStorage.setItem('guide-open', String(guideCollapsed)) } catch { /* private windows keep it for this visit only */ }
  }

  async function togglePresentation() {
    const target = workspace.current
    if (!target) return
    if (presenting) {
      unlockEscape()
      setPresenting(false)
      if (document.fullscreenElement === target) await document.exitFullscreen().catch(() => undefined)
      return
    }
    setPresenting(true)
    if (document.fullscreenEnabled && target.requestFullscreen) {
      try {
        await target.requestFullscreen()
        await lockEscape()
      } catch {
        // Keep the in-page full-screen layout in previews and browsers that deny native fullscreen.
      }
    }
  }

  function navigate(next: Route) { location.hash = routeHash(next) }
  const lecture = (index: number) => navigate({ lecture: 0, index })
  const lessonPath = route.path ?? preferredPath
  const firstRoute = (index: number): Route => ({ lecture: 1, index, path: lessonPath })
  function choosePath(path: SetupPath) {
    setPreferredPath(path)
    const next = { ...route, path }
    history.replaceState(null, '', routeHash(next))
    setRoute(next)
  }

  /* Every lecture 00~13 is listed in order; only the lecture being read opens its chapter list.
     The fold button for lectures 08~12 was removed (2026-12-10 lecture owner request). */

  function chapterRoute(number: Route['lecture'], index: number): Route {
    return number === 1 ? firstRoute(index) : { lecture: number, index }
  }

  function renderGroup(group: typeof lectureGroups[number]) {
    const number = group.number
    const current = route.lecture === number
    const items = group.chapters.map((item, index) => <li key={item.id}><a href={routeHash(chapterRoute(number, index))} aria-current={route.index === index ? 'page' : undefined}>
      <small className="chapter-label">챕터 {item.no ?? `${number}-${index + 1}`}</small><span title={item.title}>{shortTitle(item.title)}</span>
    </a></li>)
    /* Lectures with parts show each part's name above its chapters. */
    const parted = group.chapters.some(item => item.part !== undefined)
    return <div className="lecture-group" key={group.name} data-lecture={number}>
      <a className={'chapter' + (current ? ' current' : '')} href={routeHash({ lecture: number, index: 0 })}>
        <Icon name={number === 0 ? 'chat' : chapterIcons[number - 1]} /><small>{String(number).padStart(2, '0')}</small><span>{group.name}</span>
      </a>
      {current && (parted
        ? <ul className="lesson-list parted">{lectureParts.map((part, partIndex) => {
          const inPart = items.filter((_, index) => group.chapters[index].part === partIndex)
          return inPart.length > 0 && <li key={part.no} className="part-group">
            <p className="part-head"><span>{part.no}</span>{part.name}</p>
            <ul>{inPart}</ul>
          </li>
        })}</ul>
        : <ul className="lesson-list">{items}</ul>)}
    </div>
  }

  return (
    <>
      <a href="#main" className="skip" hidden={presenting} onClick={event => { event.preventDefault(); document.getElementById('main')?.querySelector('h1')?.focus() }}>본문으로 이동</a>
      <header className="masthead" inert={presenting}>
        <a className="brand" href={routeHash({ lecture: 0, index: 0 })}><span className="brand-icon"><Icon name="terminal" size={23} /></span><span>파이썬 작업실</span></a>
        <button className="mobile-menu" type="button" aria-expanded={openMenu} aria-controls="course-nav" onClick={() => setOpenMenu(value => !value)}><Icon name="menu" /> 목차</button>
        <button className="outline-toggle" type="button" aria-expanded={!outlineCollapsed} aria-controls="course-nav" onClick={() => setOutlineCollapsed(value => !value)}>
          <Icon name="panelLeft" size={16} /> {outlineCollapsed ? '목차 펼치기' : '목차 접기'}
        </button>
      </header>
      <div className={'workspace chapter-zero' + (route.lecture > 0 ? ' card-lecture' : '') + (route.lecture === 1 ? ' lecture-01' : route.lecture === 2 ? ' lecture-02' : '') + (route.lecture === 12 ? ' lecture-12' : route.lecture === 13 ? ' lecture-12 lecture-13' : '') + (route.lecture === 3 ? ' lecture-03' : route.lecture === 4 ? ' lecture-03 lecture-04' : route.lecture === 5 ? ' lecture-03 lecture-04 lecture-05' : route.lecture === 6 ? ' lecture-03 lecture-04 lecture-05 lecture-06' : route.lecture === 7 ? ' lecture-03 lecture-04 lecture-05 lecture-06 lecture-07' : route.lecture === 8 ? ' lecture-03 lecture-04 lecture-05 lecture-06 lecture-07 lecture-08' : route.lecture === 9 ? ' lecture-03 lecture-04 lecture-05 lecture-06 lecture-07 lecture-08 lecture-09' : route.lecture === 10 ? ' lecture-03 lecture-04 lecture-05 lecture-06 lecture-07 lecture-08 lecture-09 lecture-10' : '')}
        ref={workspace} data-outline-collapsed={outlineCollapsed || undefined} data-guide-collapsed={guideCollapsed || undefined} data-presenting={presenting || undefined}>
        <aside ref={rail} className={'course-rail' + (openMenu ? ' open' : '')} id="course-nav" aria-label="과정 목차">
          <nav className="panel outline">
            <h2>강의 목차</h2>
            {Array.from({ length: chapters.length + 1 }, (_, number) => {
              const group = lectureGroups.find(item => item.number === number)
              if (group) return renderGroup(group)
              const item = unopened.find(entry => entry.number === number)!
              return <ol className="chapters" key={number} data-lecture={number}><li>
                <span className="chapter"><Icon name={chapterIcons[number - 1]} /><small>{pad(number)}</small><span>{item.title}</span></span>
              </li></ol>
            })}
          </nav>
        </aside>
        <PresentationContext.Provider value={{ presenting, togglePresentation, guideCollapsed, toggleGuide }}>
          <LectureLoadBoundary key={`${route.lecture}:${route.index}`}>
            <Suspense fallback={<main className="main-content" id="main"><p className="panel" role="status">강의를 불러오는 중입니다.</p></main>}>
              {route.lecture === 13
                ? <Lecture13 key={route.index} index={route.index} go={index => navigate({ lecture: 13, index })} />
                : route.lecture === 12
                ? <Lecture12 key={route.index + '-' + (route.locIloc ?? '')} index={route.index} locIloc={route.locIloc} go={index => navigate({ lecture: 12, index })} />
                : route.lecture === 10
                ? <Lecture10 key={route.index} index={route.index} go={index => navigate({ lecture: 10, index })} />
                : route.lecture === 9
                ? <Lecture09 key={route.index} index={route.index} go={index => navigate({ lecture: 9, index })} />
                : route.lecture === 8
                ? <Lecture08 key={route.index} index={route.index} go={index => navigate({ lecture: 8, index })} />
                : route.lecture === 7
                ? <Lecture07 key={route.index} index={route.index} go={index => navigate({ lecture: 7, index })} />
                : route.lecture === 6
                ? <Lecture06 key={route.index} index={route.index} go={index => navigate({ lecture: 6, index })} />
                : route.lecture === 5
                ? <Lecture05 key={route.index} index={route.index} go={index => navigate({ lecture: 5, index })} />
                : route.lecture === 4
                ? <Lecture04 key={route.index} index={route.index} go={index => navigate({ lecture: 4, index })} />
                : route.lecture === 3
                ? <Lecture03 key={route.index} index={route.index} go={index => navigate({ lecture: 3, index })} />
                : route.lecture === 2
                ? <Lecture02 key={route.index} index={route.index} go={index => navigate({ lecture: 2, index })} />
                : route.lecture === 1
                ? <Lecture01 key={route.index} index={route.index} path={lessonPath} choosePath={choosePath} go={index => navigate(firstRoute(index))} />
                : route.index === 0
                ? <IntroLesson nextChapter={() => lecture(1)} />
                : <Lecture key={route.index} index={route.index} go={lecture} />}
            </Suspense>
          </LectureLoadBoundary>
        </PresentationContext.Provider>
      </div>
    </>
  )
}
