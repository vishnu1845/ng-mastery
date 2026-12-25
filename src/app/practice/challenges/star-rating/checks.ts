import type { ChallengeChecks } from '../../challenge.model';
import { expectSame, type LabPage } from '../../engine/lab-page';

const stars = (page: LabPage) => page.texts('app-stars button').join('');

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'It starts with 3 filled stars out of 5',
      run(page) {
        expectSame(stars(page), '★★★☆☆', 'The stars');
      },
    },
    {
      name: 'Clicking a star sets the rating, here and in the parent',
      async run(page) {
        await page.click('4 stars');
        expectSame(stars(page), '★★★★☆', 'The stars');
        page.sees('Your rating: 4');
        await page.click('1 star');
        page.sees('Your rating: 1');
      },
    },
    {
      name: 'Clicking the current rating again clears it',
      async run(page) {
        await page.click('3 stars');
        expectSame(stars(page), '☆☆☆☆☆', 'The stars');
        page.sees('Your rating: 0');
      },
    },
    {
      name: 'The parent can change it too',
      async run(page) {
        await page.click('Perfect!');
        expectSame(stars(page), '★★★★★', 'The stars');
      },
    },
  ],
};

export default challenge;
