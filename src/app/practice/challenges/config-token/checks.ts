import type { ChallengeChecks } from '../../challenge.model';
import { expectThat, expectSame } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'Pune shows ₹118 and Tokyo shows ¥110',
      run(page) {
        expectSame(page.texts('app-price-tag'), ['₹118', '¥110'], 'The prices');
      },
    },
    {
      name: 'The settings come from an InjectionToken',
      run(page) {
        expectThat(
          /new InjectionToken/.test(page.source),
          'Create SHOP_CONFIG with new InjectionToken().',
        );
        expectThat(/inject\(\s*SHOP_CONFIG/.test(page.source), 'Read it with inject(SHOP_CONFIG).');
      },
    },
    {
      name: 'Tokyo provides its own value',
      run(page) {
        expectThat(/provide:\s*SHOP_CONFIG/.test(page.source), 'Provide SHOP_CONFIG in TokyoShop.');
      },
    },
  ],
};

export default challenge;
