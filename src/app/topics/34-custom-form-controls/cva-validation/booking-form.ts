import { JsonPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FieldErrors } from '@shared/forms/field-errors';
import { QuantityStepper } from '../_controls/quantity-stepper';
import { SelfAwareStepper } from './self-aware-stepper';

// TWO WAYS A CUSTOM CONTROL TAKES PART IN VALIDATION
@Component({
  selector: 'app-booking-form',
  imports: [ReactiveFormsModule, JsonPipe, QuantityStepper, SelfAwareStepper, FieldErrors],
  styleUrl: '../../32-template-driven-forms/_shared/form-parts.scss',
  template: `
    <form [formGroup]="form" class="form">
      <div class="field">
        <span>Tickets (NG_VALIDATORS inside the control: min {{ minTickets() }}, max 6)</span>
        <app-quantity-stepper
          formControlName="tickets"
          label="Tickets"
          [min]="minTickets()"
          [max]="6"
        />
        <app-field-errors
          id="bk-tickets-errors"
          label="Tickets"
          [errors]="form.controls.tickets.errors"
        />
      </div>
      <div class="field">
        <span
          >Guests (injects NgControl, shows its own messages; Validators.max(4) from the form)</span
        >
        <app-self-aware-stepper formControlName="guests" label="Guests" />
      </div>
      <div class="form-actions">
        <button type="button" class="btn" (click)="form.controls.tickets.setValue(9)">
          tickets.setValue(9)
        </button>
        <button type="button" class="btn" (click)="minTickets.set(minTickets() === 1 ? 3 : 1)">
          min {{ minTickets() === 1 ? '→ 3' : '→ 1' }}
        </button>
        <button type="button" class="btn" (click)="form.reset()">reset()</button>
      </div>
    </form>
    <pre class="live mono">form.value: {{ form.value | json }}  valid: {{ form.valid }}</pre>
  `,
})
export class BookingForm {
  private readonly fb = inject(NonNullableFormBuilder);
  readonly minTickets = signal(1);
  readonly form = this.fb.group({
    tickets: 1,
    guests: [2, Validators.max(4)],
  });
}
