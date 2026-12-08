import { JsonPipe } from '@angular/common';
import { Component, inject, signal, viewChildren } from '@angular/core';
import {
  FormControlName,
  FormsModule,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { StateTable } from '../../32-template-driven-forms/_shared/state-table';
import { ToggleSwitch } from '../_controls/toggle-switch';

// THE MODEL-BASED SWITCH in a reactive form, with ngModel, and on its own
@Component({
  selector: 'app-settings-form',
  imports: [ReactiveFormsModule, FormsModule, JsonPipe, ToggleSwitch, StateTable],
  styleUrl: '../../32-template-driven-forms/_shared/form-parts.scss',
  template: `
    <form [formGroup]="form" class="form">
      <app-toggle-switch formControlName="newsletter">Newsletter</app-toggle-switch>
      <app-toggle-switch formControlName="terms"
        >I accept the terms (requiredTrue)</app-toggle-switch
      >
      <div class="form-actions">
        <button type="button" class="btn" (click)="toggleDisabled()">
          {{ form.controls.newsletter.disabled ? 'enable()' : 'disable()' }} newsletter
        </button>
        <button type="button" class="btn" (click)="form.controls.newsletter.setValue(true)">
          setValue(true)
        </button>
      </div>
    </form>
    <pre class="live mono">form.value: {{ form.value | json }}  valid: {{ form.valid }}</pre>
    <p class="note">The newsletter control:</p>
    <app-state-table [control]="form.controls.newsletter" />

    <app-toggle-switch [(ngModel)]="darkMode"
      >Dark mode ([(ngModel)] and a signal)</app-toggle-switch
    >
    <app-toggle-switch [(checked)]="sounds"
      >Sounds ([(checked)], no forms at all)</app-toggle-switch
    >
    <p class="note mono">darkMode(): {{ darkMode() }} · sounds(): {{ sounds() }}</p>
  `,
})
export class SettingsForm {
  private readonly fb = inject(NonNullableFormBuilder);
  readonly form = this.fb.group({
    newsletter: false,
    terms: [false, Validators.requiredTrue],
  });
  readonly directives = viewChildren(FormControlName);
  readonly darkMode = signal(true);
  readonly sounds = signal(false);

  toggleDisabled(): void {
    const newsletter = this.form.controls.newsletter;
    if (newsletter.disabled) newsletter.enable();
    else newsletter.disable();
  }
}
