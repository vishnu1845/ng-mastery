import { expect, Locator, Page, test } from '@playwright/test';

// TOPIC 45: Security. Real sanitizing, a real XSRF check and httpOnly cookies on this site's own
// server, hidden pages with their own CSP, and a search of the JavaScript the browser downloaded.

const BASE = '/security';
const demo = (page: Page) => page.locator('.stage');
const cases = (page: Page) => demo(page).locator('app-case-list');
const box = (page: Page, id: string) => demo(page).getByTestId(id);
const button = (page: Page, name: string) => demo(page).getByRole('button', { name, exact: true });

/** Open a lesson and wait until the page is live (hydrated, nothing loading). */
async function open(page: Page, slug: string): Promise<void> {
  await page.goto(`${BASE}/${slug}`);
  await page.waitForLoadState('networkidle');
}

/** Clicks every case, in order, and returns each result's text. */
async function runCases(scope: Locator, timeout = 30000): Promise<string[]> {
  const items = scope.locator('.case');
  const results: string[] = [];
  for (let i = 0; i < (await items.count()); i++) {
    await items.nth(i).locator('button').click();
    const result = items.nth(i).locator('.result');
    await expect(result).toBeVisible({ timeout });
    results.push((await result.innerText()).trim());
  }
  return results;
}

const XSS_URL = 'https://angular.dev/best-practices/security#preventing-cross-site-scripting-xss';
const LINK = 'javascript:window.xssHits=(window.xssHits||0)+1';
const IMAGE =
  '<img src="/x-broken.png" onerror="window.xssHits = (window.xssHits || 0) + 1">Nice pic';

test('xss-sanitization: text, sanitized HTML and unsafe: links', async ({ page }) => {
  await open(page, 'xss-sanitization');
  await button(page, 'Image with onerror').click();
  await expect(box(page, 'preview').locator('.as-html img')).toHaveCount(1);
  expect(await box(page, 'preview').locator('.as-html').innerHTML()).not.toContain('onerror');
  await page.waitForTimeout(500);
  await expect(box(page, 'ran')).toHaveText('Scripts the attacks ran: 0');

  expect(await runCases(cases(page))).toEqual([
    '→ on screen: <b>Mikasa</b> was here · in the DOM: &lt;b&gt;Mikasa&lt;/b&gt; was here',
    '→ in the DOM: <b>Mikasa</b> was here',
    '→ in the DOM: <img src="/x-broken.png">Nice pic · scripts that ran: 0',
    '→ in the DOM: Hello · scripts that ran: 0',
    '→ in the DOM: <p class="note">Hi <a href="https://example.com" target="_blank">link</a></p>',
    `→ href: unsafe:${LINK}`,
    '→ production build: 0 warnings',
    '→ the browser loaded the image, it failed, onerror ran: true · scripts that ran: 1',
  ]);
});

test('dom-sanitizer: resource URLs, bypasses and the wrong kind of trust', async ({ page }) => {
  await open(page, 'dom-sanitizer');
  await button(page, 'Embed it').click();
  await expect(box(page, 'decision')).toHaveText(
    'iframe src="https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ"',
  );
  await box(page, 'url').fill('https://evil.test/embed/aqz-KE-bpKQ');
  await button(page, 'Embed it').click();
  await expect(box(page, 'decision')).toHaveText(
    'Refused: not a https://www.youtube-nocookie.com/embed/ URL',
  );

  expect(await runCases(cases(page))).toEqual([
    '→ production build: threw: NG0904',
    '→ src="/security/player.html"',
    '→ <img src="/x-broken.png">Nice pic',
    `→ unsafe:${LINK}`,
    `→ in the DOM: ${IMAGE} · scripts that ran: 1`,
    `→ threw: Required a safe URL, got a HTML (see ${XSS_URL})`,
    '→ production build: threw: NG05200',
    '→ iframe src="https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ" · Refused: not a https://www.youtube-nocookie.com/embed/ URL',
  ]);
});

test('xsrf: the header on same-origin writes, and the real server check', async ({ page }) => {
  await open(page, 'xsrf');
  await button(page, 'Clear cookies').click();
  await button(page, '2. Send with HttpClient').click();
  await expect(box(page, 'log')).toContainText('403 {"error":"XSRF token missing"}');
  await button(page, '1. Get the token cookie').click();
  await expect(box(page, 'cookies')).toHaveText('Cookies this page can read: XSRF-TOKEN');
  await button(page, '2. Send with HttpClient').click();
  await expect(box(page, 'log')).toContainText('200 {"done":"Sent 500 coins to Zoro"}');
  await button(page, 'Forged request').click();
  await expect(box(page, 'log').locator('li').last()).toHaveText(
    'fetch() POST /transfer, no header → 403 {"error":"XSRF token missing"}',
  );

  expect(await runCases(cases(page))).toEqual([
    '→ none',
    '→ X-XSRF-TOKEN: naruto-123',
    '→ none',
    '→ X-CSRF: goku-9',
    '→ none',
    '→ none',
    '→ without the cookie: 403 {"error":"XSRF token missing"} · with it: 200 {"done":"Sent 500 coins to Zoro"}',
    '→ 403 {"error":"XSRF token missing"}',
  ]);
});

