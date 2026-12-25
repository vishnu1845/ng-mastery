import type { ChallengeChecks } from '../../challenge.model';
import { expectThat, expectSame } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'truncate: 10 keeps ten characters and adds …',
      run(page) {
        expectSame(page.texts('#ten'), ['I am going…'], 'The first line');
      },
    },
    {
      name: 'The default limit is 20',
      run(page) {
        const text = page.find('#default').textContent?.trim();
        expectSame(text, 'I am going to be the…', 'The second line');
      },
    },
    {
      name: 'Short text stays as it is',
      run(page) {
        expectSame(page.texts('#short'), ['Zoro'], 'The third line');
        expectThat(
          /\blimit\b|transform\([^)]*,/.test(page.source),
          'Give transform() a second parameter.',
        );
      },
    },
  ],
};

export default challenge;
