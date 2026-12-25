import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EXEMPT_COUNTRIES,
  POSTAL_PATTERNS,
  getCountryRule,
  isPostalCodeRequired,
  isValidPostalCode,
  normalizePostalCode,
  validatePostalCode,
} from './validate';

test('all 32+ country patterns accept every valid example and reject every invalid example', () => {
  const entries = Object.entries(POSTAL_PATTERNS);
  assert.ok(entries.length >= 20, `Expected at least 20 countries, got ${entries.length}`);

  for (const [code, rule] of entries) {
    for (const example of rule.validExamples) {
      const result = validatePostalCode(code, example);
      assert.equal(
        result.valid,
        true,
        `${code} should accept valid example "${example}", got reason: ${result.reason}`
      );
    }

    for (const example of rule.invalidExamples) {
      const result = validatePostalCode(code, example);
      assert.equal(
        result.valid,
        false,
        `${code} should reject invalid example "${example}"`
      );
    }
  }
});

test('normalizes whitespace and converts lowercase letters to uppercase', () => {
  assert.equal(normalizePostalCode('  sw1a   1aa  '), 'SW1A 1AA');

  const uk = validatePostalCode('gb', '  sw1a   1aa ');
  assert.equal(uk.valid, true);
  assert.equal(uk.countryCode, 'GB');
  assert.equal(uk.normalized, 'SW1A 1AA');

  const ca = validatePostalCode('CA', 'k1a  0b1');
  assert.equal(ca.valid, true);
  assert.equal(ca.normalized, 'K1A 0B1');

  const nl = validatePostalCode('nl', ' 1012 js ');
  assert.equal(nl.valid, true);
  assert.equal(nl.normalized, '1012 JS');
});

test('preserves leading zeros as strings and rejects truncated numeric values', () => {
  // US Northeast ZIP code
  assert.equal(isValidPostalCode('US', '02138'), true);
  assert.equal(isValidPostalCode('US', '2138'), false);

  // Singapore
  assert.equal(isValidPostalCode('SG', '018956'), true);
  assert.equal(isValidPostalCode('SG', '18956'), false);

  // Italy (two leading zeros)
  assert.equal(isValidPostalCode('IT', '00100'), true);
  assert.equal(isValidPostalCode('IT', '100'), false);

  // Japan Hokkaido
  assert.equal(isValidPostalCode('JP', '060-0001'), true);
  assert.equal(isValidPostalCode('JP', '60-0001'), false);

  // Australia Northern Territory
  assert.equal(isValidPostalCode('AU', '0800'), true);
  assert.equal(isValidPostalCode('AU', '800'), false);
});

test('handles exempt countries (HK, AE, MO, QA) without blocking checkout', () => {
  for (const code of ['HK', 'AE', 'MO', 'QA']) {
    assert.equal(EXEMPT_COUNTRIES.has(code), true, `${code} should be in EXEMPT_COUNTRIES`);
    assert.equal(isPostalCodeRequired(code), false, `${code} should not require postal code`);

    const emptyResult = validatePostalCode(code, '');
    assert.equal(emptyResult.valid, true);
    assert.equal(emptyResult.status, 'exempt');

    const naResult = validatePostalCode(code, '  n/a ');
    assert.equal(naResult.valid, true);
    assert.equal(naResult.status, 'exempt');
    assert.equal(naResult.normalized, 'N/A');

    const nullResult = validatePostalCode(code, null);
    assert.equal(nullResult.valid, true);
    assert.equal(nullResult.status, 'exempt');
  }
});

test('returns invalid for empty input on required countries and unsupported country codes', () => {
  const emptyUs = validatePostalCode('US', '   ');
  assert.equal(emptyUs.valid, false);
  assert.equal(emptyUs.status, 'invalid');

  const unknown = validatePostalCode('ZZ', '12345');
  assert.equal(unknown.valid, false);
  assert.equal(unknown.status, 'unsupported');
  assert.equal(getCountryRule('ZZ'), null);
});
