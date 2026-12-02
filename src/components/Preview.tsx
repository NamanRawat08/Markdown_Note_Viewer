import { useMemo } from 'react'
import { renderMarkdown } from '../utils/markdown'

interface PreviewProps {
  markdown: string
}

export function Preview({ markdown }: PreviewProps) {
  // renderMarkdown sanitizes with DOMPurify, so the HTML is safe to inject.
  const html = useMemo(() => renderMarkdown(markdown), [markdown])

  return (
    <section className="pane pane--preview" aria-label="Rendered preview">
      <header className="pane__header">Preview</header>
      <div className="preview-scroll">
        {html.trim() === '' ? (
          <p className="preview-empty">Nothing to preview yet. Start typing, paste, or open a file.</p>
        ) : (
          <article className="markdown-body" dangerouslySetInnerHTML={{ __html: html }} />
        )}
      </div>
    </section>
  )
}
