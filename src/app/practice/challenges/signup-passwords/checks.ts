import type { ChallengeChecks } from '../../challenge.model';
import { expectThat } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'Different passwords show the message after leaving the field',
      async run(page) {
        await page.type('Password', 'ramen123');
        page.doesNotSee("don't match");
        await page.type('Repeat password', 'ramen124');
        await page.blur('Repeat password');
        page.sees("The passwords don't match");
        await page.type('Repeat password', 'ramen123');
        page.doesNotSee("don't match");
      },
    },
    {
      name: 'An invalid form is not sent, and shows what is wrong',
      async run(page) {
        await page.click('Sign up');
        page.doesNotSee('Account created');
        const messages = page.all('.error').length;
        expectThat(messages >= 2, 'Show a message with the class "error" for name and password.');
      },
    },
    {
      name: 'A valid form creates the account',
      async run(page) {
        await page.type('Name', 'Hinata');
        await page.type('Password', 'byakugan');
        await page.type('Repeat password', 'byakugan');
        await page.click('Sign up');
        page.sees('Account created for Hinata');
      },
    },
    {
      name: 'It is a reactive form',
      run(page) {
        expectThat(/\[formGroup\]/.test(page.source), 'Connect the form with [formGroup].');
        expectThat(!/ngModel/.test(page.source), 'Use formControlName instead of ngModel.');
      },
    },
  ],
};

export default challenge;
