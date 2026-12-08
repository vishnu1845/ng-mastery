import { Component, EnvironmentInjector, inject } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure, Mounted } from '../../32-template-driven-forms/_shared/mount';
import { ContactForm } from './contact-form';

/** The email field's and the root's flags. */
function states(box: Mounted<ContactForm>): string {
  const email = box.instance.contact.email();
  const root = box.instance.contact();
  const flags = (s: { valid(): boolean; touched(): boolean; dirty(): boolean }) =>
    `valid ${s.valid()}, touched ${s.touched()}, dirty ${s.dirty()}`;
  return `email: ${flags(email)} · root: ${flags(root)}`;
}

function after(
  env: EnvironmentInjector,
  steps: (box: Mounted<ContactForm>) => void | Promise<void>,
) {
  return measure(ContactForm, env, async (box) => {
    await steps(box);
    await box.settle();
    return states(box);
  });
}

const input = (box: Mounted<ContactForm>) => box.host.querySelector<HTMLInputElement>('#fs-email')!;

/** Field state signals, live and measured. */
@Component({
  imports: [CaseList, ContactForm],
  selector: 'app-field-state-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './field-state-demo.html',
})
export default class FieldStateDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    { code: 'On load', run: () => after(this.env, () => undefined) },
    { code: 'Focus the email input', run: () => after(this.env, (box) => input(box).focus()) },
    {
      code: 'Focus, then leave it (blur)',
      run: () =>
        after(this.env, (box) => {
          input(box).focus();
          input(box).dispatchEvent(new Event('blur'));
        }),
    },
    {
      code: "Type 'a', then delete it",
      run: () =>
        after(this.env, (box) => {
          for (const value of ['a', '']) {
            input(box).value = value;
            input(box).dispatchEvent(new Event('input'));
          }
        }),
    },
    {
      code: "model.update(…email: 'naruto@example.dev') from code",
      run: () =>
        after(this.env, (box) =>
          box.instance.model.update((m) => ({ ...m, email: 'naruto@example.dev' })),
        ),
    },
    {
      code: 'contact().markAsTouched()',
      run: () => after(this.env, (box) => box.instance.contact().markAsTouched()),
    },
    {
      code: "Type 'x@y.in', blur, then contact().reset()",
      run: () =>
        measure(ContactForm, this.env, async (box) => {
          input(box).value = 'x@y.in';
          input(box).dispatchEvent(new Event('input'));
          input(box).dispatchEvent(new Event('blur'));
          box.instance.contact().reset();
          await box.settle();
          return `${states(box)} · model email still "${box.instance.model().email}"`;
        }),
    },
    {
      code: "email().getError('required') and errors() on load",
      run: () =>
        measure(ContactForm, this.env, (box) => {
          const email = box.instance.contact.email();
          const error = email.getError('required');
          return `getError → kind "${error?.kind}", fieldTree is contact.email: ${error?.fieldTree === box.instance.contact.email} · errors() ${JSON.stringify(email.errors().map((e) => e.kind))}`;
        }),
    },
    {
      code: 'email().focusBoundControl()',
      run: () =>
        measure(ContactForm, this.env, (box) => {
          box.instance.contact.email().focusBoundControl();
          return `focus on #${document.activeElement?.id}`;
        }),
    },
  ];
}
