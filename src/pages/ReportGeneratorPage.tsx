import React, { useEffect, useMemo, useState } from 'react';
import { Download, Edit3, Eye, FileText, Printer, RotateCcw } from 'lucide-react';
import { EmptyState, IntegrityNotice, PageHeader } from '../components/ui/CommonUI';
import { useResearch } from '../context/ResearchContext';
import { ReportDraftOverrides } from '../types/research';
import {
  buildReportHtml,
  buildReportMarkdown,
  compileProjectReport,
  downloadFile,
  slugifyFilename,
} from '../utils/exportUtils';

export const ReportGeneratorPage: React.FC = () => {
  const {
    workspace,
    activeReportProjectId,
    setActiveReportProjectRoute,
    saveReportOverrides,
    resetReportOverrides,
    flushPendingSaves,
    requestConfirm,
    navigateTo,
    logReportExport,
    showToast,
  } = useResearch();

  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    activeReportProjectId || workspace.projects[0]?.id || ''
  );
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    if (
      activeReportProjectId &&
      workspace.projects.some((p) => p.id === activeReportProjectId)
    ) {
      setSelectedProjectId(activeReportProjectId);
    } else if (
      workspace.projects.length > 0 &&
      (!selectedProjectId || !workspace.projects.some((p) => p.id === selectedProjectId))
    ) {
      setSelectedProjectId(workspace.projects[0].id);
    } else if (workspace.projects.length === 0) {
      setSelectedProjectId('');
    }
  }, [activeReportProjectId, workspace.projects, selectedProjectId]);

  const project = workspace.projects.find((p) => p.id === selectedProjectId);

  const currentOverrides: ReportDraftOverrides = useMemo(
    () => (project ? workspace.reportOverridesByProject?.[project.id] || {} : {}),
    [project, workspace.reportOverridesByProject]
  );

  const hasOverrides = Object.keys(currentOverrides).length > 0;

  const report = useMemo(() => {
    if (!project) return null;
    return compileProjectReport(
      project,
      {
        claims: workspace.claims.filter((x) => x.projectId === project.id),
        sources: workspace.sourceEvaluations.filter((x) => x.projectId === project.id),
        evidenceArgs: workspace.evidenceArguments.filter((x) => x.projectId === project.id),
        questions: workspace.researchQuestions.filter((x) => x.projectId === project.id),
        citations: workspace.citations.filter((x) => x.projectId === project.id),
      },
      currentOverrides
    );
  }, [project, workspace, currentOverrides]);

  const updateOverride = (field: keyof ReportDraftOverrides, value: string) => {
    if (!project) return;
    saveReportOverrides(
      project.id,
      {
        ...currentOverrides,
        [field]: value,
      },
      { deferPersist: true }
    );
  };

  const handleResetDraft = () => {
    if (!project || !hasOverrides) return;
    requestConfirm({
      title: 'Reset Report Draft Edits?',
      message:
        'Restore this report draft back to the original compiled project data? Your original saved project, claims, and notes remain safe.',
      confirmLabel: 'Reset Draft',
      tone: 'primary',
      onConfirm: () => {
        resetReportOverrides(project.id);
        showToast('Report draft reverted to saved project data.', 'info');
      },
    });
  };

  const handleDownloadHtml = () => {
    if (!report) return;
    const html = buildReportHtml(report);
    downloadFile(
      html,
      `${slugifyFilename(report.project.title, 'research-report')}.html`,
      'text/html;charset=utf-8'
    );
    logReportExport(report.project.title, 'HTML');
    showToast('Standalone HTML report downloaded.');
  };

  const handleDownloadMarkdown = () => {
    if (!report) return;
    const md = buildReportMarkdown(report);
    downloadFile(
      md,
      `${slugifyFilename(report.project.title, 'research-report')}.md`,
      'text/markdown;charset=utf-8'
    );
    logReportExport(report.project.title, 'Markdown');
    showToast('Markdown report downloaded.');
  };

  const handleDownloadJson = () => {
    if (!report) return;
    const payload = {
      integrityNotice:
        'Draft student report compiled from user-entered data. Not peer-reviewed or publication-ready.',
      generatedAt: new Date().toISOString(),
      ...report,
    };
    downloadFile(
      JSON.stringify(payload, null, 2),
      `${slugifyFilename(report.project.title, 'research-report')}.json`,
      'application/json'
    );
    logReportExport(report.project.title, 'JSON');
    showToast('Structured JSON report downloaded.');
  };

  const renderSectionText = (text: string) =>
    text ? (
      <p className="text-sm text-[#243B53] dark:text-slate-200 whitespace-pre-line leading-relaxed">
        {text}
      </p>
    ) : (
      <p className="text-sm italic text-[#627D98] dark:text-slate-400">
        Incomplete — no user data entered for this section yet.
      </p>
    );

  const renderSectionList = (items: string[]) =>
    items.length > 0 ? (
      <ul className="space-y-2 text-sm text-[#243B53] dark:text-slate-200 list-disc pl-5">
        {items.map((item, idx) => (
          <li key={`${idx}-${item.slice(0, 15)}`} className="leading-relaxed">
            {item}
          </li>
        ))}
      </ul>
    ) : (
      <p className="text-sm italic text-[#627D98] dark:text-slate-400">
        Incomplete — no linked entries saved for this section yet.
      </p>
    );

  return (
    <div className="space-y-8">
      <div className="no-print">
        <PageHeader
          kicker="Structured Report Generator"
          title="Research Report Generator"
          description="Compile a 13-section draft report directly from a saved research project and its linked claims, sources, evidence, questions, and citations."
          actions={
            workspace.projects.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    flushPendingSaves();
                    setEditMode((m) => !m);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#102A43] text-xs font-semibold text-[#102A43] dark:text-white"
                >
                  {editMode ? <Eye className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
                  <span>{editMode ? 'Preview Report' : 'Edit Before Export'}</span>
                </button>
                {hasOverrides && (
                  <button
                    type="button"
                    onClick={handleResetDraft}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#102A43] text-xs font-semibold text-[#627D98] hover:text-[#102A43] dark:text-slate-300 dark:hover:text-white"
                    title="Revert custom report draft edits back to original saved project data"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Draft</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#102A43] text-xs font-semibold text-[#102A43] dark:text-white"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadHtml}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D625B] text-white text-xs font-semibold"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>HTML</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadMarkdown}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#102A43] text-xs font-semibold text-[#102A43] dark:text-white"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Markdown</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#102A43] text-xs font-semibold text-[#102A43] dark:text-white"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>JSON</span>
                </button>
              </div>
            )
          }
        />
      </div>

      <div className="no-print">
        <IntegrityNotice message="Report Integrity Notice: Missing sections are explicitly marked incomplete rather than filled with invented text. This compiled draft is an educational student report—not peer-reviewed or publication-ready." />
      </div>

      {workspace.projects.length === 0 || !report ? (
        <EmptyState
          icon={<FileText className="w-5 h-5" />}
          title="No saved research projects found"
          description="Create a research project in My Research first (and optionally link claims, sources, evidence, or citations) to generate a structured 13-section report."
          action={
            <button
              type="button"
              onClick={() => navigateTo('my-research')}
              className="px-4 py-2 rounded-lg bg-[#0F766E] text-white text-sm font-semibold"
            >
              Go to My Research
            </button>
          }
        />
      ) : (
        <div className="space-y-6">
          {/* Project Selector */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
            <div className="flex items-center gap-3 flex-1">
              <label
                htmlFor="report-project-select"
                className="text-sm font-semibold text-[#102A43] dark:text-white whitespace-nowrap"
              >
                Select Project:
              </label>
              <select
                id="report-project-select"
                value={selectedProjectId}
                onChange={(e) => {
                  flushPendingSaves();
                  const nextId = e.target.value;
                  setSelectedProjectId(nextId);
                  setActiveReportProjectRoute(nextId || null);
                }}
                className="flex-1 max-w-md rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
              >
                {workspace.projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="text-xs font-mono-tabular text-[#627D98] dark:text-slate-300">
              {13 - report.incompleteSections.length}/13 sections populated
              {hasOverrides ? ' · Custom draft edits saved' : ''}
            </div>
          </div>

          {/* 13-Section Report Document */}
          <article className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-6 sm:p-10 space-y-6 print-container">
            <header className="border-b border-slate-200 dark:border-slate-800 pb-5">
              <div className="text-xs text-[#627D98] dark:text-slate-400">
                {report.project.scientificField} · Status: {report.project.status} · Draft Student
                Report
              </div>
              <h2 className="text-2xl font-bold text-[#102A43] dark:text-white mt-1">
                {report.sections.title}
              </h2>
              {report.incompleteSections.length > 0 && (
                <p className="mt-2 text-xs text-amber-800 dark:text-amber-300">
                  Incomplete sections ({report.incompleteSections.length}):{' '}
                  {report.incompleteSections.join(', ')}
                </p>
              )}
            </header>

            <section className="space-y-1.5">
              <h3 className="text-base font-semibold text-[#102A43] dark:text-white">
                1. Project Title
              </h3>
              {renderSectionText(report.sections.title)}
            </section>

            <section className="space-y-1.5">
              <h3 className="text-base font-semibold text-[#102A43] dark:text-white">
                2. Research Background
              </h3>
              {editMode ? (
                <textarea
                  rows={3}
                  aria-label="Edit Research Background"
                  value={currentOverrides.background ?? report.sections.background}
                  onChange={(e) => updateOverride('background', e.target.value)}
                  onBlur={flushPendingSaves}
                  placeholder="Add or refine research background..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F7FAFC] dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                />
              ) : (
                renderSectionText(report.sections.background)
              )}
            </section>

            <section className="space-y-1.5">
              <h3 className="text-base font-semibold text-[#102A43] dark:text-white">
                3. Research Question
              </h3>
              {renderSectionText(report.sections.researchQuestion)}
            </section>

            <section className="space-y-1.5">
              <h3 className="text-base font-semibold text-[#102A43] dark:text-white">
                4. Research Objective
              </h3>
              {editMode ? (
                <textarea
                  rows={2}
                  aria-label="Edit Research Objective"
                  value={currentOverrides.objective ?? report.sections.objective}
                  onChange={(e) => updateOverride('objective', e.target.value)}
                  onBlur={flushPendingSaves}
                  placeholder="State the main objective of your investigation..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F7FAFC] dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                />
              ) : (
                renderSectionText(report.sections.objective)
              )}
            </section>

            <section className="space-y-1.5">
              <h3 className="text-base font-semibold text-[#102A43] dark:text-white">
                5. Methodology or Investigation Approach
              </h3>
              {editMode ? (
                <textarea
                  rows={3}
                  aria-label="Edit Methodology"
                  value={currentOverrides.methodology ?? report.sections.methodology}
                  onChange={(e) => updateOverride('methodology', e.target.value)}
                  onBlur={flushPendingSaves}
                  placeholder="Describe how evidence was searched, evaluated, or collected..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F7FAFC] dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                />
              ) : (
                renderSectionText(report.sections.methodology)
              )}
            </section>

            <section className="space-y-1.5">
              <h3 className="text-base font-semibold text-[#102A43] dark:text-white">
                6. Sources Evaluated
              </h3>
              {renderSectionList(report.sections.sourcesEvaluated)}
            </section>

            <section className="space-y-1.5">
              <h3 className="text-base font-semibold text-[#102A43] dark:text-white">
                7. Supporting Evidence
              </h3>
              {renderSectionList(report.sections.supportingEvidence)}
            </section>

            <section className="space-y-1.5">
              <h3 className="text-base font-semibold text-[#102A43] dark:text-white">
                8. Opposing Evidence
              </h3>
              {renderSectionList(report.sections.opposingEvidence)}
            </section>

            <section className="space-y-1.5">
              <h3 className="text-base font-semibold text-[#102A43] dark:text-white">
                9. Analysis
              </h3>
              {editMode ? (
                <textarea
                  rows={3}
                  aria-label="Edit Analysis"
                  value={currentOverrides.analysis ?? report.sections.analysis}
                  onChange={(e) => updateOverride('analysis', e.target.value)}
                  onBlur={flushPendingSaves}
                  placeholder="Explain how the evidence weighs together..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F7FAFC] dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                />
              ) : (
                renderSectionText(report.sections.analysis)
              )}
            </section>

            <section className="space-y-1.5">
              <h3 className="text-base font-semibold text-[#102A43] dark:text-white">
                10. Limitations
              </h3>
              {editMode ? (
                <textarea
                  rows={3}
                  aria-label="Edit Limitations"
                  value={currentOverrides.limitations ?? report.sections.limitations}
                  onChange={(e) => updateOverride('limitations', e.target.value)}
                  onBlur={flushPendingSaves}
                  placeholder="Document study and evidence limitations..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F7FAFC] dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                />
              ) : (
                renderSectionText(report.sections.limitations)
              )}
            </section>

            <section className="space-y-1.5">
              <h3 className="text-base font-semibold text-[#102A43] dark:text-white">
                11. Unanswered Questions
              </h3>
              {editMode ? (
                <textarea
                  rows={2}
                  aria-label="Edit Unanswered Questions"
                  value={
                    currentOverrides.unansweredQuestions ?? report.sections.unansweredQuestions
                  }
                  onChange={(e) => updateOverride('unansweredQuestions', e.target.value)}
                  onBlur={flushPendingSaves}
                  placeholder="Note questions needing further research..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F7FAFC] dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                />
              ) : (
                renderSectionText(report.sections.unansweredQuestions)
              )}
            </section>

            <section className="space-y-1.5">
              <h3 className="text-base font-semibold text-[#102A43] dark:text-white">
                12. Conclusion
              </h3>
              {editMode ? (
                <textarea
                  rows={3}
                  aria-label="Edit Conclusion"
                  value={currentOverrides.conclusion ?? report.sections.conclusion}
                  onChange={(e) => updateOverride('conclusion', e.target.value)}
                  onBlur={flushPendingSaves}
                  placeholder="Write a balanced conclusion proportionate to your evidence..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F7FAFC] dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                />
              ) : (
                renderSectionText(report.sections.conclusion)
              )}
            </section>

            <section className="space-y-1.5">
              <h3 className="text-base font-semibold text-[#102A43] dark:text-white">
                13. References
              </h3>
              {renderSectionList(report.sections.references)}
            </section>
          </article>
        </div>
      )}
    </div>
  );
};
