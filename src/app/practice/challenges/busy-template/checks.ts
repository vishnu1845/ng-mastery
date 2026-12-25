import type { ChallengeChecks } from '../../challenge.model';
import { expectSame, type LabPage } from '../../engine/lab-page';

const sorts = (page: LabPage) => page.logs.filter((line) => line === 'sorting').length;

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'Typing does not sort again',
      async run(page) {
        const before = sorts(page);
        for (const text of ['O', 'Oi', 'Oik']) await page.type('Your name', text);
        page.sees('Hello Oik');
        expectSame(sorts(page) - before, 0, 'The number of sorts while typing');
      },
    },
    {
      name: 'A new point sorts once, and the ranking is right',
      async run(page) {
        expectSame(page.texts('li')[0], 'Tsukishima: 25', 'The first place');
        const before = sorts(page);
        await page.click('Point for Kageyama');
        expectSame(page.texts('li')[1], 'Kageyama: 22', 'The second place');
        expectSame(sorts(page) - before, 1, 'The number of sorts for one point');
      },
    },
  ],
};

export default challenge;
