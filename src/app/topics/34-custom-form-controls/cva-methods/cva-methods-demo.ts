import { JsonPipe } from '@angular/common';
import { Component, EnvironmentInjector, inject, signal, viewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure, Mounted } from '../../32-template-driven-forms/_shared/mount';
import { LoggedInput } from './logged-input';

/** A logged input bound to a FormControl('Naruto'). */
@Component({
  selector: 'app-logged-host',
  imports: [ReactiveFormsModule, LoggedInput],
  template: `<app-logged-input [formControl]="name" [echoWrites]="echo()" />`,
})
export class LoggedHost {
  readonly name = new FormControl('Naruto');
  readonly echo = signal(false);
  readonly logged = viewChild.required(LoggedInput);
}

/** Runs steps on a fresh host and returns the calls they caused. */
function calls(
  env: EnvironmentInjector,
  steps: (box: Mounted<LoggedHost>) => void | Promise<void>,
) {
  return measure(LoggedHost, env, async (box) => {
    const log = box.instance.logged().log;
    const before = log().length;
    await steps(box);
    const after = log().slice(before);
    return after.length ? after.join(' → ') : 'no calls';
  });
}

/** The four ControlValueAccessor methods: who calls them, and when. */
@Component({
  imports: [CaseList, ReactiveFormsModule, LoggedInput, JsonPipe],
  selector: 'app-cva-methods-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './cva-methods-demo.html',
})
export default class CvaMethodsDemo {
  private readonly env = inject(EnvironmentInjector);
  protected readonly name = new FormControl('Naruto');
  protected readonly logged = viewChild.required(LoggedInput);

  protected toggle(): void {
    if (this.name.disabled) this.name.enable();
    else this.name.disable();
  }

  protected readonly cases: Case[] = [
    {
      code: 'Mount <app-logged-input [formControl]="name" />, name = FormControl(\'Naruto\')',
      run: () => measure(LoggedHost, this.env, (box) => box.instance.logged().log().join(' → ')),
    },
    {
      code: "name.setValue('Goku')",
      run: () => calls(this.env, (box) => box.instance.name.setValue('Goku')),
    },
    {
      code: "name.setValue('Goku', { emitModelToViewChange: false })",
      run: () =>
        calls(this.env, (box) =>
          box.instance.name.setValue('Goku', { emitModelToViewChange: false }),
        ),
    },
    {
      code: "name.setValue('Naruto')  // the same value again",
      run: () => calls(this.env, (box) => box.instance.name.setValue('Naruto')),
    },
    {
      code: "The user types 'Sasuke', then leaves",
      run: () =>
        measure(LoggedHost, this.env, async (box) => {
          const input = box.host.querySelector('input')!;
          input.value = 'Sasuke';
          input.dispatchEvent(new Event('input'));
          input.dispatchEvent(new Event('blur'));
          const name = box.instance.name;
          return `${box.instance.logged().log().slice(4).join(' → ')} · control "${name.value}", dirty ${name.dirty}, touched ${name.touched}`;
        }),
    },
    {
      code: 'name.disable(), then name.enable()',
      run: () =>
        calls(this.env, (box) => {
          box.instance.name.disable();
          box.instance.name.enable();
        }),
    },
    {
      code: 'name.reset()',
      run: () => calls(this.env, (box) => box.instance.name.reset()),
    },
    {
      code: "❌ writeValue also calls onChange: name.setValue('Goku'), then dirty?",
      run: () =>
        measure(LoggedHost, this.env, async (box) => {
          box.instance.echo.set(true);
          await box.settle();
          const name = box.instance.name;
          let emitted = 0;
          name.valueChanges.subscribe(() => emitted++);
          name.setValue('Goku');
          return `dirty ${name.dirty} (code changed it, not the user) · valueChanges fired ${emitted}×`;
        }),
    },
  ];
}
