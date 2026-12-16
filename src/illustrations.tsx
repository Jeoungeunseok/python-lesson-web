/* Lecture 02 pictures for the comparisons used in the lessons (CLAUDE.md: a comparison gets its own
   picture next to the code). Original drawings in the course style: navy outline, flat fills.
   `on` lights the part that the scene is talking about in this beat. */

const ink = '#152441'
const hot = '#4156cc'

function Marker({ x, y, n, on }: { x: number; y: number; n: number; on: boolean }) {
  return <g className="illo-marker" data-on={on}>
    <circle cx={x} cy={y} r={11} fill={on ? hot : '#fff'} stroke={on ? hot : ink} strokeWidth={2} />
    <text x={x} y={y + 4.5} textAnchor="middle" fontSize={13} fontWeight={800} fill={on ? '#fff' : ink}>{n}</text>
  </g>
}

/** 변수 = a moving box: ① name tag, ② what is inside, ③ putting in, ④ taking out by the tag. */
export function MovingBox({ on }: { on: number }) {
  const lit = (part: number) => on === part ? hot : ink
  const width = (part: number) => on === part ? 3.5 : 2.4
  return <svg className="illo" viewBox="0 0 300 250" role="img" aria-label="이름표 붙은 이사 상자 그림">
    {/* ③ putting something in */}
    <path d="M150 6 V58" stroke={lit(2)} strokeWidth={width(2)} strokeDasharray="6 5" fill="none" />
    <path d="M141 50 L150 64 L159 50" stroke={lit(2)} strokeWidth={width(2)} fill="none" strokeLinejoin="round" />
    {/* box opening and flaps */}
    <polygon points="40,112 220,112 250,86 70,86" fill="#a9773a" stroke={ink} strokeWidth={2.4} strokeLinejoin="round" />
    <polygon points="70,86 250,86 236,60 84,60" fill="#ecc98c" stroke={ink} strokeWidth={2.4} strokeLinejoin="round" />
    <polygon points="40,112 70,86 46,64 16,90" fill="#f2d7a6" stroke={ink} strokeWidth={2.4} strokeLinejoin="round" />
    {/* ② contents: a mug and a plate */}
    <g stroke={lit(1)} strokeWidth={width(1)} fill="#fff">
      <path d="M98 70 h34 v38 h-34 z" />
      <path d="M132 78 q14 0 14 12 t-14 12" fill="none" />
      <ellipse cx="186" cy="92" rx="34" ry="11" />
      <ellipse cx="186" cy="92" rx="18" ry="5" fill="#eef2ff" />
    </g>
    {/* front and side */}
    <rect x="40" y="112" width="180" height="116" fill="#e3b873" stroke={ink} strokeWidth={2.4} />
    <polygon points="220,112 250,86 250,200 220,228" fill="#c9974f" stroke={ink} strokeWidth={2.4} strokeLinejoin="round" />
    <path d="M40 140 H220" stroke={ink} strokeWidth={1.5} opacity={0.35} />
    {/* ① name tag */}
    <g stroke={lit(0)} strokeWidth={width(0)}>
      <rect x="62" y="150" width="128" height="48" rx="8" fill="#fff" />
      <circle cx="76" cy="174" r="4" fill="#fff" />
    </g>
    <text x="134" y="181" textAnchor="middle" fontSize={20} fontWeight={800} fill={ink}>주방용품</text>
    {/* ④ taking out by the name */}
    <path d="M258 150 H292" stroke={lit(3)} strokeWidth={width(3)} strokeDasharray="6 5" fill="none" />
    <path d="M284 141 L296 150 L284 159" stroke={lit(3)} strokeWidth={width(3)} fill="none" strokeLinejoin="round" />
    <Marker x={196} y={150} n={1} on={on === 0} />
    <Marker x={226} y={74} n={2} on={on === 1} />
    <Marker x={170} y={22} n={3} on={on === 2} />
    <Marker x={275} y={128} n={4} on={on === 3} />
  </svg>
}

