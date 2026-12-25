import type { ChallengeChecks } from '../../challenge.model';
import { expectSame, type LabPage } from '../../engine/lab-page';

const selected = (page: LabPage) => page.texts('[role=tab][aria-selected=true]');

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'The first tab is open at the start',
      run(page) {
        expectSame(page.all('[role=tablist] [role=tab]').length, 3, 'The number of tabs');
        expectSame(selected(page), ['Story'], 'The selected tab');
        expectSame(page.texts('[role=tabpanel]'), ['A boy with a fox inside.'], 'The panel');
      },
    },
    {
      name: 'A click opens another tab',
      async run(page) {
        await page.click('Cast');
        expectSame(selected(page), ['Cast'], 'The selected tab');
        expectSame(page.texts('[role=tabpanel]'), ['Naruto, Sasuke, Sakura.'], 'The panel');
        const closed = page.all('[aria-selected=false]').length;
        expectSame(closed, 2, 'The number of tabs with aria-selected="false"');
      },
    },
    {
      name: 'The arrow keys move and go around',
      async run(page) {
        await page.press('ArrowRight', page.button('Story'));
        expectSame(selected(page), ['Cast'], 'The tab after →');
        await page.press('ArrowRight', page.button('Cast'));
        await page.press('ArrowRight', page.button('Reviews'));
        expectSame(selected(page), ['Story'], 'The tab after → on the last one');
        await page.press('ArrowLeft', page.button('Story'));
        expectSame(selected(page), ['Reviews'], 'The tab after ← on the first one');
      },
    },
  ],
};

export default challenge;
