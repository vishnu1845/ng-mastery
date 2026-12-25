import type { ChallengeChecks } from '../../challenge.model';
import { expectSame } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'The whole list shows at the start',
      run(page) {
        expectSame(page.texts('li'), ['Naruto', 'Konohamaru', 'Gaara', 'Kankuro'], 'The list');
      },
    },
    {
      name: 'Each filter works alone',
      async run(page) {
        await page.click('Suna');
        expectSame(page.texts('li'), ['Gaara', 'Kankuro'], 'The list for Suna');
        await page.click('All villages');
        await page.click('Level 80+');
        expectSame(page.texts('li'), ['Naruto', 'Gaara'], 'The list for level 80+');
      },
    },
    {
      name: 'Both filters work together',
      async run(page) {
        await page.click('Level 80+');
        await page.click('Konoha');
        expectSame(page.texts('li'), ['Naruto'], 'The list');
        await page.click('Any level');
        expectSame(page.texts('li'), ['Naruto', 'Konohamaru'], 'The list with any level');
      },
    },
  ],
};

export default challenge;
