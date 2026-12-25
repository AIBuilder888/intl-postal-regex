import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Info,
  RotateCcw,
} from 'lucide-react';
import {
  listSupportedCountries,
  validatePostalCode,
  type PostalCountryRule,
} from '../../validate';
import { REFERENCE_LINKS } from '../lib/repoFiles';
import { CopyButton } from './CopyButton';

interface PlaygroundViewProps {
  selectedCountry: string;
  postalInput: string;
  onCountryChange: (code: string) => void;
  onPostalInputChange: (value: string) => void;
  onOpenFiles: (fileId?: string) => void;
}

const QUICK_CASES: Array<{ code: string; value: string; label: string }> = [
  { code: 'US', value: ' 02138 ', label: '美国前导零' },
  { code: 'GB', value: 'sw1a  1aa', label: '英国小写' },
  { code: 'CA', value: 'k1a 0b1', label: '加拿大' },
  { code: 'JP', value: '060-0001', label: '日本北海道' },
  { code: 'HK', value: '', label: '香港免邮编' },
  { code: 'AE', value: 'N/A', label: '阿联酋免邮编' },
];

export function PlaygroundView({
  selectedCountry,
  postalInput,
  onCountryChange,
  onPostalInputChange,
  onOpenFiles,
}: PlaygroundViewProps) {
  const [allowExemptEmpty, setAllowExemptEmpty] = useState(true);
  const [collapseSpaces, setCollapseSpaces] = useState(true);
  const [pitfallDemoRaw, setPitfallDemoRaw] = useState('02138');

  const countries = useMemo(() => listSupportedCountries(), []);
  const activeRule = useMemo<PostalCountryRule & { code: string }>(() => {
    return (
      countries.find((c) => c.code === selectedCountry) ?? countries[0]
    );
  }, [countries, selectedCountry]);

  const result = useMemo(
    () =>
      validatePostalCode(selectedCountry, postalInput, {
        allowExemptEmpty,
        collapseSpaces,
      }),
    [selectedCountry, postalInput, allowExemptEmpty, collapseSpaces]
  );

  const numericCoerced = useMemo(() => {
    const cleaned = pitfallDemoRaw.trim();
    if (!cleaned) return '（空值）';
    const parsed = Number(cleaned);
    return Number.isNaN(parsed) ? 'NaN（被浏览器直接拒绝）' : String(parsed);
  }, [pitfallDemoRaw]);

  const exemptCount = useMemo(
    () => countries.filter((c) => !c.required).length,
    [countries]
  );
  const leadingZeroCount = useMemo(
    () => countries.filter((c) => c.leadingZero).length,
    [countries]
  );

  const statusMeta = {
    valid: {
      label: '有效',
      icon: CheckCircle2,
      textColor: 'text-[#15803D]',
      bgColor: 'bg-[#F0FDF4]',
      borderColor: 'border-[#BBF7D0]',
      summary: '格式匹配国家规范，可直接用于结账与物流面单校验。',
    },
    exempt: {
      label: '有效（免邮编地区）',
      icon: Info,
      textColor: 'text-[#0369A1]',
      bgColor: 'bg-[#F0F9FF]',
      borderColor: 'border-[#BAE6FD]',
      summary: result.reason ?? '该地区不强制使用邮政编码，已自动放行。',
    },
    invalid: {
      label: '无效',
      icon: AlertCircle,
      textColor: 'text-[#B91C1C]',
      bgColor: 'bg-[#FEF2F2]',
      borderColor: 'border-[#FECACA]',
      summary: result.reason ?? '当前邮编不符合目标国家格式。',
    },
    unsupported: {
      label: '未收录国家',
      icon: AlertCircle,
      textColor: 'text-[#92400E]',
      bgColor: 'bg-[#FFFBEB]',
      borderColor: 'border-[#FDE68A]',
      summary: result.reason ?? '当前 ISO 国家代码暂未在 patterns.json 中收录。',
    },
  }[result.status];

  const StatusIcon = statusMeta.icon;

  return (
    <div className="space-y-8">
      {/* Hero header */}
      <section className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between border-b border-[#E2E8F0] pb-6">
        <div className="space-y-2.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#64748B]">
            <span>开源轻量包</span>
            <span aria-hidden="true">·</span>
            <span>零运行时依赖</span>
            <span aria-hidden="true">·</span>
            <span>MIT 协议</span>
          </div>
          <h1
            className="font-bold tracking-tight text-[#0F172A] leading-[1.2]"
            style={{
              fontSize: 'clamp(1.65rem, 2.8vw, 2.35rem)',
            }}
          >
            国际邮编正则与校验库
          </h1>
          <p className="text-[14px] sm:text-[15px] leading-relaxed text-[#475569] max-w-2xl">
            收录 {countries.length} 个国家/地区正则与示例（含 {exemptCount} 个免邮编地区与{' '}
            {leadingZeroCount} 个前导零高危地区），配套自动{' '}
            <code className="font-mono text-[13px] text-[#0F172A] bg-[#F1F5F9] px-1.5 py-0.5 rounded">
              .trim().toUpperCase()
            </code>{' '}
            的 TypeScript 校验器与单元测试，可直接复制或从 GitHub 克隆使用。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onOpenFiles('validate.ts')}
            className="px-4 py-2 text-sm font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F8FAFC] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
          >
            查看 validate.ts
          </button>
          <button
            type="button"
            onClick={() => onOpenFiles('gist/intl-postal-regex.ts')}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] rounded-md hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-1"
          >
            复制 Gist 精简版
          </button>
        </div>
      </section>

      {/* Main interactive validator workbench */}
      <section aria-labelledby="validator-heading" className="grid gap-5 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 min-w-0 bg-white border border-[#E2E8F0] rounded-lg p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <h2 id="validator-heading" className="text-base sm:text-lg font-semibold text-[#0F172A]">
              实时邮编校验器
            </h2>
            <button
              type="button"
              onClick={() => {
                onCountryChange('US');
                onPostalInputChange(' 02138 ');
                setAllowExemptEmpty(true);
                setCollapseSpaces(true);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              重置示例
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-5">
            <div className="sm:col-span-2 space-y-1.5">
              <label
                htmlFor="country-select"
                className="block text-xs font-medium text-[#475569]"
              >
                国家 / 地区 (ISO-2)
              </label>
              <select
                id="country-select"
                value={selectedCountry}
                onChange={(e) => onCountryChange(e.target.value)}
                className="w-full h-11 rounded-md border border-[#CBD5E1] bg-white px-3 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:border-[#1D4ED8]"
              >
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} · {c.nameZh} {!c.required ? '（免邮编）' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3 space-y-1.5">
              <label
                htmlFor="postal-input"
                className="block text-xs font-medium text-[#475569]"
              >
                邮政编码（强制文本输入，保留前导零）
              </label>
              <input
                id="postal-input"
                type="text"
                inputMode="text"
                autoComplete="postal-code"
                spellCheck={false}
                value={postalInput}
                onChange={(e) => onPostalInputChange(e.target.value)}
                placeholder={
                  activeRule.required
                    ? `例如：${activeRule.validExamples[0] ?? activeRule.format}`
                    : '免邮编地区，可留空或输入 N/A'
                }
                className="w-full h-11 rounded-md border border-[#CBD5E1] bg-white px-3 font-mono text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:border-[#1D4ED8]"
              />
            </div>
          </div>

          {/* Live Validation Result Panel — immediately visible beneath inputs */}
          <div
            role="status"
            aria-live="polite"
            className={`rounded-md border p-4 space-y-1.5 ${statusMeta.bgColor} ${statusMeta.borderColor}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className={`inline-flex items-center gap-2 text-sm font-semibold ${statusMeta.textColor}`}>
                <StatusIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{statusMeta.label}</span>
              </div>
              <div className="text-xs text-[#475569] font-mono tabular-nums">
                归一化结果：<strong className="text-[#0F172A]">{result.normalized || '（空字符串）'}</strong>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[#334155]">
              {statusMeta.summary}
            </p>
          </div>

          {/* Quick scenario switchers */}
          <div className="space-y-2 pt-1">
            <div className="text-xs font-medium text-[#64748B]">快速测试场景</div>
            <div className="flex flex-wrap gap-2">
              {QUICK_CASES.map((item) => {
                const active =
                  selectedCountry === item.code && postalInput === item.value;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      onCountryChange(item.code);
                      onPostalInputChange(item.value);
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#EFF6FF] border-[#93C5FD] text-[#1D4ED8]'
                        : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] hover:border-[#CBD5E1]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Validation options */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 border-t border-[#F1F5F9] text-xs text-[#475569]">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={allowExemptEmpty}
                onChange={(e) => setAllowExemptEmpty(e.target.checked)}
                className="h-4 w-4 rounded border-[#CBD5E1] text-[#1D4ED8] focus:ring-[#1D4ED8]"
              />
              <span>允许免邮编地区留空（HK / AE / MO / QA）</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={collapseSpaces}
                onChange={(e) => setCollapseSpaces(e.target.checked)}
                className="h-4 w-4 rounded border-[#CBD5E1] text-[#1D4ED8] focus:ring-[#1D4ED8]"
              />
              <span>折叠连续内部空格</span>
            </label>
          </div>
        </div>

        {/* Country Rule & Regex JSON Inspector */}
        <div className="lg:col-span-5 min-w-0 bg-white border border-[#E2E8F0] rounded-lg p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs text-[#64748B]">
                {activeRule.region} · {activeRule.required ? '必填邮编' : '免邮编地区'}
                {activeRule.leadingZero ? ' · 含前导零' : ''}
              </div>
              <h3 className="mt-0.5 text-base sm:text-lg font-semibold text-[#0F172A]">
                {activeRule.nameZh} ({activeRule.code})
              </h3>
            </div>
            {activeRule.pattern && (
              <CopyButton
                text={activeRule.pattern}
                label="复制正则"
                ariaLabel={`复制 ${activeRule.code} 正则表达式`}
              />
            )}
          </div>

          <div className="space-y-1">
            <div className="text-xs font-medium text-[#64748B]">正则表达式</div>
            <pre className="rounded-md bg-[#0F172A] text-[#E2E8F0] px-3.5 py-2.5 font-mono text-xs leading-relaxed overflow-x-auto">
              <code>{activeRule.pattern ?? 'null  // 该地区无强制邮编，校验直接放行'}</code>
            </pre>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <div className="text-xs font-medium text-[#64748B]">常见格式</div>
              <div className="text-xs font-mono text-[#0F172A]">{activeRule.format}</div>
            </div>

            <div className="space-y-1">
              <div className="text-xs font-medium text-[#64748B]">合法示例</div>
              <div className="flex flex-wrap gap-1.5">
                {activeRule.validExamples.map((ex, idx) => (
                  <button
                    key={`${ex}-${idx}`}
                    type="button"
                    onClick={() => onPostalInputChange(ex)}
                    className="px-2 py-0.5 rounded border border-[#CBD5E1] bg-[#F8FAFC] hover:bg-[#EFF6FF] hover:border-[#93C5FD] font-mono text-[11px] text-[#0F172A] transition-colors cursor-pointer"
                  >
                    {ex === '' ? '""' : ex}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {activeRule.invalidExamples.length > 0 && (
            <div className="space-y-1">
              <div className="text-xs font-medium text-[#64748B]">典型非法示例（点击触发报错态）</div>
              <div className="flex flex-wrap gap-1.5">
                {activeRule.invalidExamples.map((ex, idx) => (
                  <button
                    key={`${ex}-${idx}`}
                    type="button"
                    onClick={() => onPostalInputChange(ex)}
                    className="px-2 py-0.5 rounded border border-[#FECACA] bg-[#FEF2F2] hover:bg-[#FEE2E2] font-mono text-[11px] text-[#991B1B] transition-colors cursor-pointer"
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </div>
          )}

          <p className="text-xs leading-relaxed text-[#475569] pt-2 border-t border-[#F1F5F9]">
            {activeRule.note}
          </p>

          <div className="pt-2 border-t border-[#F1F5F9] space-y-1">
            <div className="text-xs font-medium text-[#64748B]">返回值预览</div>
            <pre className="rounded-md bg-[#F1F5F9] text-[#0F172A] px-3 py-2 font-mono text-[11px] leading-relaxed whitespace-pre-wrap break-words">
              <code>{JSON.stringify({ valid: result.valid, status: result.status, countryCode: result.countryCode, normalized: result.normalized, required: result.required }, null, 2)}</code>
            </pre>
          </div>
        </div>
      </section>

      {/* Pitfall Comparison Strip: Full-width balanced row */}
      <section aria-labelledby="pitfalls-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="pitfalls-heading" className="text-lg font-semibold text-[#0F172A]">
            为什么结账页严禁用{' '}
            <code className="font-mono text-base bg-[#F1F5F9] px-1.5 py-0.5 rounded">
              &lt;input type=&quot;number&quot;&gt;
            </code>
          </h2>
          <span className="text-xs text-[#64748B]">实时对比前导零丢失与字母截断问题</span>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-lg p-6 grid gap-6 md:grid-cols-3 items-start">
          <div className="min-w-0 space-y-2">
            <label
              htmlFor="pitfall-input"
              className="block text-xs font-medium text-[#475569]"
            >
              输入测试邮编（试试 02138 / 018956 / 00100 / SW1A 1AA）
            </label>
            <input
              id="pitfall-input"
              type="text"
              value={pitfallDemoRaw}
              onChange={(e) => setPitfallDemoRaw(e.target.value)}
              className="w-full h-10 rounded-md border border-[#CBD5E1] bg-white px-3 font-mono text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
            <div className="flex flex-wrap gap-2 pt-1 text-xs">
              {['02138', '018956', '00100', '100-0001'].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setPitfallDemoRaw(sample)}
                  className="font-mono text-[#1D4ED8] hover:underline cursor-pointer"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 md:border-l md:border-[#E2E8F0] md:pl-6">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              推荐：type=&quot;text&quot; 按字符串存储
            </div>
            <div className="font-mono text-xl font-semibold text-[#0F172A] tabular-nums">
              &quot;{pitfallDemoRaw.trim().toUpperCase()}&quot;
            </div>
            <p className="text-xs leading-relaxed text-[#64748B]">
              完整保留前导零、连字符与字母；搭配 <code className="font-mono">autocomplete=&quot;postal-code&quot;</code>。
            </p>
          </div>

          <div className="space-y-1.5 md:border-l md:border-[#E2E8F0] md:pl-6">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C]">
              <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
              错误：转成 Number / INT 后
            </div>
            <div className="font-mono text-xl font-semibold text-[#B91C1C] tabular-nums break-all">
              {numericCoerced}
            </div>
            <p className="text-xs leading-relaxed text-[#64748B]">
              前导零会被静默剥离，或直接拒收连字符与英文字母，导致面单和支付 AVS 校验失败。
            </p>
          </div>
        </div>
      </section>

      {/* Quiet reference CTA row */}
      <section className="grid gap-4 sm:grid-cols-2">
        <a
          href={REFERENCE_LINKS.guide.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-start justify-between gap-4 bg-white border border-[#E2E8F0] hover:border-[#93C5FD] rounded-lg p-5 transition-colors"
        >
          <div className="space-y-1">
            <div className="text-sm font-semibold text-[#0F172A] group-hover:text-[#1D4ED8] transition-colors">
              {REFERENCE_LINKS.guide.label}
            </div>
            <div className="text-xs font-mono text-[#64748B] break-all">
              {REFERENCE_LINKS.guide.url}
            </div>
          </div>
          <ExternalLink className="h-4 w-4 text-[#64748B] group-hover:text-[#1D4ED8] shrink-0 mt-0.5" aria-hidden="true" />
        </a>

        <a
          href={REFERENCE_LINKS.generator.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-start justify-between gap-4 bg-white border border-[#E2E8F0] hover:border-[#93C5FD] rounded-lg p-5 transition-colors"
        >
          <div className="space-y-1">
            <div className="text-sm font-semibold text-[#0F172A] group-hover:text-[#1D4ED8] transition-colors">
              {REFERENCE_LINKS.generator.label}
            </div>
            <div className="text-xs font-mono text-[#64748B] break-all">
              {REFERENCE_LINKS.generator.url}
            </div>
          </div>
          <ExternalLink className="h-4 w-4 text-[#64748B] group-hover:text-[#1D4ED8] shrink-0 mt-0.5" aria-hidden="true" />
        </a>
      </section>
    </div>
  );
}
