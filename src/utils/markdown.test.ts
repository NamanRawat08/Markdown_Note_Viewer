import { describe, expect, it } from 'vitest'
import { countText, parseMarkdown, renderMarkdown, sanitizeHtml } from './markdown'

describe('renderMarkdown: rendering', () => {
  it('renders headings of every level', () => {
    const html = renderMarkdown('# One\n\n## Two\n\n###### Six')
    expect(html).toContain('<h1>One</h1>')
    expect(html).toContain('<h2>Two</h2>')
    expect(html).toContain('<h6>Six</h6>')
  })

  it('renders bold, italics and inline code', () => {
    const html = renderMarkdown('**bold** _italic_ `code`')
    expect(html).toContain('<strong>bold</strong>')
    expect(html).toContain('<em>italic</em>')
    expect(html).toContain('<code>code</code>')
  })

  it('renders links that open safely in a new tab', () => {
    const html = renderMarkdown('[Example](https://example.com)')
    expect(html).toContain('href="https://example.com"')
    expect(html).toContain('target="_blank"')
    expect(html).toContain('rel="noopener noreferrer"')
  })

  it('keeps in-page anchor links in the same tab', () => {
    const html = renderMarkdown('[Top](#top)')
    expect(html).toContain('href="#top"')
    expect(html).not.toContain('target=')
  })

  it('renders fenced code blocks with a language class and escapes their content', () => {
    const html = renderMarkdown('```ts\nconst a = 1 < 2\n```')
    expect(html).toContain('<pre><code class="language-ts">')
    expect(html).toContain('const a = 1 &lt; 2')
  })

  it('renders ordered and unordered lists', () => {
    const html = renderMarkdown('- a\n- b\n\n1. one\n2. two')
    expect(html).toMatch(/<ul>\s*<li>a<\/li>\s*<li>b<\/li>\s*<\/ul>/)
    expect(html).toMatch(/<ol>\s*<li>one<\/li>\s*<li>two<\/li>\s*<\/ol>/)
  })

  it('renders blockquotes', () => {
    const html = renderMarkdown('> quoted')
    expect(html).toMatch(/<blockquote>\s*<p>quoted<\/p>\s*<\/blockquote>/)
  })

  it('renders GFM tables', () => {
    const html = renderMarkdown('| A | B |\n|---|---|\n| 1 | 2 |')
    expect(html).toContain('<table>')
    expect(html).toContain('<th>A</th>')
    expect(html).toContain('<td>2</td>')
  })

  it('renders images', () => {
    const html = renderMarkdown('![alt text](https://example.com/cat.png)')
    expect(html).toContain('<img')
    expect(html).toContain('src="https://example.com/cat.png"')
    expect(html).toContain('alt="alt text"')
  })

  it('returns an empty string for empty input', () => {
    expect(renderMarkdown('')).toBe('')
  })
})

describe('renderMarkdown: sanitization', () => {
  it('removes <script> tags and their content', () => {
    const html = renderMarkdown('Hello\n\n<script>alert("xss")</script>')
    expect(html).not.toContain('<script')
    expect(html).not.toContain('alert(')
    expect(html).toContain('Hello')
  })

  it('removes inline event handlers', () => {
    const html = renderMarkdown('<img src="x.png" onerror="alert(1)">\n\n<div onclick="alert(2)">hi</div>')
    expect(html).not.toMatch(/onerror|onclick/i)
    expect(html).toContain('hi')
  })

  it('removes javascript: URLs from Markdown links', () => {
    const html = renderMarkdown('[click](javascript:alert(1))')
    expect(html).not.toContain('javascript:')
  })

  it('removes javascript: URLs from raw HTML links', () => {
    const html = renderMarkdown('<a href="javascript:alert(1)">x</a>')
    expect(html).not.toContain('javascript:')
  })

  it('removes iframes, styles and SVG script payloads', () => {
    const html = renderMarkdown(
      '<iframe src="https://evil.example"></iframe>\n\n<style>body{display:none}</style>\n\n<svg><script>alert(1)</script></svg>',
    )
    expect(html).not.toMatch(/<iframe|<style|<script/i)
  })

  it('keeps harmless raw HTML', () => {
    const html = renderMarkdown('<details><summary>More</summary>Body</details>')
    expect(html).toContain('<details>')
    expect(html).toContain('<summary>More</summary>')
  })

  it('leaves escaped script text in code blocks as inert text', () => {
    const html = renderMarkdown('```html\n<script>alert(1)</script>\n```')
    expect(html).not.toContain('<script>')
    expect(html).toContain('&lt;script&gt;')
  })
})

describe('parseMarkdown and sanitizeHtml', () => {
  it('parseMarkdown alone does not sanitize, so callers must use renderMarkdown', () => {
    expect(parseMarkdown('<script>x</script>')).toContain('<script>')
  })

  it('sanitizeHtml strips scripts from arbitrary HTML', () => {
    expect(sanitizeHtml('<p>ok</p><script>x</script>')).toBe('<p>ok</p>')
  })
})

describe('countText', () => {
  it('counts words and characters', () => {
    expect(countText('Hello  world\nagain')).toEqual({ words: 3, characters: 18 })
  })

  it('returns zero words for blank text', () => {
    expect(countText('   \n ')).toEqual({ words: 0, characters: 5 })
  })
})
