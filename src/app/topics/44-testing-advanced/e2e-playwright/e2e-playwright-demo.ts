import { Component, signal } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { loadAdvancedLab } from '../_shared/lab-case';

const code = (path: string) =>
  fetch(`/code/${path}`, { cache: 'no-store' }).then((response) => response.text());

/** Opens a lesson in a hidden frame, clicks "Order" and waits for the result, like an e2e test. */
async function browserTest(): Promise<number> {
  const start = performance.now();
  const frame = document.createElement('iframe');
  frame.style.cssText = 'position:fixed;left:-10000px;width:400px;height:600px';
  frame.src = '/testing-advanced/component-test';
  document.body.append(frame);
  try {
    const find = (selector: string) => frame.contentDocument?.querySelector<HTMLElement>(selector);
    const until = async (check: () => boolean) => {
      while (!check()) {
        if (performance.now() - start > 20000) throw new Error('timed out');
        await new Promise((resolve) => setTimeout(resolve, 20));
      }
    };
    await until(
      () => !!find('app-order-card button') && frame.contentDocument?.readyState === 'complete',
    );
    // wait for hydration: the click must reach Angular
    await new Promise((resolve) => setTimeout(resolve, 300));
    find('app-order-card button')?.click();
    await until(() => !!find('[data-testid="orders"]')?.textContent?.includes('Ramen'));
    return performance.now() - start;
  } finally {
    frame.remove();
  }
}

const round = (ms: number) => (ms < 50 ? 'under 50 ms' : `about ${Math.round(ms / 100) * 100} ms`);

/** End-to-end tests with Playwright: the real app, in a real browser, through the real server. */
@Component({
  imports: [CaseList],
  selector: 'app-e2e-playwright-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
  ],
  templateUrl: './e2e-playwright-demo.html',
})
export default class E2ePlaywrightDemo {
  protected readonly race = signal('');

  protected async runRace(): Promise<void> {
    this.race.set('Running…');
    const unit = await (await loadAdvancedLab()).timedUnitTest();
    const e2e = await browserTest();
    this.race.set(
      `component test: ${round(unit.ms)} ("${unit.text}") · full page in a browser: ${round(e2e)}`,
    );
  }

  protected readonly cases: Case[] = [
    {
      code: "fetch('/code/playwright.config.ts'): projects and server",
      run: async () => {
        const config = await code('playwright.config.ts');
        const projects = [...config.matchAll(/name: '([^']+)'/g)].map((match) => match[1]);
        const command = /command: '([^']+)'/.exec(config)?.[1];
        const url = /url: '([^']+)'/.exec(config)?.[1];
        return `projects: ${projects.join(', ')} · webServer: ${command} on ${url}`;
      },
    },
    {
      code: 'The TIMING list: specs that run one at a time',
      run: async () => {
        const config = await code('playwright.config.ts');
        const list = /const TIMING = \[([\s\S]*?)\];/.exec(config)?.[1] ?? '';
        const specs = [...list.matchAll(/'([^']+)'/g)].map((match) => match[1]);
        return `${specs.length} patterns · includes this topic: ${specs.some((spec) => spec.includes('testing-advanced'))} · workers: ${/workers: (\d+)/.exec(config)?.[1]}`;
      },
    },
    {
      code: "fetch('/code/e2e/facts/testing-advanced.spec.ts'): this topic's own e2e spec",
      run: async () => {
        const spec = await code('e2e/facts/testing-advanced.spec.ts');
        const tests = spec.match(/^test\(/gm)?.length ?? 0;
        const usesRole = spec.includes('getByRole(');
        const polls = spec.includes('toHaveText(') || spec.includes('toContainText(');
        return `tests: ${tests} · uses getByRole: ${usesRole} · auto-waiting assertions: ${polls}`;
      },
    },
    {
      code: 'package.json: the Playwright version and the e2e script',
      run: async () => {
        const pkg = JSON.parse(await code('package.json'));
        return `@playwright/test ${pkg.devDependencies['@playwright/test']} · e2e: ${pkg.scripts.e2e}`;
      },
    },
  ];
}
