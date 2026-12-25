import {
  validatePostalCode,
  type PostalCodeValidationResult,
  type ValidationStatus,
} from '../../validate';

export interface BatchRow extends PostalCodeValidationResult {
  lineNumber: number;
  rawLine: string;
  rawInput: string;
}

export interface BatchSummary {
  total: number;
  valid: number;
  exempt: number;
  invalid: number;
  unsupported: number;
  passRate: number;
}

export type BatchFilter = 'all' | 'failed' | ValidationStatus;

export const DEFAULT_BATCH_SAMPLE = [
  'US, 02138',
  'US, 2138',
  'CA, k1a  0b1',
  'GB, sw1a 1aa',
  'GB, SW1A 1A',
  'DE, 01067',
  'JP, 060-0001',
  'SG, 018956',
  'IT, 00100',
  'NL, 1012 js',
  'PL, 00-950',
  'IE, D02 X285',
  'BR, 01310-100',
  'TW, 100001',
  'HK, ',
  'AE, N/A',
  'MO, 999078',
  'QA, ',
  'ZZ, 12345',
].join('\n');

/**
 * Parse comma- or tab-separated lines in format `countryCode, postalCode`.
 * Ignores blank lines and optional `#` comment lines or standard header row.
 */
export function runBatchValidation(text: string): {
  rows: BatchRow[];
  summary: BatchSummary;
} {
  const lines = text.split(/\r?\n/);
  const rows: BatchRow[] = [];

  lines.forEach((rawLine, index) => {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('#')) return;

    const delimiter = rawLine.includes('\t') ? '\t' : ',';
    const splitIndex = rawLine.indexOf(delimiter);

    const countryPart = splitIndex === -1 ? rawLine : rawLine.slice(0, splitIndex);
    const codePart = splitIndex === -1 ? '' : rawLine.slice(splitIndex + 1);

    // Skip common CSV header line
    if (
      rows.length === 0 &&
      /^(country|country_code|iso|国家)$/i.test(countryPart.trim()) &&
      /^(postal|postal_code|zip|postcode|邮编)/i.test(codePart.trim())
    ) {
      return;
    }

    const result = validatePostalCode(countryPart, codePart);
    rows.push({
      lineNumber: index + 1,
      rawLine,
      rawInput: codePart,
      ...result,
    });
  });

  const summary = rows.reduce<BatchSummary>(
    (acc, row) => {
      acc.total += 1;
      acc[row.status] += 1;
      return acc;
    },
    { total: 0, valid: 0, exempt: 0, invalid: 0, unsupported: 0, passRate: 0 }
  );

  summary.passRate =
    summary.total === 0
      ? 0
      : Math.round(((summary.valid + summary.exempt) / summary.total) * 1000) / 10;

  return { rows, summary };
}

export function filterBatchRows(rows: BatchRow[], filter: BatchFilter): BatchRow[] {
  if (filter === 'all') return rows;
  if (filter === 'failed') {
    return rows.filter((row) => !row.valid);
  }
  return rows.filter((row) => row.status === filter);
}

/**
 * Safely export batch validation results as RFC-4180 CSV.
 * Quotes every field containing delimiters, quotes, or newlines, and neutralizes
 * spreadsheet formula injection prefixes (=, +, -, @) on user text values.
 */
export function serializeBatchCsv(rows: BatchRow[]): string {
  const escapeCell = (value: string): string => {
    const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
    const escaped = safe.replace(/"/g, '""');
    return `"${escaped}"`;
  };

  const header = ['line', 'country_code', 'raw_input', 'normalized', 'status', 'valid', 'expected_format', 'reason'];
  const lines = rows.map((row) =>
    [
      String(row.lineNumber),
      row.countryCode,
      row.rawInput.trim(),
      row.normalized,
      row.status,
      String(row.valid),
      row.expectedFormat ?? '',
      row.reason ?? '',
    ]
      .map(escapeCell)
      .join(',')
  );

  return [header.join(','), ...lines].join('\n');
}
