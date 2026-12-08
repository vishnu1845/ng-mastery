import { Component, EnvironmentInjector, inject } from '@angular/core';
import { submit } from '@angular/forms/signals';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure, Mounted } from '../../32-template-driven-forms/_shared/mount';
import { RegisterForm } from './register-form';

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Types into the name input like a user. */
function typeName(box: Mounted<RegisterForm>, value: string): void {
  const input = box.host.querySelector<HTMLInputElement>('#rg-name')!;
  input.value = value;
  input.dispatchEvent(new Event('input'));
}

const kinds = (errors: readonly { kind: string }[]) => JSON.stringify(errors.map((e) => e.kind));

/** validateHttp, debounce and submit, measured against the mock API (400 ms). */
@Component({
  imports: [CaseList, RegisterForm],
  selector: 'app-async-submit-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './async-submit-demo.html',
})
export default class AsyncSubmitDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    {
      code: "Type 'Naruto Uzumaki': the model at once, 350 ms later, and 1 s later",
      run: () =>
        measure(
          RegisterForm,
          this.env,
          async (box) => {
            const name = box.instance.register.name();
            typeName(box, 'Naruto Uzumaki');
            const now = `model "${box.instance.model().name}"`;
            await wait(350);
            const mid = `model "${box.instance.model().name}", pending ${name.pending()}`;
            await wait(700);
            return `${now} · 350 ms: ${mid} · 1 s: pending ${name.pending()}, errors ${kinds(name.errors())}`;
          },
          { attach: true },
        ),
    },
    {
      code: "Type 'Kakashi Hatake' (free): 1 s later",
      run: () =>
        measure(
          RegisterForm,
          this.env,
          async (box) => {
            typeName(box, 'Kakashi Hatake');
            await wait(1000);
            const name = box.instance.register.name();
            return `valid ${name.valid()} · errors ${kinds(name.errors())}`;
          },
          { attach: true },
        ),
    },
    {
      code: 'submit() with the form empty',
      run: () =>
        measure(
          RegisterForm,
          this.env,
          async (box) => {
            const register = box.instance.register;
            const ok = await submit(register);
            return `returned ${ok} · action calls ${box.instance.actionCalls()} · touched name ${register.name().touched()}, email ${register.email().touched()}`;
          },
          { attach: true },
        ),
    },
    {
      code: "Fill 'Rock Lee' and 'lee@example.dev', submit()",
      run: () =>
        measure(
          RegisterForm,
          this.env,
          async (box) => {
            box.instance.model.set({ name: 'Rock Lee', email: 'lee@example.dev' });
            await wait(600);
            const register = box.instance.register;
            const done = submit(register);
            const during = register().submitting();
            const ok = await done;
            return `submitting during ${during} · returned ${ok} · after ${register().submitting()} · "${box.instance.saved()}"`;
          },
          { attach: true },
        ),
    },
    {
      code: 'The same, the server answers 409 for the email',
      run: () =>
        measure(
          RegisterForm,
          this.env,
          async (box) => {
            box.instance.emailTaken.set(true);
            box.instance.model.set({ name: 'Shikamaru Nara', email: 'shikamaru@example.dev' });
            await wait(600);
            const register = box.instance.register;
            const ok = await submit(register);
            const errors = register
              .email()
              .errors()
              .map((e) => `${e.kind}: ${e.message}`);
            register.email().value.set('nara@example.dev');
            return `returned ${ok} · email errors ${JSON.stringify(errors)} · after editing the email ${kinds(register.email().errors())}`;
          },
          { attach: true },
        ),
    },
    {
      code: 'Press Enter in the form (a native submit event) with the form valid',
      run: () =>
        measure(
          RegisterForm,
          this.env,
          async (box) => {
            box.instance.model.set({ name: 'Neji Hyuga', email: 'neji@example.dev' });
            await wait(600);
            box.host
              .querySelector('form')!
              .dispatchEvent(new Event('submit', { cancelable: true }));
            await wait(600);
            return `action calls ${box.instance.actionCalls()} · "${box.instance.saved()}"`;
          },
          { attach: true },
        ),
    },
  ];
}
