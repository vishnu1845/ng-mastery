import { Component, input, model, output } from '@angular/core';
import { FormCheckboxControl } from '@angular/forms/signals';

// A CUSTOM CONTROL WITHOUT CONTROLVALUEACCESSOR (Angular 22): a checked model, plus optional
// disabled input and touch output. formControl, formControlName, ngModel and formField all use it.
@Component({
  selector: 'app-toggle-switch',
  template: `
    <button
      type="button"
      role="switch"
      class="switch"
      [attr.aria-checked]="checked()"
      [disabled]="disabled()"
      (click)="checked.set(!checked())"
      (blur)="touch.emit()"
    >
      <span class="track"><span class="knob"></span></span>
      <ng-content />
    </button>
  `,
  styles: `
    .switch {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      padding: 0;
      border: 0;
      background: none;
      color: var(--text);
      font: inherit;
      font-size: var(--fs-sm);
      text-align: start;
      cursor: pointer;
    }
    .track {
      position: relative;
      flex: none;
      width: 2.5rem;
      height: 1.4rem;
      border: 1px solid var(--border);
      border-radius: var(--radius-pill);
      background: var(--raised);
    }
    .knob {
      position: absolute;
      top: 2px;
      left: 2px;
      width: 1rem;
      height: 1rem;
      border-radius: 50%;
      background: var(--text-muted);
      transition: transform var(--duration) var(--ease);
    }
    .switch[aria-checked='true'] .track {
      border-color: var(--accent);
      background: var(--accent);
    }
    .switch[aria-checked='true'] .knob {
      transform: translateX(1.1rem);
      background: var(--bg);
    }
    .switch:disabled {
      cursor: not-allowed;
      opacity: 0.5;
    }
  `,
})
export class ToggleSwitch implements FormCheckboxControl {
  readonly checked = model(false); // the only required part
  readonly disabled = input(false); // set by disable()/enable()
  readonly touch = output<void>(); // marks the control touched
}
