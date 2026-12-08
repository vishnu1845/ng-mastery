import { Component, inject, Injector, runInInjectionContext, signal } from '@angular/core';
import { apply, form, required } from '@angular/forms/signals';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { AccountForm } from './account-form';
import { confirmMatches, dateRange, usernameRules } from './rules';

/** Kind and message of each error. */
function show(errors: readonly { kind: string; message?: string }[]): string {
  return JSON.stringify(errors.map(({ kind, message }) => ({ kind, message })));
}

/** validate(), validateTree() and reusable schemas, live and measured. */
@Component({
  imports: [CaseList, AccountForm],
  selector: 'app-custom-validate-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './custom-validate-demo.html',
})
export default class CustomValidateDemo {
  private readonly injector = inject(Injector);

  private username(value: string): string {
    return runInInjectionContext(this.injector, () => {
      const field = form(signal(value), (path) => {
        required(path);
        apply(path, usernameRules);
      });
      return `errors ${show(field().errors())}`;
    });
  }

  private passwords(password: string, confirm: string) {
    return runInInjectionContext(this.injector, () => {
      const model = signal({ password, confirm });
      return { model, field: form(model, confirmMatches) };
    });
  }

  protected readonly cases: Case[] = [
    { code: "username 'kakashi sensei'", run: () => this.username('kakashi sensei') },
    { code: "username 'ADMIN'", run: () => this.username('ADMIN') },
    { code: "username 'root user'  // two rules fail", run: () => this.username('root user') },
    { code: "username ''", run: () => this.username('') },
    {
      code: "passwords 'chidori1' / 'chidori2': where is the error?",
      run: () => {
        const { field } = this.passwords('chidori1', 'chidori2');
        return `confirm ${show(field.confirm().errors())} · password ${show(field.password().errors())} · root valid ${field().valid()}`;
      },
    },
    {
      code: "Then change password to 'chidori2' (confirm untouched)",
      run: () => {
        const { field } = this.passwords('chidori1', 'chidori2');
        field.password().value.set('chidori2');
        return `confirm errors now ${show(field.confirm().errors())}: re-checked because it read password`;
      },
    },
    {
      code: "trip from '2026-12-20' to '2026-12-10' with validateTree on the group",
      run: () =>
        runInInjectionContext(this.injector, () => {
          const trip = form(signal({ from: '2026-12-20', to: '2026-12-10' }), dateRange);
          return `to ${show(trip.to().errors())} · group errors() ${trip().errors().length} · group errorSummary() ${trip().errorSummary().length}`;
        }),
    },
  ];
}
