import type { ChallengeChecks } from '../../challenge.model';
import { expectThat, expectSame } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'Both widgets render with their inputs',
      run(page) {
        expectSame(page.texts('.card'), ['Score: 42', 'Note: Train more'], 'The widgets');
      },
    },
    {
      name: '"Swap" turns the order around',
      async run(page) {
        await page.click('Swap');
        expectSame(page.texts('.card'), ['Note: Train more', 'Score: 42'], 'The widgets');
      },
    },
    {
      name: 'The template uses ngComponentOutlet, not the component names',
      run(page) {
        expectThat(
          /ngComponentOutlet/.test(page.source),
          'Render the widgets with *ngComponentOutlet.',
        );
        expectThat(
          !/<app-(score|note)/.test(page.source),
          'The template should not name the widgets.',
        );
      },
    },
  ],
};

export default challenge;
