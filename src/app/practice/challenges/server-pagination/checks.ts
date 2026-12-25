import type { ChallengeChecks } from '../../challenge.model';
import { expectThat, expectSame, type LabPage } from '../../engine/lab-page';

const isOff = (page: LabPage, name: string) => (page.button(name) as HTMLButtonElement).disabled;

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'The first page shows three names',
      async run(page) {
        await page.waitFor('Bleach');
        expectSame(page.texts('li'), ['Naruto', 'Bleach', 'One Piece'], 'The names');
        page.sees('Page 1 of 3');
      },
    },
    {
      name: '"Next" and "Previous" move between the pages',
      async run(page) {
        await page.waitFor('Bleach');
        await page.click('Next');
        await page.waitFor('Death Note');
        page.sees('Page 2 of 3');
        page.doesNotSee('Bleach');
        await page.click('Previous');
        await page.waitFor('Bleach');
      },
    },
    {
      name: 'The buttons are disabled at both ends',
      async run(page) {
        await page.waitFor('Bleach');
        expectThat(isOff(page, 'Previous'), '"Previous" should be disabled on page 1.');
        await page.click('Next');
        await page.waitFor('Death Note');
        await page.click('Next');
        await page.waitFor('Haikyu');
        page.sees('Page 3 of 3');
        expectThat(isOff(page, 'Next'), '"Next" should be disabled on the last page.');
      },
    },
    {
      name: 'The page and the limit are sent to the server',
      async run(page) {
        await page.waitFor('Bleach');
        expectSame(page.requests[0].query.get('page'), '1', 'The page parameter');
        expectSame(page.requests[0].query.get('limit'), '3', 'The limit parameter');
      },
    },
  ],
  api:
    () =>
    ({ path, query }) => {
      if (path !== '/api/shows') return undefined;
      const limit = Number(query.get('limit') ?? 10);
      const start = (Number(query.get('page') ?? 1) - 1) * limit;
      const shows = [
        'Naruto',
        'Bleach',
        'One Piece',
        'Death Note',
        'Mob Psycho',
        'Trigun',
        'Haikyu',
      ];
      return { items: shows.slice(start, start + limit), total: shows.length };
    },
};

export default challenge;
