import patternsRaw from '../../patterns.json?raw';
import validateRaw from '../../validate.ts?raw';
import validateTestRaw from '../../validate.test.ts?raw';
import readmeRaw from '../../README.md?raw';
import gistRaw from '../../gist/intl-postal-regex.ts?raw';
import licenseRaw from '../../LICENSE?raw';
import { buildZipArchive, triggerBinaryDownload } from './zip';

export type RepoFileId =
  | 'README.md'
  | 'patterns.json'
  | 'validate.ts'
  | 'validate.test.ts'
  | 'gist/intl-postal-regex.ts'
  | 'LICENSE'
  | 'package.json';

export interface RepoFileDescriptor {
  id: RepoFileId;
  label: string;
  downloadName: string;
  language: string;
  mimeType: string;
  summary: string;
  content: string;
}

const STANDALONE_PACKAGE_JSON = JSON.stringify(
  {
    name: 'intl-postal-regex',
    version: '1.0.0',
    description: 'Zero-dependency postal code regex & TypeScript validator for 32 countries',
    type: 'module',
    main: './validate.ts',
    exports: {
      '.': './validate.ts',
      './patterns.json': './patterns.json',
    },
    files: [
      'README.md',
      'patterns.json',
      'validate.ts',
      'validate.test.ts',
      'gist/intl-postal-regex.ts',
      'LICENSE',
    ],
    scripts: {
      test: 'tsx --test validate.test.ts',
    },
    keywords: [
      'regex',
      'postal-code',
      'validation',
      'typescript',
      'checkout',
      'qa',
      'ecommerce',
      'i18n',
    ],
    license: 'MIT',
    homepage: 'https://globaladdressgen.com/guides/postal-code-regex',
  },
  null,
  2
) + '\n';

export const REPO_FILES: RepoFileDescriptor[] = [
  {
    id: 'README.md',
    label: 'README.md',
    downloadName: 'README.md',
    language: 'Markdown',
    mimeType: 'text/markdown;charset=utf-8',
    summary: '干净的英文正式版 README：不含内部草稿指令，采用直接复制/GitHub 克隆说明与规范锚文本外链。',
    content: readmeRaw,
  },
  {
    id: 'patterns.json',
    label: 'patterns.json',
    downloadName: 'patterns.json',
    language: 'JSON',
    mimeType: 'application/json;charset=utf-8',
    summary: '32 个国家/地区的邮编正则、格式说明、前导零标记与正反示例数据。',
    content: patternsRaw,
  },
  {
    id: 'validate.ts',
    label: 'validate.ts',
    downloadName: 'validate.ts',
    language: 'TypeScript',
    mimeType: 'text/typescript;charset=utf-8',
    summary: '零依赖校验函数：自动执行 .trim().toUpperCase()、折叠多余空格并放行 HK/AE/MO/QA 免邮编地区。',
    content: validateRaw,
  },
  {
    id: 'validate.test.ts',
    label: 'validate.test.ts',
    downloadName: 'validate.test.ts',
    language: 'TypeScript',
    mimeType: 'text/typescript;charset=utf-8',
    summary: '基于 Node 内置 node:test 的单元测试，覆盖全部 32 国正反例、前导零与免邮编场景。',
    content: validateTestRaw,
  },
  {
    id: 'gist/intl-postal-regex.ts',
    label: 'Gist 精简版',
    downloadName: 'intl-postal-regex.ts',
    language: 'TypeScript',
    mimeType: 'text/typescript;charset=utf-8',
    summary: '单文件精简版 TypeScript 代码片段，含 26 个主流国家正则、免邮编处理与英文参考链接注释。',
    content: gistRaw,
  },
  {
    id: 'LICENSE',
    label: 'LICENSE',
    downloadName: 'LICENSE',
    language: 'Text',
    mimeType: 'text/plain;charset=utf-8',
    summary: '标准 MIT 开源协议，方便开发者放心复制与商用。',
    content: licenseRaw,
  },
  {
    id: 'package.json',
    label: 'package.json',
    downloadName: 'package.json',
    language: 'JSON',
    mimeType: 'application/json;charset=utf-8',
    summary: '独立工具库的精简 package.json（仅引用本仓库文件，不依赖多余构建配置）。',
    content: STANDALONE_PACKAGE_JSON,
  },
];

export const REPO_META = {
  name: 'intl-postal-regex',
  description: 'Zero-dependency postal code regex & TypeScript validator for 32 countries',
  homepage: 'https://globaladdressgen.com/guides/postal-code-regex',
  license: 'MIT',
};

export const GITHUB_TOPICS = [
  'regex',
  'postal-code',
  'validation',
  'typescript',
  'checkout',
  'qa',
  'ecommerce',
  'i18n',
];

export const REFERENCE_LINKS = {
  guide: {
    label: 'International Postal Code Regex Reference',
    url: 'https://globaladdressgen.com/guides/postal-code-regex',
  },
  generator: {
    label: 'Generate Sample Addresses to Test Your Regex',
    url: 'https://globaladdressgen.com/random-address-generator',
  },
};

export function triggerTextDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Package strictly the 7 standalone library files (no website source files)
 * into a ready-to-push ZIP archive.
 */
export function downloadCleanRepoZip() {
  const bytes = buildZipArchive(
    REPO_FILES.map((file) => ({
      path: file.id,
      content: file.content,
    }))
  );
  triggerBinaryDownload(`${REPO_META.name}.zip`, bytes, 'application/zip');
}
