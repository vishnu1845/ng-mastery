import { Component, Injector, inject, runInInjectionContext } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  FormControl,
  FormGroup,
  FormResetEvent,
  FormSubmittedEvent,
  PristineChangeEvent,
  StatusChangeEvent,
  TouchedChangeEvent,
  ValueChangeEvent,
  Validators,
} from '@angular/forms';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { CitySearch } from './city-search';

/** A group with one required field. */
function contact() {
  return new FormGroup({
    name: new FormControl('', Validators.required),
    city: new FormControl('Pune'),
  });
}

/** A short name for each unified control event. */
function describe(event: unknown): string {
  if (event instanceof ValueChangeEvent) return `Value(${JSON.stringify(event.value)})`;
  if (event instanceof StatusChangeEvent) return `Status(${event.status})`;
  if (event instanceof PristineChangeEvent) return `Pristine(${event.pristine})`;
  if (event instanceof TouchedChangeEvent) return `Touched(${event.touched})`;
  if (event instanceof FormSubmittedEvent) return 'Submitted';
  if (event instanceof FormResetEvent) return 'Reset';
  return '?';
}

/** valueChanges, statusChanges and events, measured. */
@Component({
  imports: [CaseList, CitySearch],
  selector: 'app-value-changes-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './value-changes-demo.html',
})
export default class ValueChangesDemo {
  private readonly injector = inject(Injector);

  protected readonly cases: Case[] = [
    {
      code: "name.setValue('Naruto'): the order of valueChanges and statusChanges",
      run: () => {
        const form = contact();
        const log: string[] = [];
        form.controls.name.valueChanges.subscribe(() => log.push('name.value'));
        form.controls.name.statusChanges.subscribe(() => log.push('name.status'));
        form.valueChanges.subscribe(() => log.push('form.value'));
        form.statusChanges.subscribe(() => log.push('form.status'));
        form.controls.name.setValue('Naruto');
        return log.join(' → ');
      },
    },
    {
      code: 'Inside name.valueChanges: read form.value',
      run: () => {
        const form = contact();
        let seen = '';
        form.controls.name.valueChanges.subscribe((name) => {
          seen = `name emitted "${name}" · form.value.name is still ${JSON.stringify(form.value.name)}`;
        });
        form.controls.name.setValue('Naruto');
        return seen;
      },
    },
    {
      code: 'subscribe(), then nothing changes: does valueChanges emit the current value?',
      run: () => {
        let emitted = 0;
        contact().valueChanges.subscribe(() => emitted++);
        return `emitted ${emitted}×: only changes, not the start value`;
      },
    },
    {
      code: 'toSignal(form.valueChanges) before any change',
      run: () =>
        runInInjectionContext(this.injector, () => {
          const form = contact();
          const value = toSignal(form.valueChanges);
          return `${JSON.stringify(value())}: use { initialValue: form.value } or startWith`;
        }),
    },
    {
      code: "form.events: name.setValue('Naruto'), markAsTouched(), markAsDirty()",
      run: () => {
        const form = contact();
        const log: string[] = [];
        form.events.subscribe((event) => log.push(describe(event)));
        form.controls.name.setValue('Naruto');
        form.controls.name.markAsTouched();
        form.controls.name.markAsDirty();
        return log.join(' · ');
      },
    },
    {
      code: 'form.events: form.reset()',
      run: () => {
        const form = contact();
        const log: string[] = [];
        form.events.subscribe((event) => log.push(describe(event)));
        form.reset();
        return log.join(' · ');
      },
    },
    {
      code: "setValue('Naruto', { emitEvent: false })",
      run: () => {
        const form = contact();
        let count = 0;
        form.events.subscribe(() => count++);
        form.controls.name.setValue('Naruto', { emitEvent: false });
        return `events ${count} · but value ${JSON.stringify(form.value)}, status ${form.status}`;
      },
    },
    {
      code: "name.setValue('Naruto', { onlySelf: true })",
      run: () => {
        const form = contact();
        form.controls.name.setValue('Naruto', { onlySelf: true });
        return `name ${form.controls.name.status} · form still ${form.status}, form.value.name ${JSON.stringify(form.value.name)}`;
      },
    },
  ];
}
