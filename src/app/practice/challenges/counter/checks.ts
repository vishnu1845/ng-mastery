import type { ChallengeChecks } from '../../challenge.model';
import { expectThat } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: '"Add one" and "Remove one" change the count',
      async run(page) {
        page.sees('Count: 0');
        await page.click('Add one');
        await page.click('Add one');
        page.sees('Count: 2');
        await page.click('Remove one');
        page.sees('Count: 1');
      },
    },
    {
      name: '"Double" always shows twice the count',
      async run(page) {
        for (let i = 0; i < 3; i++) await page.click('Add one');
        page.sees('Double: 6');
      },
    },
    {
      name: 'The count never goes below zero',
      async run(page) {
        await page.click('Add one');
        page.sees('Count: 1');
        await page.click('Remove one');
        const remove = page.button('Remove one') as HTMLButtonElement;
        if (!remove.disabled) await page.click(remove);
        page.sees('Count: 0');
        page.doesNotSee('-1');
      },
    },
    {
      name: '"Reset" goes back to zero',
      async run(page) {
        await page.click('Add one');
        page.sees('Count: 1');
        await page.click('Reset');
        page.sees('Count: 0');
      },
    },
    {
      name: 'The doubled value comes from computed()',
      run(page) {
        expectThat(/computed\(/.test(page.source), 'Use computed() for the doubled value.');
      },
    },
  ],
};

export default challenge;
