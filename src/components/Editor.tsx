import type { ChangeEvent, KeyboardEvent } from 'react'

interface EditorProps {
  value: string
  onChange: (value: string) => void
}

export function Editor({ value, onChange }: EditorProps) {
  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => onChange(event.target.value)

  // Insert two spaces on Tab instead of moving focus away from the editor.
  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Tab' || event.shiftKey) return
    event.preventDefault()
    const el = event.currentTarget
    const { selectionStart, selectionEnd } = el
    const next = `${value.slice(0, selectionStart)}  ${value.slice(selectionEnd)}`
    onChange(next)
    requestAnimationFrame(() => {
      el.selectionStart = el.selectionEnd = selectionStart + 2
    })
  }

  return (
    <section className="pane pane--editor" aria-label="Markdown editor">
      <header className="pane__header">Markdown</header>
      <textarea
        className="editor"
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder="Paste or type Markdown here…"
        spellCheck={false}
        aria-label="Markdown source"
      />
    </section>
  )
}
