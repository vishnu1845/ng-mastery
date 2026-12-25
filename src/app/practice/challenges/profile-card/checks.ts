import type { ChallengeChecks } from '../../challenge.model';
import { expectThat, expectSame } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'There is one card for each of the three ninjas',
      run(page) {
        expectSame(page.all('app-card').length, 3, 'The number of cards');
      },
    },
    {
      name: 'Every card shows its own name and village',
      run(page) {
        expectSame(page.texts('app-card h2'), ['Naruto', 'Gaara', 'Killer Bee'], 'The names');
        expectSame(
          page.texts('app-card p'),
          ['From Konoha', 'From Suna', 'From Kumo'],
          'The villages',
        );
      },
    },
    {
      name: 'The card uses a required signal input',
      run(page) {
        expectThat(/input\s*\.\s*required/.test(page.source), 'Use input.required() in Card.');
      },
    },
  ],
};

export default challenge;
