import React, { useMemo, useRef, useState } from 'react';
import {
  Download,
  Edit3,
  ExternalLink,
  Plus,
  Printer,
  Scale,
  Trash2,
} from 'lucide-react';
import {
  EmptyState,
  InfoTooltip,
  IntegrityNotice,
  PageHeader,
} from '../components/ui/CommonUI';
import { useResearch } from '../context/ResearchContext';
import { EvidenceArgument, EvidenceEntry, EvidenceType } from '../types/research';
import {
  downloadFile,
  exportEvidenceArgumentsCsv,
  slugifyFilename,
} from '../utils/exportUtils';
import { generateId, isValidHttpUrl } from '../utils/storage';

const EVIDENCE_TYPES: EvidenceType[] = [
  'Experimental data',
  'Observational study',
  'Statistical summary',
  'Peer-reviewed finding',
  'Case report',
  'Historical record',
  'Methodological critique',
  'Other',
];

export const EvidenceBuilderPage: React.FC = () => {
  const {
    workspace,
    saveEvidenceArgument,
    deleteEvidenceArgument,
    flushPendingSaves,
    recordUserActivity,
    requestConfirm,
    showToast,
  } = useResearch();
  const fieldFocusValueRef = useRef<Partial<Record<'title' | 'claim' | 'reasoning' | 'limitations' | 'unansweredQuestions', string>>>({});

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creatingNew, setCreatingNew] = useState(false);

  // Argument header form state
  const [title, setTitle] = useState('');
  const [claim, setClaim] = useState('');
  const [projectId, setProjectId] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Entry builder state
  const [entryStance, setEntryStance] = useState<'supporting' | 'opposing'>('supporting');
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [editingEntryStance, setEditingEntryStance] = useState<'supporting' | 'opposing' | null>(
    null
  );
  const [entryDesc, setEntryDesc] = useState('');
  const [entrySourceTitle, setEntrySourceTitle] = useState('');
  const [entrySourceLink, setEntrySourceLink] = useState('');
  const [entryType, setEntryType] = useState<EvidenceType>('Experimental data');
  const [entryObservations, setEntryObservations] = useState('');
  const [entryNotes, setEntryNotes] = useState('');
  const [entryError, setEntryError] = useState<string | null>(null);

  const activeArg: EvidenceArgument | undefined = useMemo(() => {
    if (creatingNew) return undefined;
    return (
      workspace.evidenceArguments.find((a) => a.id === selectedId) ||
      workspace.evidenceArguments[0]
    );
  }, [workspace.evidenceArguments, selectedId, creatingNew]);

  const handleCreateArgument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!claim.trim()) {
      setFormError('Please enter the claim or statement being investigated.');
      return;
    }
    const created = saveEvidenceArgument({
      title: title.trim() || claim.trim().slice(0, 60),
      claim: claim.trim(),
      projectId: projectId || undefined,
      supportingEntries: [],
      opposingEntries: [],
      reasoning: '',
      limitations: '',
      unansweredQuestions: '',
    });
    setCreatingNew(false);
    setSelectedId(created.id);
    setTitle('');
    setClaim('');
    setProjectId('');
    setFormError(null);
    showToast('Evidence argument created.');
  };

  const updateActive = (
    patch: Partial<EvidenceArgument>,
    options?: { recordActivity?: boolean; activityLabel?: string; deferPersist?: boolean }
  ) => {
    if (!activeArg) return;
    saveEvidenceArgument({ ...activeArg, ...patch }, options);
  };

  const handleFieldFocus = (
    field: 'title' | 'claim' | 'reasoning' | 'limitations' | 'unansweredQuestions',
    value: string
  ) => {
    fieldFocusValueRef.current[field] = value;
  };

  const handleFieldChange = (
    field: 'title' | 'claim' | 'reasoning' | 'limitations' | 'unansweredQuestions',
    value: string
  ) => {
    updateActive({ [field]: value }, { recordActivity: false, deferPersist: true });
  };

  const handleFieldBlur = (
    field: 'title' | 'claim' | 'reasoning' | 'limitations' | 'unansweredQuestions',
    label: string,
    currentValue: string
  ) => {
    flushPendingSaves();
    const initial = fieldFocusValueRef.current[field];
    if (activeArg && initial !== undefined && initial !== currentValue) {
      recordUserActivity(`Updated CER ${label}`, 'Evidence', activeArg.title || activeArg.claim);
    }
    delete fieldFocusValueRef.current[field];
  };

  const resetEntryForm = () => {
    setEditingEntryId(null);
    setEditingEntryStance(null);
    setEntryDesc('');
    setEntrySourceTitle('');
    setEntrySourceLink('');
    setEntryType('Experimental data');
    setEntryObservations('');
    setEntryNotes('');
    setEntryError(null);
  };

  const handleSaveEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeArg) return;
    if (!entryDesc.trim()) {
      setEntryError('Please describe the evidence before adding it.');
      return;
    }
    if (!isValidHttpUrl(entrySourceLink)) {
      setEntryError('Source link must start with http:// or https://.');
      return;
    }

    const entryObj: EvidenceEntry = {
      id: editingEntryId || generateId('entry'),
      description: entryDesc.trim(),
      sourceTitle: entrySourceTitle.trim(),
      sourceLink: entrySourceLink.trim(),
      evidenceType: entryType,
      observations: entryObservations.trim(),
      notes: entryNotes.trim(),
    };

    let nextSupporting = [...activeArg.supportingEntries];
    let nextOpposing = [...activeArg.opposingEntries];

    if (editingEntryId && editingEntryStance) {
      // Remove from previous stance list first in case stance changed
      nextSupporting = nextSupporting.filter((x) => x.id !== editingEntryId);
      nextOpposing = nextOpposing.filter((x) => x.id !== editingEntryId);
    }

    if (entryStance === 'supporting') {
      nextSupporting = [...nextSupporting, entryObj];
    } else {
      nextOpposing = [...nextOpposing, entryObj];
    }

    updateActive({
      supportingEntries: nextSupporting,
      opposingEntries: nextOpposing,
    });

    showToast(editingEntryId ? 'Evidence entry updated.' : 'Evidence entry added.');
    resetEntryForm();
  };

  const startEditEntry = (entry: EvidenceEntry, stance: 'supporting' | 'opposing') => {
    setEntryStance(stance);
    setEditingEntryId(entry.id);
    setEditingEntryStance(stance);
    setEntryDesc(entry.description);
    setEntrySourceTitle(entry.sourceTitle);
    setEntrySourceLink(entry.sourceLink);
    setEntryType(entry.evidenceType);
    setEntryObservations(entry.observations);
    setEntryNotes(entry.notes);
    setEntryError(null);
  };

  const deleteEntry = (entryId: string, stance: 'supporting' | 'opposing') => {
    if (!activeArg) return;
    requestConfirm({
      title: 'Delete Evidence Entry?',
      message: 'Remove this evidence entry from the argument?',
      confirmLabel: 'Remove Entry',
      tone: 'danger',
      onConfirm: () => {
        if (stance === 'supporting') {
          updateActive({
            supportingEntries: activeArg.supportingEntries.filter((x) => x.id !== entryId),
          });
        } else {
          updateActive({
            opposingEntries: activeArg.opposingEntries.filter((x) => x.id !== entryId),
          });
        }
        if (editingEntryId === entryId) resetEntryForm();
        showToast('Evidence entry removed.', 'info');
      },
    });
  };

  const handleDeleteArgument = (arg: EvidenceArgument) => {
    requestConfirm({
      title: 'Delete Evidence Argument?',
      message: `Delete "${arg.title || arg.claim}" and all of its entries?`,
      confirmLabel: 'Delete Argument',
      tone: 'danger',
      onConfirm: () => {
        deleteEvidenceArgument(arg.id);
        if (selectedId === arg.id) setSelectedId(null);
        showToast('Evidence argument deleted.', 'info');
      },
    });
  };

  const handleExportArgumentJson = (arg: EvidenceArgument) => {
    downloadFile(
      JSON.stringify(arg, null, 2),
      `${slugifyFilename(arg.title || arg.claim, 'evidence-argument')}.json`,
      'application/json'
    );
    showToast('Argument exported as JSON.');
  };

  const handleExportAllCsv = () => {
    if (workspace.evidenceArguments.length === 0) return;
    const csv = exportEvidenceArgumentsCsv(workspace.evidenceArguments);
    downloadFile(csv, 'evidencelens-evidence-records.csv', 'text/csv;charset=utf-8');
    showToast('Evidence records exported as CSV.');
  };

  const renderEntryCard = (entry: EvidenceEntry, stance: 'supporting' | 'opposing') => (
    <div
      key={entry.id}
      className="rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F7FAFC] dark:bg-[#0B1929]/70 p-4 space-y-2"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="text-xs font-medium text-[#627D98] dark:text-slate-300">
          {entry.evidenceType}
          {entry.sourceTitle ? ` · ${entry.sourceTitle}` : ''}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => startEditEntry(entry, stance)}
            aria-label="Edit evidence entry"
            className="text-xs text-[#0F766E] dark:text-[#A7F3D0] hover:underline inline-flex items-center gap-1"
          >
            <Edit3 className="w-3 h-3" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={() => deleteEntry(entry.id, stance)}
            aria-label="Delete evidence entry"
            className="text-xs text-rose-700 dark:text-rose-300 hover:underline inline-flex items-center gap-1"
          >
            <Trash2 className="w-3 h-3" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      <p className="text-sm font-medium text-[#102A43] dark:text-white leading-relaxed">
        {entry.description}
      </p>

      {entry.observations && (
        <p className="text-xs text-[#243B53] dark:text-slate-300">
          <span className="font-semibold">Relevant observations:</span> {entry.observations}
        </p>
      )}
      {entry.notes && (
        <p className="text-xs text-[#627D98] dark:text-slate-400">
          <span className="font-semibold">Notes:</span> {entry.notes}
        </p>
      )}
      {entry.sourceLink && (
        <a
          href={entry.sourceLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs text-[#0F766E] dark:text-[#A7F3D0] hover:underline break-all"
        >
          <span>{entry.sourceLink}</span>
          <ExternalLink className="w-3 h-3 shrink-0" />
        </a>
      )}
    </div>
  );

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Investigation Tool 03"
        title="Evidence Builder"
        description="Build structured Claim-Evidence-Reasoning (CER) arguments by separating supporting and opposing evidence, explaining your logic, and documenting limitations."
        actions={
          <div className="flex flex-wrap gap-2">
            {workspace.evidenceArguments.length > 0 && (
              <button
                type="button"
                onClick={handleExportAllCsv}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#102A43] text-xs font-semibold text-[#102A43] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export All CSV</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setCreatingNew(true);
                resetEntryForm();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D625B] text-white text-xs font-semibold"
            >
              <Plus className="w-4 h-4" />
              <span>New CER Argument</span>
            </button>
          </div>
        }
      />

      <IntegrityNotice message="EvidenceLens organizes the observations and citations you enter—it never invents supporting data or converts personal opinions into scientific findings." />

      {/* Argument Selector */}
      {workspace.evidenceArguments.length > 0 && !creatingNew && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-4 flex flex-wrap items-center justify-between gap-3 no-print">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#627D98] dark:text-slate-300 mr-1">
              Saved Arguments:
            </span>
            {workspace.evidenceArguments.map((arg) => {
              const selected = activeArg?.id === arg.id;
              return (
                <button
                  key={arg.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(arg.id);
                    resetEntryForm();
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border max-w-xs truncate transition-colors ${
                    selected
                      ? 'bg-[#0F766E] text-white border-[#0F766E]'
                      : 'bg-slate-50 dark:bg-[#0B1929] text-[#243B53] dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {arg.title || arg.claim}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Create New Argument Form OR Workspace */}
      {creatingNew || !activeArg ? (
        <div className="max-w-2xl mx-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#102A43] dark:text-white">
              Create Claim-Evidence-Reasoning Argument
            </h2>
            {workspace.evidenceArguments.length > 0 && (
              <button
                type="button"
                onClick={() => setCreatingNew(false)}
                className="text-xs font-medium text-[#627D98] hover:text-[#102A43] dark:text-slate-300"
              >
                Back to Saved
              </button>
            )}
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/50 px-3 py-2 text-xs text-rose-900 dark:text-rose-200"
            >
              {formError}
            </div>
          )}

          <form onSubmit={handleCreateArgument} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="evd-title"
                className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
              >
                Argument Title
              </label>
              <input
                id="evd-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Short label for this argument"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="evd-claim"
                className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
              >
                A. Claim (Statement Being Investigated) <span className="text-rose-600">*</span>
              </label>
              <textarea
                id="evd-claim"
                rows={3}
                value={claim}
                onChange={(e) => setClaim(e.target.value)}
                placeholder="State the scientific claim clearly without treating it as already proven..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                required
              />
            </div>

            <div>
              <label
                htmlFor="evd-project"
                className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
              >
                Link to Research Project (Optional)
              </label>
              <select
                id="evd-project"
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

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-[#0F766E] hover:bg-[#0D625B] text-white font-semibold text-sm"
            >
              Start CER Workspace
            </button>
          </form>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Active Claim Header + Printable Container */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-6 space-y-5 print-container">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex-1 min-w-[240px] space-y-2">
                <div className="text-xs font-semibold text-[#0F766E] dark:text-[#A7F3D0]">
                  A. Claim Under Investigation
                  {activeArg.isIllustrativeDemo &&
                    ' · Illustrative educational example — not real research data'}
                </div>
                <input
                  type="text"
                  aria-label="Argument title"
                  value={activeArg.title}
                  onFocus={() => handleFieldFocus('title', activeArg.title)}
                  onChange={(e) => handleFieldChange('title', e.target.value)}
                  onBlur={() => handleFieldBlur('title', 'title', activeArg.title)}
                  className="w-full text-lg font-bold text-[#102A43] dark:text-white bg-transparent border-b border-transparent focus:border-[#0F766E] pb-1"
                />
                <textarea
                  rows={2}
                  aria-label="Claim statement"
                  value={activeArg.claim}
                  onFocus={() => handleFieldFocus('claim', activeArg.claim)}
                  onChange={(e) => handleFieldChange('claim', e.target.value)}
                  onBlur={() => handleFieldBlur('claim', 'claim', activeArg.claim)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F7FAFC] dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 no-print">
                <select
                  aria-label="Associate argument with project"
                  value={activeArg.projectId || ''}
                  onChange={(e) =>
                    updateActive({ projectId: e.target.value || undefined })
                  }
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-2.5 py-1.5 text-xs text-[#243B53] dark:text-slate-100"
                >
                  <option value="">No project linked</option>
                  {workspace.projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-[#243B53] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExportArgumentJson(activeArg)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-[#243B53] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>JSON</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteArgument(activeArg)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 dark:border-rose-800 text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>

            {/* Add / Edit Evidence Entry Form */}
            <form
              onSubmit={handleSaveEntry}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7FAFC] dark:bg-[#0B1929]/60 p-5 space-y-4 no-print"
              noValidate
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#102A43] dark:text-white">
                  {editingEntryId ? 'Edit Evidence Entry' : 'Add Evidence Entry'}
                </h3>
                <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => setEntryStance('supporting')}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                      entryStance === 'supporting'
                        ? 'bg-[#0F766E] text-white'
                        : 'text-[#627D98] dark:text-slate-300'
                    }`}
                  >
                    Supporting Evidence
                  </button>
                  <button
                    type="button"
                    onClick={() => setEntryStance('opposing')}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                      entryStance === 'opposing'
                        ? 'bg-[#102A43] dark:bg-amber-700 text-white'
                        : 'text-[#627D98] dark:text-slate-300'
                    }`}
                  >
                    Opposing Evidence
                  </button>
                </div>
              </div>

              {entryError && (
                <div
                  role="alert"
                  className="rounded-lg border border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/50 px-3 py-2 text-xs text-rose-900 dark:text-rose-200"
                >
                  {entryError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="sm:col-span-2 lg:col-span-3">
                  <label
                    htmlFor="entry-desc"
                    className="block text-xs font-medium text-[#102A43] dark:text-slate-200 mb-1"
                  >
                    Evidence Description <span className="text-rose-600">*</span>
                  </label>
                  <textarea
                    id="entry-desc"
                    rows={2}
                    value={entryDesc}
                    onChange={(e) => setEntryDesc(e.target.value)}
                    placeholder="Describe the specific finding, measurement, or observation..."
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#102A43] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="entry-src-title"
                    className="block text-xs font-medium text-[#102A43] dark:text-slate-200 mb-1"
                  >
                    Source Title
                  </label>
                  <input
                    id="entry-src-title"
                    type="text"
                    value={entrySourceTitle}
                    onChange={(e) => setEntrySourceTitle(e.target.value)}
                    placeholder="Paper, dataset, or report name"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#102A43] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="entry-src-link"
                    className="block text-xs font-medium text-[#102A43] dark:text-slate-200 mb-1"
                  >
                    Source Link (URL)
                  </label>
                  <input
                    id="entry-src-link"
                    type="url"
                    value={entrySourceLink}
                    onChange={(e) => setEntrySourceLink(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#102A43] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="entry-type"
                    className="block text-xs font-medium text-[#102A43] dark:text-slate-200 mb-1"
                  >
                    Evidence Type
                  </label>
                  <select
                    id="entry-type"
                    value={entryType}
                    onChange={(e) => setEntryType(e.target.value as EvidenceType)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#102A43] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                  >
                    {EVIDENCE_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2 lg:col-span-2">
                  <label
                    htmlFor="entry-obs"
                    className="block text-xs font-medium text-[#102A43] dark:text-slate-200 mb-1"
                  >
                    Relevant Observations / Details
                  </label>
                  <input
                    id="entry-obs"
                    type="text"
                    value={entryObservations}
                    onChange={(e) => setEntryObservations(e.target.value)}
                    placeholder="Sample details, conditions, or key figures from the source"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#102A43] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="entry-notes"
                    className="block text-xs font-medium text-[#102A43] dark:text-slate-200 mb-1"
                  >
                    Student Notes
                  </label>
                  <input
                    id="entry-notes"
                    type="text"
                    value={entryNotes}
                    onChange={(e) => setEntryNotes(e.target.value)}
                    placeholder="Strengths or caveats of this entry"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#102A43] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D625B] text-white text-xs font-semibold"
                >
                  <Plus className="w-4 h-4" />
                  <span>{editingEntryId ? 'Save Entry Changes' : 'Add Entry to Argument'}</span>
                </button>
                {editingEntryId && (
                  <button
                    type="button"
                    onClick={resetEntryForm}
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-[#243B53] dark:text-slate-200"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>

            {/* B. Supporting & C. Opposing Columns */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-[#0F766E] dark:text-[#A7F3D0]">
                  B. Supporting Evidence ({activeArg.supportingEntries.length})
                </h3>
                {activeArg.supportingEntries.length === 0 ? (
                  <EmptyState
                    icon={<Scale className="w-4 h-4" />}
                    title="No supporting entries yet"
                    description="Add observations or data that support the claim using the form above."
                  />
                ) : (
                  <div className="space-y-3">
                    {activeArg.supportingEntries.map((entry) =>
                      renderEntryCard(entry, 'supporting')
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-amber-800 dark:text-amber-300">
                  C. Opposing Evidence ({activeArg.opposingEntries.length})
                </h3>
                {activeArg.opposingEntries.length === 0 ? (
                  <EmptyState
                    icon={<Scale className="w-4 h-4" />}
                    title="No opposing entries yet"
                    description="Add findings or critiques that challenge or limit the claim."
                  />
                ) : (
                  <div className="space-y-3">
                    {activeArg.opposingEntries.map((entry) => renderEntryCard(entry, 'opposing'))}
                  </div>
                )}
              </div>
            </div>

            {/* D. Reasoning, E. Limitations, F. Unanswered Questions (Auto-saved) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 border-t border-slate-100 dark:border-slate-800 pt-5">
              <div>
                <label
                  htmlFor="cer-reasoning"
                  className="block text-xs font-semibold text-[#0F766E] dark:text-[#A7F3D0] mb-1.5"
                >
                  D. Reasoning
                  <InfoTooltip
                    term="Correlation vs Causation"
                    customText="Explain logically how the supporting and opposing evidence connect to the claim."
                  />
                </label>
                <textarea
                  id="cer-reasoning"
                  rows={4}
                  value={activeArg.reasoning}
                  onFocus={() => handleFieldFocus('reasoning', activeArg.reasoning)}
                  onChange={(e) => handleFieldChange('reasoning', e.target.value)}
                  onBlur={() => handleFieldBlur('reasoning', 'reasoning', activeArg.reasoning)}
                  placeholder="How does the evidence support or challenge the claim? Note cause-and-effect vs correlation..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="cer-limitations"
                  className="block text-xs font-semibold text-[#0F766E] dark:text-[#A7F3D0] mb-1.5"
                >
                  E. Limitations
                  <InfoTooltip term="Limitations" />
                </label>
                <textarea
                  id="cer-limitations"
                  rows={4}
                  value={activeArg.limitations}
                  onFocus={() => handleFieldFocus('limitations', activeArg.limitations)}
                  onChange={(e) => handleFieldChange('limitations', e.target.value)}
                  onBlur={() => handleFieldBlur('limitations', 'limitations', activeArg.limitations)}
                  placeholder="What cannot be concluded from the available evidence?"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="cer-questions"
                  className="block text-xs font-semibold text-[#0F766E] dark:text-[#A7F3D0] mb-1.5"
                >
                  F. Unanswered Questions
                </label>
                <textarea
                  id="cer-questions"
                  rows={4}
                  value={activeArg.unansweredQuestions}
                  onFocus={() =>
                    handleFieldFocus('unansweredQuestions', activeArg.unansweredQuestions)
                  }
                  onChange={(e) => handleFieldChange('unansweredQuestions', e.target.value)}
                  onBlur={() =>
                    handleFieldBlur(
                      'unansweredQuestions',
                      'unanswered questions',
                      activeArg.unansweredQuestions
                    )
                  }
                  placeholder="What additional research or data would help settle open questions?"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                />
              </div>
            </div>
            <p className="text-[11px] text-[#627D98] dark:text-slate-400">
              Changes to Reasoning, Limitations, and Unanswered Questions save automatically to your
              browser workspace.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
