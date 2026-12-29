import { expect, test } from '@playwright/test';
import { build } from 'esbuild';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

// EVERY EXERCISE, with the real compiler: the code to fix or finish must not pass, the solution
// must, and the right answer of every prediction must be what the running code does.
// The texts come straight from src, so a new exercise can be proven without a new build:
//   npx playwright test e2e/exercises.spec.ts -g signals-basics
const TOPICS = 'src/app/topics';
const lessonsOf = (topic: string) =>
  readdirSync(`${TOPICS}/${topic}`, { withFileTypes: true })
    .filter((entry) => existsSync(`${TOPICS}/${topic}/${entry.name}/exercises.md`))
    .map(({ name }) => name);
const topics = readdirSync(TOPICS).filter((name) => /^\d\d-/.test(name) && lessonsOf(name).length);

let script = '';
test.beforeAll(async () => {
  const { outputFiles } = await build({
    entryPoints: ['e2e/exercise-lab.ts'],
    bundle: true,
    write: false,
    target: 'es2022',
  });
  script = outputFiles[0].text;
});

for (const topic of topics) {
  test(`${topic}: every exercise is proven`, async ({ page }) => {
    test.setTimeout(240_000);
    const wiring = readFileSync(`${TOPICS}/${topic}/lessons.ts`, 'utf8');

    await page.route('**/exercise-lab', (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: `<!doctype html><style>.lab-offscreen iframe { width: 800px; height: 600px }</style>`,
      }),
    );
    await page.route('**/practice-lab/*', (route) =>
      route.fulfill({ path: `public${new URL(route.request().url()).pathname}` }),
    );
    await page.goto('/exercise-lab');
    await page.addScriptTag({ content: script });

    const problems: string[] = [];
    for (const lesson of lessonsOf(topic)) {
      if (!wiring.includes(`import('./${lesson}/exercises.md')`)) {
        problems.push(`${lesson}: exercises.md is missing in lessons.ts`);
      }
      const markdown = readFileSync(`${TOPICS}/${topic}/${lesson}/exercises.md`, 'utf8');
      const found = await page.evaluate(
        (text) =>
          (window as unknown as { proveExercises(text: string): Promise<string[]> })
            .proveExercises(text)
            .catch((error: Error) => [error.message]),
        markdown,
      );
      problems.push(...found.map((problem) => `${lesson} ${problem}`));
    }
    expect(problems).toEqual([]);
  });
}

// THE BOX ON A LESSON PAGE, on a phone
test.describe('Your turn', () => {
  test.use({ viewport: { width: 360, height: 800 } });

  test('fix, run, solve, predict; progress and code survive a reload', async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto('/signals-basics/computed');
    await page.locator('app-try-it').scrollIntoViewIfNeeded();
    const fix = page.getByRole('article', { name: 'The total never changes' });
    const predict = page.getByRole('article', { name: 'How often does it compute?' });
    const run = (card: typeof fix) => card.getByRole('button', { name: /^Run(?!ning| it)/ });

    // FIX: the bug first, then the solution
    await fix.getByRole('button', { name: 'Fix it here' }).click();
    await run(fix).click();
    await expect(fix.getByText('0 of 2 checks pass.')).toBeVisible({ timeout: 30_000 });
    await fix.getByRole('button', { name: 'Show the solution' }).click();
    await fix.getByRole('button', { name: 'Put it in the editor' }).click();
    await run(fix).click();
    await expect(fix.getByText('Solved. All 2 checks pass.')).toBeVisible({ timeout: 30_000 });
    await expect(fix.getByText('remembers which signals it read')).toBeVisible();

    // PREDICT: wrong, look again, right, and see it run
    await predict.getByRole('button', { name: '3 times' }).click();
    await expect(predict.getByText('Not that one.')).toBeVisible();
    await predict.getByRole('button', { name: '1 time' }).click();
    await expect(predict.getByText('Right.')).toBeVisible();
    await predict.getByRole('button', { name: 'Run it and see' }).click();
    await expect(predict.locator('.console li')).toHaveText(['computing', '60', '60'], {
      timeout: 30_000,
    });

    const sideways = () =>
      page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(await sideways()).toBeLessThanOrEqual(0);

    // RELOAD
    await page.reload();
    await page.locator('app-try-it').scrollIntoViewIfNeeded();
    await expect(page.locator('app-exercise-card .solved')).toHaveCount(2);
    await fix.getByRole('button', { name: 'Fix it here' }).click();
    await expect(fix.locator('.cm-content')).toContainText('computed(() =>');
  });
});
