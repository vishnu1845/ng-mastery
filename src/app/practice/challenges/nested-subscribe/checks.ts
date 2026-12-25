import type { ChallengeChecks } from '../../challenge.model';
import { Reply } from '../../engine/fake-api';
import { expectThat } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'A click shows the hero, without a nested subscribe()',
      async run(page) {
        await page.click('Saitama');
        await page.waitFor('Saitama 9999');
        const count = page.source.match(/\.subscribe\(/g)?.length ?? 0;
        expectThat(count <= 1, 'There is still a subscribe() inside a subscribe().');
      },
    },
    {
      name: 'After two quick clicks, the last one stays',
      async run(page) {
        await page.click('Goku');
        await page.click('Saitama');
        await page.wait(900);
        page.sees('Saitama 9999');
      },
    },
    {
      name: 'The old request is cancelled',
      async run(page) {
        await page.click('Goku');
        await page.click('Saitama');
        await page.wait(200);
        expectThat(
          page.requests[0]?.aborted,
          'The second click should cancel the request for Goku.',
        );
      },
    },
  ],
  api:
    () =>
    ({ path }) => {
      if (path === '/api/heroes/1') return new Reply(200, { name: 'Goku', power: 9001 }, 600);
      if (path === '/api/heroes/2') return new Reply(200, { name: 'Saitama', power: 9999 }, 100);
      return undefined;
    },
};

export default challenge;
