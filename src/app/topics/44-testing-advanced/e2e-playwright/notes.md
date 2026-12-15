## Definition

An **end-to-end (e2e) test** drives the real app in a real browser, through the real server: open a URL, click, type, and check what the user sees. **Playwright** is the common choice for Angular apps: tests use **locators** like `page.getByRole('button', { name: 'Order' })`, and assertions like `toHaveText()` **wait** until they pass. E2e tests catch what [[unit-test|unit tests]] can't (routing, the server, CSS hiding a button), but they are slower, so keep them for the main user journeys.

## Example

```ts
import { expect, test } from '@playwright/test';

test('a guest orders ramen', async ({ page }) => {
  await page.goto('/menu');
  await page.getByRole('button', { name: 'Order' }).first().click();

  await expect(page.getByTestId('orders')).toContainText('Ramen');
});
```

## Key points

- **Measured in the demo** (this site's own Playwright setup, read from its files, plus a race):

  | Measured                                                 | Result                                                                      |
  | -------------------------------------------------------- | --------------------------------------------------------------------------- |
  | `playwright.config.ts`: projects and server              | `chromium` and `timing`; `npm run serve:ssr` on `http://localhost:4000`     |
  | The `TIMING` list                                        | specs with real waits run one at a time (`workers: 1`), this topic included |
  | This topic's own e2e spec                                | 10 tests, using `getByRole` and auto-waiting assertions                     |
  | `package.json`                                           | `@playwright/test 1.63.0`, `e2e`: `playwright test`                         |
  | Race: the same click as a component test and a page test | the component test is many times faster than loading the page               |

- **Locators, not selectors:** `getByRole`, `getByLabel`, `getByText` find elements the way users and screen readers do, and survive CSS refactors. `getByTestId` is the fallback.
- **Auto-waiting:** actions wait for the element to be visible and enabled; `expect(locator).toHaveText()` retries until it passes or times out. Never `waitForTimeout(1000)`.
- **The pyramid:** many unit tests, some [[component|component]] tests, a few e2e tests for the journeys that make money (sign in, checkout).
- Playwright runs Chromium, Firefox and WebKit, records traces and videos of failures (`trace: 'on-first-retry'`), and can start your server with `webServer`.
- This site runs every "Measured" case of every lesson through Playwright against the production build, about 1000 tests in CI.
- Cypress is the other popular tool. Protractor, the old Angular e2e tool, was deprecated in Angular 12.

## Say it like this

"End-to-end tests drive the real app in a real browser through the real server, so they catch routing, server and CSS problems unit tests miss. I use Playwright with role-based locators like getByRole, and assertions like toHaveText that wait by themselves, so no sleeps. They are slow, so I keep them for key journeys. In the demo, the same Order click ran as a TestBed test and as a full page load in a frame, and the component test was many times faster."
