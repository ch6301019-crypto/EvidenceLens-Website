import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Download,
  Edit3,
  FileText,
  FolderKanban,
  Link2,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { EmptyState, IntegrityNotice, PageHeader } from '../components/ui/CommonUI';
import { useResearch } from '../context/ResearchContext';
import {
  ProjectStatus,
  ResearchProject,
  ScientificField,
  WorkspaceState,
} from '../types/research';
import {
  downloadFile,
  exportProjectsCsv,
  slugifyFilename,
} from '../utils/exportUtils';
import {
  analyzeImportDuplicates,
  DuplicateImportReport,
  validateWorkspacePayload,
} from '../utils/storage';

const SCIENTIFIC_FIELDS: ScientificField[] = [
  'Biology',
  'Biotechnology',
  'Medicine and Health',
  'Environment',
  'Physics',
  'Chemistry',
  'Computer Science',
  'Artificial Intelligence',
  'Psychology',
  'Interdisciplinary Science',
];

const PROJECT_STATUSES: ProjectStatus[] = [
  'Planning',
  'Researching',
  'Analysing',
  'Writing',
  'Completed',
];

export const MyResearchPage: React.FC = () => {
  const {
    workspace,
    saveProject,
    deleteProject,
    saveClaim,
    saveSourceEvaluation,
    saveEvidenceArgument,
    saveResearchQuestion,
    saveCitation,
    importWorkspace,
    loadIllustrativeDemo,
    removeIllustrativeDemo,
    hasDemoLoaded,
    requestConfirm,
    showToast,
    navigateTo,
  } = useResearch();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('');
  const [researchQuestion, setResearchQuestion] = useState('');
  const [description, setDescription] = useState('');
  const [scientificField, setScientificField] = useState<ScientificField>('Biology');
  const [status, setStatus] = useState<ProjectStatus>('Planning');
  const [researchNotes, setResearchNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [managingProjectId, setManagingProjectId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [pendingImport, setPendingImport] = useState<{
    data: WorkspaceState;
    summary: NonNullable<ReturnType<typeof validateWorkspacePayload>['summary']>;
    duplicates: DuplicateImportReport;
  } | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setTopic('');
    setResearchQuestion('');
    setDescription('');
    setScientificField('Biology');
    setStatus('Planning');
    setResearchNotes('');
    setFormError(null);
  };

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Please enter a project title.');
      return;
    }

    const existing = editingId ? workspace.projects.find((p) => p.id === editingId) : undefined;

    const saved = saveProject({
      id: editingId || undefined,
      title: title.trim(),
      topic: topic.trim(),
      researchQuestion: researchQuestion.trim(),
      description: description.trim(),
      scientificField,
      status,
      researchNotes: researchNotes.trim(),
      isIllustrativeDemo: existing?.isIllustrativeDemo,
    });

    setManagingProjectId(saved.id);
    showToast(editingId ? 'Project updated.' : 'Research project created.');
    resetForm();
  };

  const loadForEdit = (p: ResearchProject) => {
    setEditingId(p.id);
    setTitle(p.title);
    setTopic(p.topic);
    setResearchQuestion(p.researchQuestion);
    setDescription(p.description);
    setScientificField(p.scientificField);
    setStatus(p.status);
    setResearchNotes(p.researchNotes);
    setFormError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProject = (p: ResearchProject) => {
    requestConfirm({
      title: 'Delete Research Project?',
      message: `Delete project "${p.title}"? Linked claims, sources, evidence, and citations will remain in their individual tools but will be unlinked from this project.`,
      confirmLabel: 'Delete Project',
      tone: 'danger',
      onConfirm: () => {
        deleteProject(p.id);
        if (managingProjectId === p.id) setManagingProjectId(null);
        if (editingId === p.id) resetForm();
        showToast('Project deleted.', 'info');
      },
    });
  };

  const countsByProject = useMemo(() => {
    const map: Record<
      string,
      { claims: number; sources: number; evidence: number; questions: number; citations: number }
    > = {};
    for (const p of workspace.projects) {
      map[p.id] = {
        claims: workspace.claims.filter((x) => x.projectId === p.id).length,
        sources: workspace.sourceEvaluations.filter((x) => x.projectId === p.id).length,
        evidence: workspace.evidenceArguments.filter((x) => x.projectId === p.id).length,
        questions: workspace.researchQuestions.filter((x) => x.projectId === p.id).length,
        citations: workspace.citations.filter((x) => x.projectId === p.id).length,
      };
    }
    return map;
  }, [workspace]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return workspace.projects;
    return workspace.projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.topic.toLowerCase().includes(q) ||
        p.scientificField.toLowerCase().includes(q) ||
        p.researchQuestion.toLowerCase().includes(q)
    );
  }, [workspace.projects, searchQuery]);

  const managingProject = workspace.projects.find((p) => p.id === managingProjectId) || null;

  const handleExportWorkspaceJson = () => {
    downloadFile(
      JSON.stringify(workspace, null, 2),
      `evidencelens-workspace-backup-${new Date().toISOString().slice(0, 10)}.json`,
      'application/json'
    );
    showToast('Complete workspace exported as JSON backup.');
  };

  const handleExportProjectJson = (project: ResearchProject) => {
    const payload = {
      exportedAt: new Date().toISOString(),
      project,
      claims: workspace.claims.filter((x) => x.projectId === project.id),
      sourceEvaluations: workspace.sourceEvaluations.filter((x) => x.projectId === project.id),
      evidenceArguments: workspace.evidenceArguments.filter((x) => x.projectId === project.id),
      researchQuestions: workspace.researchQuestions.filter((x) => x.projectId === project.id),
      citations: workspace.citations.filter((x) => x.projectId === project.id),
    };
    downloadFile(
      JSON.stringify(payload, null, 2),
      `${slugifyFilename(project.title, 'project')}.json`,
      'application/json'
    );
    showToast('Project exported as JSON.');
  };

  const handleExportProjectsCsv = () => {
    if (workspace.projects.length === 0) return;
    const csv = exportProjectsCsv(workspace.projects, countsByProject);
    downloadFile(csv, 'evidencelens-projects-summary.csv', 'text/csv;charset=utf-8');
    showToast('Project summaries exported as CSV.');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const validated = validateWorkspacePayload(parsed);
        if (!validated.valid || !validated.data || !validated.summary) {
          const msg = validated.error || 'Invalid JSON backup file.';
          setPendingImport(null);
          setImportError(msg);
          showToast(msg, 'error');
          return;
        }
        const duplicates = analyzeImportDuplicates(workspace, validated.data);
        setPendingImport({
          data: validated.data,
          summary: validated.summary,
          duplicates,
        });
      } catch {
        const msg = 'Could not parse JSON file. Please select a valid EvidenceLens backup.';
        setPendingImport(null);
        setImportError(msg);
        showToast(msg, 'error');
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  const confirmImportMode = (
    mode: 'merge' | 'replace',
    duplicateStrategy: 'skip-duplicates' | 'keep-both' = 'skip-duplicates'
  ) => {
    if (!pendingImport) return;
    if (mode === 'replace') {
      requestConfirm({
        title: 'Overwrite Existing Workspace?',
        message:
          'Replacing your workspace will permanently delete all currently saved projects, claims, evaluations, arguments, questions, and citations in this browser before restoring the backup.',
        confirmLabel: 'Overwrite & Restore',
        tone: 'danger',
        onConfirm: () => {
          importWorkspace(pendingImport.data, 'replace');
          setPendingImport(null);
          setImportError(null);
          showToast('Workspace restored from JSON backup.');
        },
      });
    } else {
      importWorkspace(pendingImport.data, 'merge', { duplicateStrategy });
      setPendingImport(null);
      setImportError(null);
      showToast(
        duplicateStrategy === 'skip-duplicates' && pendingImport.duplicates.totalMatchedCount > 0
          ? 'Merged new records; possible duplicate records were skipped.'
          : 'Backup records merged into your workspace without overwriting existing items.'
      );
    }
  };

  const totalItems =
    workspace.projects.length +
    workspace.claims.length +
    workspace.sourceEvaluations.length +
    workspace.evidenceArguments.length +
    workspace.researchQuestions.length +
    workspace.citations.length;

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Personal Research Workspace"
        title="My Research"
        description="Organize your projects, connect claims, source evaluations, evidence arguments, questions, and citations, and back up or restore your work."
        actions={
          <div className="flex flex-wrap gap-2">
            {hasDemoLoaded ? (
              <button
                type="button"
                onClick={removeIllustrativeDemo}
                className="px-3.5 py-2 rounded-lg border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/30"
              >
                Remove Illustrative Demo
              </button>
            ) : (
              <button
                type="button"
                onClick={loadIllustrativeDemo}
                className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#102A43] text-xs font-semibold text-[#102A43] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Load Illustrative Example
              </button>
            )}
            <button
              type="button"
              onClick={handleExportWorkspaceJson}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#102A43] dark:bg-[#0F766E] text-white text-xs font-semibold"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Workspace JSON</span>
            </button>
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#102A43] text-xs font-semibold text-[#102A43] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Import JSON Backup</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>
        }
      />

      {/* Import Validation Error Banner */}
      {importError && (
        <div
          role="alert"
          aria-label="Import error"
          className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 p-4 flex items-start justify-between gap-4"
        >
          <div className="space-y-1">
            <div className="text-sm font-semibold text-rose-950 dark:text-rose-100">
              Import Rejected — Existing Data Preserved
            </div>
            <p className="text-xs text-rose-900 dark:text-rose-200">{importError}</p>
          </div>
          <button
            type="button"
            onClick={() => setImportError(null)}
            className="text-xs font-semibold text-rose-800 dark:text-rose-200 hover:underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Pending Import Confirmation Card */}
      {pendingImport && (
        <div
          role="region"
          aria-label="Backup import confirmation"
          className="rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 p-5 space-y-3"
        >
          <h2 className="text-base font-semibold text-amber-950 dark:text-amber-100">
            Backup File Validated — Choose Import Action
          </h2>
          <p className="text-sm text-amber-900 dark:text-amber-200">
            Found{' '}
            <span className="font-mono-tabular font-semibold">
              {pendingImport.summary.projects}
            </span>{' '}
            project(s),{' '}
            <span className="font-mono-tabular font-semibold">{pendingImport.summary.claims}</span>{' '}
            claim(s),{' '}
            <span className="font-mono-tabular font-semibold">
              {pendingImport.summary.sourceEvaluations}
            </span>{' '}
            source evaluation(s),{' '}
            <span className="font-mono-tabular font-semibold">
              {pendingImport.summary.evidenceArguments}
            </span>{' '}
            evidence argument(s),{' '}
            <span className="font-mono-tabular font-semibold">
              {pendingImport.summary.researchQuestions}
            </span>{' '}
            question(s), and{' '}
            <span className="font-mono-tabular font-semibold">
              {pendingImport.summary.citations}
            </span>{' '}
            citation(s).
          </p>

          {pendingImport.duplicates.totalMatchedCount > 0 && (
            <div
              role="alert"
              aria-label="Possible duplicate records warning"
              className="rounded-lg border border-amber-400 dark:border-amber-600 bg-white/80 dark:bg-[#0B1929]/80 p-3.5 space-y-2 text-xs text-amber-950 dark:text-amber-100"
            >
              <div className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0" />
                <span>
                  Possible Duplicate Records Detected ({pendingImport.duplicates.totalMatchedCount}{' '}
                  match{pendingImport.duplicates.totalMatchedCount === 1 ? '' : 'es'})
                </span>
              </div>
              <p className="text-amber-900 dark:text-amber-200 leading-relaxed">
                {pendingImport.duplicates.sameIdCount > 0 &&
                  `${pendingImport.duplicates.sameIdCount} record(s) share the same ID as existing items. `}
                {pendingImport.duplicates.likelyDuplicateCount > 0 &&
                  `${pendingImport.duplicates.likelyDuplicateCount} record(s) have different IDs but match existing titles, claims, questions, or citations. `}
                Merging will not delete or overwrite your existing saved records.
              </p>
              {pendingImport.duplicates.examples.length > 0 && (
                <ul className="list-disc pl-5 space-y-0.5 text-amber-900 dark:text-amber-200">
                  {pendingImport.duplicates.examples.map((ex, i) => (
                    <li key={`${ex.category}-${i}`}>
                      <span className="font-semibold">{ex.category}:</span> {ex.label}{' '}
                      <span className="opacity-80">
                        ({ex.matchType === 'same-id' ? 'matching ID' : 'similar content, different ID'})
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            {pendingImport.duplicates.totalMatchedCount > 0 ? (
              <>
                <button
                  type="button"
                  onClick={() => confirmImportMode('merge', 'skip-duplicates')}
                  className="px-4 py-2 rounded-lg bg-[#0F766E] text-white text-xs font-semibold"
                >
                  Merge — Skip Likely Duplicates
                </button>
                <button
                  type="button"
                  onClick={() => confirmImportMode('merge', 'keep-both')}
                  className="px-4 py-2 rounded-lg bg-[#102A43] dark:bg-slate-700 text-white text-xs font-semibold"
                >
                  Merge — Keep Both Copies
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => confirmImportMode('merge', 'skip-duplicates')}
                className="px-4 py-2 rounded-lg bg-[#0F766E] text-white text-xs font-semibold"
              >
                Merge With Existing Work
              </button>
            )}
            <button
              type="button"
              onClick={() => confirmImportMode('replace')}
              className="px-4 py-2 rounded-lg bg-rose-700 text-white text-xs font-semibold"
            >
              Replace Entire Workspace
            </button>
            <button
              type="button"
              onClick={() => setPendingImport(null)}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#102A43] text-xs font-semibold text-[#243B53] dark:text-slate-200"
            >
              Cancel Import
            </button>
          </div>
        </div>
      )}

      {/* C. REAL LOCAL DASHBOARD */}
      <section aria-label="Workspace metrics">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Projects', count: workspace.projects.length },
            { label: 'Saved Claims', count: workspace.claims.length },
            { label: 'Evaluated Sources', count: workspace.sourceEvaluations.length },
            { label: 'References', count: workspace.citations.length },
          ].map((metric) => (
            <div
              key={metric.label}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-5"
            >
              <div className="text-xs font-medium text-[#627D98] dark:text-slate-400">
                {metric.label}
              </div>
              <div className="mt-1 font-mono-tabular text-3xl font-bold text-[#102A43] dark:text-white">
                {metric.count}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Create / Edit Project Form */}
        <section className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#102A43] dark:text-white">
              {editingId ? 'Edit Project' : 'Create New Project'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-medium text-[#627D98] hover:text-[#102A43] dark:text-slate-300"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSaveProject} className="space-y-4" noValidate>
            {formError && (
              <div
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/50 px-3 py-2 text-xs text-rose-900 dark:text-rose-200"
              >
                {formError}
              </div>
            )}

            <div>
              <label
                htmlFor="proj-title"
                className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
              >
                Project Title <span className="text-rose-600">*</span>
              </label>
              <input
                id="proj-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Local River Water Turbidity Investigation"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="proj-field"
                  className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
                >
                  Scientific Field
                </label>
                <select
                  id="proj-field"
                  value={scientificField}
                  onChange={(e) => setScientificField(e.target.value as ScientificField)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                >
                  {SCIENTIFIC_FIELDS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="proj-status"
                  className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
                >
                  Project Status
                </label>
                <select
                  id="proj-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                >
                  {PROJECT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="proj-topic"
                className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
              >
                Research Topic
              </label>
              <input
                id="proj-topic"
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Core subject area or theme"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="proj-rq"
                className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
              >
                Research Question
              </label>
              <textarea
                id="proj-rq"
                rows={2}
                value={researchQuestion}
                onChange={(e) => setResearchQuestion(e.target.value)}
                placeholder="Focused research question guiding this project"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="proj-desc"
                className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
              >
                Project Description & Background
              </label>
              <textarea
                id="proj-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Context, goals, or scope summary"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="proj-notes"
                className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
              >
                Research Notes
              </label>
              <textarea
                id="proj-notes"
                rows={3}
                value={researchNotes}
                onChange={(e) => setResearchNotes(e.target.value)}
                placeholder="Personal observations, methodology thoughts, or teacher feedback"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#0F766E] hover:bg-[#0D625B] text-white font-semibold text-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{editingId ? 'Save Project Changes' : 'Create Research Project'}</span>
            </button>
          </form>
        </section>

        {/* Right: Projects List + Association Drawer + Real Recent Activity */}
        <section className="lg:col-span-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search
                className="w-4 h-4 text-[#627D98] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search saved projects..."
                aria-label="Search saved projects"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#102A43] pl-9 pr-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
              />
            </div>
            {workspace.projects.length > 0 && (
              <button
                type="button"
                onClick={handleExportProjectsCsv}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#102A43] text-xs font-semibold text-[#102A43] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Projects CSV</span>
              </button>
            )}
          </div>

          {filteredProjects.length === 0 ? (
            <EmptyState
              icon={<FolderKanban className="w-5 h-5" />}
              title={
                workspace.projects.length === 0
                  ? 'No research projects created yet'
                  : 'No matching projects'
              }
              description={
                workspace.projects.length === 0
                  ? 'Create a project on the left or load the optional illustrative example to see how claims, sources, evidence, and reports connect.'
                  : 'Try another search keyword.'
              }
            />
          ) : (
            <div className="space-y-4">
              {filteredProjects.map((project) => {
                const counts = countsByProject[project.id] || {
                  claims: 0,
                  sources: 0,
                  evidence: 0,
                  questions: 0,
                  citations: 0,
                };
                const isManaging = managingProjectId === project.id;
                return (
                  <article
                    key={project.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="text-xs text-[#627D98] dark:text-slate-400">
                          {project.scientificField} · Status: {project.status}
                          {project.isIllustrativeDemo
                            ? ' · Illustrative educational example — not real research data'
                            : ''}
                        </div>
                        <h3 className="text-lg font-semibold text-[#102A43] dark:text-white mt-0.5">
                          {project.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          navigateTo('report-generator', { reportProjectId: project.id })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#0D625B] text-white text-xs font-semibold shrink-0"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Generate Report</span>
                      </button>
                    </div>

                    {project.researchQuestion && (
                      <p className="text-sm text-[#243B53] dark:text-slate-200">
                        <span className="font-semibold">Research Question:</span>{' '}
                        {project.researchQuestion}
                      </p>
                    )}

                    {project.description && (
                      <p className="text-xs text-[#627D98] dark:text-slate-300 leading-relaxed">
                        {project.description}
                      </p>
                    )}

                    <div className="text-xs text-[#627D98] dark:text-slate-400 font-mono-tabular">
                      Linked items: {counts.claims} claim(s) · {counts.sources} source(s) ·{' '}
                      {counts.evidence} evidence arg(s) · {counts.questions} question(s) ·{' '}
                      {counts.citations} citation(s)
                    </div>

                    <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                      <button
                        type="button"
                        onClick={() =>
                          setManagingProjectId(isManaging ? null : project.id)
                        }
                        className="inline-flex items-center gap-1 font-semibold text-[#0F766E] dark:text-[#A7F3D0] hover:underline"
                      >
                        <Link2 className="w-3.5 h-3.5" />
                        <span>
                          {isManaging ? 'Hide Linked Content' : 'Link Saved Research Content'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => loadForEdit(project)}
                        className="inline-flex items-center gap-1 font-medium text-[#243B53] dark:text-slate-200 hover:underline"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExportProjectJson(project)}
                        className="inline-flex items-center gap-1 font-medium text-[#243B53] dark:text-slate-200 hover:underline"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export JSON</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(project)}
                        className="inline-flex items-center gap-1 font-medium text-rose-700 dark:text-rose-300 hover:underline ml-auto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>

                    {/* B. Associate Saved Content Panel */}
                    {isManaging && managingProject && (
                      <div className="rounded-xl bg-[#F7FAFC] dark:bg-[#0B1929]/80 border border-slate-200 dark:border-slate-700 p-4 space-y-4">
                        <h4 className="text-xs font-semibold text-[#102A43] dark:text-white">
                          Associate Saved Items With &ldquo;{managingProject.title}&rdquo;
                        </h4>

                        {totalItems === workspace.projects.length ? (
                          <p className="text-xs text-[#627D98] dark:text-slate-400">
                            No claims, sources, evidence arguments, questions, or citations exist yet.
                            Create items in the Research Tools menu to link them here.
                          </p>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                            {/* Claims */}
                            <div>
                              <div className="font-semibold text-[#627D98] dark:text-slate-300 mb-1.5">
                                Claims ({workspace.claims.length})
                              </div>
                              {workspace.claims.length === 0 ? (
                                <span className="text-[#627D98]">None saved</span>
                              ) : (
                                <div className="space-y-1">
                                  {workspace.claims.map((c) => {
                                    const linked = c.projectId === managingProject.id;
                                    return (
                                      <label
                                        key={c.id}
                                        className="flex items-start gap-2 cursor-pointer"
                                      >
                                        <input
                                          type="checkbox"
                                          checked={linked}
                                          onChange={() =>
                                            saveClaim({
                                              ...c,
                                              projectId: linked ? undefined : managingProject.id,
                                            })
                                          }
                                          className="mt-0.5 accent-[#0F766E]"
                                        />
                                        <span className="truncate">{c.claim}</span>
                                      </label>
                                    );
                                  })}
                                </div>
                              )}
                            </div>

                            {/* Source Evaluations */}
                            <div>
                              <div className="font-semibold text-[#627D98] dark:text-slate-300 mb-1.5">
                                Source Evaluations ({workspace.sourceEvaluations.length})
                              </div>
                              {workspace.sourceEvaluations.length === 0 ? (
                                <span className="text-[#627D98]">None saved</span>
                              ) : (
                                <div className="space-y-1">
                                  {workspace.sourceEvaluations.map((s) => {
                                    const linked = s.projectId === managingProject.id;
                                    return (
                                      <label
                                        key={s.id}
                                        className="flex items-start gap-2 cursor-pointer"
                                      >
                                        <input
                                          type="checkbox"
                                          checked={linked}
                                          onChange={() =>
                                            saveSourceEvaluation({
                                              ...s,
                                              projectId: linked ? undefined : managingProject.id,
                                            })
                                          }
                                          className="mt-0.5 accent-[#0F766E]"
                                        />
                                        <span className="truncate">{s.title}</span>
                                      </label>
                                    );
                                  })}
                                </div>
                              )}
                            </div>

                            {/* Evidence Arguments */}
                            <div>
                              <div className="font-semibold text-[#627D98] dark:text-slate-300 mb-1.5">
                                Evidence Arguments ({workspace.evidenceArguments.length})
                              </div>
                              {workspace.evidenceArguments.length === 0 ? (
                                <span className="text-[#627D98]">None saved</span>
                              ) : (
                                <div className="space-y-1">
                                  {workspace.evidenceArguments.map((ev) => {
                                    const linked = ev.projectId === managingProject.id;
                                    return (
                                      <label
                                        key={ev.id}
                                        className="flex items-start gap-2 cursor-pointer"
                                      >
                                        <input
                                          type="checkbox"
                                          checked={linked}
                                          onChange={() =>
                                            saveEvidenceArgument({
                                              ...ev,
                                              projectId: linked ? undefined : managingProject.id,
                                            })
                                          }
                                          className="mt-0.5 accent-[#0F766E]"
                                        />
                                        <span className="truncate">{ev.title || ev.claim}</span>
                                      </label>
                                    );
                                  })}
                                </div>
                              )}
                            </div>

                            {/* Research Questions */}
                            <div>
                              <div className="font-semibold text-[#627D98] dark:text-slate-300 mb-1.5">
                                Research Questions ({workspace.researchQuestions.length})
                              </div>
                              {workspace.researchQuestions.length === 0 ? (
                                <span className="text-[#627D98]">None saved</span>
                              ) : (
                                <div className="space-y-1">
                                  {workspace.researchQuestions.map((rq) => {
                                    const linked = rq.projectId === managingProject.id;
                                    return (
                                      <label
                                        key={rq.id}
                                        className="flex items-start gap-2 cursor-pointer"
                                      >
                                        <input
                                          type="checkbox"
                                          checked={linked}
                                          onChange={() =>
                                            saveResearchQuestion({
                                              ...rq,
                                              projectId: linked ? undefined : managingProject.id,
                                            })
                                          }
                                          className="mt-0.5 accent-[#0F766E]"
                                        />
                                        <span className="truncate">
                                          {rq.finalQuestion || rq.revisedQuestion || rq.broadTopic}
                                        </span>
                                      </label>
                                    );
                                  })}
                                </div>
                              )}
                            </div>

                            {/* Citations */}
                            <div className="md:col-span-2">
                              <div className="font-semibold text-[#627D98] dark:text-slate-300 mb-1.5">
                                Citations ({workspace.citations.length})
                              </div>
                              {workspace.citations.length === 0 ? (
                                <span className="text-[#627D98]">None saved</span>
                              ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                  {workspace.citations.map((cit) => {
                                    const linked = cit.projectId === managingProject.id;
                                    return (
                                      <label
                                        key={cit.id}
                                        className="flex items-start gap-2 cursor-pointer"
                                      >
                                        <input
                                          type="checkbox"
                                          checked={linked}
                                          onChange={() =>
                                            saveCitation({
                                              ...cit,
                                              projectId: linked ? undefined : managingProject.id,
                                            })
                                          }
                                          className="mt-0.5 accent-[#0F766E]"
                                        />
                                        <span className="truncate">{cit.title}</span>
                                      </label>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {/* Real Recent Activity */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-5 space-y-3">
            <h2 className="text-base font-semibold text-[#102A43] dark:text-white">
              Recent Activity
            </h2>
            {workspace.activityLog.length === 0 ? (
              <p className="text-xs text-[#627D98] dark:text-slate-400">
                No recorded actions yet. Activity appears here only as you create, edit, or export
                real items.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {workspace.activityLog.slice(0, 8).map((act) => (
                  <li key={act.id} className="py-2 flex items-center justify-between gap-3">
                    <span className="text-[#243B53] dark:text-slate-200 truncate">
                      <span className="font-semibold text-[#0F766E] dark:text-[#A7F3D0]">
                        {act.category}:
                      </span>{' '}
                      {act.action} — {act.targetTitle}
                    </span>
                    <span className="font-mono-tabular text-[#627D98] dark:text-slate-400 shrink-0">
                      {new Date(act.timestamp).toLocaleDateString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <IntegrityNotice message="Browser Storage Privacy Notice: All research data is stored locally in this browser’s localStorage. It is not automatically synchronized across devices, clearing browser data can erase saved work, and exported JSON/CSV backups are your responsibility to store safely." />
        </section>
      </div>
    </div>
  );
};
