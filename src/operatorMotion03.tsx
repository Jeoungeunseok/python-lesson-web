import type { CSSProperties, ReactNode } from 'react'

export type Point = readonly [number, number]

/** Coordinates are percentages of a fixed scene box, so the motion scales with FitScene.
    A token with `from` travels once when it mounts; give it a new key to play the move again. */
export function MotionToken({ from, to, children, className = '', delay = 0 }: {
  from?: Point; to: Point; children?: ReactNode; className?: string; delay?: number
}) {
  const style = {
    left: `${to[0]}%`,
    top: `${to[1]}%`,
    '--motion-from-x': `${(from ?? to)[0]}%`,
    '--motion-from-y': `${(from ?? to)[1]}%`,
    '--motion-delay': `${delay}ms`,
  } as CSSProperties
  return <span className={`operator-token ${className}`} data-moving={Boolean(from)} style={style} aria-hidden="true">{children}</span>
}

/** Keeps the output lines' space while they are hidden, so the cell does not grow as the steps go on. */
export function shownLines(lines: readonly string[] | undefined, shown: number) {
  return (lines ?? []).map((line, index) => index < shown ? line : ' ')
}
