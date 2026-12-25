import type { ChallengeChecks } from '../../challenge.model';
import { expectThat } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'It says "Loading" before the first price',
      async run(page) {
        page.sees('Loading');
        await page.waitFor('100');
        page.doesNotSee('Loading');
      },
    },
    {
      name: 'It follows the prices, with Up and Down',
      async run(page) {
        await page.waitFor('120');
        page.sees('Up');
        await page.waitFor('90');
        page.sees('Down');
      },
    },
    {
      name: 'It uses toSignal(), no subscribe() and no async pipe',
      run(page) {
        expectThat(/toSignal\(/.test(page.source), 'Use toSignal().');
        expectThat(!/\.subscribe\(/.test(page.source), 'Do not subscribe by hand.');
        expectThat(!/\|\s*async/.test(page.source), 'Do not use the async pipe here.');
      },
    },
  ],
};

export default challenge;
