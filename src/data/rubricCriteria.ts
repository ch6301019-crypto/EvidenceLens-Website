import { CriterionRating, SourceEvaluation } from '../types/research';

export interface RubricCriterion {
  id: string;
  sectionCode: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';
  sectionTitle: string;
  question: string;
  guidance: string;
}

export const RUBRIC_SECTIONS: Array<{
  code: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';
  title: string;
  description: string;
}> = [
  { code: 'A', title: 'Authorship', description: 'Who wrote the material and what relevant qualifications or affiliations are stated?' },
  { code: 'B', title: 'Publication', description: 'Who published the work and is there an editorial or peer-review standard?' },
  { code: 'C', title: 'Date', description: 'Is the publication date visible and appropriate for the scientific topic?' },
  { code: 'D', title: 'Evidence', description: 'Are claims supported by observable data, clear reasoning, and cited facts?' },
  { code: 'E', title: 'Methodology', description: 'Does the source explain how data were collected, sampled, and analyzed?' },
  { code: 'F', title: 'References', description: 'Can readers trace original data or primary research back to its source?' },
  { code: 'G', title: 'Conflicts of Interest', description: 'Are funding sources, sponsorships, or potential biases disclosed?' },
  { code: 'H', title: 'Reproducibility', description: 'Is enough detail provided for independent researchers to understand or repeat the work?' },
];

export const RUBRIC_CRITERIA: RubricCriterion[] = [
  {
    id: 'authorship_identified',
    sectionCode: 'A',
    sectionTitle: 'Authorship',
    question: 'Is the author or authoring team clearly identified?',
    guidance: 'Look for named individuals or an accountable scientific body rather than anonymous posts.',
  },
  {
    id: 'authorship_expertise',
    sectionCode: 'A',
    sectionTitle: 'Authorship',
    question: 'Is relevant scientific or subject expertise provided?',
    guidance: 'Check credentials, academic background, or documented experience in the subject.',
  },
  {
    id: 'authorship_affiliation',
    sectionCode: 'A',
    sectionTitle: 'Authorship',
    question: 'Is the author affiliated with an identifiable institution or organisation?',
    guidance: 'Universities, research institutes, hospitals, or government agencies add accountability.',
  },
  {
    id: 'publication_publisher',
    sectionCode: 'B',
    sectionTitle: 'Publication',
    question: 'Is the publisher or journal clearly identifiable?',
    guidance: 'Verify who hosts or publishes the content and whether contact/editorial details exist.',
  },
  {
    id: 'publication_review',
    sectionCode: 'B',
    sectionTitle: 'Publication',
    question: 'Is there an editorial or peer-review process explained?',
    guidance: 'Peer-reviewed journals and established scientific agencies describe review standards.',
  },
  {
    id: 'date_stated',
    sectionCode: 'C',
    sectionTitle: 'Date',
    question: 'Is a clear publication or last-updated date provided?',
    guidance: 'Undated science articles make it difficult to tell whether findings are outdated.',
  },
  {
    id: 'date_current',
    sectionCode: 'C',
    sectionTitle: 'Date',
    question: 'Is the material sufficiently current for this specific topic?',
    guidance: 'Fast-moving fields like medicine or AI require recent evidence; foundational physics may remain older.',
  },
  {
    id: 'evidence_provided',
    sectionCode: 'D',
    sectionTitle: 'Evidence',
    question: 'Does the source provide supporting evidence rather than mere assertions?',
    guidance: 'Look for measurements, observations, figures, or clear empirical support.',
  },
  {
    id: 'evidence_data',
    sectionCode: 'D',
    sectionTitle: 'Evidence',
    question: 'Are claims backed by data or traceable references?',
    guidance: 'Numbers and trends should link to tables, datasets, or primary studies.',
  },
  {
    id: 'evidence_conclusions',
    sectionCode: 'D',
    sectionTitle: 'Evidence',
    question: 'Are the conclusions proportionate to the presented evidence?',
    guidance: 'Watch for exaggerated headlines claiming "proof" from small or preliminary observations.',
  },
  {
    id: 'methodology_explained',
    sectionCode: 'E',
    sectionTitle: 'Methodology',
    question: 'Is the research or investigation method clearly explained?',
    guidance: 'Readers should see whether it was an experiment, survey, observational study, or review.',
  },
  {
    id: 'methodology_sample',
    sectionCode: 'E',
    sectionTitle: 'Methodology',
    question: 'Is the sample size, population, or dataset described?',
    guidance: 'Knowing who or what was studied—and how many—is essential for judging generalizability.',
  },
  {
    id: 'methodology_limitations',
    sectionCode: 'E',
    sectionTitle: 'Methodology',
    question: 'Are limitations, uncertainties, or alternative interpretations acknowledged?',
    guidance: 'Strong scientific communication openly states what a study cannot yet prove.',
  },
  {
    id: 'references_cited',
    sectionCode: 'F',
    sectionTitle: 'References',
    question: 'Are original or primary sources cited?',
    guidance: 'Look for formal reference lists, DOIs, or direct links to underlying research.',
  },
  {
    id: 'references_traceable',
    sectionCode: 'F',
    sectionTitle: 'References',
    question: 'Can the cited references actually be traced and checked?',
    guidance: 'Vague phrases like "studies show" without links or citations cannot be traced.',
  },
  {
    id: 'conflicts_funding',
    sectionCode: 'G',
    sectionTitle: 'Conflicts of Interest',
    question: 'Are funding sources or sponsors disclosed?',
    guidance: 'Knowing who paid for the research helps assess potential commercial or ideological influence.',
  },
  {
    id: 'conflicts_explained',
    sectionCode: 'G',
    sectionTitle: 'Conflicts of Interest',
    question: 'Are potential conflicts of interest explained or declared?',
    guidance: 'Authors should state financial, institutional, or personal ties to products being tested.',
  },
  {
    id: 'reproducibility_detail',
    sectionCode: 'H',
    sectionTitle: 'Reproducibility',
    question: 'Is sufficient methodological detail available to understand the procedure?',
    guidance: 'Tools, measurements, conditions, and analysis steps should be clearly documented.',
  },
  {
    id: 'reproducibility_repeat',
    sectionCode: 'H',
    sectionTitle: 'Reproducibility',
    question: 'Could another researcher reasonably understand how the study was conducted?',
    guidance: 'Transparent procedures allow independent teams to test and verify findings.',
  },
];

