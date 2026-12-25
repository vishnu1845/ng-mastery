import type { ChallengeChecks } from '../challenge.model';
import { CheckFailure, type Check, LabPage, withoutComments } from './lab-page';
import { LabFrame } from './lab-frame';
import type { LabManifest } from './practice-engine';

export interface CheckResult {
  passed: boolean;
  /** Why it failed, in words for the reader. */
  message?: string;
}

const TIMEOUT = 8000;

/**
 * Runs the checks one after another in a frame nobody sees. Every check starts the app from
 * scratch, so one check can't break the next.
 */
export async function runChecks(
  js: string,
  source: string,
  { checks, api }: ChallengeChecks,
  manifest: LabManifest,
  onResult: (index: number, result: CheckResult) => void,
): Promise<boolean> {
  const host = document.createElement('div');
  host.className = 'lab-offscreen';
  host.ariaHidden = 'true';
  host.inert = true;
  document.body.append(host);

  let allPassed = true;
  try {
    const frame = await LabFrame.create(host, { manifest, title: 'Checks', api });
    await frame.load(js);
    const page = new LabPage(frame, withoutComments(source));
    for (const [index, check] of checks.entries()) {
      const result = await runCheck(check, frame, page);
      allPassed &&= result.passed;
      onResult(index, result);
    }
  } finally {
    host.remove();
  }
  return allPassed;
}

async function runCheck(check: Check, frame: LabFrame, page: LabPage): Promise<CheckResult> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new CheckFailure('This took too long.')), TIMEOUT);
  });
  try {
    await Promise.race([
      (async () => {
        await frame.mount(check.startUrl);
        await page.settle();
        await check.run(page);
      })(),
      timeout,
    ]);
    return { passed: true };
  } catch (error) {
    // Angular's own error usually explains the failure better than the check does
    const [appError] = page.errors;
    const text = (error as Error).message ?? String(error);
    return { passed: false, message: appError ? `${text}\n${firstLine(appError)}` : text };
  } finally {
    clearTimeout(timer);
  }
}

const firstLine = (text: string) => text.split('\n')[0].replace(/\s*Find more at \S+$/, '');
