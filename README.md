# intl-postal-regex

Zero-dependency postal code regex patterns and TypeScript validator covering **32 countries and regions**, including exempt jurisdictions without mandatory postal codes (`HK`, `AE`, `MO`, `QA`).

Designed to be dropped directly into checkout forms, shipping validation logic, and QA test scripts without pulling in heavy address libraries.

## What's Inside

- `patterns.json` — Regex patterns, format hints, leading-zero flags, valid examples, and invalid examples for 32 countries/regions.
- `validate.ts` — Zero-dependency TypeScript validator with automatic `.trim().toUpperCase()`, whitespace normalization, and postal-code exemption handling.
- `validate.test.ts` — Unit tests using Node's built-in `node:test` runner (verifies every pattern, normalization rule, leading zero, and exempt region).
- `gist/intl-postal-regex.ts` — Compact single-file TypeScript snippet covering 26 major markets plus exemptions, ready to copy or share as a snippet.
- `LICENSE` — MIT License.

## Quick Start

### Copy the files directly (recommended)

Copy `patterns.json` and `validate.ts` into your project—no runtime dependencies required.

```ts
import {
  validatePostalCode,
  isValidPostalCode,
  normalizePostalCode,
  isPostalCodeRequired,
} from './validate';

// 1. Validate with automatic trim, uppercase, and space collapsing
validatePostalCode('GB', '  sw1a   1aa ');
// => { valid: true, status: 'valid', countryCode: 'GB', normalized: 'SW1A 1AA', ... }

// 2. Keep leading zeros intact
isValidPostalCode('US', '02138'); // true
isValidPostalCode('US', '2138');  // false

// 3. Exempt regions (HK, AE, MO, QA) never block checkout
isPostalCodeRequired('HK'); // false
validatePostalCode('HK', '');
// => { valid: true, status: 'exempt', countryCode: 'HK', normalized: '', ... }
validatePostalCode('AE', 'N/A');
// => { valid: true, status: 'exempt', countryCode: 'AE', normalized: 'N/A', ... }

// 4. Normalize input only
normalizePostalCode('  k1a   0b1 '); // 'K1A 0B1'
```

### Clone from GitHub

```bash
git clone https://github.com/<your-username>/intl-postal-regex.git
cd intl-postal-regex
npx tsx --test validate.test.ts
```

## API

| Export | Description |
| --- | --- |
| `validatePostalCode(countryCode, input, options?)` | Returns `{ valid, status, countryCode, normalized, required, pattern, expectedFormat, reason? }`. |
| `isValidPostalCode(countryCode, input)` | Boolean convenience wrapper around `validatePostalCode`. |
| `normalizePostalCode(input, collapseSpaces?)` | Trims whitespace, uppercases letters, and optionally collapses repeated spaces. |
| `isPostalCodeRequired(countryCode)` | Returns `false` for exempt regions (`HK`, `AE`, `MO`, `QA`). |
| `getCountryRule(countryCode)` | Returns the raw rule entry from `patterns.json`, or `null` if unsupported. |
| `listSupportedCountries()` | Returns all 32 supported rules sorted by ISO 3166-1 alpha-2 code. |
| `EXEMPT_COUNTRIES` | `Set` of supported no-postal-code ISO codes. |

## Common Checkout & Validation Pitfalls

1. **Leading zero loss**  
   US Northeast ZIP codes (`02138`), Singapore (`018956`), Italy (`00100`), Eastern Germany (`01067`), Hokkaido Japan (`060-0001`), Seoul South Korea (`03084`), and Australia NT (`0800`) all start with `0`. Storing postal codes as numbers/integers silently truncates them and breaks regex checks and shipping labels. **Always handle postal codes as strings.**

2. **Never use `<input type="number">`**  
   Number inputs strip leading zeros, reject letters (`SW1A 1AA`, `K1A 0B1`) and hyphens (`100-0001`, `00-950`), and allow accidental mouse-wheel edits. Use:
   ```html
   <input type="text" inputmode="text" autocomplete="postal-code" />
   ```

3. **Skipping `.trim().toUpperCase()` normalization**  
   Mobile keyboards frequently append trailing spaces, and users in the UK, Canada, Netherlands, and Ireland regularly type lowercase letters. Always normalize before testing against uppercase patterns.

4. **Marking exempt regions as required**  
   Hong Kong (`HK`), UAE (`AE`), Macau (`MO`), and Qatar (`QA`) do not enforce national postal codes. Checkout forms should hide or mark the field optional for those destinations and accept blank or `N/A` values.

5. **Over-blocking valid edge formats**  
   Use regex for lightweight format feedback rather than hard rejection where postal exceptions exist (such as UK `GIR 0AA`, Ireland `D6W`, or Taiwan's 3-, 5-, and 6-digit formats).

## Running Tests

```bash
npx tsx --test validate.test.ts
```

## License

[MIT](./LICENSE)

## References

- [International Postal Code Regex Reference](https://globaladdressgen.com/guides/postal-code-regex)
- [Generate Sample Addresses to Test Your Regex](https://globaladdressgen.com/random-address-generator)
