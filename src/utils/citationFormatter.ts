import { CitationRecord } from '../types/research';

export interface FormattedCitationResult {
  formatted: string;
  isComplete: boolean;
  missingFields: string[];
  doiDisplay: string | null;
}

export function normalizeDoi(doiInput: string): string | null {
  const trimmed = doiInput.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  const cleaned = trimmed.replace(/^doi:\s*/i, '');
  return `https://doi.org/${cleaned}`;
}

export function formatApaCitation(
  citation: Pick<
    CitationRecord,
    'authors' | 'year' | 'title' | 'publisherOrJournal' | 'doi' | 'url' | 'accessDate'
  >
): FormattedCitationResult {
  const missingFields: string[] = [];

  const authors = citation.authors.trim();
  const year = citation.year.trim();
  const title = citation.title.trim();
  const publisher = citation.publisherOrJournal.trim();
  const doiRaw = citation.doi.trim();
  const url = citation.url.trim();
  const accessDate = citation.accessDate.trim();

  if (!authors) missingFields.push('Author(s)');
  if (!year) missingFields.push('Publication year');
  if (!title) missingFields.push('Title');
  if (!publisher) missingFields.push('Journal or publisher');

  const authorPart = authors || '[Author missing]';
  const yearPart = year ? `(${year})` : '([Year missing])';
  const titlePart = title ? `${title.replace(/\.$/, '')}.` : '[Title missing].';
  const publisherPart = publisher
    ? `${publisher.replace(/\.$/, '')}.`
    : '[Journal or publisher missing].';

  const doiDisplay = doiRaw ? normalizeDoi(doiRaw) : null;

  const segments = [authorPart, yearPart + '.', titlePart, publisherPart];

  if (doiDisplay) {
    segments.push(doiDisplay);
  } else if (url) {
    if (accessDate) {
      segments.push(`Retrieved ${accessDate}, from ${url}`);
    } else {
      segments.push(url);
    }
  }

  return {
    formatted: segments.join(' '),
    isComplete: missingFields.length === 0,
    missingFields,
    doiDisplay,
  };
}
