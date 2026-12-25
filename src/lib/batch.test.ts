import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_BATCH_SAMPLE,
  filterBatchRows,
  runBatchValidation,
  serializeBatchCsv,
} from './batch';

test('runBatchValidation parses CSV, TSV, headers, comments, and exempt blanks', () => {
  const input = [
    'country,postal_code',
    '# QA smoke batch',
    'US, 02138',
    'GB\tsw1a 1aa',
    'HK, ',
    'US, 2138',
    'ZZ, 12345',
  ].join('\n');

  const { rows, summary } = runBatchValidation(input);
  assert.equal(summary.total, 5);
  assert.equal(summary.valid, 2);
  assert.equal(summary.exempt, 1);
  assert.equal(summary.invalid, 1);
  assert.equal(summary.unsupported, 1);
  assert.equal(summary.passRate, 60);

  assert.equal(rows[1].normalized, 'SW1A 1AA');
  assert.equal(filterBatchRows(rows, 'failed').length, 2);
  assert.equal(filterBatchRows(rows, 'exempt').length, 1);
});

test('DEFAULT_BATCH_SAMPLE produces realistic mix of valid, exempt, invalid, and unsupported rows', () => {
  const { summary } = runBatchValidation(DEFAULT_BATCH_SAMPLE);
  assert.ok(summary.valid >= 10);
  assert.ok(summary.exempt >= 4);
  assert.ok(summary.invalid >= 2);
  assert.equal(summary.unsupported, 1);
});

test('serializeBatchCsv quotes fields and neutralizes formula injection prefixes', () => {
  const { rows } = runBatchValidation('US, =1+1\nGB, sw1a 1aa');
  const csv = serializeBatchCsv(rows);
  assert.ok(csv.includes('"\'=1+1"'), 'should prefix formula characters with a single quote');
  assert.ok(csv.includes('"SW1A 1AA"'));
});
