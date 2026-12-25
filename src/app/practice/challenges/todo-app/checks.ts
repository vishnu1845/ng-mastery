import type { ChallengeChecks } from '../../challenge.model';
import { expectSame } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'Adding works with the button and with Enter, never with an empty text',
      async run(page) {
        await page.type('New task', 'Sleep');
        await page.click('Add');
        expectSame(page.texts('li'), ['Train', 'Buy ramen', 'Sleep'], 'The tasks');
        expectSame(page.field('New task').value, '', 'The box');
        await page.type('New task', 'Eat');
        await page.enter('New task');
        expectSame(page.all('li').length, 4, 'The number of tasks after Enter');
        await page.type('New task', '   ');
        await page.click('Add');
        expectSame(page.all('li').length, 4, 'The number of tasks after adding only spaces');
      },
    },
    {
      name: 'Ticking changes the class and the counter',
      async run(page) {
        page.sees('1 task left');
        expectSame(page.texts('li.done'), ['Train'], 'The done tasks');
        await page.tick(page.find('li input', 'checkbox'));
        page.sees('2 tasks left');
        expectSame(page.all('li.done').length, 0, 'The number of done tasks');
      },
    },
    {
      name: 'The three filters work',
      async run(page) {
        await page.click('Active');
        expectSame(page.texts('li'), ['Buy ramen'], 'The active tasks');
        await page.click('Completed');
        expectSame(page.texts('li'), ['Train'], 'The completed tasks');
        await page.click('All');
        expectSame(page.all('li').length, 2, 'The number of all tasks');
      },
    },
    {
      name: 'A task ticked under "Active" leaves the list',
      async run(page) {
        await page.click('Active');
        await page.tick(page.find('li input', 'checkbox'));
        expectSame(page.texts('li'), [], 'The active tasks');
        page.sees('0 tasks left');
      },
    },
    {
      name: '"Clear completed" removes the ticked tasks',
      async run(page) {
        await page.click('Clear completed');
        expectSame(page.texts('li'), ['Buy ramen'], 'The tasks');
      },
    },
  ],
};

export default challenge;
