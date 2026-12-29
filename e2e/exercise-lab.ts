import type { Problem, WorkerMessage } from '../src/app/practice/_lab/lab-messages';
import type { LabManifest } from '../src/app/practice/engine/practice-engine';
import { runChecks } from '../src/app/practice/engine/run-checks';
import { parseExercises } from '../src/app/practice/exercises/exercise-content';
import type { Exercise } from '../src/app/practice/exercises/exercise.model';

// PROVES EXERCISES IN A BROWSER, with the same compiler, frame and checks as the site.
// exercises.spec.ts bundles this file and calls proveExercises() in an empty page.

type Compiled = { js: string | null; problems: Problem[] };
let lab: Promise<{ manifest: LabManifest; compile(source: string): Promise<Compiled> }>;

async function startLab() {
  const manifest = (await (await fetch('/practice-lab/manifest.json')).json()) as LabManifest;
  const worker = new Worker(
    `/practice-lab/${manifest.compiler}?types=/practice-lab/${manifest.types}`,
    { type: 'module' },
  );
  const answer = (wanted: (message: WorkerMessage) => boolean) =>
    new Promise<WorkerMessage>((resolve) => {
      const listen = ({ data }: MessageEvent<WorkerMessage>) => {
        if (!wanted(data)) return;
        worker.removeEventListener('message', listen);
        resolve(data);
      };
      worker.addEventListener('message', listen);
    });
  await answer(({ kind }) => kind === 'ready');

  let id = 0;
  return {
    manifest,
    async compile(source: string) {
      const request = { kind: 'compile', id: ++id, source } as const;
      const done = answer((message) => 'id' in message && message.id === request.id);
      worker.postMessage(request);
      return ((await done) as unknown as { result: Compiled }).result;
    },
  };
}

/** What went wrong with each check: "" is a pass. */
async function run(source: string, { checks, api }: Exercise): Promise<string[]> {
  const { manifest, compile } = await (lab ??= startLab());
  const { js, problems } = await compile(source);
  const errors = problems.filter(({ severity }) => severity === 'error');
  if (js === null) {
    const codes = errors.map(({ code }) => code);
    const text = errors
      .map(({ code, message, line }) => `line ${line} ${code} ${message}`)
      .join('; ');
    return checks.map(({ compilerSays }) =>
      compilerSays && codes.includes(compilerSays) ? '' : `does not compile: ${text}`,
    );
  }
  const results = checks.map(({ compilerSays }) =>
    compilerSays ? `should not compile (${compilerSays}), but it does` : 'did not run',
  );
  await runChecks(js, source, { checks, api }, manifest, (index, { passed, message }) => {
    if (!checks[index].compilerSays) results[index] = passed ? '' : (message ?? 'failed');
  });
  return results;
}

/** Every problem in one exercises.md, in words; an empty list means all of it is proven. */
async function proveExercises(markdown: string): Promise<string[]> {
  const problems: string[] = [];
  for (const exercise of parseExercises(markdown)) {
    const say = (text: string) => problems.push(`"${exercise.title}": ${text}`);
    const { kind, code, checks, solution = '', answers = [] } = exercise;
    const failures = (results: string[]) =>
      results.flatMap((result, i) => (result ? [`${checks[i].name || 'proof'}: ${result}`] : []));

    if (kind === 'predict') {
      if (answers.length < 3) say('needs at least 3 answers');
      if (answers.filter(({ right }) => right).length !== 1) say('needs exactly one right answer');
      for (const failure of failures(await run(code, exercise)))
        say(`the answer is not true: ${failure}`);
    } else {
      for (const failure of failures(await run(solution, exercise)))
        say(`the solution fails: ${failure}`);
      if (!failures(await run(code, exercise)).length) say('the starter already passes');
    }
  }
  return problems;
}

Object.assign(window, { proveExercises });
