import { Component, EnvironmentInjector, inject, Type } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import {
  StarsFormControl,
  StarsFormControlName,
  StarsFormField,
  StarsNgModel,
  SwitchFormControl,
  SwitchFormControlName,
  SwitchFormField,
  SwitchNgModel,
} from './bindings';

/** What every binding component offers the measurement. */
interface Binding<T> {
  read(): T;
  write(value: T): void;
  disable(): void;
}

/** Stars: start value shown, model → view, view → model, disable. */
function stars(env: EnvironmentInjector, type: Type<Binding<number | null>>) {
  return measure(type, env, async (box) => {
    await box.settle();
    const on = () => box.host.querySelectorAll('.star.on').length;
    const start = on();
    box.instance.write(4);
    await box.settle();
    await box.settle(); // ngModel writes a microtask later
    const written = on();
    box.host.querySelectorAll<HTMLButtonElement>('.star')[0].click();
    await box.settle();
    const clicked = box.instance.read();
    box.instance.disable();
    await box.settle();
    await box.settle();
    const disabled = [...box.host.querySelectorAll<HTMLButtonElement>('.star')].every(
      (b) => b.disabled,
    );
    return `start ${start}★ · write(4) shows ${written}★ · click star 1 → model ${clicked} · disabled ${disabled}`;
  });
}

/** Switch: start value shown, model → view, view → model, disable. */
function toggles(env: EnvironmentInjector, type: Type<Binding<boolean | null>>) {
  return measure(type, env, async (box) => {
    await box.settle();
    const button = () => box.host.querySelector<HTMLButtonElement>('button[role=switch]')!;
    const start = button().getAttribute('aria-checked');
    box.instance.write(true);
    await box.settle();
    await box.settle();
    const written = button().getAttribute('aria-checked');
    button().click();
    await box.settle();
    const clicked = box.instance.read();
    box.instance.disable();
    await box.settle();
    await box.settle();
    return `start ${start} · write(true) shows ${written} · click → model ${clicked} · disabled ${button().disabled}`;
  });
}

/** The same two controls with formControl, formControlName, ngModel and formField. */
@Component({
  imports: [
    CaseList,
    StarsFormControl,
    StarsFormControlName,
    StarsNgModel,
    StarsFormField,
    SwitchFormControl,
    SwitchFormControlName,
    SwitchNgModel,
    SwitchFormField,
  ],
  selector: 'app-works-everywhere-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './works-everywhere-demo.html',
})
export default class WorksEverywhereDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly starCases: Case[] = [
    {
      code: '<app-star-rating [formControl]="rating" />',
      run: () => stars(this.env, StarsFormControl),
    },
    {
      code: '<app-star-rating formControlName="rating" />',
      run: () => stars(this.env, StarsFormControlName),
    },
    { code: '<app-star-rating [(ngModel)]="rating" />', run: () => stars(this.env, StarsNgModel) },
    {
      code: '<app-star-rating [formField]="review.rating" />  // Signal Forms',
      run: () => stars(this.env, StarsFormField),
    },
  ];

  protected readonly switchCases: Case[] = [
    {
      code: '<app-toggle-switch [formControl]="on" />',
      run: () => toggles(this.env, SwitchFormControl),
    },
    {
      code: '<app-toggle-switch formControlName="on" />',
      run: () => toggles(this.env, SwitchFormControlName),
    },
    { code: '<app-toggle-switch [(ngModel)]="on" />', run: () => toggles(this.env, SwitchNgModel) },
    {
      code: '<app-toggle-switch [formField]="settings.on" />  // Signal Forms',
      run: () => toggles(this.env, SwitchFormField),
    },
  ];
}
