import { expect, test } from '@playwright/test';

// SEARCH ENGINES AND SHARE CARDS: what a crawler reads in the prerendered HTML

const SITE = 'https://ng-mastery.onrender.com';

/** The raw HTML the server sends, before any JavaScript runs. */
async function head(request: import('@playwright/test').APIRequestContext, path: string) {
  const html = await (await request.get(path)).text();
  const attr = (pattern: RegExp) => pattern.exec(html)?.[1];
  return {
    description: attr(/<meta name="description" content="([^"]*)"/),
    canonical: attr(/<link rel="canonical" href="([^"]*)"/),
    ogUrl: attr(/<meta property="og:url" content="([^"]*)"/),
    ogTitle: attr(/<meta property="og:title" content="([^"]*)"/),
  };
}

test('every kind of page carries its own description and canonical URL', async ({ request }) => {
  const lesson = await head(request, '/scenarios/polling');
  expect(lesson.description).toMatch(/^Polling asks the server again and again/);
  expect(lesson.description!.length).toBeLessThanOrEqual(160);
  expect(lesson.canonical).toBe(`${SITE}/scenarios/polling`);
  expect(lesson.ogUrl).toBe(`${SITE}/scenarios/polling`);
  expect(lesson.ogTitle).toContain('Polling: check every few seconds');

  const term = await head(request, '/glossary/signal');
  expect(term.description).toMatch(/^A reactive state variable/);
  expect(term.canonical).toBe(`${SITE}/glossary/signal`);

  const error = await head(request, '/errors/ng0100');
  expect(error.description).toMatch(/^NG0100 Expression changed after it was checked: /);

  const interview = await head(request, '/interview/scenarios');
  expect(interview.description).toMatch(/^16 Angular interview questions on Scenario/);

  const home = await head(request, '/');
  expect(home.description).toMatch(/^Learn Angular 22 topic by topic/);
  expect(home.canonical).toBe(`${SITE}/`);
});

test("a demo's child page points search engines at its lesson", async ({ request }) => {
  const child = await head(request, '/routing-basics/navigate/products/2');
  expect(child.canonical).toBe(`${SITE}/routing-basics/navigate`);
  expect(child.description).toMatch(/^To navigate from code, inject the Router/);
});

test('the tags follow in-app navigation', async ({ page }) => {
  await page.goto('/glossary/signal');
  await page.getByRole('link', { name: 'Errors', exact: true }).first().click();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${SITE}/errors`);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    /^Every Angular error code/,
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
});

test('robots.txt and the sitemap list the pages', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain(`Sitemap: ${SITE}/sitemap.xml`);

  const sitemap = await (await request.get('/sitemap.xml')).text();
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  expect(urls.length).toBeGreaterThan(800);
  expect(urls).toContain(`${SITE}/`);
  expect(urls).toContain(`${SITE}/scenarios/polling`);
  expect(urls).toContain(`${SITE}/glossary/signal`);
  expect(urls).toContain(`${SITE}/interview/scenarios`);
  expect(urls).not.toContain(`${SITE}/404`);
  expect(urls).not.toContain(`${SITE}/routing-basics/navigate/products/2`);
});