/** 자료형 = a fridge whose compartments each keep food a different way. */
export function Fridge({ on = false }: { on?: boolean }) {
  return <svg className="illo illo-fridge" viewBox="0 0 150 210" role="img" aria-label="냉동실, 냉장실, 야채칸으로 나뉜 냉장고 그림">
    <rect x="18" y="6" width="114" height="198" rx="12" fill="#f4f8fd" stroke={ink} strokeWidth={2.4} />
    <path d="M18 66 H132 M18 158 H132" stroke={ink} strokeWidth={2.4} />
    <rect x="116" y="22" width="7" height="28" rx="3" fill={ink} />
    <rect x="116" y="82" width="7" height="42" rx="3" fill={ink} />
    {/* freezer: a snowflake */}
    <g stroke={on ? hot : '#5b8ad8'} strokeWidth={2.4} strokeLinecap="round">
      <path d="M58 24 V50 M46 31 L70 43 M46 43 L70 31" />
    </g>
    <text x="96" y="41" textAnchor="middle" fontSize={12} fontWeight={800} fill={ink}>냉동</text>
    {/* fridge: a bottle and eggs */}
    <path d="M42 140 v-34 l5 -8 v-8 h8 v8 l5 8 v34 z" fill="#c9eee3" stroke={ink} strokeWidth={2} />
    <ellipse cx="78" cy="133" rx="7" ry="9" fill="#fff" stroke={ink} strokeWidth={2} />
    <ellipse cx="96" cy="133" rx="7" ry="9" fill="#fff" stroke={ink} strokeWidth={2} />
    <text x="86" y="108" textAnchor="middle" fontSize={12} fontWeight={800} fill={ink}>냉장</text>
    {/* vegetable drawer: a carrot */}
    <path d="M44 178 L84 186 L44 194 z" fill="#f0a04b" stroke={ink} strokeWidth={2} strokeLinejoin="round" />
    <path d="M44 186 l-10 -8 M44 186 l-12 0 M44 186 l-10 8" stroke="#2f9e6b" strokeWidth={2.4} strokeLinecap="round" />
    <text x="108" y="191" textAnchor="middle" fontSize={12} fontWeight={800} fill={ink}>야채</text>
  </svg>
}

/** Small pictures for the four basic types: counting, a scale, letters on a string, a switch. */
export function TypePicture({ name }: { name: 'int' | 'float' | 'str' | 'bool' }) {
  if (name === 'int') return <svg className="illo illo-mini" viewBox="0 0 96 44" role="img" aria-label="하나, 둘 세는 개수 표시">
    <g stroke={ink} strokeWidth={3} strokeLinecap="round"><path d="M14 8 V36 M26 8 V36 M38 8 V36 M50 8 V36 M8 30 L58 12" /></g>
    <text x="80" y="29" textAnchor="middle" fontSize={18} fontWeight={800} fill={ink}>5</text>
  </svg>
  if (name === 'float') return <svg className="illo illo-mini" viewBox="0 0 96 44" role="img" aria-label="눈금 사이를 가리키는 저울 바늘">
    <path d="M6 30 H90" stroke={ink} strokeWidth={2.4} />
    <g stroke={ink} strokeWidth={2}>{[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => <path key={i} d={`M${10 + i * 9.5} 30 V${i % 2 ? 24 : 20}`} />)}</g>
    <path d="M52 34 L47 42 H57 z" fill={hot} stroke={ink} strokeWidth={1.5} />
    <text x="52" y="13" textAnchor="middle" fontSize={12} fontWeight={800} fill={ink}>36.5</text>
  </svg>
  if (name === 'str') return <svg className="illo illo-mini" viewBox="0 0 96 44" role="img" aria-label="실에 꿴 글자 구슬">
    <path d="M4 22 H92" stroke={ink} strokeWidth={2} />
    {['아', '메', '리'].map((char, i) => <g key={char}><circle cx={22 + i * 26} cy={22} r={11} fill="#fff" stroke={ink} strokeWidth={2} /><text x={22 + i * 26} y={27} textAnchor="middle" fontSize={13} fontWeight={800} fill={ink}>{char}</text></g>)}
  </svg>
  return <svg className="illo illo-mini" viewBox="0 0 96 44" role="img" aria-label="켜짐과 꺼짐 스위치">
    <rect x="4" y="10" width="40" height="24" rx="12" fill={hot} stroke={ink} strokeWidth={2} /><circle cx="32" cy="22" r="8" fill="#fff" stroke={ink} strokeWidth={2} />
    <rect x="52" y="10" width="40" height="24" rx="12" fill="#dfe6f1" stroke={ink} strokeWidth={2} /><circle cx="64" cy="22" r="8" fill="#fff" stroke={ink} strokeWidth={2} />
  </svg>
}

/** 함수 호출 = an order: the menu is the function, the ingredient is the value in the brackets. */
export function OrderTicket({ step }: { step: number }) {
  return <svg className="illo illo-order" viewBox="0 0 300 96" role="img" aria-label="주문서를 내면 주방이 결과를 돌려주는 그림">
    <g stroke={step === 0 ? hot : ink} strokeWidth={step === 0 ? 3 : 2.2}>
      <path d="M8 10 H104 V80 l-8 6 -8 -6 -8 6 -8 -6 -8 6 -8 -6 -8 6 -8 -6 -8 6 -8 -6 -8 6 -8 -6 z" fill="#fffdf6" strokeLinejoin="round" />
    </g>
    <text x="18" y="32" fontSize={12} fontWeight={700} fill="#4d607a">메뉴(함수)</text>
    <text x="18" y="48" fontSize={14} fontWeight={800} fill={ink} fontFamily="ui-monospace, monospace">type</text>
    <text x="18" y="66" fontSize={12} fontWeight={700} fill="#4d607a">재료(값) <tspan fontFamily="ui-monospace, monospace" fontWeight={800} fill={ink}>4500</tspan></text>
    <path d="M114 46 H150" stroke={ink} strokeWidth={2.2} strokeDasharray="5 4" /><path d="M144 39 L154 46 L144 53" stroke={ink} strokeWidth={2.2} fill="none" />
    <rect x="160" y="22" width="56" height="48" rx="8" fill="#eef2ff" stroke={step === 0 ? hot : ink} strokeWidth={2.2} />
    <text x="188" y="51" textAnchor="middle" fontSize={13} fontWeight={800} fill={ink}>주방</text>
    <path d="M222 46 H248" stroke={step === 1 ? hot : ink} strokeWidth={2.2} strokeDasharray="5 4" /><path d="M242 39 L252 46 L242 53" stroke={step === 1 ? hot : ink} strokeWidth={2.2} fill="none" />
    <ellipse cx="274" cy="56" rx="22" ry="8" fill="#fff" stroke={step === 1 ? hot : ink} strokeWidth={step === 1 ? 3 : 2.2} />
    <text x="274" y="44" textAnchor="middle" fontSize={14} fontWeight={800} fill={ink} fontFamily="ui-monospace, monospace">int</text>
  </svg>
}

