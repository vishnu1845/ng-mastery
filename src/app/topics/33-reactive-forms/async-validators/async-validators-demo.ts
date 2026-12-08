import { Component, inject, Injector, runInInjectionContext } from '@angular/core';
import { AsyncValidatorFn, FormControl, Validators } from '@angular/forms';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { SignupAsync } from './signup-async';
import { UsernameServer, usernameFree, usernameFreeDebounced } from './username-check';

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Async validators: pending, order, cancelling and debouncing, measured. */
@Component({
  imports: [CaseList, SignupAsync],
  selector: 'app-async-validators-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './async-validators-demo.html',
})
export default class AsyncValidatorsDemo {
  private readonly injector = inject(Injector);
  private readonly server = inject(UsernameServer);

  /** A fresh control with one async validator, made in an injection context. */
  private control(make: () => AsyncValidatorFn): FormControl<string> {
    return runInInjectionContext(
      this.injector,
      () =>
        new FormControl('', {
          nonNullable: true,
          validators: [Validators.required, Validators.minLength(3)],
          asyncValidators: make(),
        }),
    );
  }

  /** Types the values 50 ms apart, waits for the answer, and reports. */
  private async typeQuickly(make: () => AsyncValidatorFn): Promise<string> {
    const control = this.control(make);
    const before = this.server.requests();
    for (const value of ['m', 'mi', 'mik', 'mika', 'mikasa']) {
      control.setValue(value);
      await wait(50);
    }
    await wait(900);
    return `server requests ${this.server.requests() - before} · ${control.status}`;
  }

  protected readonly cases: Case[] = [
    {
      code: "setValue('admin'): status right away, then 500 ms later",
      run: async () => {
        const control = this.control(usernameFree);
        const statuses: string[] = [];
        control.statusChanges.subscribe((status) => statuses.push(status));
        control.setValue('admin');
        const now = control.status;
        await wait(500);
        return `right away ${now} · later ${control.status} ${JSON.stringify(control.errors)} · statusChanges ${statuses.join(' → ')}`;
      },
    },
    {
      code: "setValue('ab')  // fails minLength(3)",
      run: async () => {
        const before = this.server.requests();
        const control = this.control(usernameFree);
        control.setValue('ab');
        await wait(500);
        return `${control.status} ${JSON.stringify(control.errors)} · server requests ${this.server.requests() - before}`;
      },
    },
    {
      code: "Without a debounce: 'm', 'mi', 'mik', 'mika', 'mikasa', 50 ms apart",
      run: () => this.typeQuickly(usernameFree),
    },
    {
      code: 'With timer(300) + switchMap: the same five values',
      run: () => this.typeQuickly(usernameFreeDebounced),
    },
    {
      code: 'While PENDING: valid, invalid, pending of the control',
      run: () => {
        const control = this.control(usernameFree);
        control.setValue('mikasa');
        return `valid ${control.valid} · invalid ${control.invalid} · pending ${control.pending}`;
      },
    },
    {
      code: 'An async validator that returns null instead of an Observable',
      run: () => {
        const control = new FormControl('x', { asyncValidators: () => null as never });
        return `no error · ${control.status}`;
      },
    },
  ];
}
