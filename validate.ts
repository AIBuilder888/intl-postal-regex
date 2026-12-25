import patternsData from './patterns.json' with { type: 'json' };

export type PostalRegion = 'Americas' | 'Europe' | 'APAC' | 'MENA';

export interface PostalCountryRule {
  name: string;
  nameZh: string;
  region: PostalRegion;
  required: boolean;
  pattern: string | null;
  format: string;
  leadingZero: boolean;
  alphanumeric: boolean;
  validExamples: string[];
  invalidExamples: string[];
  note: string;
}

export interface PostalPatternsManifest {
  version: string;
  description: string;
  source: string;
  countries: Record<string, PostalCountryRule>;
}

export interface ValidatePostalOptions {
  /**
   * When true (default), countries that do not use postal codes (HK, AE, MO, QA)
   * return valid even when empty, "N/A", "00000", etc.
   */
  allowExemptEmpty?: boolean;
  /**
   * When true (default), strips leading/trailing whitespace and collapses inner
   * multiple spaces into a single space while converting letters to uppercase.
   */
  collapseSpaces?: boolean;
}

export type ValidationStatus = 'valid' | 'exempt' | 'invalid' | 'unsupported';

export interface PostalCodeValidationResult {
  valid: boolean;
  status: ValidationStatus;
  countryCode: string;
  normalized: string;
  required: boolean;
  pattern: string | null;
  expectedFormat: string | null;
  reason?: string;
}

export const PATTERNS_MANIFEST = patternsData as PostalPatternsManifest;
export const POSTAL_PATTERNS: Record<string, PostalCountryRule> = PATTERNS_MANIFEST.countries;

/** Countries without a mandatory national postal code system. */
export const EXEMPT_COUNTRIES = new Set(
  Object.entries(POSTAL_PATTERNS)
    .filter(([, rule]) => !rule.required)
    .map(([code]) => code)
);

const compiledRegexCache = new Map<string, RegExp>();

function getCompiledRegex(countryCode: string, pattern: string): RegExp {
  const cached = compiledRegexCache.get(countryCode);
  if (cached) return cached;
  const regex = new RegExp(pattern);
  compiledRegexCache.set(countryCode, regex);
  return regex;
}

/**
 * Normalize postal code input for reliable cross-border validation:
 * - Convert null/undefined safely to string
 * - Trim leading/trailing whitespace
 * - Convert to uppercase (essential for CA, GB, NL, IE)
 * - Optionally collapse repeated internal spaces
 */
export function normalizePostalCode(
  input: string | null | undefined,
  collapseSpaces = true
): string {
  const base = String(input ?? '').trim().toUpperCase();
  return collapseSpaces ? base.replace(/\s+/g, ' ') : base;
}

/**
 * Lookup metadata rule by ISO 3166-1 alpha-2 country code.
 */
export function getCountryRule(countryCode: string): PostalCountryRule | null {
  const code = String(countryCode ?? '').trim().toUpperCase();
  return POSTAL_PATTERNS[code] ?? null;
}

/**
 * Returns false for postal-code-exempt jurisdictions (HK, AE, MO, QA).
 */
export function isPostalCodeRequired(countryCode: string): boolean {
  const rule = getCountryRule(countryCode);
  return rule ? rule.required : true;
}

/**
 * Return all supported country rules sorted by ISO code.
 */
export function listSupportedCountries(): Array<PostalCountryRule & { code: string }> {
  return Object.entries(POSTAL_PATTERNS)
    .map(([code, rule]) => ({ code, ...rule }))
    .sort((a, b) => a.code.localeCompare(b.code));
}

/**
 * Validate a postal code against the given ISO 3166-1 alpha-2 country code.
 *
 * Keeps leading zeros strictly as strings — never cast postal codes to numbers.
 */
export function validatePostalCode(
  countryCode: string,
  postalCode: string | null | undefined,
  options: ValidatePostalOptions = {}
): PostalCodeValidationResult {
  const { allowExemptEmpty = true, collapseSpaces = true } = options;
  const code = String(countryCode ?? '').trim().toUpperCase();
  const normalized = normalizePostalCode(postalCode, collapseSpaces);
  const rule = POSTAL_PATTERNS[code];

  if (!rule) {
    return {
      valid: false,
      status: 'unsupported',
      countryCode: code,
      normalized,
      required: true,
      pattern: null,
      expectedFormat: null,
      reason: `Unsupported country code: "${code || '(empty)'}"`,
    };
  }

  // Exempt regions (e.g., HK, AE, MO, QA)
  if (!rule.required || rule.pattern === null) {
    if (!allowExemptEmpty && normalized === '') {
      return {
        valid: false,
        status: 'invalid',
        countryCode: code,
        normalized,
        required: false,
        pattern: null,
        expectedFormat: rule.format,
        reason: `${rule.nameZh} (${code}) 为免邮编地区，当前策略不允许空值。`,
      };
    }

    return {
      valid: true,
      status: 'exempt',
      countryCode: code,
      normalized,
      required: false,
      pattern: null,
      expectedFormat: rule.format,
      reason: `${rule.nameZh} (${code}) 不强制使用邮政编码，已自动放行。`,
    };
  }

  if (normalized === '') {
    return {
      valid: false,
      status: 'invalid',
      countryCode: code,
      normalized,
      required: true,
      pattern: rule.pattern,
      expectedFormat: rule.format,
      reason: `${rule.nameZh} (${code}) 需要填写邮政编码，格式示例：${rule.format}`,
    };
  }

  const regex = getCompiledRegex(code, rule.pattern);
  const valid = regex.test(normalized);

  return {
    valid,
    status: valid ? 'valid' : 'invalid',
    countryCode: code,
    normalized,
    required: true,
    pattern: rule.pattern,
    expectedFormat: rule.format,
    reason: valid
      ? undefined
      : `格式不匹配 ${rule.nameZh} (${code}) 规范，预期格式：${rule.format}`,
  };
}

/**
 * Convenience boolean check for checkout guards.
 */
export function isValidPostalCode(
  countryCode: string,
  postalCode: string | null | undefined
): boolean {
  return validatePostalCode(countryCode, postalCode).valid;
}
