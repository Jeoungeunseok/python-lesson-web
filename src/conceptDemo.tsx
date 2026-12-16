import { useContext, useEffect, type ReactNode } from 'react'
import { ProbeContext, useBeat } from './flow'
import { Rich } from './rich'

/* Concept demo shared by lectures 03, 12 and 13 (moved out of matplotlib12.tsx on 2026-12-16 so
   lecture 03 does not load the chart code): the definition, then a picture that plays once,
   beat by beat, with a one-line caption. */

export type Concept = { title: string; definition: string; guide: string; takeaway: string; captions: readonly string[]; picture: (beat: number) => ReactNode }

/** Inside FitScene's probe mode every beat gets its own hidden copy, so the zoom is set once for
    the biggest beat and the title and definition keep their size while the picture plays. */
export function ConceptDemo({ concept }: { concept: Concept }) {
  const count = concept.captions.length
  const probe = useContext(ProbeContext)
  const [played, stage] = useBeat(count, 1700, 'once')
  const beat = probe?.ghost != null ? Math.min(probe.ghost, count - 1) : played
  useEffect(() => { if (probe && probe.ghost == null) probe.report(count) }, [probe, count])
  return <section className="numpy-concept-scene mpl-concept" aria-label={concept.title + ' 개념 시연'}>
    <h2>{concept.title}</h2>
    <p><Rich text={concept.definition} /></p>
    <div className="numpy-concept-diagram" ref={stage}>
      {concept.picture(beat)}
      <p className="numpy-concept-caption" aria-live="polite">{concept.captions[beat]}</p>
    </div>
  </section>
}

