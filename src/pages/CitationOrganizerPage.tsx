import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Search,
  Trash2,
} from 'lucide-react';
import {
  EmptyState,
  InfoTooltip,
  IntegrityNotice,
  PageHeader,
} from '../components/ui/CommonUI';
import { useResearch } from '../context/ResearchContext';
import { CitationRecord, SourceType } from '../types/research';
import { formatApaCitation } from '../utils/citationFormatter';
import { downloadFile, exportCitationsCsv } from '../utils/exportUtils';
import { isValidHttpUrl } from '../utils/storage';

const SOURCE_TYPES: SourceType[] = [
  'Peer-reviewed research paper',
  'Review article',
  'Government publication',
  'University publication',
  'Scientific organisation',
  'News article',
  'Educational website',
  'Blog',
  'Social media post',
  'Other',
];

export const CitationOrganizerPage: React.FC = () => {
  const { workspace, saveCitation, deleteCitation, requestConfirm, showToast } = useResearch();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [authors, setAuthors] = useState('');
  const [year, setYear] = useState('');
  const [publisherOrJournal, setPublisherOrJournal] = useState('');
  const [doi, setDoi] = useState('');
  const [url, setUrl] = useState('');
  const [sourceType, setSourceType] = useState<SourceType>('Peer-reviewed research paper');
  const [accessDate, setAccessDate] = useState('');
  const [notes, setNotes] = useState('');
  const [projectId, setProjectId] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Search, filter, sort
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'title' | 'author' | 'year'>('title');

  const liveApa = useMemo(
    () =>
      formatApaCitation({
        authors,
        year,
        title,
        publisherOrJournal,
        doi,
        url,
        accessDate,
      }),
    [authors, year, title, publisherOrJournal, doi, url, accessDate]
  );

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setAuthors('');
    setYear('');
    setPublisherOrJournal('');
    setDoi('');
    setUrl('');
    setSourceType('Peer-reviewed research paper');
    setAccessDate('');
    setNotes('');
    setProjectId('');
    setFormError(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Please enter the source title.');
      return;
    }
    if (!isValidHttpUrl(url)) {
      setFormError('Original URL must begin with http:// or https://.');
      return;
    }

    const existing = editingId ? workspace.citations.find((c) => c.id === editingId) : undefined;

    saveCitation({
      id: editingId || undefined,
      projectId: projectId || undefined,
      title: title.trim(),
      authors: authors.trim(),
      year: year.trim(),
      publisherOrJournal: publisherOrJournal.trim(),
      doi: doi.trim(),
      url: url.trim(),
      sourceType,
      accessDate: accessDate.trim(),
      notes: notes.trim(),
      isIllustrativeDemo: existing?.isIllustrativeDemo,
    });

    showToast(editingId ? 'Citation updated.' : 'Reference saved to Citation Organizer.');
    resetForm();
  };

  const loadForEdit = (c: CitationRecord) => {
    setEditingId(c.id);
    setTitle(c.title);
    setAuthors(c.authors);
    setYear(c.year);
    setPublisherOrJournal(c.publisherOrJournal);
    setDoi(c.doi);
    setUrl(c.url);
    setSourceType(c.sourceType);
    setAccessDate(c.accessDate);
    setNotes(c.notes);
    setProjectId(c.projectId || '');
    setFormError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Formatted citation copied to clipboard.');
    } catch {
      showToast('Could not access clipboard; you can select and copy the text manually.', 'error');
    }
  };

  const handleDelete = (c: CitationRecord) => {
    requestConfirm({
      title: 'Delete Citation?',
      message: `Remove "${c.title}" from your Citation Organizer?`,
      confirmLabel: 'Delete Citation',
      tone: 'danger',
      onConfirm: () => {
        deleteCitation(c.id);
        if (editingId === c.id) resetForm();
        showToast('Citation deleted.', 'info');
      },
    });
  };

  const filteredCitations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return workspace.citations
      .filter((c) => {
        if (filterType !== 'ALL' && c.sourceType !== filterType) return false;
        if (!q) return true;
        return (
          c.title.toLowerCase().includes(q) ||
          c.authors.toLowerCase().includes(q) ||
          c.publisherOrJournal.toLowerCase().includes(q) ||
          c.doi.toLowerCase().includes(q) ||
          c.notes.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'author') return (a.authors || '').localeCompare(b.authors || '');
        if (sortBy === 'year') return (b.year || '').localeCompare(a.year || '');
        return a.title.localeCompare(b.title);
      });
  }, [workspace.citations, searchQuery, filterType, sortBy]);

  const handleExportCsv = () => {
    if (workspace.citations.length === 0) return;
    const csv = exportCitationsCsv(workspace.citations);
    downloadFile(csv, 'evidencelens-citations.csv', 'text/csv;charset=utf-8');
    showToast('Citations exported as CSV.');
  };

  const handleExportJson = () => {
    if (workspace.citations.length === 0) return;
    downloadFile(
      JSON.stringify(workspace.citations, null, 2),
      'evidencelens-citations.json',
      'application/json'
    );
    showToast('Citations exported as JSON.');
  };

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Investigation Tool 05"
        title="Citation Organizer"
        description="Store references manually, link them to projects, search or filter by source type, and generate basic APA-style citations without inventing missing metadata."
        actions={
          workspace.citations.length > 0 && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#102A43] text-xs font-semibold text-[#102A43] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#102A43] text-xs font-semibold text-[#102A43] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </button>
            </div>
          )
        }
      />

      <IntegrityNotice message="Source details entered by the user; independent verification has not been performed. Missing author, year, or publisher fields are flagged rather than guessed." />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Add / Edit Citation Form */}
        <section className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#102A43] dark:text-white">
              {editingId ? 'Edit Reference' : 'Add Reference'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-medium text-[#627D98] hover:text-[#102A43] dark:text-slate-300"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSave} className="space-y-4" noValidate>
            {formError && (
              <div
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/50 px-3 py-2 text-xs text-rose-900 dark:text-rose-200"
              >
                {formError}
              </div>
            )}

            <div>
              <label
                htmlFor="cit-title"
                className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
              >
                Title <span className="text-rose-600">*</span>
              </label>
              <input
                id="cit-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Full article, book, or report title"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="cit-authors"
                  className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
                >
                  Author(s)
                </label>
                <input
                  id="cit-authors"
                  type="text"
                  value={authors}
                  onChange={(e) => setAuthors(e.target.value)}
                  placeholder="e.g., Patel, R., & Nair, S."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="cit-year"
                  className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
                >
                  Year
                </label>
                <input
                  id="cit-year"
                  type="text"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  placeholder="e.g., 2024"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="cit-publisher"
                className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
              >
                Journal or Publisher
              </label>
              <input
                id="cit-publisher"
                type="text"
                value={publisherOrJournal}
                onChange={(e) => setPublisherOrJournal(e.target.value)}
                placeholder="Journal name, university press, or organisation"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="cit-doi"
                  className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
                >
                  DOI
                  <InfoTooltip term="DOI" />
                </label>
                <input
                  id="cit-doi"
                  type="text"
                  value={doi}
                  onChange={(e) => setDoi(e.target.value)}
                  placeholder="10.xxxx/xxxxx (optional)"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="cit-access"
                  className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
                >
                  Access Date
                </label>
                <input
                  id="cit-access"
                  type="date"
                  value={accessDate}
                  onChange={(e) => setAccessDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="cit-url"
                className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
              >
                Original URL
              </label>
              <input
                id="cit-url"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="cit-type"
                  className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
                >
                  Source Type
                </label>
                <select
                  id="cit-type"
                  value={sourceType}
                  onChange={(e) => setSourceType(e.target.value as SourceType)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                >
                  {SOURCE_TYPES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="cit-project"
                  className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
                >
                  Research Project
                </label>
                <select
                  id="cit-project"
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
                >
                  <option value="">Unassigned</option>
                  {workspace.projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="cit-notes"
                className="block text-sm font-medium text-[#102A43] dark:text-slate-100 mb-1"
              >
                Personal Notes
              </label>
              <textarea
                id="cit-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Key takeaway, methodology note, or why this source matters"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
              />
            </div>

            {/* Live APA Preview */}
            <div className="rounded-lg bg-[#F7FAFC] dark:bg-[#0B1929] border border-slate-200 dark:border-slate-800 p-3 space-y-1.5">
              <div className="text-xs font-semibold text-[#0F766E] dark:text-[#A7F3D0]">
                APA-Style Citation Preview
              </div>
              <p className="text-xs text-[#243B53] dark:text-slate-200 leading-relaxed break-words">
                {liveApa.formatted}
              </p>
              {!liveApa.isComplete && (
                <p className="text-[11px] text-amber-700 dark:text-amber-300 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>Incomplete citation — missing: {liveApa.missingFields.join(', ')}</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-[#0F766E] hover:bg-[#0D625B] text-white font-semibold text-sm transition-colors"
            >
              {editingId ? 'Update Reference' : 'Save Reference'}
            </button>
          </form>
        </section>

        {/* Right: Search, Filter, Sort & Saved List */}
        <section className="lg:col-span-7 space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#627D98] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search references..."
                aria-label="Search references"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] pl-9 pr-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
              />
            </div>

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              aria-label="Filter by source type"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
            >
              <option value="ALL">All Source Types</option>
              {SOURCE_TYPES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'title' | 'author' | 'year')}
              aria-label="Sort references"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1929] px-3 py-2 text-sm text-[#243B53] dark:text-slate-100"
            >
              <option value="title">Sort by Title (A–Z)</option>
              <option value="author">Sort by Author (A–Z)</option>
              <option value="year">Sort by Year (Newest)</option>
            </select>
          </div>

          {filteredCitations.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="w-5 h-5" />}
              title={
                workspace.citations.length === 0
                  ? 'No references saved yet'
                  : 'No references match your filter'
              }
              description={
                workspace.citations.length === 0
                  ? 'Add a paper, website, or report on the left to build your bibliography.'
                  : 'Try clearing the search box or switching source type filter.'
              }
            />
          ) : (
            <div className="space-y-4">
              {filteredCitations.map((c) => {
                const apa = formatApaCitation(c);
                const linkedProject = workspace.projects.find((p) => p.id === c.projectId);
                return (
                  <article
                    key={c.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#102A43] p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="text-xs text-[#627D98] dark:text-slate-400">
                          {c.sourceType}
                          {linkedProject ? ` · Project: ${linkedProject.title}` : ''}
                          {c.isIllustrativeDemo ? ' · Illustrative Example' : ''}
                        </div>
                        <h3 className="text-base font-semibold text-[#102A43] dark:text-white mt-0.5">
                          {c.title}
                        </h3>
                      </div>
                      {!apa.isComplete && (
                        <span className="text-xs font-medium text-amber-700 dark:text-amber-300">
                          Incomplete citation ({apa.missingFields.join(', ')})
                        </span>
                      )}
                    </div>

                    <div className="rounded-lg bg-[#F7FAFC] dark:bg-[#0B1929]/70 border border-slate-200 dark:border-slate-800 p-3 text-xs text-[#243B53] dark:text-slate-200 leading-relaxed break-words">
                      {apa.formatted}
                    </div>

                    {c.notes && (
                      <p className="text-xs text-[#627D98] dark:text-slate-300">
                        <span className="font-semibold">Notes:</span> {c.notes}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                      <button
                        type="button"
                        onClick={() => handleCopy(apa.formatted)}
                        className="inline-flex items-center gap-1 font-semibold text-[#0F766E] dark:text-[#A7F3D0] hover:underline"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Citation</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => loadForEdit(c)}
                        className="inline-flex items-center gap-1 font-medium text-[#243B53] dark:text-slate-200 hover:underline"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      {apa.doiDisplay && (
                        <a
                          href={apa.doiDisplay}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono-tabular text-[#0F766E] dark:text-[#A7F3D0] hover:underline"
                        >
                          <span>DOI</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {c.url && (
                        <a
                          href={c.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#0F766E] dark:text-[#A7F3D0] hover:underline"
                        >
                          <span>Source URL</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(c)}
                        className="inline-flex items-center gap-1 font-medium text-rose-700 dark:text-rose-300 hover:underline ml-auto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
