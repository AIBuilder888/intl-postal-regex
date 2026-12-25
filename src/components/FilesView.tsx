import { useMemo } from 'react';
import { Download } from 'lucide-react';
import {
  REPO_FILES,
  downloadCleanRepoZip,
  triggerTextDownload,
  type RepoFileId,
} from '../lib/repoFiles';
import { CopyButton } from './CopyButton';

interface FilesViewProps {
  activeFileId: RepoFileId;
  onSelectFile: (id: RepoFileId) => void;
}

export function FilesView({ activeFileId, onSelectFile }: FilesViewProps) {
  const activeFile = useMemo(
    () => REPO_FILES.find((f) => f.id === activeFileId) ?? REPO_FILES[0],
    [activeFileId]
  );

  const lineCount = useMemo(
    () => activeFile.content.split(/\r?\n/).length,
    [activeFile.content]
  );

  const byteSize = useMemo(() => {
    const bytes = new TextEncoder().encode(activeFile.content).length;
    return bytes >= 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${bytes} B`;
  }, [activeFile.content]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            仓库文件与 Gist 片段
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            纯净工具库仅包含下列 7 个文件；点击右侧按钮可直接打包下载干净的 ZIP。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              triggerTextDownload(
                activeFile.downloadName,
                activeFile.content,
                activeFile.mimeType
              )
            }
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F8FAFC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            下载 {activeFile.downloadName}
          </button>
          <button
            type="button"
            onClick={downloadCleanRepoZip}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1D4ED8] rounded-md hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            打包下载 7 文件 ZIP
          </button>
        </div>
      </div>

      {/* File Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto p-1 bg-[#F1F5F9] rounded-lg scroll-subtle">
        {REPO_FILES.map((file) => {
          const isActive = file.id === activeFile.id;
          return (
            <button
              key={file.id}
              type="button"
              onClick={() => onSelectFile(file.id)}
              className={`px-3 py-2 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive
                  ? 'bg-white text-[#0F172A] shadow-sm font-semibold'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {file.label}
            </button>
          );
        })}
      </div>

      {/* Code Viewer */}
      <div className="border border-[#1E293B] rounded-lg overflow-hidden bg-[#0F172A]">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[#1E293B] bg-[#0B1220]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
              <span className="font-mono font-semibold text-[#F8FAFC]">
                {activeFile.id}
              </span>
              <span className="text-[#64748B]" aria-hidden="true">·</span>
              <span className="text-[#94A3B8]">{activeFile.language}</span>
              <span className="text-[#64748B]" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-[#94A3B8]">
                {lineCount} 行
              </span>
              <span className="text-[#64748B]" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-[#94A3B8]">
                {byteSize}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#94A3B8] truncate max-w-2xl">
              {activeFile.summary}
            </p>
          </div>

          <CopyButton
            text={activeFile.content}
            label="复制全文"
            copiedLabel="已复制全文"
            ariaLabel={`复制 ${activeFile.id} 全文`}
            variant="dark"
          />
        </div>

        <pre className="p-4 overflow-x-auto max-h-[600px] overflow-y-auto text-xs font-mono leading-relaxed text-[#E2E8F0]">
          <code>{activeFile.content}</code>
        </pre>
      </div>
    </div>
  );
}
