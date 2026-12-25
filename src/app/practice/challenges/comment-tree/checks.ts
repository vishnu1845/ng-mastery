import type { ChallengeChecks } from '../../challenge.model';
import { expectThat, expectSame } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'All six comments show, nested to the third level',
      run(page) {
        page.sees('What a drag');
        page.sees('Every single day');
        page.sees('Please rest');
        const deepest = page
          .all('ul ul ul')
          .some((list) => list.innerText.includes('Snack first?'));
        expectThat(deepest, '"Snack first?" should be three lists deep.');
      },
    },
    {
      name: 'It counts all comments',
      run(page) {
        page.sees('6 comments');
      },
    },
    {
      name: 'Hiding the replies of one comment leaves the others',
      async run(page) {
        await page.click('Hide replies');
        page.doesNotSee('Get up, lazy');
        page.doesNotSee('Snack first?');
        page.sees('What a drag');
        page.sees('Please rest');
        await page.click('Show replies');
        page.sees('Snack first?');
      },
    },
    {
      name: 'Only comments with replies have a button',
      run(page) {
        expectSame(page.all('button').length, 3, 'The number of buttons');
      },
    },
  ],
};

export default challenge;
