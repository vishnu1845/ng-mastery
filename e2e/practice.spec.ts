import { expect, Page, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

// Every challenge, in the real editor with the real compiler: the starter must not pass, and the
// solution must. So a wrong check, or a solution that a new Angular version breaks, fails here.
const slugs = [
  ...readFileSync('src/app/practice/challenge-list.ts', 'utf8').matchAll(/slug: '([^']+)'/g),
].map(([, slug]) => slug);

const editor = (page: Page) => page.locator('app-code-editor .cm-content');

/** Presses Run and waits until the button is back: "Run" → "Running…" → "Run". */
async function run(page: Page) {
  await page.getByRole('button', { name: /^Run/ }).click();
  await expect(page.locator('.feedback')).not.toBeEmpty({ timeout: 30_000 });
  await expect(page.getByRole('button', { name: /^Run(?!ning)/ })).toBeVisible({ timeout: 30_000 });
}

for (const slug of slugs) {
  test(`/practice/${slug}: the starter fails, the solution passes`, async ({ page }) => {
    test.setTimeout(90_000);
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(message.text());
    });

    await page.goto(`/practice/${slug}`);
    await expect(editor(page)).toBeVisible({ timeout: 30_000 });
    await run(page);
    await expect(page.locator('.is-solved')).toHaveCount(0);

    await page.getByRole('button', { name: 'Show the solution' }).click();
    await page.getByRole('button', { name: 'Put it in the editor' }).click();
    await run(page);
    await expect(page.locator('.is-solved').first()).toBeVisible();
    await expect(page.locator('.problems li')).toHaveCount(0);
    expect(problems, 'console errors').toEqual([]);
  });
}
