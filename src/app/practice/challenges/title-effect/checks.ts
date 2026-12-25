import type { ChallengeChecks } from '../../challenge.model';
import { expectSame } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'The title starts as "(3) Inbox"',
      run(page) {
        expectSame(page.document.title, '(3) Inbox', 'The tab title');
      },
    },
    {
      name: 'Reading a message updates the title',
      async run(page) {
        await page.click('Read');
        expectSame(page.document.title, '(2) Inbox', 'The tab title');
      },
    },
    {
      name: 'With nothing unread it is just "Inbox"',
      async run(page) {
        await page.click('Read all');
        expectSame(page.document.title, 'Inbox', 'The tab title');
      },
    },
  ],
};

export default challenge;
