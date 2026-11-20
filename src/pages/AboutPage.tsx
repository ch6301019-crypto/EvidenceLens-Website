import React from 'react';
import { BookOpen, Lock, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../components/ui/CommonUI';
import { useResearch } from '../context/ResearchContext';
import { RESEARCH_GLOSSARY } from '../data/glossary';

export const AboutPage: React.FC = () => {
  const { navigateTo } = useResearch();

  return (
    <div className="space-y-10 max-w-4xl">
      <PageHeader
        kicker="About EvidenceLens"
        title="Teaching how to evaluate science—without telling you what to believe"
        description="EvidenceLens is a free scientific research-literacy platform built for students in Classes 9–12, teachers, and independent learners."
      />

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-6 space-y-4">
        <div className="flex items-center gap-2.5 text-[#0F766E] dark:text-[#A7F3D0]">
          <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-[#102A43] dark:text-white">
            Scientific Integrity Commitments
          </h2>
        </div>
        <ul className="space-y-2.5 text-sm text-[#243B53] dark:text-slate-200 list-disc pl-5 leading-relaxed">
          <li>
            <strong>No automated truth verdicts:</strong> EvidenceLens never declares a scientific
            claim true, false, proven, or disproven.
          </li>
          <li>
            <strong>Transparent rule-based guidance:</strong> Tools like the Source Evaluator rubric
            and Research Question Builder run deterministic client-side formulas and checklists—not
            hidden AI black boxes.
          </li>
          <li>
            <strong>No fabricated references or statistics:</strong> The platform never invents
            author names, DOIs, sample sizes, or findings. Any illustrative walkthrough example is
            explicitly marked as <em>&ldquo;Illustrative educational example — not real research data.&rdquo;</em>
          </li>
          <li>
            <strong>No unverified source claims:</strong> Entered links and citations carry an
            explicit reminder that independent external verification has not been performed.
          </li>
        </ul>
      </section>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-6 space-y-4">
        <div className="flex items-center gap-2.5 text-[#0F766E] dark:text-[#A7F3D0]">
          <Lock className="w-5 h-5" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-[#102A43] dark:text-white">
            Privacy & Local Browser Storage Limits
          </h2>
        </div>
        <ul className="space-y-2 text-sm text-[#243B53] dark:text-slate-200 list-disc pl-5 leading-relaxed">
          <li>No mandatory registration, login, password, or personal profile is required.</li>
          <li>
            All projects, claims, evaluations, evidence entries, citations, and quiz results are
            saved locally in this browser&apos;s <code className="font-mono-tabular">localStorage</code>.
          </li>
          <li>
            Data is not encrypted in browser storage and is not automatically synced across
            different computers or phones.
          </li>
          <li>
            Clearing browser site data can erase saved work—use{' '}
            <button
              type="button"
              onClick={() => navigateTo('my-research')}
              className="font-semibold text-[#0F766E] dark:text-[#A7F3D0] hover:underline"
            >
              My Research → Export Workspace JSON
            </button>{' '}
            regularly to keep your own backups.
          </li>
        </ul>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-5 h-5 text-[#0F766E] dark:text-[#A7F3D0]" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-[#102A43] dark:text-white">
            Research Terminology Quick Glossary
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.values(RESEARCH_GLOSSARY).map((item) => (
            <div
              key={item.term}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-4 space-y-1.5"
            >
              <h3 className="text-sm font-semibold text-[#102A43] dark:text-white">
                {item.term}
              </h3>
              <p className="text-xs text-[#243B53] dark:text-slate-300 leading-relaxed">
                {item.definition}
              </p>
              {item.example && (
                <p className="text-xs text-[#627D98] dark:text-slate-400">
                  <span className="font-medium">Example:</span> {item.example}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
