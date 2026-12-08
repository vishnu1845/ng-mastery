import {
  Component,
  EnvironmentInjector,
  inject,
  Injector,
  runInInjectionContext,
  signal,
} from '@angular/core';
import { email, FieldTree, form, min, minLength, pattern, required } from '@angular/forms/signals';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { SignupForm } from './signup-form';

/** Only the kind and message of each error, for printing. */
function show(errors: readonly { kind: string; message?: string }[]): string {
  return JSON.stringify(
    errors.map(({ kind, message }) => (message ? { kind, message } : { kind })),
  );
}

/** Built-in rules: errors, messages, and what they put on the input. */
@Component({
  imports: [CaseList, SignupForm],
  selector: 'app-validation-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './validation-demo.html',
})
export default class ValidationDemo {
  private readonly env = inject(EnvironmentInjector);
  private readonly injector = inject(Injector);

  /** The errors of a one-value form: form(signal(value), rule). */
  private check(make: () => FieldTree<unknown>): string {
    return runInInjectionContext(this.injector, () => `errors ${show(make()().errors())}`);
  }

  protected readonly cases: Case[] = [
    {
      code: "required, '   ' (three spaces)",
      run: () => this.check(() => form(signal('   '), (p) => required(p))),
    },
    {
      code: 'required, false',
      run: () => this.check(() => form(signal(false), (p) => required(p))),
    },
    { code: 'required, 0', run: () => this.check(() => form(signal(0), (p) => required(p))) },
    {
      code: 'required, [] (an empty array)',
      run: () => this.check(() => form(signal<string[]>([]), (p) => required(p))),
    },
    {
      code: "minLength(3), ''",
      run: () => this.check(() => form(signal(''), (p) => minLength(p, 3))),
    },
    {
      code: "minLength(3), 'ab'",
      run: () => this.check(() => form(signal('ab'), (p) => minLength(p, 3))),
    },
    {
      code: "email, 'naruto@konoha'  // no dot",
      run: () => this.check(() => form(signal('naruto@konoha'), (p) => email(p))),
    },
    {
      code: "pattern(/[A-Z]{3}/), 'ABCD'  // not anchored",
      run: () => this.check(() => form(signal('ABCD'), (p) => pattern(p, /[A-Z]{3}/))),
    },
    {
      code: "pattern(/[A-Z]{3}/), ''",
      run: () => this.check(() => form(signal(''), (p) => pattern(p, /[A-Z]{3}/))),
    },
    { code: 'min(18), 17', run: () => this.check(() => form(signal(17), (p) => min(p, 18))) },
    {
      code: "required(p, { message: 'Pick a username.' }), ''",
      run: () =>
        this.check(() => form(signal(''), (p) => required(p, { message: 'Pick a username.' }))),
    },
    {
      code: "required(p, { when: () => false }), ''",
      run: () => this.check(() => form(signal(''), (p) => required(p, { when: () => false }))),
    },
    {
      code: "Mounted signup form: the inputs' native attributes",
      run: () =>
        measure(SignupForm, this.env, (box) => {
          const attrs = (id: string, names: string[]) => {
            const input = box.host.querySelector(`#${id}`)!;
            return names.map((name) => `${name}=${input.getAttribute(name) ?? '–'}`).join(' ');
          };
          return `username: ${attrs('sv-username', ['required', 'minlength', 'maxlength'])} · age: ${attrs('sv-age', ['min', 'max'])}`;
        }),
    },
    {
      code: "Mounted, on load (username '', age 17): where do the errors live?",
      run: () =>
        measure(SignupForm, this.env, (box) => {
          const form = box.instance.signup;
          return `age field ${show(form.age().errors())} · root errors() ${form().errors().length}, errorSummary() ${form().errorSummary().length}`;
        }),
    },
  ];
}
