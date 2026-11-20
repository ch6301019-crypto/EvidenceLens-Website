import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  ClipboardCheck,
  Compass,
  FileSearch,
  Globe,
  GraduationCap,
  Lock,
  Newspaper,
  Scale,
  Share2,
  ShieldCheck,
  Video,
  HelpCircle,
  Microscope,
} from 'lucide-react';
import { useResearch } from '../context/ResearchContext';
import { PageId } from '../types/research';

const ENCOUNTER_CHANNELS = [
  {
    title: 'Social Media',
    detail: 'Short videos and viral posts often strip out context, sample size, and uncertainty.',
    icon: Share2,
  },
  {
    title: 'Websites & Blogs',
    detail: 'Commercial or opinion websites can mix helpful summaries with unverified claims.',
    icon: Globe,
  },
  {
    title: 'News Articles',
    detail: 'Headlines sometimes turn cautious correlations into dramatic cause-and-effect promises.',
    icon: Newspaper,
  },
  {
    title: 'Research Papers',
    detail: 'Primary papers contain vital data, yet still carry methods limits and funding contexts.',
    icon: Microscope,
  },
  {
    title: 'Educational Videos',
    detail: 'Visual explainers vary widely in whether they cite primary sources or acknowledge gaps.',
    icon: Video,
  },
  {
    title: 'AI-Generated Content',
    detail: 'Automated summaries can sound fluent while inventing details or blending weak sources.',
    icon: Bot,
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Identify a claim',
    detail: 'Separate the core scientific statement from opinions, headlines, or emotional framing.',
  },
  {
    step: '02',
    title: 'Find relevant evidence',
    detail: 'Gather both supporting observations and contradicting data from traceable materials.',
  },
  {
    step: '03',
    title: 'Evaluate the source',
    detail: 'Inspect authorship, methodology, sample details, references, and potential conflicts.',
  },
  {
    step: '04',
    title: 'Develop a reasoned conclusion',
    detail: 'Weigh what the evidence actually supports while stating limitations and open questions.',
  },
];

const FEATURE_CARDS: Array<{
  id: PageId;
  title: string;
  description: string;
  actionLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'claim-checker',
    title: 'Claim Checker',
    description:
      'Deconstruct any scientific claim into testable questions, supporting vs opposing points, missing gaps, and next steps.',
    actionLabel: 'Open Claim Checker',
    icon: FileSearch,
  },
  {
    id: 'source-evaluator',
    title: 'Source Evaluator',
    description:
      'Walk through an 8-part transparent checklist covering authorship, methods, references, conflicts, and reproducibility.',
    actionLabel: 'Open Source Evaluator',
    icon: ClipboardCheck,
  },
  {
    id: 'evidence-builder',
    title: 'Evidence Builder',
    description:
      'Construct balanced Claim-Evidence-Reasoning arguments with dedicated supporting, opposing, and limitation sections.',
    actionLabel: 'Open Evidence Builder',
    icon: Scale,
  },
  {
    id: 'question-builder',
    title: 'Research Question Builder',
    description:
      'Refine broad classroom curiosities into focused, feasible research questions across clarity, scope, and method.',
    actionLabel: 'Open Question Builder',
    icon: HelpCircle,
  },
  {
    id: 'citation-organizer',
    title: 'Citation Organizer',
    description:
      'Store references, search and filter by source type, format manual APA citations, and link sources to projects.',
    actionLabel: 'Open Citation Organizer',
    icon: BookOpen,
  },
  {
    id: 'learning-hub',
    title: 'Learning Hub',
    description:
      'Master 10 essential research-literacy lessons from correlation vs causation to peer review with interactive quizzes.',
    actionLabel: 'Open Learning Hub',
    icon: GraduationCap,
  },
];

const LITERACY_PILLARS = [
  {
    title: 'Critical Thinking',
    text: 'Pause before accepting bold headlines. Ask what was measured, who was compared, and what alternative explanations fit.',
  },
  {
    title: 'Scientific Reasoning',
    text: 'Connect claims to observable evidence through explicit logic rather than relying on authority, jargon, or intuition alone.',
  },
  {
    title: 'Research Integrity',
    text: 'Distinguish verified citations from incomplete notes, disclose uncertainty honestly, and never fabricate references or data.',
  },
  {
    title: 'Evidence-Based Conclusions',
    text: 'Match the strength of your conclusion to the quality and scope of the evidence—acknowledging limitations openly.',
  },
];

