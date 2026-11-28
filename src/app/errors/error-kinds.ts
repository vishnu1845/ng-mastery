import { AngularError, ErrorKind } from './angular-errors';

interface KindInfo {
  /** "Build error" */
  label: string;
  /** Group heading on the index page. */
  plural: string;
  /** One line under the group heading. */
  meaning: string;
  /** Where the reader sees the message. */
  where: string;
  /** What the Angular CLI prints in front of the code. */
  prefix: string;
}

export const ERROR_KINDS: Record<ErrorKind, KindInfo> = {
  build: {
    label: 'Build error',
    plural: 'Build errors',
    meaning: 'The build stops. Nothing runs until they are fixed.',
    where: 'In the terminal, from ng build or ng serve',
    prefix: '✘ [ERROR]',
  },
  warning: {
    label: 'Build warning',
    plural: 'Build warnings',
    meaning: 'The build finishes, but the code almost certainly does not do what you meant.',
    where: 'In the terminal, from ng build or ng serve. The build still finishes.',
    prefix: '▲ [WARNING]',
  },
  runtime: {
    label: 'Runtime error',
    plural: 'Runtime errors',
    meaning: 'The app builds fine, then fails while it runs. Some are checked only in development.',
    where: 'In the browser console, in a development build',
    prefix: '',
  },
};

/** Index page order: what stops you first comes first. */
export const KIND_ORDER: ErrorKind[] = ['build', 'warning', 'runtime'];

// SEARCH: a pasted message, a code, part of a code, or plain words
const FULL_CODE = /\b(?:NG|TS)\d{4,5}\b/g;
const PARTIAL_CODE = /^(?:NG|TS)?\d{1,5}$/;

export function searchErrors(errors: AngularError[], query: string): AngularError[] {
  const text = query.trim().toUpperCase();
  if (!text) return errors;

  // "ERROR NG0201: No provider found…" → exactly NG0201
  const codes = text.match(FULL_CODE);
  if (codes) return errors.filter((entry) => codes.includes(entry.code));

  // "0201" or "NG02" → every code that contains it
  if (PARTIAL_CODE.test(text)) return errors.filter((entry) => entry.code.includes(text));

  // Words: each one must appear somewhere in the entry
  const words = text.toLowerCase().split(/\s+/);
  return errors.filter((entry) => {
    const haystack = [
      entry.title,
      entry.summary,
      ...entry.cases.map((errorCase) => errorCase.message),
    ]
      .join(' ')
      .toLowerCase();
    return words.every((word) => haystack.includes(word));
  });
}

/** Codes in the query that the index has no page for, e.g. a pasted NG0302. */
export function unknownCodes(errors: AngularError[], query: string): string[] {
  const codes = query.toUpperCase().match(FULL_CODE) ?? [];
  return [...new Set(codes)].filter((code) => !errors.some((entry) => entry.code === code));
}
