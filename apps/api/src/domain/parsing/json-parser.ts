/** Flattens JSON values into a searchable text blob. */
export function parseJson(buffer: Buffer): string {
  const parsed: unknown = JSON.parse(buffer.toString('utf-8'));
  return flatten(parsed).join(' ');
}

function flatten(value: unknown): string[] {
  if (value === null || value === undefined) return [];
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return [String(value)];
  }
  if (Array.isArray(value)) return value.flatMap(flatten);
  if (typeof value === 'object') return Object.values(value).flatMap(flatten);
  return [];
}
