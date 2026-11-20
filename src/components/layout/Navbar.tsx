import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ClipboardCheck,
  FileSearch,
  FileText,
  HelpCircle,
  Menu,
  Moon,
  Scale,
  Sun,
  X,
} from 'lucide-react';
import { useResearch } from '../../context/ResearchContext';
import { PageId } from '../../types/research';
import { EvidenceLensLogo } from '../ui/CommonUI';

const RESEARCH_TOOLS: Array<{
  id: PageId;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'claim-checker',
    label: 'Claim Checker',
    description: 'Break down scientific statements and missing evidence',
    icon: FileSearch,
  },
  {
    id: 'source-evaluator',
    label: 'Source Evaluator',
    description: 'Assess 8 reliability criteria and compare two sources',
    icon: ClipboardCheck,
  },
  {
    id: 'evidence-builder',
    label: 'Evidence Builder',
    description: 'Organize Claim-Evidence-Reasoning arguments',
    icon: Scale,
  },
  {
    id: 'question-builder',
    label: 'Research Question Builder',
    description: 'Turn broad topics into focused, feasible questions',
    icon: HelpCircle,
  },
  {
    id: 'citation-organizer',
    label: 'Citation Organizer',
    description: 'Manage references and format APA citations',
    icon: BookOpen,
  },
  {
    id: 'report-generator',
    label: 'Report Generator',
    description: 'Compile saved project work into a structured report',
    icon: FileText,
  },
];

const TOOL_PAGE_IDS: PageId[] = [
  'claim-checker',
  'source-evaluator',
  'evidence-builder',
  'question-builder',
  'citation-organizer',
  'report-generator',
];

export const Navbar: React.FC = () => {
  const { currentPage, navigateTo, theme, toggleTheme, storageWarning } = useResearch();
  const [toolsOpen, setToolsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isToolActive = TOOL_PAGE_IDS.includes(currentPage);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setToolsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setToolsOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSelectPage = (page: PageId) => {
    navigateTo(page);
    setToolsOpen(false);
    setMobileOpen(false);
  };

  const navButtonClass = (active: boolean) =>
    `relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 ${
      active
        ? 'border-[#0F766E] text-[#102A43] dark:border-[#A7F3D0] dark:text-white'
        : 'border-transparent text-[#627D98] hover:text-[#102A43] dark:text-slate-300 dark:hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#102A43]/95 backdrop-blur-sm no-print">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Logo & Wordmark */}
        <button
          type="button"
          onClick={() => handleSelectPage('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 rounded-lg py-1"
          aria-label="EvidenceLens Home"
        >
          <EvidenceLensLogo className="w-8 h-8 shrink-0" />
          <span className="font-display text-lg font-bold tracking-tight text-[#102A43] dark:text-white">
            EvidenceLens
          </span>
        </button>

        {/* Zone 2: Primary Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Main navigation">
          <button
            type="button"
            onClick={() => handleSelectPage('home')}
            className={navButtonClass(currentPage === 'home')}
            aria-current={currentPage === 'home' ? 'page' : undefined}
          >
            Home
          </button>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setToolsOpen((o) => !o)}
              aria-expanded={toolsOpen}
              aria-haspopup="menu"
              className={`inline-flex items-center gap-1.5 ${navButtonClass(isToolActive)}`}
            >
              <span>Research Tools</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-150 ${toolsOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {toolsOpen && (
              <div
                role="menu"
                className="absolute left-0 mt-2 w-80 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#102A43] p-2 shadow-xl"
              >
                {RESEARCH_TOOLS.map((tool) => {
                  const Icon = tool.icon;
                  const active = currentPage === tool.id;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      role="menuitem"
                      onClick={() => handleSelectPage(tool.id)}
                      className={`w-full flex items-start gap-3 rounded-lg p-2.5 text-left transition-colors ${
                        active
                          ? 'bg-teal-50 text-[#0F766E] dark:bg-teal-950/60 dark:text-[#A7F3D0]'
                          : 'text-[#243B53] hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <Icon className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                      <div>
                        <div className="text-sm font-semibold leading-tight">{tool.label}</div>
                        <div className="text-xs text-[#627D98] dark:text-slate-400 mt-0.5">
                          {tool.description}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleSelectPage('my-research')}
            className={navButtonClass(currentPage === 'my-research')}
            aria-current={currentPage === 'my-research' ? 'page' : undefined}
          >
            My Research
          </button>

          <button
            type="button"
            onClick={() => handleSelectPage('learning-hub')}
            className={navButtonClass(currentPage === 'learning-hub')}
            aria-current={currentPage === 'learning-hub' ? 'page' : undefined}
          >
            Learning Hub
          </button>

          <button
            type="button"
            onClick={() => handleSelectPage('about')}
            className={navButtonClass(currentPage === 'about')}
            aria-current={currentPage === 'about' ? 'page' : undefined}
          >
            About
          </button>
        </nav>

        {/* Zone 3: Theme Toggle & Primary Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 text-[#243B53] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Sun className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleSelectPage('claim-checker')}
            className="hidden sm:inline-flex items-center px-4 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D625B] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
          >
            Start Investigating
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 text-[#102A43] dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {storageWarning && (
        <div className="bg-amber-50 dark:bg-amber-950/60 border-t border-amber-200 dark:border-amber-800 px-4 py-2 text-xs text-amber-900 dark:text-amber-200 text-center">
          {storageWarning}
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] px-4 py-4 space-y-1 max-h-[80vh] overflow-y-auto"
        >
          <button
            type="button"
            onClick={() => handleSelectPage('home')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
              currentPage === 'home'
                ? 'bg-teal-50 text-[#0F766E] dark:bg-teal-950/60 dark:text-[#A7F3D0]'
                : 'text-[#243B53] dark:text-slate-200'
            }`}
          >
            Home
          </button>

          <div className="pt-2 pb-1 px-3 text-xs font-semibold text-[#627D98] dark:text-slate-400">
            Research Tools
          </div>
          {RESEARCH_TOOLS.map((tool) => {
            const Icon = tool.icon;
            const active = currentPage === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => handleSelectPage(tool.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium ${
                  active
                    ? 'bg-teal-50 text-[#0F766E] dark:bg-teal-950/60 dark:text-[#A7F3D0]'
                    : 'text-[#243B53] dark:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{tool.label}</span>
              </button>
            );
          })}

          <div className="border-t border-slate-200 dark:border-slate-800 my-2 pt-2 space-y-1">
            {(
              [
                { id: 'my-research', label: 'My Research' },
                { id: 'learning-hub', label: 'Learning Hub' },
                { id: 'about', label: 'About' },
              ] as Array<{ id: PageId; label: string }>
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectPage(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                  currentPage === item.id
                    ? 'bg-teal-50 text-[#0F766E] dark:bg-teal-950/60 dark:text-[#A7F3D0]'
                    : 'text-[#243B53] dark:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
};
