import { IsoScene, type BlockSpec, type SceneSpec } from './iso'

const keys = [
  ['A', -0.75, 0.75],
  ['S', 0, 0],
  ['D', 0.75, -0.75],
  ['W', -1.4, -0.85],
] as const

function keyboardScene(): SceneSpec {
  const keyBlocks: BlockSpec[] = keys.map(([label, x, y]) => ({
    id: label, x, y, z: 0.35, w: 0.9, d: 0.9, h: 0.45, tone: 'slate', label,
  }))
  return { blocks: [
    { id: 'keyboard', kind: 'tray', x: 0, y: 0, w: 3.2, d: 3.2, tone: 'slate' },
    ...keyBlocks,
  ] }
}

function PracticeRange({ newGame = false }: { newGame?: boolean }) {
  const targetY = newGame ? 47 : 64
  return <svg className="fps-range" data-new-game={newGame} viewBox="0 0 240 140" aria-hidden="true">
    <rect width="240" height="140" rx="10" className="fps-backdrop" />
    {newGame
      ? <path className="fps-scenery" d="M1 93V28h52v31h43v20h36v14zm144 0V19h79v74z" />
      : <path className="fps-scenery" d="M1 93V55h23V43h42v24h35v26zm93 0V77h19V55h35v38z" />}
    <path className="fps-floor" d="M1 93h238v36a10 10 0 0 1-10 10H11a10 10 0 0 1-10-10z" />
    <path className="fps-floor-lines" d="M1 113h238M130 94l-19 45m50-45 18 45" />
    <path className="fps-plinth" d={newGame ? 'M160 108V69h55v39z' : 'M162 108V91h51v17z'} />
    <ellipse cx="63" cy="115" rx="23" ry="5" fill="#152441" opacity=".13" />
    <path d="M59 94l-8 16h-8m23-17 10 17h10" fill="none" stroke="#152441" strokeWidth="7" strokeLinecap="round" />
    <path d="M47 94v-9a12 12 0 0 1 24 0l2 9z" fill="var(--fps-player)" stroke="#152441" strokeWidth="2.5" strokeLinejoin="round" />
    <g className="fps-player-shot">
      <circle cx="63" cy="62" r="12" fill="var(--fps-player)" stroke="#152441" strokeWidth="2.5" />
      <path d="M62 60h11v6h-11z" fill="#152441" />
      <path d="M60 82l16-5 9-10" fill="none" stroke="#152441" strokeWidth="8" strokeLinecap="round" />
      <path d="M78 69h-3v-7h26l5 4-5 4H86l-4 7h-5z" fill="#dce9ff" stroke="#152441" strokeWidth="2.5" strokeLinejoin="round" />
      <path className="fps-burst" d="m108 66 8-4m-7 5 10 1m-11 0 7 5" fill="none" stroke="#984b00" strokeWidth="2.5" strokeLinecap="round" />
    </g>
    <g transform={`translate(188 ${targetY})`}>
      <circle r="15" fill="#fff" stroke="#152441" strokeWidth="2" />
      <circle r="8" fill="none" stroke="#b45523" strokeWidth="3" />
      <circle className="fps-hit" r="20" fill="none" stroke="#984b00" strokeWidth="3" />
      <g className="fps-reticle" fill="none" strokeWidth="2.5">
        <circle r="10" />
        <path d="M-17 0h10m14 0h10M0-17v10m0 14v10" />
      </g>
    </g>
  </svg>
}

export function FpsAnalogy() {
  return <div className="fps-analogy">
    <figure className="fps-card fps-controls">
      <figcaption><strong>같은 조작</strong><span>WASD로 이동 · 마우스로 조준</span></figcaption>
      <div className="fps-inputs">
        <IsoScene build={keyboardScene} step={0} steps={1} label="WASD 키보드" />
        <svg viewBox="0 0 84 100" aria-hidden="true">
          <path d="M14 86h55m-6-6 6 6-6 6" fill="none" stroke="#425774" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <g className="fps-mouse-slide">
            <rect x="26" y="16" width="40" height="58" rx="18" fill="#fff" stroke="#152441" strokeWidth="3" />
            <path d="M27 38h38m-19-21v21" fill="none" stroke="#152441" strokeWidth="2.5" />
            <path className="fps-mouse-click" d="M30 35v-4a14 14 0 0 1 13-12v16z" fill="#95aafa" />
            <path d="M46 24v6" stroke="#152441" strokeWidth="4" strokeLinecap="round" />
          </g>
        </svg>
      </div>
    </figure>
    <figure className="fps-card">
      <figcaption><strong>익숙한 FPS</strong><span>익숙한 맵에서 바로 조준</span></figcaption>
      <PracticeRange />
    </figure>
    <figure className="fps-card">
      <figcaption><strong>새 FPS</strong><span>조작은 그대로, 맵과 규칙은 새로</span></figcaption>
      <PracticeRange newGame />
    </figure>
  </div>
}
