/** Strip dangerous tags, event handler attributes, and unsafe URLs from HTML snippets. */
export function sanitizeHtml(html: string): string {
  if (!html) return '';

  return html
    .replace(/<(script|style|iframe|object|embed|svg|form|input|button)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|style|iframe|object|embed|svg|form|input|button)[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*(?:javascript:|data:text\/html)[^"']*\2/gi, '$1="#"');
}
