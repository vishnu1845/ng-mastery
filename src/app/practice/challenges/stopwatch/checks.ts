import type { ChallengeChecks } from '../../challenge.model';
import { expectThat, expectSame, type LabPage } from '../../engine/lab-page';

const time = (page: LabPage) => Number(page.texts('.time')[0]);

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'It runs and pauses',
      async run(page) {
        expectSame(page.texts('.time'), ['0.0'], 'The time at the start');
        await page.click('Start');
        await page.wait(450);
        await page.click('Pause');
        const paused = time(page);
        expectThat(paused >= 0.3 && paused <= 1.2, `After about half a second it shows ${paused}.`);
        await page.wait(300);
        expectSame(time(page), paused, 'The time after waiting in pause');
      },
    },
    {
      name: 'Starting again goes on from the same time',
      async run(page) {
        await page.click('Start');
        await page.wait(350);
        await page.click('Pause');
        const first = time(page);
        await page.wait(1000);
        await page.click('Start');
        await page.wait(250);
        await page.click('Pause');
        const second = time(page);
        const right = second > first && second < first + 0.9;
        expectThat(right, `It went from ${first} to ${second}, but the pause should not count.`);
      },
    },
    {
      name: '"Lap" adds the time to the list',
      async run(page) {
        await page.click('Start');
        await page.wait(250);
        await page.click('Lap');
        await page.wait(250);
        await page.click('Lap');
        const laps = page.texts('li').map(Number);
        expectSame(laps.length, 2, 'The number of laps');
        expectThat(laps[1] > laps[0], 'The second lap should be later than the first.');
      },
    },
    {
      name: '"Reset" stops it and clears everything',
      async run(page) {
        await page.click('Start');
        await page.wait(200);
        await page.click('Lap');
        expectSame(page.all('li').length, 1, 'The number of laps');
        await page.click('Reset');
        await page.wait(250);
        expectSame(page.texts('.time'), ['0.0'], 'The time');
        expectSame(page.all('li').length, 0, 'The number of laps after the reset');
        page.button('Start');
      },
    },
  ],
};

export default challenge;
