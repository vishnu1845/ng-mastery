import type { ChallengeChecks } from '../../challenge.model';
import { expectSame, type LabPage } from '../../engine/lab-page';

const expanded = (page: LabPage) =>
  page.all('button').map((button) => button.getAttribute('aria-expanded'));

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'A click shows the answer, another click hides it',
      async run(page) {
        page.doesNotSee('A value that tells');
        await page.click('What is a signal?');
        page.sees('A value that tells');
        await page.click('What is a signal?');
        page.doesNotSee('A value that tells');
      },
    },
    {
      name: 'Opening one closes the other',
      async run(page) {
        await page.click('What is a signal?');
        await page.click('What is a guard?');
        page.sees('A check before');
        page.doesNotSee('A value that tells');
      },
    },
    {
      name: 'aria-expanded follows',
      async run(page) {
        expectSame(expanded(page), ['false', 'false', 'false'], 'aria-expanded at the start');
        await page.click('What is a pipe?');
        expectSame(expanded(page), ['false', 'true', 'false'], 'aria-expanded with one open');
      },
    },
  ],
};

export default challenge;
