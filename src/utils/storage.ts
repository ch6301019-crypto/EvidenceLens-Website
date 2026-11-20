import {
  ActivityLogItem,
  CitationRecord,
  ClaimChecklistItem,
  ClaimInvestigation,
  CriterionRating,
  EvidenceArgument,
  EvidenceEntry,
  EvidenceType,
  LessonQuizResult,
  ProjectStatus,
  ReportDraftOverrides,
  ResearchMethodOption,
  ResearchProject,
  ResearchQuestionDraft,
  ScientificField,
  SourceCriterionResponse,
  SourceEvaluation,
  SourceType,
  ThemeMode,
  WorkspaceState,
} from '../types/research';

export const WORKSPACE_STORAGE_KEY = 'evidencelens_workspace_v1';
export const THEME_STORAGE_KEY = 'evidencelens_theme';

const VALID_SCIENTIFIC_FIELDS: readonly ScientificField[] = [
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

const VALID_PROJECT_STATUSES: readonly ProjectStatus[] = [
  'Planning',
  'Researching',
  'Analysing',
  'Writing',
  'Completed',
];

const VALID_SOURCE_TYPES: readonly SourceType[] = [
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

const VALID_RESEARCH_METHODS: readonly ResearchMethodOption[] = [
  'Literature review',
  'Secondary data analysis',
  'Experimental research',
  'Survey research',
  'Observational research',
  'Computational analysis',
  'Other',
];

const VALID_EVIDENCE_TYPES: readonly EvidenceType[] = [
  'Experimental data',
  'Observational study',
  'Statistical summary',
  'Peer-reviewed finding',
  'Case report',
  'Historical record',
  'Methodological critique',
  'Other',
];

const VALID_RATINGS: readonly CriterionRating[] = ['yes', 'partial', 'no', 'unknown'];

const VALID_ACTIVITY_CATEGORIES: readonly ActivityLogItem['category'][] = [
  'Project',
  'Claim',
  'Source',
  'Evidence',
  'Question',
  'Citation',
  'Learning',
  'Report',
];

export function createEmptyWorkspace(): WorkspaceState {
  return {
    version: 1,
    projects: [],
    claims: [],
    sourceEvaluations: [],
    evidenceArguments: [],
    researchQuestions: [],
    citations: [],
    lessonProgress: {},
    activityLog: [],
    reportOverridesByProject: {},
  };
}

export function generateId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function loadThemePreference(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveThemePreference(theme: ThemeMode): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors gracefully (e.g. private browsing restrictions)
  }
}

export function loadWorkspaceState(): { state: WorkspaceState; error: string | null } {
  try {
    const raw = localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (!raw) {
      return { state: createEmptyWorkspace(), error: null };
    }
    const parsed = JSON.parse(raw);
    const validated = validateWorkspacePayload(parsed);
    if (!validated.valid || !validated.data) {
      return {
        state: createEmptyWorkspace(),
        error: 'Saved browser workspace data had an unexpected format and could not be loaded safely.',
      };
    }
    return { state: validated.data, error: null };
  } catch {
    return {
      state: createEmptyWorkspace(),
      error: 'Unable to read from browser localStorage. Your work can still be exported manually.',
    };
  }
}

export function saveWorkspaceState(state: WorkspaceState): { ok: boolean; error: string | null } {
  try {
    localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(state));
    return { ok: true, error: null };
  } catch {
    return {
      ok: false,
      error: 'Could not save changes to localStorage (storage may be full or disabled in your browser).',
    };
  }
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
  data?: WorkspaceState;
  summary?: {
    projects: number;
    claims: number;
    sourceEvaluations: number;
    evidenceArguments: number;
    researchQuestions: number;
    citations: number;
    lessonsCompleted: number;
  };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asNonEmptyId(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function asOptionalString(
  value: unknown,
  fieldLabel: string
): { ok: true; value: string } | { ok: false; valid: false; error: string } {
  if (value === undefined || value === null) return { ok: true, value: '' };
  if (typeof value !== 'string') {
    return { ok: false, valid: false, error: `Invalid backup data: "${fieldLabel}" must be text.` };
  }
  return { ok: true, value };
}

function asOptionalIsoString(value: unknown, fallback: string): string {
  if (typeof value === 'string' && value.trim().length > 0) {
    return value;
  }
  return fallback;
}

function asEnum<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

function normalizeStringArray(
  value: unknown,
  fieldLabel: string
): { ok: true; value: string[] } | { ok: false; valid: false; error: string } {
  if (value === undefined || value === null) return { ok: true, value: [] };
  if (!Array.isArray(value)) {
    return { ok: false, valid: false, error: `Invalid backup data: "${fieldLabel}" must be a list.` };
  }
  const items: string[] = [];
  for (let i = 0; i < value.length; i++) {
    const item = value[i];
    if (typeof item !== 'string') {
      return {
        ok: false,
        valid: false,
        error: `Invalid backup data: "${fieldLabel}" entry #${i + 1} must be text.`,
      };
    }
    const trimmed = item.trim();
    if (trimmed) items.push(trimmed);
  }
  return { ok: true, value: items };
}

function normalizeEvidenceEntries(
  value: unknown,
  fieldLabel: string
): { ok: true; value: EvidenceEntry[] } | { ok: false; valid: false; error: string } {
  if (value === undefined || value === null) return { ok: true, value: [] };
  if (!Array.isArray(value)) {
    return { ok: false, valid: false, error: `Invalid backup data: "${fieldLabel}" must be a list.` };
  }
  const entries: EvidenceEntry[] = [];
  for (let i = 0; i < value.length; i++) {
    const raw = value[i];
    if (!isObject(raw)) {
      return {
        ok: false,
        valid: false,
        error: `Invalid backup data: "${fieldLabel}" entry #${i + 1} must be an object.`,
      };
    }
    const desc = asOptionalString(raw.description, `${fieldLabel}[${i}].description`);
    if (!desc.ok) return desc;
    const srcTitle = asOptionalString(raw.sourceTitle, `${fieldLabel}[${i}].sourceTitle`);
    if (!srcTitle.ok) return srcTitle;
    const srcLink = asOptionalString(raw.sourceLink, `${fieldLabel}[${i}].sourceLink`);
    if (!srcLink.ok) return srcLink;
    const obs = asOptionalString(raw.observations, `${fieldLabel}[${i}].observations`);
    if (!obs.ok) return obs;
    const notes = asOptionalString(raw.notes, `${fieldLabel}[${i}].notes`);
    if (!notes.ok) return notes;

    entries.push({
      id: asNonEmptyId(raw.id) || generateId('entry'),
      description: desc.value,
      sourceTitle: srcTitle.value,
      sourceLink: srcLink.value,
      evidenceType: asEnum(raw.evidenceType, VALID_EVIDENCE_TYPES, 'Other'),
      observations: obs.value,
      notes: notes.value,
    });
  }
  return { ok: true, value: entries };
}

export function validateWorkspacePayload(payload: unknown): ValidationResult {
  if (!isObject(payload)) {
    return { valid: false, error: 'Backup file must contain a valid JSON object.' };
  }

  if (payload.version !== undefined && (typeof payload.version !== 'number' || !Number.isFinite(payload.version))) {
    return { valid: false, error: 'Invalid backup structure: "version" must be a number.' };
  }

  const requiredArrays = [
    'projects',
    'claims',
    'sourceEvaluations',
    'evidenceArguments',
    'researchQuestions',
    'citations',
  ] as const;

  for (const key of requiredArrays) {
    if (payload[key] !== undefined && !Array.isArray(payload[key])) {
      return { valid: false, error: `Invalid backup structure: "${key}" must be a list.` };
    }
  }

  if (payload.lessonProgress !== undefined && !isObject(payload.lessonProgress)) {
    return { valid: false, error: 'Invalid backup structure: "lessonProgress" must be an object.' };
  }

  if (payload.activityLog !== undefined && !Array.isArray(payload.activityLog)) {
    return { valid: false, error: 'Invalid backup structure: "activityLog" must be a list.' };
  }

  if (payload.reportOverridesByProject !== undefined && !isObject(payload.reportOverridesByProject)) {
    return {
      valid: false,
      error: 'Invalid backup structure: "reportOverridesByProject" must be an object.',
    };
  }

  const hasAnyRecognizedKey =
    requiredArrays.some((k) => Array.isArray(payload[k])) ||
    isObject(payload.lessonProgress) ||
    isObject(payload.reportOverridesByProject);

  if (!hasAnyRecognizedKey) {
    return {
      valid: false,
      error: 'The selected JSON file does not appear to be an EvidenceLens workspace backup.',
    };
  }

  const nowFallback = new Date().toISOString();

  // 1. Validate & normalize projects
  const projects: ResearchProject[] = [];
  if (Array.isArray(payload.projects)) {
    for (let i = 0; i < payload.projects.length; i++) {
      const raw = payload.projects[i];
      if (!isObject(raw)) {
        return { valid: false, error: `Invalid project at position ${i + 1}: expected an object.` };
      }
      const id = asNonEmptyId(raw.id);
      if (!id) {
        return { valid: false, error: `Invalid project at position ${i + 1}: missing valid "id".` };
      }
      if (typeof raw.title !== 'string' || !raw.title.trim()) {
        return { valid: false, error: `Invalid project "${id}": missing a non-empty "title".` };
      }
      const topic = asOptionalString(raw.topic, `projects[${i}].topic`);
      if (!topic.ok) return topic;
      const rq = asOptionalString(raw.researchQuestion, `projects[${i}].researchQuestion`);
      if (!rq.ok) return rq;
      const desc = asOptionalString(raw.description, `projects[${i}].description`);
      if (!desc.ok) return desc;
      const notes = asOptionalString(raw.researchNotes, `projects[${i}].researchNotes`);
      if (!notes.ok) return notes;

      projects.push({
        id,
        title: raw.title.trim(),
        topic: topic.value,
        researchQuestion: rq.value,
        description: desc.value,
        scientificField: asEnum(raw.scientificField, VALID_SCIENTIFIC_FIELDS, 'Interdisciplinary Science'),
        status: asEnum(raw.status, VALID_PROJECT_STATUSES, 'Planning'),
        researchNotes: notes.value,
        isIllustrativeDemo: typeof raw.isIllustrativeDemo === 'boolean' ? raw.isIllustrativeDemo : undefined,
        createdAt: asOptionalIsoString(raw.createdAt, nowFallback),
        updatedAt: asOptionalIsoString(raw.updatedAt, nowFallback),
      });
    }
  }

  // 2. Validate & normalize claims
  const claims: ClaimInvestigation[] = [];
  if (Array.isArray(payload.claims)) {
    for (let i = 0; i < payload.claims.length; i++) {
      const raw = payload.claims[i];
      if (!isObject(raw)) {
        return { valid: false, error: `Invalid claim at position ${i + 1}: expected an object.` };
      }
      const id = asNonEmptyId(raw.id);
      if (!id) {
        return { valid: false, error: `Invalid claim at position ${i + 1}: missing valid "id".` };
      }
      if (typeof raw.claim !== 'string' || !raw.claim.trim()) {
        return { valid: false, error: `Invalid claim "${id}": missing a non-empty "claim" text.` };
      }
      const topic = asOptionalString(raw.topic, `claims[${i}].topic`);
      if (!topic.ok) return topic;
      const where = asOptionalString(raw.encounteredWhere, `claims[${i}].encounteredWhere`);
      if (!where.ok) return where;
      const motivation = asOptionalString(raw.motivation, `claims[${i}].motivation`);
      if (!motivation.ok) return motivation;
      const limitations = asOptionalString(raw.limitations, `claims[${i}].limitations`);
      if (!limitations.ok) return limitations;

      const sup = normalizeStringArray(raw.supportingEvidence, `claims[${i}].supportingEvidence`);
      if (!sup.ok) return sup;
      const opp = normalizeStringArray(raw.opposingEvidence, `claims[${i}].opposingEvidence`);
      if (!opp.ok) return opp;
      const links = normalizeStringArray(raw.sourceLinks, `claims[${i}].sourceLinks`);
      if (!links.ok) return links;
      const missing = normalizeStringArray(raw.missingInformation, `claims[${i}].missingInformation`);
      if (!missing.ok) return missing;

      let checklist: ClaimChecklistItem[] = [];
      if (raw.checklist !== undefined && raw.checklist !== null) {
        if (!Array.isArray(raw.checklist)) {
          return {
            valid: false,
            error: `Invalid claim "${id}": "checklist" must be a list.`,
          };
        }
        checklist = [];
        for (let j = 0; j < raw.checklist.length; j++) {
          const step = raw.checklist[j];
          if (!isObject(step) || typeof step.label !== 'string') {
            return {
              valid: false,
              error: `Invalid checklist item #${j + 1} in claim "${id}".`,
            };
          }
          checklist.push({
            id: asNonEmptyId(step.id) || generateId('step'),
            label: step.label,
            completed: Boolean(step.completed),
          });
        }
      }

      claims.push({
        id,
        projectId: asNonEmptyId(raw.projectId) || undefined,
        claim: raw.claim.trim(),
        topic: topic.value || 'General Science',
        encounteredWhere: where.value,
        motivation: motivation.value,
        supportingEvidence: sup.value,
        opposingEvidence: opp.value,
        sourceLinks: links.value,
        missingInformation: missing.value,
        limitations: limitations.value,
        checklist,
        isIllustrativeDemo: typeof raw.isIllustrativeDemo === 'boolean' ? raw.isIllustrativeDemo : undefined,
        createdAt: asOptionalIsoString(raw.createdAt, nowFallback),
        updatedAt: asOptionalIsoString(raw.updatedAt, nowFallback),
      });
    }
  }

  // 3. Validate & normalize sourceEvaluations
  const sourceEvaluations: SourceEvaluation[] = [];
  if (Array.isArray(payload.sourceEvaluations)) {
    for (let i = 0; i < payload.sourceEvaluations.length; i++) {
      const raw = payload.sourceEvaluations[i];
      if (!isObject(raw)) {
        return {
          valid: false,
          error: `Invalid source evaluation at position ${i + 1}: expected an object.`,
        };
      }
      const id = asNonEmptyId(raw.id);
      if (!id) {
        return {
          valid: false,
          error: `Invalid source evaluation at position ${i + 1}: missing valid "id".`,
        };
      }
      if (typeof raw.title !== 'string' || !raw.title.trim()) {
        return {
          valid: false,
          error: `Invalid source evaluation "${id}": missing a non-empty "title".`,
        };
      }
      const author = asOptionalString(raw.author, `sourceEvaluations[${i}].author`);
      if (!author.ok) return author;
      const publisher = asOptionalString(raw.publisher, `sourceEvaluations[${i}].publisher`);
      if (!publisher.ok) return publisher;
      const pubDate = asOptionalString(raw.publicationDate, `sourceEvaluations[${i}].publicationDate`);
      if (!pubDate.ok) return pubDate;
      const url = asOptionalString(raw.url, `sourceEvaluations[${i}].url`);
      if (!url.ok) return url;
      const strengths = asOptionalString(raw.strengths, `sourceEvaluations[${i}].strengths`);
      if (!strengths.ok) return strengths;
      const limitations = asOptionalString(raw.limitations, `sourceEvaluations[${i}].limitations`);
      if (!limitations.ok) return limitations;

      const responses: Record<string, SourceCriterionResponse> = {};
      if (raw.responses !== undefined && raw.responses !== null) {
        if (!isObject(raw.responses)) {
          return {
            valid: false,
            error: `Invalid source evaluation "${id}": "responses" must be an object.`,
          };
        }
        for (const [criterionKey, respRaw] of Object.entries(raw.responses)) {
          if (!isObject(respRaw)) {
            return {
              valid: false,
              error: `Invalid rubric response "${criterionKey}" in source evaluation "${id}".`,
            };
          }
          const explanation = asOptionalString(
            respRaw.explanation,
            `sourceEvaluations[${i}].responses.${criterionKey}.explanation`
          );
          if (!explanation.ok) return explanation;
          responses[criterionKey] = {
            criterionId: asNonEmptyId(respRaw.criterionId) || criterionKey,
            rating: asEnum(respRaw.rating, VALID_RATINGS, 'unknown'),
            explanation: explanation.value,
          };
        }
      }

      sourceEvaluations.push({
        id,
        projectId: asNonEmptyId(raw.projectId) || undefined,
        title: raw.title.trim(),
        author: author.value,
        publisher: publisher.value,
        publicationDate: pubDate.value,
        url: url.value,
        sourceType: asEnum(raw.sourceType, VALID_SOURCE_TYPES, 'Other'),
        responses,
        strengths: strengths.value,
        limitations: limitations.value,
        isIllustrativeDemo: typeof raw.isIllustrativeDemo === 'boolean' ? raw.isIllustrativeDemo : undefined,
        createdAt: asOptionalIsoString(raw.createdAt, nowFallback),
        updatedAt: asOptionalIsoString(raw.updatedAt, nowFallback),
      });
    }
  }

  // 4. Validate & normalize evidenceArguments
  const evidenceArguments: EvidenceArgument[] = [];
  if (Array.isArray(payload.evidenceArguments)) {
    for (let i = 0; i < payload.evidenceArguments.length; i++) {
      const raw = payload.evidenceArguments[i];
      if (!isObject(raw)) {
        return {
          valid: false,
          error: `Invalid evidence argument at position ${i + 1}: expected an object.`,
        };
      }
      const id = asNonEmptyId(raw.id);
      if (!id) {
        return {
          valid: false,
          error: `Invalid evidence argument at position ${i + 1}: missing valid "id".`,
        };
      }
      if (typeof raw.claim !== 'string' || !raw.claim.trim()) {
        return {
          valid: false,
          error: `Invalid evidence argument "${id}": missing a non-empty "claim".`,
        };
      }
      const title = asOptionalString(raw.title, `evidenceArguments[${i}].title`);
      if (!title.ok) return title;
      const reasoning = asOptionalString(raw.reasoning, `evidenceArguments[${i}].reasoning`);
      if (!reasoning.ok) return reasoning;
      const limitations = asOptionalString(raw.limitations, `evidenceArguments[${i}].limitations`);
      if (!limitations.ok) return limitations;
      const unanswered = asOptionalString(
        raw.unansweredQuestions,
        `evidenceArguments[${i}].unansweredQuestions`
      );
      if (!unanswered.ok) return unanswered;

      const supEntries = normalizeEvidenceEntries(
        raw.supportingEntries,
        `evidenceArguments[${i}].supportingEntries`
      );
      if (!supEntries.ok) return supEntries;
      const oppEntries = normalizeEvidenceEntries(
        raw.opposingEntries,
        `evidenceArguments[${i}].opposingEntries`
      );
      if (!oppEntries.ok) return oppEntries;

      evidenceArguments.push({
        id,
        projectId: asNonEmptyId(raw.projectId) || undefined,
        title: title.value || raw.claim.trim().slice(0, 60),
        claim: raw.claim.trim(),
        supportingEntries: supEntries.value,
        opposingEntries: oppEntries.value,
        reasoning: reasoning.value,
        limitations: limitations.value,
        unansweredQuestions: unanswered.value,
        isIllustrativeDemo: typeof raw.isIllustrativeDemo === 'boolean' ? raw.isIllustrativeDemo : undefined,
        createdAt: asOptionalIsoString(raw.createdAt, nowFallback),
        updatedAt: asOptionalIsoString(raw.updatedAt, nowFallback),
      });
    }
  }

  // 5. Validate & normalize researchQuestions
  const researchQuestions: ResearchQuestionDraft[] = [];
  if (Array.isArray(payload.researchQuestions)) {
    for (let i = 0; i < payload.researchQuestions.length; i++) {
      const raw = payload.researchQuestions[i];
      if (!isObject(raw)) {
        return {
          valid: false,
          error: `Invalid research question at position ${i + 1}: expected an object.`,
        };
      }
      const id = asNonEmptyId(raw.id);
      if (!id) {
        return {
          valid: false,
          error: `Invalid research question at position ${i + 1}: missing valid "id".`,
        };
      }
      const broadTopic = asOptionalString(raw.broadTopic, `researchQuestions[${i}].broadTopic`);
      if (!broadTopic.ok) return broadTopic;
      const subjectOrPopulation = asOptionalString(
        raw.subjectOrPopulation,
        `researchQuestions[${i}].subjectOrPopulation`
      );
      if (!subjectOrPopulation.ok) return subjectOrPopulation;
      const variablesOrConcepts = asOptionalString(
        raw.variablesOrConcepts,
        `researchQuestions[${i}].variablesOrConcepts`
      );
      if (!variablesOrConcepts.ok) return variablesOrConcepts;
      const geographicScope = asOptionalString(
        raw.geographicScope,
        `researchQuestions[${i}].geographicScope`
      );
      if (!geographicScope.ok) return geographicScope;
      const timePeriod = asOptionalString(raw.timePeriod, `researchQuestions[${i}].timePeriod`);
      if (!timePeriod.ok) return timePeriod;
      const availableResources = asOptionalString(
        raw.availableResources,
        `researchQuestions[${i}].availableResources`
      );
      if (!availableResources.ok) return availableResources;
      const firstQuestion = asOptionalString(raw.firstQuestion, `researchQuestions[${i}].firstQuestion`);
      if (!firstQuestion.ok) return firstQuestion;
      const revisedQuestion = asOptionalString(
        raw.revisedQuestion,
        `researchQuestions[${i}].revisedQuestion`
      );
      if (!revisedQuestion.ok) return revisedQuestion;
      const finalQuestion = asOptionalString(raw.finalQuestion, `researchQuestions[${i}].finalQuestion`);
      if (!finalQuestion.ok) return finalQuestion;
      const selfEvaluationNotes = asOptionalString(
        raw.selfEvaluationNotes,
        `researchQuestions[${i}].selfEvaluationNotes`
      );
      if (!selfEvaluationNotes.ok) return selfEvaluationNotes;

      if (
        !broadTopic.value.trim() &&
        !firstQuestion.value.trim() &&
        !revisedQuestion.value.trim() &&
        !finalQuestion.value.trim()
      ) {
        return {
          valid: false,
          error: `Invalid research question "${id}": must include a topic or question text.`,
        };
      }

      researchQuestions.push({
        id,
        projectId: asNonEmptyId(raw.projectId) || undefined,
        broadTopic: broadTopic.value,
        scientificField: asEnum(raw.scientificField, VALID_SCIENTIFIC_FIELDS, 'Interdisciplinary Science'),
        subjectOrPopulation: subjectOrPopulation.value,
        variablesOrConcepts: variablesOrConcepts.value,
        geographicScope: geographicScope.value,
        timePeriod: timePeriod.value,
        availableResources: availableResources.value,
        possibleMethod: asEnum(raw.possibleMethod, VALID_RESEARCH_METHODS, 'Literature review'),
        firstQuestion: firstQuestion.value,
        revisedQuestion: revisedQuestion.value,
        finalQuestion: finalQuestion.value,
        selfEvaluationNotes: selfEvaluationNotes.value,
        isIllustrativeDemo: typeof raw.isIllustrativeDemo === 'boolean' ? raw.isIllustrativeDemo : undefined,
        createdAt: asOptionalIsoString(raw.createdAt, nowFallback),
        updatedAt: asOptionalIsoString(raw.updatedAt, nowFallback),
      });
    }
  }

  // 6. Validate & normalize citations
  const citations: CitationRecord[] = [];
  if (Array.isArray(payload.citations)) {
    for (let i = 0; i < payload.citations.length; i++) {
      const raw = payload.citations[i];
      if (!isObject(raw)) {
        return {
          valid: false,
          error: `Invalid citation at position ${i + 1}: expected an object.`,
        };
      }
      const id = asNonEmptyId(raw.id);
      if (!id) {
        return {
          valid: false,
          error: `Invalid citation at position ${i + 1}: missing valid "id".`,
        };
      }
      if (typeof raw.title !== 'string' || !raw.title.trim()) {
        return {
          valid: false,
          error: `Invalid citation "${id}": missing a non-empty "title".`,
        };
      }
      const authors = asOptionalString(raw.authors, `citations[${i}].authors`);
      if (!authors.ok) return authors;
      const year = asOptionalString(raw.year, `citations[${i}].year`);
      if (!year.ok) return year;
      const pub = asOptionalString(raw.publisherOrJournal, `citations[${i}].publisherOrJournal`);
      if (!pub.ok) return pub;
      const doi = asOptionalString(raw.doi, `citations[${i}].doi`);
      if (!doi.ok) return doi;
      const url = asOptionalString(raw.url, `citations[${i}].url`);
      if (!url.ok) return url;
      const accessDate = asOptionalString(raw.accessDate, `citations[${i}].accessDate`);
      if (!accessDate.ok) return accessDate;
      const notes = asOptionalString(raw.notes, `citations[${i}].notes`);
      if (!notes.ok) return notes;

      citations.push({
        id,
        projectId: asNonEmptyId(raw.projectId) || undefined,
        title: raw.title.trim(),
        authors: authors.value,
        year: year.value,
        publisherOrJournal: pub.value,
        doi: doi.value,
        url: url.value,
        sourceType: asEnum(raw.sourceType, VALID_SOURCE_TYPES, 'Other'),
        accessDate: accessDate.value,
        notes: notes.value,
        isIllustrativeDemo: typeof raw.isIllustrativeDemo === 'boolean' ? raw.isIllustrativeDemo : undefined,
        createdAt: asOptionalIsoString(raw.createdAt, nowFallback),
        updatedAt: asOptionalIsoString(raw.updatedAt, nowFallback),
      });
    }
  }

  // 7. Validate & normalize lessonProgress
  const lessonProgress: Record<string, LessonQuizResult> = {};
  if (isObject(payload.lessonProgress)) {
    for (const [key, val] of Object.entries(payload.lessonProgress)) {
      if (!isObject(val)) {
        return {
          valid: false,
          error: `Invalid lessonProgress entry for "${key}": expected an object.`,
        };
      }
      const lessonId = asNonEmptyId(val.lessonId) || key;
      const score = typeof val.score === 'number' && Number.isFinite(val.score) ? val.score : 0;
      const totalQuestions =
        typeof val.totalQuestions === 'number' && Number.isFinite(val.totalQuestions)
          ? val.totalQuestions
          : 0;
      lessonProgress[key] = {
        lessonId,
        completed: Boolean(val.completed),
        score,
        totalQuestions,
        lastAttemptAt: asOptionalIsoString(val.lastAttemptAt, nowFallback),
      };
    }
  }

  // 8. Validate & normalize activityLog
  const activityLog: ActivityLogItem[] = [];
  if (Array.isArray(payload.activityLog)) {
    for (let i = 0; i < Math.min(payload.activityLog.length, 50); i++) {
      const raw = payload.activityLog[i];
      if (!isObject(raw)) {
        return {
          valid: false,
          error: `Invalid activityLog entry at position ${i + 1}: expected an object.`,
        };
      }
      const action = asOptionalString(raw.action, `activityLog[${i}].action`);
      if (!action.ok) return action;
      const targetTitle = asOptionalString(raw.targetTitle, `activityLog[${i}].targetTitle`);
      if (!targetTitle.ok) return targetTitle;
      if (!action.value && !targetTitle.value) continue;

      activityLog.push({
        id: asNonEmptyId(raw.id) || generateId('act'),
        action: action.value || 'Recorded action',
        category: asEnum(raw.category, VALID_ACTIVITY_CATEGORIES, 'Project'),
        targetTitle: targetTitle.value,
        timestamp: asOptionalIsoString(raw.timestamp, nowFallback),
      });
    }
  }

  // 9. Validate & normalize reportOverridesByProject
  const reportOverridesByProject: Record<string, ReportDraftOverrides> = {};
  if (isObject(payload.reportOverridesByProject)) {
    const overrideFields: Array<keyof ReportDraftOverrides> = [
      'background',
      'objective',
      'methodology',
      'analysis',
      'limitations',
      'unansweredQuestions',
      'conclusion',
    ];
    for (const [projId, rawOverrides] of Object.entries(payload.reportOverridesByProject)) {
      if (!isObject(rawOverrides)) {
        return {
          valid: false,
          error: `Invalid report draft overrides for project "${projId}": expected an object.`,
        };
      }
      const cleanOverrides: ReportDraftOverrides = {};
      for (const field of overrideFields) {
        const val = rawOverrides[field];
        if (val !== undefined) {
          if (typeof val !== 'string') {
            return {
              valid: false,
              error: `Invalid report draft field "${field}" for project "${projId}": must be text.`,
            };
          }
          cleanOverrides[field] = val;
        }
      }
      if (Object.keys(cleanOverrides).length > 0) {
        reportOverridesByProject[projId] = cleanOverrides;
      }
    }
  }

  const normalized: WorkspaceState = {
    version: typeof payload.version === 'number' ? payload.version : 1,
    projects,
    claims,
    sourceEvaluations,
    evidenceArguments,
    researchQuestions,
    citations,
    lessonProgress,
    activityLog,
    reportOverridesByProject,
  };

  const lessonsCompleted = Object.values(normalized.lessonProgress).filter(
    (item) => item && item.completed
  ).length;

  return {
    valid: true,
    data: normalized,
    summary: {
      projects: normalized.projects.length,
      claims: normalized.claims.length,
      sourceEvaluations: normalized.sourceEvaluations.length,
      evidenceArguments: normalized.evidenceArguments.length,
      researchQuestions: normalized.researchQuestions.length,
      citations: normalized.citations.length,
      lessonsCompleted,
    },
  };
}

export interface DuplicateMatchExample {
  category: 'Project' | 'Claim' | 'Source Evaluation' | 'Evidence Argument' | 'Research Question' | 'Citation';
  label: string;
  matchType: 'same-id' | 'similar-content';
}

export interface DuplicateImportReport {
  sameIdCount: number;
  likelyDuplicateCount: number;
  totalMatchedCount: number;
  examples: DuplicateMatchExample[];
  matchedIncomingIds: {
    projects: Set<string>;
    claims: Set<string>;
    sourceEvaluations: Set<string>;
    evidenceArguments: Set<string>;
    researchQuestions: Set<string>;
    citations: Set<string>;
  };
  projectRemapByIncomingId: Record<string, string>;
}

function normText(value?: string): string {
  return (value || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

export function analyzeImportDuplicates(
  existing: WorkspaceState,
  incoming: WorkspaceState
): DuplicateImportReport {
  let sameIdCount = 0;
  let likelyDuplicateCount = 0;
  const examples: DuplicateMatchExample[] = [];
  const projectRemapByIncomingId: Record<string, string> = {};

  const matchedIncomingIds: DuplicateImportReport['matchedIncomingIds'] = {
    projects: new Set(),
    claims: new Set(),
    sourceEvaluations: new Set(),
    evidenceArguments: new Set(),
    researchQuestions: new Set(),
    citations: new Set(),
  };

  const pushExample = (
    category: DuplicateMatchExample['category'],
    label: string,
    matchType: DuplicateMatchExample['matchType']
  ) => {
    if (examples.length < 6) {
      examples.push({ category, label: label.slice(0, 75), matchType });
    }
  };

  // Projects: same ID or matching normalized title
  const existingProjectIds = new Set(existing.projects.map((p) => p.id));
  const existingProjectByTitle = new Map<string, ResearchProject>();
  for (const p of existing.projects) {
    const key = normText(p.title);
    if (key) existingProjectByTitle.set(key, p);
  }
  for (const inc of incoming.projects) {
    if (existingProjectIds.has(inc.id)) {
      sameIdCount++;
      matchedIncomingIds.projects.add(inc.id);
      projectRemapByIncomingId[inc.id] = inc.id;
      pushExample('Project', inc.title, 'same-id');
    } else {
      const match = existingProjectByTitle.get(normText(inc.title));
      if (match) {
        likelyDuplicateCount++;
        matchedIncomingIds.projects.add(inc.id);
        projectRemapByIncomingId[inc.id] = match.id;
        pushExample('Project', inc.title, 'similar-content');
      }
    }
  }

  // Claims: same ID or matching normalized claim text
  const existingClaimIds = new Set(existing.claims.map((c) => c.id));
  const existingClaimTexts = new Set(existing.claims.map((c) => normText(c.claim)).filter(Boolean));
  for (const inc of incoming.claims) {
    if (existingClaimIds.has(inc.id)) {
      sameIdCount++;
      matchedIncomingIds.claims.add(inc.id);
      pushExample('Claim', inc.claim, 'same-id');
    } else if (existingClaimTexts.has(normText(inc.claim))) {
      likelyDuplicateCount++;
      matchedIncomingIds.claims.add(inc.id);
      pushExample('Claim', inc.claim, 'similar-content');
    }
  }

  // Source Evaluations: same ID or matching normalized title (and compatible author/url when present)
  const existingSrcIds = new Set(existing.sourceEvaluations.map((s) => s.id));
  const existingSrcUrls = new Set(
    existing.sourceEvaluations.map((s) => normText(s.url)).filter(Boolean)
  );
  const existingSrcByTitle = new Map<string, SourceEvaluation[]>();
  for (const s of existing.sourceEvaluations) {
    const t = normText(s.title);
    if (!t) continue;
    const arr = existingSrcByTitle.get(t) || [];
    arr.push(s);
    existingSrcByTitle.set(t, arr);
  }
  for (const inc of incoming.sourceEvaluations) {
    if (existingSrcIds.has(inc.id)) {
      sameIdCount++;
      matchedIncomingIds.sourceEvaluations.add(inc.id);
      pushExample('Source Evaluation', inc.title, 'same-id');
    } else {
      const incTitle = normText(inc.title);
      const incUrl = normText(inc.url);
      const incAuthor = normText(inc.author);
      const sameTitleList = existingSrcByTitle.get(incTitle) || [];
      const matched =
        (incUrl && existingSrcUrls.has(incUrl)) ||
        sameTitleList.some((ex) => {
          const exAuthor = normText(ex.author);
          return !incAuthor || !exAuthor || incAuthor === exAuthor;
        });
      if (matched) {
        likelyDuplicateCount++;
        matchedIncomingIds.sourceEvaluations.add(inc.id);
        pushExample('Source Evaluation', inc.title, 'similar-content');
      }
    }
  }

  // Evidence Arguments: same ID or matching normalized claim or (non-empty title + claim)
  const existingEvdIds = new Set(existing.evidenceArguments.map((e) => e.id));
  const existingEvdClaims = new Set(
    existing.evidenceArguments.map((e) => normText(e.claim)).filter(Boolean)
  );
  const existingEvdTitles = new Set(
    existing.evidenceArguments.map((e) => normText(e.title)).filter(Boolean)
  );
  for (const inc of incoming.evidenceArguments) {
    if (existingEvdIds.has(inc.id)) {
      sameIdCount++;
      matchedIncomingIds.evidenceArguments.add(inc.id);
      pushExample('Evidence Argument', inc.title || inc.claim, 'same-id');
    } else if (
      existingEvdClaims.has(normText(inc.claim)) ||
      (normText(inc.title) && existingEvdTitles.has(normText(inc.title)))
    ) {
      likelyDuplicateCount++;
      matchedIncomingIds.evidenceArguments.add(inc.id);
      pushExample('Evidence Argument', inc.title || inc.claim, 'similar-content');
    }
  }

  // Research Questions: same ID or matching normalized primary question / broad topic
  const getQuestionKey = (q: ResearchQuestionDraft) =>
    normText(q.finalQuestion || q.revisedQuestion || q.firstQuestion || q.broadTopic);
  const existingRqIds = new Set(existing.researchQuestions.map((q) => q.id));
  const existingRqKeys = new Set(existing.researchQuestions.map(getQuestionKey).filter(Boolean));
  for (const inc of incoming.researchQuestions) {
    const label = inc.finalQuestion || inc.revisedQuestion || inc.firstQuestion || inc.broadTopic;
    if (existingRqIds.has(inc.id)) {
      sameIdCount++;
      matchedIncomingIds.researchQuestions.add(inc.id);
      pushExample('Research Question', label, 'same-id');
    } else if (existingRqKeys.has(getQuestionKey(inc))) {
      likelyDuplicateCount++;
      matchedIncomingIds.researchQuestions.add(inc.id);
      pushExample('Research Question', label, 'similar-content');
    }
  }

  // Citations: same ID, same DOI, or matching normalized title (+ authors/year when both set)
  const existingCitIds = new Set(existing.citations.map((c) => c.id));
  const existingCitDois = new Set(existing.citations.map((c) => normText(c.doi)).filter(Boolean));
  const existingCitByTitle = new Map<string, CitationRecord[]>();
  for (const c of existing.citations) {
    const t = normText(c.title);
    if (!t) continue;
    const arr = existingCitByTitle.get(t) || [];
    arr.push(c);
    existingCitByTitle.set(t, arr);
  }
  for (const inc of incoming.citations) {
    if (existingCitIds.has(inc.id)) {
      sameIdCount++;
      matchedIncomingIds.citations.add(inc.id);
      pushExample('Citation', inc.title, 'same-id');
    } else {
      const incDoi = normText(inc.doi);
      const incTitle = normText(inc.title);
      const incAuthors = normText(inc.authors);
      const sameTitleList = existingCitByTitle.get(incTitle) || [];
      const matched =
        (incDoi && existingCitDois.has(incDoi)) ||
        sameTitleList.some((ex) => {
          const exAuthors = normText(ex.authors);
          return !incAuthors || !exAuthors || incAuthors === exAuthors;
        });
      if (matched) {
        likelyDuplicateCount++;
        matchedIncomingIds.citations.add(inc.id);
        pushExample('Citation', inc.title, 'similar-content');
      }
    }
  }

  return {
    sameIdCount,
    likelyDuplicateCount,
    totalMatchedCount: sameIdCount + likelyDuplicateCount,
    examples,
    matchedIncomingIds,
    projectRemapByIncomingId,
  };
}

export function isValidHttpUrl(input: string): boolean {
  const trimmed = input.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
