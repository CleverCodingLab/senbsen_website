/** True when content looks like HTML from the rich text editor. */
export function isRichTextHtml(content: string): boolean {
  return /<[a-z][\s\S]*>/i.test(content.trim());
}

/** Strip tags for meta descriptions and schema.org plain-text fields. */
export function stripHtml(content: string): string {
  if (!content) return '';
  const doc = new DOMParser().parseFromString(content, 'text/html');
  return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
}

/** Plain text with line breaks preserved for legacy descriptions. */
export function plainTextToHtml(content: string): string {
  const escaped = content
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return escaped
    .split(/\n\n+/)
    .map((block) => `<p>${block.replace(/\n/g, '<br>')}</p>`)
    .join('');
}

const BLOCK_TAGS = new Set(['P', 'UL', 'OL', 'H2', 'H3', 'BLOCKQUOTE', 'DIV']);

/** Split sanitized product HTML into top-level blocks for layout measurement. */
export function splitHtmlIntoBlocks(html: string): string[] {
  const trimmed = html.trim();
  if (!trimmed) return [];

  const doc = new DOMParser().parseFromString(trimmed, 'text/html');
  const blocks: string[] = [];

  doc.body.childNodes.forEach((node) => {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as Element;
      if (BLOCK_TAGS.has(el.tagName)) {
        blocks.push(el.outerHTML);
      }
    } else if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) {
      blocks.push(`<p>${node.textContent.trim()}</p>`);
    }
  });

  return blocks.length > 0 ? blocks : [trimmed];
}

export function joinHtmlBlocks(blocks: string[]): string {
  return blocks.join('');
}
