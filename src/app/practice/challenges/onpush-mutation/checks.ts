import type { ChallengeChecks } from '../../challenge.model';
import { expectThat } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: '"Level up" changes the card',
      async run(page) {
        page.sees('Boruto, level 1');
        await page.click('Level up');
        page.sees('Boruto, level 2');
        await page.click('Level up');
        page.sees('Boruto, level 3');
      },
    },
    {
      name: 'The object is replaced, not changed in place',
      run(page) {
        const inPlace = /\.level\s*(\+\+|\+=|=[^=])/.test(page.source);
        expectThat(!inPlace, 'The level is still changed in place.');
        const forced = /Eager|markForCheck|detectChanges/.test(page.source);
        expectThat(!forced, 'Fix the data, not the change detection.');
      },
    },
  ],
};

export default challenge;