/** 형변환 = pouring from a cup into a bottle: same content, a new container, the cup stays. */
export function CupToBottle({ text, step, failed = false, names = ['amount_text', 'amount'] }: { text: string; step: number; failed?: boolean; names?: readonly [string, string] }) {
  return <svg className="illo illo-pour" viewBox="0 0 360 150" role="img" aria-label="컵의 내용을 병으로 옮겨 담는 그림. 컵도 그대로 남는다">
    <path d="M30 34 H130 L118 120 H42 z" fill="#fff7e6" stroke={step === 0 ? hot : ink} strokeWidth={step === 0 ? 3.2 : 2.4} strokeLinejoin="round" />
    <path d="M36 62 H124" stroke="#e3b873" strokeWidth={10} opacity={0.55} />
    <text x="80" y="96" textAnchor="middle" fontSize={16} fontWeight={800} fill={ink} fontFamily="ui-monospace, monospace">"{text}"</text>
    <text x="80" y="140" textAnchor="middle" fontSize={12} fontWeight={800} fill="#4d607a">컵 · {names[0]} · str</text>
    <path d="M140 52 Q180 18 220 52" stroke={step === 1 ? hot : ink} strokeWidth={step === 1 ? 3.2 : 2.4} strokeDasharray="6 5" fill="none" />
    <path d="M211 44 L222 55 L208 58" stroke={step === 1 ? hot : ink} strokeWidth={2.4} fill="none" strokeLinejoin="round" />
    <text x="180" y="22" textAnchor="middle" fontSize={13} fontWeight={800} fill={step === 1 ? hot : ink} fontFamily="ui-monospace, monospace">int()</text>
    <path d="M262 30 h20 v16 q22 10 22 30 v46 h-64 v-46 q0 -20 22 -30 z" fill="#e9f7f2" stroke={step >= 1 ? hot : ink} strokeWidth={step >= 1 ? 3.2 : 2.4} strokeLinejoin="round" />
    <text x="272" y="100" textAnchor="middle" fontSize={16} fontWeight={800} fill={failed ? '#8c2a19' : ink} fontFamily="ui-monospace, monospace">{step >= 1 ? (failed ? '✕' : text) : ''}</text>
    <text x="272" y="140" textAnchor="middle" fontSize={12} fontWeight={800} fill="#4d607a">병 · {names[1]} · int</text>
  </svg>
}

/** 메서드 = buttons that belong to the value itself. `pressed` is the button working in this beat. */
export function ValueButtons({ buttons, pressed, screen }: { buttons: readonly string[]; pressed: number; screen: string }) {
  const w = 300, gap = 8, bw = (w - 28 - gap * (buttons.length - 1)) / buttons.length
  return <svg className="illo illo-buttons" viewBox={`0 0 ${w} 120`} role="img" aria-label="값에 달린 기능 버튼 그림">
    <rect x="4" y="4" width={w - 8} height="112" rx="16" fill="#eef2ff" stroke={ink} strokeWidth={2.4} />
    <rect x="18" y="16" width={w - 36} height="38" rx="8" fill="#152441" />
    <text x={w / 2} y="41" textAnchor="middle" fontSize={16} fontWeight={800} fill="#f1f5fb" fontFamily="ui-monospace, monospace" xmlSpace="preserve">{screen}</text>
    {buttons.map((label, index) => {
      const x = 14 + index * (bw + gap)
      const lit = index === pressed
      return <g key={label}>
        <rect x={x} y={lit ? 70 : 66} width={bw} height="34" rx="9" fill={lit ? hot : '#fff'} stroke={ink} strokeWidth={2} />
        <text x={x + bw / 2} y={lit ? 92 : 88} textAnchor="middle" fontSize={12.5} fontWeight={800} fill={lit ? '#fff' : ink} fontFamily="ui-monospace, monospace">{label}</text>
      </g>
    })}
  </svg>
}
