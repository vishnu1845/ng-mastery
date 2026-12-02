import { JsonPipe } from '@angular/common';
import { Component, viewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { StateTable } from '../_shared/state-table';

// NGMODELGROUP: the controls inside become one nested object, with its own validity
@Component({
  selector: 'app-checkout-form',
  styleUrl: '../_shared/form-parts.scss',
  imports: [FormsModule, JsonPipe, StateTable],
  template: `
    <form #f="ngForm" class="form">
      <div class="field">
        <label for="co-name">Name</label>
        <input id="co-name" name="name" ngModel required />
      </div>

      <fieldset class="form-group" ngModelGroup="address" #address="ngModelGroup">
        <legend>address</legend>
        <div class="field">
          <label for="co-city">City</label>
          <input id="co-city" name="city" ngModel required />
        </div>
        <div class="field">
          <label for="co-pin">PIN code</label>
          <input id="co-pin" name="pin" ngModel required pattern="[0-9]{6}" inputmode="numeric" />
        </div>
      </fieldset>
    </form>
    <pre class="live mono">f.value: {{ f.value | json }}</pre>
    <p class="note">The address group:</p>
    <app-state-table [control]="address.control" />
  `,
})
export class CheckoutForm {
  readonly ngForm = viewChild.required(NgForm);
}
