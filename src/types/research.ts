export type PageId =
  | 'home'
  | 'claim-checker'
  | 'source-evaluator'
  | 'evidence-builder'
  | 'question-builder'
  | 'citation-organizer'
  | 'my-research'
  | 'learning-hub'
  | 'about'
  | 'report-generator';

export type ThemeMode = 'light' | 'dark';

export type ProjectStatus =
  | 'Planning'
  | 'Researching'
  | 'Analysing'
  | 'Writing'
  | 'Completed';

export type ScientificField =
  | 'Biology'
  | 'Biotechnology'
  | 'Medicine and Health'
  | 'Environment'
  | 'Physics'
  | 'Chemistry'
  | 'Computer Science'
  | 'Artificial Intelligence'
  | 'Psychology'
  | 'Interdisciplinary Science';

export type SourceType =
  | 'Peer-reviewed research paper'
  | 'Review article'
  | 'Government publication'
  | 'University publication'
  | 'Scientific organisation'
  | 'News article'
  | 'Educational website'
  | 'Blog'
  | 'Social media post'
  | 'Other';

export type ResearchMethodOption =
  | 'Literature review'
  | 'Secondary data analysis'
  | 'Experimental research'
  | 'Survey research'
  | 'Observational research'
  | 'Computational analysis'
  | 'Other';

export type EvidenceType =
  | 'Experimental data'
  | 'Observational study'
  | 'Statistical summary'
  | 'Peer-reviewed finding'
  | 'Case report'
  | 'Historical record'
  | 'Methodological critique'
  | 'Other';

export type CriterionRating = 'yes' | 'partial' | 'no' | 'unknown';

export interface ClaimChecklistItem {
  id: string;
  label: string;
  completed: boolean;
}

export interface ClaimInvestigation {
  id: string;
  projectId?: string;
  claim: string;
  topic: string;
  encounteredWhere: string;
  motivation: string;
  supportingEvidence: string[];
  opposingEvidence: string[];
  sourceLinks: string[];
  missingInformation: string[];
  limitations: string;
  checklist: ClaimChecklistItem[];
  isIllustrativeDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SourceCriterionResponse {
  criterionId: string;
  rating: CriterionRating;
  explanation: string;
}

export interface SourceEvaluation {
  id: string;
  projectId?: string;
  title: string;
  author: string;
  publisher: string;
  publicationDate: string;
  url: string;
  sourceType: SourceType;
  responses: Record<string, SourceCriterionResponse>;
  strengths: string;
  limitations: string;
  isIllustrativeDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EvidenceEntry {
  id: string;
  description: string;
  sourceTitle: string;
  sourceLink: string;
  evidenceType: EvidenceType;
  observations: string;
  notes: string;
}

export interface EvidenceArgument {
  id: string;
  projectId?: string;
  title: string;
  claim: string;
  supportingEntries: EvidenceEntry[];
  opposingEntries: EvidenceEntry[];
  reasoning: string;
  limitations: string;
  unansweredQuestions: string;
  isIllustrativeDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface QuestionDimensionEvaluation {
  dimension: 'Clarity' | 'Focus' | 'Feasibility' | 'Evidence' | 'Scope' | 'Method';
  status: 'Strong' | 'Needs refinement' | 'Incomplete';
  feedback: string;
}

export interface ResearchQuestionDraft {
  id: string;
  projectId?: string;
  broadTopic: string;
  scientificField: ScientificField;
  subjectOrPopulation: string;
  variablesOrConcepts: string;
  geographicScope: string;
  timePeriod: string;
  availableResources: string;
  possibleMethod: ResearchMethodOption;
  firstQuestion: string;
  revisedQuestion: string;
  finalQuestion: string;
  selfEvaluationNotes: string;
  isIllustrativeDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CitationRecord {
  id: string;
  projectId?: string;
  title: string;
  authors: string;
  year: string;
  publisherOrJournal: string;
  doi: string;
  url: string;
  sourceType: SourceType;
  accessDate: string;
  notes: string;
  isIllustrativeDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ResearchProject {
  id: string;
  title: string;
  topic: string;
  researchQuestion: string;
  description: string;
  scientificField: ScientificField;
  status: ProjectStatus;
  researchNotes: string;
  isIllustrativeDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LessonQuizResult {
  lessonId: string;
  completed: boolean;
  score: number;
  totalQuestions: number;
  lastAttemptAt: string;
}

export interface ActivityLogItem {
  id: string;
  action: string;
  category:
    | 'Project'
    | 'Claim'
    | 'Source'
    | 'Evidence'
    | 'Question'
    | 'Citation'
    | 'Learning'
    | 'Report';
  targetTitle: string;
  timestamp: string;
}

export interface WorkspaceState {
  version: number;
  projects: ResearchProject[];
  claims: ClaimInvestigation[];
  sourceEvaluations: SourceEvaluation[];
  evidenceArguments: EvidenceArgument[];
  researchQuestions: ResearchQuestionDraft[];
  citations: CitationRecord[];
  lessonProgress: Record<string, LessonQuizResult>;
  activityLog: ActivityLogItem[];
  reportOverridesByProject: Record<string, ReportDraftOverrides>;
}

export interface ReportDraftOverrides {
  background?: string;
  objective?: string;
  methodology?: string;
  analysis?: string;
  limitations?: string;
  unansweredQuestions?: string;
  conclusion?: string;
}
