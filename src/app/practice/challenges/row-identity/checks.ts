import type { ChallengeChecks } from '../../challenge.model';
import { expectThat, type LabPage } from '../../engine/lab-page';

function box(page: LabPage, name: string): HTMLInputElement {
  const row = page.all('li').find((item) => item.innerText.includes(name));
  expectThat(!!row, `There is no row for ${name}.`);
  return row!.querySelector('input')!;
}

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'The tick stays with Zoro',
      async run(page) {
        await page.tick(box(page, 'Zoro'));
        await page.click('Luffy leaves');
        expectThat(box(page, 'Zoro').checked, 'Zoro should still be ticked.');
        expectThat(!box(page, 'Nami').checked, 'Nami should not be ticked.');
      },
    },
    {
      name: 'Only the removed row leaves the page',
      async run(page) {
        const zoro = box(page, 'Zoro');
        await page.click('Luffy leaves');
        const same = zoro === box(page, 'Zoro');
        expectThat(same, "Zoro's element should be kept, but another row's element was reused.");
      },
    },
  ],
};

export default challenge;
