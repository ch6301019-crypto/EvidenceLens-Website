import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ClipboardCheck,
  Download,
  Edit3,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  EmptyState,
  InfoTooltip,
  IntegrityNotice,
  PageHeader,
} from '../components/ui/CommonUI';
import { useResearch } from '../context/ResearchContext';
import {
  calculateSourceRubric,
  RUBRIC_CRITERIA,
  RUBRIC_SECTIONS,
} from '../data/rubricCriteria';
import { CriterionRating, SourceEvaluation, SourceType } from '../types/research';
import {
  downloadFile,
  exportSourceEvaluationsCsv,
  slugifyFilename,
} from '../utils/exportUtils';
import { isValidHttpUrl } from '../utils/storage';

const SOURCE_TYPES: SourceType[] = [
  'Peer-reviewed research paper',
  'Review article',
  'Government publication',
  'University publication',
  'Scientific organisation',
  'News article',
  'Educational website',
  'Blog',
  'Social media post',
  'Other',
];

const RATING_OPTIONS: Array<{ value: CriterionRating; label: string; pts: string }> = [
  { value: 'yes', label: 'Yes', pts: '2 pts' },
  { value: 'partial', label: 'Partially', pts: '1 pt' },
  { value: 'no', label: 'No', pts: '0 pts' },
  { value: 'unknown', label: 'Unable to determine', pts: 'Excluded' },
];

function buildInitialResponses(): SourceEvaluation['responses'] {
  const map: SourceEvaluation['responses'] = {};
  for (const c of RUBRIC_CRITERIA) {
    map[c.id] = { criterionId: c.id, rating: 'unknown', explanation: '' };
  }
  return map;
}

