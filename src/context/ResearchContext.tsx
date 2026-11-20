import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { createIllustrativeDemoData, DEMO_PROJECT_ID } from '../data/illustrativeDemo';
import {
  ActivityLogItem,
  CitationRecord,
  ClaimInvestigation,
  EvidenceArgument,
  LessonQuizResult,
  PageId,
  ReportDraftOverrides,
  ResearchProject,
  ResearchQuestionDraft,
  SourceEvaluation,
  ThemeMode,
  WorkspaceState,
} from '../types/research';
import {
  analyzeImportDuplicates,
  createEmptyWorkspace,
  generateId,
  loadThemePreference,
  loadWorkspaceState,
  saveThemePreference,
  saveWorkspaceState,
} from '../utils/storage';

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'error' | 'info';
}

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  tone?: 'danger' | 'primary';
  onConfirm: () => void;
}

export interface SaveOptions {
  recordActivity?: boolean;
  activityLabel?: string;
  deferPersist?: boolean;
}

export interface ImportOptions {
  duplicateStrategy?: 'skip-duplicates' | 'keep-both';
}

const VALID_PAGE_IDS: readonly PageId[] = [
  'home',
  'claim-checker',
  'source-evaluator',
  'evidence-builder',
  'question-builder',
  'citation-organizer',
  'my-research',
  'learning-hub',
  'about',
  'report-generator',
];

