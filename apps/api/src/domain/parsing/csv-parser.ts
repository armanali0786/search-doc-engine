import { parse } from 'csv-parse/sync';

export function parseCsv(buffer: Buffer): string {
  const rows: string[][] = parse(buffer, { skip_empty_lines: true });
  return rows.map((row) => row.join(' ')).join('\n');
}
