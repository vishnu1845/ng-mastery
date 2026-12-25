/** One message of the Angular compiler, positioned in the reader's file. */
export interface Problem {
  /** "NG8002" or "TS2339". */
  code: string;
  message: string;
  severity: 'error' | 'warning';
  /** Character offsets in the source. */
  from: number;
  to: number;
  /** 1-based, for the problem list. */
  line: number;
}

export interface CompileResult {
  /** The compiled module; null when there are errors. */
  js: string | null;
  problems: Problem[];
  /** How long the compiler worked, in milliseconds. */
  ms: number;
}

export interface Suggestion {
  label: string;
  /** TypeScript's name for it: "method", "property", "class", "function", "const"… */
  kind: string;
  /** The package to import it from, when the file doesn't import it yet. */
  source?: string;
}

/** From the page to the compiler worker. */
export type WorkerRequest =
  | { kind: 'compile'; id: number; source: string }
  | { kind: 'suggest'; id: number; source: string; position: number };

/** From the compiler worker to the page. */
export type WorkerMessage =
  | { kind: 'ready' }
  | { kind: 'failed'; message: string }
  | { kind: 'compiled'; id: number; result: CompileResult }
  | { kind: 'suggested'; id: number; result: Suggestion[] };
