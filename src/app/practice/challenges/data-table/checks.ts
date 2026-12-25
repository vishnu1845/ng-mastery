import type { ChallengeChecks } from '../../challenge.model';
import { expectThat, expectSame, type LabPage } from '../../engine/lab-page';

const names = (page: LabPage) => page.texts('tbody tr td:first-child');
const isOff = (page: LabPage, name: string) => (page.button(name) as HTMLButtonElement).disabled;

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'The first page has 3 of the 7 players',
      run(page) {
        expectSame(names(page), ['Isagi', 'Bachira', 'Rin'], 'The rows');
        page.sees('Page 1 of 3');
        expectThat(isOff(page, 'Previous'), '"Previous" should be disabled.');
      },
    },
    {
      name: 'Sorting works both ways, and over all pages',
      async run(page) {
        await page.click('Goals');
        expectSame(names(page), ['Reo', 'Chigiri', 'Bachira'], 'The rows from low to high');
        await page.click('Goals');
        expectSame(names(page), ['Rin', 'Barou', 'Nagi'], 'The rows from high to low');
        await page.click('Name');
        expectSame(names(page), ['Bachira', 'Barou', 'Chigiri'], 'The rows by name');
      },
    },
    {
      name: 'The pages work up to the last one',
      async run(page) {
        await page.click('Next');
        await page.click('Next');
        expectSame(names(page), ['Reo'], 'The rows of the last page');
        page.sees('Page 3 of 3');
        expectThat(isOff(page, 'Next'), '"Next" should be disabled.');
      },
    },
    {
      name: 'Searching filters and goes back to page 1',
      async run(page) {
        await page.click('Next');
        await page.click('Next');
        await page.type('Search', 'BA');
        expectSame(names(page), ['Bachira', 'Barou'], 'The rows');
        page.sees('Page 1 of 1');
      },
    },
  ],
};

export default challenge;
