import { expectSame, expectThat, type LabPage } from '../engine/lab-page';
import type { ExerciseCheck } from './exercise.model';

type Step = (page: LabPage, ...words: string[]) => Promise<void> | void;

// WHAT A CHECK CAN SAY. Every "…" is one argument.
const STEPS: [RegExp, Step][] = [
  // using the page
  [
    /^click "([^"]+)"(?: (\d+) times)?$/,
    async (page, name, times) => {
      for (let i = 0; i < Number(times ?? 1); i++) await page.click(name);
    },
  ],
  [/^type "([^"]*)" in "([^"]+)"$/, (page, value, field) => page.type(field, value)],
  [/^choose "([^"]+)" in "([^"]+)"$/, (page, value, field) => page.type(field, value)],
  [/^tick "([^"]+)"$/, (page, field) => page.tick(field)],
  [/^leave "([^"]+)"$/, (page, field) => page.blur(field)],
  [/^press Enter in "([^"]+)"$/, (page, field) => page.enter(field)],
  [/^press "([^"]+)"$/, (page, key) => page.press(key)],
  [/^hover "([^"]+)"$/, (page, selector) => page.hover(page.find(selector))],
  [/^wait (\d+)$/, (page, ms) => page.wait(Number(ms))],
  [/^wait for "([^"]+)"$/, (page, text) => page.waitFor(text)],

  // reading the page
  [/^see "([^"]+)"$/, (page, text) => page.sees(text)],
  [/^don't see "([^"]+)"$/, (page, text) => page.doesNotSee(text)],
  [
    /^"([^"]+)" is (disabled|enabled)$/,
    (page, name, state) => {
      const { disabled } = page.button(name) as HTMLButtonElement;
      expectThat(disabled === (state === 'disabled'), `"${name}" should be ${state} now.`);
    },
  ],
  [
    /^"([^"]+)" holds "([^"]*)"$/,
    (page, name, value) => expectSame(page.field(name).value, value, `The "${name}" field`),
  ],
  [
    /^(\d+) of "([^"]+)"$/,
    (page, count, selector) =>
      expectSame(page.all(selector).length, Number(count), `The number of <${selector}> elements`),
  ],
  [
    /^"([^"]+)" says "([^"]*)"$/,
    (page, selector, text) => expectSame(page.texts(selector)[0], text, `The <${selector}>`),
  ],
  [
    /^style ([\w-]+) of "([^"]+)" is( not)? "([^"]+)"$/,
    (page, name, selector, not, value) => {
      const now = page.document.defaultView!.getComputedStyle(page.find(selector));
      const actual = now.getPropertyValue(name);
      const what = `The ${name} of <${selector}>`;
      if (not) expectThat(actual !== value, `${what} should not be ${value}.`);
      else expectSame(actual, value, what);
    },
  ],
  [/^title is "([^"]+)"$/, (page, title) => expectSame(page.document.title, title, 'The title')],
  [/^address is "([^"]+)"$/, (page, url) => expectSame(page.url + page.search, url, 'The address')],

  // the console and the network
  [
    // '…' for a line with quotes in it: log '{"name":"Goku"}'
    /^log (?:"([^"]*)"|'([^']*)')$/,
    (page, lines, quoted) =>
      expectSame(page.logs.join(', '), lines ?? quoted, 'The console, line by line,'),
  ],
  [
    /^log has "([^"]+)"$/,
    (page, text) =>
      expectThat(
        page.logs.some((line) => line.includes(text)),
        `The console should show "${text}". It shows: ${page.logs.join(', ') || 'nothing'}.`,
      ),
  ],
  [
    /^error "([^"]+)"$/,
    (page, text) =>
      expectThat(
        page.errors.some((line) => line.includes(text)),
        `The console should show the error ${text}.`,
      ),
  ],
  [/^no errors$/, (page) => expectSame(page.errors.length, 0, 'The number of errors')],
  [
    /^sent "([^"]*)"$/,
    (page, requests) =>
      expectSame(
        page.requests
          .map(({ method, path, query }) => `${method} ${path}${query.size ? `?${query}` : ''}`)
          .join(', '),
        requests,
        'The requests',
      ),
  ],

  // the code itself, only when the point is how it is written
  [
    /^code has "([^"]+)"$/,
    (page, text) => expectThat(page.source.includes(text), `Use ${named(text)} in your code.`),
  ],
  [
    /^code has no "([^"]+)"$/,
    (page, text) =>
      expectThat(!page.source.includes(text), `Your code should not use ${named(text)}.`),
  ],
];

const COMPILER = /^compiler says "([^"]+)"$/;
const START = /^open "([^"]+)"$/;

/**
 * One line of "## Checks": the name the reader sees, then the steps.
 *   Adding raises the total | click "Add" | see "Total: 1"
 * A line that starts with a step has no name (the proof of a predict exercise).
 */
export function parseCheck(line: string): ExerciseCheck {
  const parts = line.split(' | ').map((part) => part.trim());
  const name = isStep(parts[0]) ? '' : parts.shift()!;
  const startUrl = START.exec(parts[0] ?? '')?.[1];
  if (startUrl) parts.shift();
  const compilerSays = COMPILER.exec(parts[0] ?? '')?.[1];
  if (compilerSays) parts.shift();

  const steps = parts.map(parseStep);
  if (!steps.length && !compilerSays) throw new Error(`This check has no steps: ${line}`);
  return {
    name,
    startUrl,
    compilerSays,
    async run(page) {
      for (const step of steps) await step(page);
    },
  };
}

function isStep(text: string): boolean {
  return [COMPILER, START, ...STEPS.map(([pattern]) => pattern)].some((step) => step.test(text));
}

function parseStep(text: string): (page: LabPage) => Promise<void> | void {
  for (const [pattern, step] of STEPS) {
    const match = pattern.exec(text);
    if (match) return (page) => step(page, ...match.slice(1));
  }
  throw new Error(`Unknown step: ${text}`);
}

/** For messages: "computed(" → computed(). */
const named = (text: string) => (text.endsWith('(') ? `${text})` : text);
