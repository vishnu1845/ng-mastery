import { expect, test } from '@playwright/test';

// INTERVIEW PRACTICE: record a spoken answer, kept in the browser (IndexedDB)

// a fake microphone that is already allowed
test.use({
  permissions: ['microphone'],
  launchOptions: {
    args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'],
  },
});

test('records, keeps it after a reload, and deletes it', async ({ page }) => {
  await page.goto('/interview/introduction');
  const first = page.locator('.questions .question').first();
  await expect(first.locator('.prompt')).toHaveText('What is Angular?');

  await first.getByRole('button', { name: 'Record your answer' }).click();
  await expect(first.getByRole('button', { name: /Stop recording · 0:0/ })).toBeVisible();
  await page.waitForTimeout(1500);
  await first.getByRole('button', { name: /Stop recording/ }).click();
  await expect(first.locator('audio')).toBeVisible();
  await expect(first.getByRole('button', { name: 'Record again' })).toBeVisible();

  // saved in this browser
  await page.reload();
  const again = page.locator('.questions .question').first();
  await expect(again.locator('audio')).toBeVisible();

  await again.getByRole('button', { name: 'Delete' }).click();
  await expect(again.locator('audio')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.questions .question').first().locator('audio')).toHaveCount(0);
});
