import React from 'react';
import { useResearch } from '../../context/ResearchContext';
import { PageId } from '../../types/research';
import { EvidenceLensLogo } from '../ui/CommonUI';

export const Footer: React.FC = () => {
  const { navigateTo } = useResearch();

  const linkBtn = (id: PageId, label: string) => (
    <button
      key={id}
      type="button"
      onClick={() => navigateTo(id)}
      className="text-sm text-[#627D98] hover:text-[#102A43] dark:text-slate-400 dark:hover:text-white transition-colors text-left"
    >
      {label}
    </button>
  );

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] mt-16 no-print">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <EvidenceLensLogo className="w-7 h-7" />
              <span className="font-display text-base font-bold text-[#102A43] dark:text-white">
                EvidenceLens
              </span>
            </div>
            <p className="mt-3 text-sm text-[#627D98] dark:text-slate-300 max-w-md leading-relaxed">
              Think critically. Evaluate evidence. Understand science. A free, privacy-conscious
              research-literacy workspace for Classes 9–12 students, teachers, and independent
              learners.
            </p>
            <p className="mt-3 text-xs text-[#627D98] dark:text-slate-400">
              All research notes and projects stay locally in your browser. No account required.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[#102A43] dark:text-white mb-3">
              Investigation Tools
            </h2>
            <div className="flex flex-col gap-2">
              {linkBtn('claim-checker', 'Claim Checker')}
              {linkBtn('source-evaluator', 'Source Evaluator')}
              {linkBtn('evidence-builder', 'Evidence Builder')}
              {linkBtn('question-builder', 'Research Question Builder')}
              {linkBtn('citation-organizer', 'Citation Organizer')}
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[#102A43] dark:text-white mb-3">
              Workspace & Learning
            </h2>
            <div className="flex flex-col gap-2">
              {linkBtn('home', 'Home')}
              {linkBtn('my-research', 'My Research')}
              {linkBtn('report-generator', 'Report Generator')}
              {linkBtn('learning-hub', 'Learning Hub (10 Lessons)')}
              {linkBtn('about', 'About & Scientific Integrity')}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
