/* Lecture 03 pictures for the comparisons in Notion Chapter 3 (CLAUDE.md: a comparison gets its own
   picture next to the code). Original drawings in the course style: navy outline, flat fills.
   `on` is the numbered part the scene is talking about in this beat (0-based, -1 for none). */

const ink = '#152441'
const hot = '#4156cc'
const good = '#0b5e55'
const stop = '#8c2a19'

function Marker({ x, y, n, on }: { x: number; y: number; n: number; on: boolean }) {
  return <g className="illo-marker" data-on={on}>
    <circle cx={x} cy={y} r={11} fill={on ? hot : '#fff'} stroke={on ? hot : ink} strokeWidth={2} />
    <text x={x} y={y + 4.5} textAnchor="middle" fontSize={13} fontWeight={800} fill={on ? '#fff' : ink}>{n}</text>
  </g>
}

const line = (part: number, on: number) => ({ stroke: on === part ? hot : ink, strokeWidth: on === part ? 3.4 : 2.4 })
const amount = (value: number) => new Intl.NumberFormat('ko-KR').format(value)

/** 복합 대입 = a piggy bank: ① the bank is total, ② money goes in (+=), ③ money comes out (-=), ④ what is inside now. */
export function PiggyBank({ on, value, old, drop }: { on: number; value: number; old?: number; drop?: 'in' | 'out' }) {
  return <svg className="illo illo-piggy" viewBox="0 0 280 200" role="img" aria-label={`저금통 total에 ${amount(value)}원이 들어 있는 그림`}>
    {/* ② slot and a coin going in */}
    <path d="M118 22 V52" {...line(1, on)} strokeDasharray="6 5" fill="none" />
    <path d="M109 44 L118 58 L127 44" {...line(1, on)} fill="none" strokeLinejoin="round" />
    {drop === 'in' && <g className="illo-drop-in"><circle cx="118" cy="20" r="11" fill="#f5c84c" stroke={ink} strokeWidth={2} /><text x="118" y="24.5" textAnchor="middle" fontSize={12} fontWeight={900} fill={ink}>₩</text></g>}
    {/* body */}
    <ellipse cx="130" cy="112" rx="92" ry="56" fill="#f8d3dc" stroke={ink} strokeWidth={2.4} />
    <path d="M60 154 v22 h20 v-14 M180 158 v18 h20 v-22" fill="#f8d3dc" stroke={ink} strokeWidth={2.4} strokeLinejoin="round" />
    <path d="M196 70 l14 -22 l8 28" fill="#f3b8c6" stroke={ink} strokeWidth={2.4} strokeLinejoin="round" />
    <ellipse cx="226" cy="114" rx="16" ry="20" fill="#f3b8c6" stroke={ink} strokeWidth={2.4} />
    <circle cx="222" cy="108" r="2.6" fill={ink} /><circle cx="230" cy="120" r="2.6" fill={ink} />
    <circle cx="196" cy="94" r="4" fill={ink} />
    <path d="M38 104 q-14 -6 -8 -18" fill="none" stroke={ink} strokeWidth={2.4} strokeLinecap="round" />
    <rect x="98" y="60" width="40" height="7" rx="3.5" fill={ink} />
    {/* ① name tag */}
    <g {...line(0, on)}><rect x="62" y="80" width="78" height="26" rx="6" fill="#fff" /></g>
    <text x="101" y="98" textAnchor="middle" fontSize={15} fontWeight={800} fill={ink} fontFamily="ui-monospace, Menlo, monospace">total</text>
    {/* ④ what is inside now */}
    <g {...line(3, on)}><rect x="70" y="114" width="118" height="34" rx="8" fill="#fff" /></g>
    {old !== undefined && <text x="129" y="128" textAnchor="middle" fontSize={11} fontWeight={700} fill="#8799bb" textDecoration="line-through">{amount(old)}</text>}
    <text x="129" y={old !== undefined ? 144 : 137} textAnchor="middle" fontSize={old !== undefined ? 15 : 18} fontWeight={900} fill={ink}>{amount(value)}원</text>
    {/* ③ money coming out */}
    <path d="M130 170 V194" {...line(2, on)} strokeDasharray="6 5" fill="none" />
    <path d="M121 186 L130 199 L139 186" {...line(2, on)} fill="none" strokeLinejoin="round" />
    {drop === 'out' && <g className="illo-drop-out"><circle cx="152" cy="182" r="11" fill="#f5c84c" stroke={ink} strokeWidth={2} /><text x="152" y="186.5" textAnchor="middle" fontSize={12} fontWeight={900} fill={ink}>₩</text></g>}
    <Marker x={52} y={80} n={1} on={on === 0} />
    <Marker x={142} y={30} n={2} on={on === 1} />
    <Marker x={108} y={186} n={3} on={on === 2} />
    <Marker x={196} y={131} n={4} on={on === 3} />
  </svg>
}

