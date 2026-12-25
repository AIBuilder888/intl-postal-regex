import { ExternalLink } from 'lucide-react';
import {
  GITHUB_TOPICS,
  REFERENCE_LINKS,
  REPO_FILES,
  triggerTextDownload,
} from '../lib/repoFiles';
import { CopyButton } from './CopyButton';

const TOPICS_CSV = GITHUB_TOPICS.join(',');
const REPO_CREATE_CMD = `gh repo create intl-postal-regex --public --source=. --push`;
const ADD_TOPICS_CMD = `gh repo edit --add-topic ${TOPICS_CSV}`;
const CREATE_GIST_CMD = `gh gist create gist/intl-postal-regex.ts --public -d "intl-postal-regex: lightweight TypeScript postal code validator (20+ countries + HK/AE exemptions)"`;
const RUN_TEST_CMD = `npx tsx --test validate.test.ts`;

const PITFALL_NOTES = [
  {
    index: '01',
    title: '保留前导零',
    body: '美国东北部（02138）、新加坡（018956）、意大利（00100）、日本北海道（060-0001）、德国东部（01067）等大量邮编以 0 开头。数据库与 JSON 必须用 string 类型存储。',
  },
  {
    index: '02',
    title: '禁用数字输入框',
    body: '结账页严禁使用 <input type="number">，否则会自动吞掉前导零、拦截英文字母与连字符，还会因鼠标滚轮误改数值。应使用 type="text" inputmode="text"。',
  },
  {
    index: '03',
    title: '先做归一化再匹配',
    body: '移动端输入法常附带尾随空格，英/加/荷/爱用户也常输入小写字母。校验前统一执行 .trim().toUpperCase().replace(/\\s+/g, " ")。',
  },
  {
    index: '04',
    title: '放行免邮编地区',
    body: '中国香港（HK）、阿联酋（AE）、中国澳门（MO）、卡塔尔（QA）不使用强制邮编。表单应设为选填或动态隐藏，避免严格正则拦截真实下单。',
  },
];

export function PublishView() {
  const gistFile = REPO_FILES.find((f) => f.id === 'gist/intl-postal-regex.ts');

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E2E8F0] pb-6">
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
          GitHub 仓库与 Gist 发布清单
        </h1>
        <p className="mt-1.5 text-sm text-[#475569] max-w-2xl">
          当前仓库已包含全部可直接 npm 或复制使用的源文件。同步到 GitHub 后，按下列命令一键打上 topics 并创建精简版 Gist。
        </p>
      </div>

      {/* Recommended GitHub Topics */}
      <section className="bg-white border border-[#E2E8F0] rounded-lg p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A]">
              推荐仓库 Topics
            </h2>
            <p className="mt-1 text-xs text-[#64748B]">
              覆盖搜索高意图词：regex、postal-code、validation、checkout、qa 等。
            </p>
          </div>
          <CopyButton
            text={TOPICS_CSV}
            label="复制 Topics"
            ariaLabel="复制逗号分隔的 GitHub Topics"
          />
        </div>

        <div className="text-sm font-mono text-[#0F172A] leading-relaxed bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-4 py-3">
          {GITHUB_TOPICS.join('  ·  ')}
        </div>
      </section>

      {/* CLI Commands */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-[#0F172A]">
          命令行发布步骤（GitHub CLI）
        </h2>

        <div className="bg-white border border-[#E2E8F0] rounded-lg divide-y divide-[#E2E8F0]">
          {[
            {
              step: '01. 本地运行单元测试验证全部正则',
              cmd: RUN_TEST_CMD,
            },
            {
              step: '02. 创建并推送开源仓库 intl-postal-regex',
              cmd: REPO_CREATE_CMD,
            },
            {
              step: '03. 给仓库批量打上 Topics',
              cmd: ADD_TOPICS_CMD,
            },
            {
              step: '04. 发布精简版 TypeScript GitHub Gist',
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

      {/* Common Pitfalls Summary */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-[#0F172A]">
          README 已收录的常见坑说明
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {PITFALL_NOTES.map((item) => (
            <div
              key={item.index}
              className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-1.5"
            >
              <div className="text-xs font-mono text-[#64748B] tabular-nums">
                {item.index}
              </div>
              <h3 className="text-sm font-semibold text-[#0F172A]">
                {item.title}
              </h3>
              <p className="text-xs leading-relaxed text-[#475569]">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Links included in README & Gist */}
      <section className="bg-white border border-[#E2E8F0] rounded-lg p-6 space-y-3">
        <h2 className="text-base font-semibold text-[#0F172A]">
          已写入 README.md 与 Gist 注释的参考链接
        </h2>
        <ul className="space-y-2.5 text-sm">
          <li>
            <a
              href={REFERENCE_LINKS.guide.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#1D4ED8] hover:underline font-medium break-all"
            >
              <span>{REFERENCE_LINKS.guide.label} → {REFERENCE_LINKS.guide.url}</span>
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
              <span>{REFERENCE_LINKS.generator.label} → {REFERENCE_LINKS.generator.url}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          </li>
        </ul>
      </section>
    </div>
  );
}
