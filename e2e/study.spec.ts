import { expect, test } from '@playwright/test';

// THE STUDY PLAN, THE CHALLENGE OF THE DAY AND THE SHARE CARD, on a phone
test.use({ viewport: { width: 360, height: 800 } });

const DAY = 24 * 60 * 60 * 1000;

test('a plan for a week: today, tomorrow, and what is left over', async ({ page }) => {
  await page.goto('/plan');
  await page.getByRole('button', { name: 'In 1 week' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('7 days to go');
  await expect(page.getByRole('heading', { name: 'Today, day 1 of 7' })).toBeVisible();
  await expect(page.locator('.all details')).toHaveCount(7);

  const lessons = page.locator('.today > .lessons input');
  const total = await lessons.count();
  await lessons.nth(0).check();
  await lessons.nth(1).check();
  await expect(page.getByTestId('plan-progress')).toHaveText(/^2 of \d+ lessons done$/);

  // Every lesson of the plan is a real page
  const link = page.locator('.today > .lessons a').first();
  await expect(link).toHaveAttribute('href', '/introduction/what-is-angular');

  // TOMORROW
  await page.clock.setSystemTime(Date.now() + DAY);
  await page.goto('/');
  await page.getByRole('link', { name: 'Your interview is in 6 days' }).click();
  await expect(page.getByRole('heading', { name: 'Today, day 2 of 7' })).toBeVisible();
  await expect(page.getByText(`${total - 2} left from the days before`)).toBeVisible();

  await page.getByRole('button', { name: 'Delete the plan' }).click();
  await expect(page.getByRole('heading', { name: 'When is your interview?' })).toBeVisible();
  const sideways = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(sideways).toBeLessThanOrEqual(0);
});

test('solving the challenge of the day starts a streak and makes a share card', async ({
  page,
}) => {
  test.setTimeout(90_000);
  await page.goto('/practice');
  await expect(page.getByTestId('streak')).toHaveText('Solve anything today and start a streak.');
  await page.locator('app-today .challenge').click();

  await page.getByRole('button', { name: 'Show the solution' }).click();
  await page.getByRole('button', { name: 'Put it in the editor' }).click();
  await page.getByRole('button', { name: /^Run/ }).click();
  await expect(page.locator('.is-solved').first()).toBeVisible({ timeout: 60_000 });

  // THE CARD: LinkedIn's size, and really painted
  await page.getByText('Show others what you solved').click();
  const canvas = page.locator('app-share-solved canvas');
  await expect(canvas).toHaveAttribute('width', '1200');
  const colours = () =>
    canvas.evaluate((element: HTMLCanvasElement) => {
      const { data } = element.getContext('2d')!.getImageData(0, 0, 1200, 627);
      return new Set(new Uint32Array(data.buffer)).size;
    });
  await expect.poll(colours).toBeGreaterThan(50);
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download the picture' }).click();
  expect((await download).suggestedFilename()).toBe('ngmastery-solved.png');

  // THE STREAK, today and tomorrow
  await page.goto('/practice');
  await expect(page.getByTestId('streak')).toHaveText('1 day. See you tomorrow.');
  await page.clock.setSystemTime(Date.now() + DAY);
  await page.reload();
  await expect(page.getByTestId('streak')).toHaveText('1 day. Solve one today to keep it.');
});