export const HomePage: React.FC = () => {
  const { navigateTo, hasDemoLoaded, loadIllustrativeDemo, removeIllustrativeDemo } = useResearch();

  const scrollToTools = () => {
    const el = document.getElementById('feature-tools-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="space-y-20 pb-12">
      {/* HERO SECTION */}
      <section className="pt-8 sm:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-sm font-semibold text-[#0F766E] dark:text-[#A7F3D0] mb-3">
              Student Scientific Research-Literacy Platform · Classes 9–12
            </p>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#102A43] dark:text-white leading-[1.12] text-balance">
              Can you trust what you read?
            </h1>
            <p className="mt-5 text-lg text-[#243B53] dark:text-slate-200 max-w-2xl leading-relaxed">
              Learn to investigate scientific claims, evaluate research evidence and develop stronger
              questions with EvidenceLens.
            </p>
            <p className="mt-3 text-sm text-[#627D98] dark:text-slate-400 max-w-xl">
              Think critically. Evaluate evidence. Understand science. Built to teach you{' '}
              <span className="font-semibold text-[#102A43] dark:text-white">how</span> to examine
              evidence rather than telling you what to believe.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigateTo('claim-checker')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0F766E] hover:bg-[#0D625B] text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
              >
                <span>Start Investigating</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={scrollToTools}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#102A43] text-[#102A43] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
              >
                <Compass className="w-4 h-4 text-[#0F766E] dark:text-[#A7F3D0]" aria-hidden="true" />
                <span>Explore Research Tools</span>
              </button>
            </div>
          </div>

          {/* Interactive Scientific Inquiry Blueprint Graphic */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#102A43] p-6 sm:p-7 shadow-sm h-full flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                  <span className="text-sm font-semibold text-[#102A43] dark:text-white">
                    Scientific Inquiry Lens
                  </span>
                  <span className="text-xs font-mono-tabular text-[#0F766E] dark:text-[#A7F3D0]">
                    4-Stage Method
                  </span>
                </div>

                {/* Clean SVG Diagram of Evidence Flow */}
                <div className="my-5">
                  <svg
                    viewBox="0 0 360 175"
                    className="w-full h-auto"
                    role="img"
                    aria-label="Diagram illustrating how claims pass through source checks and evidence weighing to form reasoned conclusions"
                  >
                    <defs>
                      <marker
                        id="arrowHead"
                        markerWidth="6"
                        markerHeight="6"
                        refX="5"
                        refY="3"
                        orient="auto"
                      >
                        <path d="M0,0 L6,3 L0,6 Z" fill="#0F766E" />
                      </marker>
                    </defs>
                    {/* Node 1: Claim */}
                    <rect
                      x="8"
                      y="16"
                      width="104"
                      height="52"
                      rx="8"
                      className="fill-[#F7FAFC] dark:fill-[#1A365D] stroke-slate-300 dark:stroke-slate-600"
                      strokeWidth="1.2"
                    />
                    <text
                      x="60"
                      y="39"
                      textAnchor="middle"
                      className="fill-[#102A43] dark:fill-white text-[11px] font-semibold"
                    >
                      1. Claim
                    </text>
                    <text
                      x="60"
                      y="55"
                      textAnchor="middle"
                      className="fill-[#627D98] dark:fill-slate-300 text-[9px]"
                    >
                      What is asserted?
                    </text>

                    {/* Arrow 1 -> 2 */}
                    <line
                      x1="112"
                      y1="42"
                      x2="132"
                      y2="42"
                      stroke="#0F766E"
                      strokeWidth="1.6"
                      markerEnd="url(#arrowHead)"
                    />

                    {/* Node 2: Source Check */}
                    <rect
                      x="136"
                      y="16"
                      width="104"
                      height="52"
                      rx="8"
                      className="fill-[#F7FAFC] dark:fill-[#1A365D] stroke-slate-300 dark:stroke-slate-600"
                      strokeWidth="1.2"
                    />
                    <text
                      x="188"
                      y="39"
                      textAnchor="middle"
                      className="fill-[#102A43] dark:fill-white text-[11px] font-semibold"
                    >
                      2. Sources
                    </text>
                    <text
                      x="188"
                      y="55"
                      textAnchor="middle"
                      className="fill-[#627D98] dark:fill-slate-300 text-[9px]"
                    >
                      Methods & limits
                    </text>

                    {/* Arrow 2 -> 3 */}
                    <line
                      x1="188"
                      y1="68"
                      x2="188"
                      y2="98"
                      stroke="#0F766E"
                      strokeWidth="1.6"
                      markerEnd="url(#arrowHead)"
                    />

                    {/* Node 3: Evidence Balance */}
                    <rect
                      x="80"
                      y="104"
                      width="136"
                      height="56"
                      rx="8"
                      className="fill-teal-50 dark:fill-teal-950/60 stroke-[#0F766E] dark:stroke-[#A7F3D0]"
                      strokeWidth="1.4"
                    />
                    <text
                      x="148"
                      y="128"
                      textAnchor="middle"
                      className="fill-[#0F766E] dark:fill-[#A7F3D0] text-[11px] font-semibold"
                    >
                      3. Evidence Balance
                    </text>
                    <text
                      x="148"
                      y="145"
                      textAnchor="middle"
                      className="fill-[#243B53] dark:fill-slate-200 text-[9px]"
                    >
                      Supporting vs Opposing
                    </text>

                    {/* Arrow 3 -> 4 */}
                    <line
                      x1="216"
                      y1="132"
                      x2="244"
                      y2="132"
                      stroke="#0F766E"
                      strokeWidth="1.6"
                      markerEnd="url(#arrowHead)"
                    />

                    {/* Node 4: Conclusion */}
                    <rect
                      x="248"
                      y="104"
                      width="104"
                      height="56"
                      rx="8"
                      className="fill-[#102A43] dark:fill-slate-800 stroke-[#102A43] dark:stroke-slate-600"
                      strokeWidth="1.2"
                    />
                    <text
                      x="300"
                      y="128"
                      textAnchor="middle"
                      className="fill-white text-[11px] font-semibold"
                    >
                      4. Conclusion
                    </text>
                    <text
                      x="300"
                      y="145"
                      textAnchor="middle"
                      className="fill-[#A7F3D0] text-[9px]"
                    >
                      Proportional & clear
                    </text>
                  </svg>
                </div>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-xs text-[#627D98] dark:text-slate-300">
                  Optional: explore how tools link together
                </span>
                {hasDemoLoaded ? (
                  <button
                    type="button"
                    onClick={removeIllustrativeDemo}
                    className="text-xs font-semibold text-rose-700 dark:text-rose-300 hover:underline text-left sm:text-right"
                  >
                    Remove Illustrative Example
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      loadIllustrativeDemo();
                      navigateTo('my-research');
                    }}
                    className="text-xs font-semibold text-[#0F766E] dark:text-[#A7F3D0] hover:underline text-left sm:text-right"
                  >
                    Load Illustrative Example Project →
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* A. THE PROBLEM */}
      <section aria-labelledby="problem-heading">
        <div className="max-w-3xl mb-8">
          <h2
            id="problem-heading"
            className="text-2xl sm:text-3xl font-bold text-[#102A43] dark:text-white text-balance"
          >
            Why evaluating scientific sources matters
          </h2>
          <p className="mt-3 text-base text-[#627D98] dark:text-slate-300 leading-relaxed">
            Every day, students encounter scientific claims across vastly different media. Each
            channel has different editorial standards—which is why checking who conducted the
            research, what data exist, and what remains uncertain is essential.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {ENCOUNTER_CHANNELS.map((channel) => {
            const Icon = channel.icon;
            return (
              <div
                key={channel.title}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-5"
              >
                <div className="flex items-center gap-3 mb-2.5">
                  <div className="w-9 h-9 rounded-lg bg-teal-50 dark:bg-teal-950/60 flex items-center justify-center text-[#0F766E] dark:text-[#A7F3D0]">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-semibold text-[#102A43] dark:text-white">
                    {channel.title}
                  </h3>
                </div>
                <p className="text-sm text-[#627D98] dark:text-slate-300 leading-relaxed">
                  {channel.detail}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* B. HOW EVIDENCELENS WORKS */}
      <section aria-labelledby="how-heading">
        <div className="max-w-2xl mb-8">
          <h2
            id="how-heading"
            className="text-2xl sm:text-3xl font-bold text-[#102A43] dark:text-white text-balance"
          >
            How EvidenceLens works
          </h2>
          <p className="mt-2 text-base text-[#627D98] dark:text-slate-300">
            Follow a transparent four-step investigation workflow instead of guessing.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {WORKFLOW_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-5 flex flex-col justify-between"
            >
              <div>
                <div className="font-mono-tabular text-sm font-semibold text-[#0F766E] dark:text-[#A7F3D0] mb-2">
                  Step {item.step}
                </div>
                <h3 className="text-lg font-semibold text-[#102A43] dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-[#627D98] dark:text-slate-300 leading-relaxed">
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* C. FEATURE CARDS */}
      <section id="feature-tools-section" aria-labelledby="tools-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <h2
              id="tools-heading"
              className="text-2xl sm:text-3xl font-bold text-[#102A43] dark:text-white text-balance"
            >
              Interactive research-literacy toolkit
            </h2>
            <p className="mt-2 text-base text-[#627D98] dark:text-slate-300">
              Every tool saves directly to your browser workspace and connects to your research
              projects and printable reports.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('my-research')}
            className="text-sm font-semibold text-[#0F766E] dark:text-[#A7F3D0] hover:underline whitespace-nowrap shrink-0"
          >
            Go to My Research Workspace →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-6 flex flex-col justify-between hover:border-[#0F766E] dark:hover:border-[#A7F3D0] transition-colors"
              >
                <div>
                  <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[#0F766E] dark:text-[#A7F3D0] mb-4">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-semibold text-[#102A43] dark:text-white">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#627D98] dark:text-slate-300 leading-relaxed">
                    {card.description}
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => navigateTo(card.id)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] dark:text-[#A7F3D0] hover:underline"
                  >
                    <span>{card.actionLabel}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* D. SCIENTIFIC LITERACY SECTION */}
      <section aria-labelledby="literacy-heading">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-6 sm:p-10">
          <div className="max-w-2xl mb-8">
            <h2
              id="literacy-heading"
              className="text-2xl sm:text-3xl font-bold text-[#102A43] dark:text-white text-balance"
            >
              Core habits of scientific literacy
            </h2>
            <p className="mt-2 text-base text-[#627D98] dark:text-slate-300">
              Strong science education builds habits of careful questioning that transfer across
              biology, chemistry, physics, environmental science, and everyday news.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {LITERACY_PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-xl bg-[#F7FAFC] dark:bg-[#0B1929]/70 border border-slate-200/80 dark:border-slate-800 p-5"
              >
                <h3 className="text-base font-semibold text-[#102A43] dark:text-white">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm text-[#243B53] dark:text-slate-300 leading-relaxed">
                  {pillar.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* E. PRIVACY SECTION */}
      <section aria-labelledby="privacy-heading">
        <div className="rounded-2xl border border-teal-200/80 dark:border-teal-900 bg-teal-50/50 dark:bg-teal-950/25 p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5 text-[#0F766E] dark:text-[#A7F3D0] mb-2">
              <Lock className="w-5 h-5" aria-hidden="true" />
              <span className="text-sm font-semibold">Privacy-First Local Workspace</span>
            </div>
            <h2
              id="privacy-heading"
              className="text-2xl font-bold text-[#102A43] dark:text-white text-balance"
            >
              No account required. Your research stays in your browser.
            </h2>
            <p className="mt-2 text-sm text-[#243B53] dark:text-slate-300 leading-relaxed">
              Students can start investigating immediately without registering, logging in, or
              entering personal details. Saved projects, evaluations, and notes stay in this
              browser’s localStorage—and you can export JSON or CSV backups anytime.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('my-research')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#102A43] hover:bg-[#243B53] dark:bg-[#0F766E] dark:hover:bg-[#0D625B] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Open My Research</span>
            </button>
            <button
              type="button"
              onClick={() => navigateTo('about')}
              className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#102A43] text-[#102A43] dark:text-white text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              Read Privacy & Storage Limits
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
