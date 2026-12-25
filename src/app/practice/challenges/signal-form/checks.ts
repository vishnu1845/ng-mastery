import type { ChallengeChecks } from '../../challenge.model';
import { expectThat } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'A message appears only after leaving the field',
      async run(page) {
        page.doesNotSee('What is your name?');
        await page.blur('Name');
        page.sees('What is your name?');
        page.doesNotSee('13 or older');
      },
    },
    {
      name: 'The age has to be 13 or more',
      async run(page) {
        await page.type('Age', '12');
        await page.blur('Age');
        page.sees('You must be 13 or older');
        await page.type('Age', '13');
        page.doesNotSee('13 or older');
      },
    },
    {
      name: '"Join" works only for a valid form',
      async run(page) {
        const button = page.button('Join') as HTMLButtonElement;
        expectThat(button.disabled, 'The button should be disabled at the start.');
        await page.type('Name', 'Tanjiro');
        await page.type('Age', '15');
        await page.click('Join');
        page.sees('Welcome, Tanjiro');
      },
    },
    {
      name: 'It uses form() and [formField]',
      run(page) {
        expectThat(/\bform\(/.test(page.source), 'Create the form with form().');
        expectThat(/\[formField\]/.test(page.source), 'Connect the inputs with [formField].');
      },
    },
  ],
};

export default challenge;
