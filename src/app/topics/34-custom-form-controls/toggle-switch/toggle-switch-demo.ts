import { Component, EnvironmentInjector, inject } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure, Mounted } from '../../32-template-driven-forms/_shared/mount';
import { SettingsForm } from './settings-form';

/** The nth switch button in the settings form. */
const track = (box: Mounted<SettingsForm>, index: number) =>
  box.host.querySelectorAll<HTMLButtonElement>('button[role=switch]')[index];

/** A control without ControlValueAccessor, measured with every forms API. */
@Component({
  imports: [CaseList, SettingsForm],
  selector: 'app-toggle-switch-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './toggle-switch-demo.html',
})
export default class ToggleSwitchDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    {
      code: 'The formControlName directive on the switch: its valueAccessor',
      run: () =>
        measure(SettingsForm, this.env, (box) => {
          const directive = box.instance.directives()[0];
          return `valueAccessor ${directive.valueAccessor} · still bound: control ${directive.value}, switch aria-checked "${track(box, 0).getAttribute('aria-checked')}"`;
        }),
    },
    {
      code: 'Click the newsletter switch',
      run: () =>
        measure(SettingsForm, this.env, async (box) => {
          track(box, 0).click();
          await box.settle();
          const control = box.instance.form.controls.newsletter;
          return `control ${control.value} · dirty ${control.dirty} · touched ${control.touched}`;
        }),
    },
    {
      code: 'Click it, then focus leaves (blur)',
      run: () =>
        measure(SettingsForm, this.env, async (box) => {
          track(box, 0).click();
          track(box, 0).dispatchEvent(new Event('blur'));
          await box.settle();
          return `touched ${box.instance.form.controls.newsletter.touched} (from the touch output)`;
        }),
    },
    {
      code: 'newsletter.setValue(true)',
      run: () =>
        measure(SettingsForm, this.env, async (box) => {
          box.instance.form.controls.newsletter.setValue(true);
          await box.settle();
          return `aria-checked "${track(box, 0).getAttribute('aria-checked')}" · dirty ${box.instance.form.controls.newsletter.dirty}`;
        }),
    },
    {
      code: 'newsletter.disable()',
      run: () =>
        measure(SettingsForm, this.env, async (box) => {
          box.instance.form.controls.newsletter.disable();
          await box.settle();
          return `button disabled ${track(box, 0).disabled} · form.value ${JSON.stringify(box.instance.form.value)}`;
        }),
    },
    {
      code: 'terms (requiredTrue): off, then click it',
      run: () =>
        measure(SettingsForm, this.env, async (box) => {
          const terms = box.instance.form.controls.terms;
          const before = `${terms.status} ${JSON.stringify(terms.errors)}`;
          track(box, 1).click();
          await box.settle();
          return `${before} → ${terms.status}`;
        }),
    },
    {
      code: '[(ngModel)]="darkMode": click it',
      run: () =>
        measure(SettingsForm, this.env, async (box) => {
          await box.settle();
          const before = `${box.instance.darkMode()} (shown ${track(box, 2).getAttribute('aria-checked')})`;
          track(box, 2).click();
          await box.settle();
          return `darkMode() ${before} → ${box.instance.darkMode()}`;
        }),
    },
  ];
}
