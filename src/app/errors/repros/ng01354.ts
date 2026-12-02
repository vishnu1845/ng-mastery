import { Component } from '@angular/core';
import { ControlContainer, FormsModule, NgForm } from '@angular/forms';
import { render, ReproPair } from './repro';

// BROKEN: the child's ngModel can't see the parent's form
@Component({
  selector: 'app-address-fields',
  imports: [FormsModule],
  template: '<input name="city" ngModel required />',
})
class AddressFields {}

@Component({
  selector: 'app-checkout',
  imports: [FormsModule, AddressFields],
  template: '<form><input name="name" ngModel /><app-address-fields /></form>',
})
class Checkout {}

// FIXED: the child hands the parent's form to its template
@Component({
  selector: 'app-address-fields-fixed',
  imports: [FormsModule],
  viewProviders: [{ provide: ControlContainer, useExisting: NgForm }],
  template: '<input name="city" ngModel required />',
})
class AddressFieldsFixed {}

@Component({
  selector: 'app-checkout-fixed',
  imports: [FormsModule, AddressFieldsFixed],
  template: '<form><input name="name" ngModel /><app-address-fields-fixed /></form>',
})
class CheckoutFixed {}

export default [
  { broken: (env) => render(Checkout, env), fixed: (env) => render(CheckoutFixed, env) },
] satisfies ReproPair[];