/** 비교 = a height bar at the theme park: ① what is measured, ② the line, ③ measuring, ④ the answer. */
export function HeightBar({ on, value, limit = 15000, answer }: { on: number; value: number; limit?: number; answer?: boolean }) {
  const lineY = 62
  const top = value ? Math.max(30, Math.min(170, lineY + (1 - value / limit) * 300)) : 172
  return <svg className="illo illo-height" viewBox="0 0 280 200" role="img" aria-label={`기준 ${amount(limit)}원 막대와 ${value ? amount(value) + '원' : '빈'} 막대를 비교하는 그림`}>
    <path d="M10 176 H270" stroke={ink} strokeWidth={2.4} />
    {/* ② the line on the pole */}
    <rect x="30" y="22" width="24" height="154" fill="#f4f8fd" stroke={ink} strokeWidth={2.4} />
    {[42, 82, 122, 162].map(y => <path key={y} d={`M30 ${y} h9`} stroke={ink} strokeWidth={1.6} />)}
    <path d={`M24 ${lineY} H200`} {...line(1, on)} strokeDasharray="7 5" />
    <text x="62" y={lineY - 8} fontSize={12} fontWeight={800} fill={ink}>기준 {amount(limit)}</text>
    {/* ① what is measured */}
    <g {...line(0, on)}><rect className="illo-grow" x="104" y={top} width="46" height={176 - top} rx="4" fill="#c9e2f7" /></g>
    {value > 0 && <text x="127" y={top + 20} textAnchor="middle" fontSize={11.5} fontWeight={800} fill={ink}>{amount(value)}</text>}
    <text x="127" y="194" textAnchor="middle" fontSize={11.5} fontWeight={800} fill={ink} fontFamily="ui-monospace, Menlo, monospace">total</text>
    {/* ③ measuring */}
    {value > 0 && <g {...line(2, on)} fill="none">
      <path d={`M160 ${top} V${lineY}`} />
      <path d={`M154 ${top} h12 M154 ${lineY} h12`} />
    </g>}
    <text x="170" y={(Math.min(top, 172) + lineY) / 2 + 5} fontSize={14} fontWeight={900} fill={on === 2 ? hot : ink} fontFamily="ui-monospace, Menlo, monospace">&gt;=</text>
    {/* ④ the answer */}
    <g {...line(3, on)}><rect x="204" y="118" width="66" height="34" rx="8" fill={answer === undefined ? '#fff' : answer ? '#dff4eb' : '#fdebe4'} /></g>
    <text x="237" y="140" textAnchor="middle" fontSize={15} fontWeight={900} fill={answer === undefined ? '#8799bb' : answer ? good : stop}>{answer === undefined ? '?' : answer ? 'True' : 'False'}</text>
    <Marker x={90} y={Math.min(top, 160) + 12} n={1} on={on === 0} />
    <Marker x={14} y={lineY} n={2} on={on === 1} />
    <Marker x={210} y={(Math.min(top, 172) + lineY) / 2} n={3} on={on === 2} />
    <Marker x={262} y={112} n={4} on={on === 3} />
  </svg>
}

