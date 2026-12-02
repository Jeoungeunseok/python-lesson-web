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

/** Splits explanation text into sentences so each one starts on its own line (lecture owner request,
    2026-12-02). Only text outside `code` and ``commands`` is split, after a sentence that ends in
    Korean or a closing mark followed by . ? or !, so `df.drop` and 0.5 stay whole. */
export function sentences(text: string): string[] {
  const out: string[] = []
  let current = ''
  let code = false
  let bold = false
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i]
    if (!code && text.startsWith('``', i)) {
      const close = text.indexOf('``', i + 2)
      const stop = close < 0 ? text.length : close + 2
      current += text.slice(i, stop); i = stop - 1; continue
    }
    if (ch === '`') { code = !code; current += ch; continue }
    if (!code && text.startsWith('**', i)) { bold = !bold; current += '**'; i += 1; continue }
    if (!code && !bold && /\s/.test(ch)) {
      const end = current.replace(/\*\*$/, '')
      const last = end.slice(-1)
      if ((last === '?' || last === '!') || (last === '.' && /[가-힣)”’"'%]/.test(end.slice(-2, -1)))) {
        out.push(current.trim()); current = ''; continue
      }
    }
    current += ch
  }
  if (current.trim()) out.push(current.trim())
  return out
}

/** A paragraph of explanation with one sentence per line. */
export function RichLines({ text }: { text: string }): ReactNode {
  return <>{sentences(text).map((sentence, index) => <span key={index} className="rich-sentence"><Rich text={sentence} /></span>)}</>
}

