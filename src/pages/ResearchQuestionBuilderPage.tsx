import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Edit3,
  HelpCircle,
  Lightbulb,
  Trash2,
} from 'lucide-react';
import { EmptyState, IntegrityNotice, PageHeader } from '../components/ui/CommonUI';
import { useResearch } from '../context/ResearchContext';
import {
  ResearchMethodOption,
  ResearchQuestionDraft,
  ScientificField,
} from '../types/research';
import { downloadFile, slugifyFilename } from '../utils/exportUtils';
import { analyzeResearchQuestion } from '../utils/questionAnalyzer';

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

const RESEARCH_METHODS: ResearchMethodOption[] = [
  'Literature review',
  'Secondary data analysis',
  'Experimental research',
  'Survey research',
  'Observational research',
  'Computational analysis',
  'Other',
];

export const ResearchQuestionBuilderPage: React.FC = () => {
  const { workspace, saveResearchQuestion, deleteResearchQuestion, requestConfirm, showToast } =
    useResearch();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [broadTopic, setBroadTopic] = useState('');
  const [scientificField, setScientificField] = useState<ScientificField>('Biology');
  const [subjectOrPopulation, setSubjectOrPopulation] = useState('');
  const [variablesOrConcepts, setVariablesOrConcepts] = useState('');
  const [geographicScope, setGeographicScope] = useState('');
  const [timePeriod, setTimePeriod] = useState('');
  const [availableResources, setAvailableResources] = useState('');
  const [possibleMethod, setPossibleMethod] = useState<ResearchMethodOption>('Literature review');
  const [firstQuestion, setFirstQuestion] = useState('');
  const [revisedQuestion, setRevisedQuestion] = useState('');
  const [finalQuestion, setFinalQuestion] = useState('');
  const [selfEvaluationNotes, setSelfEvaluationNotes] = useState('');
  const [projectId, setProjectId] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const analysis = useMemo(
    () =>
      analyzeResearchQuestion({
        broadTopic,
        subjectOrPopulation,
        variablesOrConcepts,
        geographicScope,
        timePeriod,
        availableResources,
        possibleMethod,
        firstQuestion,
        revisedQuestion,
        finalQuestion,
      }),
    [
      broadTopic,
      subjectOrPopulation,
      variablesOrConcepts,
      geographicScope,
      timePeriod,
      availableResources,
      possibleMethod,
      firstQuestion,
      revisedQuestion,
      finalQuestion,
    ]
  );

  const resetForm = () => {
    setEditingId(null);
    setBroadTopic('');
    setScientificField('Biology');
    setSubjectOrPopulation('');
    setVariablesOrConcepts('');
    setGeographicScope('');
    setTimePeriod('');
    setAvailableResources('');
    setPossibleMethod('Literature review');
    setFirstQuestion('');
    setRevisedQuestion('');
    setFinalQuestion('');
    setSelfEvaluationNotes('');
    setProjectId('');
    setFormError(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadTopic.trim() && !firstQuestion.trim() && !finalQuestion.trim()) {
      setFormError('Please enter at least a broad topic or a draft research question.');
      return;
    }

    const existing = editingId
      ? workspace.researchQuestions.find((q) => q.id === editingId)
      : undefined;

    saveResearchQuestion({
      id: editingId || undefined,
      projectId: projectId || undefined,
      broadTopic: broadTopic.trim(),
      scientificField,
      subjectOrPopulation: subjectOrPopulation.trim(),
      variablesOrConcepts: variablesOrConcepts.trim(),
      geographicScope: geographicScope.trim(),
      timePeriod: timePeriod.trim(),
      availableResources: availableResources.trim(),
      possibleMethod,
      firstQuestion: firstQuestion.trim(),
      revisedQuestion: revisedQuestion.trim(),
      finalQuestion: finalQuestion.trim(),
      selfEvaluationNotes: selfEvaluationNotes.trim(),
      isIllustrativeDemo: existing?.isIllustrativeDemo,
    });

    showToast(editingId ? 'Research question updated.' : 'Research question saved.');
    resetForm();
  };

  const loadForEdit = (q: ResearchQuestionDraft) => {
    setEditingId(q.id);
    setBroadTopic(q.broadTopic);
    setScientificField(q.scientificField);
    setSubjectOrPopulation(q.subjectOrPopulation);
    setVariablesOrConcepts(q.variablesOrConcepts);
    setGeographicScope(q.geographicScope);
    setTimePeriod(q.timePeriod);
    setAvailableResources(q.availableResources);
    setPossibleMethod(q.possibleMethod);
    setFirstQuestion(q.firstQuestion);
    setRevisedQuestion(q.revisedQuestion);
    setFinalQuestion(q.finalQuestion);
    setSelfEvaluationNotes(q.selfEvaluationNotes);
    setProjectId(q.projectId || '');
    setFormError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (q: ResearchQuestionDraft) => {
    requestConfirm({
      title: 'Delete Research Question Draft?',
      message: `Delete "${q.finalQuestion || q.revisedQuestion || q.broadTopic}"?`,
      confirmLabel: 'Delete Draft',
      tone: 'danger',
      onConfirm: () => {
        deleteResearchQuestion(q.id);
        if (editingId === q.id) resetForm();
        showToast('Research question deleted.', 'info');
      },
    });
  };

  const handleExportJson = (q: ResearchQuestionDraft) => {
    downloadFile(
      JSON.stringify(q, null, 2),
      `${slugifyFilename(q.finalQuestion || q.broadTopic, 'research-question')}.json`,
      'application/json'
    );
    showToast('Research question exported as JSON.');
  };

  const statusStyle = (status: 'Strong' | 'Needs refinement' | 'Incomplete') => {
    if (status === 'Strong') {
      return 'text-[#0F766E] dark:text-[#A7F3D0]';
    }
    if (status === 'Needs refinement') {
      return 'text-amber-700 dark:text-amber-300';
    }
    return 'text-[#627D98] dark:text-slate-400';
  };

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Investigation Tool 04"
        title="Research Question Builder"
        description="Turn broad science topics into clear, focused, and feasible research questions using transparent rule-based feedback."
      />

      <IntegrityNotice message="Rule-Based Educational Helper: Suggestions are generated deterministically from your wording and scope fields—not an AI model. EvidenceLens never claims a question is original or publication-ready without a proper literature search." />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-6 space-y-5"
          noValidate
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#102A43] dark:text-white">
              {editingId ? 'Edit Research Question Draft' : '1. Define Scope & Draft Versions'}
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

          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/50 px-3 py-2 text-xs text-rose-900 dark:text-rose-200"
            >
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="rq-topic"
                className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
              >
                Broad Topic <span className="text-rose-600">*</span>
              </label>
              <input
                id="rq-topic"
                type="text"
                value={broadTopic}
                onChange={(e) => setBroadTopic(e.target.value)}
                placeholder="e.g., Microplastics in local freshwater"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="rq-field"
                className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
              >
                Scientific Field
              </label>
              <select
                id="rq-field"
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
                htmlFor="rq-method"
                className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
              >
                Possible Research Method
              </label>
              <select
                id="rq-method"
                value={possibleMethod}
                onChange={(e) => setPossibleMethod(e.target.value as ResearchMethodOption)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
              >
                {RESEARCH_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="rq-subject"
                className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
              >
                Subject or Population
              </label>
              <input
                id="rq-subject"
                type="text"
                value={subjectOrPopulation}
                onChange={(e) => setSubjectOrPopulation(e.target.value)}
                placeholder="e.g., Grade 10 students, bean seedlings, river samples"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="rq-variables"
                className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
              >
                Variables or Concepts
              </label>
              <input
                id="rq-variables"
                type="text"
                value={variablesOrConcepts}
                onChange={(e) => setVariablesOrConcepts(e.target.value)}
                placeholder="e.g., light intensity vs leaf chlorophyll level"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="rq-geo"
                className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
              >
                Geographic Scope
              </label>
              <input
                id="rq-geo"
                type="text"
                value={geographicScope}
                onChange={(e) => setGeographicScope(e.target.value)}
                placeholder="e.g., School campus, local watershed, published global studies"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="rq-time"
                className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
              >
                Time Period
              </label>
              <input
                id="rq-time"
                type="text"
                value={timePeriod}
                onChange={(e) => setTimePeriod(e.target.value)}
                placeholder="e.g., 4-week lab window or 2020–2025 studies"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="rq-resources"
                className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
              >
                Available Resources
              </label>
              <input
                id="rq-resources"
                type="text"
                value={availableResources}
                onChange={(e) => setAvailableResources(e.target.value)}
                placeholder="e.g., School chemistry lab, open-access journals, 3 weeks"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
              />
            </div>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-4">
            <h3 className="text-sm font-semibold text-[#102A43] dark:text-white">
              2. Question Refinement Progression
            </h3>

            <div>
              <label
                htmlFor="rq-first"
                className="block text-xs font-medium text-[#243B53] dark:text-slate-200 mb-1"
              >
                First Research Question Draft
              </label>
              <input
                id="rq-first"
                type="text"
                value={firstQuestion}
                onChange={(e) => setFirstQuestion(e.target.value)}
                placeholder="Write your initial broad question..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="rq-revised"
                className="block text-xs font-medium text-[#243B53] dark:text-slate-200 mb-1"
              >
                Revised Research Question
              </label>
              <input
                id="rq-revised"
                type="text"
                value={revisedQuestion}
                onChange={(e) => setRevisedQuestion(e.target.value)}
                placeholder="Narrow the variables, subject, or scope..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="rq-final"
                className="block text-xs font-medium text-[#243B53] dark:text-slate-200 mb-1"
              >
                Final Research Question
              </label>
              <textarea
                id="rq-final"
                rows={2}
                value={finalQuestion}
                onChange={(e) => setFinalQuestion(e.target.value)}
                placeholder="Polished, focused, and method-aligned question..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="rq-notes"
                  className="block text-xs font-medium text-[#243B53] dark:text-slate-200 mb-1"
                >
                  Self-Evaluation Notes
                </label>
                <input
                  id="rq-notes"
                  type="text"
                  value={selfEvaluationNotes}
                  onChange={(e) => setSelfEvaluationNotes(e.target.value)}
                  placeholder="Why did you narrow the wording?"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="rq-project"
                  className="block text-xs font-medium text-[#243B53] dark:text-slate-200 mb-1"
                >
                  Associate with Project (Optional)
                </label>
                <select
                  id="rq-project"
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

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-lg bg-[#0F766E] hover:bg-[#0D625B] text-white font-semibold text-sm transition-colors"
          >
            {editingId ? 'Save Updated Question' : 'Save Research Question Draft'}
          </button>
        </form>

        {/* Right: Rule-Based 6-Dimension Evaluation + Wording Suggestions + Version Comparison */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-5 space-y-4">
            <h2 className="text-base font-semibold text-[#102A43] dark:text-white">
              6-Dimension Quality Check
            </h2>
            <div className="space-y-3">
              {analysis.dimensions.map((dim) => (
                <div
                  key={dim.dimension}
                  className="rounded-lg bg-[#F7FAFC] dark:bg-[#0B1929]/70 border border-slate-200/80 dark:border-slate-800 p-3"
                >
                  <div className="flex items-center justify-between text-xs font-semibold mb-1">
                    <span className="text-[#102A43] dark:text-white">{dim.dimension}</span>
                    <span className={statusStyle(dim.status)}>{dim.status}</span>
                  </div>
                  <p className="text-xs text-[#627D98] dark:text-slate-300 leading-relaxed">
                    {dim.feedback}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-[#0F766E] dark:text-[#A7F3D0]" />
              <h2 className="text-base font-semibold text-[#102A43] dark:text-white">
                Wording Suggestions (Rule-Based)
              </h2>
            </div>
            <ul className="space-y-2">
              {analysis.wordingSuggestions.map((s) => (
                <li
                  key={s}
                  className="text-xs text-[#243B53] dark:text-slate-200 bg-[#F7FAFC] dark:bg-[#0B1929] border border-slate-200 dark:border-slate-800 rounded-lg p-3 leading-relaxed"
                >
                  <div>{s}</div>
                  {!s.startsWith('Tip:') && !s.startsWith('Fill in') && (
                    <button
                      type="button"
                      onClick={() => setRevisedQuestion(s)}
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F766E] dark:text-[#A7F3D0] hover:underline"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Use as Revised Question</span>
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {analysis.draftComparisonReady && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-5 space-y-3">
              <h2 className="text-base font-semibold text-[#102A43] dark:text-white">
                Progression Comparison
              </h2>
              <dl className="space-y-2.5 text-xs">
                <div>
                  <dt className="font-semibold text-[#627D98] dark:text-slate-400">
                    Original Topic
                  </dt>
                  <dd className="text-[#102A43] dark:text-white mt-0.5">
                    {broadTopic || 'Not entered yet'}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#627D98] dark:text-slate-400">
                    First Question
                  </dt>
                  <dd className="text-[#102A43] dark:text-white mt-0.5">
                    {firstQuestion || 'Not entered yet'}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#627D98] dark:text-slate-400">
                    Revised Question
                  </dt>
                  <dd className="text-[#102A43] dark:text-white mt-0.5">
                    {revisedQuestion || 'Not entered yet'}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#0F766E] dark:text-[#A7F3D0]">
                    Final Question
                  </dt>
                  <dd className="text-[#102A43] dark:text-white font-medium mt-0.5">
                    {finalQuestion || 'Not entered yet'}
                  </dd>
                </div>
              </dl>
            </div>
          )}
        </aside>
      </div>

      {/* Saved Questions List */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-[#102A43] dark:text-white">
          Saved Research Questions ({workspace.researchQuestions.length})
        </h2>
        {workspace.researchQuestions.length === 0 ? (
          <EmptyState
            icon={<HelpCircle className="w-5 h-5" />}
            title="No research questions saved yet"
            description="Complete the scope fields and draft stages above to store your question progression locally."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {workspace.researchQuestions.map((q) => (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-5 space-y-3"
              >
                <div className="text-xs text-[#627D98] dark:text-slate-400">
                  {q.scientificField} · {q.possibleMethod}
                  {q.isIllustrativeDemo && ' · Illustrative Example'}
                </div>
                <h3 className="text-base font-semibold text-[#102A43] dark:text-white leading-snug">
                  {q.finalQuestion || q.revisedQuestion || q.firstQuestion || q.broadTopic}
                </h3>
                <p className="text-xs text-[#627D98] dark:text-slate-300">
                  Broad topic: {q.broadTopic || '—'}
                </p>
                <div className="flex items-center gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => loadForEdit(q)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] dark:text-[#A7F3D0] hover:underline"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportJson(q)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#243B53] dark:text-slate-300 hover:underline"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(q)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 dark:text-rose-300 hover:underline ml-auto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
