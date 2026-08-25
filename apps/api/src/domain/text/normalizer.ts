export const DEFAULT_STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'are',
  'as',
  'at',
  'be',
  'by',
  'for',
  'from',
  'has',
  'he',
  'in',
  'is',
  'it',
  'its',
  'of',
  'on',
  'that',
  'the',
  'to',
  'was',
  'were',
  'will',
  'with',
]);

export interface NormalizeOptions {
  removeStopWords?: boolean;
}

/** Lowercases, strips punctuation, and collapses whitespace into word tokens. */
export function tokenize(text: string, options: NormalizeOptions = {}): string[] {
  const words = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 0);

  if (!options.removeStopWords) return words;
  return words.filter((word) => !DEFAULT_STOP_WORDS.has(word));
}
