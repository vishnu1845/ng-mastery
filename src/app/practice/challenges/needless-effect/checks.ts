import type { ChallengeChecks } from '../../challenge.model';
import { expectThat, type LabPage } from '../../engine/lab-page';

function expectNoEffect(page: LabPage): void {
  expectThat(!/\beffect\(/.test(page.source), 'Derive the values with computed() instead.');
}

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'The customer pays the new total',
      async run(page) {
        page.sees('Total: 100');
        await page.click(/gift wrap/);
        page.sees('Total: 150');
        page.sees('Paid: 150');
      },
    },
    {
      name: 'The total and the message follow every book',
      async run(page) {
        page.sees('Delivery: 40');
        await page.click(/Add a book/);
        await page.click(/Add a book/);
        page.sees('Total: 300');
        page.sees('Free delivery!');
        expectNoEffect(page);
      },
    },
    {
      name: 'There is no effect() left',
      run: expectNoEffect,
    },
  ],
};

export default challenge;
