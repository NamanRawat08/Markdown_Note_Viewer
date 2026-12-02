export const ACCEPTED_EXTENSIONS = ['.md', '.markdown', '.txt'] as const

export function isAcceptedFile(file: File): boolean {
  const name = file.name.toLowerCase()
  return ACCEPTED_EXTENSIONS.some((ext) => name.endsWith(ext))
}

/** Turn any filename into a sensible `.md` download name. */
export function toMarkdownFilename(name: string): string {
  const base = name.trim().replace(/\.(md|markdown|txt)$/i, '') || 'note'
  return `${base}.md`
}

/** Save `text` to the user's machine as a Markdown file. */
export function downloadText(text: string, filename: string): void {
  const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
