import { Component, signal } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { workspace } from '../../41-build-compilation/_shared/workspace';
import { failure, loadVitest } from '../_shared/run-tests';

/** The matchers the playground offers. */
const MATCHERS = ['toBe', 'toEqual', 'toStrictEqual', 'toContain', 'toBeCloseTo'] as const;
type Matcher = (typeof MATCHERS)[number];

/** "passed", or the first lines of Vitest's failure message. */
const outcome = (message: string | null, lines = 1) =>
  message === null
    ? 'passed'
    : `failed: ${message.split('\n').filter(Boolean).slice(0, lines).join(' / ')}`;

/** Vitest: describe, it, expect and vi, the tools of every Angular test since v21. */
@Component({
  imports: [CaseList],
  selector: 'app-vitest-basics-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
  ],
  templateUrl: './vitest-basics-demo.html',
})
export default class VitestBasicsDemo {
  protected readonly matchers = MATCHERS;
  protected readonly matcher = signal<Matcher>('toBe');
  protected readonly actual = signal('{ "name": "Naruto" }');
  protected readonly expected = signal('{ "name": "Naruto" }');
  protected readonly result = signal<string | null>(null);

  protected async check(): Promise<void> {
    const { expect } = await loadVitest();
    let actual: unknown;
    let expected: unknown;
    try {
      actual = JSON.parse(this.actual());
      expected = JSON.parse(this.expected());
    } catch {
      this.result.set('Both values must be JSON, like 42, "text", [1, 2] or { "a": 1 }.');
      return;
    }
    const message = await failure(() =>
      (expect(actual) as unknown as Record<Matcher, (value: unknown) => void>)[this.matcher()](
        expected,
      ),
    );
    this.result.set(message === null ? '✓ passed' : `✗ ${message}`);
  }

  protected readonly cases: Case[] = [
    {
      code: "fetch('/code/angular.json'): how this site runs its tests",
      run: async () => {
        const { test } = (await workspace()) as unknown as { test: { builder: string } };
        const pkg = await (await fetch('/code/package.json', { cache: 'no-store' })).json();
        return `builder: ${test.builder} · runner: vitest ${pkg.devDependencies.vitest} · test:ci: ${pkg.scripts['test:ci']}`;
      },
    },
    {
      code: "expect({ name: 'Naruto' }).toBe({ name: 'Naruto' }) · .toEqual(…)",
      run: async () => {
        const { expect } = await loadVitest();
        const toBe = await failure(() => expect({ name: 'Naruto' }).toBe({ name: 'Naruto' }));
        const toEqual = await failure(() => expect({ name: 'Naruto' }).toEqual({ name: 'Naruto' }));
        return `toBe ${outcome(toBe, 2)} · toEqual ${outcome(toEqual)}`;
      },
    },
    {
      code: "expect({ name: 'Goku', rank: undefined }) .toEqual / .toStrictEqual ({ name: 'Goku' })",
      run: async () => {
        const { expect } = await loadVitest();
        const actual = { name: 'Goku', rank: undefined };
        const toEqual = await failure(() => expect(actual).toEqual({ name: 'Goku' }));
        const strict = await failure(() => expect(actual).toStrictEqual({ name: 'Goku' }));
        return `toEqual ${outcome(toEqual)} · toStrictEqual ${outcome(strict)}`;
      },
    },
    {
      code: 'expect(0.1 + 0.2).toBe(0.3) · .toBeCloseTo(0.3)',
      run: async () => {
        const { expect } = await loadVitest();
        const toBe = await failure(() => expect(0.1 + 0.2).toBe(0.3));
        const close = await failure(() => expect(0.1 + 0.2).toBeCloseTo(0.3));
        return `toBe ${outcome(toBe)} · toBeCloseTo ${outcome(close)}`;
      },
    },
    {
      code: "expect(() => JSON.parse('{')).toThrow(SyntaxError) · expect(JSON.parse('{')).toThrow()",
      run: async () => {
        const { expect } = await loadVitest();
        const wrapped = await failure(() => expect(() => JSON.parse('{')).toThrow(SyntaxError));
        const direct = await failure(() => expect(JSON.parse('{')).toThrow());
        return `in a function: ${outcome(wrapped)} · called directly: ${direct === null ? 'passed' : `the error escapes expect(): ${direct.split('\n')[0]}`}`;
      },
    },
    {
      code: "const notify = vi.fn(); notify('Goku'); notify('Vegeta')",
      run: async () => {
        const { expect, vi } = await loadVitest();
        const notify = vi.fn();
        notify('Goku');
        notify('Vegeta');
        const wrong = await failure(() => expect(notify).toHaveBeenCalledWith('Gohan'));
        return `mock.calls: ${JSON.stringify(notify.mock.calls)} · toHaveBeenCalledWith('Gohan') ${outcome(wrong)}`;
      },
    },
    {
      code: "vi.fn().mockReturnValue(5) · vi.spyOn(Math, 'random').mockReturnValue(0.5)",
      run: async () => {
        const { vi } = await loadVitest();
        const price = vi.fn().mockReturnValue(5);
        const spy = vi.spyOn(Math, 'random').mockReturnValue(0.5);
        const random = Math.random();
        spy.mockRestore();
        return `price(): ${price()} · Math.random(): ${random} · after mockRestore(): real again: ${Math.random() !== 0.5}`;
      },
    },
  ];
}
