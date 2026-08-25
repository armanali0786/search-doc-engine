const SNIPPET_RADIUS = 80;
const MAX_SNIPPET_LENGTH = 200;

/** Extracts a window of text around the first matched term, falling back to a plain truncation. */
export function buildSnippet(text: string, terms: string[]): string {
  const lower = text.toLowerCase();
  let matchIndex = -1;

  for (const term of terms) {
    const index = lower.indexOf(term.toLowerCase());
    if (index !== -1 && (matchIndex === -1 || index < matchIndex)) matchIndex = index;
  }

  if (matchIndex === -1) {
    return text.length > MAX_SNIPPET_LENGTH ? `${text.slice(0, MAX_SNIPPET_LENGTH)}...` : text;
  }

  const start = Math.max(0, matchIndex - SNIPPET_RADIUS);
  const end = Math.min(text.length, matchIndex + SNIPPET_RADIUS);
  const prefix = start > 0 ? '...' : '';
  const suffix = end < text.length ? '...' : '';
  return `${prefix}${text.slice(start, end).trim()}${suffix}`;
}
