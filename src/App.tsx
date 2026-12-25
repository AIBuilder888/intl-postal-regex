import { useState } from 'react';
import { TopBar, type ActiveView } from './components/TopBar';
import { PlaygroundView } from './components/PlaygroundView';
import { PatternsView } from './components/PatternsView';
import { BatchView } from './components/BatchView';
import { FilesView } from './components/FilesView';
import { PublishView } from './components/PublishView';
import { REFERENCE_LINKS, type RepoFileId } from './lib/repoFiles';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('playground');
  const [selectedCountry, setSelectedCountry] = useState('US');
  const [postalInput, setPostalInput] = useState(' 02138 ');
  const [activeFileId, setActiveFileId] = useState<RepoFileId>('validate.ts');

  const handleOpenFiles = (fileId?: string) => {
    if (fileId) {
      setActiveFileId(fileId as RepoFileId);
    }
    setActiveView('files');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTestCountry = (code: string, sample: string) => {
    setSelectedCountry(code);
    setPostalInput(sample);
    setActiveView('playground');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (view: ActiveView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <TopBar activeView={activeView} onNavigate={handleNavigate} />

      <main className="flex-1 mx-auto w-full max-w-[1200px] px-4 sm:px-6 py-8 sm:py-10">
        {activeView === 'playground' && (
          <PlaygroundView
            selectedCountry={selectedCountry}
            postalInput={postalInput}
            onCountryChange={setSelectedCountry}
            onPostalInputChange={setPostalInput}
            onOpenFiles={handleOpenFiles}
          />
        )}

        {activeView === 'patterns' && (
          <PatternsView onTestCountry={handleTestCountry} />
        )}

        {activeView === 'batch' && <BatchView />}

        {activeView === 'files' && (
          <FilesView
            activeFileId={activeFileId}
            onSelectFile={setActiveFileId}
          />
        )}

        {activeView === 'publish' && <PublishView />}
      </main>

      <footer className="border-t border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-[#64748B]">
          <div>
            intl-postal-regex · MIT 开源 · 零运行时依赖
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a
              href={REFERENCE_LINKS.guide.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#0F172A] transition-colors"
            >
              {REFERENCE_LINKS.guide.label}
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={REFERENCE_LINKS.generator.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#0F172A] transition-colors"
            >
              {REFERENCE_LINKS.generator.label}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
