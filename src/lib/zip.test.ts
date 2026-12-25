import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildZipArchive } from './zip';

test('buildZipArchive produces a valid ZIP containing strictly the 7 pure library files', () => {
  const expectedFiles = [
    'README.md',
    'patterns.json',
    'validate.ts',
    'validate.test.ts',
    'gist/intl-postal-regex.ts',
    'LICENSE',
    'package.json',
  ];

  const entries = expectedFiles.map((filePath) => ({
    path: filePath,
    content: filePath === 'package.json' ? '{"name":"intl-postal-regex"}\n' : `content:${filePath}\n`,
  }));

  const zipBytes = buildZipArchive(entries);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'intl-postal-zip-'));
  const zipPath = path.join(tmpDir, 'intl-postal-regex.zip');

  try {
    fs.writeFileSync(zipPath, zipBytes);
    // Verify integrity and exact file list using Python's built-in zipfile module
    const result = execFileSync(
      'python3',
      [
        '-c',
        `import sys, zipfile, json
with zipfile.ZipFile(sys.argv[1], 'r') as z:
  assert z.testzip() is None, 'CRC check failed'
  print(json.dumps(z.namelist()))`,
        zipPath,
      ],
      { encoding: 'utf8' }
    );
    const actualFiles = JSON.parse(result.trim()) as string[];
    assert.deepEqual(actualFiles, expectedFiles);
    assert.equal(actualFiles.length, 7);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
