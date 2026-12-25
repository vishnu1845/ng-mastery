import type { ChallengeChecks } from '../../challenge.model';
import { expectThat, expectSame } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'It shows the time as mm:ss',
      async run(page) {
        expectSame(page.texts('.time'), ['01:05'], 'The time for 65 seconds');
        await page.type('Seconds', '600');
        expectSame(page.texts('.time'), ['10:00'], 'The time for 600 seconds');
      },
    },
    {
      name: 'It counts down, and "Pause" stops it',
      async run(page) {
        await page.type('Seconds', '10');
        await page.click('Start');
        await page.click('Start');
        await page.wait(1300);
        await page.click('Pause');
        const [paused] = page.texts('.time');
        const right = ['00:09', '00:08'].includes(paused);
        expectThat(right, `After about a second it shows ${paused}.`);
        await page.wait(1200);
        expectSame(page.texts('.time'), [paused], 'The time while paused');
      },
    },
    {
      name: 'At zero it says "Time is up!" and stays there',
      async run(page) {
        page.doesNotSee('Time is up!');
        await page.type('Seconds', '1');
        await page.click('Start');
        await page.waitFor('Time is up!', 2500);
        await page.wait(1200);
        expectSame(page.texts('.time'), ['00:00'], 'The time');
      },
    },
    {
      name: '"Reset" goes back to the seconds in the box',
      async run(page) {
        await page.type('Seconds', '5');
        await page.click('Start');
        await page.wait(1300);
        await page.click('Reset');
        await page.wait(1200);
        expectSame(page.texts('.time'), ['00:05'], 'The time');
      },
    },
  ],
};

export default challenge;
