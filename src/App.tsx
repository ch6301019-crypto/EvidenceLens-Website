import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import { ConfirmDialog, ToastBanner } from './components/ui/CommonUI';
import { ResearchProvider, useResearch } from './context/ResearchContext';
import { AboutPage } from './pages/AboutPage';
import { CitationOrganizerPage } from './pages/CitationOrganizerPage';
import { ClaimCheckerPage } from './pages/ClaimCheckerPage';
import { EvidenceBuilderPage } from './pages/EvidenceBuilderPage';
import { HomePage } from './pages/HomePage';
import { LearningHubPage } from './pages/LearningHubPage';
import { MyResearchPage } from './pages/MyResearchPage';
import { ReportGeneratorPage } from './pages/ReportGeneratorPage';
import { ResearchQuestionBuilderPage } from './pages/ResearchQuestionBuilderPage';
import { SourceEvaluatorPage } from './pages/SourceEvaluatorPage';

class AppErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message || 'An unexpected interface error occurred.' };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Handled gracefully via fallback UI
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F7FAFC] dark:bg-[#0B1929] p-6">
          <div className="max-w-md w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#102A43] p-6 space-y-4">
            <h1 className="text-xl font-bold text-[#102A43] dark:text-white">
              Something went wrong in EvidenceLens
            </h1>
            <p className="text-sm text-[#627D98] dark:text-slate-300">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-[#0F766E] text-white text-sm font-semibold"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const PageRouter: React.FC = () => {
  const { currentPage } = useResearch();

  switch (currentPage) {
    case 'home':
      return <HomePage />;
    case 'claim-checker':
      return <ClaimCheckerPage />;
    case 'source-evaluator':
      return <SourceEvaluatorPage />;
    case 'evidence-builder':
      return <EvidenceBuilderPage />;
    case 'question-builder':
      return <ResearchQuestionBuilderPage />;
    case 'citation-organizer':
      return <CitationOrganizerPage />;
    case 'my-research':
      return <MyResearchPage />;
    case 'learning-hub':
      return <LearningHubPage />;
    case 'about':
      return <AboutPage />;
    case 'report-generator':
      return <ReportGeneratorPage />;
  }
};

export default function App() {
  return (
    <AppErrorBoundary>
      <ResearchProvider>
        <div className="min-h-screen flex flex-col bg-[#F7FAFC] text-[#243B53] dark:bg-[#0B1929] dark:text-[#E2E8F0] transition-colors">
          <Navbar />
          <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
            <PageRouter />
          </main>
          <Footer />
          <ConfirmDialog />
          <ToastBanner />
        </div>
      </ResearchProvider>
    </AppErrorBoundary>
  );
}
