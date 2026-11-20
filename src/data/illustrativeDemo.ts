import { WorkspaceState } from '../types/research';
import { RUBRIC_CRITERIA } from './rubricCriteria';

export const DEMO_PROJECT_ID = 'demo-project-blue-light';

export function createIllustrativeDemoData(): Partial<WorkspaceState> {
  const now = new Date().toISOString();

  const responses: WorkspaceState['sourceEvaluations'][number]['responses'] = {};
  for (const c of RUBRIC_CRITERIA) {
    if (c.sectionCode === 'A' || c.sectionCode === 'B' || c.sectionCode === 'C') {
      responses[c.id] = {
        criterionId: c.id,
        rating: 'yes',
        explanation:
          'Illustrative educational example — author, institution, and date are clearly stated in this sample walkthrough.',
      };
    } else if (c.sectionCode === 'D' || c.sectionCode === 'E') {
      responses[c.id] = {
        criterionId: c.id,
        rating: 'partial',
        explanation:
          'Illustrative educational example — sample methods are summarized, though long-term follow-up data remain limited.',
      };
    } else if (c.sectionCode === 'G') {
      responses[c.id] = {
        criterionId: c.id,
        rating: 'unknown',
        explanation:
          'Illustrative educational example — funding details were not specified in this sample excerpt.',
      };
    } else {
      responses[c.id] = {
        criterionId: c.id,
        rating: 'yes',
        explanation: 'Illustrative educational example — procedure steps are outlined.',
      };
    }
  }

  return {
    projects: [
      {
        id: DEMO_PROJECT_ID,
        title: '[Illustrative Example] Evening Screen Light & Student Sleep Quality',
        topic: 'Sleep hygiene and blue-wavelength light exposure',
        researchQuestion:
          'Among high school students aged 14–18, how does reducing evening blue-light screen exposure 60 minutes before bed compare with wearing blue-light filtering lenses in observational sleep-diary studies?',
        description:
          'Illustrative educational example — not real research data. Demonstrates how a Class 10 student links a claim, source checklist, evidence argument, question refinement, and citation notes inside one project.',
        scientificField: 'Medicine and Health',
        status: 'Analysing',
        researchNotes:
          'Illustrative educational example — not real research data.\n\nNotice how the student separates correlation (late-night phone use linked to late sleep) from confounding variables (stress, homework deadlines, caffeine).',
        isIllustrativeDemo: true,
        createdAt: now,
        updatedAt: now,
      },
    ],
    claims: [
      {
        id: 'demo-claim-1',
        projectId: DEMO_PROJECT_ID,
        claim:
          '[Illustrative Example] "Wearing blue-light glasses while scrolling on a phone in bed completely prevents sleep disruption."',
        topic: 'Medicine and Health / Sleep',
        encounteredWhere: 'Short-form social media video advertisement (illustrative scenario)',
        motivation:
          'To test whether lenses alone solve late-night sleep problems or whether mental stimulation and bedtime habits also act as confounding variables.',
        supportingEvidence: [
          'Illustrative note: Laboratory studies often examine whether short-wavelength light affects evening melatonin timing.',
        ],
        opposingEvidence: [
          'Illustrative note: Interactive content (videos, messages, homework stress) can delay sleep even if blue wavelengths are filtered.',
        ],
        sourceLinks: [],
        missingInformation: [
          'What exact percentage of blue wavelengths did the advertised glasses filter?',
          'Were participants comparing glasses against turning off screens altogether?',
        ],
        limitations:
          'Illustrative educational example — not real research data. Real studies must be read directly to inspect sample size, control conditions, and conflict-of-interest disclosures.',
        checklist: [
          { id: 'c1', label: 'Break claim into testable parts', completed: true },
          { id: 'c2', label: 'Identify potential confounding variables', completed: true },
          { id: 'c3', label: 'Locate primary peer-reviewed literature', completed: false },
          { id: 'c4', label: 'Check funding / commercial conflicts of interest', completed: false },
        ],
        isIllustrativeDemo: true,
        createdAt: now,
        updatedAt: now,
      },
    ],
    sourceEvaluations: [
      {
        id: 'demo-source-1',
        projectId: DEMO_PROJECT_ID,
        title: '[Illustrative Example] Sample University Health Summary on Evening Screen Habits',
        author: 'Illustrative Author Placeholder (Sample Walkthrough)',
        publisher: 'Illustrative Educational Example — Not a Real Journal',
        publicationDate: '2025-02-01',
        url: '',
        sourceType: 'University publication',
        responses,
        strengths:
          'Illustrative educational example — distinguishes between light wavelengths and behavioral arousal from evening notifications.',
        limitations:
          'Illustrative educational example — not real research data. Funding disclosures were marked "Unable to determine" to demonstrate how unanswered criteria work.',
        isIllustrativeDemo: true,
        createdAt: now,
        updatedAt: now,
      },
    ],
    evidenceArguments: [
      {
        id: 'demo-evidence-1',
        projectId: DEMO_PROJECT_ID,
        title: '[Illustrative Example] Evaluating Blue-Light Glasses vs Screen Curfews',
        claim:
          'Reducing total stimulating screen time before bed addresses more sleep-disrupting factors than relying solely on blue-light filtering lenses.',
        supportingEntries: [
          {
            id: 'demo-ev-s1',
            description:
              'Illustrative educational example: Light exposure is only one pathway; cognitive arousal from social messaging and notifications also delays sleep onset.',
            sourceTitle: '[Illustrative Example] Sleep Hygiene Framework Note',
            sourceLink: '',
            evidenceType: 'Methodological critique',
            observations:
              'Studies comparing lens-only interventions with screen-free wind-down periods help separate light effects from content stimulation.',
            notes: 'Illustrative educational example — not real research data.',
          },
        ],
        opposingEntries: [
          {
            id: 'demo-ev-o1',
            description:
              'Illustrative educational example: For students required to read digital assignments late at night, filtering short-wavelength light may be more practical than zero screen use.',
            sourceTitle: '[Illustrative Example] Practical Feasibility Note',
            sourceLink: '',
            evidenceType: 'Other',
            observations: 'Highlights why practical student context matters when weighing interventions.',
            notes: 'Illustrative educational example — not real research data.',
          },
        ],
        reasoning:
          'Illustrative educational example — not real research data. Comparing both entries shows why a balanced conclusion notes both potential optical effects and behavioral confounding variables.',
        limitations:
          'This sample walkthrough contains no real experimental measurements and is provided solely to demonstrate EvidenceLens structure.',
        unansweredQuestions:
          'What do randomized controlled trials with objective sleep tracking report for adolescents specifically?',
        isIllustrativeDemo: true,
        createdAt: now,
        updatedAt: now,
      },
    ],
    researchQuestions: [
      {
        id: 'demo-rq-1',
        projectId: DEMO_PROJECT_ID,
        broadTopic: 'Screen time and teenager sleep',
        scientificField: 'Medicine and Health',
        subjectOrPopulation: 'High school students aged 14–18',
        variablesOrConcepts: 'Evening blue-light filter glasses vs screen-free pre-sleep routine; sleep onset latency',
        geographicScope: 'Secondary school students (literature synthesis)',
        timePeriod: 'Recent 5-year peer-reviewed literature',
        availableResources: 'School library access, open-access academic abstracts, EvidenceLens checklists',
        possibleMethod: 'Literature review',
        firstQuestion: 'Are screens bad for sleep?',
        revisedQuestion: 'Do blue-light glasses help high school students sleep better?',
        finalQuestion:
          'In published literature on adolescents aged 14–18, how does wearing blue-light filtering lenses before bed compare with reducing interactive screen use in affecting sleep onset latency?',
        selfEvaluationNotes:
          'Illustrative educational example — not real research data. Notice how adding population, comparison, and measurable outcome narrows the question.',
        isIllustrativeDemo: true,
        createdAt: now,
        updatedAt: now,
      },
    ],
    citations: [
      {
        id: 'demo-cit-1',
        projectId: DEMO_PROJECT_ID,
        title: '[Illustrative Example] Sample Sleep Literacy Guide (Placeholder Entry)',
        authors: 'Illustrative Example Entry',
        year: '2025',
        publisherOrJournal: 'EvidenceLens Illustrative Walkthrough (Not a Real Publication)',
        doi: '',
        url: '',
        sourceType: 'Educational website',
        accessDate: now.slice(0, 10),
        notes: 'Illustrative educational example — not real research data. Replace with your own verified references.',
        isIllustrativeDemo: true,
        createdAt: now,
        updatedAt: now,
      },
    ],
  };
}
