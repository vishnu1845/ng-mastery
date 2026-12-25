import type { ChallengeChecks } from '../../challenge.model';
import { expectSame } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'The app starts on Home',
      run(page) {
        page.sees('Welcome home');
        expectSame(page.texts('a.active'), ['Home'], 'The active link');
      },
    },
    {
      name: 'The links change the page and the active link',
      async run(page) {
        await page.click('Shows');
        page.sees('All shows');
        page.doesNotSee('Welcome home');
        expectSame(page.url, '/shows', 'The address');
        expectSame(page.texts('a.active'), ['Shows'], 'The active link');
      },
    },
    {
      name: 'An unknown address shows "Nothing here"',
      startUrl: '/no-such-page',
      run(page) {
        page.sees('Nothing here');
      },
    },
  ],
};

export default challenge;
