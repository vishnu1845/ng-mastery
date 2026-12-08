import { expect, test } from '@playwright/test';
import { ANGULAR_ERRORS, errorUrl } from '../src/app/errors/angular-errors';

// THE "RUN IT HERE" BUTTONS, in the production build:
//   errors checked in production throw the bare code ("NG0201"), with no message
//   (a few keep a short detail: "NG04002: 'shop'"),
//   development-only checks stay silent (or, for a few, crash later with a plain JavaScript error),
//   every fixed version runs clean.
const runtime = ANGULAR_ERRORS.filter((entry) => entry.kind === 'runtime');

for (const entry of runtime) {
  entry.cases.forEach((errorCase, index) => {
    const name = `${entry.code}${entry.cases.length > 1 ? ` case ${index + 1}` : ''}`;

    test(`${name}: the production build behaves as the page says`, async ({ page }) => {
      await page.goto(errorUrl(entry.code));
      const runner = page.locator('app-error-runner').nth(index);
      const output = runner.locator('.output');

      await runner.getByRole('button', { name: 'Run the broken code' }).click();
      if (entry.crashesInProduction) {
        await expect(output.locator('.output-line')).toHaveText(/^Threw (?!NG)/);
        await expect(output).toContainText(`A plain JavaScript error, not ${entry.code}.`);
      } else if (entry.devOnly) {
        await expect(output).toContainText('No error, nothing in the console.');
      } else {
        await expect(output.locator('.output-line')).toHaveText(
          new RegExp(`^Threw ${entry.code}(: .+)?$`),
        );
      }

      await runner.getByRole('button', { name: 'Run the fixed code' }).click();
      await expect(output).toContainText('The fix works.');
    });
  });
}

test('pasting a full error message finds its page', async ({ page }) => {
  await page.goto('/errors');
  await page
    .getByLabel('Paste an error, or type a code')
    .fill('ERROR RuntimeError: NG0201: No provider found for `_CartStore`.');
  await expect(page.locator('.entry')).toHaveCount(1);
  await page.locator('.entry').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('No provider found');
});

test('error codes in lesson notes link to their page', async ({ page }) => {
  await page.goto('/services-di/service-decorator');
  const link = page.locator('.prose a.error-link', { hasText: 'NG2028' }).first();
  await link.click();
  await expect(page).toHaveURL('/errors/ng2028');
});

test('an unknown URL gets the not-found page with a 404 status', async ({ page }) => {
  const response = await page.goto('/no-such-lesson');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText("This page doesn't exist");
  await expect(page.locator('.console')).toHaveText(
    "NG04002: Cannot match any routes. URL Segment: 'no-such-lesson'",
  );
});
