import DOMPurify from 'dompurify'
import { Marked } from 'marked'

/**
 * Markdown parsing and sanitization, kept free of any UI code.
 *
 * `marked` turns Markdown (GitHub-flavoured) into HTML; DOMPurify then strips
 * anything executable: <script>, inline event handlers (onclick, onerror, ...),
 * `javascript:` URLs, and embedding tags such as <iframe>.
 */

const parser = new Marked({ gfm: true, breaks: false })

const FORBIDDEN_TAGS = ['style', 'iframe', 'object', 'embed', 'form', 'button', 'textarea', 'select']

let hooksInstalled = false

function installHooks(): void {
  if (hooksInstalled) return
  hooksInstalled = true
  // Open links in a new tab, without giving the new page access to this one.
  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (node instanceof Element && node.tagName === 'A' && node.hasAttribute('href')) {
      const href = node.getAttribute('href') ?? ''
      if (!href.startsWith('#')) {
        node.setAttribute('target', '_blank')
        node.setAttribute('rel', 'noopener noreferrer')
      }
    }
  })
}

/** Parse Markdown into raw (unsanitized) HTML. */
export function parseMarkdown(markdown: string): string {
  return parser.parse(markdown, { async: false })
}

/** Remove scripts, event handlers and other executable content from HTML. */
export function sanitizeHtml(html: string): string {
  installHooks()
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: FORBIDDEN_TAGS,
    ADD_ATTR: ['target'],
  })
}

/** Parse Markdown and return HTML that is safe to inject into the page. */
export function renderMarkdown(markdown: string): string {
  return sanitizeHtml(parseMarkdown(markdown))
}

export interface TextStats {
  words: number
  characters: number
}

/** Count words and characters in the raw Markdown source. */
export function countText(text: string): TextStats {
  const trimmed = text.trim()
  return {
    words: trimmed === '' ? 0 : trimmed.split(/\s+/).length,
    characters: text.length,
  }
}
