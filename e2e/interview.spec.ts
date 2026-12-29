import { expect, test } from '@playwright/test';

// INTERVIEW PRACTICE: every lesson's "Say it like this" as a question with a hidden answer

test('the index lists every topic with its number of questions', async ({ page }) => {
  await page.goto('/interview');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Interview practice');
  await expect(page.locator('.topic')).toHaveCount(52);
  await expect(page.locator('.topic').first()).toContainText('01');
  await expect(
    page.locator('.topics .topic', { hasText: 'Scenario & Machine-Test Questions' }),
  ).toContainText('16 questions');
});

test('a topic hides answers until opened, and saves the marks', async ({ page }) => {
  await page.goto('/interview/scenarios');
  const questions = page.locator('.questions .question');
  await expect(questions).toHaveCount(16);
  await expect(page.getByTestId('tally')).toHaveText(/Knew it: 0 · To revise: 0 · Not tried: 16/);

  // The answer is hidden, then shown
  const first = questions.first();
  await expect(first.locator('app-markdown')).toBeHidden();
  await first.getByText('Show the answer').click();
  await expect(first.locator('app-markdown')).toContainText('small API service');
  await expect(first.getByRole('link', { name: /^Lesson: / })).toHaveAttribute(
    'href',
    '/scenarios/crud-app',
  );

  // Marks: "Knew it" on the first, "Revise" on the second
  await first.getByRole('button', { name: 'Knew it' }).click();
  await questions.nth(1).getByRole('button', { name: 'Revise' }).click();
  await expect(page.getByTestId('tally')).toHaveText(/Knew it: 1 · To revise: 1 · Not tried: 14/);
  await expect(first.getByRole('button', { name: 'Knew it' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );

  // The filter shows only the answer to revise
  await page.getByRole('button', { name: 'To revise' }).click();
  await expect(questions).toHaveCount(1);
  await page.getByRole('button', { name: 'Not tried' }).click();
  await expect(questions).toHaveCount(14);

  // Saved in this browser: a reload keeps the marks
  await page.reload();
  await expect(page.getByTestId('tally')).toHaveText(/Knew it: 1 · To revise: 1 · Not tried: 14/);
  await page.goto('/interview');
  await expect(page.getByTestId('practised')).toHaveText('Answers marked so far: 2');
  await expect(
    page.locator('.topics .topic', { hasText: 'Scenario & Machine-Test Questions' }),
  ).toContainText('1 knew · 1 to revise');
});

test('practice shows one card at a time, then a summary', async ({ page }) => {
  await page.goto('/interview/introduction');
  const total = await page.locator('.questions .question').count();
  await page.getByRole('button', { name: 'Practice one at a time' }).click();

  for (let index = 1; index <= total; index++) {
    await expect(page.locator('.practice')).toContainText(`Card ${index} of ${total}`);
    await page.getByRole('button', { name: index % 2 ? 'Knew it' : 'Revise' }).click();
  }
  await expect(page.locator('.practice')).toContainText('That was every card.');
  await expect(page.getByTestId('tally')).toHaveText(
    new RegExp(`Knew it: ${Math.ceil(total / 2)} · To revise: ${Math.floor(total / 2)}`),
  );
  await page.getByRole('button', { name: 'Back to the list' }).click();
  await expect(page.locator('.questions .question')).toHaveCount(total);
});

test('an unknown topic says so', async ({ page }) => {
  await page.goto('/interview/no-such-topic');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('No such topic');
});

// LESSON PAGE EXTRAS: section links, practice link, edit link

test('a lesson links its sections, its topic practice and its notes on GitHub', async ({
  page,
}) => {
  await page.goto('/scenarios/crud-app');
  const sayIt = page.locator('#say-it-like-this');
  await expect(sayIt).toBeVisible();
  await expect(page.getByRole('link', { name: 'Link to Key points' })).toHaveAttribute(
    'href',
    '/scenarios/crud-app#key-points',
  );
  await expect(sayIt.getByRole('link', { name: /Practise every question/ })).toHaveAttribute(
    'href',
    '/interview/scenarios',
  );
  await expect(page.getByRole('link', { name: /Edit these notes on GitHub/ })).toHaveAttribute(
    'href',
    'https://github.com/vishnu1845/ng-mastery/edit/main/src/app/topics/52-scenarios/crud-app/notes.md',
  );

  await page.getByRole('link', { name: 'Link to Key points' }).click();
  await expect(page).toHaveURL(/#key-points$/);
});

test('a shared #link opens the page at that section, after the notes load', async ({ page }) => {
  await page.goto('/scenarios/polling#say-it-like-this');
  const top = () =>
    page.locator('#say-it-like-this').evaluate((el) => el.getBoundingClientRect().top);
  await expect.poll(top).toBeGreaterThan(0);
  await expect.poll(top).toBeLessThan(200);
});

test('search finds the site pages', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Control+k');
  await page.keyboard.type('flashcards');
  await expect(page.getByRole('option', { name: /Interview practice/ })).toBeVisible();
});

test('a mock interview: three questions, one task, and the missed one is back tomorrow', async ({
  page,
}) => {
  await page.goto('/interview');
  await page.getByRole('link', { name: 'Start a mock interview' }).click();
  await page.getByRole('button', { name: 'Start' }).click();

  const question = page.getByRole('heading', { level: 1 });
  const showAnswer = page.getByRole('button', { name: /show the answer/ });
  await expect(page.getByText('Question 1 of 3')).toBeVisible();
  const missed = await question.innerText();
  await expect(page.locator('app-markdown')).toHaveCount(0);
  await expect(page.getByRole('timer')).toHaveText('0:02');
  await showAnswer.click();
  await expect(page.locator('app-markdown')).toBeVisible();
  await page.getByRole('button', { name: 'Not yet' }).click();
  for (const number of [2, 3]) {
    await expect(page.getByText(`Question ${number} of 3`)).toBeVisible();
    await showAnswer.click();
    await page.getByRole('button', { name: 'Knew it' }).click();
  }
  await expect(question).toHaveText('You knew 2 of 3');

  // THE TASK, with its own clock
  await page.getByRole('link', { name: 'Start the task' }).click();
  await expect(page).toHaveURL(/\/practice\/[\w-]+\?minutes=\d+$/);
  await expect(page.locator('app-countdown')).toHaveText(/^\s*\d+:\d\d left\s*$/);

  // TODAY nothing is due, TOMORROW the missed one is
  await page.goto('/interview/review');
  await expect(page.getByText('Nothing is due today.')).toBeVisible();
  await page.clock.setSystemTime(Date.now() + 24 * 60 * 60 * 1000);
  await page.goto('/interview');
  await page.getByRole('link', { name: '1 question due today' }).click();
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(question).toHaveText(missed);
});
