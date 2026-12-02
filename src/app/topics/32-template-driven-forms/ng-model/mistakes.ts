import { Component, viewChild, viewChildren } from '@angular/core';
import { FormsModule, NgForm, NgModel } from '@angular/forms';

// BROKEN: ngModel inside a form without a name
@Component({
  selector: 'app-no-name',
  imports: [FormsModule],
  template: `<form><input ngModel /></form>`,
})
export class NoName {
  readonly ngForm = viewChild.required(NgForm);
}

// SURPRISE: two inputs with the same name share one FormControl
@Component({
  selector: 'app-same-name',
  imports: [FormsModule],
  template: `<form><input id="a" name="city" ngModel /><input id="b" name="city" ngModel /></form>`,
})
export class SameName {
  readonly ngForm = viewChild.required(NgForm);
  readonly models = viewChildren(NgModel);
}

// FINE: ngModel outside any form needs no name
@Component({
  selector: 'app-no-form',
  imports: [FormsModule],
  template: `<input [(ngModel)]="city" />`,
})
export class NoForm {
  city = 'Pune';
}
