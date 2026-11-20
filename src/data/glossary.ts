export interface GlossaryTerm {
  term: string;
  definition: string;
  example?: string;
}

export const RESEARCH_GLOSSARY: Record<string, GlossaryTerm> = {
  'Peer Review': {
    term: 'Peer Review',
    definition:
      'A process where independent experts in the same scientific field evaluate a study’s methods, data, and conclusions before publication.',
    example: 'Two or three biologists reviewing a draft ecology paper and requesting clearer control data.',
  },
  'Confounding Variable': {
    term: 'Confounding Variable',
    definition:
      'An unmeasured or uncontrolled factor that relates to both the proposed cause and the observed outcome, making it look like one caused the other.',
    example: 'Ice cream sales and sunburns rise together because warm summer weather drives both.',
  },
  'Sample Size': {
    term: 'Sample Size',
    definition:
      'The number of participants, measurements, or observations included in a study. Very small samples are more vulnerable to random chance.',
  },
  'Conflict of Interest': {
    term: 'Conflict of Interest',
    definition:
      'A financial, personal, or institutional relationship that could influence how research is designed, interpreted, or reported.',
  },
  'Reproducibility': {
    term: 'Reproducibility',
    definition:
      'The ability of independent researchers to repeat an experiment or re-analyze data using the documented procedure and obtain consistent results.',
  },
  'Primary Source': {
    term: 'Primary Source',
    definition:
      'An original report of research written by the scientists who conducted the study and collected the data firsthand.',
  },
  'Secondary Source': {
    term: 'Secondary Source',
    definition:
      'A source that summarizes, interprets, or comments on primary research, such as a review article, textbook, or science news report.',
  },
  'Correlation vs Causation': {
    term: 'Correlation vs Causation',
    definition:
      'Correlation means two variables change together; causation means changing one variable directly produces a change in the other.',
  },
  'DOI': {
    term: 'DOI (Digital Object Identifier)',
    definition:
      'A permanent alphanumeric identifier assigned to academic papers and datasets so readers can reliably locate the original publication.',
  },
  'Limitations': {
    term: 'Research Limitations',
    definition:
      'Constraints in a study’s design, sample, timeframe, or measurement tools that restrict how broadly the findings can be applied.',
  },
};
