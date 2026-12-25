import type { ChallengeChecks } from '../../challenge.model';
import { expectThat } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'The email message appears after leaving the field, not before',
      async run(page) {
        page.doesNotSee('Enter a valid email');
        await page.type('Email', 'nope');
        await page.blur('Email');
        page.sees('Enter a valid email');
        page.doesNotSee('At least 6 characters');
      },
    },
    {
      name: 'A short password shows its message',
      async run(page) {
        await page.type('Password', '123');
        await page.blur('Password');
        page.sees('At least 6 characters');
        await page.type('Password', '123456');
        page.doesNotSee('At least 6 characters');
      },
    },
    {
      name: '"Log in" works only for a valid form',
      async run(page) {
        const button = page.button('Log in') as HTMLButtonElement;
        expectThat(button.disabled, 'The button should be disabled at the start.');
        await page.type('Email', 'naruto@konoha.jp');
        await page.type('Password', 'ramen123');
        await page.click('Log in');
        page.sees('Welcome, naruto@konoha.jp');
      },
    },
  ],
};

export default challenge;
