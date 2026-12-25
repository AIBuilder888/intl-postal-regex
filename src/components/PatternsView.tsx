import { useMemo, useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import { listSupportedCountries, type PostalRegion } from '../../validate';
import { CopyButton } from './CopyButton';

type RegionFilter = 'ALL' | PostalRegion | 'EXEMPT' | 'LEADING_ZERO';

interface PatternsViewProps {
  onTestCountry: (code: string, sample: string) => void;
}

const FILTERS: Array<{ id: RegionFilter; label: string }> = [
  { id: 'ALL', label: '全部' },
  { id: 'Americas', label: '美洲' },
  { id: 'Europe', label: '欧洲' },
  { id: 'APAC', label: '亚太' },
  { id: 'MENA', label: '中东' },
  { id: 'LEADING_ZERO', label: '前导零' },
  { id: 'EXEMPT', label: '免邮编' },
];

export function PatternsView({ onTestCountry }: PatternsViewProps) {
  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('ALL');

  const countries = useMemo(() => listSupportedCountries(), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return countries.filter((c) => {
      if (regionFilter === 'EXEMPT' && c.required) return false;
      if (regionFilter === 'LEADING_ZERO' && !c.leadingZero) return false;
      if (
        regionFilter !== 'ALL' &&
        regionFilter !== 'EXEMPT' &&
        regionFilter !== 'LEADING_ZERO' &&
        c.region !== regionFilter
      ) {
        return false;
      }

      if (!q) return true;
      return (
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.nameZh.includes(q) ||
        c.format.toLowerCase().includes(q) ||
        c.validExamples.some((ex) => ex.toLowerCase().includes(q)) ||
        (c.pattern ?? '').toLowerCase().includes(q)
      );
    });
  }, [countries, query, regionFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            正则目录
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            共收录 <span className="font-mono tabular-nums font-semibold text-[#0F172A]">{countries.length}</span> 个国家/地区，数据与 <code className="font-mono text-xs bg-[#F1F5F9] px-1.5 py-0.5 rounded">patterns.json</code> 保持同步。
          </p>
        </div>

        <div className="text-xs font-mono tabular-nums text-[#64748B]">
          当前显示 {filtered.length} / {countries.length}
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-1 overflow-x-auto p-1 bg-[#F1F5F9] rounded-lg scroll-subtle">
          {FILTERS.map((tab) => {
            const active = regionFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRegionFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-[#0F172A] shadow-sm font-semibold'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]"
            aria-hidden="true"
          />
          <label htmlFor="pattern-search" className="sr-only">
            搜索国家代码、名称或示例
          </label>
          <input
            id="pattern-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索代码、国家名或示例..."
            className="w-full h-10 rounded-md border border-[#CBD5E1] bg-white pl-9 pr-3 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:border-[#1D4ED8]"
          />
        </div>
      </div>

      {/* Clean Data Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                <th className="py-3 px-4 whitespace-nowrap">代码</th>
                <th className="py-3 px-4 whitespace-nowrap">国家 / 地区</th>
                <th className="py-3 px-4 whitespace-nowrap">特性</th>
                <th className="py-3 px-4">正则表达式</th>
                <th className="py-3 px-4 whitespace-nowrap">示例</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 px-4 text-center text-sm text-[#64748B]">
                    未找到匹配的国家或正则规则。
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        setRegionFilter('ALL');
                      }}
                      className="ml-2 text-[#1D4ED8] font-medium hover:underline cursor-pointer"
                    >
                      重置筛选
                    </button>
                  </td>
                </tr>
              ) : (
                filtered.map((country) => (
                  <tr
                    key={country.code}
                    className="hover:bg-[#F8FAFC] transition-colors align-top"
                  >
                    <td className="py-3.5 px-4 font-mono font-semibold text-[#0F172A] whitespace-nowrap">
                      {country.code}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-medium text-[#0F172A]">{country.nameZh}</div>
                      <div className="text-xs text-[#64748B]">{country.name}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#475569] whitespace-nowrap">
                      {!country.required ? (
                        <span className="text-[#0369A1] font-medium">免邮编</span>
                      ) : (
                        <span>
                          {country.leadingZero ? '前导零' : '常规'}
                          {country.alphanumeric ? ' · 字母数字' : ' · 纯数字'}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 max-w-[360px]">
                      {country.pattern ? (
                        <code className="block font-mono text-xs text-[#0F172A] break-all leading-relaxed">
                          {country.pattern}
                        </code>
                      ) : (
                        <span className="font-mono text-xs text-[#64748B]">
                          null（免邮编放行）
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[#475569] whitespace-nowrap tabular-nums">
                      {country.validExamples.slice(0, 2).map((e) => (e === '' ? '""' : e)).join(' / ')}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        {country.pattern && (
                          <CopyButton
                            text={country.pattern}
                            label="复制"
                            ariaLabel={`复制 ${country.code} 正则`}
                            variant="subtle"
                          />
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            onTestCountry(country.code, country.validExamples[0] ?? '')
                          }
                          aria-label={`在测试台中测试 ${country.nameZh} (${country.code})`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#1D4ED8] hover:bg-[#EFF6FF] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span>测试</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
