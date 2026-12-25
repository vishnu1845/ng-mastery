import type { ChallengeChecks } from '../../challenge.model';
import { expectThat } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: '"Add" in either list changes the badge',
      async run(page) {
        page.sees('Cart: 0');
        const [first, second] = page.all('app-products button');
        await page.click(first);
        await page.click(second);
        await page.click(second);
        page.sees('Cart: 3');
      },
    },
    {
      name: 'The components inject the service',
      run(page) {
        const uses = page.source.match(/inject\(CartService\)/g)?.length ?? 0;
        expectThat(uses >= 2, 'Both components should inject(CartService).');
      },
    },
    {
      name: 'The outside gets a read-only count',
      run(page) {
        expectThat(
          /asReadonly\(\)|computed\(/.test(page.source),
          'Expose the count with asReadonly().',
        );
      },
    },
  ],
};

export default challenge;
