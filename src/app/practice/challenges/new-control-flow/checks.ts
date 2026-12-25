import type { ChallengeChecks } from '../../challenge.model';
import { expectThat, type LabPage } from '../../engine/lab-page';

function expectNew(page: LabPage): void {
  const old = ['*ngIf', '*ngFor', 'CommonModule', '<ng-template'].find((word) =>
    page.source.includes(word),
  );
  expectThat(!old, `The code still uses ${old}.`);
}

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'It still lists the orders with their numbers',
      run(page) {
        page.sees('1. Kunai set');
        page.sees('2. Headband');
        expectNew(page);
      },
    },
    {
      name: 'It still shows "No orders yet" and "Please log in"',
      async run(page) {
        await page.click('Clear orders');
        page.sees('No orders yet');
        await page.click('Switch');
        page.sees('Please log in');
        page.doesNotSee('Your orders');
        expectNew(page);
      },
    },
    {
      name: 'No *ngIf, *ngFor or CommonModule is left',
      run(page) {
        expectNew(page);
      },
    },
  ],
};

export default challenge;
