import type { ChallengeChecks } from '../../challenge.model';
import { expectThat, expectSame } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'It lists the shows',
      run(page) {
        expectSame(page.all('li').length, 2, 'The number of rows');
        page.sees('One Piece');
        page.sees('Death Note');
      },
    },
    {
      name: '"Add" puts a new show at the end, but never an empty one',
      async run(page) {
        await page.type('Show', 'Bleach');
        await page.click('Add');
        expectSame(page.all('li').length, 3, 'The number of rows');
        expectThat(
          page.texts('li')[2].startsWith('Bleach'),
          'The new show should be the last row.',
        );
        await page.type('Show', '  ');
        await page.click('Add');
        expectSame(page.all('li').length, 3, 'The number of rows after adding only spaces');
      },
    },
    {
      name: '"Remove" takes away only that show',
      async run(page) {
        await page.click('Remove');
        page.doesNotSee('One Piece');
        page.sees('Death Note');
      },
    },
    {
      name: 'An empty list says "Nothing to watch"',
      async run(page) {
        page.doesNotSee('Nothing to watch');
        await page.click('Remove');
        await page.click('Remove');
        page.sees('Nothing to watch');
      },
    },
  ],
};

export default challenge;
