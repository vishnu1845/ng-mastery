import { Component } from '@angular/core';
import { ControlContainer, FormsModule, NgForm } from '@angular/forms';

// BROKEN: inputs in a child component can't see the parent's form (@Host stops at the component)
@Component({
  selector: 'app-address-fields',
  imports: [FormsModule],
  template: `<input name="city" ngModel required />`,
})
export class AddressFields {}

// FIXED: hand the parent's form to this component's template
@Component({
  selector: 'app-address-fields-fixed',
  imports: [FormsModule],
  viewProviders: [{ provide: ControlContainer, useExisting: NgForm }],
  template: `<input name="city" ngModel required />`,
})
export class AddressFieldsFixed {}
