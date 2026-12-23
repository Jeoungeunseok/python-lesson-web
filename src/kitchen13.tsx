/* 13-1 the kitchen table as a drawn picture (2026-12-23 lecture owner request: the plain ovals looked
   careless). Ink outlines and soft shading match the teacher pictures. Every number is one part of
   preprocessing; a picked part stays bright while the others fade. */

import type { CSSProperties, ReactNode } from 'react'

export type Part = 'missing' | 'outlier' | 'error' | 'check' | 'hold' | 'clean'

const ink = '#3a2417'

function Potato({ x, y, s = 1, turn = 0 }: { x: number; y: number; s?: number; turn?: number }) {
  return <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}>
    <path d="M-62 6C-66-22-46-44-18-46 6-48 20-40 40-34 62-26 70-6 62 16 54 38 30 46 4 45-28 46-58 34-62 6Z" fill="url(#k13-potato)" stroke={ink} strokeWidth={4.5 / s} />
    <path d="M-54 18C-40 38-8 42 18 38 42 34 56 18 60 0 66 26 44 42 6 42-26 43-48 34-54 18Z" fill="#9a6427" opacity=".42" />
    <path d="M-44-14C-38-30-22-37-6-37" fill="none" stroke="#fff3d2" strokeWidth="7" strokeLinecap="round" opacity=".75" />
    <g fill="none" stroke="#8a5722" strokeWidth="3.2" strokeLinecap="round"><path d="M-30 6q6 6 13 1M14-20q6 6 12 2M30 10q6 5 12 0M-4 24q5 5 11 1" /></g>
    <g fill="#a06b30"><circle cx="-12" cy="-12" r="2.2" /><circle cx="8" cy="4" r="2" /><circle cx="42" cy="-8" r="2.4" /><circle cx="-42" cy="12" r="2" /><circle cx="22" cy="28" r="2.2" /><circle cx="-24" cy="-24" r="1.8" /></g>
  </g>
}

function Carrot({ x, y, turn = 0 }: { x: number; y: number; turn?: number }) {
  return <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <g stroke="#1f5a2c" strokeWidth="4" strokeLinejoin="round">
      <path d="M-4-58C-34-74-40-98-30-114-20-104-12-92-4-62Z" fill="#4fa653" /><path d="M4-58C32-74 40-96 32-112 20-104 10-90 2-62Z" fill="#3f9248" />
      <path d="M0-56C-14-84-10-112 2-128 14-112 16-84 4-56Z" fill="#67bd62" />
    </g>
    <path d="M-30-46C-22-62 22-62 30-46 38-26 18 40 2 74-2 80-6 78-8 72-22 36-38-24-30-46Z" fill="url(#k13-carrot)" stroke={ink} strokeWidth="4.5" />
    <path d="M22-46C26-24 10 34-2 70 10 58 36-14 30-44 28-50 24-52 22-46Z" fill="#b9480c" opacity=".45" />
    <path d="M-18-40C-20-22-14 4-8 22" fill="none" stroke="#ffe0ba" strokeWidth="6" strokeLinecap="round" opacity=".8" />
    <path d="M-28-22q12 5 20 2M28-10q-12 6-20 2M-19 14q9 4 15 1M15 30q-8 4-13 1" fill="none" stroke="#b9480c" strokeWidth="3.2" strokeLinecap="round" />
  </g>
}

