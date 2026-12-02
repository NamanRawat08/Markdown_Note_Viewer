import { useCallback, useEffect, useState } from 'react'
import { Editor } from './components/Editor'
import { Preview } from './components/Preview'
import { StatusBar } from './components/StatusBar'
import { Toolbar, type ViewMode } from './components/Toolbar'
import { useDebouncedValue } from './hooks/useDebouncedValue'
import { isString, useLocalStorage } from './hooks/useLocalStorage'
import { SAMPLE_DOCUMENT } from './sampleDocument'
import { downloadText, isAcceptedFile, toMarkdownFilename } from './utils/file'

const PREVIEW_DEBOUNCE_MS = 150
const MESSAGE_TIMEOUT_MS = 3000
const DEFAULT_FILENAME = 'note.md'

const isViewMode = (value: unknown): value is ViewMode =>
  value === 'split' || value === 'editor' || value === 'preview'

export default function App() {
  const [content, setContent] = useLocalStorage('mdnotes:content', SAMPLE_DOCUMENT, isString)
  const [filename, setFilename] = useLocalStorage('mdnotes:filename', DEFAULT_FILENAME, isString)
  const [viewMode, setViewMode] = useLocalStorage<ViewMode>('mdnotes:view', 'split', isViewMode)
  const [message, setMessage] = useState<string | null>(null)

  const previewSource = useDebouncedValue(content, PREVIEW_DEBOUNCE_MS)

  useEffect(() => {
    if (message === null) return
    const timer = window.setTimeout(() => setMessage(null), MESSAGE_TIMEOUT_MS)
    return () => window.clearTimeout(timer)
  }, [message])

  const handleFileSelected = useCallback(
    async (file: File) => {
      if (!isAcceptedFile(file)) {
        setMessage(`“${file.name}” isn't a .md or .txt file.`)
        return
      }
      try {
        setContent(await file.text())
        setFilename(toMarkdownFilename(file.name))
        setMessage(`Loaded ${file.name}`)
      } catch {
        setMessage(`Couldn't read ${file.name}.`)
      }
    },
    [setContent, setFilename],
  )

  const handleDownload = useCallback(() => {
    downloadText(content, filename)
    setMessage(`Downloaded ${filename}`)
  }, [content, filename])

  const handleClear = useCallback(() => {
    if (!window.confirm('Clear the current note? This cannot be undone.')) return
    setContent('')
    setFilename(DEFAULT_FILENAME)
    setMessage('Note cleared')
  }, [setContent, setFilename])

  return (
    <div className="app">
      <Toolbar
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onFileSelected={(file) => void handleFileSelected(file)}
        onDownload={handleDownload}
        onClear={handleClear}
        canDownload={content.length > 0}
      />
      <main className={`workspace workspace--${viewMode}`}>
        {viewMode !== 'preview' && <Editor value={content} onChange={setContent} />}
        {viewMode !== 'editor' && <Preview markdown={previewSource} />}
      </main>
      <StatusBar text={content} filename={filename} message={message} />
    </div>
  )
}
