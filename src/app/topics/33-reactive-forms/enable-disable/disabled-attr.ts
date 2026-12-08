import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

// THE WRONG WAY: a [disabled] binding on a reactive control
@Component({
  selector: 'app-disabled-attr',
  imports: [ReactiveFormsModule],
  template: `<input [formControl]="name" [disabled]="true" />`,
})
export class DisabledAttr {
  readonly name = new FormControl('Naruto');
}
