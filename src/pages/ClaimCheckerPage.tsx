import React, { useMemo, useRef, useState } from 'react';
import {
  CheckSquare,
  Download,
  Edit3,
  ExternalLink,
  FileSearch,
  Plus,
  Square,
  Trash2,
} from 'lucide-react';
import {
  EmptyState,
  InfoTooltip,
  IntegrityNotice,
  PageHeader,
} from '../components/ui/CommonUI';
import { useResearch } from '../context/ResearchContext';
import { ClaimChecklistItem, ClaimInvestigation } from '../types/research';
import { downloadFile, slugifyFilename } from '../utils/exportUtils';
import { generateId, isValidHttpUrl } from '../utils/storage';

const DEFAULT_CHECKLIST: Array<Omit<ClaimChecklistItem, 'completed'>> = [
  { id: 'step-1', label: 'Clarify the exact claim and any measurable variables mentioned' },
  { id: 'step-2', label: 'Trace the claim back to original primary research or data' },
  { id: 'step-3', label: 'Search for evidence that challenges or limits the claim' },
  { id: 'step-4', label: 'Check for confounding variables and alternative explanations' },
  { id: 'step-5', label: 'Evaluate reliability of the source using Source Evaluator' },
];

const STANDARD_INVESTIGATION_QUESTIONS = [
  'What exactly is being claimed (and what population or condition does it cover)?',
  'What observable evidence or study design would genuinely support this claim?',
  'What evidence could challenge, limit, or contradict it?',
  'What confounding variables or background factors might matter?',
  'What key details (sample size, control group, duration, funding) are missing?',
  'What alternative explanations could account for the same observation?',
];

