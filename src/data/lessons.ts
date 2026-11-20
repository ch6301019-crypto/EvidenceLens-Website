export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonContent {
  id: string;
  number: number;
  title: string;
  estimatedMinutes: number;
  learningObjective: string;
  simpleExplanation: string;
  scientificExample: string;
  commonMisunderstanding: string;
  practicalApplication: string;
  keyTakeaway: string;
  quiz: QuizQuestion[];
}

export const LEARNING_LESSONS: LessonContent[] = [
  {
    id: 'lesson-1',
    number: 1,
    title: 'Primary vs Secondary Sources',
    estimatedMinutes: 5,
    learningObjective:
      'Distinguish original scientific research reports from summaries, news articles, and textbooks, and know when to trace claims back to the original study.',
    simpleExplanation:
      'A primary scientific source is the original paper or dataset written by the researchers who actually carried out the experiment or observation. A secondary source summarizes, explains, or comments on someone else’s primary research—such as a science news article, textbook, encyclopedia, or review paper.',
    scientificExample:
      'Illustrative educational example — not real research data: Imagine a student reads a news article saying "Urban trees cool city streets by several degrees." The news article is a secondary source. The original field study published by researchers who placed temperature sensors under shaded and unshaded sidewalks is the primary source.',
    commonMisunderstanding:
      'Students often think secondary sources are always unreliable or that primary sources are always error-free. In reality, high-quality review articles (secondary) are valuable for overviews, while primary papers can still contain small samples or limitations.',
    practicalApplication:
      'Whenever a blog, video, or news headline cites a dramatic scientific finding, look for the link or citation to the primary study so you can inspect who was studied, how big the sample was, and what limitations the authors noted.',
    keyTakeaway:
      'Secondary sources help you discover and understand topics, but verifying key claims requires checking the primary research whenever possible.',
    quiz: [
      {
        id: 'l1-q1',
        question: 'Which of the following is the clearest example of a primary scientific source?',
        options: [
          'A magazine summary describing five recent nutrition discoveries',
          'An original research article reporting new laboratory measurements collected by its authors',
          'A high school biology textbook chapter explaining cell division',
          'A social media thread summarizing a podcast interview',
        ],
        correctIndex: 1,
        explanation:
          'A primary scientific source presents original data, methods, and findings directly from the researchers who conducted the investigation.',
      },
      {
        id: 'l1-q2',
        question: 'Why should a student trace a science news headline back to the primary paper?',
        options: [
          'Because news headlines are legally prohibited from mentioning numbers',
          'To check sample details, methods, and limitations that a short summary may omit',
          'Because primary papers never contain bias or errors',
          'To avoid citing any authors in a bibliography',
        ],
        correctIndex: 1,
        explanation:
          'News summaries often leave out sample sizes, control conditions, and caveats that are essential for interpreting what the evidence actually shows.',
      },
      {
        id: 'l1-q3',
        question: 'How should a peer-reviewed review article generally be classified?',
        options: [
          'As a secondary source that synthesizes multiple primary studies',
          'As raw experimental laboratory data',
          'As an unverified social media post',
          'As a primary measurement instrument',
        ],
        correctIndex: 0,
        explanation:
          'A review article summarizes and evaluates existing primary studies rather than reporting a single newly conducted experiment.',
      },
    ],
  },
  {
    id: 'lesson-2',
    number: 2,
    title: 'Understanding Peer Review',
    estimatedMinutes: 5,
    learningObjective:
      'Explain how peer review works before publication, what quality checks it provides, and why peer review does not guarantee absolute truth.',
    simpleExplanation:
      'Before a research paper appears in an established scientific journal, independent experts in the same field (peers) read the manuscript to check whether the methods make sense, the data support the conclusions, and major flaws or missing controls are addressed.',
    scientificExample:
      'Illustrative educational example — not real research data: A student team submits a water-filtration experiment manuscript. Two independent hydrologists review it and ask the authors to run a control test with unfiltered water before the journal considers publishing it.',
    commonMisunderstanding:
      'Many people assume "peer-reviewed" means "100% proven forever." Peer review catches many errors, but reviewers do not usually re-run the experiment themselves, and later studies may still overturn or refine published conclusions.',
    practicalApplication:
      'When evaluating a source, check whether it is a preprint (posted before peer review), a peer-reviewed journal article, or an unreviewed blog—and still examine the methodology and sample size yourself.',
    keyTakeaway:
      'Peer review is an important quality filter in science, not an automatic stamp of infallibility.',
    quiz: [
      {
        id: 'l2-q1',
        question: 'What is the main purpose of scientific peer review?',
        options: [
          'To guarantee that a published finding can never be questioned again',
          'To have independent domain experts evaluate methods, logic, and evidence before publication',
          'To convert opinions into verified laboratory facts without data',
          'To hide research limitations from the public',
        ],
        correctIndex: 1,
        explanation:
          'Peer review invites qualified experts in the field to scrutinize study design, data interpretation, and clarity prior to publication.',
      },
      {
        id: 'l2-q2',
        question: 'What is a preprint?',
        options: [
          'A research manuscript shared publicly before completing formal peer review',
          'A textbook printed after ten years of classroom use',
          'A paper that has been retracted for data errors',
          'An automated citation list with no text',
        ],
        correctIndex: 0,
        explanation:
          'Preprints allow researchers to share early drafts quickly, but readers must remember they have not yet undergone formal journal peer review.',
      },
      {
        id: 'l2-q3',
        question: 'Why must students still read a peer-reviewed paper critically?',
        options: [
          'Because peer reviewers never read the methods section',
          'Because peer-reviewed studies can still have small samples, narrow contexts, or limitations',
          'Because peer review only checks spelling and page numbers',
          'Because journals refuse to publish control groups',
        ],
        correctIndex: 1,
        explanation:
          'Even carefully reviewed studies have scope limits, constraints, and evolving evidence over time.',
      },
    ],
  },
  {
    id: 'lesson-3',
    number: 3,
    title: 'Correlation vs Causation',
    estimatedMinutes: 6,
    learningObjective:
      'Recognize the difference between two variables moving together (correlation) and one variable directly causing a change in another (causation).',
    simpleExplanation:
      'Correlation means two measurements tend to rise or fall together. Causation means that changing one factor directly produces a change in the second factor. Two things can correlate strongly without one causing the other—often because of coincidence or a hidden third factor.',
    scientificExample:
      'Illustrative educational example — not real research data: During hot months, both neighborhood bicycle rentals and lemonade sales increase. Neither causes the other; warm sunny weather encourages both activities.',
    commonMisunderstanding:
      'Seeing a neat line graph showing two trends moving together often tempts readers into causal language like "X leads to Y" or "X prevents Y" even when the study was purely observational.',
    practicalApplication:
      'Look closely at verbs in scientific claims. Words like "linked to" or "associated with" signal correlation, whereas establishing causation usually requires controlled experiments or rigorous causal designs.',
    keyTakeaway:
      'Correlation highlights an interesting pattern to investigate, but additional controlled evidence is needed before claiming cause and effect.',
    quiz: [
      {
        id: 'l3-q1',
        question: 'A survey finds that students who carry reusable water bottles score higher on science tests. What can we conclude from this alone?',
        options: [
          'Drinking from reusable bottles directly increases brain performance',
          'There is an association in the survey, which might be explained by other habits or factors',
          'Disposable bottles cause lower science grades',
          'No further research is needed because correlation proves causation',
        ],
        correctIndex: 1,
        explanation:
          'An observational survey shows an association (correlation), not proof that the bottle itself caused higher test scores.',
      },
      {
        id: 'l3-q2',
        question: 'Which research wording accurately reflects a correlational observation rather than proven causation?',
        options: [
          '"Factor A guarantees outcome B in every setting"',
          '"Higher Factor A was associated with higher Outcome B in this sample"',
          '"Factor A permanently cures Outcome B"',
          '"Outcome B cannot occur without Factor A"',
        ],
        correctIndex: 1,
        explanation:
          'Terms like "associated with" or "correlated with" avoid overclaiming causation when only a relationship was observed.',
      },
      {
        id: 'l3-q3',
        question: 'Why do researchers use randomized controlled trials when possible?',
        options: [
          'To make graphs look more colorful',
          'To isolate the effect of an intervention and reduce confounding explanations',
          'To eliminate the need to record sample sizes',
          'To ensure all participants behave identically outside the lab',
        ],
        correctIndex: 1,
        explanation:
          'Randomly assigning participants to treatment and control groups helps balance hidden differences and test causal effects.',
      },
    ],
  },
  {
    id: 'lesson-4',
    number: 4,
    title: 'Scientific Bias',
    estimatedMinutes: 5,
    learningObjective:
      'Identify common forms of bias in scientific research—including selection bias, confirmation bias, and publication bias—and spot clues in study reporting.',
    simpleExplanation:
      'In science, "bias" does not always mean dishonesty; it refers to any systematic tendency in how participants are chosen, measurements are taken, or results are reported that skews conclusions away from reality.',
    scientificExample:
      'Illustrative educational example — not real research data: If a school polls only members of the robotics club to measure how interested the entire student body is in coding, the poll suffers from selection bias because the sample does not represent all students.',
    commonMisunderstanding:
      'Students sometimes think bias only means personal prejudice or bribery. Even well-meaning researchers can introduce bias through non-random sampling, unblinded measurements, or publishing only exciting positive findings.',
    practicalApplication:
      'Ask three questions when reading a study: Who was left out of the sample? Did the people measuring outcomes know who got the treatment? And are negative or null results also disclosed?',
    keyTakeaway:
      'Recognizing potential bias helps you judge how trustworthy and representative a study’s findings really are.',
    quiz: [
      {
        id: 'l4-q1',
        question: 'What is selection bias?',
        options: [
          'Choosing a statistical chart with clear axis labels',
          'When the group studied does not accurately represent the broader population',
          'Publishing all negative findings alongside positive ones',
          'Using calibrated laboratory scales before measuring mass',
        ],
        correctIndex: 1,
        explanation:
          'Selection bias happens when the way participants or items are selected makes the sample unrepresentative of the target population.',
      },
      {
        id: 'l4-q2',
        question: 'How does "blinding" help reduce measurement bias in an experiment?',
        options: [
          'By preventing evaluators or participants from knowing which group received the test condition',
          'By hiding the research question from the authors forever',
          'By deleting outliers without recording why',
          'By skipping the control group altogether',
        ],
        correctIndex: 0,
        explanation:
          'When participants or outcome assessors do not know who received the active treatment versus placebo, expectations are less likely to skew observations.',
      },
      {
        id: 'l4-q3',
        question: 'What does publication bias describe?',
        options: [
          'Printing scientific papers on recycled paper',
          'The tendency for studies with dramatic positive results to be published more often than studies showing no effect',
          'Requiring authors to disclose funding sources',
          'Listing all cited DOIs at the end of a paper',
        ],
        correctIndex: 1,
        explanation:
          'If null or negative findings go unpublished, the visible literature can make an effect appear stronger than it actually is.',
      },
    ],
  },
  {
    id: 'lesson-5',
    number: 5,
    title: 'Understanding Sample Size',
    estimatedMinutes: 5,
    learningObjective:
      'Understand why sample size affects reliability, variability, and generalizability—and why bigger is still not enough if sampling is biased.',
    simpleExplanation:
      'Sample size is the count of individuals, trials, or observations in a study. Small samples can produce misleading spikes or drops simply by random luck, whereas larger, well-chosen samples smooth out random noise and give steadier estimates.',
    scientificExample:
      'Illustrative educational example — not real research data: Flipping a fair coin 4 times might easily yield 3 heads (75%), which looks lopsided. Flipping the same coin 400 times gives a result much closer to the true 50% balance.',
    commonMisunderstanding:
      'Students often believe that a huge sample size automatically fixes a bad study. However, a survey of 10,000 people recruited from only one online fan forum can still be heavily biased.',
    practicalApplication:
      'Always check both how many subjects were tested and how they were selected. Treat bold generalizations from tiny case groups (for example, 5 or 10 participants) as preliminary clues rather than settled answers.',
    keyTakeaway:
      'Adequate sample size reduces random error, while fair sampling methods prevent systematic distortion.',
    quiz: [
      {
        id: 'l5-q1',
        question: 'Why are results from a very small sample (e.g., 6 participants) usually treated cautiously?',
        options: [
          'Random variation or a single unusual participant can dramatically swing the average',
          'Small samples are banned from scientific journals',
          'Larger samples always contain zero measurement error',
          'Small samples cannot have a research question',
        ],
        correctIndex: 0,
        explanation:
          'With very few observations, normal random fluctuations can create patterns that disappear in larger studies.',
      },
      {
        id: 'l5-q2',
        question: 'Can a study with 5,000 participants still produce misleading conclusions?',
        options: [
          'No, once a sample exceeds 1,000 participants, bias is impossible',
          'Yes, if the participants were recruited in a biased or unrepresentative way',
          'No, because large numbers automatically fix faulty instruments',
          'Yes, only if the study uses a control group',
        ],
        correctIndex: 1,
        explanation:
          'Sample size reduces random noise, not systematic sampling bias or flawed measurement.',
      },
      {
        id: 'l5-q3',
        question: 'When comparing two studies on the same topic, what else matters alongside sample size?',
        options: [
          'Whether the study title uses exclamation marks',
          'How participants were selected, controlled, and measured',
          'Whether the font size in the PDF is large',
          'How many social media shares the article received',
        ],
        correctIndex: 1,
        explanation:
          'Study design, controls, measurement accuracy, and representativeness are just as vital as sample count.',
      },
    ],
  },
  {
    id: 'lesson-6',
    number: 6,
    title: 'Research Limitations',
    estimatedMinutes: 5,
    learningObjective:
      'Recognize why every real scientific study has boundaries and how honest reporting of limitations strengthens credibility.',
    simpleExplanation:
      'Research limitations are the realistic boundaries of a study—such as short observation periods, laboratory conditions that differ from nature, self-reported surveys, or narrow participant groups. Good scientists explicitly describe these boundaries so others do not overgeneralize.',
    scientificExample:
      'Illustrative educational example — not real research data: A 2-week classroom experiment testing whether flashcards improve vocabulary retention cannot automatically prove what happens over an entire academic year.',
    commonMisunderstanding:
      'Listing limitations does NOT mean a study failed or is "bad science." On the contrary, sources that pretend to have zero weaknesses are often hiding important uncertainties.',
    practicalApplication:
      'In your own Source Evaluator checklists and Evidence Builder arguments, include a dedicated Limitations note describing what the evidence cannot yet tell us.',
    keyTakeaway:
      'Acknowledging limitations is a hallmark of scientific honesty, not a weakness.',
    quiz: [
      {
        id: 'l6-q1',
        question: 'If a published paper includes a detailed "Limitations" paragraph, what does that usually indicate?',
        options: [
          'The paper should be ignored completely',
          'The authors are transparently communicating the boundaries of their evidence',
          'The experiment had no data at all',
          'Peer reviewers forgot to read the study',
        ],
        correctIndex: 1,
        explanation:
          'Transparently identifying constraints prevents readers from stretching results beyond what the data actually support.',
      },
      {
        id: 'l6-q2',
        question: 'Which is a common limitation of short-term laboratory studies?',
        options: [
          'Controlled lab conditions may not capture complex real-world environments over longer timeframes',
          'Laboratory instruments always record random numbers',
          'Short-term studies never use variables',
          'Lab studies cannot cite prior literature',
        ],
        correctIndex: 0,
        explanation:
          'High control inside a lab improves precision, but real-world settings and long durations can behave differently.',
      },
      {
        id: 'l6-q3',
        question: 'What is a key limitation of relying purely on self-reported questionnaires?',
        options: [
          'Participants might misremember habits or give socially desirable answers',
          'Surveys cannot ask questions about time periods',
          'Questionnaires always require expensive microscopes',
          'Self-reported surveys automatically prove causation',
        ],
        correctIndex: 0,
        explanation:
          'People often misestimate behaviors like sleep hours or screen time when relying on memory.',
      },
    ],
  },
  {
    id: 'lesson-7',
    number: 7,
    title: 'Confounding Variables',
    estimatedMinutes: 6,
    learningObjective:
      'Spot hidden third variables (confounders) that can distort relationships between the factor being studied and the outcome.',
    simpleExplanation:
      'A confounding variable is an extra factor that influences both the variable you are studying and the result you measure. If researchers fail to control for confounders, they can mistakenly credit or blame the wrong factor.',
    scientificExample:
      'Illustrative educational example — not real research data: Suppose a student compares plant growth in two window boxes—one watered with tap water and one with rainwater—but puts the rainwater box in brighter sunlight. Sunlight is a confounding variable because you cannot tell whether extra growth came from rainwater or extra light.',
    commonMisunderstanding:
      'Students often focus only on the main independent and dependent variables while overlooking environmental, socioeconomic, age, or lifestyle factors running quietly in the background.',
    practicalApplication:
      'When using the Claim Checker, always ask: "What other variables might matter here?" Listing candidate confounders helps you design fair comparisons or spot weak claims.',
    keyTakeaway:
      'Always ask what hidden factors could differ between groups besides the main variable being tested.',
    quiz: [
      {
        id: 'l7-q1',
        question: 'In an experiment testing fertilizer Brand A vs Brand B, Brand A is planted in rich soil and Brand B in sandy soil. What is soil type here?',
        options: [
          'A confounding variable',
          'A peer-review citation',
          'A guaranteed proof that Brand A is superior',
          'A primary source bibliography',
        ],
        correctIndex: 0,
        explanation:
          'Soil quality varies alongside fertilizer type and independently affects plant growth, confounding any fair comparison.',
      },
      {
        id: 'l7-q2',
        question: 'How do researchers minimize confounding variables in an experiment?',
        options: [
          'By keeping all other conditions consistent across groups or using random assignment',
          'By changing three variables at once in the test group',
          'By removing the control group',
          'By ignoring environmental conditions',
        ],
        correctIndex: 0,
        explanation:
          'Holding non-test conditions constant and randomizing assignment isolate the effect of the tested variable.',
      },
      {
        id: 'l7-q3',
        question: 'Why are confounding variables especially common in observational studies?',
        options: [
          'Because researchers observe real life without assigning conditions randomly',
          'Because observational studies never measure numbers',
          'Because observational studies prohibit sample descriptions',
          'Because observers always use broken instruments',
        ],
        correctIndex: 0,
        explanation:
          'In real-world observation, lifestyle, environment, and background factors naturally cluster together.',
      },
    ],
  },
  {
    id: 'lesson-8',
    number: 8,
    title: 'Scientific Reproducibility',
    estimatedMinutes: 5,
    learningObjective:
      'Explain why independent replication and transparent reporting of methods are vital before treating a finding as well-established.',
    simpleExplanation:
      'A scientific claim gains strength when independent teams—using clear instructions from the original study—can repeat the procedure or re-analyze the data and observe consistent patterns. A single surprising result that nobody else can reproduce remains uncertain.',
    scientificExample:
      'Illustrative educational example — not real research data: If one chemistry class reports an unexpected crystal formation speed, other classes following the exact same temperatures, concentrations, and timing should be able to check whether the same speed occurs.',
    commonMisunderstanding:
      'Seeing "A study found..." once in the news often makes people treat a single paper as settled fact. In practice, scientific confidence builds across multiple independent replications.',
    practicalApplication:
      'In the Source Evaluator, Section H (Reproducibility) asks whether enough methodological detail is provided for another researcher to understand and test the work.',
    keyTakeaway:
      'Scientific reliability grows through transparent methods and independent replication—not a single headline.',
    quiz: [
      {
        id: 'l8-q1',
        question: 'What makes a scientific result reproducible?',
        options: [
          'Other researchers can follow the documented methods or data and obtain consistent findings',
          'The original paper is shared widely on social media',
          'The authors refuse to share their measurement steps',
          'The title sounds confident and absolute',
        ],
        correctIndex: 0,
        explanation:
          'Reproducibility depends on transparent protocols, data availability, and consistent verification by independent teams.',
      },
      {
        id: 'l8-q2',
        question: 'Why does a lack of methodological detail harm scientific progress?',
        options: [
          'Other researchers cannot accurately repeat, verify, or build upon the work',
          'It makes the paper longer to read',
          'It automatically increases the sample size',
          'It forces journals to remove all graphs',
        ],
        correctIndex: 0,
        explanation:
          'Without clear descriptions of tools, conditions, and steps, independent verification becomes impossible.',
      },
      {
        id: 'l8-q3',
        question: 'How should a student view a dramatic finding reported by only one small preliminary study?',
        options: [
          'As interesting preliminary evidence that awaits independent replication',
          'As permanent scientific law that requires no further testing',
          'As proof that all earlier textbooks are wrong',
          'As valid without checking the methodology',
        ],
        correctIndex: 0,
        explanation:
          'Single preliminary studies suggest hypotheses; scientific consensus develops when findings hold up across repeated tests.',
      },
    ],
  },
  {
    id: 'lesson-9',
    number: 9,
    title: 'Evidence-Based Conclusions',
    estimatedMinutes: 6,
    learningObjective:
      'Write balanced scientific conclusions using the Claim-Evidence-Reasoning framework while respecting uncertainty and opposing evidence.',
    simpleExplanation:
      'An evidence-based conclusion does not cherry-pick favorite facts. It clearly states what the evidence suggests, explains the scientific reasoning linking data to the claim, weighs contradicting observations, and stays modest about what remains unknown.',
    scientificExample:
      'Illustrative educational example — not real research data: Instead of writing "Solar panels always save money everywhere," an evidence-based conclusion states: "Based on local sunlight logs and installation cost estimates, solar panels appear cost-effective over 8 years in sunny regions, though cloudy climates and maintenance costs introduce uncertainty."',
    commonMisunderstanding:
      'Students sometimes think strong writing means sounding 100% certain and hiding opposing evidence. In science, addressing counter-evidence and uncertainty actually makes an argument stronger and more credible.',
    practicalApplication:
      'Use the Evidence Builder to place supporting and opposing entries side-by-side before drafting your Reasoning and Limitations sections.',
    keyTakeaway:
      'Strong scientific conclusions match the strength of the evidence—no stronger, no weaker.',
    quiz: [
      {
        id: 'l9-q1',
        question: 'In a Claim-Evidence-Reasoning (CER) argument, what is the role of Reasoning?',
        options: [
          'To explain logically and scientifically how the evidence supports or challenges the claim',
          'To repeat the claim in larger font',
          'To list personal opinions without any citations',
          'To hide opposing evidence from the reader',
        ],
        correctIndex: 0,
        explanation:
          'Reasoning connects specific evidence to the claim by explaining the underlying mechanism, logic, and strength of the data.',
      },
      {
        id: 'l9-q2',
        question: 'Why should an evidence-based report include opposing or contradictory evidence?',
        options: [
          'Because weighing conflicting evidence shows intellectual honesty and guards against confirmation bias',
          'To confuse the reader so no conclusion is possible',
          'Because supporting evidence is never allowed in science',
          'To double the word count without adding value',
        ],
        correctIndex: 0,
        explanation:
          'Evaluating counter-evidence ensures conclusions reflect the full picture rather than cherry-picked examples.',
      },
      {
        id: 'l9-q3',
        question: 'Which conclusion phrasing best reflects responsible scientific reasoning?',
        options: [
          '"The available evidence supports this pattern under tested conditions, though larger long-term studies are still needed."',
          '"This single observation proves the hypothesis universally true for all time."',
          '"Anyone who disagrees with this claim has not looked at science."',
          '"No evidence is needed because the idea makes intuitive sense."',
        ],
        correctIndex: 0,
        explanation:
          'Calibrated scientific language ties conclusions directly to the tested conditions and notes remaining uncertainty.',
      },
    ],
  },
  {
    id: 'lesson-10',
    number: 10,
    title: 'Scientific Misinformation',
    estimatedMinutes: 6,
    learningObjective:
      'Spot common red flags of scientific misinformation—such as cherry-picked anecdotes, false urgency, and missing sources—across social media and websites.',
    simpleExplanation:
      'Scientific misinformation spreads misleading or inaccurate claims dressed up in scientific-sounding language. Common tactics include quoting single anecdotes as proof, exaggerating preliminary lab results, using emotional fear or miracle promises, and omitting traceable references.',
    scientificExample:
      'Illustrative educational example — not real research data: A viral short video claims "One kitchen spice destroys all bacteria overnight—doctors hate this!" without naming a study, dose, test organism, or safety limitation.',
    commonMisunderstanding:
      'Misinformation does not always look messy—it can feature sleek graphics, lab-coat imagery, or scientific jargon ("quantum", "toxins", "clinically proven") with no real evidence behind the label.',
    practicalApplication:
      'Pause before sharing or citing dramatic claims. Run them through the Claim Checker and Source Evaluator: check who wrote it, what data exist, who benefits, and what independent evidence says.',
    keyTakeaway:
      'Scientific jargon and confident tone are not evidence; traceable data, transparent methods, and balanced context are.',
    quiz: [
      {
        id: 'l10-q1',
        question: 'Which of the following is a classic warning sign of scientific misinformation?',
        options: [
          'Claiming a simple miracle cure while attacking experts and providing no traceable studies',
          'Publishing detailed methods, sample sizes, and funding disclosures',
          'Noting that results apply only to a specific tested group',
          'Linking directly to peer-reviewed data with limitations',
        ],
        correctIndex: 0,
        explanation:
          'Miracle promises, conspiracy framing, and absence of traceable evidence are common traits of misleading claims.',
      },
      {
        id: 'l10-q2',
        question: 'Why is a single personal story ("anecdote") weak scientific evidence on its own?',
        options: [
          'An individual experience cannot separate real effects from coincidence, placebo, or confounding factors',
          'Personal stories are always fabricated',
          'Scientists are forbidden from interviewing people',
          'Anecdotes always have large sample sizes',
        ],
        correctIndex: 0,
        explanation:
          'While individual stories can inspire questions, systematic studies with controls are needed to see whether an effect holds broadly.',
      },
      {
        id: 'l10-q3',
        question: 'What is the best first step when you encounter a dramatic scientific claim on social media?',
        options: [
          'Share it immediately so friends stay informed',
          'Identify the exact claim and check whether traceable, reliable primary evidence supports it',
          'Assume it is true if it uses complex scientific words',
          'Assume it is false solely because you saw it online',
        ],
        correctIndex: 1,
        explanation:
          'Investigating the specific claim and tracing its underlying source prevents both gullibility and dismissiveness.',
      },
    ],
  },
];
