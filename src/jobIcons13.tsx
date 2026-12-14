/* Lecture 13: one small line drawing per job (original drawings, same stroke style as icons.tsx). */
const p = {
  layers: 'M12 3l9 5-9 5-9-5z M3 13l9 5 9-5',
  server: 'M4 4h16v6H4z M4 14h16v6H4z M8 7h.01 M8 17h.01 M12 7h5 M12 17h5',
  browser: 'M3 5h18v14H3z M3 9h18 M6 7h.01 M9 7h.01 M8 13l-2 2 2 2 M16 13l2 2-2 2',
  spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z M18 16l.8 2.2L21 19l-2.2.8L18 22l-.8-2.2L15 19l2.2-.8z',
  cloud: 'M7 18h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 9.1 4.5 4.5 0 0 0 7 18z',
  team: 'M9 11a3 3 0 1 0 0-6a3 3 0 0 0 0 6z M3 20c.5-3 3-5 6-5s5.5 2 6 5 M16 5a3 3 0 0 1 0 6 M18 15c2 .5 3 2.5 3.5 5',
  briefcase: 'M4 8h16v12H4z M9 8V5h6v3 M4 13h16',
  blueprint: 'M4 20 12 4l8 16 M7 14h10 M12 4v16',
  loop: 'M20 10a8 8 0 0 0-13-5L4 8m0 0V3m0 5h5m-5 6a8 8 0 0 0 13 5l3-3m0 0v5m0-5h-5',
  database: 'M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3z M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6 M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  scatter: 'M4 4v16h16 M8 15h.01 M11 11h.01 M14 13h.01 M17 7h.01 M13 8h.01',
  chip: 'M7 7h10v10H7z M10 3v4m4-4v4m-4 10v4m4-4v4M3 10h4m-4 4h4m10-4h4m-4 4h4',
  phone: 'M7 3h10v18H7z M11 18h2',
  monitor: 'M3 4h18v12H3z M8 20h8 M12 16v4',
  gamepad: 'M7 8h10a4 4 0 0 1 3.5 6l-1 2a2 2 0 0 1-3.2.4L14 14h-4l-2.3 2.4a2 2 0 0 1-3.2-.4l-1-2A4 4 0 0 1 7 8z M8 10v3 M6.5 11.5h3 M15 11h.01 M17 12.5h.01',
  shieldCheck: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M8.5 12l2.5 2.5 4.5-5',
  lock: 'M6 11h12v10H6z M8 11V7a4 4 0 0 1 8 0v4 M12 15v2',
  cap: 'M2 9l10-5 10 5-10 5z M6 11v5c3 2 9 2 12 0v-5 M22 9v5',
  book: 'M3 4h6a3 3 0 0 1 3 3v14a4 4 0 0 0-3-2H3z M21 4h-6a3 3 0 0 0-3 3v14a4 4 0 0 1 3-2h6z',
  flask: 'M9 3h6 M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3 M7 15h10',
  rocket: 'M12 3c4 2 6 6 5 11l-3 3h-4l-3-3c-1-5 1-9 5-11z M12 9h.01 M9 17l-3 4 M15 17l3 4',
  gear: 'M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M4.9 4.9l2.1 2.1 M17 17l2.1 2.1 M4.9 19.1 7 17 M17 7l2.1-2.1',
  pie: 'M12 3v9h9 M20.5 15.5A9 9 0 1 1 8.5 3.7',
  clipboard: 'M8 4h8v3H8z M6 5H5v16h14V5h-1 M8 11h8 M8 15h5',
  dots: 'M6 12h.01 M12 12h.01 M18 12h.01 M3 5h18v14H3z',
  headset: 'M4 14v-2a8 8 0 0 1 16 0v2 M4 14h3v5H4z M17 14h3v5h-3z M20 19c0 1-2 2-5 2',
  target: 'M12 3v4M12 17v4M3 12h4M17 12h4 M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10',
  robot: 'M6 9h12v10H6z M12 5v4 M12 4h.01 M9.5 13h.01 M14.5 13h.01 M10 16h4 M3 13v3 M21 13v3',
  cup: 'M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z M16 11h2a2 2 0 0 1 0 4h-2 M9 3v3 M12 3v3',
  coin: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z M15 9h-4a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4H9 M12 6v2 M12 16v2',
  pen: 'M4 20l4-1 11-11-3-3L5 16z M14 7l3 3',
} as const

const byJob: Readonly<Record<string, keyof typeof p>> = {
  'Developer, full-stack': 'layers', 'Developer, back-end': 'server', 'Developer, front-end': 'browser', 'AI/ML engineer': 'spark',
  'Cloud infrastructure engineer': 'cloud', 'Engineering manager': 'team', 'Senior executive (C-suite, VP, etc.)': 'briefcase',
  'Architect, software or solutions': 'blueprint', 'DevOps engineer or professional': 'loop', 'Data engineer': 'database',
  'Data scientist': 'scatter', 'Developer, embedded applications or devices': 'chip', 'Developer, mobile': 'phone',
  'Developer, desktop or enterprise applications': 'monitor', 'Developer, game or graphics': 'gamepad', 'Developer, QA or test': 'shieldCheck',
  'Cybersecurity or InfoSec professional': 'lock', 'Student': 'cap', 'Academic researcher': 'book', 'Applied scientist': 'flask',
  'Founder, technology or otherwise': 'rocket', 'System administrator': 'gear', 'Data or business analyst': 'pie', 'Project manager': 'clipboard',
  'Other (please specify):': 'dots', 'Support engineer or analyst': 'headset', 'Product manager': 'target', 'Developer, AI apps or physical AI': 'robot',
  'Database administrator or engineer': 'database', 'Retired': 'cup', 'Financial analyst or engineer': 'coin', 'UX, Research Ops or UI design professional': 'pen',
}

export function JobIcon({ job, size = 18 }: { job: string; size?: number }) {
  const name = byJob[job]
  if (!name) return null
  return <svg className="c13-job-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={p[name]} /></svg>
}
