import { useRef, type ChangeEvent } from 'react'
import { ACCEPTED_EXTENSIONS } from '../utils/file'

export type ViewMode = 'split' | 'editor' | 'preview'

const VIEW_OPTIONS: ReadonlyArray<{ mode: ViewMode; label: string }> = [
  { mode: 'editor', label: 'Editor' },
  { mode: 'split', label: 'Split' },
  { mode: 'preview', label: 'Preview' },
]

interface ToolbarProps {
  viewMode: ViewMode
  onViewModeChange: (mode: ViewMode) => void
  onFileSelected: (file: File) => void
  onDownload: () => void
  onClear: () => void
  canDownload: boolean
}

export function Toolbar({
  viewMode,
  onViewModeChange,
  onFileSelected,
  onDownload,
  onClear,
  canDownload,
}: ToolbarProps) {
  const fileInput = useRef<HTMLInputElement>(null)

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) onFileSelected(file)
    // Reset so choosing the same file again still fires a change event.
    event.target.value = ''
  }

  return (
    <header className="toolbar">
      <h1 className="toolbar__title">
        <span aria-hidden="true" className="toolbar__logo">
          M↓
        </span>
        Markdown Notes
      </h1>

      <div className="segmented" role="group" aria-label="View mode">
        {VIEW_OPTIONS.map(({ mode, label }) => (
          <button
            key={mode}
            type="button"
            className="segmented__btn"
            aria-pressed={viewMode === mode}
            onClick={() => onViewModeChange(mode)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="toolbar__actions">
        <input
          ref={fileInput}
          type="file"
          accept={ACCEPTED_EXTENSIONS.join(',')}
          onChange={handleFileChange}
          hidden
        />
        <button type="button" className="btn" onClick={() => fileInput.current?.click()}>
          Open file
        </button>
        <button type="button" className="btn" onClick={onDownload} disabled={!canDownload}>
          Download .md
        </button>
        <button type="button" className="btn btn--danger" onClick={onClear} disabled={!canDownload}>
          Clear
        </button>
      </div>
    </header>
  )
}
