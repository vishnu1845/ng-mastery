import { expect, Page, test } from '@playwright/test';

// SNOW: fun, but never in the way of reading

const snowButton = (page: Page) => page.getByRole('button', { name: 'Let it snow' });
const canvas = (page: Page) => page.locator('app-snow canvas');

/** Does the canvas show anything right now? */
const isDrawing = (page: Page) =>
  canvas(page).evaluate((element: HTMLCanvasElement) => {
    if (element.hidden) return false;
    const { data } = element.getContext('2d')!.getImageData(0, 0, element.width, element.height);
    return data.some((value) => value > 0);
  });

test('it snows by itself only on the home page, only in the season', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-24T12:00:00'));
  await page.goto('/');
  await expect(snowButton(page)).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => isDrawing(page)).toBe(true);

  await page.goto('/signals-basics/computed');
  await expect(snowButton(page)).toHaveAttribute('aria-pressed', 'false');
  await expect(canvas(page)).toHaveCount(0);

  await page.clock.setFixedTime(new Date('2027-06-10T12:00:00'));
  await page.goto('/');
  await expect(page.locator('.hero-actions a').first()).toBeVisible();
  await expect(snowButton(page)).toHaveAttribute('aria-pressed', 'false');
});

test('the button works everywhere, clicks go through the snow, and it melts', async ({ page }) => {
  await page.goto('/signals-basics/computed');
  await expect(snowButton(page)).toHaveAttribute('aria-pressed', 'false');
  await snowButton(page).click();
  await expect.poll(() => isDrawing(page)).toBe(true);

  // The choice stays after a reload
  await page.reload();
  await expect(snowButton(page)).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => isDrawing(page)).toBe(true);

  await snowButton(page).click();
  await expect(snowButton(page)).toHaveAttribute('aria-pressed', 'false');
  await expect(canvas(page)).toBeHidden({ timeout: 15_000 });
});

test('readers who want less motion get no snow by itself', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.setFixedTime(new Date('2026-12-24T12:00:00'));
  await page.goto('/');
  await expect(page.locator('.hero-actions a').first()).toBeVisible();
  await expect(snowButton(page)).toHaveAttribute('aria-pressed', 'false');
  await expect(canvas(page)).toHaveCount(0);
});