/** = and ==: ① putting a value in the box, ② weighing two values on a scale, ③ which way the scale answers. */
export function BoxScale({ on, left, right, answer }: { on: number; left: string; right: string; answer?: boolean }) {
  const tilt = answer === false ? -7 : 0
  const pan = (x: number, value: string) => <g>
    <path d={`M${x} 50 L${x - 18} 84 M${x} 50 L${x + 18} 84`} fill="none" />
    <path d={`M${x - 24} 84 H${x + 24} q-24 14 -48 0 z`} fill="#f4f8fd" strokeLinejoin="round" />
    <rect x={x - 28} y="100" width="56" height="22" rx="6" fill="#fff" />
    <text x={x} y="115.5" textAnchor="middle" fontSize={12} fontWeight={800} fill={ink} stroke="none">{value}</text>
  </g>
  return <svg className="illo illo-scale" viewBox="0 0 300 214" role="img" aria-label={`상자 total에 값을 담고, 저울에 ${left}와 ${right}를 올려 비교하는 그림`}>
    {/* ① the box */}
    <g {...line(0, on)}>
      <rect x="10" y="104" width="88" height="66" rx="4" fill="#e3b873" />
      <polygon points="10,104 26,88 114,88 98,104" fill="#ecc98c" strokeLinejoin="round" />
      <polygon points="98,104 114,88 114,154 98,170" fill="#c9974f" strokeLinejoin="round" />
    </g>
    <rect x="20" y="116" width="68" height="24" rx="5" fill="#fff" stroke={ink} strokeWidth={1.8} />
    <text x="54" y="133" textAnchor="middle" fontSize={13} fontWeight={800} fill={ink} fontFamily="ui-monospace, Menlo, monospace">total</text>
    <text x="54" y="161" textAnchor="middle" fontSize={12} fontWeight={800} fill={ink}>{left}</text>
    <path d="M56 36 V76" {...line(0, on)} strokeDasharray="6 5" />
    <path d="M47 68 L56 82 L65 68" {...line(0, on)} fill="none" strokeLinejoin="round" />
    <text x="56" y="26" textAnchor="middle" fontSize={16} fontWeight={900} fill={on === 0 ? hot : ink} fontFamily="ui-monospace, Menlo, monospace">=</text>
    {/* ② the scale */}
    <path d="M210 44 V170 M180 172 H240" stroke={ink} strokeWidth={2.6} strokeLinecap="round" />
    <g transform={`rotate(${tilt} 210 50)`} {...line(1, on)}>
      <path d="M160 50 H260" />
      {pan(160, left)}
      {pan(260, right)}
    </g>
    <text x="210" y="32" textAnchor="middle" fontSize={16} fontWeight={900} fill={on === 1 ? hot : ink} fontFamily="ui-monospace, Menlo, monospace">==</text>
    {/* ③ the answer */}
    <g {...line(2, on)}><rect x="176" y="182" width="68" height="26" rx="7" fill={answer === undefined ? '#fff' : answer ? '#dff4eb' : '#fdebe4'} /></g>
    <text x="210" y="200" textAnchor="middle" fontSize={14} fontWeight={900} fill={answer === undefined ? '#8799bb' : answer ? good : stop}>{answer === undefined ? '?' : answer ? 'True' : 'False'}</text>
    <Marker x={12} y={84} n={1} on={on === 0} />
    <Marker x={240} y={24} n={2} on={on === 1} />
    <Marker x={258} y={195} n={3} on={on === 2} />
  </svg>
}

function Gate({ x, y, label, value, lit }: { x: number; y: number; label: string; value?: boolean; lit: boolean }) {
  return <g>
    <rect x={x - 30} y={y - 22} width="60" height="44" rx="8" fill="#fff" stroke={lit ? hot : ink} strokeWidth={lit ? 3.4 : 2.4} />
    <circle cx={x} cy={y - 6} r="7" fill="#e8edff" stroke={ink} strokeWidth={1.8} />
    <path d={`M${x - 11} ${y + 14} q11 -14 22 0`} fill="#e8edff" stroke={ink} strokeWidth={1.8} />
    <text x={x} y={y + 38} textAnchor="middle" fontSize={10.5} fontWeight={800} fill={ink}>{label}</text>
    {value !== undefined && <g className="illo-pop">
      <circle cx={x + 26} cy={y - 20} r="10" fill={value ? '#dff4eb' : '#fdebe4'} stroke={value ? good : stop} strokeWidth={2} />
      <text x={x + 26} y={y - 15.5} textAnchor="middle" fontSize={13} fontWeight={900} fill={value ? good : stop}>{value ? '✓' : '✕'}</text>
    </g>}
  </g>
}

