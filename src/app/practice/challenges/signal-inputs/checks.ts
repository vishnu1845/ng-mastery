import type { ChallengeChecks } from '../../challenge.model';
import { expectThat, type LabPage } from '../../engine/lab-page';

function expectSignals(page: LabPage): void {
  const old = ['@Input', '@Output', 'EventEmitter', 'ngOnChanges'].find((word) =>
    page.source.includes(word),
  );
  expectThat(!old, `The code still uses ${old}.`);
}

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'The price and the discount still work',
      async run(page) {
        page.sees('Katana: 900');
        await page.click('Half price');
        page.sees('Katana: 500');
        expectSignals(page);
      },
    },
    {
      name: '"Buy" still tells the parent',
      async run(page) {
        await page.click('Buy');
        page.sees('Bought: Katana');
        expectSignals(page);
      },
    },
    {
      name: 'No @Input, @Output or ngOnChanges is left',
      run: expectSignals,
    },
  ],
};

export default challenge;
