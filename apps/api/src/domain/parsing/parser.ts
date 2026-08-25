import { AppError } from '../../lib/errors.js';
import { parseCsv } from './csv-parser.js';
import { parseDocx } from './docx-parser.js';
import { parseJson } from './json-parser.js';
import { parsePdf } from './pdf-parser.js';
import { parseText } from './text-parser.js';

/** Extracts plain text from an uploaded document buffer, dispatched by content type. */
export async function extractText(buffer: Buffer, contentType: string): Promise<string> {
  switch (contentType) {
    case 'text/plain':
    case 'text/markdown':
      return parseText(buffer);
    case 'application/json':
      return parseJson(buffer);
    case 'text/csv':
      return parseCsv(buffer);
    case 'application/pdf':
      return parsePdf(buffer);
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      return parseDocx(buffer);
    default:
      throw AppError.unsupportedMediaType(`Unsupported content type: ${contentType}`);
  }
}