export interface RubricCalculation {
  totalPoints: number;
  maxAssessablePoints: number;
  assessableCount: number;
  unknownCount: number;
  totalCriteria: number;
  percentage: number | null;
  sectionBreakdown: Array<{
    code: string;
    title: string;
    points: number;
    maxPoints: number;
    assessable: number;
    percentage: number | null;
  }>;
  needsFurtherInvestigation: RubricCriterion[];
  strongCriteria: RubricCriterion[];
  weakCriteria: RubricCriterion[];
}

export function ratingToPoints(rating: CriterionRating): number | null {
  switch (rating) {
    case 'yes':
      return 2;
    case 'partial':
      return 1;
    case 'no':
      return 0;
    case 'unknown':
      return null;
  }
}

export function calculateSourceRubric(
  responses: SourceEvaluation['responses']
): RubricCalculation {
  let totalPoints = 0;
  let assessableCount = 0;
  let unknownCount = 0;

  const needsFurtherInvestigation: RubricCriterion[] = [];
  const strongCriteria: RubricCriterion[] = [];
  const weakCriteria: RubricCriterion[] = [];

  const sectionTotals = new Map<
    string,
    { code: string; title: string; points: number; maxPoints: number; assessable: number }
  >();

  for (const sec of RUBRIC_SECTIONS) {
    sectionTotals.set(sec.code, {
      code: sec.code,
      title: sec.title,
      points: 0,
      maxPoints: 0,
      assessable: 0,
    });
  }

  for (const criterion of RUBRIC_CRITERIA) {
    const resp = responses[criterion.id];
    const rating: CriterionRating = resp ? resp.rating : 'unknown';
    const pts = ratingToPoints(rating);
    const secEntry = sectionTotals.get(criterion.sectionCode)!;

    if (pts === null) {
      unknownCount += 1;
      needsFurtherInvestigation.push(criterion);
    } else {
      totalPoints += pts;
      assessableCount += 1;
      secEntry.points += pts;
      secEntry.maxPoints += 2;
      secEntry.assessable += 1;

      if (rating === 'yes') {
        strongCriteria.push(criterion);
      } else if (rating === 'no') {
        weakCriteria.push(criterion);
        needsFurtherInvestigation.push(criterion);
      } else {
        needsFurtherInvestigation.push(criterion);
      }
    }
  }

  const maxAssessablePoints = assessableCount * 2;
  const percentage =
    assessableCount > 0 ? Math.round((totalPoints / maxAssessablePoints) * 100) : null;

  const sectionBreakdown = Array.from(sectionTotals.values()).map((s) => ({
    ...s,
    percentage: s.assessable > 0 ? Math.round((s.points / s.maxPoints) * 100) : null,
  }));

  return {
    totalPoints,
    maxAssessablePoints,
    assessableCount,
    unknownCount,
    totalCriteria: RUBRIC_CRITERIA.length,
    percentage,
    sectionBreakdown,
    needsFurtherInvestigation,
    strongCriteria,
    weakCriteria,
  };
}
