import { JsonPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

// ENABLE / DISABLE FROM THE MODEL: the gift message is only part of the form when "gift" is ticked
@Component({
  selector: 'app-delivery-form',
  imports: [ReactiveFormsModule, JsonPipe],
  styleUrl: '../../32-template-driven-forms/_shared/form-parts.scss',
  template: `
    <form [formGroup]="form" class="form">
      <div class="field">
        <label for="dl-address">Address (updateOn: 'blur')</label>
        <input id="dl-address" formControlName="address" />
      </div>
      <label class="toggle"><input type="checkbox" formControlName="gift" /> This is a gift</label>
      <div class="field">
        <label for="dl-message">Gift message (required when enabled)</label>
        <input id="dl-message" formControlName="message" />
      </div>
    </form>
    <pre class="live mono">
form.value:  {{ form.value | json }}
form.status: {{ form.status }}   message.status: {{ form.controls.message.status }}</pre>
  `,
})
export class DeliveryForm {
  private readonly fb = inject(NonNullableFormBuilder);

  readonly form = this.fb.group({
    address: this.fb.control('', { validators: Validators.required, updateOn: 'blur' }),
    gift: false,
    // DISABLED AT CREATION: { value, disabled } (not a [disabled] binding in the template)
    message: this.fb.control({ value: '', disabled: true }, Validators.required),
  });

  constructor() {
    this.form.controls.gift.valueChanges.pipe(takeUntilDestroyed()).subscribe((gift) => {
      const message = this.form.controls.message;
      if (gift) message.enable();
      else message.disable();
    });
  }
}
