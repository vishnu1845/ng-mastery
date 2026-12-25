import type { ChallengeChecks } from '../../challenge.model';
import { expectThat, type LabPage } from '../../engine/lab-page';

function expectModern(page: LabPage): void {
  const old = ['BehaviorSubject', '.subscribe(', 'ngOnInit', 'ngOnDestroy'].find((word) =>
    page.source.includes(word),
  );
  expectThat(!old, `The code still uses ${old}.`);
}

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'It still shows the team and adds Sasuke',
      async run(page) {
        page.sees('Team of 2');
        await page.click('Add Sasuke');
        page.sees('Team of 3');
        page.sees('Naruto, Sakura, Sasuke');
        expectModern(page);
      },
    },
    {
      name: 'No BehaviorSubject, subscribe() or lifecycle hook is left',
      run: expectModern,
    },
    {
      name: 'The component uses inject()',
      run(page) {
        expectThat(/inject\(\s*TeamService\s*\)/.test(page.source), 'Use inject(TeamService).');
        expectThat(!/constructor\(/.test(page.source), 'The constructor is not needed any more.');
      },
    },
  ],
};

export default challenge;
