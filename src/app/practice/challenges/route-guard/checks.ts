import type { ChallengeChecks } from '../../challenge.model';
import { expectThat, expectSame } from '../../engine/lab-page';

const challenge: ChallengeChecks = {
  checks: [
    {
      name: 'A logged-out user ends on the login page',
      async run(page) {
        await page.click('Account');
        page.sees('Please log in');
        page.doesNotSee('Your account');
      },
    },
    {
      name: 'After logging in, the wanted page opens',
      async run(page) {
        await page.click('Account');
        await page.click('Log in');
        page.sees('Your account');
        expectSame(page.url, '/account', 'The address');
      },
    },
    {
      name: 'Logged in, the page opens directly',
      startUrl: '/login',
      async run(page) {
        await page.click('Log in');
        page.sees('Public page');
        await page.click('Account');
        page.sees('Your account');
      },
    },
    {
      name: 'The guard is on the route and returns a UrlTree',
      run(page) {
        expectThat(/canActivate\s*:/.test(page.source), 'Add canActivate to the route.');
        const redirects = /createUrlTree|parseUrl|RedirectCommand/.test(page.source);
        expectThat(redirects, 'Redirect with createUrlTree().');
      },
    },
  ],
};

export default challenge;
