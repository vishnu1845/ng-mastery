import {
  ApplicationRef,
  Component,
  EnvironmentInjector,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure, Mounted } from '../../32-template-driven-forms/_shared/mount';
import { DynamicForm } from './dynamic-form';
import { buildForm, FieldConfig, SIGNUP_FORM } from './form-config';

/** A parent that passes the config in, like a page would. */
@Component({
  selector: 'app-signup-host',
  imports: [DynamicForm],
  template: '<app-dynamic-form [fields]="fields()" />',
})
class SignupHost {
  readonly fields = signal<FieldConfig[]>(SIGNUP_FORM);
  readonly dynamic = viewChild.required(DynamicForm);
}

/** A number field whose type is bound instead of written. */
@Component({
  selector: 'app-bound-type',
  imports: [ReactiveFormsModule],
  template: `<input class="bound" [type]="'number'" [formControl]="bound" />
    <input class="static" type="number" [formControl]="fixed" />`,
})
class BoundType {
  readonly bound = new FormControl<number | null>(null);
  readonly fixed = new FormControl<number | null>(null);
}

const errors = (host: HTMLElement) =>
  [...host.querySelectorAll('.field-error')].map((line) => line.textContent!.trim()).join(' · ');

@Component({
  selector: 'app-dynamic-form-demo',
  imports: [CaseList, DynamicForm],
  templateUrl: './dynamic-form-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class DynamicFormDemo {
  private readonly env = inject(EnvironmentInjector);
  private readonly appRef = inject(ApplicationRef);
  protected readonly config = SIGNUP_FORM;

  /** The signup form on a parent, attached so its effect runs. */
  private signup(run: (box: Mounted<SignupHost>) => Promise<string>): Promise<string> {
    return measure(
      SignupHost,
      this.env,
      async (box) => {
        await this.appRef.whenStable();
        return run(box);
      },
      { attach: true },
    );
  }

  private async submit(box: Mounted<SignupHost>): Promise<void> {
    box.host.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await this.appRef.whenStable();
  }

  private async choosePlan(box: Mounted<SignupHost>, index: number): Promise<void> {
    const select = box.host.querySelector<HTMLSelectElement>('#dyn-plan')!;
    select.selectedIndex = index; // 1 free, 2 pro, 3 team
    select.dispatchEvent(new Event('change'));
    await this.appRef.whenStable();
  }

  protected readonly cases: Case[] = [
    {
      code: 'buildForm(SIGNUP_FORM): 6 fields of config',
      run: () => {
        const form = buildForm(SIGNUP_FORM);
        return `controls: ${Object.keys(form.controls).join(', ')} · teamSize disabled: ${form.controls['teamSize'].disabled} · valid: ${form.valid}`;
      },
    },
    {
      code: 'Submit the empty form',
      run: () =>
        this.signup(async (box) => {
          await this.submit(box);
          return errors(box.host);
        }),
    },
    {
      code: "Choose the plan 'team' (teamSize has showWhen: plan = team)",
      run: () =>
        this.signup(async (box) => {
          const count = () => box.host.querySelectorAll('.field').length;
          const before = count();
          await this.choosePlan(box, 3);
          const form = box.instance.dynamic().form();
          return `fields on screen: ${before} → ${count()} · 'teamSize' in form.value: ${'teamSize' in form.value}`;
        }),
    },
    {
      code: 'Fill in name, email, age 25, plan pro, tick the terms, submit',
      run: () =>
        this.signup(async (box) => {
          await box.type('#dyn-name', 'Naruto Uzumaki');
          await box.type('#dyn-email', 'naruto@example.dev');
          await box.type('#dyn-age', '25');
          await this.choosePlan(box, 2);
          box.host.querySelector<HTMLInputElement>('#dyn-terms')!.click();
          await this.submit(box);
          const sent = box.instance.dynamic().sent();
          return `sent: ${JSON.stringify(sent)} · typeof age: ${typeof sent?.['age']}`;
        }),
    },
    {
      code: 'Age 17, name "Na", email "naruto@", then submit',
      run: () =>
        this.signup(async (box) => {
          await box.type('#dyn-name', 'Na');
          await box.type('#dyn-email', 'naruto@');
          await box.type('#dyn-age', '17');
          await this.submit(box);
          return errors(box.host);
        }),
    },
    {
      code: `Type 42 into <input [type]="'number'"> vs <input type="number">`,
      run: () =>
        measure(BoundType, this.env, async (box) => {
          await box.type('.bound', '42');
          await box.type('.static', '42');
          const bound = box.instance.bound.value;
          const fixed = box.instance.fixed.value;
          return `bound type: ${JSON.stringify(bound)} (${typeof bound}) · static type: ${JSON.stringify(fixed)} (${typeof fixed})`;
        }),
    },
    {
      code: "Type a name, then the server adds a 'phone' field to the config",
      run: () =>
        this.signup(async (box) => {
          await box.type('#dyn-name', 'Naruto Uzumaki');
          const before = box.instance.dynamic().form();
          box.instance.fields.update((fields) => [
            ...fields,
            { key: 'phone', label: 'Phone', type: 'text' },
          ]);
          await this.appRef.whenStable();
          const after = box.instance.dynamic().form();
          return `controls: ${Object.keys(after.controls).length} · a new FormGroup: ${before !== after} · name after: ${JSON.stringify(after.value['name'])}`;
        }),
    },
  ];
}
