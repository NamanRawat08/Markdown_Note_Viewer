# Markdown Notes

A small, fast Markdown note viewer. Paste or upload Markdown on the left and see it rendered live, GitHub-README style, on the right. Everything runs in the browser, with no backend.

![Screenshot of Markdown Notes](docs/screenshot.png)

> _Screenshot placeholder: add an image at `docs/screenshot.png`._

## Features

- **Live side-by-side preview**: the preview updates as you type, debounced by 150 ms.
- **Paste or upload**: type or paste into the editor, or open a `.md` / `.txt` file.
- **GitHub-flavoured Markdown**: headings, bold, italics, links, inline code, fenced code blocks, ordered and unordered lists, blockquotes, tables and images.
- **Safe rendering**: all HTML goes through [DOMPurify](https://github.com/cure53/DOMPurify), so `<script>` tags, inline event handlers (`onclick`, `onerror`, …), `javascript:` URLs and embeds such as `<iframe>` are removed.
- **Auto-save**: the current note, its filename and your view mode are kept in `localStorage`, so they survive a reload.
- **Download .md**: save the current note as a Markdown file.
- **Clear**: start over, with a confirmation prompt first.
- **View modes**: side-by-side, editor-only or preview-only.
- **Word and character count** in the footer.
- **Dark mode** that follows your system setting.
- **Responsive**: the panes stack vertically on screens narrower than 768 px.

## Tech stack

- [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/), built with [Vite](https://vite.dev/)
- [marked](https://marked.js.org/) for Markdown parsing
- [DOMPurify](https://github.com/cure53/DOMPurify) for HTML sanitization
- [Vitest](https://vitest.dev/) + jsdom for unit tests
- Plain CSS, with no UI framework

## Getting started

Requires Node.js 20 or newer.

```bash
git clone https://github.com/NamanRawat08/Markdown_Note_Viewer.git
cd Markdown_Note_Viewer
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

### Project inside iCloud Drive (macOS)

If the project lives in an iCloud-synced folder such as Desktop or Documents, iCloud can offload files in `node_modules`, and tests and the dev server then hang while they wait for downloads. iCloud skips anything whose name ends in `.nosync`, so keep the packages there and link to them:

```bash
mv node_modules node_modules.nosync && ln -s node_modules.nosync node_modules
```

`vite.config.ts` sets `resolve.preserveSymlinks: true` so Vite works through the link. `npm ci` replaces the link with a real folder, so run the command above again after using it.

## Scripts

| Command              | What it does                              |
| -------------------- | ----------------------------------------- |
| `npm run dev`        | Start the dev server with hot reload      |
| `npm test`           | Run the unit tests once                   |
| `npm run test:watch` | Run the tests in watch mode               |
| `npm run typecheck`  | Type-check the project                    |
| `npm run build`      | Type-check and build for production       |
| `npm run preview`    | Serve the production build locally        |
| `npm run lint`       | Lint with oxlint                          |

## Project structure

```
src/
├── components/
│   ├── Editor.tsx          # Markdown textarea
│   ├── Preview.tsx         # Rendered, sanitized HTML
│   ├── StatusBar.tsx       # Filename, messages, word/character count
│   └── Toolbar.tsx         # View toggle, open, download, clear
├── hooks/
│   ├── useDebouncedValue.ts
│   └── useLocalStorage.ts
├── styles/
│   ├── index.css           # App layout, theme tokens, dark mode
│   └── markdown.css        # GitHub-style preview typography
├── utils/
│   ├── file.ts             # File type checks and download helper
│   ├── markdown.ts         # Parsing + sanitizing (no UI code)
│   └── markdown.test.ts    # Rendering and sanitization tests
├── sampleDocument.ts       # Note shown on first visit
├── App.tsx
└── main.tsx
```

## Security

Rendering happens in `src/utils/markdown.ts`: `marked` turns Markdown into HTML, then DOMPurify sanitizes it before React inserts it into the page. The tests in `markdown.test.ts` check that scripts, event handlers, `javascript:` links, iframes and styles never reach the output.
