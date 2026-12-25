import type { ChallengeChecks } from '../../challenge.model';
import { expectThat, expectSame, type LabPage } from '../../engine/lab-page';

function expectClosed(page: LabPage): void {
  expectSame(page.all('[role=dialog]').length, 0, 'The number of open dialogs');
}

const challenge: ChallengeChecks = {
  checks: [
    {
      name: '"Delete" asks first, and names the item',
      async run(page) {
        await page.click('Delete');
        const dialog = page.find('[role=dialog]', 'dialog');
        const named = /old scroll/i.test(dialog.innerText);
        expectThat(named, 'The question in the dialog should name the item.');
        expectSame(page.all('p').length, 2, 'The row and the question');
      },
    },
    {
      name: '"Yes, delete" removes the row and closes the dialog',
      async run(page) {
        await page.click('Delete');
        await page.click('Yes, delete');
        page.sees('All gone');
        expectClosed(page);
      },
    },
    {
      name: '"Cancel", Escape and the backdrop close it without deleting',
      async run(page) {
        await page.click('Delete');
        await page.click('Cancel');
        expectClosed(page);
        await page.click('Delete');
        await page.press('Escape');
        expectClosed(page);
        await page.click('Delete');
        await page.click(page.find('[role=dialog]', 'dialog'));
        page.find('[role=dialog]', 'dialog after a click inside it');
        await page.click(page.find('.backdrop'));
        expectClosed(page);
        page.sees('Old scroll');
      },
    },
    {
      name: '"Cancel" has the focus when it opens',
      async run(page) {
        await page.click('Delete');
        await page.wait(30);
        const focused = page.document.activeElement as HTMLElement | null;
        expectSame(focused?.innerText?.trim(), 'Cancel', 'The focused button');
      },
    },
  ],
};

export default challenge;
