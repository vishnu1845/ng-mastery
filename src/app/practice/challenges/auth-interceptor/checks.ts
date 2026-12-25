import type { ChallengeChecks } from '../../challenge.model';
import { Reply } from '../../engine/fake-api';
import { expectSame } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'After logging in, the token is sent',
      async run(page) {
        await page.click('Log in');
        await page.click('Missions');
        await page.waitFor('Find the cat');
        expectSame(page.requests[0].headers.get('authorization'), 'Bearer kage-7', 'The header');
      },
    },
    {
      name: 'Logged out, there is no header (and logging in fixes it)',
      async run(page) {
        await page.click('Missions');
        await page.waitFor('Not allowed');
        expectSame(page.requests[0].headers.get('authorization'), null, 'The header');
        await page.click('Log in');
        await page.click('Missions');
        await page.waitFor('Find the cat');
      },
    },
    {
      name: 'The public address never gets the token',
      async run(page) {
        await page.click('Log in');
        await page.click('Missions');
        await page.waitFor('Find the cat');
        await page.click('News');
        await page.waitFor('Festival tonight');
        expectSame(page.requests[1].headers.get('authorization'), null, 'The public header');
      },
    },
  ],
  api:
    () =>
    ({ path, headers }) => {
      if (path === '/api/public/news') return { text: 'Festival tonight' };
      if (path !== '/api/missions') return undefined;
      const allowed = headers.get('authorization') === 'Bearer kage-7';
      return allowed ? { text: 'Find the cat' } : new Reply(401);
    },
};

export default challenge;
