import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField, provideSignalFormsConfig, required } from '@angular/forms/signals';
import { compatForm, NG_STATUS_CLASSES, SignalFormControl } from '@angular/forms/signals/compat';

// BOTTOM-UP: a new signal-forms control inside an existing reactive FormGroup
@Component({
  selector: 'app-signal-in-reactive',
  imports: [ReactiveFormsModule, FormField, JsonPipe],
  styleUrl: '../../32-template-driven-forms/_shared/form-parts.scss',
  template: `
    <form [formGroup]="profile" class="form">
      <div class="field">
        <label for="ir-name">Name (SignalFormControl, required)</label>
        <input id="ir-name" [formField]="name.fieldTree" />
      </div>
      <div class="field">
        <label for="ir-age">Age (FormControl)</label>
        <input id="ir-age" type="number" formControlName="age" />
      </div>
    </form>
    <pre class="live mono">
profile.value: {{ profile.value | json }}  profile.valid: {{ profile.valid }}</pre>
  `,
})
export class SignalInReactive {
  readonly name = new SignalFormControl('Naruto', (path) => required(path));
  readonly profile = new FormGroup({ name: this.name, age: new FormControl(17) });
}

// TOP-DOWN: a new signal form that still contains an existing reactive FormControl
@Component({
  selector: 'app-reactive-in-signal',
  imports: [FormField, ReactiveFormsModule],
  styleUrl: '../../32-template-driven-forms/_shared/form-parts.scss',
  template: `
    <div class="form">
      <div class="field">
        <label for="rs-name">Name (a signal field)</label>
        <input id="rs-name" [formField]="contact.name" />
      </div>
      <div class="field">
        <label for="rs-phone">Phone (the old FormControl, required)</label>
        <input id="rs-phone" [formControl]="phone" />
      </div>
    </div>
    <pre class="live mono">
name "{{ contact.name().value() }}" · phone "{{ contact.phone().value() }}" · valid: {{
        contact().valid()
      }}</pre>
  `,
})
export class ReactiveInSignal {
  readonly phone = new FormControl('', { nonNullable: true, validators: Validators.required });
  readonly model = signal({ name: 'Sasuke', phone: this.phone });
  readonly contact = compatForm(this.model, (path) => required(path.name));
}

// THE NG-* CLASSES, switched on for signal forms in this component
@Component({
  selector: 'app-with-status-classes',
  imports: [FormField],
  providers: [provideSignalFormsConfig({ classes: NG_STATUS_CLASSES })],
  template: `<input id="sc-email" [formField]="contact.email" aria-label="Email" />`,
})
export class WithStatusClasses {
  readonly contact = form(signal({ email: '' }), (path) => required(path.email));
}
