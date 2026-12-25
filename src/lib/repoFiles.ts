import patternsRaw from '../../patterns.json?raw';
import validateRaw from '../../validate.ts?raw';
import validateTestRaw from '../../validate.test.ts?raw';
import readmeRaw from '../../README.md?raw';
import gistRaw from '../../gist/intl-postal-regex.ts?raw';
import repoPackageRaw from '../../repo-package.json?raw';

export type RepoFileId =
  | 'patterns.json'
  | 'validate.ts'
  | 'validate.test.ts'
  | 'README.md'
  | 'gist/intl-postal-regex.ts'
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

export const REPO_FILES: RepoFileDescriptor[] = [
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
    id: 'README.md',
    label: 'README.md',
    downloadName: 'README.md',
    language: 'Markdown',
    mimeType: 'text/markdown;charset=utf-8',
    summary: '完整使用说明、结账常见坑（前导零丢失、禁用 number 输入框等）、topics 与参考链接。',
    content: readmeRaw,
  },
  {
    id: 'gist/intl-postal-regex.ts',
    label: 'Gist 精简版',
    downloadName: 'intl-postal-regex.ts',
    language: 'TypeScript',
    mimeType: 'text/typescript;charset=utf-8',
    summary: '单文件精简版 TypeScript 代码片段，含 26 个主流国家正则、免邮编处理与双链接注释，可直接创建 GitHub Gist。',
    content: gistRaw,
  },
  {
    id: 'package.json',
    label: 'package.json',
    downloadName: 'package.json',
    language: 'JSON',
    mimeType: 'application/json;charset=utf-8',
    summary: '用于直接 npm publish 的轻量清单文件（含 keywords 与 exports 配置）。',
    content: repoPackageRaw,
  },
];

export const GITHUB_TOPICS = [
  'regex',
  'postal-code',
  'validation',
  'checkout',
  'qa',
  'address',
  'ecommerce',
  'typescript',
  'i18n',
  'zero-dependency',
];

export const REFERENCE_LINKS = {
  guide: {
    label: '完整格式说明',
    url: 'https://globaladdressgen.com/guides/postal-code-regex',
  },
  generator: {
    label: '在线生成测试数据验证正则',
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
