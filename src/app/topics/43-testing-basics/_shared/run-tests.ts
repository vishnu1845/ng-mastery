// SECTION A TINY TEST RUNNER IN THE PAGE
// The assertions are Vitest's own `expect` and `vi` (from the testing lab bundle), so the
// pass/fail results and the failure messages are exactly what `ng test` prints, without colors.

/** One test: a name and a function that throws when it fails. */
export interface TestCase {
  name: string;
  fn: () => unknown;
}

export interface TestResult {
  name: string;
  passed: boolean;
  /** The first line of the failure message. */
  message: string;
  /** The whole failure message, as Vitest prints it. */
  details: string;
}

/** Vitest's assertion API: `expect`, `vi`, from the testing lab bundle. */
export { loadVitest } from './lab';

/** Removes terminal colors from a message. */
// eslint-disable-next-line no-control-regex -- terminal color codes start with the ESC character
export const plain = (text: string) => text.replace(/\u001b\[[0-9;]*m/g, '');

/** Runs one function and returns its failure message, or null when it passes. */
export async function failure(fn: () => unknown): Promise<string | null> {
  try {
    await fn();
    return null;
  } catch (error) {
    return plain(error instanceof Error ? error.message : String(error));
  }
}

/** Runs the tests one after another, like a test file. */
export async function runTests(tests: TestCase[]): Promise<TestResult[]> {
  const results: TestResult[] = [];
  for (const test of tests) {
    const message = await failure(test.fn);
    results.push({
      name: test.name,
      passed: message === null,
      message: message?.split('\n')[0] ?? '',
      details: message ?? '',
    });
  }
  return results;
}

/** "3 passed, 1 failed", the way the test summary counts. */
export function summary(results: TestResult[]): string {
  const failed = results.filter((result) => !result.passed).length;
  return `${results.length - failed} passed, ${failed} failed`;
}
