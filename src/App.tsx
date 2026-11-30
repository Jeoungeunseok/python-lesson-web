import { useEffect, useState } from 'react'
import { Cafe } from './Cafe'
import { Lecture } from './Lecture'
import { IntroLesson } from './IntroLesson'
import { Practice } from './Practice'
import { chapters, chapterOneUrl, getRoute, lessons, problems, routeHash, type Route } from './course'
import { Icon, type IconName } from './icons'

const storageKey = 'python-workshop:chapter0:v1'
const chapterIcons: IconName[] = ['terminal', 'tag', 'calculator', 'fork', 'list', 'loop', 'book', 'terminal', 'file', 'book', 'fork']

function getProgress(): Set<string> {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    return new Set(Array.isArray(saved) ? saved.filter(item => typeof item === 'string') : [])
  } catch {
    return new Set()
  }
}

export function App() {
  const [route, setRoute] = useState(() => getRoute(location.hash))
  const [lastLecture, setLastLecture] = useState(route.mode === 'lecture' && lessons[route.index].id !== 'cafe' ? route.index : 0)
  const [lastPractice, setLastPractice] = useState(route.mode === 'practice' ? route.index : 0)
  const [done, setDone] = useState(getProgress)
  const [openMenu, setOpenMenu] = useState(false)
  const [showChapters, setShowChapters] = useState(false)

  useEffect(() => {
    function handleHash() {
      const next = getRoute(location.hash)
      if (next.mode === 'lecture') {
        if (lessons[next.index].id !== 'cafe') setLastLecture(next.index)
      } else setLastPractice(next.index)
      setRoute(next)
      setOpenMenu(false)
    }
    window.addEventListener('hashchange', handleHash)
    return () => window.removeEventListener('hashchange', handleHash)
  }, [])

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify([...done])) } catch { /* Progress remains available during this visit. */ }
  }, [done])

  function markCompleted(id: string) {
    setDone(current => current.has(id) ? current : new Set([...current, id]))
  }

  function navigate(next: Route) { location.hash = routeHash(next) }
  const lecture = (index: number) => navigate({ mode: 'lecture', index })
  const practice = (index: number) => navigate({ mode: 'practice', index })
  const completed = (id: string) => done.has(id)
  const isPractice = route.mode === 'practice'
  const practiceCount = problems.filter((_, i) => completed('practice-' + i)).length

  return (
    <>
      <a href="#main" className="skip" onClick={event => { event.preventDefault(); document.getElementById('main')?.querySelector('h1')?.focus() }}>본문으로 이동</a>
      <header className="masthead">
        <a className="brand" href={routeHash({ mode: 'lecture', index: 0 })}><span className="brand-icon"><Icon name="terminal" size={23} /></span><span>파이썬 작업실</span></a>
        <nav aria-label="학습 모드" className="mode-nav">
          <a href={routeHash({ mode: 'lecture', index: lastLecture })} aria-current={!isPractice ? 'page' : undefined}><Icon name="book" />강의</a>
          <a href={routeHash({ mode: 'practice', index: lastPractice })} aria-current={isPractice ? 'page' : undefined}><Icon name="terminal" />실습</a>
        </nav>
        <button className="mobile-menu" type="button" aria-expanded={openMenu} aria-controls="course-nav" onClick={() => setOpenMenu(value => !value)}><Icon name="menu" /> 목차</button>
      </header>
      <div className={isPractice ? 'workspace' : 'workspace chapter-zero'}>
        <aside className={'course-rail' + (openMenu ? ' open' : '')} id="course-nav" aria-label="과정 목차">
          <nav className="panel outline">
            <h2>{isPractice ? '실습 목차' : '강의 목차'}</h2>
            <div className="chapter current"><Icon name="chat" /><small>강의 00</small> AI와 코딩</div>
            <ul className="lesson-list">
              {(isPractice ? problems : lessons).map((item, index) => !isPractice && lessons[index].id === 'cafe' ? null : <li key={item.title}>
                <a href={routeHash({ mode: route.mode, index })} aria-current={route.index === index ? 'page' : undefined}>
                  {isPractice && <span className="problem-number">{completed('practice-' + index) ? <Icon name="check" size={14} /> : index + 1}</span>}
                  {!isPractice && <small className="chapter-label">챕터 0-{index === 4 ? 4 : index + 1}</small>}
                  <span>{item.title}</span>
                </a>
              </li>)}
            </ul>
            <ol className="chapters">
              {chapters.slice(0, showChapters ? chapters.length : 6).map((title, index) => <li key={title}>
                {index === 0 ? <a className="chapter" href={chapterOneUrl} target="_blank" rel="noreferrer">
                  <Icon name={chapterIcons[index]} /><small>01</small><span>{title}</span>
                </a> : <span className="chapter"><Icon name={chapterIcons[index]} /><small>{String(index + 1).padStart(2, '0')}</small><span>{title}</span></span>}
              </li>)}
            </ol>
            <button className="quiet expand" type="button" aria-expanded={showChapters} onClick={() => setShowChapters(value => !value)}>{showChapters ? '목차 접기' : '전체 목차 보기'}</button>
            {isPractice && <div className="progress-readout"><span>챕터 0 실습</span><strong>{practiceCount} / {problems.length} 완료</strong></div>}
          </nav>
        </aside>
        {isPractice
          ? <Practice key={'practice-' + route.index} index={route.index} navigate={practice} completed={completed} markCompleted={markCompleted} />
          : route.index === 3
            ? <Cafe completed={completed} markCompleted={markCompleted} />
            : route.index === 0
              ? <IntroLesson nextChapter={() => lecture(1)} />
              : <Lecture key={route.index} index={route.index} go={lecture} />}
      </div>
    </>
  )
}
