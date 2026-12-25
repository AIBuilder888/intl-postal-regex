import { Download, ExternalLink } from 'lucide-react';
import {
  GITHUB_TOPICS,
  REFERENCE_LINKS,
  REPO_FILES,
  REPO_META,
  downloadCleanRepoZip,
  triggerTextDownload,
} from '../lib/repoFiles';
import { CopyButton } from './CopyButton';

const TOPICS_CSV = GITHUB_TOPICS.join(',');

const UNZIP_CLEAN_REPO_CMD = `unzip ${REPO_META.name}.zip -d ${REPO_META.name}`;

const GH_REPO_ABOUT_CMD = `gh repo edit --description "${REPO_META.description}" --homepage "${REPO_META.homepage}" --add-topic ${TOPICS_CSV}`;

const GH_CREATE_CLEAN_REPO_CMD = `cd ${REPO_META.name} && git init -b main && git add . && git commit -m "chore: initial release" && gh repo create ${REPO_META.name} --public --source=. --push`;

const CREATE_GIST_CMD = `gh gist create gist/intl-postal-regex.ts --public -d "${REPO_META.description}"`;

const RUN_TEST_CMD = `npx tsx --test validate.test.ts`;

const ABOUT_FIELDS = [
  { label: 'Repository name', value: REPO_META.name, hint: '建议与 README 标题保持一致，比通用站点名更易被搜到' },
  { label: 'Description', value: REPO_META.description, hint: '一句话说清功能，不要填裸网址' },
  { label: 'Website (Homepage)', value: REPO_META.homepage, hint: '放在 GitHub 右侧 About 的 Website 栏' },
  { label: 'Topics', value: TOPICS_CSV, hint: '填入仓库 Topics 栏（空格或逗号分隔）' },
  { label: 'License', value: `${REPO_META.license} (已生成根目录 LICENSE)`, hint: '明确开源许可协议，开发者才敢直接复制商用', copyValue: REPO_META.license },
];