export const SourceEvaluatorPage: React.FC = () => {
  const { workspace, saveSourceEvaluation, deleteSourceEvaluation, requestConfirm, showToast } =
    useResearch();

  const [mode, setMode] = useState<'evaluate' | 'compare'>('evaluate');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Source metadata
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [publisher, setPublisher] = useState('');
  const [publicationDate, setPublicationDate] = useState('');
  const [url, setUrl] = useState('');
  const [sourceType, setSourceType] = useState<SourceType>('Peer-reviewed research paper');
  const [projectId, setProjectId] = useState('');
  const [responses, setResponses] = useState<SourceEvaluation['responses']>(() =>
    buildInitialResponses()
  );
  const [strengths, setStrengths] = useState('');
  const [limitations, setLimitations] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Comparison state
  const [compareLeftId, setCompareLeftId] = useState<string>('');
  const [compareRightId, setCompareRightId] = useState<string>('');

  const liveRubric = useMemo(() => calculateSourceRubric(responses), [responses]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setAuthor('');
    setPublisher('');
    setPublicationDate('');
    setUrl('');
    setSourceType('Peer-reviewed research paper');
    setProjectId('');
    setResponses(buildInitialResponses());
    setStrengths('');
    setLimitations('');
    setFormError(null);
  };

  const handleLoadForEdit = (ev: SourceEvaluation) => {
    setMode('evaluate');
    setEditingId(ev.id);
    setTitle(ev.title);
    setAuthor(ev.author);
    setPublisher(ev.publisher);
    setPublicationDate(ev.publicationDate);
    setUrl(ev.url);
    setSourceType(ev.sourceType);
    setProjectId(ev.projectId || '');
    setResponses({ ...buildInitialResponses(), ...ev.responses });
    setStrengths(ev.strengths);
    setLimitations(ev.limitations);
    setFormError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSetRating = (criterionId: string, rating: CriterionRating) => {
    setResponses((prev) => ({
      ...prev,
      [criterionId]: {
        criterionId,
        rating,
        explanation: prev[criterionId]?.explanation || '',
      },
    }));
  };

  const handleSetExplanation = (criterionId: string, explanation: string) => {
    setResponses((prev) => ({
      ...prev,
      [criterionId]: {
        criterionId,
        rating: prev[criterionId]?.rating || 'unknown',
        explanation,
      },
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Please enter the source title before saving.');
      return;
    }
    if (!isValidHttpUrl(url)) {
      setFormError('Source URL must begin with http:// or https://.');
      return;
    }
    const existing = editingId
      ? workspace.sourceEvaluations.find((s) => s.id === editingId)
      : undefined;

    saveSourceEvaluation({
      id: editingId || undefined,
      projectId: projectId || undefined,
      title: title.trim(),
      author: author.trim(),
      publisher: publisher.trim(),
      publicationDate: publicationDate.trim(),
      url: url.trim(),
      sourceType,
      responses,
      strengths: strengths.trim(),
      limitations: limitations.trim(),
      isIllustrativeDemo: existing?.isIllustrativeDemo,
    });

    showToast(editingId ? 'Source evaluation updated.' : 'Source evaluation saved.');
    resetForm();
  };

  const handleDelete = (ev: SourceEvaluation) => {
    requestConfirm({
      title: 'Delete Source Evaluation?',
      message: `Delete the evaluation for "${ev.title}"? This action cannot be undone.`,
      confirmLabel: 'Delete Evaluation',
      tone: 'danger',
      onConfirm: () => {
        deleteSourceEvaluation(ev.id);
        if (editingId === ev.id) resetForm();
        showToast('Source evaluation deleted.', 'info');
      },
    });
  };

  const handleExportSingleJson = (ev: SourceEvaluation) => {
    const calc = calculateSourceRubric(ev.responses);
    downloadFile(
      JSON.stringify(
        {
          notice:
            'Educational checklist summary only; cannot replace peer review. Source details entered by user; independent verification has not been performed.',
          evaluation: ev,
          rubricSummary: {
            totalPoints: calc.totalPoints,
            maxAssessablePoints: calc.maxAssessablePoints,
            assessableCriteria: calc.assessableCount,
            excludedUnknownCriteria: calc.unknownCount,
            percentage: calc.percentage,
          },
        },
        null,
        2
      ),
      `${slugifyFilename(ev.title, 'source-evaluation')}.json`,
      'application/json'
    );
    showToast('Source evaluation exported as JSON.');
  };

  const handleExportAllCsv = () => {
    if (workspace.sourceEvaluations.length === 0) return;
    const csv = exportSourceEvaluationsCsv(workspace.sourceEvaluations);
    downloadFile(csv, 'evidencelens-source-evaluations.csv', 'text/csv;charset=utf-8');
    showToast('All source evaluations exported as CSV.');
  };

  const leftSource =
    workspace.sourceEvaluations.find((s) => s.id === compareLeftId) ||
    workspace.sourceEvaluations[0];
  const rightSource =
    workspace.sourceEvaluations.find((s) => s.id === compareRightId) ||
    workspace.sourceEvaluations[1];

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Investigation Tool 02"
        title="Source Evaluator"
        description="Examine reliability and limitations across eight transparent scientific criteria. Unanswered or indeterminable items are excluded from the percentage denominator."
        actions={
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setMode('evaluate')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                mode === 'evaluate'
                  ? 'bg-white dark:bg-[#102A43] text-[#102A43] dark:text-white shadow-sm'
                  : 'text-[#627D98] dark:text-slate-300'
              }`}
            >
              Evaluate Source
            </button>
            <button
              type="button"
              onClick={() => setMode('compare')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                mode === 'compare'
                  ? 'bg-white dark:bg-[#102A43] text-[#102A43] dark:text-white shadow-sm'
                  : 'text-[#627D98] dark:text-slate-300'
              }`}
            >
              <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Compare Two Sources</span>
            </button>
          </div>
        }
      />

      <IntegrityNotice message="A checklist score is a learning aid. It cannot replace expert peer review or an independent assessment of scientific quality. Source details entered by the user; independent verification has not been performed." />

      {mode === 'compare' ? (
        <section className="space-y-6">
          {workspace.sourceEvaluations.length < 2 ? (
            <EmptyState
              icon={<ArrowLeftRight className="w-5 h-5" />}
              title="Save at least two source evaluations to compare"
              description="Evaluate and save two different sources first—such as a primary research paper and a news article—to examine their rubric breakdowns side-by-side."
              action={
                <button
                  type="button"
                  onClick={() => setMode('evaluate')}
                  className="px-4 py-2 rounded-lg bg-[#0F766E] text-white text-sm font-semibold"
                >
                  Evaluate a Source
                </button>
              }
            />
          ) : (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="compare-left"
                    className="block text-xs font-semibold text-[#627D98] dark:text-slate-300 mb-1"
                  >
                    Source A
                  </label>
                  <select
                    id="compare-left"
                    value={leftSource?.id || ''}
                    onChange={(e) => setCompareLeftId(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                  >
                    {workspace.sourceEvaluations.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="compare-right"
                    className="block text-xs font-semibold text-[#627D98] dark:text-slate-300 mb-1"
                  >
                    Source B
                  </label>
                  <select
                    id="compare-right"
                    value={rightSource?.id || ''}
                    onChange={(e) => setCompareRightId(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                  >
                    {workspace.sourceEvaluations.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {leftSource && rightSource && (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-700 text-left">
                        <th className="py-3 pr-4 font-semibold text-[#102A43] dark:text-white">
                          Rubric Dimension
                        </th>
                        <th className="py-3 px-4 font-semibold text-[#102A43] dark:text-white">
                          {leftSource.title}
                        </th>
                        <th className="py-3 pl-4 font-semibold text-[#102A43] dark:text-white">
                          {rightSource.title}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {(() => {
                        const rLeft = calculateSourceRubric(leftSource.responses);
                        const rRight = calculateSourceRubric(rightSource.responses);
                        return (
                          <>
                            <tr>
                              <td className="py-3 pr-4 font-medium text-[#627D98] dark:text-slate-300">
                                Source Type
                              </td>
                              <td className="py-3 px-4">{leftSource.sourceType}</td>
                              <td className="py-3 pl-4">{rightSource.sourceType}</td>
                            </tr>
                            <tr>
                              <td className="py-3 pr-4 font-medium text-[#627D98] dark:text-slate-300">
                                Educational Checklist Tally
                              </td>
                              <td className="py-3 px-4 font-mono-tabular font-semibold text-[#0F766E] dark:text-[#A7F3D0]">
                                {rLeft.percentage !== null ? `${rLeft.percentage}%` : 'Unscored'} (
                                {rLeft.totalPoints}/{rLeft.maxAssessablePoints} ·{' '}
                                {rLeft.assessableCount} assessable)
                              </td>
                              <td className="py-3 pl-4 font-mono-tabular font-semibold text-[#0F766E] dark:text-[#A7F3D0]">
                                {rRight.percentage !== null ? `${rRight.percentage}%` : 'Unscored'} (
                                {rRight.totalPoints}/{rRight.maxAssessablePoints} ·{' '}
                                {rRight.assessableCount} assessable)
                              </td>
                            </tr>
                            {rLeft.sectionBreakdown.map((sec, idx) => {
                              const secR = rRight.sectionBreakdown[idx];
                              return (
                                <tr key={sec.code}>
                                  <td className="py-2.5 pr-4 font-medium text-[#243B53] dark:text-slate-200">
                                    {sec.code}. {sec.title}
                                  </td>
                                  <td className="py-2.5 px-4 font-mono-tabular">
                                    {sec.percentage !== null
                                      ? `${sec.percentage}% (${sec.points}/${sec.maxPoints})`
                                      : 'Unable to determine'}
                                  </td>
                                  <td className="py-2.5 pl-4 font-mono-tabular">
                                    {secR.percentage !== null
                                      ? `${secR.percentage}% (${secR.points}/${secR.maxPoints})`
                                      : 'Unable to determine'}
                                  </td>
                                </tr>
                              );
                            })}
                          </>
                        );
                      })()}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Form + 8 Criteria */}
          <form onSubmit={handleSave} className="lg:col-span-8 space-y-6" noValidate>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-[#102A43] dark:text-white">
                  {editingId ? 'Edit Source Metadata' : '1. Source Details'}
                </h2>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-xs font-medium text-[#627D98] hover:text-[#102A43] dark:text-slate-300"
                  >
                    Start New Evaluation
                  </button>
                )}
              </div>

              {formError && (
                <div
                  role="alert"
                  className="rounded-lg border border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/50 px-3 py-2.5 text-xs text-rose-900 dark:text-rose-200"
                >
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="src-title"
                    className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
                  >
                    Source Title <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="src-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter the exact article, study, or video title"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="src-author"
                    className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
                  >
                    Author(s)
                  </label>
                  <input
                    id="src-author"
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="Named author(s) or organisation"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="src-publisher"
                    className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
                  >
                    Publisher or Journal
                  </label>
                  <input
                    id="src-publisher"
                    type="text"
                    value={publisher}
                    onChange={(e) => setPublisher(e.target.value)}
                    placeholder="Journal, university, or website publisher"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="src-date"
                    className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
                  >
                    Publication Date
                  </label>
                  <input
                    id="src-date"
                    type="date"
                    value={publicationDate}
                    onChange={(e) => setPublicationDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="src-type"
                    className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
                  >
                    Source Type
                  </label>
                  <select
                    id="src-type"
                    value={sourceType}
                    onChange={(e) => setSourceType(e.target.value as SourceType)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                  >
                    {SOURCE_TYPES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="src-url"
                    className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
                  >
                    Source URL
                  </label>
                  <input
                    id="src-url"
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="src-project"
                    className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
                  >
                    Associate with Project (Optional)
                  </label>
                  <select
                    id="src-project"
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                  >
                    <option value="">No project linked</option>
                    {workspace.projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Assessment Sections A-H */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-[#102A43] dark:text-white">
                2. Assessment Criteria (A–H)
                <InfoTooltip
                  term="Peer Review"
                  customText="Yes = 2 points, Partially = 1 point, No = 0 points. Unable to determine is excluded from the percentage denominator."
                />
              </h2>

              {RUBRIC_SECTIONS.map((sec) => {
                const items = RUBRIC_CRITERIA.filter((c) => c.sectionCode === sec.code);
                return (
                  <div
                    key={sec.code}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-5 space-y-4"
                  >
                    <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                      <h3 className="text-base font-semibold text-[#102A43] dark:text-white">
                        {sec.code}. {sec.title}
                      </h3>
                      <p className="text-xs text-[#627D98] dark:text-slate-300 mt-0.5">
                        {sec.description}
                      </p>
                    </div>

                    <div className="space-y-4">
                      {items.map((criterion) => {
                        const current = responses[criterion.id] || {
                          criterionId: criterion.id,
                          rating: 'unknown' as CriterionRating,
                          explanation: '',
                        };
                        return (
                          <div
                            key={criterion.id}
                            className="rounded-lg bg-[#F7FAFC] dark:bg-[#0B1929]/70 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3"
                          >
                            <div>
                              <div className="text-sm font-medium text-[#102A43] dark:text-white">
                                {criterion.question}
                              </div>
                              <div className="text-xs text-[#627D98] dark:text-slate-400 mt-0.5">
                                {criterion.guidance}
                              </div>
                            </div>

                            <div
                              className="grid grid-cols-2 sm:grid-cols-4 gap-2"
                              role="radiogroup"
                              aria-label={criterion.question}
                            >
                              {RATING_OPTIONS.map((opt) => {
                                const selected = current.rating === opt.value;
                                return (
                                  <button
                                    key={opt.value}
                                    type="button"
                                    role="radio"
                                    aria-checked={selected}
                                    onClick={() => handleSetRating(criterion.id, opt.value)}
                                    className={`px-2.5 py-2 rounded-lg border text-xs font-medium transition-colors text-left ${
                                      selected
                                        ? 'border-[#0F766E] bg-teal-50 text-[#0F766E] dark:border-[#A7F3D0] dark:bg-teal-950/60 dark:text-[#A7F3D0]'
                                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#102A43] text-[#243B53] dark:text-slate-200 hover:border-slate-300'
                                    }`}
                                  >
                                    <div>{opt.label}</div>
                                    <div className="text-[11px] opacity-75 font-mono-tabular">
                                      {opt.pts}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>

                            <input
                              type="text"
                              value={current.explanation}
                              onChange={(e) => handleSetExplanation(criterion.id, e.target.value)}
                              placeholder="Optional note or evidence explaining your rating..."
                              aria-label={`Explanation for: ${criterion.question}`}
                              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#102A43] px-3 py-1.5 text-xs text-[#243B53] dark:text-slate-100"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Strengths & Limitations */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-6 space-y-4">
              <h2 className="text-lg font-semibold text-[#102A43] dark:text-white">
                3. Overall Strengths & Limitations
              </h2>
              <div>
                <label
                  htmlFor="src-strengths"
                  className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
                >
                  Key Strengths Observed
                </label>
                <textarea
                  id="src-strengths"
                  rows={2}
                  value={strengths}
                  onChange={(e) => setStrengths(e.target.value)}
                  placeholder="What did this source explain clearly or back up with traceable data?"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                />
              </div>
              <div>
                <label
                  htmlFor="src-limitations"
                  className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
                >
                  Key Limitations & Missing Details
                </label>
                <textarea
                  id="src-limitations"
                  rows={2}
                  value={limitations}
                  onChange={(e) => setLimitations(e.target.value)}
                  placeholder="What weaknesses, conflicts, or unverified points remain?"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                />
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F766E] hover:bg-[#0D625B] text-white text-sm font-semibold transition-colors"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>{editingId ? 'Update Source Evaluation' : 'Save Source Evaluation'}</span>
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-[#243B53] dark:text-slate-200"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </div>
          </form>

          {/* Right: Live Educational Rubric Summary + Saved Evaluations */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-20">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-5 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h2 className="text-base font-semibold text-[#102A43] dark:text-white">
                  Educational Rubric Tally
                </h2>
                <span className="font-mono-tabular text-xl font-bold text-[#0F766E] dark:text-[#A7F3D0]">
                  {liveRubric.percentage !== null ? `${liveRubric.percentage}%` : '—'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-[#F7FAFC] dark:bg-[#0B1929] p-2.5">
                  <div className="font-mono-tabular text-base font-bold text-[#102A43] dark:text-white">
                    {liveRubric.totalPoints}/{liveRubric.maxAssessablePoints}
                  </div>
                  <div className="text-[11px] text-[#627D98] dark:text-slate-400">Points</div>
                </div>
                <div className="rounded-lg bg-[#F7FAFC] dark:bg-[#0B1929] p-2.5">
                  <div className="font-mono-tabular text-base font-bold text-[#102A43] dark:text-white">
                    {liveRubric.assessableCount}/{liveRubric.totalCriteria}
                  </div>
                  <div className="text-[11px] text-[#627D98] dark:text-slate-400">Assessable</div>
                </div>
                <div className="rounded-lg bg-[#F7FAFC] dark:bg-[#0B1929] p-2.5">
                  <div className="font-mono-tabular text-base font-bold text-[#102A43] dark:text-white">
                    {liveRubric.unknownCount}
                  </div>
                  <div className="text-[11px] text-[#627D98] dark:text-slate-400">Excluded</div>
                </div>
              </div>

              {/* Custom SVG Bar Breakdown */}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-[#627D98] dark:text-slate-300">
                  Section Breakdown (A–H)
                </h3>
                <div className="space-y-2">
                  {liveRubric.sectionBreakdown.map((sec) => (
                    <div key={sec.code} className="text-xs">
                      <div className="flex justify-between mb-1">
                        <span className="text-[#243B53] dark:text-slate-200 truncate pr-2">
                          {sec.code}. {sec.title}
                        </span>
                        <span className="font-mono-tabular text-[#627D98] dark:text-slate-400 shrink-0">
                          {sec.percentage !== null ? `${sec.percentage}%` : 'N/A'}
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#0F766E] dark:bg-[#A7F3D0] transition-all duration-200"
                          style={{ width: `${sec.percentage ?? 0}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-3 space-y-2 text-xs">
                <div className="font-semibold text-[#102A43] dark:text-white">
                  Criteria Requiring Further Investigation (
                  {liveRubric.needsFurtherInvestigation.length})
                </div>
                {liveRubric.needsFurtherInvestigation.length === 0 ? (
                  <p className="text-[#627D98] dark:text-slate-400">
                    All 19 criteria marked Yes.
                  </p>
                ) : (
                  <ul className="max-h-36 overflow-y-auto space-y-1 text-[#627D98] dark:text-slate-300 pr-1">
                    {liveRubric.needsFurtherInvestigation.slice(0, 6).map((c) => (
                      <li key={c.id}>• {c.sectionTitle}: {c.question}</li>
                    ))}
                    {liveRubric.needsFurtherInvestigation.length > 6 && (
                      <li className="italic">
                        + {liveRubric.needsFurtherInvestigation.length - 6} more criteria
                      </li>
                    )}
                  </ul>
                )}
              </div>

              <p className="text-[11px] text-[#627D98] dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-3">
                Note: This percentage reflects only the {liveRubric.assessableCount} criteria you
                could assess. It is an educational guide, not an official credibility rating.
              </p>
            </div>

            {/* Saved Evaluations List */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-[#102A43] dark:text-white">
                  Saved Evaluations ({workspace.sourceEvaluations.length})
                </h2>
                {workspace.sourceEvaluations.length > 0 && (
                  <button
                    type="button"
                    onClick={handleExportAllCsv}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] dark:text-[#A7F3D0] hover:underline"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Export CSV</span>
                  </button>
                )}
              </div>

              {workspace.sourceEvaluations.length === 0 ? (
                <div className="text-center py-4 text-xs text-[#627D98] dark:text-slate-400">
                  <ClipboardCheck className="w-6 h-6 mx-auto mb-2 text-[#0F766E] dark:text-[#A7F3D0]" />
                  No source evaluations saved yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {workspace.sourceEvaluations.map((ev) => {
                    const calc = calculateSourceRubric(ev.responses);
                    return (
                      <div
                        key={ev.id}
                        className="rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F7FAFC] dark:bg-[#0B1929]/70 p-3 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-sm font-semibold text-[#102A43] dark:text-white leading-snug">
                              {ev.title}
                            </div>
                            <div className="text-xs text-[#627D98] dark:text-slate-400 mt-0.5">
                              {ev.sourceType} ·{' '}
                              <span className="font-mono-tabular">
                                {calc.percentage !== null ? `${calc.percentage}%` : 'Unscored'}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 pt-1">
                          <button
                            type="button"
                            onClick={() => handleLoadForEdit(ev)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] dark:text-[#A7F3D0] hover:underline"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleExportSingleJson(ev)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#243B53] dark:text-slate-300 hover:underline"
                          >
                            <Download className="w-3 h-3" />
                            <span>JSON</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(ev)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 dark:text-rose-300 hover:underline ml-auto"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
