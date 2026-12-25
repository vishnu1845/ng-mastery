import type { ChallengeChecks } from '../../challenge.model';
import { expectSame } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: '"Add skill" adds a row, "Remove" takes the right one away',
      async run(page) {
        await page.type('Skill 1', 'Rasengan');
        await page.click('Add skill');
        await page.type('Skill 2', 'Cooking');
        await page.click('Add skill');
        await page.type('Skill 3', 'Clones');
        const removes = page.all('button').filter((button) => button.innerText.trim() === 'Remove');
        await page.click(removes[1]);
        const values = (page.all('input') as HTMLInputElement[]).map((input) => input.value);
        expectSame(values, ['Rasengan', 'Clones'], 'The rows');
      },
    },
    {
      name: 'The last row stays',
      async run(page) {
        const remove = page.button('Remove') as HTMLButtonElement;
        if (!remove.disabled) await page.click(remove);
        expectSame(page.all('input').length, 1, 'The number of rows');
      },
    },
    {
      name: '"Save" shows the skills only when every row is filled in',
      async run(page) {
        await page.type('Skill 1', 'Rasengan');
        await page.click('Add skill');
        await page.click('Save');
        page.doesNotSee('Rasengan');
        await page.type('Skill 2', 'Clones');
        await page.click('Save');
        page.sees('Rasengan, Clones');
      },
    },
  ],
};

export default challenge;
