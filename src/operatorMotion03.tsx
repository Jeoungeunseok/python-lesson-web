import type { CSSProperties, ReactNode } from 'react'
import type { TraceFrame } from './operators03'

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

/** The value before an operation, the operation, and the value after. Each press of the step
    button plays the move once: the start value enters the operation box, then the result leaves it.
    Before the first press the first start value waits at the left. */
export function TracePicture({ frame, played, failed = false, run }: {
  frame: TraceFrame; played: boolean; failed?: boolean; run: number
}) {
  const [input, operation, output] = frame
  const description = played ? `${input}, ${operation}, ${failed ? '실행 중단' : output}` : `${input}, ${operation}`
  return <div className="trace-picture" role="img" aria-label={description} data-played={played} data-failed={failed && played}>
    <div className="trace-places" aria-hidden="true">
      <span>시작 값</span><strong>{operation}</strong><span>{failed ? '실행 중단' : '결과'}</span>
    </div>
    {!played && <MotionToken to={[17, 36]}>{input}</MotionToken>}
    {played && <MotionToken key={`in-${run}`} from={[17, 36]} to={[50, 36]} className="trace-enter">{input}</MotionToken>}
    {played && !failed && <MotionToken key={`out-${run}`} from={[50, 36]} to={[83, 36]} delay={560} className="operator-result-token">{output}</MotionToken>}
    {played && failed && <MotionToken key={`stop-${run}`} to={[50, 36]} delay={560} className="operator-stop-token trace-stop">{output}</MotionToken>}
  </div>
}

/** Keeps the output lines' space while they are hidden, so the cell does not grow as the steps go on. */
export function shownLines(lines: readonly string[] | undefined, shown: number) {
  return (lines ?? []).map((line, index) => index < shown ? line : ' ')
}
