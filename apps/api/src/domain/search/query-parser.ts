export interface ParsedQuery {
  mustTerms: string[];
  shouldTerms: string[];
  mustNotTerms: string[];
  prefixTerms: string[];
  phrases: string[];
}

const PHRASE_PATTERN = /"([^"]+)"/g;

function cleanTerm(raw: string): string {
  return raw.toLowerCase().replace(/[^\p{L}\p{N}*]/gu, '');
}

/**
 * Parses a search query into keyword/AND/OR/NOT/prefix/phrase groups.
 * Default operator between bare terms is AND.
 */
export function parseQuery(rawQuery: string): ParsedQuery {
  const phrases: string[] = [];
  const withoutPhrases = rawQuery.replace(PHRASE_PATTERN, (_match, phrase: string) => {
    phrases.push(phrase.toLowerCase().trim());
    return ' ';
  });

  const tokens = withoutPhrases.split(/\s+/).filter((token) => token.length > 0);

  const mustTerms: string[] = [];
  const shouldTerms: string[] = [];
  const mustNotTerms: string[] = [];
  const prefixTerms: string[] = [];

  let nextIsOr = false;
  let nextIsNot = false;

  for (const token of tokens) {
    if (/^or$/i.test(token)) {
      const last = mustTerms.pop();
      if (last) shouldTerms.push(last);
      nextIsOr = true;
      continue;
    }

    if (/^not$/i.test(token)) {
      nextIsNot = true;
      continue;
    }

    let term = token;
    let negated = nextIsNot;
    if (term.startsWith('-') && term.length > 1) {
      negated = true;
      term = term.slice(1);
    }

    const isPrefix = term.endsWith('*') && term.length > 1;
    const cleaned = cleanTerm(term).replace(/\*$/, '');
    nextIsNot = false;

    if (cleaned.length === 0) continue;

    if (negated) {
      mustNotTerms.push(cleaned);
    } else if (isPrefix) {
      prefixTerms.push(cleaned);
    } else if (nextIsOr) {
      shouldTerms.push(cleaned);
      nextIsOr = false;
    } else {
      mustTerms.push(cleaned);
    }
  }

  return { mustTerms, shouldTerms, mustNotTerms, prefixTerms, phrases };
}
