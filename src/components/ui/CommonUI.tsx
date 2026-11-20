import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Info,
  ShieldAlert,
  X,
} from 'lucide-react';
import { RESEARCH_GLOSSARY } from '../../data/glossary';
import { useResearch } from '../../context/ResearchContext';

export const EvidenceLensLogo: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle
      cx="17.5"
      cy="17.5"
      r="11.5"
      className="stroke-[#102A43] dark:stroke-[#E2E8F0]"
      strokeWidth="2.5"
    />
    <circle
      cx="17.5"
      cy="17.5"
      r="6.5"
      className="stroke-[#0F766E] dark:stroke-[#A7F3D0]"
      strokeWidth="1.75"
      strokeDasharray="2.5 2"
    />
    <circle cx="17.5" cy="17.5" r="2.2" className="fill-[#0F766E] dark:fill-[#A7F3D0]" />
    <circle cx="17.5" cy="11" r="1.4" className="fill-[#102A43] dark:fill-[#E2E8F0]" />
    <circle cx="23.5" cy="20.5" r="1.4" className="fill-[#102A43] dark:fill-[#E2E8F0]" />
    <path
      d="M26.2 26.2L34.5 34.5"
      className="stroke-[#0F766E] dark:stroke-[#A7F3D0]"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
  </svg>
);

export const PageHeader: React.FC<{
  title: string;
  description: string;
  kicker?: string;
  actions?: React.ReactNode;
}> = ({ title, description, kicker, actions }) => (
  <div className="mb-8 border-b border-slate-200 dark:border-slate-800 pb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
    <div className="max-w-3xl">
      {kicker && (
        <p className="text-xs font-medium text-[#0F766E] dark:text-[#A7F3D0] mb-1.5">
          {kicker}
        </p>
      )}
      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#102A43] dark:text-white text-balance">
        {title}
      </h1>
      <p className="mt-2 text-base text-[#627D98] dark:text-slate-300 leading-relaxed">
        {description}
      </p>
    </div>
    {actions && <div className="flex flex-wrap items-center gap-3 shrink-0">{actions}</div>}
  </div>
);

export const IntegrityNotice: React.FC<{
  message: string;
  variant?: 'neutral' | 'warning';
}> = ({ message, variant = 'neutral' }) => (
  <div
    className={`rounded-xl border px-4 py-3 text-sm flex items-start gap-3 ${
      variant === 'warning'
        ? 'bg-amber-50/80 border-amber-200 text-amber-950 dark:bg-amber-950/30 dark:border-amber-800/70 dark:text-amber-200'
        : 'bg-teal-50/70 border-teal-200/80 text-[#102A43] dark:bg-teal-950/30 dark:border-teal-800/60 dark:text-teal-100'
    }`}
  >
    <ShieldAlert
      className={`w-5 h-5 shrink-0 mt-0.5 ${
        variant === 'warning'
          ? 'text-amber-700 dark:text-amber-300'
          : 'text-[#0F766E] dark:text-[#A7F3D0]'
      }`}
      aria-hidden="true"
    />
    <p className="leading-relaxed">{message}</p>
  </div>
);

export const InfoTooltip: React.FC<{
  term: string;
  customText?: string;
}> = ({ term, customText }) => {
  const [open, setOpen] = useState(false);
  const glossary = RESEARCH_GLOSSARY[term];
  const text = customText || glossary?.definition || '';

  if (!text) return null;

  return (
    <span className="relative inline-flex items-center ml-1.5 align-middle">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setTimeout(() => setOpen(false), 180)}
        aria-label={`Explain term: ${term}`}
        aria-expanded={open}
        className="inline-flex items-center justify-center w-5 h-5 rounded-full text-[#627D98] hover:text-[#0F766E] dark:text-slate-400 dark:hover:text-[#A7F3D0] transition-colors"
      >
        <HelpCircle className="w-4 h-4" />
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute z-40 bottom-full left-1/2 -translate-x-1/2 mb-2 w-72 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#102A43] p-3 text-xs font-normal text-[#243B53] dark:text-slate-100 shadow-lg text-left leading-relaxed"
        >
          <span className="block font-semibold text-[#102A43] dark:text-white mb-1">{term}</span>
          <span>{text}</span>
          {glossary?.example && (
            <span className="block mt-1.5 text-[#627D98] dark:text-slate-300">
              Example: {glossary.example}
            </span>
          )}
        </span>
      )}
    </span>
  );
};

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#102A43]/60 px-6 py-10 text-center">
    <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-[#0F766E] dark:text-[#A7F3D0]">
      {icon}
    </div>
    <h3 className="text-base font-semibold text-[#102A43] dark:text-white">{title}</h3>
    <p className="mt-1.5 max-w-md mx-auto text-sm text-[#627D98] dark:text-slate-300 leading-relaxed">
      {description}
    </p>
    {action && <div className="mt-5 flex justify-center gap-3">{action}</div>}
  </div>
);

export const ConfirmDialog: React.FC = () => {
  const { confirmState, closeConfirm } = useResearch();

  useEffect(() => {
    if (!confirmState) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeConfirm();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmState, closeConfirm]);

  if (!confirmState) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#102A43] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <h2
            id="confirm-dialog-title"
            className="text-lg font-semibold text-[#102A43] dark:text-white"
          >
            {confirmState.title}
          </h2>
          <button
            type="button"
            onClick={closeConfirm}
            aria-label="Close confirmation dialog"
            className="p-1 rounded-lg text-[#627D98] hover:text-[#102A43] dark:text-slate-400 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="mt-3 text-sm text-[#243B53] dark:text-slate-200 leading-relaxed">
          {confirmState.message}
        </p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={closeConfirm}
            className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-sm font-medium text-[#243B53] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              confirmState.onConfirm();
              closeConfirm();
            }}
            className={`px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0 ${
              confirmState.tone === 'danger'
                ? 'bg-rose-700 hover:bg-rose-800'
                : 'bg-[#0F766E] hover:bg-[#0D625B]'
            }`}
          >
            {confirmState.confirmLabel || 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
};

export const ToastBanner: React.FC = () => {
  const { toast, dismissToast } = useResearch();

  if (!toast) return null;

  const styles =
    toast.tone === 'error'
      ? 'bg-rose-900 text-white border-rose-700'
      : toast.tone === 'info'
        ? 'bg-[#102A43] text-white border-slate-700'
        : 'bg-[#0F766E] text-white border-teal-600';

  const Icon =
    toast.tone === 'error'
      ? AlertCircle
      : toast.tone === 'info'
        ? Info
        : CheckCircle2;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border px-4 py-3 shadow-lg flex items-center gap-3 text-sm ${styles}`}
    >
      <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
      <span className="flex-1">{toast.message}</span>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Dismiss notification"
        className="p-1 rounded hover:bg-white/10"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
