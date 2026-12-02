import type { ReactNode } from 'react'

/* Moving egg trays for lecture 12 part 12-1 (NumPy), the counterpart of the pandas moving tables.
   Every egg keeps its id, so when a scene moves it to a new place (reshape, a sieve, a result tray)
   the browser slides it there instead of redrawing it. Positions are in egg units. */

export const U = 48
const PAD = 10
const LABEL = 24

export type EggTone = 'mark' | 'hit' | 'dim' | 'empty' | 'out' | 'new' | 'list'
export type Egg = { id: string; x: number; y: number; value: ReactNode; tone?: EggTone; delay?: number }
export type TrayBox = { id: string; x: number; y: number; w: number; h: number; label?: ReactNode; tone?: 'warn' | 'result' | 'ghost' | 'list' }
export type Token = { id: string; x: number; y: number; text: ReactNode; tone?: 'op' | 'true' | 'false'; gone?: boolean; delay?: number }

export function EggStage({ trays, eggs, tokens = [], w, h, label, unit = U, eggWidth }: { trays: TrayBox[]; eggs: Egg[]; tokens?: Token[]; w: number; h: number; label: string; /** Egg pitch in px (egg = unit − 8). */ unit?: number; /** Egg width when values are long (six-digit months). */ eggWidth?: number }) {
  const px = (value: number) => PAD + value * unit
  const py = (value: number) => LABEL + value * unit
  return <div className="egg-stage" role="img" aria-label={label} style={{ width: PAD * 2 + w * unit, height: LABEL + h * unit + PAD, ['--egg' as string]: `${unit - 8}px`, ['--egg-w' as string]: `${eggWidth ?? unit - 8}px` }} data-small={unit < U || undefined}>
    {trays.map(tray => <div key={tray.id} className="es-tray" data-tone={tray.tone}
      style={{ left: px(tray.x) - 6, top: py(tray.y) - 6, width: tray.w * unit + 4, height: tray.h * unit + 4 }}>
      {tray.label && <span className="es-tray-label">{tray.label}</span>}
    </div>)}
    {eggs.map(egg => <span key={egg.id} className="es-egg" data-tone={egg.tone} data-long={typeof egg.value === 'string' && egg.value.length >= 5}
      style={{ left: px(egg.x), top: py(egg.y), transitionDelay: egg.delay ? `${egg.delay}ms` : undefined }}>{egg.value}</span>)}
    {tokens.map(token => <span key={token.id} className="es-token" data-tone={token.tone ?? 'op'} data-gone={token.gone}
      style={{ left: px(token.x) + (unit - 8) / 2, top: py(token.y) + (unit - 8) / 2, transitionDelay: token.delay ? `${token.delay}ms` : undefined }}>{token.text}</span>)}
  </div>
}

/** Places values row by row (the order NumPy keeps when it reshapes). */
export const lay = (values: readonly ReactNode[], x: number, y: number, cols: number, ids?: readonly string[]) =>
  values.map((value, index) => ({ id: ids?.[index] ?? String(index), value, x: x + (index % cols), y: y + Math.floor(index / cols) }))
