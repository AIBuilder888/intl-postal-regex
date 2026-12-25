import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Info,
  RotateCcw,
} from 'lucide-react';
import {
  DEFAULT_BATCH_SAMPLE,
  filterBatchRows,
  runBatchValidation,
  serializeBatchCsv,
  type BatchFilter,
} from '../lib/batch';
import { triggerTextDownload } from '../lib/repoFiles';

const FILTER_TABS: Array<{ id: BatchFilter; label: string }> = [
  { id: 'all', label: '全部' },
  { id: 'failed', label: '仅异常' },
  { id: 'valid', label: '有效' },
  { id: 'exempt', label: '免邮编' },
  { id: 'invalid', label: '无效' },
  { id: 'unsupported', label: '未收录' },
];

export function BatchView() {
  const [inputText, setInputText] = useState(DEFAULT_BATCH_SAMPLE);
  const [filter, setFilter] = useState<BatchFilter>('all');

  const { rows, summary } = useMemo(
    () => runBatchValidation(inputText),
    [inputText]
  );

  const visibleRows = useMemo(
    () => filterBatchRows(rows, filter),
    [rows, filter]
  );

  const handleExportCsv = () => {
    const csv = serializeBatchCsv(visibleRows);
    triggerTextDownload('postal-validation-report.csv', csv, 'text/csv;charset=utf-8');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            批量 QA 校验
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            每行输入 <code className="font-mono text-xs bg-[#F1F5F9] px-1.5 py-0.5 rounded">国家代码, 邮编</code>（支持逗号或制表符分隔，自动忽略空行与 <code className="font-mono text-xs bg-[#F1F5F9] px-1.5 py-0.5 rounded">#</code> 注释）。
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setInputText(DEFAULT_BATCH_SAMPLE);
              setFilter('all');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#475569] bg-white border border-[#CBD5E1] rounded-md hover:text-[#0F172A] hover:bg-[#F8FAFC] transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            恢复示例
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={visibleRows.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#1D4ED8] rounded-md hover:bg-[#1E40AF] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            导出 CSV
          </button>
        </div>
      </div>

      {/* Summary Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 bg-white border border-[#E2E8F0] rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8F0]">
        <div className="p-4">
          <div className="text-xs text-[#64748B]">总记录数</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#0F172A] tabular-nums">
            {summary.total}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[#64748B]">正则通过</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#15803D] tabular-nums">
            {summary.valid}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[#64748B]">免邮编放行</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#0369A1] tabular-nums">
            {summary.exempt}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[#64748B]">格式异常</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#B91C1C] tabular-nums">
            {summary.invalid + summary.unsupported}
          </div>
        </div>
        <div className="p-4 col-span-2 sm:col-span-1">
          <div className="text-xs text-[#64748B]">通过率</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#0F172A] tabular-nums">
            {summary.passRate}%
          </div>
        </div>
      </div>

      {/* Split Editor & Results */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-4 min-w-0 space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="batch-input" className="text-xs font-semibold text-[#475569]">
              输入测试数据
            </label>
            <button
              type="button"
              onClick={() => setInputText('')}
              className="text-xs text-[#64748B] hover:text-[#0F172A] cursor-pointer"
            >
              清空
            </button>
          </div>
          <textarea
            id="batch-input"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            rows={18}
            spellCheck={false}
            placeholder="US, 02138&#10;GB, sw1a 1aa&#10;HK, "
            className="w-full rounded-lg border border-[#CBD5E1] bg-white p-3.5 font-mono text-xs leading-relaxed text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:border-[#1D4ED8]"
          />
        </div>

        <div className="lg:col-span-8 min-w-0 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 overflow-x-auto p-1 bg-[#F1F5F9] rounded-lg scroll-subtle">
              {FILTER_TABS.map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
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
            <span className="text-xs font-mono tabular-nums text-[#64748B]">
              显示 {visibleRows.length} 行
            </span>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
            <div className="overflow-x-auto max-h-[470px] overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold text-[#475569]">
                  <tr>
                    <th className="py-2.5 px-3 whitespace-nowrap">行</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">国家</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">原始值</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">归一化值</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">结果</th>
                    <th className="py-2.5 px-3">说明</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9] text-xs">
                  {visibleRows.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 px-4 text-center text-[#64748B]">
                        当前筛选下没有记录。
                      </td>
                    </tr>
                  ) : (
                    visibleRows.map((row) => {
                      const statusUi = {
                        valid: { text: '有效', color: 'text-[#15803D]', Icon: CheckCircle2 },
                        exempt: { text: '免邮编', color: 'text-[#0369A1]', Icon: Info },
                        invalid: { text: '无效', color: 'text-[#B91C1C]', Icon: AlertCircle },
                        unsupported: { text: '未收录', color: 'text-[#92400E]', Icon: AlertCircle },
                      }[row.status];

                      return (
                        <tr key={`${row.lineNumber}-${row.countryCode}`} className="hover:bg-[#F8FAFC]">
                          <td className="py-2.5 px-3 font-mono text-[#64748B] tabular-nums">
                            {row.lineNumber}
                          </td>
                          <td className="py-2.5 px-3 font-mono font-semibold text-[#0F172A]">
                            {row.countryCode || '—'}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-[#475569] whitespace-nowrap">
                            {row.rawInput.trim() || '（空）'}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-[#0F172A] whitespace-nowrap">
                            {row.normalized || '（空）'}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1 font-semibold ${statusUi.color}`}>
                              <statusUi.Icon className="h-3.5 w-3.5" aria-hidden="true" />
                              {statusUi.text}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-[#64748B] max-w-[260px]">
                            {row.reason ?? '匹配'}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