/** and = two gatekeepers in a row, both must let you through. or = two doors side by side, one open door is enough. */
export function Gatekeepers({ kind, on, first, second, result, labels = ['식비인가?', '15,000원 이상?'] }: { kind: 'and' | 'or'; on: number; first?: boolean; second?: boolean; result?: boolean; labels?: readonly [string, string] }) {
  const door = <g {...line(2, on)}>
    <rect x="236" y="62" width="40" height="66" rx="4" fill={result === undefined ? '#f4f8fd' : result ? '#dff4eb' : '#fdebe4'} />
    <text x="256" y="100" textAnchor="middle" fontSize={11} fontWeight={900} fill={result === undefined ? '#8799bb' : result ? good : stop} stroke="none">{result === undefined ? '?' : result ? 'True' : 'False'}</text>
  </g>
  return <svg className="illo illo-gates" viewBox="0 0 290 180" role="img" aria-label={kind === 'and' ? '문지기 두 명을 차례로 모두 통과해야 하는 문 그림' : '문지기가 지키는 길 두 개 중 하나만 통과해도 되는 문 그림'}>
    {kind === 'and'
      ? <>
        <path d="M12 95 H236" stroke="#a5b6dd" strokeWidth={3} strokeDasharray="8 6" />
        <Gate x={72} y={95} label={labels[0]} value={first} lit={on === 0} />
        <Gate x={164} y={95} label={labels[1]} value={second} lit={on === 1} />
        <text x="118" y="60" textAnchor="middle" fontSize={14} fontWeight={900} fill={on === 2 ? hot : ink} fontFamily="ui-monospace, Menlo, monospace">and</text>
        <Marker x={46} y={66} n={1} on={on === 0} />
        <Marker x={138} y={66} n={2} on={on === 1} />
      </>
      : <>
        <path d="M12 95 H40 M40 95 C60 95 60 52 84 52 H200 C222 52 222 95 236 95 M40 95 C60 95 60 138 84 138 H200 C222 138 222 95 236 95" stroke="#a5b6dd" strokeWidth={3} strokeDasharray="8 6" fill="none" />
        <Gate x={140} y={48} label="" value={first} lit={on === 0} />
        <Gate x={140} y={134} label="" value={second} lit={on === 1} />
        <text x="140" y="22" textAnchor="middle" fontSize={10.5} fontWeight={800} fill={ink}>{labels[0]}</text>
        <text x="140" y="176" textAnchor="middle" fontSize={10.5} fontWeight={800} fill={ink}>{labels[1]}</text>
        <text x="40" y="84" textAnchor="middle" fontSize={14} fontWeight={900} fill={on === 2 ? hot : ink} fontFamily="ui-monospace, Menlo, monospace">or</text>
        <Marker x={96} y={30} n={1} on={on === 0} />
        <Marker x={96} y={116} n={2} on={on === 1} />
      </>}
    {door}
    <Marker x={276} y={54} n={3} on={on === 2} />
  </svg>
}

