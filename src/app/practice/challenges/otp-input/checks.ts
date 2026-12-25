import type { ChallengeChecks } from '../../challenge.model';
import { expectSame, type LabPage } from '../../engine/lab-page';

const typed = (page: LabPage) =>
  (page.all('input') as HTMLInputElement[]).map((box) => box.value).join('');
const focused = (page: LabPage) => page.document.activeElement?.getAttribute('aria-label');

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'Typing fills the boxes and moves the focus',
      async run(page) {
        expectSame(page.all('input').length, 6, 'The number of boxes');
        await page.type('Digit 1', '4');
        await page.type('Digit 2', '0');
        await page.type('Digit 3', '2');
        expectSame(typed(page), '402', 'The boxes');
        expectSame(focused(page), 'Digit 4', 'The focused box');
      },
    },
    {
      name: 'Letters are refused',
      async run(page) {
        await page.type('Digit 1', 'a');
        expectSame(typed(page), '', 'The boxes');
        expectSame(focused(page), 'Digit 1', 'The focused box');
      },
    },
    {
      name: 'Backspace in an empty box goes back',
      async run(page) {
        await page.type('Digit 1', '7');
        await page.type('Digit 2', '8');
        page.field('Digit 3').focus();
        await page.press('Backspace', page.field('Digit 3'));
        expectSame(focused(page), 'Digit 2', 'The focused box');
        expectSame(typed(page), '7', 'The boxes');
      },
    },
    {
      name: 'Pasting fills everything and shows the code',
      async run(page) {
        page.field('Digit 1').focus();
        await page.paste('Digit 1', '123456');
        expectSame(typed(page), '123456', 'The boxes');
        page.sees('Code: 123456');
      },
    },
  ],
};

export default challenge;
