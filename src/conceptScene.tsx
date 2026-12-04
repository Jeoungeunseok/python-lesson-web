import { Fragment } from 'react'
import { Arrow, Card, FitScene, Flow, Note, useBeat } from './flow'
import type { IconName } from './icons'
import { Rich } from './rich'

export type Concept = {
  title: string
  definition: string
  takeaway: string
  parts: readonly { title: string; icon: IconName; example: string; caption: string }[]
}

function ConceptDemo({ concept }: { concept: Concept }) {
  const [beat, ref] = useBeat(concept.parts.length, 1250, 'once')
  return <FitScene>
    <div className="lesson-concept">
      <h2>{concept.title}</h2>
      <p><Rich text={concept.definition} /></p>
      <Flow beatRef={ref} label={concept.title + ' 개념 시연'}>
        {concept.parts.map(({ title, icon, example }, index) => <Fragment key={title}>
          {index > 0 && <Arrow on={beat === index} />}
          <Card title={title} icon={icon} tone={index === concept.parts.length - 1 ? 'teal' : 'blue'} on={index === beat}>
            <p data-ready={index <= beat}><Rich text={example} /></p>
          </Card>
        </Fragment>)}
      </Flow>
      <Note tone="info">{concept.parts[beat].caption}</Note>
    </div>
  </FitScene>
}

export function conceptIntro(concept: Concept) {
  return [{
    content: <ConceptDemo concept={concept} />,
    guide: { title: concept.title, paragraphs: [concept.definition], takeaway: concept.takeaway },
  }]
}
