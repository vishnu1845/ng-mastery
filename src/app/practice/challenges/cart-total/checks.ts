import type { ChallengeChecks } from '../../challenge.model';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'The sums are right at the start',
      run(page) {
        page.sees('Subtotal: 350');
        page.sees('Delivery: 50');
        page.sees('Total: 400');
      },
    },
    {
      name: '"Add one" changes the quantity, and delivery becomes free from 500',
      async run(page) {
        await page.click('Add one Shuriken');
        page.sees('Shuriken: 2 × 150');
        page.sees('Subtotal: 500');
        page.sees('Delivery: 0');
        page.sees('Total: 500');
      },
    },
    {
      name: 'An empty cart costs nothing',
      async run(page) {
        page.sees('Total: 400');
        await page.click('Empty the cart');
        page.sees('Delivery: 0');
        page.sees('Total: 0');
      },
    },
  ],
};

export default challenge;
