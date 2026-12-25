import type { ChallengeChecks } from '../../challenge.model';
import { Reply } from '../../engine/fake-api';
import { expectThat, expectSame } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'Typing shows the matching names',
      async run(page) {
        await page.type('Search', 'naruto');
        await page.waitFor('Naruto Shippuden');
        expectSame(page.all('li').length, 2, 'The number of results');
      },
    },
    {
      name: 'Fast typing sends one request, not one per letter',
      async run(page) {
        for (const text of ['n', 'na', 'nar', 'naru']) {
          await page.type('Search', text);
          await page.wait(40);
        }
        await page.wait(700);
        expectSame(page.requests.length, 1, 'The number of requests');
        expectSame(page.requests[0].query.get('q'), 'naru', 'The searched text');
      },
    },
    {
      name: 'A new search cancels the old request',
      async run(page) {
        await page.type('Search', 'slow');
        await page.until(() => page.requests.length === 1);
        await page.type('Search', 'bleach');
        await page.waitFor('Bleach');
        await page.wait(900);
        page.doesNotSee('Slow answer');
        expectThat(page.requests[0]?.aborted, 'The first request should be cancelled.');
      },
    },
  ],
  api:
    () =>
    ({ path, query }) => {
      if (path !== '/api/anime') return undefined;
      const q = (query.get('q') ?? '').toLowerCase();
      if (q === 'slow') return new Reply(200, ['Slow answer'], 1000);
      const names = ['Naruto', 'Naruto Shippuden', 'Bleach', 'Nana'];
      return names.filter((name) => name.toLowerCase().includes(q));
    },
};

export default challenge;
