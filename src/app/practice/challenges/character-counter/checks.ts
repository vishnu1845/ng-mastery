import type { ChallengeChecks } from '../../challenge.model';
import { expectThat, expectSame } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'It counts down while typing',
      async run(page) {
        page.sees('50 left');
        await page.type('Your post', 'Hello');
        page.sees('45 left');
      },
    },
    {
      name: '"Publish" is off for an empty post and for one over 50 characters',
      async run(page) {
        const publish = () => page.button('Publish') as HTMLButtonElement;
        expectThat(publish().disabled, 'The button should be disabled while the post is empty.');
        await page.type('Your post', 'Believe it!');
        expectThat(!publish().disabled, 'The button should be enabled for a short post.');
        await page.type('Your post', 'x'.repeat(51));
        expectThat(publish().disabled, 'The button should be disabled at 51 characters.');
      },
    },
    {
      name: 'Publishing shows the post and empties the box',
      async run(page) {
        await page.type('Your post', 'Believe it!');
        await page.click('Publish');
        expectSame(page.texts('.last'), ['Believe it!'], 'The last post');
        expectSame(page.field('Your post').value, '', 'The box');
        page.sees('50 left');
      },
    },
  ],
};

export default challenge;
