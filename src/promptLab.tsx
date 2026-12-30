import { useContext, useEffect, useState, type ReactNode } from 'react'
import { Arrow, Card, Flow, ProbeContext } from './flow'
import { Icon } from './icons'
import { MetricRow } from './iso'
import { CopyButton } from './rich'

/* Asking AI, the way this course practises it (CLAUDE.md): start from a vague request, see what
   the AI had to decide on its own, then switch rules on one by one. Each rule adds a sentence to
   the prompt and removes one assumption. The answers are written in advance, so every class sees
   the same result; the finished prompt can be copied to try with a real AI. */
export type PromptRule = { id: string; label: string; sentence: string; assumption: string }
export type PromptAnswer = { text: ReactNode; detail?: ReactNode; verdict: string; tone: 'warn' | 'info' | 'good' }

export function PromptLab({ request, rules, attachment, answer, assumptionTitle = 'AI가 대신 정한 것', label, fullPrompt }: {
  request: string
  rules: readonly PromptRule[]
  attachment?: { name: string; lines: readonly string[] }
  answer: (on: ReadonlySet<string>) => PromptAnswer
  assumptionTitle?: string
  label: string
  /** Copied instead of the sentences on screen once every rule is on. */
  fullPrompt?: string
}) {
  const [picked0, setOn] = useState<ReadonlySet<string>>(new Set())
  /* Inside FitScene's probe mode two hidden copies hold the emptiest and the fullest prompt, so the
     zoom is set once and does not jump as rules are switched on. */
  const probe = useContext(ProbeContext)
  useEffect(() => { if (probe && probe.ghost == null) probe.report(2) }, [probe])
  const on: ReadonlySet<string> = probe?.ghost != null ? new Set(probe.ghost ? rules.map(rule => rule.id) : []) : picked0
  const toggle = (id: string) => setOn(current => {
    const next = new Set(current)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    return next
  })
  const picked = rules.filter(rule => on.has(rule.id))
  const open = rules.filter(rule => !on.has(rule.id))
  const reply = answer(on)
  const prompt = [request, ...picked.map(rule => rule.sentence)].join(' ')
  const copyText = fullPrompt && !open.length ? fullPrompt : prompt + (attachment ? '\n\n' + attachment.name + '\n' + attachment.lines.join('\n') : '')

  return <div className="prompt-lab">
    <MetricRow metrics={[
      { label: '켠 규칙', value: `${picked.length} / ${rules.length}`, icon: 'check', tone: picked.length === rules.length ? 'good' : undefined },
      { label: assumptionTitle, value: open.length ? `${open.length}개` : '없음', icon: 'alert', tone: open.length ? 'warn' : 'good' },
      { label: 'AI의 답', value: reply.verdict, icon: 'chat', tone: reply.tone },
    ]} />
    <Flow label={label}>
      <Card title="내 프롬프트" icon="user" tone="indigo" className="prompt-card">
        <div className="rule-switches" role="group" aria-label="프롬프트에 넣을 규칙">
          {rules.map(rule => <button key={rule.id} type="button" className="rule-chip" aria-pressed={on.has(rule.id)} onClick={() => toggle(rule.id)}>
            <Icon name={on.has(rule.id) ? 'check' : 'list'} size={14} />{rule.label}
          </button>)}
        </div>
        <p className="prompt-text">{request}{picked.map(rule => <mark key={rule.id}> {rule.sentence}</mark>)}</p>
        {attachment && <details className="prompt-attach"><summary><Icon name="file" size={14} />첨부 · {attachment.name}</summary><pre>{attachment.lines.join('\n')}</pre></details>}
        <CopyButton text={copyText} label="완성한 프롬프트 복사" />
      </Card>
      <Arrow on tone="person" label="요청" />
      <Card title="AI의 답" icon="chip" tone="teal" className="answer-card">
        <div className="answer-body" key={[...on].sort().join()}>
          <div className="answer-text">{reply.text}</div>
          {reply.detail}
        </div>
        {open.length > 0 && <div className="assumptions">
          <strong><Icon name="alert" size={14} />{assumptionTitle}</strong>
          <ul>{open.map(rule => <li key={rule.id}>{rule.assumption}</li>)}</ul>
        </div>}
      </Card>
    </Flow>
  </div>
}
