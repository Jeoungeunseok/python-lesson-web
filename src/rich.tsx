import type { ReactNode } from 'react'

/* Lesson text with code marked inline (short code stays on one line): `code` becomes inline code (commands, file names, menu names),
   and ``command`` becomes its own code line so a command can be read and copied as typed. */
export function Rich({ text }: { text: string }): ReactNode {
  const parts = text.split(/(``[^`]+``|`[^`]+`)/g).filter(Boolean)
  if (parts.length === 1 && !text.includes('`')) return text
  return <>{parts.map((part, index) => part.startsWith('``')
    ? <code key={index} className="code-line-block">{part.slice(2, -2)}</code>
    : part.startsWith('`')
      ? <code key={index} className={'inline-code' + (part.length <= 26 ? ' keep' : '')}>{part.slice(1, -1)}</code>
      : part)}</>
}
