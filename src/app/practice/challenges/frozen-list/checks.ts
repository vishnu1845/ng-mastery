import type { ChallengeChecks } from '../../challenge.model';
import { expectThat } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: '"Recruit" changes the list, the size and the power',
      async run(page) {
        page.sees('Crew: 2, power: 2');
        await page.click('Recruit');
        page.sees('Nami, level 1');
        page.sees('Crew: 3, power: 3');
      },
    },
    {
      name: '"Promote Luffy" changes his level and the power',
      async run(page) {
        await page.click('Promote Luffy');
        await page.click('Promote Luffy');
        page.sees('Luffy, level 3');
        page.sees('Crew: 2, power: 4');
      },
    },
    {
      name: 'The old array is never changed in place',
      run(page) {
        expectThat(
          !/\.push\(|level\s*(\+\+|\+=)/.test(page.source),
          'The code still changes the array or a member in place.',
        );
      },
    },
  ],
};

export default challenge;
