import { useEffect, useState } from 'react'
import { Lecture } from './Lecture'
import { IntroLesson } from './IntroLesson'
import { chapters, getRoute, lessons, routeHash, type Route } from './course'
import { Icon, type IconName } from './icons'

const chapterIcons: IconName[] = ['terminal', 'tag', 'calculator', 'fork', 'list', 'loop', 'book', 'terminal', 'file', 'book', 'fork']

export function App() {
  const [route, setRoute] = useState(() => getRoute(location.hash))
  const [openMenu, setOpenMenu] = useState(false)
  const [showChapters, setShowChapters] = useState(false)

  useEffect(() => {
    function handleHash() {
      const next = getRoute(location.hash)
      /* Old practice and cafe addresses land on 0-1; show its real address. */
      if (location.hash !== routeHash(next)) history.replaceState(null, '', routeHash(next))
      setRoute(next)
      setOpenMenu(false)
    }
    handleHash()
    window.addEventListener('hashchange', handleHash)
    return () => window.removeEventListener('hashchange', handleHash)
  }, [])

  function navigate(next: Route) { location.hash = routeHash(next) }
  const lecture = (index: number) => navigate({ mode: 'lecture', index })

  return (
    <>
      <a href="#main" className="skip" onClick={event => { event.preventDefault(); document.getElementById('main')?.querySelector('h1')?.focus() }}>본문으로 이동</a>
      <header className="masthead">
        <a className="brand" href={routeHash({ mode: 'lecture', index: 0 })}><span className="brand-icon"><Icon name="terminal" size={23} /></span><span>파이썬 작업실</span></a>
        <button className="mobile-menu" type="button" aria-expanded={openMenu} aria-controls="course-nav" onClick={() => setOpenMenu(value => !value)}><Icon name="menu" /> 목차</button>
      </header>
      <div className="workspace chapter-zero">
        <aside className={'course-rail' + (openMenu ? ' open' : '')} id="course-nav" aria-label="과정 목차">
          <nav className="panel outline">
            <h2>강의 목차</h2>
            <div className="chapter current"><Icon name="chat" /><small>강의 00</small> AI와 코딩</div>
            <ul className="lesson-list">
              {lessons.map((item, index) => item.id === 'cafe' ? null : <li key={item.title}>
                <a href={routeHash({ mode: 'lecture', index })} aria-current={route.index === index ? 'page' : undefined}>
                  <small className="chapter-label">챕터 0-{index === 4 ? 4 : index + 1}</small>
                  <span>{item.title}</span>
                </a>
              </li>)}
            </ul>
            <ol className="chapters">
              {chapters.slice(0, showChapters ? chapters.length : 6).map((title, index) => <li key={title}>
                <span className="chapter">
                  <Icon name={chapterIcons[index]} /><small>{String(index + 1).padStart(2, '0')}</small><span>{title}</span>
                </span>
              </li>)}
            </ol>
            <button className="quiet expand" type="button" aria-expanded={showChapters} onClick={() => setShowChapters(value => !value)}>{showChapters ? '목차 접기' : '전체 목차 보기'}</button>
          </nav>
        </aside>
        {route.index === 0
          ? <IntroLesson nextChapter={() => lecture(1)} />
          : <Lecture key={route.index} index={route.index} go={lecture} />}
      </div>
    </>
  )
}
