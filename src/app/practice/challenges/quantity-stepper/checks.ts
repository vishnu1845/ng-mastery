import type { ChallengeChecks } from '../../challenge.model';
import { expectThat, expectSame, type LabPage } from '../../engine/lab-page';

async function clickIfEnabled(page: LabPage, name: string): Promise<void> {
  const button = page.button(name) as HTMLButtonElement;
  if (!button.disabled) await page.click(button);
}

const challenge: ChallengeChecks = {
  checks: [
    {
      name: '"More" and "Less" change the quantity and the total',
      async run(page) {
        page.sees('Total: 120');
        await page.click('More');
        expectSame(page.texts('strong'), ['2'], 'The quantity');
        page.sees('Total: 240');
        await page.click('Less');
        page.sees('Total: 120');
      },
    },
    {
      name: 'It stops at 5 and at 0',
      async run(page) {
        for (let i = 0; i < 7; i++) await clickIfEnabled(page, 'More');
        expectSame(page.texts('strong'), ['5'], 'The quantity after many clicks on More');
        for (let i = 0; i < 9; i++) await clickIfEnabled(page, 'Less');
        expectSame(page.texts('strong'), ['0'], 'The quantity after many clicks on Less');
      },
    },
    {
      name: 'The stepper talks to its parent with output()',
      run(page) {
        expectThat(/=\s*output[<(]/.test(page.source), 'Create the event with output().');
        expectThat(/\.emit\(/.test(page.source), 'Send the new number with emit().');
      },
    },
  ],
};

export default challenge;
