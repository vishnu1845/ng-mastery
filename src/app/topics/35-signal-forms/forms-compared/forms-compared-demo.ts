import { Component, EnvironmentInjector, inject, Type } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure, Mounted } from '../../32-template-driven-forms/_shared/mount';
import { ReactiveVersion, SignalVersion, TdVersion } from './three-forms';

/** What every version offers the measurement. */
interface Version {
  value(): unknown;
  emailErrors(): unknown;
  reset(): void;
}

const VERSIONS: [string, Type<Version>][] = [
  ['template-driven', TdVersion],
  ['reactive', ReactiveVersion],
  ['signal forms', SignalVersion],
];

/** Types into the email input like a user. */
function typeEmail(box: Mounted<Version>, value: string): void {
  const input = box.host.querySelector<HTMLInputElement>('input')!;
  input.value = value;
  input.dispatchEvent(new Event('input'));
}

/** Runs the same measurement on all three versions. */
async function all(
  env: EnvironmentInjector,
  run: (box: Mounted<Version>) => Promise<string> | string,
) {
  const lines: string[] = [];
  for (const [name, type] of VERSIONS) {
    lines.push(`${name}: ${await measure(type, env, run)}`);
  }
  return lines.join(' | ');
}

/** The three forms APIs side by side, measured the same way. */
@Component({
  imports: [CaseList],
  selector: 'app-forms-compared-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './forms-compared-demo.html',
})
export default class FormsComparedDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    {
      code: 'The value right after the first render',
      run: () => all(this.env, (box) => JSON.stringify(box.instance.value())),
    },
    {
      code: 'The value a microtask later (nickname is disabled)',
      run: () =>
        all(this.env, async (box) => {
          await box.settle();
          return JSON.stringify(box.instance.value());
        }),
    },
    {
      code: 'The email errors on load',
      run: () =>
        all(this.env, async (box) => {
          await box.settle();
          return JSON.stringify(box.instance.emailErrors());
        }),
    },
    {
      code: "Type 'naruto@example.dev', read the value at once",
      run: () =>
        all(this.env, async (box) => {
          await box.settle();
          typeEmail(box, 'naruto@example.dev');
          return JSON.stringify(box.instance.value());
        }),
    },
    {
      code: 'Classes on the email input after the first change detection',
      run: () =>
        all(this.env, async (box) => {
          await box.settle();
          const input = box.host.querySelector('input')!;
          return [...input.classList].filter((c) => c.startsWith('ng-')).join(' ') || '(none)';
        }),
    },
    {
      code: "Type 'naruto@example.dev', then reset",
      run: () =>
        all(this.env, async (box) => {
          await box.settle();
          typeEmail(box, 'naruto@example.dev');
          box.instance.reset();
          await box.settle();
          return JSON.stringify(box.instance.value());
        }),
    },
  ];
}
