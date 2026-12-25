/**
 * intl-postal-regex (Gist Edition)
 * Zero-dependency TypeScript postal code validator for 26 major markets
 * plus no-postal-code exemptions (HK, AE, MO, QA).
 *
 * Tips:
 * - Always render checkout fields as <input type="text" inputMode="text"> — NEVER type="number".
 * - Store postal codes as strings to keep leading zeros intact ("02138", "00100", "018956").
 *
 * Full format guide: https://globaladdressgen.com/guides/postal-code-regex
 * Generate test addresses to verify regex: https://globaladdressgen.com/random-address-generator
 */

export const EXEMPT_COUNTRIES = new Set(['HK', 'AE', 'MO', 'QA']);

export const POSTAL_REGEX: Record<string, RegExp> = {
  US: /^\d{5}(?:-\d{4})?$/,
  CA: /^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z][ -]?\d[ABCEGHJ-NPRSTV-Z]\d$/,
  GB: /^(?:GIR\s?0AA|(?:[A-PR-UWYZ](?:\d{1,2}|(?:[A-HK-Y]\d(?:\d|[ABEHMNPRV-Y])?)|\d[A-HJKPSTUW])\s?\d[ABD-HJLNP-UW-Z]{2}))$/,
  DE: /^\d{5}$/,
  FR: /^\d{5}$/,
  JP: /^\d{3}-?\d{4}$/,
  CN: /^\d{6}$/,
  AU: /^(?:0[289]\d{2}|[1-9]\d{3})$/,
  SG: /^\d{6}$/,
  NL: /^[1-9]\d{3}\s?(?!SA|SD|SS)[A-Z]{2}$/,
  IT: /^\d{5}$/,
  ES: /^(?:0[1-9]|[1-4]\d|5[0-2])\d{3}$/,
  CH: /^[1-9]\d{3}$/,
  SE: /^[1-9]\d{2}\s?\d{2}$/,
  NO: /^\d{4}$/,
  DK: /^[1-9]\d{3}$/,
  FI: /^\d{5}$/,
  PL: /^\d{2}-\d{3}$/,
  PT: /^\d{4}-\d{3}$/,
  IE: /^(?:D6W|[AC-FHKNPRTV-Y]\d{2})\s?[0-9AC-FHKNPRTV-Y]{4}$/,
  BR: /^\d{5}-?\d{3}$/,
  MX: /^\d{5}$/,
  IN: /^[1-9]\d{2}\s?\d{3}$/,
  KR: /^\d{5}$/,
  TW: /^\d{3}(?:\d{2,3})?$/,
  NZ: /^\d{4}$/,
};

export interface PostalCheckResult {
  valid: boolean;
  exempt: boolean;
  normalized: string;
}

export function validatePostalCode(
  countryCode: string,
  input: string | null | undefined
): PostalCheckResult {
  const code = String(countryCode ?? '').trim().toUpperCase();
  const normalized = String(input ?? '').trim().toUpperCase().replace(/\s+/g, ' ');

  // HK, AE, MO, QA do not enforce postal codes.
  if (EXEMPT_COUNTRIES.has(code)) {
    return { valid: true, exempt: true, normalized };
  }

  const regex = POSTAL_REGEX[code];
  if (!regex || !normalized) {
    return { valid: false, exempt: false, normalized };
  }

  return { valid: regex.test(normalized), exempt: false, normalized };
}

// Quick examples:
// validatePostalCode('US', ' 02138 ')     -> { valid: true, exempt: false, normalized: '02138' }
// validatePostalCode('GB', 'sw1a  1aa')   -> { valid: true, exempt: false, normalized: 'SW1A 1AA' }
// validatePostalCode('HK', '')            -> { valid: true, exempt: true,  normalized: '' }
// validatePostalCode('AE', 'N/A')         -> { valid: true, exempt: true,  normalized: 'N/A' }
//
// References:
// International Postal Code Regex Reference: https://globaladdressgen.com/guides/postal-code-regex
// Generate Sample Addresses to Test Your Regex: https://globaladdressgen.com/random-address-generator
