import type { ChallengeChecks } from '../../challenge.model';
import { expectSame } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'The titles are in the headers',
      run(page) {
        expectSame(page.texts('header'), ['Mission', 'Rest day'], 'The headers');
      },
    },
    {
      name: 'Everything else is in the body',
      run(page) {
        expectSame(page.texts('.body'), ['Bring the cat back.', 'Eat ramen.'], 'The bodies');
      },
    },
    {
      name: 'The footer has the button, or "No actions"',
      run(page) {
        expectSame(page.texts('footer'), ['Accept', 'No actions'], 'The footers');
      },
    },
  ],
};

export default challenge;