test('jwt-storage: localStorage is readable, httpOnly cookies are not', async ({ page }) => {
  await open(page, 'jwt-storage');
  await button(page, 'Log in (save the JWT)').click();
  await demo(page).getByRole('button', { name: 'Run an injected script' }).first().click();
  await expect(box(page, 'stolen')).toContainText(
    '{"sub":"sasuke","name":"Sasuke","role":"genin"}',
  );
  await button(page, 'Log in (server sets the cookie)').click();
  await expect(box(page, 'cookie-view')).toHaveText(
    'a script reads: demo_theme=dark · the server got: demo_session, demo_theme',
  );
  await button(page, 'Log out').click();
  await expect(box(page, 'cookie-view')).toHaveText(
    'a script reads: nothing · the server got: nothing',
  );

  expect(await runCases(cases(page))).toEqual([
    '→ read: true · 3 parts, 128 characters',
    '→ {"sub":"sasuke","name":"Sasuke","role":"genin"}',
    '→ role: kage · signature unchanged: true',
    '→ the cookie exists after: false',
    '→ document.cookie shows: demo_theme=dark · the server got: demo_session, demo_theme',
    '→ can read the session: false · can use it while on the page: true',
    '→ the server got: nothing',
  ]);
});

test('csp-trusted-types: blocked scripts, hashes, TrustedHTML and the nonce', async ({ page }) => {
  await open(page, 'csp-trusted-types');
  await button(page, 'Inject an inline script').click();
  await expect(box(page, 'result')).toHaveText(
    'inline script ran: false · script-src-elem blocked inline',
  );
  await box(page, 'policy').selectOption('trustedTypes');
  await button(page, 'Set innerHTML').click();
  await expect(box(page, 'result')).toContainText(
    "This document requires 'TrustedHTML' assignment.",
  );

  expect(await runCases(cases(page))).toEqual([
    '→ ran: true',
    '→ ran: false · violation: script-src-elem blocked inline',
    '→ the hashed script ran: true · a changed one ran: false',
    "→ TypeError: Failed to set the 'innerHTML' property on 'Element': This document requires 'TrustedHTML' assignment.",
    '→ innerHTML is now: &lt;b&gt;Naruto&lt;/b&gt;',
    `→ demo: Failed to execute 'createPolicy' on 'TrustedTypePolicyFactory': Policy "demo" disallowed. · angular: created`,
    '→ <style> tags added: 1 · nonce: r4nd0m',
    '→ content-security-policy header: none · autoCsp in angular.json: false',
  ]);
});

test('guards-not-security: DevTools, import() and the API all skip the guard', async ({ page }) => {
  await open(page, 'guards-not-security');
  await button(page, 'Open /payroll').click();
  await expect(box(page, 'screen')).toHaveText(
    'url: /login · screen: "Login / Admins only" · page downloads: 0',
  );
  await button(page, 'Set role = admin in DevTools').click();
  await button(page, 'Open /payroll').click();
  await expect(box(page, 'screen')).toHaveText(
    'url: /payroll · screen: "Payroll / Kakashi: 9,000,000 yen" · page downloads: 1',
  );

  expect(await runCases(cases(page))).toEqual([
    '→ url: /login · screen: "Login / Admins only" · page downloads: 0',
    '→ url: /payroll · screen: "Payroll / Kakashi: 9,000,000 yen" · page downloads: 1',
    '→ downloaded: true · the salary is in the code: true',
    '→ url: /login · screen: "Login / Admins only" · page downloads: 0',
    '→ the API answered: 3 users (Itachi Uchiha, Sakura Haruno, Naruto Uzumaki)',
  ]);
});

test('no-secrets: the key is in the JavaScript, the server key is not', async ({ page }) => {
  await open(page, 'no-secrets');
  await button(page, 'Search the JavaScript').click();
  await expect(box(page, 'found')).toHaveText(/^searched \d+ files · found in 1: [\w-]+\.js$/);
  await button(page, 'Get the forecast').click();
  await expect(box(page, 'forecast')).toHaveText('Konoha: Sunny, 24 °C');

  expect(await runCases(cases(page))).toEqual([
    expect.stringMatching(/^→ searched \d+ files · the key is in 1$/),
    '→ apiKey:"demo-maps-key-shikamaru-0042"',
    '→ production build: 404 (not served)',
    '→ Konoha: Sunny, 24 °C · the server used a 24-character key',
    '→ the key is in 0 files',
  ]);
});
