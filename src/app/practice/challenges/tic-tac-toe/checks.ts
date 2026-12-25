import type { ChallengeChecks } from '../../challenge.model';
import { expectSame, type LabPage } from '../../engine/lab-page';

async function play(page: LabPage, cell: number): Promise<void> {
  const button = page.button(`Cell ${cell}`) as HTMLButtonElement;
  if (!button.disabled) await page.click(button);
}

/** "XO......." with a dot for an empty cell. */
const board = (page: LabPage) =>
  page
    .all('[aria-label^="Cell"]')
    .map((cell) => cell.innerText.trim() || '.')
    .join('');

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'X and O take turns, and a taken cell stays',
      async run(page) {
        page.sees('Next: X');
        await play(page, 1);
        page.sees('Next: O');
        await play(page, 1);
        page.sees('Next: O');
        await play(page, 2);
        expectSame(board(page), 'XO.......', 'The board');
      },
    },
    {
      name: 'It finds the winner and stops the game',
      async run(page) {
        for (const cell of [1, 4, 2, 5, 3]) await play(page, cell);
        page.sees('X wins!');
        await play(page, 9);
        expectSame(board(page), 'XXXOO....', 'The board after a click when the game is over');
      },
    },
    {
      name: 'O can win on a diagonal, and a full board is a draw',
      async run(page) {
        for (const cell of [1, 3, 2, 5, 9, 7]) await play(page, cell);
        page.sees('O wins!');
        await page.click('New game');
        for (const cell of [1, 2, 3, 5, 4, 6, 8, 7, 9]) await play(page, cell);
        page.sees('Draw');
      },
    },
    {
      name: '"Undo" takes back one move, also after a win',
      async run(page) {
        for (const cell of [1, 4, 2, 5, 3]) await play(page, cell);
        await page.click('Undo');
        page.sees('Next: X');
        expectSame(board(page), 'XX.OO....', 'The board');
      },
    },
  ],
};

export default challenge;
