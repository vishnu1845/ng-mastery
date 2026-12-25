import type { ChallengeChecks } from '../../challenge.model';
import { Reply } from '../../engine/fake-api';
import { expectThat } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'It loads the first hero',
      async run(page) {
        page.sees('Loading');
        await page.waitFor('Goku');
        page.doesNotSee('Loading');
      },
    },
    {
      name: '"Next" loads the next hero',
      async run(page) {
        await page.waitFor('Goku');
        await page.click('Next');
        await page.waitFor('Saitama');
        page.doesNotSee('Goku');
      },
    },
    {
      name: 'A missing hero shows "Hero not found", and going back works',
      async run(page) {
        for (let i = 0; i < 3; i++) await page.click('Next');
        await page.waitFor('Hero not found');
        await page.click('Previous');
        await page.waitFor('Mikasa');
        page.doesNotSee('Hero not found');
      },
    },
    {
      name: 'It uses httpResource() and no subscribe()',
      run(page) {
        expectThat(/=\s*httpResource/.test(page.source), 'Create the hero with httpResource().');
        expectThat(!/\.subscribe\(/.test(page.source), 'No subscribe() is needed.');
      },
    },
  ],
  api:
    () =>
    ({ path }) => {
      const id = Number(/^\/api\/heroes\/(\d+)$/.exec(path)?.[1]);
      const name = ['Goku', 'Saitama', 'Mikasa'][id - 1];
      return name ? { id, name } : new Reply(404, { error: 'No such hero' });
    },
};

export default challenge;