export const ClaimCheckerPage: React.FC = () => {
  const {
    workspace,
    saveClaim,
    deleteClaim,
    flushPendingSaves,
    recordUserActivity,
    requestConfirm,
    showToast,
    navigateTo,
  } = useResearch();
  const limitationsFocusValueRef = useRef<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Form inputs
  const [claimText, setClaimText] = useState('');
  const [topic, setTopic] = useState('');
  const [encounteredWhere, setEncounteredWhere] = useState('');
  const [motivation, setMotivation] = useState('');
  const [supportingInput, setSupportingInput] = useState('');
  const [opposingInput, setOpposingInput] = useState('');
  const [sourceLinksInput, setSourceLinksInput] = useState('');
  const [projectId, setProjectId] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Inline add controls on organized view
  const [newSupportItem, setNewSupportItem] = useState('');
  const [newOpposeItem, setNewOpposeItem] = useState('');
  const [newMissingItem, setNewMissingItem] = useState('');
  const [newChecklistStep, setNewChecklistStep] = useState('');

  const activeClaim: ClaimInvestigation | undefined = useMemo(
    () => workspace.claims.find((c) => c.id === selectedId) || workspace.claims[0],
    [workspace.claims, selectedId]
  );

  const resetForm = () => {
    setEditingId(null);
    setClaimText('');
    setTopic('');
    setEncounteredWhere('');
    setMotivation('');
    setSupportingInput('');
    setOpposingInput('');
    setSourceLinksInput('');
    setProjectId('');
    setFormError(null);
  };

  const splitLines = (raw: string): string[] =>
    raw
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimText.trim()) {
      setFormError('Please enter the scientific claim you want to investigate.');
      return;
    }

    const links = splitLines(sourceLinksInput);
    const invalidLink = links.find((l) => !isValidHttpUrl(l));
    if (invalidLink) {
      setFormError(`Invalid URL format: "${invalidLink}". Links must start with http:// or https://.`);
      return;
    }

    const existing = editingId ? workspace.claims.find((c) => c.id === editingId) : undefined;

    const saved = saveClaim({
      id: editingId || undefined,
      projectId: projectId || undefined,
      claim: claimText.trim(),
      topic: topic.trim() || 'General Science',
      encounteredWhere: encounteredWhere.trim(),
      motivation: motivation.trim(),
      supportingEvidence: splitLines(supportingInput),
      opposingEvidence: splitLines(opposingInput),
      sourceLinks: links,
      missingInformation: existing?.missingInformation || [
        'Sample size and control comparison details not yet documented.',
      ],
      limitations:
        existing?.limitations ||
        'Uncertainty note: User-entered claim requires independent inspection of primary evidence.',
      checklist:
        existing?.checklist ||
        DEFAULT_CHECKLIST.map((item) => ({ ...item, completed: false })),
      isIllustrativeDemo: existing?.isIllustrativeDemo,
    });

    setSelectedId(saved.id);
    resetForm();
    showToast(editingId ? 'Claim investigation updated.' : 'Claim investigation saved locally.');
  };

  const startEdit = (item: ClaimInvestigation) => {
    setEditingId(item.id);
    setClaimText(item.claim);
    setTopic(item.topic);
    setEncounteredWhere(item.encounteredWhere);
    setMotivation(item.motivation);
    setSupportingInput(item.supportingEvidence.join('\n'));
    setOpposingInput(item.opposingEvidence.join('\n'));
    setSourceLinksInput(item.sourceLinks.join('\n'));
    setProjectId(item.projectId || '');
    setFormError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateActiveClaim = (
    patch: Partial<ClaimInvestigation>,
    message?: string,
    options?: { recordActivity?: boolean; activityLabel?: string; deferPersist?: boolean }
  ) => {
    if (!activeClaim) return;
    saveClaim({ ...activeClaim, ...patch }, options);
    if (message) showToast(message);
  };

  const handleExportClaimJson = (item: ClaimInvestigation) => {
    downloadFile(
      JSON.stringify(item, null, 2),
      `${slugifyFilename(item.claim, 'claim-investigation')}.json`,
      'application/json'
    );
    showToast('Claim investigation exported as JSON.');
  };

  const handleDeleteClaim = (item: ClaimInvestigation) => {
    requestConfirm({
      title: 'Delete Claim Investigation?',
      message: `Are you sure you want to delete "${item.claim.slice(0, 90)}"? This cannot be undone.`,
      confirmLabel: 'Delete Claim',
      tone: 'danger',
      onConfirm: () => {
        deleteClaim(item.id);
        if (selectedId === item.id) setSelectedId(null);
        if (editingId === item.id) resetForm();
        showToast('Claim investigation deleted.', 'info');
      },
    });
  };

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Investigation Tool 01"
        title="Claim Checker"
        description="Break down a scientific statement into clear questions, weigh supporting and opposing points, spot missing information, and plan next investigation steps."
      />

      <IntegrityNotice message="Scientific Integrity Rule: EvidenceLens never automatically declares a scientific claim true, false, proven, or disproven, and does not verify external URLs or generate references. This workspace structures your own reasoning." />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Claim Submission / Edit Form */}
        <section className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[#102A43] dark:text-white">
              {editingId ? 'Edit Claim Investigation' : 'New Claim Investigation'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-medium text-[#627D98] hover:text-[#102A43] dark:text-slate-300 dark:hover:text-white"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {formError && (
              <div
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/50 px-3 py-2.5 text-xs text-rose-900 dark:text-rose-200"
              >
                {formError}
              </div>
            )}

            <div>
              <label
                htmlFor="claim-input"
                className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
              >
                Scientific Claim <span className="text-rose-600">*</span>
              </label>
              <textarea
                id="claim-input"
                rows={3}
                value={claimText}
                onChange={(e) => setClaimText(e.target.value)}
                placeholder="e.g., Drinking cold water slows down human metabolism significantly."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="claim-topic"
                  className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
                >
                  Topic or Subject
                </label>
                <input
                  id="claim-topic"
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., Biology / Nutrition"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                />
              </div>
              <div>
                <label
                  htmlFor="claim-project"
                  className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
                >
                  Link to Project (Optional)
                </label>
                <select
                  id="claim-project"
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

            <div>
              <label
                htmlFor="claim-where"
                className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
              >
                Where the Claim Was Encountered
              </label>
              <input
                id="claim-where"
                type="text"
                value={encounteredWhere}
                onChange={(e) => setEncounteredWhere(e.target.value)}
                placeholder="e.g., Instagram reel, science magazine, classmate discussion"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="claim-why"
                className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
              >
                Why You Want to Investigate It
              </label>
              <textarea
                id="claim-why"
                rows={2}
                value={motivation}
                onChange={(e) => setMotivation(e.target.value)}
                placeholder="What makes this claim important or questionable?"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="claim-support"
                className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
              >
                Initial Supporting Information (one point per line)
              </label>
              <textarea
                id="claim-support"
                rows={2}
                value={supportingInput}
                onChange={(e) => setSupportingInput(e.target.value)}
                placeholder="Enter observations or points offered in support..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="claim-oppose"
                className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
              >
                Initial Contradictory Information (one point per line)
              </label>
              <textarea
                id="claim-oppose"
                rows={2}
                value={opposingInput}
                onChange={(e) => setOpposingInput(e.target.value)}
                placeholder="Enter observations or counterpoints that challenge the claim..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="claim-links"
                className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
              >
                Source Links (one https:// URL per line)
              </label>
              <textarea
                id="claim-links"
                rows={2}
                value={sourceLinksInput}
                onChange={(e) => setSourceLinksInput(e.target.value)}
                placeholder="https://example.org/study-page"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-[#0F766E] hover:bg-[#0D625B] text-white font-semibold text-sm transition-colors"
            >
              {editingId ? 'Save Claim Changes' : 'Organize & Save Claim Investigation'}
            </button>
          </form>
        </section>

        {/* Right: Saved List + 7-Section Structured Breakdown */}
        <section className="lg:col-span-7 space-y-6">
          {/* Saved Claims Selector */}
          {workspace.claims.length > 0 && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-[#102A43] dark:text-white">
                  Saved Claim Investigations ({workspace.claims.length})
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {workspace.claims.map((c) => {
                  const isActive = activeClaim?.id === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedId(c.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium text-left max-w-xs truncate transition-colors border ${
                        isActive
                          ? 'bg-[#0F766E] text-white border-[#0F766E]'
                          : 'bg-slate-50 dark:bg-[#0B1929] text-[#243B53] dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#0F766E]'
                      }`}
                    >
                      {c.claim}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {!activeClaim ? (
            <EmptyState
              icon={<FileSearch className="w-5 h-5" />}
              title="No claim investigations saved yet"
              description="Enter a scientific claim on the left to organize it into investigation questions, supporting and opposing evidence, missing gaps, limitations, and next steps."
            />
          ) : (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-6 space-y-6">
              {/* Top Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="text-xs text-[#627D98] dark:text-slate-300 flex flex-wrap items-center gap-2">
                  <span>{activeClaim.topic}</span>
                  {activeClaim.encounteredWhere && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Encountered: {activeClaim.encounteredWhere}</span>
                    </>
                  )}
                  {activeClaim.isIllustrativeDemo && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#0F766E] dark:text-[#A7F3D0]">
                        Illustrative educational example — not real research data
                      </span>
                    </>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(activeClaim)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-[#243B53] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportClaimJson(activeClaim)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-[#243B53] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Export JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteClaim(activeClaim)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 dark:border-rose-800 text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              {/* 1. MAIN CLAIM */}
              <div>
                <h3 className="text-xs font-semibold tracking-wide text-[#0F766E] dark:text-[#A7F3D0] mb-1.5">
                  1. Main Claim
                </h3>
                <p className="text-lg font-semibold text-[#102A43] dark:text-white leading-snug">
                  {activeClaim.claim}
                </p>
                {activeClaim.motivation && (
                  <p className="mt-2 text-sm text-[#627D98] dark:text-slate-300">
                    <span className="font-medium text-[#243B53] dark:text-slate-200">
                      Why investigate:
                    </span>{' '}
                    {activeClaim.motivation}
                  </p>
                )}
              </div>

              {/* 2. INVESTIGATION QUESTIONS */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-5">
                <h3 className="text-xs font-semibold tracking-wide text-[#0F766E] dark:text-[#A7F3D0] mb-2">
                  2. Investigation Questions
                  <InfoTooltip
                    term="Confounding Variable"
                    customText="Use these six core scientific questions to examine what evidence would actually test the claim."
                  />
                </h3>
                <ul className="space-y-1.5 text-sm text-[#243B53] dark:text-slate-200 list-disc pl-5">
                  {STANDARD_INVESTIGATION_QUESTIONS.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              </div>

              {/* 3. SUPPORTING EVIDENCE & 4. OPPOSING EVIDENCE */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 border-t border-slate-100 dark:border-slate-800 pt-5">
                <div className="rounded-xl bg-[#F7FAFC] dark:bg-[#0B1929]/70 border border-slate-200 dark:border-slate-800 p-4">
                  <h3 className="text-xs font-semibold text-[#0F766E] dark:text-[#A7F3D0] mb-2">
                    3. Supporting Evidence ({activeClaim.supportingEvidence.length})
                  </h3>
                  {activeClaim.supportingEvidence.length === 0 ? (
                    <p className="text-xs text-[#627D98] dark:text-slate-400">
                      No supporting points added yet.
                    </p>
                  ) : (
                    <ul className="space-y-2 mb-3">
                      {activeClaim.supportingEvidence.map((item, idx) => (
                        <li
                          key={`${idx}-${item.slice(0, 12)}`}
                          className="flex items-start justify-between gap-2 text-xs text-[#243B53] dark:text-slate-200 bg-white dark:bg-[#102A43] rounded-lg border border-slate-200 dark:border-slate-700 p-2.5"
                        >
                          <span>{item}</span>
                          <button
                            type="button"
                            aria-label="Remove supporting point"
                            onClick={() =>
                              updateActiveClaim(
                                {
                                  supportingEvidence: activeClaim.supportingEvidence.filter(
                                    (_, i) => i !== idx
                                  ),
                                },
                                'Removed supporting point.'
                              )
                            }
                            className="text-[#627D98] hover:text-rose-600 shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="flex gap-2 mt-3">
                    <input
                      type="text"
                      value={newSupportItem}
                      onChange={(e) => setNewSupportItem(e.target.value)}
                      placeholder="Add supporting point..."
                      aria-label="Add supporting evidence point"
                      className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#102A43] px-2.5 py-1.5 text-xs text-[#243B53] dark:text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newSupportItem.trim()) return;
                        updateActiveClaim(
                          {
                            supportingEvidence: [
                              ...activeClaim.supportingEvidence,
                              newSupportItem.trim(),
                            ],
                          },
                          'Added supporting evidence.'
                        );
                        setNewSupportItem('');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0F766E] text-white text-xs font-medium shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>

                <div className="rounded-xl bg-[#F7FAFC] dark:bg-[#0B1929]/70 border border-slate-200 dark:border-slate-800 p-4">
                  <h3 className="text-xs font-semibold text-amber-800 dark:text-amber-300 mb-2">
                    4. Opposing Evidence ({activeClaim.opposingEvidence.length})
                  </h3>
                  {activeClaim.opposingEvidence.length === 0 ? (
                    <p className="text-xs text-[#627D98] dark:text-slate-400">
                      No opposing or contradictory points added yet.
                    </p>
                  ) : (
                    <ul className="space-y-2 mb-3">
                      {activeClaim.opposingEvidence.map((item, idx) => (
                        <li
                          key={`${idx}-${item.slice(0, 12)}`}
                          className="flex items-start justify-between gap-2 text-xs text-[#243B53] dark:text-slate-200 bg-white dark:bg-[#102A43] rounded-lg border border-slate-200 dark:border-slate-700 p-2.5"
                        >
                          <span>{item}</span>
                          <button
                            type="button"
                            aria-label="Remove opposing point"
                            onClick={() =>
                              updateActiveClaim(
                                {
                                  opposingEvidence: activeClaim.opposingEvidence.filter(
                                    (_, i) => i !== idx
                                  ),
                                },
                                'Removed opposing point.'
                              )
                            }
                            className="text-[#627D98] hover:text-rose-600 shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="flex gap-2 mt-3">
                    <input
                      type="text"
                      value={newOpposeItem}
                      onChange={(e) => setNewOpposeItem(e.target.value)}
                      placeholder="Add opposing point..."
                      aria-label="Add opposing evidence point"
                      className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#102A43] px-2.5 py-1.5 text-xs text-[#243B53] dark:text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newOpposeItem.trim()) return;
                        updateActiveClaim(
                          {
                            opposingEvidence: [
                              ...activeClaim.opposingEvidence,
                              newOpposeItem.trim(),
                            ],
                          },
                          'Added opposing evidence.'
                        );
                        setNewOpposeItem('');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#102A43] dark:bg-slate-700 text-white text-xs font-medium shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 5. MISSING INFORMATION */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-5">
                <h3 className="text-xs font-semibold text-[#0F766E] dark:text-[#A7F3D0] mb-2">
                  5. Missing Information & Unanswered Questions
                </h3>
                <ul className="space-y-1.5 mb-3">
                  {activeClaim.missingInformation.map((gap, idx) => (
                    <li
                      key={`${idx}-${gap.slice(0, 10)}`}
                      className="flex items-center justify-between gap-2 text-sm text-[#243B53] dark:text-slate-200"
                    >
                      <span>• {gap}</span>
                      <button
                        type="button"
                        aria-label="Remove missing information item"
                        onClick={() =>
                          updateActiveClaim({
                            missingInformation: activeClaim.missingInformation.filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        className="text-[#627D98] hover:text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMissingItem}
                    onChange={(e) => setNewMissingItem(e.target.value)}
                    placeholder="Add an unanswered question or missing detail..."
                    aria-label="Add missing information"
                    className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-1.5 text-sm text-[#243B53] dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newMissingItem.trim()) return;
                      updateActiveClaim(
                        {
                          missingInformation: [
                            ...activeClaim.missingInformation,
                            newMissingItem.trim(),
                          ],
                        },
                        'Added missing information note.'
                      );
                      setNewMissingItem('');
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-[#102A43] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Add Gap
                  </button>
                </div>
              </div>

              {/* 6. LIMITATIONS */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-5">
                <label
                  htmlFor="claim-limitations-editor"
                  className="block text-xs font-semibold text-[#0F766E] dark:text-[#A7F3D0] mb-2"
                >
                  6. Limitations & Uncertainty
                  <InfoTooltip term="Limitations" />
                </label>
                <textarea
                  id="claim-limitations-editor"
                  rows={2}
                  value={activeClaim.limitations}
                  onFocus={() => {
                    limitationsFocusValueRef.current = activeClaim.limitations;
                  }}
                  onChange={(e) =>
                    updateActiveClaim({ limitations: e.target.value }, undefined, {
                      recordActivity: false,
                      deferPersist: true,
                    })
                  }
                  onBlur={() => {
                    flushPendingSaves();
                    if (
                      limitationsFocusValueRef.current !== null &&
                      limitationsFocusValueRef.current !== activeClaim.limitations
                    ) {
                      recordUserActivity('Updated claim limitations', 'Claim', activeClaim.claim);
                    }
                    limitationsFocusValueRef.current = null;
                  }}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                />
              </div>

              {/* 7. NEXT STEPS */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-5">
                <h3 className="text-xs font-semibold text-[#0F766E] dark:text-[#A7F3D0] mb-3">
                  7. Next Steps Investigation Checklist
                </h3>
                <div className="space-y-2 mb-3">
                  {activeClaim.checklist.map((step) => (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() =>
                        updateActiveClaim(
                          {
                            checklist: activeClaim.checklist.map((s) =>
                              s.id === step.id ? { ...s, completed: !s.completed } : s
                            ),
                          },
                          undefined,
                          { recordActivity: false }
                        )
                      }
                      className="w-full flex items-center gap-2.5 text-left text-sm text-[#243B53] dark:text-slate-200 hover:text-[#0F766E] dark:hover:text-[#A7F3D0]"
                    >
                      {step.completed ? (
                        <CheckSquare className="w-4 h-4 text-[#0F766E] dark:text-[#A7F3D0] shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-[#627D98] shrink-0" />
                      )}
                      <span className={step.completed ? 'line-through opacity-70' : ''}>
                        {step.label}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newChecklistStep}
                    onChange={(e) => setNewChecklistStep(e.target.value)}
                    placeholder="Add custom next step..."
                    aria-label="Add custom investigation step"
                    className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-1.5 text-xs text-[#243B53] dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newChecklistStep.trim()) return;
                      updateActiveClaim({
                        checklist: [
                          ...activeClaim.checklist,
                          {
                            id: generateId('step'),
                            label: newChecklistStep.trim(),
                            completed: false,
                          },
                        ],
                      });
                      setNewChecklistStep('');
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-[#102A43] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Add Step
                  </button>
                </div>
              </div>

              {/* Source links & quick handoff */}
              {activeClaim.sourceLinks.length > 0 && (
                <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
                  <div className="text-xs font-semibold text-[#627D98] dark:text-slate-400 mb-1.5">
                    User-Entered Links (not independently verified)
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {activeClaim.sourceLinks.map((url) => (
                      <a
                        key={url}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-[#0F766E] dark:text-[#A7F3D0] hover:underline break-all"
                      >
                        <span>{url}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigateTo('source-evaluator')}
                  className="text-xs font-semibold text-[#0F766E] dark:text-[#A7F3D0] hover:underline"
                >
                  Evaluate a Source for this Claim →
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('evidence-builder')}
                  className="text-xs font-semibold text-[#0F766E] dark:text-[#A7F3D0] hover:underline"
                >
                  Build Formal CER Argument →
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
