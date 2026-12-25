import type { ChallengeChecks } from '../../challenge.model';
import { expectThat, expectSame } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: "The switch starts with the form's value",
      run(page) {
        expectSame(page.texts('[role=switch]'), ['On'], 'The switch');
      },
    },
    {
      name: 'A click changes the value in the form',
      async run(page) {
        await page.click('Notifications');
        expectSame(page.texts('[role=switch]'), ['Off'], 'The switch');
        page.sees('Value: false');
        await page.click('Notifications');
        page.sees('Value: true');
      },
    },
    {
      name: 'The form can change the switch',
      async run(page) {
        await page.click('Turn off from outside');
        page.sees('Value: false');
        expectSame(page.texts('[role=switch]'), ['Off'], 'The switch');
        await page.click('Notifications');
        page.sees('Value: true');
      },
    },
    {
      name: 'A disabled control disables the switch',
      async run(page) {
        await page.click('Lock');
        const button = page.button('Notifications') as HTMLButtonElement;
        expectThat(button.disabled, 'The switch should be disabled.');
      },
    },
  ],
};

export default challenge;
