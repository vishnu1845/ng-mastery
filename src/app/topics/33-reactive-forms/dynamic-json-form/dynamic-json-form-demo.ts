import { Component, EnvironmentInjector, inject, signal } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { DynamicForm } from './dynamic-form';
import { buildForm, EVENT_FORM, FEEDBACK_FORM, FieldConfig } from './field-config';

/** A form built from JSON, live and measured. */
@Component({
  imports: [CaseList, DynamicForm],
  selector: 'app-dynamic-json-form-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './dynamic-json-form-demo.html',
})
export default class DynamicJsonFormDemo {
  private readonly env = inject(EnvironmentInjector);
  protected readonly configs: Record<string, FieldConfig[]> = {
    feedback: FEEDBACK_FORM,
    event: EVENT_FORM,
  };
  protected readonly names = ['feedback', 'event'] as const;
  protected readonly chosen = signal<(typeof this.names)[number]>('feedback');

  protected readonly cases: Case[] = [
    {
      code: 'buildForm(FEEDBACK_FORM): value and validity',
      run: () => {
        const form = buildForm(FEEDBACK_FORM);
        return `${JSON.stringify(form.value)} · valid ${form.valid} · invalid controls: ${Object.keys(
          form.controls,
        )
          .filter((k) => form.controls[k].invalid)
          .join(', ')}`;
      },
    },
    {
      code: 'Fill name, email and age 16',
      run: () => {
        const form = buildForm(FEEDBACK_FORM);
        form.patchValue({ name: 'Naruto', email: 'naruto@example.dev', age: 16 });
        return `age errors ${JSON.stringify(form.controls['age'].errors)} · valid ${form.valid}`;
      },
    },
    {
      code: 'Mounted: render FEEDBACK_FORM, then switch the input to EVENT_FORM',
      run: () =>
        measure(DynamicForm, this.env, async (box) => {
          box.ref.setInput('fields', FEEDBACK_FORM);
          await box.settle();
          const first = box.host.querySelectorAll('input, select').length;
          box.ref.setInput('fields', EVENT_FORM);
          await box.settle();
          const inputs = [...box.host.querySelectorAll<HTMLInputElement>('input, select')];
          return `fields ${first} → ${inputs.length} · values ${JSON.stringify(inputs.map((i) => i.value))}`;
        }),
    },
  ];
}
