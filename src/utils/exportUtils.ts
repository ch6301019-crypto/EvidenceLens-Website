import { calculateSourceRubric } from '../data/rubricCriteria';
import {
  CitationRecord,
  ClaimInvestigation,
  EvidenceArgument,
  ReportDraftOverrides,
  ResearchProject,
  ResearchQuestionDraft,
  SourceEvaluation,
} from '../types/research';
import { formatApaCitation } from './citationFormatter';

const FORMULA_PREFIX_RE = /^(?:[=+\-@\t\r]| +[=+\-@])/;

export function escapeCsvCell(value: string | number | boolean | undefined | null): string {
  const raw = value === undefined || value === null ? '' : String(value);
  const needsNeutralization = FORMULA_PREFIX_RE.test(raw);
  const safe = needsNeutralization ? `'${raw}` : raw;
  if (needsNeutralization || /[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildCsv(headers: string[], rows: Array<Array<string | number | boolean | undefined | null>>): string {
  const headerLine = headers.map(escapeCsvCell).join(',');
  const dataLines = rows.map((row) => row.map(escapeCsvCell).join(','));
  return [headerLine, ...dataLines].join('\r\n');
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function slugifyFilename(input: string, fallback = 'evidencelens-export'): string {
  const clean = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
  return clean || fallback;
}

export function exportSourceEvaluationsCsv(evaluations: SourceEvaluation[]): string {
  const headers = [
    'ID',
    'Title',
    'Author',
    'Publisher/Journal',
    'Publication Date',
    'Source Type',
    'URL',
    'Total Points',
    'Max Assessable Points',
    'Assessable Criteria',
    'Percentage (%)',
    'Strengths',
    'Limitations',
    'Updated At',
  ];

  const rows = evaluations.map((ev) => {
    const rubric = calculateSourceRubric(ev.responses);
    return [
      ev.id,
      ev.title,
      ev.author,
      ev.publisher,
      ev.publicationDate,
      ev.sourceType,
      ev.url,
      rubric.totalPoints,
      rubric.maxAssessablePoints,
      rubric.assessableCount,
      rubric.percentage !== null ? rubric.percentage : 'N/A',
      ev.strengths,
      ev.limitations,
      ev.updatedAt,
    ];
  });

  return buildCsv(headers, rows);
}

export function exportCitationsCsv(citations: CitationRecord[]): string {
  const headers = [
    'ID',
    'Title',
    'Authors',
    'Year',
    'Journal/Publisher',
    'Source Type',
    'DOI',
    'URL',
    'Access Date',
    'Formatted APA (User-Entered)',
    'Complete Metadata',
    'Notes',
  ];

  const rows = citations.map((c) => {
    const apa = formatApaCitation(c);
    return [
      c.id,
      c.title,
      c.authors,
      c.year,
      c.publisherOrJournal,
      c.sourceType,
      c.doi,
      c.url,
      c.accessDate,
      apa.formatted,
      apa.isComplete ? 'Yes' : `Missing: ${apa.missingFields.join('; ')}`,
      c.notes,
    ];
  });

  return buildCsv(headers, rows);
}

export function exportProjectsCsv(
  projects: ResearchProject[],
  countsByProject: Record<
    string,
    { claims: number; sources: number; evidence: number; questions: number; citations: number }
  >
): string {
  const headers = [
    'Project ID',
    'Title',
    'Scientific Field',
    'Status',
    'Topic',
    'Research Question',
    'Linked Claims',
    'Linked Sources',
    'Linked Evidence Args',
    'Linked Questions',
    'Linked Citations',
    'Updated At',
  ];

  const rows = projects.map((p) => {
    const c = countsByProject[p.id] || {
      claims: 0,
      sources: 0,
      evidence: 0,
      questions: 0,
      citations: 0,
    };
    return [
      p.id,
      p.title,
      p.scientificField,
      p.status,
      p.topic,
      p.researchQuestion,
      c.claims,
      c.sources,
      c.evidence,
      c.questions,
      c.citations,
      p.updatedAt,
    ];
  });

  return buildCsv(headers, rows);
}

export function exportEvidenceArgumentsCsv(args: EvidenceArgument[]): string {
  const headers = [
    'Argument ID',
    'Argument Title',
    'Claim',
    'Stance',
    'Evidence Type',
    'Description',
    'Source Title',
    'Source Link',
    'Observations',
    'Notes',
  ];

  const rows: Array<Array<string>> = [];
  for (const arg of args) {
    for (const s of arg.supportingEntries) {
      rows.push([
        arg.id,
        arg.title,
        arg.claim,
        'Supporting',
        s.evidenceType,
        s.description,
        s.sourceTitle,
        s.sourceLink,
        s.observations,
        s.notes,
      ]);
    }
    for (const o of arg.opposingEntries) {
      rows.push([
        arg.id,
        arg.title,
        arg.claim,
        'Opposing',
        o.evidenceType,
        o.description,
        o.sourceTitle,
        o.sourceLink,
        o.observations,
        o.notes,
      ]);
    }
    if (arg.supportingEntries.length === 0 && arg.opposingEntries.length === 0) {
      rows.push([arg.id, arg.title, arg.claim, 'None added', '', '', '', '', '', '']);
    }
  }

  return buildCsv(headers, rows);
}

export interface CompiledReportData {
  project: ResearchProject;
  claims: ClaimInvestigation[];
  sources: SourceEvaluation[];
  evidenceArgs: EvidenceArgument[];
  questions: ResearchQuestionDraft[];
  citations: CitationRecord[];
  sections: {
    title: string;
    background: string;
    researchQuestion: string;
    objective: string;
    methodology: string;
    sourcesEvaluated: string[];
    supportingEvidence: string[];
    opposingEvidence: string[];
    analysis: string;
    limitations: string;
    unansweredQuestions: string;
    conclusion: string;
    references: string[];
  };
  incompleteSections: string[];
}

export function compileProjectReport(
  project: ResearchProject,
  linked: {
    claims: ClaimInvestigation[];
    sources: SourceEvaluation[];
    evidenceArgs: EvidenceArgument[];
    questions: ResearchQuestionDraft[];
    citations: CitationRecord[];
  },
  overrides: ReportDraftOverrides = {}
): CompiledReportData {
  const incompleteSections: string[] = [];

  const background = (
    overrides.background ??
    [project.topic ? `Topic: ${project.topic}` : '', project.description || '']
      .filter(Boolean)
      .join('\n\n')
  ).trim();
  if (!background) incompleteSections.push('2. Research Background');

  const researchQuestion = (
    project.researchQuestion ||
    linked.questions[0]?.finalQuestion ||
    linked.questions[0]?.revisedQuestion ||
    linked.questions[0]?.firstQuestion ||
    ''
  ).trim();
  if (!researchQuestion) incompleteSections.push('3. Research Question');

  const objective = (
    overrides.objective ??
    (linked.claims.length > 0
      ? linked.claims.map((c) => c.motivation).filter(Boolean).join('\n')
      : '')
  ).trim();
  if (!objective) incompleteSections.push('4. Research Objective');

  const methodology = (
    overrides.methodology ??
    linked.questions
      .map((q) =>
        [
          q.possibleMethod ? `Method: ${q.possibleMethod}` : '',
          q.subjectOrPopulation ? `Subject/Population: ${q.subjectOrPopulation}` : '',
          q.variablesOrConcepts ? `Variables: ${q.variablesOrConcepts}` : '',
          q.availableResources ? `Resources: ${q.availableResources}` : '',
        ]
          .filter(Boolean)
          .join(' | ')
      )
      .filter(Boolean)
      .join('\n')
  ).trim();
  if (!methodology) incompleteSections.push('5. Methodology or Investigation Approach');

  const sourcesEvaluated = linked.sources.map((s) => {
    const r = calculateSourceRubric(s.responses);
    const pct = r.percentage !== null ? `${r.percentage}% (${r.totalPoints}/${r.maxAssessablePoints} across ${r.assessableCount} assessable criteria)` : 'Unscored';
    return `${s.title} (${s.sourceType}) — Author: ${s.author || 'Unspecified'}; Publisher: ${s.publisher || 'Unspecified'}; Educational checklist tally: ${pct}`;
  });
  if (sourcesEvaluated.length === 0) incompleteSections.push('6. Sources Evaluated');

  const supportingEvidence: string[] = [];
  for (const c of linked.claims) {
    for (const item of c.supportingEvidence) {
      supportingEvidence.push(`[From Claim Checker] ${item}`);
    }
  }
  for (const arg of linked.evidenceArgs) {
    for (const entry of arg.supportingEntries) {
      supportingEvidence.push(
        `[${entry.evidenceType}] ${entry.description}${entry.sourceTitle ? ` (Source: ${entry.sourceTitle})` : ''}`
      );
    }
  }
  if (supportingEvidence.length === 0) incompleteSections.push('7. Supporting Evidence');

  const opposingEvidence: string[] = [];
  for (const c of linked.claims) {
    for (const item of c.opposingEvidence) {
      opposingEvidence.push(`[From Claim Checker] ${item}`);
    }
  }
  for (const arg of linked.evidenceArgs) {
    for (const entry of arg.opposingEntries) {
      opposingEvidence.push(
        `[${entry.evidenceType}] ${entry.description}${entry.sourceTitle ? ` (Source: ${entry.sourceTitle})` : ''}`
      );
    }
  }
  if (opposingEvidence.length === 0) incompleteSections.push('8. Opposing Evidence');

  const analysis = (
    overrides.analysis ??
    [
      ...linked.evidenceArgs.map((a) => a.reasoning).filter(Boolean),
      project.researchNotes ? `Research Notes:\n${project.researchNotes}` : '',
    ]
      .filter(Boolean)
      .join('\n\n')
  ).trim();
  if (!analysis) incompleteSections.push('9. Analysis');

  const limitations = (
    overrides.limitations ??
    [
      ...linked.claims.map((c) => c.limitations).filter(Boolean),
      ...linked.sources.map((s) => (s.limitations ? `${s.title}: ${s.limitations}` : '')).filter(Boolean),
      ...linked.evidenceArgs.map((a) => a.limitations).filter(Boolean),
    ].join('\n\n')
  ).trim();
  if (!limitations) incompleteSections.push('10. Limitations');

  const unansweredQuestions = (
    overrides.unansweredQuestions ??
    [
      ...linked.claims.flatMap((c) => c.missingInformation),
      ...linked.evidenceArgs.map((a) => a.unansweredQuestions).filter(Boolean),
    ].join('\n')
  ).trim();
  if (!unansweredQuestions) incompleteSections.push('11. Unanswered Questions');

  const conclusion = (overrides.conclusion ?? '').trim();
  if (!conclusion) incompleteSections.push('12. Conclusion');

  const references = linked.citations.map((c) => {
    const apa = formatApaCitation(c);
    return apa.isComplete
      ? apa.formatted
      : `${apa.formatted} [Incomplete citation — missing: ${apa.missingFields.join(', ')}]`;
  });
  if (references.length === 0) incompleteSections.push('13. References');

  return {
    project,
    claims: linked.claims,
    sources: linked.sources,
    evidenceArgs: linked.evidenceArgs,
    questions: linked.questions,
    citations: linked.citations,
    sections: {
      title: project.title,
      background,
      researchQuestion,
      objective,
      methodology,
      sourcesEvaluated,
      supportingEvidence,
      opposingEvidence,
      analysis,
      limitations,
      unansweredQuestions,
      conclusion,
      references,
    },
    incompleteSections,
  };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildReportMarkdown(report: CompiledReportData): string {
  const s = report.sections;
  const missingNotice = '_Incomplete — no user data entered for this section yet._';
  const lines = [
    `# ${s.title}`,
    '',
    `**Scientific Field:** ${report.project.scientificField}  `,
    `**Project Status:** ${report.project.status}  `,
    `**Generated With:** EvidenceLens (Student Research-Literacy Workspace)`,
    '',
    '> **Scientific Integrity Notice:** This draft report compiles user-entered notes and educational checklists. It is not peer-reviewed or publication-ready, and source details have not been independently verified.',
    '',
    '## 1. Project Title',
    s.title,
    '',
    '## 2. Research Background',
    s.background || missingNotice,
    '',
    '## 3. Research Question',
    s.researchQuestion || missingNotice,
    '',
    '## 4. Research Objective',
    s.objective || missingNotice,
    '',
    '## 5. Methodology or Investigation Approach',
    s.methodology || missingNotice,
    '',
    '## 6. Sources Evaluated',
    s.sourcesEvaluated.length > 0 ? s.sourcesEvaluated.map((x) => `- ${x}`).join('\n') : missingNotice,
    '',
    '## 7. Supporting Evidence',
    s.supportingEvidence.length > 0
      ? s.supportingEvidence.map((x) => `- ${x}`).join('\n')
      : missingNotice,
    '',
    '## 8. Opposing Evidence',
    s.opposingEvidence.length > 0
      ? s.opposingEvidence.map((x) => `- ${x}`).join('\n')
      : missingNotice,
    '',
    '## 9. Analysis',
    s.analysis || missingNotice,
    '',
    '## 10. Limitations',
    s.limitations || missingNotice,
    '',
    '## 11. Unanswered Questions',
    s.unansweredQuestions || missingNotice,
    '',
    '## 12. Conclusion',
    s.conclusion || missingNotice,
    '',
    '## 13. References',
    s.references.length > 0 ? s.references.map((r, i) => `${i + 1}. ${r}`).join('\n') : missingNotice,
    '',
  ];
  return lines.join('\n');
}

export function buildReportHtml(report: CompiledReportData): string {
  const s = report.sections;
  const emptyBlock =
    '<p class="incomplete">Incomplete — no user data entered for this section yet.</p>';

  const renderPara = (txt: string) =>
    txt ? `<p>${escapeHtml(txt).replace(/\n/g, '<br />')}</p>` : emptyBlock;

  const renderList = (items: string[]) =>
    items.length > 0
      ? `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`
      : emptyBlock;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(s.title)} — EvidenceLens Research Report</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #243B53; background: #F7FAFC; margin: 0; padding: 32px 16px; line-height: 1.65; }
    main { max-width: 820px; margin: 0 auto; background: #FFFFFF; padding: 40px; border: 1px solid #D9E2EC; border-radius: 12px; }
    h1 { color: #102A43; margin-top: 0; font-size: 1.85rem; }
    h2 { color: #102A43; border-bottom: 1px solid #E2E8F0; padding-bottom: 6px; margin-top: 28px; font-size: 1.15rem; }
    .meta { color: #627D98; font-size: 0.9rem; margin-bottom: 16px; }
    .notice { background: #F0FDFA; border: 1px solid #99F6E4; color: #134E4A; padding: 12px 16px; border-radius: 8px; font-size: 0.9rem; margin-bottom: 24px; }
    .incomplete { color: #627D98; font-style: italic; }
    ul { padding-left: 20px; }
    li { margin-bottom: 8px; }
  </style>
</head>
<body>
  <main>
    <h1>${escapeHtml(s.title)}</h1>
    <div class="meta">Field: ${escapeHtml(report.project.scientificField)} · Status: ${escapeHtml(report.project.status)} · Exported from EvidenceLens</div>
    <div class="notice"><strong>Scientific Integrity Notice:</strong> This report compiles student-entered notes and checklist evaluations. It is not peer-reviewed or publication-ready, and source details have not been independently verified.</div>
    <h2>1. Project Title</h2>
    ${renderPara(s.title)}
    <h2>2. Research Background</h2>
    ${renderPara(s.background)}
    <h2>3. Research Question</h2>
    ${renderPara(s.researchQuestion)}
    <h2>4. Research Objective</h2>
    ${renderPara(s.objective)}
    <h2>5. Methodology or Investigation Approach</h2>
    ${renderPara(s.methodology)}
    <h2>6. Sources Evaluated</h2>
    ${renderList(s.sourcesEvaluated)}
    <h2>7. Supporting Evidence</h2>
    ${renderList(s.supportingEvidence)}
    <h2>8. Opposing Evidence</h2>
    ${renderList(s.opposingEvidence)}
    <h2>9. Analysis</h2>
    ${renderPara(s.analysis)}
    <h2>10. Limitations</h2>
    ${renderPara(s.limitations)}
    <h2>11. Unanswered Questions</h2>
    ${renderPara(s.unansweredQuestions)}
    <h2>12. Conclusion</h2>
    ${renderPara(s.conclusion)}
    <h2>13. References</h2>
    ${renderList(s.references)}
  </main>
</body>
</html>`;
}
