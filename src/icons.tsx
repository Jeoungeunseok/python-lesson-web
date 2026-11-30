const paths = {
  book: 'M3 4h6a3 3 0 0 1 3 3v14a4 4 0 0 0-3-2H3z M21 4h-6a3 3 0 0 0-3 3v14a4 4 0 0 1 3-2h6z',
  chat: 'M4 4h16v12H8l-4 4z M10 8 8 10l2 2m4-4 2 2-2 2',
  terminal: 'M3 5h18v14H3z M7 9l3 3-3 3m5 0h5',
  tag: 'M3 4h8l10 10-7 7L3 10z M7 8h.01',
  calculator: 'M6 3h12v18H6z M8 7h8m-7 5h.01m5 0h.01m-5 4h.01m5 0h.01',
  fork: 'M12 21v-6c0-4-5-4-5-8V4m0 0L4 7m3-3 3 3m2 8c0-4 5-4 5-8V4m0 0-3 3m3-3 3 3',
  list: 'M9 5h12M9 12h12M9 19h12M3 5h.01M3 12h.01M3 19h.01',
  loop: 'M20 10a8 8 0 0 0-13-5L4 8m0 0V3m0 5h5m-5 6a8 8 0 0 0 13 5l3-3m0 0v5m0-5h-5',
  play: 'm8 4 12 8-12 8z',
  pause: 'M9 5v14m6-14v14',
  replay: 'M3 12a9 9 0 1 1 3 7m-3-7V5m0 7h7',
  check: 'm5 12 4 4L19 6',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  file: 'M5 3h9l5 5v13H5z M14 3v6h5m-10 4h6m-6 4h6',
  menu: 'M4 6h16M4 12h16M4 18h16',
  user: 'M12 12a4 4 0 1 0 0-8a4 4 0 0 0 0 8z M4 21c1-4 4-6 8-6s7 2 8 6',
  globe: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18 M3 12h18 M12 3c3 3 3 15 0 18 M12 3c-3 3-3 15 0 18',
  target: 'M12 3v4M12 17v4M3 12h4M17 12h4 M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10',
  lock: 'M6 11h12v10H6z M8 11V7a4 4 0 0 1 8 0v4',
  chip: 'M7 7h10v10H7z M10 3v4m4-4v4m-4 10v4m4-4v4M3 10h4m-4 4h4m10-4h4m-4 4h4',
} as const
export type IconName = keyof typeof paths

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>
}
