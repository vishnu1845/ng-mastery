import { Component, EnvironmentInjector, inject } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { BookingForm } from './booking-form';
import { CircularHost } from './circular-stepper';

/** Validation from inside a custom control, live and measured. */
@Component({
  imports: [CaseList, BookingForm],
  selector: 'app-cva-validation-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './cva-validation-demo.html',
})
export default class CvaValidationDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    {
      code: 'tickets.setValue(9)  // the control says max 6',
      run: () =>
        measure(BookingForm, this.env, (box) => {
          const tickets = box.instance.form.controls.tickets;
          tickets.setValue(9);
          return `${tickets.status} ${JSON.stringify(tickets.errors)} · the form added no validator itself`;
        }),
    },
    {
      code: "tickets.setValue(0)  // below the control's min of 1",
      run: () =>
        measure(BookingForm, this.env, (box) => {
          const tickets = box.instance.form.controls.tickets;
          tickets.setValue(0);
          return `errors ${JSON.stringify(tickets.errors)}: the directive merged the control's validator in`;
        }),
    },
    {
      code: 'tickets = 2, then the min input changes from 1 to 3',
      run: () =>
        measure(BookingForm, this.env, async (box) => {
          const tickets = box.instance.form.controls.tickets;
          tickets.setValue(2);
          const before = tickets.status;
          box.instance.minTickets.set(3);
          await box.settle();
          return `${before} → ${tickets.status} ${JSON.stringify(tickets.errors)} (registerOnValidatorChange)`;
        }),
    },
    {
      code: 'form.reset()  // tickets back to its start value 1',
      run: () =>
        measure(BookingForm, this.env, async (box) => {
          box.instance.form.controls.tickets.setValue(9);
          box.instance.form.reset();
          await box.settle();
          return `tickets ${box.instance.form.controls.tickets.value} ${box.instance.form.controls.tickets.status}`;
        }),
    },
    {
      code: 'Self-aware stepper: click + three times (guests 2 → 5, max 4)',
      run: () =>
        measure(BookingForm, this.env, async (box) => {
          const more = box.host
            .querySelector('app-self-aware-stepper')!
            .querySelectorAll('button')[1];
          for (let i = 0; i < 3; i++) more.click();
          await box.settle();
          const messages = [
            ...box.host.querySelector('app-self-aware-stepper')!.querySelectorAll('.field-error'),
          ].map((p) => p.textContent?.trim());
          return `guests ${box.instance.form.controls.guests.value} · its own messages: ${JSON.stringify(messages)}`;
        }),
    },
    {
      code: '❌ provides NG_VALUE_ACCESSOR and also injects NgControl',
      run: () => measure(CircularHost, this.env, () => 'no error'),
    },
  ];
}
