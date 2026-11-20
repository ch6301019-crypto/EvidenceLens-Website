import {
  QuestionDimensionEvaluation,
  ResearchMethodOption,
  ResearchQuestionDraft,
} from '../types/research';

export interface QuestionAnalysisReport {
  dimensions: QuestionDimensionEvaluation[];
  wordingSuggestions: string[];
  draftComparisonReady: boolean;
}

const VAGUE_STARTERS = ['why is', 'is it good', 'is it bad', 'what about', 'tell me about'];
const ABSOLUTE_WORDS = ['always', 'never', 'prove', 'proves', '100%', 'cure all', 'everybody'];

export function analyzeResearchQuestion(
  draft: Pick<
    ResearchQuestionDraft,
    | 'broadTopic'
    | 'subjectOrPopulation'
    | 'variablesOrConcepts'
    | 'geographicScope'
    | 'timePeriod'
    | 'availableResources'
    | 'possibleMethod'
    | 'firstQuestion'
    | 'revisedQuestion'
    | 'finalQuestion'
  >
): QuestionAnalysisReport {
  const activeQuestion = (
    draft.finalQuestion ||
    draft.revisedQuestion ||
    draft.firstQuestion ||
    ''
  ).trim();
  const lowerQ = activeQuestion.toLowerCase();
  const wordCount = activeQuestion ? activeQuestion.split(/\s+/).length : 0;

  // 1. Clarity
  let clarity: QuestionDimensionEvaluation;
  if (!activeQuestion) {
    clarity = {
      dimension: 'Clarity',
      status: 'Incomplete',
      feedback: 'Write a first or revised research question so clarity can be evaluated.',
    };
  } else if (!activeQuestion.endsWith('?')) {
    clarity = {
      dimension: 'Clarity',
      status: 'Needs refinement',
      feedback: 'Phrase your research question as an explicit question ending with a question mark (?).',
    };
  } else if (wordCount < 6) {
    clarity = {
      dimension: 'Clarity',
      status: 'Needs refinement',
      feedback: 'Very short questions (under 6 words) often leave out what is being compared or measured.',
    };
  } else if (VAGUE_STARTERS.some((s) => lowerQ.startsWith(s))) {
    clarity = {
      dimension: 'Clarity',
      status: 'Needs refinement',
      feedback: 'Try replacing broad openings ("Why is...", "Is it good...") with "How does...", "To what extent...", or "What is the relationship between...".',
    };
  } else {
    clarity = {
      dimension: 'Clarity',
      status: 'Strong',
      feedback: 'Your question is phrased clearly as an interrogative statement with understandable structure.',
    };
  }

  // 2. Focus
  const hasSubject = draft.subjectOrPopulation.trim().length > 2;
  const hasVariables = draft.variablesOrConcepts.trim().length > 2;
  let focus: QuestionDimensionEvaluation;
  if (!hasSubject && !hasVariables) {
    focus = {
      dimension: 'Focus',
      status: 'Incomplete',
      feedback: 'Specify your subject/population and key variables or concepts to sharpen focus.',
    };
  } else if (!hasSubject || !hasVariables) {
    focus = {
      dimension: 'Focus',
      status: 'Needs refinement',
      feedback: hasSubject
        ? 'Add the specific variables or factors you plan to examine or compare.'
        : 'Define the specific organism, group, material, or population you are studying.',
    };
  } else if (
    activeQuestion &&
    !lowerQ.includes(draft.subjectOrPopulation.trim().toLowerCase().split(' ')[0]) &&
    wordCount < 10
  ) {
    focus = {
      dimension: 'Focus',
      status: 'Needs refinement',
      feedback: 'Make sure the subject/population and variables you listed actually appear inside the question wording.',
    };
  } else {
    focus = {
      dimension: 'Focus',
      status: 'Strong',
      feedback: 'Both your target subject/population and key variables are defined.',
    };
  }

  // 3. Feasibility
  const hasResources = draft.availableResources.trim().length > 3;
  let feasibility: QuestionDimensionEvaluation;
  if (!hasResources) {
    feasibility = {
      dimension: 'Feasibility',
      status: 'Incomplete',
      feedback: 'List the tools, lab access, datasets, or time available so feasibility can be judged honestly.',
    };
  } else if (
    (draft.possibleMethod === 'Experimental research' || draft.possibleMethod === 'Survey research') &&
    draft.availableResources.toLowerCase().includes('none')
  ) {
    feasibility = {
      dimension: 'Feasibility',
      status: 'Needs refinement',
      feedback: 'If you have limited physical lab or survey access, consider a literature review or secondary data analysis.',
    };
  } else {
    feasibility = {
      dimension: 'Feasibility',
      status: 'Strong',
      feedback: 'You have documented available resources to match against your planned approach.',
    };
  }

  // 4. Evidence
  let evidence: QuestionDimensionEvaluation;
  if (!activeQuestion) {
    evidence = {
      dimension: 'Evidence',
      status: 'Incomplete',
      feedback: 'Enter a research question to check whether observable or documented evidence can answer it.',
    };
  } else if (
    lowerQ.includes('should ') ||
    lowerQ.includes('morally') ||
    lowerQ.includes('better person')
  ) {
    evidence = {
      dimension: 'Evidence',
      status: 'Needs refinement',
      feedback: 'Questions centered on pure value judgments ("should", "moral") cannot be answered by scientific evidence alone—focus on measurable outcomes.',
    };
  } else if (ABSOLUTE_WORDS.some((w) => lowerQ.includes(w))) {
    evidence = {
      dimension: 'Evidence',
      status: 'Needs refinement',
      feedback: 'Avoid absolute terms like "always", "never", or "prove". Scientific evidence evaluates patterns, conditions, and degrees of support.',
    };
  } else {
    evidence = {
      dimension: 'Evidence',
      status: 'Strong',
      feedback: 'The question appears oriented toward measurable observations, comparisons, or documented literature.',
    };
  }

  // 5. Scope
  const hasGeo = draft.geographicScope.trim().length > 1;
  const hasTime = draft.timePeriod.trim().length > 1;
  let scope: QuestionDimensionEvaluation;
  if (!hasGeo && !hasTime) {
    scope = {
      dimension: 'Scope',
      status: 'Needs refinement',
      feedback: 'Adding a geographic setting or time period helps prevent your question from becoming too broad for a school project.',
    };
  } else if (wordCount > 35) {
    scope = {
      dimension: 'Scope',
      status: 'Needs refinement',
      feedback: 'Your question is quite long (over 35 words). Consider splitting secondary sub-questions into notes so one core question stays crisp.',
    };
  } else if (hasGeo || hasTime) {
    scope = {
      dimension: 'Scope',
      status: 'Strong',
      feedback: 'Geographic and/or time boundaries help keep the investigation manageable.',
    };
  } else {
    scope = {
      dimension: 'Scope',
      status: 'Incomplete',
      feedback: 'Define the boundaries of where and when the investigation applies.',
    };
  }

  // 6. Method
  const methodAdvice = getMethodSuggestion(draft.possibleMethod);
  const method: QuestionDimensionEvaluation = draft.possibleMethod
    ? {
        dimension: 'Method',
        status: activeQuestion ? 'Strong' : 'Needs refinement',
        feedback: methodAdvice,
      }
    : {
        dimension: 'Method',
        status: 'Incomplete',
        feedback: 'Select a possible research method to align your wording with how evidence will be gathered.',
      };

  // Build rule-based wording suggestions
  const wordingSuggestions: string[] = [];

  if (draft.subjectOrPopulation.trim() && draft.variablesOrConcepts.trim()) {
    const subj = draft.subjectOrPopulation.trim();
    const vars = draft.variablesOrConcepts.trim();
    const timePart = draft.timePeriod.trim() ? ` over ${draft.timePeriod.trim()}` : '';
    const geoPart = draft.geographicScope.trim() ? ` in ${draft.geographicScope.trim()}` : '';

    if (draft.possibleMethod === 'Literature review') {
      wordingSuggestions.push(
        `In published studies on ${subj}${geoPart}, what evidence exists regarding ${vars}${timePart}?`
      );
    } else if (draft.possibleMethod === 'Experimental research') {
      wordingSuggestions.push(
        `How does varying ${vars} affect measurable outcomes in ${subj}${timePart}?`
      );
    } else if (draft.possibleMethod === 'Survey research') {
      wordingSuggestions.push(
        `What patterns or associations exist between ${vars} among ${subj}${geoPart}${timePart}?`
      );
    } else {
      wordingSuggestions.push(
        `To what extent is ${vars} associated with differences in ${subj}${geoPart}${timePart}?`
      );
    }
  }

  if (lowerQ.startsWith('does ') && !lowerQ.includes('compare') && !lowerQ.includes('extent')) {
    wordingSuggestions.push(
      'Tip: Questions starting with "Does..." invite a simple Yes/No answer. Rewriting with "How does..." or "To what extent..." encourages deeper evidence analysis.'
    );
  }

  if (ABSOLUTE_WORDS.some((w) => lowerQ.includes(w))) {
    wordingSuggestions.push(
      'Tip: Replace absolute words ("always", "prove") with cautious scientific phrasing such as "associated with", "observed in", or "under tested conditions".'
    );
  }

  if (wordingSuggestions.length === 0) {
    wordingSuggestions.push(
      'Fill in Subject/Population, Variables/Concepts, Scope, and Method to generate tailored rule-based wording templates.'
    );
  }

  return {
    dimensions: [clarity, focus, feasibility, evidence, scope, method],
    wordingSuggestions,
    draftComparisonReady: Boolean(
      draft.broadTopic.trim() ||
        draft.firstQuestion.trim() ||
        draft.revisedQuestion.trim() ||
        draft.finalQuestion.trim()
    ),
  };
}

function getMethodSuggestion(method: ResearchMethodOption): string {
  switch (method) {
    case 'Literature review':
      return 'Literature reviews work best with questions asking what existing studies report, where evidence agrees, and what gaps remain.';
    case 'Secondary data analysis':
      return 'Secondary data analysis suits questions comparing variables inside public or institutional datasets you can actually access.';
    case 'Experimental research':
      return 'Experimental questions should clearly identify one manipulated independent variable, a measured dependent variable, and a control condition.';
    case 'Survey research':
      return 'Survey questions should focus on self-reported attitudes, habits, or associations while noting recall and sampling limitations.';
    case 'Observational research':
      return 'Observational questions examine real-world patterns without intervention and should avoid claiming direct causation.';
    case 'Computational analysis':
      return 'Computational questions should specify the model, inputs, evaluation metric, and dataset boundaries.';
    case 'Other':
      return 'Document clearly how your chosen approach will collect or evaluate evidence.';
  }
}
