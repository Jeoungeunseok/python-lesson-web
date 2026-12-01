import { useEffect, useState } from 'react'
import { Lecture } from './Lecture'
import { IntroLesson } from './IntroLesson'
import { Lecture01 } from './Lecture01'
import { Lecture02 } from './Lecture02'
import { chapters, getRoute, lectureGroups, routeHash, type Route, type SetupPath } from './course'
import { Icon, type IconName } from './icons'

const chapterIcons: IconName[] = ['terminal', 'tag', 'calculator', 'fork', 'list', 'loop', 'book', 'terminal', 'file', 'book', 'fork']
/* The outline shows a chapter's name without its subtitle ("변수 — 데이터에 이름표 붙이기" → "변수");
   the full title is the page heading. */
const shortTitle = (title: string) => title.split(' — ')[0]
/* Lectures that already have pages; the rest of the course is listed by name only. */
const opened = lectureGroups.length - 1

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

  return (
    <>
      <a href="#main" className="skip" onClick={event => { event.preventDefault(); document.getElementById('main')?.querySelector('h1')?.focus() }}>본문으로 이동</a>
      <header className="masthead">
        <a className="brand" href={routeHash({ lecture: 0, index: 0 })}><span className="brand-icon"><Icon name="terminal" size={23} /></span><span>파이썬 작업실</span></a>
        <button className="mobile-menu" type="button" aria-expanded={openMenu} aria-controls="course-nav" onClick={() => setOpenMenu(value => !value)}><Icon name="menu" /> 목차</button>
      </header>
      <div className={'workspace chapter-zero' + (route.lecture > 0 ? ' card-lecture' : '')}>
        <aside className={'course-rail' + (openMenu ? ' open' : '')} id="course-nav" aria-label="과정 목차">
          <nav className="panel outline">
            <h2>강의 목차</h2>
            {lectureGroups.map((group, lectureNumber) => {
              const number = lectureNumber as Route['lecture']
              const current = route.lecture === number
              return <div className="lecture-group" key={group.name}>
                <a className={'chapter' + (current ? ' current' : '')} href={routeHash({ lecture: number, index: 0 })}>
                  <Icon name={number === 0 ? 'chat' : chapterIcons[number - 1]} /><small>강의 0{number}</small><span>{group.name}</span>
                </a>
                {current && <ul className="lesson-list">{group.chapters.map((item, index) =>
                  <li key={item.id}><a href={routeHash(number === 1 ? firstRoute(index) : { lecture: number, index })} aria-current={route.index === index ? 'page' : undefined}>
                    <small className="chapter-label">챕터 {number}-{index + 1}</small><span title={item.title}>{shortTitle(item.title)}</span>
                  </a></li>
                )}</ul>}
              </div>
            })}
            <ol className="chapters" start={opened + 1}>
              {chapters.slice(opened, showChapters ? chapters.length : opened + 5).map((title, index) => <li key={title}>
                <span className="chapter"><Icon name={chapterIcons[index + opened]} /><small>{String(index + opened + 1).padStart(2, '0')}</small><span>{title}</span></span>
              </li>)}
            </ol>
            <button className="quiet expand" type="button" aria-expanded={showChapters} onClick={() => setShowChapters(value => !value)}>{showChapters ? '목차 접기' : '전체 목차 보기'}</button>
          </nav>
        </aside>
        {route.lecture === 2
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
