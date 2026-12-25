import type { ChallengeChecks } from '../../challenge.model';
import { Reply } from '../../engine/fake-api';
import { expectSame } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'Konoha works after two failed tries',
      async run(page) {
        await page.click('Konoha');
        await page.waitFor('Sunny');
        expectSame(page.requests.length, 3, 'The number of requests');
      },
    },
    {
      name: 'Ame never works: three tries, then the message',
      async run(page) {
        await page.click('Ame');
        await page.waitFor('Weather is not available');
        expectSame(page.requests.length, 3, 'The number of requests');
      },
    },
    {
      name: 'The buttons still work after an error',
      async run(page) {
        await page.click('Ame');
        await page.waitFor('Weather is not available');
        await page.click('Konoha');
        await page.waitFor('Sunny');
      },
    },
  ],
  api: () => {
    let tries = 0;
    return ({ path }) => {
      if (path === '/api/weather/ame') return new Reply(503, null, 20);
      if (path !== '/api/weather/konoha') return undefined;
      return ++tries < 3 ? new Reply(503, null, 20) : new Reply(200, { weather: 'Sunny' }, 20);
    };
  },
};

export default challenge;
