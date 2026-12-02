import { Component, viewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { AddressFields, AddressFieldsFixed } from './address-fields';

@Component({
  selector: 'app-parent-broken',
  imports: [FormsModule, AddressFields],
  template: `<form><input name="name" ngModel /><app-address-fields /></form>`,
})
export class ParentBroken {
  readonly ngForm = viewChild.required(NgForm);
}

@Component({
  selector: 'app-parent-fixed',
  imports: [FormsModule, AddressFieldsFixed],
  template: `<form><input name="name" ngModel /><app-address-fields-fixed /></form>`,
})
export class ParentFixed {
  readonly ngForm = viewChild.required(NgForm);
}
