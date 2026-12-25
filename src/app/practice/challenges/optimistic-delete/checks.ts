import type { ChallengeChecks } from '../../challenge.model';
import { Reply } from '../../engine/fake-api';
import { expectThat, expectSame } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'The row disappears at once',
      async run(page) {
        await page.click('Delete Train');
        expectSame(page.all('li').length, 2, 'The number of rows right after the click');
        await page.wait(400);
        expectSame(page.all('li').length, 2, 'The number of rows after the answer');
        expectSame(page.requests[0]?.method, 'DELETE', 'The request');
      },
    },
    {
      name: 'When the server refuses, the row comes back in its place',
      async run(page) {
        await page.click('Delete Secret plan');
        expectSame(page.all('li').length, 2, 'The number of rows right after the click');
        await page.waitFor('Could not delete "Secret plan"');
        expectThat(
          page.texts('li')[1]?.startsWith('Secret plan'),
          'The row should be second again.',
        );
      },
    },
    {
      name: 'A delete that worked in the meantime stays deleted',
      async run(page) {
        await page.click('Delete Secret plan');
        await page.click('Delete Train');
        await page.waitFor('Could not delete');
        await page.wait(300);
        expectSame(page.all('li').length, 2, 'The number of rows');
        const back = page.texts('li').some((text) => text.startsWith('Train'));
        expectThat(!back, '"Train" was deleted, but it came back.');
      },
    },
  ],
  api:
    () =>
    ({ method, path }) => {
      if (method !== 'DELETE') return undefined;
      return path === '/api/notes/2' ? new Reply(403, null, 200) : new Reply(204, null, 100);
    },
};

export default challenge;