export function PublishView() {
  const gistFile = REPO_FILES.find((f) => f.id === 'gist/intl-postal-regex.ts');

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E2E8F0] pb-6">
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
          GitHub About 与纯净仓库分离清单
        </h1>
        <p className="mt-1.5 text-sm text-[#475569] max-w-3xl">
          <code className="font-mono text-xs bg-[#F1F5F9] px-1.5 py-0.5 rounded">README.md</code> 已改为干净的英文正式版（不含内部操作草稿、不含未发布的 <code className="font-mono text-xs bg-[#F1F5F9] px-1.5 py-0.5 rounded">npm install</code> 命令、并已补充 <code className="font-mono text-xs bg-[#F1F5F9] px-1.5 py-0.5 rounded">LICENSE</code>）。下面提供正确的 GitHub About 字段与剥离网站源码的步骤。
        </p>
      </div>

      {/* GitHub About Fields */}
      <section className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A]">
              GitHub 顶部 About 必填字段
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              逐项复制填入仓库右侧 About 编辑弹窗，或使用下方 <code className="font-mono">gh repo edit</code> 命令一键更新。
            </p>
          </div>
          <CopyButton
            text={GH_REPO_ABOUT_CMD}
            label="复制 gh 一键更新命令"
            ariaLabel="复制 gh repo edit 一键更新 About 命令"
          />
        </div>

        <div className="divide-y divide-[#F1F5F9]">
          {ABOUT_FIELDS.map((field) => (
            <div
              key={field.label}
              className="px-6 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="text-xs font-semibold text-[#0F172A]">
                    {field.label}
                  </span>
                  <span className="text-xs text-[#64748B]">· {field.hint}</span>
                </div>
                <div className="font-mono text-xs text-[#1E293B] break-all">
                  {field.value}
                </div>
              </div>
              <CopyButton
                text={field.copyValue ?? field.value}
                label="复制"
                ariaLabel={`复制 ${field.label}`}
                className="self-start sm:self-center"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Clean Repo File Separation */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-[#0F172A]">
              纯净工具库仅保留这 7 个文件（零多余文件）
            </h2>
            <p className="text-xs text-[#475569]">
              已剔除 <code className="font-mono bg-[#F1F5F9] px-1 rounded">repo-package.json</code>，并将独立清单直接封装进 ZIP 内的 <code className="font-mono bg-[#F1F5F9] px-1 rounded">package.json</code>。ZIP 内不包含任何网站源码。
            </p>
          </div>
          <button
            type="button"
            onClick={downloadCleanRepoZip}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] rounded-md hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            一键下载纯净 7 文件 ZIP
          </button>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
          <div className="divide-y divide-[#F1F5F9]">
            {REPO_FILES.map((file) => (
              <div
                key={file.id}
                className="px-5 py-3 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <span className="font-mono text-xs font-semibold text-[#0F172A]">
                    {file.id}
                  </span>
                  <span className="ml-2 text-xs text-[#64748B]">
                    {file.language}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    triggerTextDownload(
                      file.downloadName,
                      file.content,
                      file.mimeType
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#1D4ED8] hover:bg-[#EFF6FF] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  下载
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CLI Commands */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-[#0F172A]">
          命令行发布步骤（独立纯净仓库 + Gist）
        </h2>

        <div className="bg-white border border-[#E2E8F0] rounded-lg divide-y divide-[#E2E8F0]">
          {[
            {
              step: '01. 下载上方 ZIP 并解压出纯净的 7 文件目录',
              cmd: UNZIP_CLEAN_REPO_CMD,
            },
            {
              step: '02. 进入目录并推送独立的 intl-postal-regex 公开仓库',
              cmd: GH_CREATE_CLEAN_REPO_CMD,
            },
            {
              step: '03. 运行单元测试确认全部正则通过',
              cmd: RUN_TEST_CMD,
            },
            {
              step: '04. 批量设置 Description、Website 与 Topics',
              cmd: GH_REPO_ABOUT_CMD,
            },
            {
              step: '05. 发布精简版 TypeScript GitHub Gist',
              cmd: CREATE_GIST_CMD,
            },
          ].map((item) => (
            <div
              key={item.step}
              className="p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="text-xs font-semibold text-[#475569]">
                  {item.step}
                </div>
                <pre className="font-mono text-xs text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 overflow-x-auto">
                  <code>{item.cmd}</code>
                </pre>
              </div>
              <CopyButton
                text={item.cmd}
                label="复制命令"
                ariaLabel={`复制命令：${item.step}`}
                className="self-start sm:self-center"
              />
            </div>
          ))}
        </div>

        {gistFile && (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <CopyButton
              text={gistFile.content}
              label="复制 Gist 精简版代码"
              copiedLabel="已复制 Gist 代码"
              variant="primary"
              size="md"
            />
            <button
              type="button"
              onClick={() =>
                triggerTextDownload(
                  gistFile.downloadName,
                  gistFile.content,
                  gistFile.mimeType
                )
              }
              className="px-4 py-2 text-sm font-medium text-[#0F172A] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F8FAFC] transition-colors cursor-pointer"
            >
              下载 intl-postal-regex.ts
            </button>
          </div>
        )}
      </section>

      {/* Links included in README & Gist */}
      <section className="bg-white border border-[#E2E8F0] rounded-lg p-6 space-y-3">
        <h2 className="text-base font-semibold text-[#0F172A]">
          README.md 与 Gist 中使用的规范锚文本链接
        </h2>
        <ul className="space-y-2.5 text-sm">
          <li>
            <a
              href={REFERENCE_LINKS.guide.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#1D4ED8] hover:underline font-medium break-all"
            >
              <span>{REFERENCE_LINKS.guide.label}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          </li>
          <li>
            <a
              href={REFERENCE_LINKS.generator.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#1D4ED8] hover:underline font-medium break-all"
            >
              <span>{REFERENCE_LINKS.generator.label}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          </li>
        </ul>
      </section>
    </div>
  );
}
