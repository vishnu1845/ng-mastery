import type { ChallengeChecks } from '../../challenge.model';
import { expectSame } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'The list links to the detail pages',
      async run(page) {
        await page.click('Saitama');
        expectSame(page.url, '/heroes/2', 'The address');
        page.sees('Skill: One punch');
      },
    },
    {
      name: 'Opening an address directly works',
      startUrl: '/heroes/3',
      run(page) {
        page.sees('Mikasa');
        page.sees('Skill: Blades');
      },
    },
    {
      name: '"Next hero" updates the open page',
      startUrl: '/heroes/1',
      async run(page) {
        page.sees('Goku');
        await page.click('Next hero');
        page.sees('Saitama');
        page.doesNotSee('Goku');
        await page.click('Next hero');
        page.sees('Mikasa');
      },
    },
  ],
};

export default challenge;
