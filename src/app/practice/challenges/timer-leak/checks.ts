import type { ChallengeChecks } from '../../challenge.model';
import { expectThat, expectSame, type LabPage } from '../../engine/lab-page';

const ticks = (page: LabPage) => page.logs.filter((line) => line === 'tick').length;

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'The clock still ticks while it is visible',
      async run(page) {
        await page.wait(350);
        expectThat(ticks(page) >= 2, 'The clock should tick while it is on the page.');
      },
    },
    {
      name: 'Hiding the clock stops the timer',
      async run(page) {
        await page.wait(250);
        await page.click('Hide');
        const before = ticks(page);
        await page.wait(400);
        expectSame(ticks(page) - before, 0, 'The number of ticks after hiding');
      },
    },
    {
      name: 'Showing it again runs one timer, not two',
      async run(page) {
        await page.click('Hide');
        await page.click('Show');
        await page.click('Hide');
        await page.click('Show');
        const before = ticks(page);
        await page.wait(500);
        expectThat(ticks(page) - before <= 6, 'More than one timer is running.');
      },
    },
  ],
};

export default challenge;