/** An onion gone bad: brown soft patches, grey-green mould and a limp sprout. */
function BadOnion({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y}) scale(1.12)`}>
    <path d="M-4-46C-12-66-26-72-36-66-26-60-18-50-10-40ZM4-46C6-66 18-76 30-72 22-64 16-52 10-40Z" fill="#8c9a4a" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
    <path d="M0-52C10-42 34-38 48-20 66 4 54 40 14 46 6 48-6 48-14 46-54 40-66 4-48-20-34-38-10-42 0-52Z" fill="url(#k13-onion)" stroke={ink} strokeWidth="4.5" />
    <path d="M-2-46C-26-28-34 12-14 44M2-46C26-28 34 12 14 44M0-44V44" fill="none" stroke="#8a4d35" strokeWidth="2.8" opacity=".75" />
    <path d="M10-14C24-26 48-14 50 4 52 24 34 34 20 28 6 22 0-4 10-14Z" fill="#54371f" opacity=".85" />
    <path d="M18-6C26-14 40-6 40 4 40 14 30 20 23 16 14 12 12 0 18-6Z" fill="#a9b79a" /><g fill="#dfe8d2"><circle cx="24" cy="2" r="3.4" /><circle cx="32" cy="8" r="3" /><circle cx="33" cy="-1" r="2.2" /></g>
    <path d="M-42 12C-36 4-24 8-22 18-20 30-32 34-38 28-43 24-46 18-42 12Z" fill="#54371f" opacity=".8" /><circle cx="-32" cy="19" r="4.6" fill="#a9b79a" />
    <path d="M-36-12C-32-22-24-28-16-32" fill="none" stroke="#ffe9d6" strokeWidth="5" strokeLinecap="round" opacity=".6" />
    <path d="M-12 46q-3 9-9 11M0 48v11M12 46q3 9 9 11" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
  </g>
}

/** One moving piece. The wrapper moves so the drawing keeps its own transform attribute. */
function Move({ how, at = 0, children }: { how?: 'drop' | 'swell' | 'shake' | 'blink' | 'unroll' | 'draw'; at?: number; children: ReactNode }) {
  return <g className="c13-kit-move" data-how={how} style={{ '--at': at + 's' } as CSSProperties}>{children}</g>
}

const names: Record<Part, string> = { missing: '빠진 재료', outlier: '유난히 큰 감자', error: '상한 양파', check: '영수증', hold: '확인 중 바구니', clean: '손질이 끝난 재료' }

/** beat (concept demo): 0 the shopping lands in the crate, 1 the three problems show themselves, 2 receipt,
    basket and board arrive. Without a beat (the term buttons) everything is there and still. */
export function Kitchen({ labels, pick, beat }: { labels: boolean; pick?: Part; beat?: number }) {
  const now = (step: number) => beat === step || undefined
  const later = beat !== undefined && beat < 2
  const part = (key: Part) => ({ className: 'c13-kit-part', 'data-off': (pick && pick !== key) || undefined, 'data-on': pick === key || undefined })
  const mark = (key: Part, no: number, x: number, y: number) => labels && !(later && no > 3) && <g className="c13-kit-no" data-on={pick === key || undefined} data-off={(pick && pick !== key) || undefined} transform={`translate(${x} ${y})`}>
    <circle r="21" /><text textAnchor="middle" y="8.5">{no}</text></g>
  const sign = (text: string, x: number, y: number, w: number) => <g transform={`translate(${x} ${y})`}><rect x={-w / 2} y="-19" width={w} height="38" rx="9" fill="#fffdf6" stroke={ink} strokeWidth="3.5" /><text className="c13-kit-sign" textAnchor="middle" y="8">{text}</text></g>
  return <svg className="c13-kitchen" viewBox="0 0 900 620" role="img" aria-label={pick ? `부엌 그림에서 ${names[pick]}` : '장 봐 온 재료 상자, 영수증, 확인 중 바구니, 손질이 끝난 재료가 놓인 조리대'}>
    <defs>
      <radialGradient id="k13-potato" cx=".38" cy=".28" r=".85"><stop offset="0" stopColor="#f3d592" /><stop offset=".55" stopColor="#dba957" /><stop offset="1" stopColor="#b57c34" /></radialGradient>
      <linearGradient id="k13-carrot" x1="0" x2="1"><stop offset="0" stopColor="#ffa64a" /><stop offset=".55" stopColor="#f6812a" /><stop offset="1" stopColor="#dc6114" /></linearGradient>
      <radialGradient id="k13-onion" cx=".35" cy=".3" r=".85"><stop offset="0" stopColor="#e9b98c" /><stop offset=".6" stopColor="#c07a52" /><stop offset="1" stopColor="#8d4c33" /></radialGradient>
      <linearGradient id="k13-wood" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#e2a968" /><stop offset="1" stopColor="#c98a47" /></linearGradient>
      <linearGradient id="k13-table" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#f6e3c4" /><stop offset="1" stopColor="#ecd0a4" /></linearGradient>
      <pattern id="k13-weave" width="36" height="28" patternUnits="userSpaceOnUse"><rect width="36" height="28" fill="#c98d49" /><rect x="1" y="1.5" width="16" height="11" rx="4" fill="#e6b574" /><rect x="19" y="15.5" width="16" height="11" rx="4" fill="#e6b574" /><path d="M20 7h14M2 21h14" stroke="#a56a2c" strokeWidth="3" strokeLinecap="round" /></pattern>
    </defs>
    <rect x="3" y="3" width="894" height="614" rx="26" fill="url(#k13-table)" />
    <g fill="none" stroke="#d6b37f" strokeWidth="3" strokeLinecap="round"><path d="M8 344h884M8 480h884" /><path d="M40 372q70 10 130 0M700 366q80 12 150 2M300 598q80 10 170-2M30 508q40 8 90 0" opacity=".7" /></g>

    {/* the crate from the market */}
    <ellipse cx="450" cy="316" rx="418" ry="16" fill="#8b5a26" opacity=".28" />
    <path d="M42 70H858L838 306H62Z" fill="#6d4320" stroke={ink} strokeWidth="5" strokeLinejoin="round" />
    <path d="M58 88H842L836 158H64Z" fill="#83532a" /><path d="M60 122H840" stroke="#5a3517" strokeWidth="4" />
    <g className="c13-kit-part" data-off={pick ? true : undefined}><Move how={now(0) && 'drop'}><Potato x={140} y={186} s={1.06} turn={-10} /></Move><Move how={now(0) && 'drop'} at={.25}><Carrot x={452} y={178} turn={16} /></Move></g>
    <g {...part('missing')}><Move how={now(1) && 'blink'}><path d="M236 188C232 160 252 140 282 138 308 136 322 144 340 150 362 158 368 178 360 200 352 222 330 228 304 228 270 229 240 218 236 188Z" fill="#4c2d13" stroke="#ffe2a8" strokeWidth="5" strokeDasharray="13 10" strokeLinecap="round" /><text x="300" y="204" textAnchor="middle" fontSize="58" fontWeight="850" fill="#ffe2a8">?</text></Move></g>
    <g {...part('outlier')}><Move how={now(0) ? 'drop' : now(1) && 'swell'} at={beat === 0 ? .5 : .4}><Potato x={618} y={154} s={1.62} turn={6} /></Move></g>
    <g {...part('error')}><Move how={now(0) ? 'drop' : now(1) && 'shake'} at={beat === 0 ? .75 : .85}><BadOnion x={766} y={190} /></Move></g>
    <g stroke={ink} strokeWidth="5" strokeLinejoin="round"><path d="M34 232H866L860 268H40Z" fill="url(#k13-wood)" /><path d="M42 276H858L850 314H50Z" fill="url(#k13-wood)" /></g>
    <g fill="none" stroke="#a66a2f" strokeWidth="3" strokeLinecap="round"><path d="M90 246q90 8 190 0M380 254q130-8 240 2M690 246q60 8 120 0M110 294q100-8 220 2M430 298q100 6 180-2M680 292q70 8 120 0" /></g>
    <g fill={ink}>{[62, 838].map(x => <g key={x}><circle cx={x} cy="250" r="4.5" /><circle cx={x} cy="295" r="4.5" /></g>)}</g>

    {/* 4 receipt: the cucumber on it is the ingredient missing from the crate */}
    <g className="c13-kit-later" data-hidden={later || undefined}>
    <g {...part('check')}><Move how={now(2) && 'unroll'}><g transform="rotate(-5 142 470)">
      <path d="M66 366C62 356 72 350 82 352H212C224 352 226 362 220 370V574L207 562 194 574 181 562 168 574 155 562 142 574 129 562 116 574 103 562 90 574 77 562 66 572Z" fill="#fffdf6" stroke={ink} strokeWidth="4.5" strokeLinejoin="round" />
      <path d="M206 368V566L194 574 206 562 220 574V370C218 362 208 360 206 368Z" fill="#dccfb8" opacity=".6" />
      <text className="c13-kit-sign" x="142" y="394" textAnchor="middle">영수증</text>
      <path d="M84 408H200" stroke={ink} strokeWidth="3" strokeDasharray="7 6" />
      {[['감자', '2'], ['당근', '1'], ['양파', '1'], ['오이', '1']].map(([name, n], i) => <g key={name} className="c13-kit-item"><text x="88" y={438 + i * 31}>{name}</text><text x="198" y={438 + i * 31} textAnchor="end">{n}</text></g>)}
      <Move how={now(2) && 'draw'} at={.6}><path pathLength="100" d="M72 523C72 495 212 493 214 521 215 549 74 552 72 525" fill="none" stroke="#d5342b" strokeWidth="5" strokeLinecap="round" /></Move>
    </g></Move></g>

    {/* 5 the "still checking" basket */}
    <g {...part('hold')}>
      <ellipse cx="410" cy="586" rx="140" ry="13" fill="#8b5a26" opacity=".28" />
      <path d="M298 452C302 336 518 336 522 452" fill="none" stroke={ink} strokeWidth="21" /><path d="M298 452C302 336 518 336 522 452" fill="none" stroke="#d99f5a" strokeWidth="12" />
      <path d="M284 454Q410 418 536 454L530 478H290Z" fill="#6d4320" stroke={ink} strokeWidth="4.5" />
      <Move how={now(2) && 'drop'} at={.5}><Potato x={368} y={444} s={.82} turn={12} /></Move><Move how={now(2) && 'drop'} at={.7}><Potato x={456} y={446} s={.72} turn={-16} /></Move>
      <path d="M278 462H542L518 572Q514 586 500 586H320Q306 586 302 572Z" fill="url(#k13-weave)" stroke={ink} strokeWidth="5" strokeLinejoin="round" />
      <rect x="270" y="452" width="280" height="24" rx="12" fill="#e6b574" stroke={ink} strokeWidth="4.5" />
      {sign('확인 중', 410, 530, 122)}
    </g>

    {/* 6 the board with what is ready to cook */}
    <g {...part('clean')}>
      <ellipse cx="730" cy="586" rx="150" ry="13" fill="#8b5a26" opacity=".28" />
      <path d="M598 398H862Q880 398 880 416V562Q880 582 862 582H598Q580 582 580 562V416Q580 398 598 398Z" fill="url(#k13-wood)" stroke={ink} strokeWidth="5" />
      <path d="M604 418q80 9 150 0M790 424q40 5 70 0M600 566q70-7 130 1" fill="none" stroke="#a66a2f" strokeWidth="3" strokeLinecap="round" />
      <Move how={now(2) && 'drop'} at={.95}>{[[640, 462], [672, 444], [676, 486], [708, 466]].map(([x, y]) => <g key={x + '-' + y} stroke={ink} strokeWidth="3.6"><ellipse cx={x} cy={y + 6} rx="24" ry="20" fill="#d9600f" /><ellipse cx={x} cy={y} rx="24" ry="20" fill="#ff9d42" /><ellipse cx={x} cy={y} rx="10" ry="8" fill="#ffc37c" stroke="#e27a22" strokeWidth="3" /></g>)}</Move>
      <Move how={now(2) && 'drop'} at={1.15}>{[[766, 434], [808, 428], [848, 446], [782, 474], [828, 482]].map(([x, y]) => <g key={x} stroke={ink} strokeWidth="3.6" strokeLinejoin="round" transform={`translate(${x} ${y})`}><path d="M-18-8 2-18 20-8 0 3Z" fill="#fff4c9" /><path d="M-18-8V13L0 24V3Z" fill="#f4dc91" /><path d="M20-8V13L0 24V3Z" fill="#e0bf68" /></g>)}</Move>
      {sign('손질 끝', 730, 540, 122)}
    </g>
    </g>
    {mark('missing', 1, 240, 146)}{mark('outlier', 2, 536, 86)}{mark('error', 3, 716, 146)}{mark('check', 4, 62, 372)}{mark('hold', 5, 286, 436)}{mark('clean', 6, 590, 404)}
  </svg>
}
