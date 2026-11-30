import { useState, type ReactNode } from 'react'

/* Lesson text with **bold** and code marked inline (short code stays on one line): `code` becomes inline code (commands, file names, menu names),
   and ``command`` becomes its own code line so a command can be read and copied as typed. */
export function Rich({ text }: { text: string }): ReactNode {
  const parts = text.split(/(``[^`]+``|`[^`]+`|\*\*[^*]+\*\*)/g).filter(Boolean)
  if (parts.length === 1 && !/[`*]/.test(text)) return text
  return <>{parts.map((part, index) => part.startsWith('**')
    ? <strong key={index}>{part.slice(2, -2)}</strong>
    : part.startsWith('``')
    ? <CommandLine key={index} command={part.slice(2, -2)} />
    : part.startsWith('`')
      ? <code key={index} className={'inline-code' + (part.length <= 26 ? ' keep' : '')}>{part.slice(1, -1)}</code>
      : part)}</>
}

/* A command to type as is, with a copy button. */
function CommandLine({ command }: { command: string }) {
  const [copied, setCopied] = useState(false)
  function copy() {
    navigator.clipboard?.writeText(command).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    }, () => undefined)
  }
  return <span className="command-line">
    <code className="code-line-block">{command}</code>
    <button type="button" className="copy-button" onClick={copy} aria-label={command + ' 복사'}>{copied ? '복사됨' : '복사'}</button>
  </span>
}
