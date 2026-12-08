import { Component, EnvironmentInjector, inject } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../_shared/mount';
import { ValidatorPlayground } from './validator-playground';

/** Types one value into one input of a fresh playground and reads that control's errors. */
function errorsFor(env: EnvironmentInjector, id: string, name: string, value: string) {
  return measure(ValidatorPlayground, env, async (box) => {
    await box.settle();
    await box.type(`#${id}`, value);
    return `errors ${box.instance.errorsOf(name)}`;
  });
}

/** Every built-in validator attribute, live, then the edge cases measured. */
@Component({
  imports: [CaseList, ValidatorPlayground],
  selector: 'app-html-validation-demo',
  styleUrl: '../_shared/forms-lesson.scss',
  templateUrl: './html-validation-demo.html',
})
export default class HtmlValidationDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    {
      code: "required, value '   ' (three spaces)",
      run: () => errorsFor(this.env, 'v-required', 'required', '   '),
    },
    {
      code: 'minlength="3", value \'\'',
      run: () => errorsFor(this.env, 'v-minlength', 'minlength', ''),
    },
    {
      code: 'minlength="3", value \'ab\'',
      run: () => errorsFor(this.env, 'v-minlength', 'minlength', 'ab'),
    },
    {
      code: 'maxlength="5", value \'abcdefg\' set from code (typing stops at 5)',
      run: () => errorsFor(this.env, 'v-maxlength', 'maxlength', 'abcdefg'),
    },
    {
      code: 'pattern="[A-Z]{3}", value \'ABCD\'',
      run: () => errorsFor(this.env, 'v-pattern', 'pattern', 'ABCD'),
    },
    {
      code: "email, value 'naruto@example'  // no dot",
      run: () => errorsFor(this.env, 'v-email', 'email', 'naruto@example'),
    },
    {
      code: "email, value 'naruto'",
      run: () => errorsFor(this.env, 'v-email', 'email', 'naruto'),
    },
    {
      code: 'type="email" only, value \'naruto\'',
      run: () => errorsFor(this.env, 'v-type-email', 'typeEmail', 'naruto'),
    },
    {
      code: 'type="number" min="1" max="10", value \'11\'',
      run: () => errorsFor(this.env, 'v-number', 'number', '11'),
    },
    {
      code: 'The <form> element after Angular renders it',
      run: () =>
        measure(ValidatorPlayground, this.env, (box) => {
          const form = box.host.querySelector('form')!;
          const attributes = [...form.attributes]
            .map((a) => a.name)
            .filter((n) => !n.startsWith('_ng'));
          return `attributes: ${attributes.join(', ')} · browser checkValidity() ${form.checkValidity()} (fields are empty and one is required)`;
        }),
    },
  ];
}
