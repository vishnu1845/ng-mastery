import type { ChallengeChecks } from '../../challenge.model';
import { expectSame } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'Typing filters the list and changes the address',
      async run(page) {
        await page.type('Filter', 'zo');
        await page.wait(50);
        expectSame(page.texts('li'), ['Zoro'], 'The list');
        expectSame(page.search, '?q=zo', 'The end of the address');
      },
    },
    {
      name: 'Opening /?q=nami shows only Nami, with the text in the box',
      startUrl: '/?q=nami',
      run(page) {
        expectSame(page.texts('li'), ['Nami'], 'The list');
        expectSame(page.field('Filter').value, 'nami', 'The box');
      },
    },
    {
      name: 'An empty box removes ?q= from the address',
      startUrl: '/?q=nami',
      async run(page) {
        await page.type('Filter', '');
        await page.wait(50);
        expectSame(page.all('li').length, 4, 'The number of names');
        expectSame(page.search, '', 'The end of the address');
      },
    },
  ],
};

export default challenge;
