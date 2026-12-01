import { useState, type ReactNode } from 'react'
import { Icon } from './icons'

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

/* A command to type as is, with a copy button. It wraps only between words, never inside `--version`. */
function CommandLine({ command }: { command: string }) {
  const [copied, setCopied] = useState(false)
  function copy() {
    navigator.clipboard?.writeText(command).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    }, () => undefined)
  }
  return <span className="command-line">
    <code className="code-line-block">{command.split('\n').map((line, row) => <span key={row}>{row > 0 && '\n'}{line.split(' ').map((word, index) =>
      <span key={index}>{index > 0 && ' '}<span className="cmd-word">{word}</span></span>)}</span>)}</code>
    <button type="button" className="copy-button" onClick={copy} aria-label={copied ? '복사됨' : command + ' 복사'} title={copied ? '복사됨' : '복사'}><Icon name={copied ? 'check' : 'copy'} size={15} /></button>
  </span>
}

/** Copies any text, such as a finished prompt, and confirms for a moment. */
export function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false)
  function copy() {
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    }, () => undefined)
  }
  return <button type="button" className="quiet copy-text" onClick={copy}><Icon name={copied ? 'check' : 'copy'} size={15} />{copied ? '복사했어요' : label}</button>
}
