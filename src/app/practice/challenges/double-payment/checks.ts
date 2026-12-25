import type { ChallengeChecks } from '../../challenge.model';
import { Reply } from '../../engine/fake-api';
import { expectThat, expectSame } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'Three fast clicks send one payment',
      async run(page) {
        for (let i = 0; i < 3; i++) await page.click('Pay');
        await page.wait(600);
        expectSame(page.requests.length, 1, 'The number of payments sent');
        page.sees('Payments: 1');
      },
    },
    {
      name: 'The running payment is never cancelled',
      async run(page) {
        await page.click('Pay');
        await page.click('Pay');
        await page.wait(600);
        const cancelled = page.requests.some((request) => request.aborted);
        expectThat(!cancelled, 'A payment was cancelled half way.');
        expectSame(page.requests.length, 1, 'The number of payments sent');
      },
    },
    {
      name: 'After it finishes, paying again works',
      async run(page) {
        await page.click('Pay');
        await page.click('Pay');
        await page.wait(500);
        await page.click('Pay');
        await page.wait(500);
        page.sees('Payments: 2');
      },
    },
  ],
  api:
    () =>
    ({ method, path }) =>
      method === 'POST' && path === '/api/payments' ? new Reply(201, { ok: true }, 300) : undefined,
};

export default challenge;
