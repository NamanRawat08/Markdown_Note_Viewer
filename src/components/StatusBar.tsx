import { useMemo } from 'react'
import { countText } from '../utils/markdown'

interface StatusBarProps {
  text: string
  filename: string
  message: string | null
}

const format = (n: number, unit: string) => `${n.toLocaleString()} ${unit}${n === 1 ? '' : 's'}`

export function StatusBar({ text, filename, message }: StatusBarProps) {
  const { words, characters } = useMemo(() => countText(text), [text])

  return (
    <footer className="statusbar">
      <span className="statusbar__file" title={filename}>
        {filename}
      </span>
      <span className="statusbar__message" role="status" aria-live="polite">
        {message}
      </span>
      <span className="statusbar__counts">
        {format(words, 'word')} · {format(characters, 'character')}
      </span>
    </footer>
  )
}
