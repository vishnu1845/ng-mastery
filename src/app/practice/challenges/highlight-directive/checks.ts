import type { ChallengeChecks } from '../../challenge.model';
import { expectSame } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'No color before the mouse arrives',
      async run(page) {
        const box = page.find('#a');
        expectSame(box.style.backgroundColor, '', 'The background');
        await page.hover(box);
        expectSame(box.style.backgroundColor, 'gold', 'The background while hovering');
      },
    },
    {
      name: 'The color goes away when the mouse leaves',
      async run(page) {
        const box = page.find('#a');
        await page.hover(box);
        await page.hover(box, false);
        expectSame(box.style.backgroundColor, '', 'The background after leaving');
        await page.hover(box);
        expectSame(box.style.backgroundColor, 'gold', 'The background on the next hover');
      },
    },
    {
      name: 'Without a value the color is yellow',
      async run(page) {
        const box = page.find('#b');
        await page.hover(box);
        expectSame(box.style.backgroundColor, 'yellow', 'The background');
      },
    },
  ],
};

export default challenge;