/** not = flipping a switch: ① the switch as it is, ② flipping it, ③ the new position. */
export function FlipSwitch({ on, value, flipped, name = 'is_refund' }: { on: number; value: boolean; flipped: boolean; name?: string }) {
  const shown = flipped ? !value : value
  return <svg className="illo illo-switch" viewBox="0 0 280 150" role="img" aria-label={`${value ? 'True' : 'False'} 스위치를 ${flipped ? '뒤집어 ' + (shown ? 'True' : 'False') + '가 된' : '뒤집기 전'} 그림`}>
    <g {...line(0, on)}><rect x="30" y="44" width="120" height="58" rx="29" fill={shown ? '#dff4eb' : '#fdebe4'} /></g>
    <circle className="illo-knob" cx={shown ? 121 : 59} cy="73" r="22" fill="#fff" stroke={ink} strokeWidth={2.4} />
    <text x="90" y="124" textAnchor="middle" fontSize={11.5} fontWeight={800} fill={ink} fontFamily="ui-monospace, Menlo, monospace">{name}</text>
    <text x="40" y="34" fontSize={11} fontWeight={800} fill={stop}>False</text>
    <text x="140" y="34" textAnchor="end" fontSize={11} fontWeight={800} fill={good}>True</text>
    {/* ② the flip */}
    <path d="M70 18 q20 -14 40 0" {...line(1, on)} fill="none" />
    <path d="M104 10 L111 19 L100 21" {...line(1, on)} fill="none" strokeLinejoin="round" />
    <text x="90" y="10" textAnchor="middle" fontSize={11} fontWeight={900} fill={on === 1 ? hot : ink} fontFamily="ui-monospace, Menlo, monospace">not</text>
    {/* ③ the result */}
    <path d="M160 73 H190" stroke="#a5b6dd" strokeWidth={2.4} strokeDasharray="6 5" />
    <g {...line(2, on)}><rect x="194" y="56" width="74" height="34" rx="8" fill={flipped ? (shown ? '#dff4eb' : '#fdebe4') : '#fff'} /></g>
    <text x="231" y="78" textAnchor="middle" fontSize={15} fontWeight={900} fill={flipped ? (shown ? good : stop) : '#8799bb'}>{flipped ? (shown ? 'True' : 'False') : '?'}</text>
    <Marker x={22} y={50} n={1} on={on === 0} />
    <Marker x={124} y={14} n={2} on={on === 1} />
    <Marker x={262} y={50} n={3} on={on === 2} />
  </svg>
}

/** in = looking inside a bag: ① the bag is the string, ② the thing to find, ③ looking inside, ④ the answer. */
export function Bag({ on, find, inside, answer }: { on: number; find: string; inside: string; answer?: boolean }) {
  return <svg className="illo illo-bag" viewBox="0 0 296 190" role="img" aria-label={`${inside} 가방 안에서 ${find}를 찾는 그림`}>
    {/* ① the bag */}
    <path d="M70 70 q0 -40 40 -40 q40 0 40 40" fill="none" stroke={ink} strokeWidth={4} />
    <g {...line(0, on)}><path d="M36 70 H184 L172 176 H48 Z" fill="#cfe0f5" strokeLinejoin="round" /></g>
    <text x="110" y="96" textAnchor="middle" fontSize={12} fontWeight={800} fill={ink} fontFamily="ui-monospace, Menlo, monospace">shop_name</text>
    <rect x="54" y="108" width="112" height="34" rx="8" fill="#fff" stroke={ink} strokeWidth={1.8} />
    <text x="110" y="131" textAnchor="middle" fontSize={16} fontWeight={900} fill={ink}>{inside}</text>
    {/* ② the thing to find */}
    <g {...line(1, on)}><rect x="206" y="14" width="72" height="34" rx="8" fill="#fff1c2" /></g>
    <text x="242" y="36" textAnchor="middle" fontSize={15} fontWeight={900} fill={ink}>{find}</text>
    {/* ③ looking inside */}
    <g {...line(2, on)} fill="none">
      <circle cx="202" cy="112" r="18" fill="#ffffffaa" />
      <path d="M215 125 L228 138" strokeLinecap="round" strokeWidth={6} />
    </g>
    <text x="202" y="84" textAnchor="middle" fontSize={14} fontWeight={900} fill={on === 2 ? hot : ink} fontFamily="ui-monospace, Menlo, monospace">in</text>
    {/* ④ the answer */}
    <g {...line(3, on)}><rect x="214" y="148" width="68" height="30" rx="8" fill={answer === undefined ? '#fff' : answer ? '#dff4eb' : '#fdebe4'} /></g>
    <text x="248" y="168" textAnchor="middle" fontSize={14} fontWeight={900} fill={answer === undefined ? '#8799bb' : answer ? good : stop}>{answer === undefined ? '?' : answer ? 'True' : 'False'}</text>
    <Marker x={30} y={64} n={1} on={on === 0} />
    <Marker x={200} y={14} n={2} on={on === 1} />
    <Marker x={230} y={96} n={3} on={on === 2} />
    <Marker x={282} y={144} n={4} on={on === 3} />
  </svg>
}
