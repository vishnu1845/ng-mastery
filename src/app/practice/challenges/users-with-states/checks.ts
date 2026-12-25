import type { ChallengeChecks } from '../../challenge.model';
import { Reply } from '../../engine/fake-api';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'It shows "Loading…" and then the names',
      async run(page) {
        await page.click('Red team');
        page.sees('Loading');
        await page.waitFor('Naruto');
        page.sees('Sakura');
        page.doesNotSee('Loading');
      },
    },
    {
      name: 'An empty team says "No users yet"',
      async run(page) {
        page.doesNotSee('No users yet');
        await page.click('Blue team');
        await page.waitFor('No users yet');
      },
    },
    {
      name: 'A failed request shows the message, without "Loading…"',
      async run(page) {
        await page.click('Green team');
        await page.waitFor('Could not load the users');
        page.doesNotSee('Loading');
      },
    },
    {
      name: '"Try again" loads the same team again',
      async run(page) {
        await page.click('Green team');
        await page.waitFor('Could not load the users');
        await page.click('Try again');
        await page.waitFor('Rock Lee');
        page.doesNotSee('Could not load');
      },
    },
  ],
  api: () => {
    let greenTries = 0;
    return ({ path }) => {
      if (path === '/api/teams/red/users') {
        return [
          { id: 1, name: 'Naruto' },
          { id: 2, name: 'Sakura' },
        ];
      }
      if (path === '/api/teams/blue/users') return [];
      if (path !== '/api/teams/green/users') return undefined;
      return greenTries++ ? [{ id: 3, name: 'Rock Lee' }] : new Reply(500, { error: 'Down' });
    };
  },
};

export default challenge;