function parseHashRoute(rawHash: string): {
  page: PageId;
  reportProjectId: string | null;
  isInvalid: boolean;
} {
  const cleaned = rawHash.replace(/^#/, '');
  if (!cleaned || cleaned === '/') {
    return { page: 'home', reportProjectId: null, isInvalid: false };
  }
  const [rawPath, rawQuery = ''] = cleaned.split('?');
  const segment = rawPath.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (!segment) {
    return { page: 'home', reportProjectId: null, isInvalid: false };
  }
  if ((VALID_PAGE_IDS as readonly string[]).includes(segment)) {
    const page = segment as PageId;
    let reportProjectId: string | null = null;
    if (page === 'report-generator' && rawQuery) {
      const params = new URLSearchParams(rawQuery);
      const proj = params.get('project');
      if (proj && proj.trim()) {
        reportProjectId = proj.trim();
      }
    }
    return { page, reportProjectId, isInvalid: false };
  }
  return { page: 'home', reportProjectId: null, isInvalid: true };
}

function formatHashRoute(page: PageId, reportProjectId?: string | null): string {
  if (page === 'report-generator' && reportProjectId) {
    return `#/report-generator?project=${encodeURIComponent(reportProjectId)}`;
  }
  return `#/${page}`;
}

interface ResearchContextValue {
  workspace: WorkspaceState;
  storageWarning: string | null;
  currentPage: PageId;
  activeReportProjectId: string | null;
  theme: ThemeMode;
  toast: ToastMessage | null;
  confirmState: ConfirmOptions | null;
  hasDemoLoaded: boolean;
  navigateTo: (page: PageId, opts?: { reportProjectId?: string | null; replace?: boolean }) => void;
  setActiveReportProjectRoute: (projectId: string | null) => void;
  toggleTheme: () => void;
  showToast: (message: string, tone?: ToastMessage['tone']) => void;
  dismissToast: () => void;
  requestConfirm: (options: ConfirmOptions) => void;
  closeConfirm: () => void;
  flushPendingSaves: () => void;
  recordUserActivity: (
    action: string,
    category: ActivityLogItem['category'],
    targetTitle: string
  ) => void;

  // Projects
  saveProject: (
    project: Omit<ResearchProject, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
    options?: SaveOptions
  ) => ResearchProject;
  deleteProject: (projectId: string) => void;

  // Claims
  saveClaim: (
    claim: Omit<ClaimInvestigation, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
    options?: SaveOptions
  ) => ClaimInvestigation;
  deleteClaim: (claimId: string) => void;

  // Source Evaluations
  saveSourceEvaluation: (
    evaluation: Omit<SourceEvaluation, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
    options?: SaveOptions
  ) => SourceEvaluation;
  deleteSourceEvaluation: (evaluationId: string) => void;

  // Evidence Arguments
  saveEvidenceArgument: (
    arg: Omit<EvidenceArgument, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
    options?: SaveOptions
  ) => EvidenceArgument;
  deleteEvidenceArgument: (argId: string) => void;

  // Research Questions
  saveResearchQuestion: (
    draft: Omit<ResearchQuestionDraft, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
    options?: SaveOptions
  ) => ResearchQuestionDraft;
  deleteResearchQuestion: (draftId: string) => void;

  // Citations
  saveCitation: (
    citation: Omit<CitationRecord, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
    options?: SaveOptions
  ) => CitationRecord;
  deleteCitation: (citationId: string) => void;

  // Report Draft Overrides
  saveReportOverrides: (
    projectId: string,
    overrides: ReportDraftOverrides,
    options?: { deferPersist?: boolean }
  ) => void;
  resetReportOverrides: (projectId: string) => void;

  // Learning Hub
  recordLessonCompletion: (result: LessonQuizResult) => void;

  // Workspace Utilities
  loadIllustrativeDemo: () => void;
  removeIllustrativeDemo: () => void;
  importWorkspace: (
    incoming: WorkspaceState,
    mode: 'replace' | 'merge',
    options?: ImportOptions
  ) => void;
  resetEntireWorkspace: () => void;
  logReportExport: (projectTitle: string, format: string) => void;
}

const ResearchContext = createContext<ResearchContextValue | null>(null);

function appendActivity(
  log: ActivityLogItem[],
  action: string,
  category: ActivityLogItem['category'],
  targetTitle: string
): ActivityLogItem[] {
  const entry: ActivityLogItem = {
    id: generateId('act'),
    action,
    category,
    targetTitle: targetTitle.slice(0, 80),
    timestamp: new Date().toISOString(),
  };
  return [entry, ...log].slice(0, 30);
}

const PERSIST_DEBOUNCE_MS = 400;

export const ResearchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialLoadRef = useRef<{ state: WorkspaceState; error: string | null } | null>(null);
  if (initialLoadRef.current === null) {
    initialLoadRef.current = loadWorkspaceState();
  }

  const [workspace, setWorkspace] = useState<WorkspaceState>(initialLoadRef.current.state);
  const [storageWarning, setStorageWarning] = useState<string | null>(initialLoadRef.current.error);

  const initialRouteRef = useRef(parseHashRoute(typeof window !== 'undefined' ? window.location.hash : ''));
  const [currentPage, setCurrentPage] = useState<PageId>(initialRouteRef.current.page);
  const [activeReportProjectId, setActiveReportProjectId] = useState<string | null>(
    initialRouteRef.current.reportProjectId
  );
  const [theme, setTheme] = useState<ThemeMode>(() => loadThemePreference());
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmOptions | null>(null);

  const workspaceRef = useRef<WorkspaceState>(workspace);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasPendingPersistRef = useRef(false);

  const flushPendingSaves = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    if (hasPendingPersistRef.current) {
      const res = saveWorkspaceState(workspaceRef.current);
      setStorageWarning(res.ok ? null : res.error);
      hasPendingPersistRef.current = false;
    }
  }, []);

  const replaceWithHomeHash = useCallback(() => {
    const target = `${window.location.pathname}${window.location.search}#/home`;
    window.history.replaceState(null, '', target);
  }, []);

  // Ensure initial invalid hash is normalized cleanly and flush deferred saves on unload/hide
  useEffect(() => {
    if (initialRouteRef.current.isInvalid || !window.location.hash) {
      replaceWithHomeHash();
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushPendingSaves();
      }
    };

    window.addEventListener('beforeunload', flushPendingSaves);
    window.addEventListener('pagehide', flushPendingSaves);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      flushPendingSaves();
      window.removeEventListener('beforeunload', flushPendingSaves);
      window.removeEventListener('pagehide', flushPendingSaves);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [flushPendingSaves, replaceWithHomeHash]);

  // Listen to browser hash changes (Back/Forward and direct URL navigation)
  useEffect(() => {
    const handleHashChange = () => {
      flushPendingSaves();
      const parsed = parseHashRoute(window.location.hash);
      if (parsed.isInvalid) {
        replaceWithHomeHash();
        setCurrentPage('home');
        setActiveReportProjectId(null);
        return;
      }
      setCurrentPage(parsed.page);
      setActiveReportProjectId(parsed.page === 'report-generator' ? parsed.reportProjectId : null);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [flushPendingSaves, replaceWithHomeHash]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveThemePreference(theme);
  }, [theme]);

  const persist = useCallback(
    (updater: (prev: WorkspaceState) => WorkspaceState, immediate = true) => {
      const next = updater(workspaceRef.current);
      workspaceRef.current = next;
      setWorkspace(next);

      if (immediate) {
        if (debounceTimerRef.current) {
          clearTimeout(debounceTimerRef.current);
          debounceTimerRef.current = null;
        }
        hasPendingPersistRef.current = false;
        const res = saveWorkspaceState(next);
        setStorageWarning(res.ok ? null : res.error);
      } else {
        hasPendingPersistRef.current = true;
        if (debounceTimerRef.current) {
          clearTimeout(debounceTimerRef.current);
        }
        debounceTimerRef.current = setTimeout(() => {
          debounceTimerRef.current = null;
          if (hasPendingPersistRef.current) {
            const res = saveWorkspaceState(workspaceRef.current);
            setStorageWarning(res.ok ? null : res.error);
            hasPendingPersistRef.current = false;
          }
        }, PERSIST_DEBOUNCE_MS);
      }
    },
    []
  );

  const showToast = useCallback((message: string, tone: ToastMessage['tone'] = 'success') => {
    const id = generateId('toast');
    setToast({ id, message, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const dismissToast = useCallback(() => setToast(null), []);

  const requestConfirm = useCallback((options: ConfirmOptions) => {
    setConfirmState(options);
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmState(null);
  }, []);

  const navigateTo = useCallback(
    (page: PageId, opts?: { reportProjectId?: string | null; replace?: boolean }) => {
      flushPendingSaves();
      const nextReportProjectId =
        opts && 'reportProjectId' in opts
          ? (opts.reportProjectId ?? null)
          : page === 'report-generator'
            ? activeReportProjectId
            : null;
      const targetHash = formatHashRoute(page, nextReportProjectId);

      setCurrentPage(page);
      setActiveReportProjectId(nextReportProjectId);

      if (window.location.hash !== targetHash) {
        if (opts?.replace) {
          window.history.replaceState(null, '', targetHash);
        } else {
          window.location.hash = targetHash;
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeReportProjectId, flushPendingSaves]
  );

  const setActiveReportProjectRoute = useCallback((projectId: string | null) => {
    setActiveReportProjectId(projectId);
    const targetHash = formatHashRoute('report-generator', projectId);
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const recordUserActivity = useCallback(
    (action: string, category: ActivityLogItem['category'], targetTitle: string) => {
      persist((prev) => ({
        ...prev,
        activityLog: appendActivity(prev.activityLog, action, category, targetTitle),
      }));
    },
    [persist]
  );

  // Projects
  const saveProject: ResearchContextValue['saveProject'] = useCallback(
    (input, options) => {
      const now = new Date().toISOString();
      const isEdit = Boolean(input.id);
      const existing = input.id
        ? workspaceRef.current.projects.find((p) => p.id === input.id)
        : undefined;
      const saved: ResearchProject = {
        ...input,
        id: input.id || generateId('proj'),
        createdAt: existing?.createdAt || now,
        updatedAt: now,
      };
      const recordActivity = options?.recordActivity !== false;
      const immediate = options?.deferPersist !== true;
      persist(
        (prev) => ({
          ...prev,
          projects: isEdit
            ? prev.projects.map((p) => (p.id === saved.id ? saved : p))
            : [saved, ...prev.projects],
          activityLog: recordActivity
            ? appendActivity(
                prev.activityLog,
                options?.activityLabel || (isEdit ? 'Updated project' : 'Created project'),
                'Project',
                saved.title
              )
            : prev.activityLog,
        }),
        immediate
      );
      return saved;
    },
    [persist]
  );

  const deleteProject = useCallback(
    (projectId: string) => {
      persist((prev) => {
        const target = prev.projects.find((p) => p.id === projectId);
        const clearProjectLink = <T extends { projectId?: string }>(items: T[]): T[] =>
          items.map((item) => (item.projectId === projectId ? { ...item, projectId: undefined } : item));
        const nextOverrides = { ...prev.reportOverridesByProject };
        delete nextOverrides[projectId];
        return {
          ...prev,
          projects: prev.projects.filter((p) => p.id !== projectId),
          claims: clearProjectLink(prev.claims),
          sourceEvaluations: clearProjectLink(prev.sourceEvaluations),
          evidenceArguments: clearProjectLink(prev.evidenceArguments),
          researchQuestions: clearProjectLink(prev.researchQuestions),
          citations: clearProjectLink(prev.citations),
          reportOverridesByProject: nextOverrides,
          activityLog: target
            ? appendActivity(prev.activityLog, 'Deleted project', 'Project', target.title)
            : prev.activityLog,
        };
      });
    },
    [persist]
  );

  // Claims
  const saveClaim: ResearchContextValue['saveClaim'] = useCallback(
    (input, options) => {
      const now = new Date().toISOString();
      const isEdit = Boolean(input.id);
      const existing = input.id
        ? workspaceRef.current.claims.find((c) => c.id === input.id)
        : undefined;
      const saved: ClaimInvestigation = {
        ...input,
        id: input.id || generateId('claim'),
        createdAt: existing?.createdAt || now,
        updatedAt: now,
      };
      const recordActivity = options?.recordActivity !== false;
      const immediate = options?.deferPersist !== true;
      persist(
        (prev) => ({
          ...prev,
          claims: isEdit
            ? prev.claims.map((c) => (c.id === saved.id ? saved : c))
            : [saved, ...prev.claims],
          activityLog: recordActivity
            ? appendActivity(
                prev.activityLog,
                options?.activityLabel ||
                  (isEdit ? 'Updated claim investigation' : 'Saved claim investigation'),
                'Claim',
                saved.claim
              )
            : prev.activityLog,
        }),
        immediate
      );
      return saved;
    },
    [persist]
  );

  const deleteClaim = useCallback(
    (claimId: string) => {
      persist((prev) => {
        const target = prev.claims.find((c) => c.id === claimId);
        return {
          ...prev,
          claims: prev.claims.filter((c) => c.id !== claimId),
          activityLog: target
            ? appendActivity(prev.activityLog, 'Deleted claim investigation', 'Claim', target.claim)
            : prev.activityLog,
        };
      });
    },
    [persist]
  );

  // Source Evaluations
  const saveSourceEvaluation: ResearchContextValue['saveSourceEvaluation'] = useCallback(
    (input, options) => {
      const now = new Date().toISOString();
      const isEdit = Boolean(input.id);
      const existing = input.id
        ? workspaceRef.current.sourceEvaluations.find((s) => s.id === input.id)
        : undefined;
      const saved: SourceEvaluation = {
        ...input,
        id: input.id || generateId('src'),
        createdAt: existing?.createdAt || now,
        updatedAt: now,
      };
      const recordActivity = options?.recordActivity !== false;
      const immediate = options?.deferPersist !== true;
      persist(
        (prev) => ({
          ...prev,
          sourceEvaluations: isEdit
            ? prev.sourceEvaluations.map((s) => (s.id === saved.id ? saved : s))
            : [saved, ...prev.sourceEvaluations],
          activityLog: recordActivity
            ? appendActivity(
                prev.activityLog,
                options?.activityLabel ||
                  (isEdit ? 'Updated source evaluation' : 'Saved source evaluation'),
                'Source',
                saved.title
              )
            : prev.activityLog,
        }),
        immediate
      );
      return saved;
    },
    [persist]
  );

  const deleteSourceEvaluation = useCallback(
    (evaluationId: string) => {
      persist((prev) => {
        const target = prev.sourceEvaluations.find((s) => s.id === evaluationId);
        return {
          ...prev,
          sourceEvaluations: prev.sourceEvaluations.filter((s) => s.id !== evaluationId),
          activityLog: target
            ? appendActivity(prev.activityLog, 'Deleted source evaluation', 'Source', target.title)
            : prev.activityLog,
        };
      });
    },
    [persist]
  );

  // Evidence Arguments
  const saveEvidenceArgument: ResearchContextValue['saveEvidenceArgument'] = useCallback(
    (input, options) => {
      const now = new Date().toISOString();
      const isEdit = Boolean(input.id);
      const existing = input.id
        ? workspaceRef.current.evidenceArguments.find((e) => e.id === input.id)
        : undefined;
      const saved: EvidenceArgument = {
        ...input,
        id: input.id || generateId('evd'),
        createdAt: existing?.createdAt || now,
        updatedAt: now,
      };
      const recordActivity = options?.recordActivity !== false;
      const immediate = options?.deferPersist !== true;
      persist(
        (prev) => ({
          ...prev,
          evidenceArguments: isEdit
            ? prev.evidenceArguments.map((e) => (e.id === saved.id ? saved : e))
            : [saved, ...prev.evidenceArguments],
          activityLog: recordActivity
            ? appendActivity(
                prev.activityLog,
                options?.activityLabel ||
                  (isEdit ? 'Updated evidence argument' : 'Saved evidence argument'),
                'Evidence',
                saved.title || saved.claim
              )
            : prev.activityLog,
        }),
        immediate
      );
      return saved;
    },
    [persist]
  );

  const deleteEvidenceArgument = useCallback(
    (argId: string) => {
      persist((prev) => {
        const target = prev.evidenceArguments.find((e) => e.id === argId);
        return {
          ...prev,
          evidenceArguments: prev.evidenceArguments.filter((e) => e.id !== argId),
          activityLog: target
            ? appendActivity(
                prev.activityLog,
                'Deleted evidence argument',
                'Evidence',
                target.title || target.claim
              )
            : prev.activityLog,
        };
      });
    },
    [persist]
  );

  // Research Questions
  const saveResearchQuestion: ResearchContextValue['saveResearchQuestion'] = useCallback(
    (input, options) => {
      const now = new Date().toISOString();
      const isEdit = Boolean(input.id);
      const existing = input.id
        ? workspaceRef.current.researchQuestions.find((q) => q.id === input.id)
        : undefined;
      const saved: ResearchQuestionDraft = {
        ...input,
        id: input.id || generateId('rq'),
        createdAt: existing?.createdAt || now,
        updatedAt: now,
      };
      const recordActivity = options?.recordActivity !== false;
      const immediate = options?.deferPersist !== true;
      persist(
        (prev) => ({
          ...prev,
          researchQuestions: isEdit
            ? prev.researchQuestions.map((q) => (q.id === saved.id ? saved : q))
            : [saved, ...prev.researchQuestions],
          activityLog: recordActivity
            ? appendActivity(
                prev.activityLog,
                options?.activityLabel ||
                  (isEdit ? 'Updated research question' : 'Saved research question'),
                'Question',
                saved.finalQuestion || saved.revisedQuestion || saved.firstQuestion || saved.broadTopic
              )
            : prev.activityLog,
        }),
        immediate
      );
      return saved;
    },
    [persist]
  );

  const deleteResearchQuestion = useCallback(
    (draftId: string) => {
      persist((prev) => {
        const target = prev.researchQuestions.find((q) => q.id === draftId);
        return {
          ...prev,
          researchQuestions: prev.researchQuestions.filter((q) => q.id !== draftId),
          activityLog: target
            ? appendActivity(
                prev.activityLog,
                'Deleted research question',
                'Question',
                target.finalQuestion || target.broadTopic
              )
            : prev.activityLog,
        };
      });
    },
    [persist]
  );

  // Citations
  const saveCitation: ResearchContextValue['saveCitation'] = useCallback(
    (input, options) => {
      const now = new Date().toISOString();
      const isEdit = Boolean(input.id);
      const existing = input.id
        ? workspaceRef.current.citations.find((c) => c.id === input.id)
        : undefined;
      const saved: CitationRecord = {
        ...input,
        id: input.id || generateId('cit'),
        createdAt: existing?.createdAt || now,
        updatedAt: now,
      };
      const recordActivity = options?.recordActivity !== false;
      const immediate = options?.deferPersist !== true;
      persist(
        (prev) => ({
          ...prev,
          citations: isEdit
            ? prev.citations.map((c) => (c.id === saved.id ? saved : c))
            : [saved, ...prev.citations],
          activityLog: recordActivity
            ? appendActivity(
                prev.activityLog,
                options?.activityLabel || (isEdit ? 'Updated citation' : 'Added citation'),
                'Citation',
                saved.title
              )
            : prev.activityLog,
        }),
        immediate
      );
      return saved;
    },
    [persist]
  );

  const deleteCitation = useCallback(
    (citationId: string) => {
      persist((prev) => {
        const target = prev.citations.find((c) => c.id === citationId);
        return {
          ...prev,
          citations: prev.citations.filter((c) => c.id !== citationId),
          activityLog: target
            ? appendActivity(prev.activityLog, 'Deleted citation', 'Citation', target.title)
            : prev.activityLog,
        };
      });
    },
    [persist]
  );

  // Report Draft Overrides
  const saveReportOverrides = useCallback(
    (
      projectId: string,
      overrides: ReportDraftOverrides,
      options?: { deferPersist?: boolean }
    ) => {
      const immediate = options?.deferPersist !== true;
      persist(
        (prev) => ({
          ...prev,
          reportOverridesByProject: {
            ...prev.reportOverridesByProject,
            [projectId]: overrides,
          },
        }),
        immediate
      );
    },
    [persist]
  );

  const resetReportOverrides = useCallback(
    (projectId: string) => {
      persist((prev) => {
        const nextOverrides = { ...prev.reportOverridesByProject };
        delete nextOverrides[projectId];
        const proj = prev.projects.find((p) => p.id === projectId);
        return {
          ...prev,
          reportOverridesByProject: nextOverrides,
          activityLog: proj
            ? appendActivity(prev.activityLog, 'Reset report draft overrides', 'Report', proj.title)
            : prev.activityLog,
        };
      });
    },
    [persist]
  );

  // Learning Hub
  const recordLessonCompletion = useCallback(
    (result: LessonQuizResult) => {
      persist((prev) => ({
        ...prev,
        lessonProgress: {
          ...prev.lessonProgress,
          [result.lessonId]: result,
        },
        activityLog: appendActivity(
          prev.activityLog,
          `Completed quiz (${result.score}/${result.totalQuestions})`,
          'Learning',
          result.lessonId
        ),
      }));
    },
    [persist]
  );

  const hasDemoLoaded = workspace.projects.some(
    (p) => p.id === DEMO_PROJECT_ID || p.isIllustrativeDemo
  );

  const loadIllustrativeDemo = useCallback(() => {
    const demo = createIllustrativeDemoData();
    persist((prev) => {
      const mergeUnique = <T extends { id: string }>(existing: T[], incoming: T[] = []): T[] => {
        const existingIds = new Set(existing.map((x) => x.id));
        return [...incoming.filter((x) => !existingIds.has(x.id)), ...existing];
      };
      return {
        ...prev,
        projects: mergeUnique(prev.projects, demo.projects),
        claims: mergeUnique(prev.claims, demo.claims),
        sourceEvaluations: mergeUnique(prev.sourceEvaluations, demo.sourceEvaluations),
        evidenceArguments: mergeUnique(prev.evidenceArguments, demo.evidenceArguments),
        researchQuestions: mergeUnique(prev.researchQuestions, demo.researchQuestions),
        citations: mergeUnique(prev.citations, demo.citations),
        activityLog: appendActivity(
          prev.activityLog,
          'Loaded illustrative example project',
          'Project',
          'Evening Screen Light Walkthrough'
        ),
      };
    });
    showToast('Illustrative example project loaded (marked clearly as sample data).', 'info');
  }, [persist, showToast]);

  const removeIllustrativeDemo = useCallback(() => {
    persist((prev) => {
      const nextOverrides = { ...prev.reportOverridesByProject };
      delete nextOverrides[DEMO_PROJECT_ID];
      return {
        ...prev,
        projects: prev.projects.filter((p) => !p.isIllustrativeDemo && p.id !== DEMO_PROJECT_ID),
        claims: prev.claims.filter((c) => !c.isIllustrativeDemo),
        sourceEvaluations: prev.sourceEvaluations.filter((s) => !s.isIllustrativeDemo),
        evidenceArguments: prev.evidenceArguments.filter((e) => !e.isIllustrativeDemo),
        researchQuestions: prev.researchQuestions.filter((q) => !q.isIllustrativeDemo),
        citations: prev.citations.filter((c) => !c.isIllustrativeDemo),
        reportOverridesByProject: nextOverrides,
        activityLog: appendActivity(
          prev.activityLog,
          'Removed illustrative example project',
          'Project',
          'Demo cleanup'
        ),
      };
    });
    showToast('Illustrative example project removed.', 'info');
  }, [persist, showToast]);

  const importWorkspace = useCallback(
    (incoming: WorkspaceState, mode: 'replace' | 'merge', options?: ImportOptions) => {
      if (mode === 'replace') {
        persist(() => ({
          ...incoming,
          reportOverridesByProject: incoming.reportOverridesByProject || {},
          activityLog: appendActivity(
            incoming.activityLog || [],
            'Restored workspace from JSON backup',
            'Project',
            `${incoming.projects.length} project(s)`
          ),
        }));
        return;
      }

      const strategy = options?.duplicateStrategy || 'skip-duplicates';

      persist((prev) => {
        const dupReport = analyzeImportDuplicates(prev, incoming);

        if (strategy === 'skip-duplicates') {
          const remapProject = (pid?: string) =>
            pid ? dupReport.projectRemapByIncomingId[pid] || pid : undefined;

          const newProjects = incoming.projects.filter(
            (p) => !dupReport.matchedIncomingIds.projects.has(p.id)
          );
          const newClaims = incoming.claims
            .filter((c) => !dupReport.matchedIncomingIds.claims.has(c.id))
            .map((c) => ({ ...c, projectId: remapProject(c.projectId) }));
          const newSources = incoming.sourceEvaluations
            .filter((s) => !dupReport.matchedIncomingIds.sourceEvaluations.has(s.id))
            .map((s) => ({ ...s, projectId: remapProject(s.projectId) }));
          const newEvidence = incoming.evidenceArguments
            .filter((e) => !dupReport.matchedIncomingIds.evidenceArguments.has(e.id))
            .map((e) => ({ ...e, projectId: remapProject(e.projectId) }));
          const newQuestions = incoming.researchQuestions
            .filter((q) => !dupReport.matchedIncomingIds.researchQuestions.has(q.id))
            .map((q) => ({ ...q, projectId: remapProject(q.projectId) }));
          const newCitations = incoming.citations
            .filter((c) => !dupReport.matchedIncomingIds.citations.has(c.id))
            .map((c) => ({ ...c, projectId: remapProject(c.projectId) }));

          const mergedLessonProgress = { ...prev.lessonProgress };
          for (const [lessonId, res] of Object.entries(incoming.lessonProgress || {})) {
            if (!mergedLessonProgress[lessonId]) {
              mergedLessonProgress[lessonId] = res;
            }
          }

          const mergedOverrides = { ...(prev.reportOverridesByProject || {}) };
          for (const [pid, ov] of Object.entries(incoming.reportOverridesByProject || {})) {
            const targetPid = remapProject(pid) || pid;
            if (!mergedOverrides[targetPid]) {
              mergedOverrides[targetPid] = ov;
            }
          }

          const addedCount =
            newProjects.length +
            newClaims.length +
            newSources.length +
            newEvidence.length +
            newQuestions.length +
            newCitations.length;

          return {
            version: 1,
            projects: [...prev.projects, ...newProjects],
            claims: [...prev.claims, ...newClaims],
            sourceEvaluations: [...prev.sourceEvaluations, ...newSources],
            evidenceArguments: [...prev.evidenceArguments, ...newEvidence],
            researchQuestions: [...prev.researchQuestions, ...newQuestions],
            citations: [...prev.citations, ...newCitations],
            lessonProgress: mergedLessonProgress,
            reportOverridesByProject: mergedOverrides,
            activityLog: appendActivity(
              prev.activityLog,
              `Merged JSON backup (${addedCount} new, ${dupReport.totalMatchedCount} duplicate(s) skipped)`,
              'Project',
              `${newProjects.length} new project(s)`
            ),
          };
        }

        // 'keep-both': Keep all existing items untouched; re-ID any incoming item whose ID collides
        const keepAllWithSafeIds = <T extends { id: string }>(
          curr: T[],
          next: T[],
          prefix: string
        ): { items: T[]; idMap: Record<string, string> } => {
          const usedIds = new Set(curr.map((x) => x.id));
          const idMap: Record<string, string> = {};
          const appended: T[] = [];
          for (const item of next) {
            let finalId = item.id;
            if (usedIds.has(finalId)) {
              do {
                finalId = generateId(prefix);
              } while (usedIds.has(finalId));
            }
            usedIds.add(finalId);
            idMap[item.id] = finalId;
            appended.push(finalId === item.id ? item : { ...item, id: finalId });
          }
          return { items: [...curr, ...appended], idMap };
        };

        const mergedProjects = keepAllWithSafeIds(prev.projects, incoming.projects, 'proj');
        const remapId = (pid?: string) => (pid ? mergedProjects.idMap[pid] || pid : undefined);

        const mergedClaims = keepAllWithSafeIds(
          prev.claims,
          incoming.claims.map((c) => ({ ...c, projectId: remapId(c.projectId) })),
          'claim'
        );
        const mergedSources = keepAllWithSafeIds(
          prev.sourceEvaluations,
          incoming.sourceEvaluations.map((s) => ({ ...s, projectId: remapId(s.projectId) })),
          'src'
        );
        const mergedEvidence = keepAllWithSafeIds(
          prev.evidenceArguments,
          incoming.evidenceArguments.map((e) => ({ ...e, projectId: remapId(e.projectId) })),
          'evd'
        );
        const mergedQuestions = keepAllWithSafeIds(
          prev.researchQuestions,
          incoming.researchQuestions.map((q) => ({ ...q, projectId: remapId(q.projectId) })),
          'rq'
        );
        const mergedCitations = keepAllWithSafeIds(
          prev.citations,
          incoming.citations.map((c) => ({ ...c, projectId: remapId(c.projectId) })),
          'cit'
        );

        const mergedLessonProgress = { ...prev.lessonProgress };
        for (const [lessonId, res] of Object.entries(incoming.lessonProgress || {})) {
          if (!mergedLessonProgress[lessonId]) {
            mergedLessonProgress[lessonId] = res;
          }
        }

        const mergedOverrides = { ...(prev.reportOverridesByProject || {}) };
        for (const [pid, ov] of Object.entries(incoming.reportOverridesByProject || {})) {
          const targetPid = remapId(pid) || pid;
          if (!mergedOverrides[targetPid]) {
            mergedOverrides[targetPid] = ov;
          }
        }

        return {
          version: 1,
          projects: mergedProjects.items,
          claims: mergedClaims.items,
          sourceEvaluations: mergedSources.items,
          evidenceArguments: mergedEvidence.items,
          researchQuestions: mergedQuestions.items,
          citations: mergedCitations.items,
          lessonProgress: mergedLessonProgress,
          reportOverridesByProject: mergedOverrides,
          activityLog: appendActivity(
            prev.activityLog,
            'Merged JSON backup (kept all records)',
            'Project',
            `${incoming.projects.length} imported project(s)`
          ),
        };
      });
    },
    [persist]
  );

  const resetEntireWorkspace = useCallback(() => {
    persist(() => createEmptyWorkspace());
  }, [persist]);

  const logReportExport = useCallback(
    (projectTitle: string, format: string) => {
      persist((prev) => ({
        ...prev,
        activityLog: appendActivity(
          prev.activityLog,
          `Exported ${format} report`,
          'Report',
          projectTitle
        ),
      }));
    },
    [persist]
  );

  return (
    <ResearchContext.Provider
      value={{
        workspace,
        storageWarning,
        currentPage,
        activeReportProjectId,
        theme,
        toast,
        confirmState,
        hasDemoLoaded,
        navigateTo,
        setActiveReportProjectRoute,
        toggleTheme,
        showToast,
        dismissToast,
        requestConfirm,
        closeConfirm,
        flushPendingSaves,
        recordUserActivity,
        saveProject,
        deleteProject,
        saveClaim,
        deleteClaim,
        saveSourceEvaluation,
        deleteSourceEvaluation,
        saveEvidenceArgument,
        deleteEvidenceArgument,
        saveResearchQuestion,
        deleteResearchQuestion,
        saveCitation,
        deleteCitation,
        saveReportOverrides,
        resetReportOverrides,
        recordLessonCompletion,
        loadIllustrativeDemo,
        removeIllustrativeDemo,
        importWorkspace,
        resetEntireWorkspace,
        logReportExport,
      }}
    >
      {children}
    </ResearchContext.Provider>
  );
};

export function useResearch(): ResearchContextValue {
  const ctx = useContext(ResearchContext);
  if (!ctx) {
    throw new Error('useResearch must be used inside ResearchProvider');
  }
  return ctx;
}
