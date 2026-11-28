# EvidenceLens

**Think critically. Evaluate evidence. Understand science.**

<p align="center">
  <a href="https://evidencelens-website.ch6301019.workers.dev/"><strong>🌐 Open the Live Demo</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/ch6301019-crypto/EvidenceLens-Website">View Source Code</a>
</p>

EvidenceLens is a free, browser-based research-literacy workspace for students in **Classes 9–12**, teachers, and independent learners. It helps people investigate scientific claims, evaluate sources, organise supporting and opposing evidence, refine research questions, manage citations, and practise scientific reasoning.

It is designed to make research skills more approachable without requiring an account, paid services, or an external AI API for its core educational tools.

## What You Can Do

- **Claim Checker** — Break down a scientific claim, organise evidence on different sides, and identify gaps and limitations.
- **Source Evaluator** — Assess source quality using a transparent educational rubric.
- **Evidence Builder** — Structure arguments using Claim–Evidence–Reasoning (CER).
- **Research Question Builder** — Refine broad topics into clearer, more feasible research questions.
- **Citation Organizer** — Manage references and format standard APA-style citations when sufficient details are available.
- **My Research** — Organise research projects and save or restore workspace backups.
- **Research Report Generator** — Compile structured report drafts from saved project information.
- **Learning Hub** — Practise essential scientific research-literacy skills through lessons and quizzes.


## Screenshots

Here are screenshots of the EvidenceLens application:

![EvidenceLens interface screenshot 1](Screenshot%202026-11-26%20164750.png)

![EvidenceLens interface screenshot 2](Screenshot%202026-11-26%20164807.png)

![EvidenceLens interface screenshot 3](Screenshot%202026-11-26%20164824.png)


---

## 1. Project Overview

EvidenceLens is a free, browser-based scientific research-literacy platform designed to help students learn *how* to evaluate scientific information, inspect source quality, construct evidence-based arguments, refine research questions, organize references, and compile structured draft reports—without relying on external AI APIs, paid services, or mandatory user accounts.

## 2. Problem Being Addressed

School students regularly encounter scientific claims on social media, blogs, news websites, videos, research articles, and AI-generated summaries. Without structured training, it is easy to confuse correlation with causation, overlook small sample sizes or missing controls, miss conflicts of interest, or cite incomplete secondary summaries as settled proof.

## 3. Target Users

- **Primary Audience:** Students in **Classes 9–12** learning scientific inquiry and research writing.
- **Secondary Audience:** Science teachers demonstrating source evaluation in class, and independent learners practicing critical reading.

## 4. Educational Objectives

- Distinguish claims, facts, opinions, and interpretations.
- Trace secondary headlines back to primary research and methods.
- Apply transparent criteria (authorship, publication, date, evidence, methodology, references, conflicts of interest, reproducibility) when evaluating sources.
- Balance supporting evidence against opposing evidence and limitations.
- Turn broad curiosities into focused, feasible research questions.
- Maintain honest, accurately formatted citations without inventing missing metadata.

## 5. Implemented Features (Version 1)

1. **Home** — Problem overview across six media channels, four-step inquiry workflow, interactive feature cards, scientific literacy habits, privacy overview, and optional clearly labeled illustrative walkthrough loader.
2. **Claim Checker** — Organizes student-entered claims into Main Claim, Investigation Questions, Supporting Evidence, Opposing Evidence, Missing Information, Limitations, and an interactive Next Steps checklist. Never declares claims true, false, proven, or disproven.
3. **Source Evaluator** — Evaluates sources across 8 sections (19 criteria) with `Yes (2)`, `Partially (1)`, `No (0)`, and `Unable to determine (excluded from denominator)`, live section chart, further-investigation checklist, CSV/JSON export, and side-by-side comparison of two saved sources.
4. **Evidence Builder** — Claim-Evidence-Reasoning (CER) workspace separating supporting and opposing evidence entries, auto-saved Reasoning/Limitations/Unanswered Questions, printable layout, and CSV/JSON exports.
5. **Research Question Builder** — Rule-based 6-dimension evaluation (`Clarity`, `Focus`, `Feasibility`, `Evidence`, `Scope`, `Method`), deterministic wording templates, and 4-stage progression comparison (`Original Topic` → `First` → `Revised` → `Final`).
6. **Citation Organizer** — Personal reference manager with live APA-style formatting, explicit missing-field alerts, DOI normalization, search, source-type filter, sorting, copy-to-clipboard, and CSV/JSON export.
7. **My Research** — Personal project workspace with 5 statuses (`Planning`, `Researching`, `Analysing`, `Writing`, `Completed`), real dashboard counts, real activity log, association of saved items to projects, project search, and schema-validated JSON backup/restore (Merge or Replace with confirmation).
8. **Research Report Generator** — Compiles 13-section project reports from actual saved data, marks missing sections as incomplete, supports inline pre-export edits, print view, and downloads in `.html`, `.md`, and `.json`.
9. **Learning Hub** — Ten complete scientific literacy lessons (Primary vs Secondary Sources, Peer Review, Correlation vs Causation, Scientific Bias, Sample Size, Research Limitations, Confounding Variables, Reproducibility, Evidence-Based Conclusions, Scientific Misinformation), each with a 3-question quiz that reveals explanations only after submission and tracks real completion progress.
10. **About & Theme Support** — Scientific integrity commitments, local storage disclosure, quick research glossary, and persistent Light/Dark mode.

