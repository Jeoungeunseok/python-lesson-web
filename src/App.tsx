import { useEffect, useState } from 'react'
import { Lecture } from './Lecture'
import { IntroLesson } from './IntroLesson'
import { Lecture01 } from './Lecture01'
import { Lecture02 } from './Lecture02'
import { Lecture12 } from './Lecture12'
import { chapters, getRoute, lectureGroups, lectureParts, routeHash, type Route, type SetupPath } from './course'
import { Icon, type IconName } from './icons'

const chapterIcons: IconName[] = ['terminal', 'tag', 'calculator', 'fork', 'list', 'loop', 'book', 'terminal', 'file', 'book', 'fork', 'grid']
/* The outline shows a chapter's name without its subtitle ("변수 — 데이터에 이름표 붙이기" → "변수");
   the full title is the page heading. */
const shortTitle = (title: string) => title.split(' — ')[0]
/* Lectures that already have pages; the rest of the course is listed by name only, in course order:
   the opened lectures before the first unopened one, then the unopened ones, then the opened ones after. */
const openedNumbers = new Set<number>(lectureGroups.map(group => group.number))
const unopened = chapters.map((title, index) => ({ title, number: index + 1 })).filter(item => !openedNumbers.has(item.number))
const firstUnopened = unopened[0]?.number ?? Infinity

export function App() {
  const [route, setRoute] = useState(() => getRoute(location.hash))
  const [openMenu, setOpenMenu] = useState(false)
  const [showChapters, setShowChapters] = useState(false)
  const [preferredPath, setPreferredPath] = useState<SetupPath>(() => route.path ?? 'vscode')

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
    return <div className="lecture-group" key={group.name}>
      <a className={'chapter' + (current ? ' current' : '')} href={routeHash({ lecture: number, index: 0 })}>
        <Icon name={number === 0 ? 'chat' : chapterIcons[number - 1]} /><small>강의 {String(number).padStart(2, '0')}</small><span>{group.name}</span>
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
      <a href="#main" className="skip" onClick={event => { event.preventDefault(); document.getElementById('main')?.querySelector('h1')?.focus() }}>본문으로 이동</a>
      <header className="masthead">
        <a className="brand" href={routeHash({ lecture: 0, index: 0 })}><span className="brand-icon"><Icon name="terminal" size={23} /></span><span>파이썬 작업실</span></a>
        <button className="mobile-menu" type="button" aria-expanded={openMenu} aria-controls="course-nav" onClick={() => setOpenMenu(value => !value)}><Icon name="menu" /> 목차</button>
      </header>
      <div className={'workspace chapter-zero' + (route.lecture > 0 ? ' card-lecture' : '') + (route.lecture === 12 ? ' lecture-12' : '')}>
        <aside className={'course-rail' + (openMenu ? ' open' : '')} id="course-nav" aria-label="과정 목차">
          <nav className="panel outline">
            <h2>강의 목차</h2>
            {lectureGroups.filter(group => group.number < firstUnopened).map(renderGroup)}
            <ol className="chapters">
              {unopened.slice(0, showChapters ? unopened.length : 5).map(({ title, number }) => <li key={title}>
                <span className="chapter"><Icon name={chapterIcons[number - 1]} /><small>{String(number).padStart(2, '0')}</small><span>{title}</span></span>
              </li>)}
            </ol>
            <button className="quiet expand" type="button" aria-expanded={showChapters} onClick={() => setShowChapters(value => !value)}>{showChapters ? '목차 접기' : '전체 목차 보기'}</button>
            {lectureGroups.filter(group => group.number > firstUnopened).map(renderGroup)}
          </nav>
        </aside>
        {route.lecture === 12
          ? <Lecture12 key={route.index} index={route.index} go={index => navigate({ lecture: 12, index })} />
          : route.lecture === 2
          ? <Lecture02 key={route.index} index={route.index} go={index => navigate({ lecture: 2, index })} />
          : route.lecture === 1
          ? <Lecture01 key={route.index} index={route.index} path={lessonPath} choosePath={choosePath} go={index => navigate(firstRoute(index))} />
          : route.index === 0
          ? <IntroLesson nextChapter={() => lecture(1)} />
          : <Lecture key={route.index} index={route.index} go={lecture} />}
      </div>
    </>
  )
}
