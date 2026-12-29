import { type ApiHandler, Reply } from '../engine/fake-api';
import type { Exercise, ExerciseKind } from './exercise.model';
import { parseCheck } from './steps';

const KINDS: Record<string, ExerciseKind> = { Write: 'write', Fix: 'fix', Predict: 'predict' };
const FENCE = /^```\w*\n([\s\S]*?)^```/m;

/**
 * Reads an exercises.md. Each exercise is "# Write|Fix|Predict: Title", the task, then
 * "## Code", "## Solution" or "## Answers", "## Checks", "## Hint", "## Why" and maybe "## API".
 */
export function parseExercises(markdown: string): Exercise[] {
  return markdown
    .split(/^# /m)
    .slice(1)
    .map((text) => parseExercise(text));
}

function parseExercise(text: string): Exercise {
  const [head, ...chunks] = text.split(/^## /m);
  const [heading, ...task] = head.split('\n');
  const [, kindName, title] = /^(\w+): (.+)$/.exec(heading.trim()) ?? [];
  const kind = KINDS[kindName];
  if (!kind) throw new Error(`Start with "# Write:", "# Fix:" or "# Predict:", not "${heading}"`);

  const sections = new Map(
    chunks.map((chunk) => {
      const newline = chunk.indexOf('\n');
      return [chunk.slice(0, newline).trim(), chunk.slice(newline + 1).trim()];
    }),
  );
  const need = (name: string) => {
    const section = sections.get(name);
    if (!section) throw new Error(`"${title}" has no "## ${name}" section`);
    return section;
  };
  const code = (name: string) => (FENCE.exec(`${need(name)}\n`)?.[1] ?? '').trimEnd();
  const api = sections.get('API');

  return {
    slug: slugOf(title),
    kind,
    title,
    task: task.join('\n').trim(),
    code: code('Code'),
    checks: listOf(need('Checks')).map(parseCheck),
    why: need('Why'),
    ...(kind === 'predict'
      ? { answers: listOf(need('Answers')).map(parseAnswer) }
      : { solution: code('Solution'), hint: need('Hint') }),
    ...(api && { api: () => parseApi(FENCE.exec(`${api}\n`)?.[1] ?? '') }),
  };
}

/** "- one" lines; a line can go on over the next lines. */
function listOf(section: string): string[] {
  return section
    .split(/^- /m)
    .slice(1)
    .map((item) => item.replace(/\s+/g, ' ').trim());
}

function parseAnswer(line: string) {
  const [, mark, text] = /^\[([ x])\] (.+)$/.exec(line) ?? [];
  if (!text) throw new Error(`Write an answer as "- [ ] text" or "- [x] text", not "${line}"`);
  return { text, right: mark === 'x' };
}

/**
 * The backend of an exercise, one address per line:
 *   GET /api/heroes 200 100ms [{ "name": "Naruto" }]
 * The status (200) and the delay (100ms) can be left out. "?" and "*" work as in file names.
 */
function parseApi(text: string): ApiHandler {
  const routes = text
    .split('\n')
    .filter((line) => line.trim())
    .map((line) => {
      const match = /^([A-Z]+) (\S+)(?: (\d{3}))?(?: (\d+)ms)?(?: (.+))?$/.exec(line);
      if (!match)
        throw new Error(`Write an address as "GET /api/x 200 100ms {json}", not "${line}"`);
      const [, method, path, status, delay, body] = match;
      return {
        method,
        path: new RegExp(`^${path.replace(/[.?+]/g, '\\$&').replace(/\*/g, '[^/]+')}$`),
        reply: new Reply(
          Number(status ?? 200),
          body ? JSON.parse(body) : null,
          Number(delay ?? 100),
        ),
      };
    });
  return ({ method, path, query }) => {
    const url = query.size ? `${path}?${query}` : path;
    const matches = (route: (typeof routes)[number]) =>
      route.method === method && (route.path.test(url) || route.path.test(path));
    return routes.find(matches)?.reply;
  };
}

const slugOf = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