## 6. Technology Stack

- **Frontend:** React 19, TypeScript
- **Styling:** Tailwind CSS v4 (with `@custom-variant dark` class-based dark mode)
- **Icons:** Lucide React
- **Build Tool:** Vite 8
- **Persistence:** Browser `localStorage` (no external backend or database required)

## 7. Installation Instructions

```bash
npm install
npm run dev
```

For production verification:

```bash
npm run lint
npm run build
npm run preview
```

## 8. Project Structure

- `index.html` — Entry HTML, typography imports, and pre-paint theme initialization.
- `src/types/research.ts` — Domain TypeScript types for projects, claims, evaluations, arguments, questions, citations, and quiz progress.
- `src/data/` — Rubric criteria (`rubricCriteria.ts`), 10 learning lessons (`lessons.ts`), glossary (`glossary.ts`), and optional illustrative walkthrough (`illustrativeDemo.ts`).
- `src/utils/` — LocalStorage persistence & backup validator (`storage.ts`), APA formatter (`citationFormatter.ts`), rule-based question analyzer (`questionAnalyzer.ts`), and CSV/HTML/Markdown/JSON export utilities (`exportUtils.ts`).
- `src/context/ResearchContext.tsx` — Central workspace state, CRUD actions, confirmation dialog state, and toast feedback.
- `src/components/` — Reusable UI primitives (`CommonUI.tsx`) and navigation/footer (`Navbar.tsx`, `Footer.tsx`).
- `src/pages/` — All 9 main sections plus `ReportGeneratorPage.tsx`.

## 9. Local Storage Architecture

- `evidencelens_workspace_v1` stores all user projects, claims, source evaluations, evidence arguments, research questions, citations, lesson progress, and activity history as JSON.
- `evidencelens_theme` stores `'light'` or `'dark'`.
- All reads/writes are wrapped in `try/catch` blocks, and JSON imports pass runtime schema validation before merging or overwriting existing records.

## 10. Privacy Explanation

- **No mandatory account:** Students can work immediately without logging in or sharing personal details.
- **Local-only storage:** Notes and projects stay in the user's current browser and are not transmitted to external servers.
- **Storage limits:** Browser `localStorage` is not encrypted, is tied to a single browser/device, and can be erased if browser site data is cleared. Users should regularly download JSON backups from **My Research**.

## 11. Scientific Integrity Principles

- Never automatically declares claims true, false, proven, or disproven.
- Never fabricates scientific papers, author names, DOIs, sample sizes, or statistics.
- Explicitly distinguishes user-entered records, educational illustrative examples, and unverified external links.
- Treats source rubric tallies strictly as educational learning aids rather than peer-review replacements.

## 12. Known Limitations

- Data does not sync automatically between devices (export/import JSON is used to move work).
- Browser `localStorage` typically caps storage around ~5 MB per origin.
- External URLs and DOIs entered by students are not automatically fetched or verified against external academic databases.
- APA citation formatting covers standard core fields (author, year, title, publisher/journal, DOI/URL) rather than specialized edge cases like multi-volume legal briefs.

## 13. Future Roadmap (Planned — Not Yet Implemented)

- Optional teacher classroom rubric export templates.
- Support for additional citation styles (MLA and Chicago) alongside APA.
- Optional Crossref/DOAJ metadata lookup via user-initiated lookup when connected to the internet (with explicit user confirmation).
- Optional IndexedDB storage upgrade for larger multi-year student portfolios.

## 14. Instructions for Use

1. Start in **Learning Hub** to review core scientific literacy concepts, or go straight to **Claim Checker** to break down a statement.
2. Create a project in **My Research** to group related claims, source evaluations, CER arguments, research questions, and citations.
3. Open **Generate Report** from any project to preview, edit, print, or download your structured 13-section draft.
4. Export regular backups from **My Research → Export Workspace JSON**.

## 15. Free Static Deployment Guide & Hosting Limitations

EvidenceLens builds into a static client-side bundle (`dist/`) with no required server secrets or API keys:

```bash
npm run build
```

Free static hosting options (such as **GitHub Pages**, **Cloudflare Pages free tier**, or **Vercel/Netlify hobby tiers**) can serve the `dist` directory. Note that free tiers have provider-specific limits on monthly bandwidth, build minutes, custom domains, or commercial use—always verify current tier quotas before deploying for large classrooms.
