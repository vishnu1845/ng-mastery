import { Component, EnvironmentInjector, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { StarRating } from '../_controls/star-rating';
import { NativeFields, WithCva, WithModel, WithPlain } from './forms-under-test';
import { ModelRating } from './ratings';

/** Sets a native element's value like a user would, and reads the control. */
function nativeCase(
  env: EnvironmentInjector,
  id: string,
  name: string,
  act: (el: HTMLInputElement) => void,
) {
  return measure(NativeFields, env, async (box) => {
    const element = box.host.querySelector<HTMLInputElement>(`#${id}`)!;
    act(element);
    await box.settle();
    const value = box.instance.form.get(name)?.value;
    return `control value ${JSON.stringify(value)} (${typeof value})`;
  });
}

/** Why custom controls need an accessor, and what Angular gives you for native elements. */
@Component({
  imports: [CaseList, ReactiveFormsModule, StarRating, ModelRating],
  selector: 'app-why-custom-controls-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './why-custom-controls-demo.html',
})
export default class WhyCustomControlsDemo {
  private readonly env = inject(EnvironmentInjector);
  protected readonly cvaRating = new FormControl(3);
  protected readonly modelRating = new FormControl(3);

  protected readonly customCases: Case[] = [
    {
      code: '<app-plain-rating formControlName="rating" />  // only an input()',
      run: () => measure(WithPlain, this.env, () => 'no error'),
    },
    {
      code: '<app-star-rating formControlName="rating" />  // implements ControlValueAccessor',
      run: () =>
        measure(WithCva, this.env, async (box) => {
          box.host.querySelectorAll<HTMLButtonElement>('.star')[4].click();
          await box.settle();
          return `works: on screen ${box.host.querySelectorAll('.star.on').length} stars after a click on star 5 · control ${box.instance.form.value.rating}`;
        }),
    },
    {
      code: '<app-model-rating formControlName="rating" />  // value = model(0), no ControlValueAccessor',
      run: () =>
        measure(WithModel, this.env, async (box) => {
          const shown = box.host.textContent?.split('★').length;
          box.host.querySelectorAll<HTMLButtonElement>('.star')[4].click();
          await box.settle();
          return `works: start value shown (${(shown ?? 1) - 1} filled stars) · after a click on star 5 the control is ${box.instance.form.value.rating}`;
        }),
    },
  ];

  protected readonly nativeCases: Case[] = [
    {
      code: '<input>: type "42"',
      run: () =>
        nativeCase(this.env, 'nf-text', 'text', (el) => {
          el.value = '42';
          el.dispatchEvent(new Event('input'));
        }),
    },
    {
      code: '<input type="number">: type "42"',
      run: () =>
        nativeCase(this.env, 'nf-number', 'number', (el) => {
          el.value = '42';
          el.dispatchEvent(new Event('input'));
        }),
    },
    {
      code: '<input type="number">: clear it',
      run: () =>
        nativeCase(this.env, 'nf-number', 'number', (el) => {
          el.value = '';
          el.dispatchEvent(new Event('input'));
        }),
    },
    {
      code: '<input type="range">: move to 80',
      run: () =>
        nativeCase(this.env, 'nf-range', 'range', (el) => {
          el.value = '80';
          el.dispatchEvent(new Event('input'));
        }),
    },
    {
      code: '<input type="checkbox">: tick it',
      run: () => nativeCase(this.env, 'nf-check', 'check', (el) => el.click()),
    },
    {
      code: '<input type="radio" value="a">: pick it',
      run: () => nativeCase(this.env, 'nf-radio-a', 'radio', (el) => el.click()),
    },
    {
      code: '<select> with [ngValue]="2": pick "two"',
      run: () =>
        nativeCase(this.env, 'nf-select', 'select', (el) => {
          const select = el as unknown as HTMLSelectElement;
          select.selectedIndex = 1;
          select.dispatchEvent(new Event('change'));
        }),
    },
  ];
}
