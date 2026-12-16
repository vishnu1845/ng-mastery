import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormGroup, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FieldErrors } from '@shared/forms/field-errors';
import { firstValueFrom } from 'rxjs';
import { errorText } from '../_shared/scenario-api';

type StepKey = 'account' | 'address' | 'plan';

/** Three steps, one FormGroup each, inside one form: one value, one submit. */
@Component({
  selector: 'app-signup-wizard',
  imports: [FieldErrors, ReactiveFormsModule],
  template: `
    <ol class="stepper">
      @for (item of steps; track item.key; let index = $index) {
        <li>
          <button
            type="button"
            class="btn-ghost"
            [attr.aria-current]="index === step() ? 'step' : null"
            [disabled]="!canOpen(index)"
            (click)="goTo(index)"
          >
            {{ index + 1 }}. {{ item.title }}
          </button>
        </li>
      }
    </ol>
    @if (result()) {
      <p class="text-success result" role="status">{{ result() }}</p>
    } @else {
      <form class="form" [formGroup]="form" (ngSubmit)="submit()">
        @switch (steps[step()].key) {
          @case ('account') {
            <fieldset class="form-group" formGroupName="account">
              <legend>Account</legend>
              <div class="field">
                <label for="wiz-name">Name</label>
                <input id="wiz-name" formControlName="name" autocomplete="name" />
                <app-field-errors
                  [errors]="form.controls.account.controls.name.errors"
                  [show]="form.controls.account.controls.name.touched"
                  label="Name"
                />
              </div>
              <div class="field">
                <label for="wiz-email">Email</label>
                <input id="wiz-email" type="email" formControlName="email" autocomplete="email" />
                <app-field-errors
                  [errors]="form.controls.account.controls.email.errors"
                  [show]="form.controls.account.controls.email.touched"
                  label="Email"
                />
              </div>
            </fieldset>
          }
          @case ('address') {
            <fieldset class="form-group" formGroupName="address">
              <legend>Address</legend>
              <div class="field">
                <label for="wiz-city">City</label>
                <input id="wiz-city" formControlName="city" autocomplete="address-level2" />
                <app-field-errors
                  [errors]="form.controls.address.controls.city.errors"
                  [show]="form.controls.address.controls.city.touched"
                  label="City"
                />
              </div>
              <div class="field">
                <label for="wiz-pin">PIN code</label>
                <input
                  id="wiz-pin"
                  formControlName="pin"
                  inputmode="numeric"
                  autocomplete="postal-code"
                />
                <app-field-errors
                  [errors]="form.controls.address.controls.pin.errors"
                  [show]="form.controls.address.controls.pin.touched"
                  label="PIN code"
                />
              </div>
            </fieldset>
          }
          @case ('plan') {
            <fieldset class="form-group" formGroupName="plan">
              <legend>Plan</legend>
              <div class="field">
                <label for="wiz-plan">Plan</label>
                <select id="wiz-plan" formControlName="plan">
                  <option value="free">free</option>
                  <option value="pro">pro</option>
                </select>
              </div>
              <label class="row">
                <input id="wiz-terms" type="checkbox" formControlName="terms" /> I accept the terms
              </label>
              <app-field-errors
                [errors]="form.controls.plan.controls.terms.errors"
                [show]="form.controls.plan.controls.terms.touched"
                label="Accepting the terms"
              />
            </fieldset>
            <p class="muted summary">{{ summary() }}</p>
          }
        }
        @if (error()) {
          <p class="text-danger" role="alert">{{ error() }}</p>
        }
        <div class="form-actions">
          <button type="button" class="btn-ghost back" [disabled]="step() === 0" (click)="back()">
            Back
          </button>
          @if (step() < steps.length - 1) {
            <button type="button" class="btn-primary next" (click)="next()">Next</button>
          } @else {
            <button type="submit" class="btn-primary" [disabled]="saving()">Create account</button>
          }
        </div>
      </form>
    }
  `,
  styles: `
    .stepper {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
      margin: 0 0 var(--space-3);
      padding: 0;
      list-style: none;
    }
    [aria-current='step'] {
      border-color: var(--accent);
      color: var(--accent);
    }
  `,
})
export class SignupWizard {
  private readonly http = inject(HttpClient);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly form = this.fb.group({
    account: this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
    }),
    address: this.fb.group({
      city: ['', Validators.required],
      pin: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
    }),
    plan: this.fb.group({
      plan: ['pro'],
      terms: [false, Validators.requiredTrue],
    }),
  });

  readonly steps: { key: StepKey; title: string }[] = [
    { key: 'account', title: 'Account' },
    { key: 'address', title: 'Address' },
    { key: 'plan', title: 'Plan' },
  ];
  readonly step = signal(0);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly result = signal('');

  private group(index: number): FormGroup {
    return this.form.controls[this.steps[index].key];
  }

  /** A step opens only when every step before it is valid. */
  canOpen(index: number): boolean {
    return this.steps.slice(0, index).every((_, before) => this.group(before).valid);
  }

  next(): void {
    const current = this.group(this.step());
    if (current.invalid) {
      current.markAllAsTouched(); // show this step's errors, stay here
      return;
    }
    this.step.update((step) => step + 1);
  }

  /** Back never validates: the values stay in the form. */
  back(): void {
    this.step.update((step) => Math.max(0, step - 1));
  }

  goTo(index: number): void {
    if (this.canOpen(index)) this.step.set(index);
  }

  protected summary(): string {
    const { account, address, plan } = this.form.getRawValue();
    return `${account.name} · ${account.email} · ${address.city} ${address.pin} · ${plan.plan}`;
  }

  async submit(): Promise<void> {
    const broken = this.steps.findIndex((_, index) => this.group(index).invalid);
    if (broken !== -1) {
      this.group(broken).markAllAsTouched();
      this.step.set(broken); // take the user to the first step with a problem
      return;
    }
    const { account, address, plan } = this.form.getRawValue();
    this.saving.set(true);
    try {
      const user = await firstValueFrom(
        this.http.post<{ id: number }>('api/users', { ...account, ...address, plan: plan.plan }),
      );
      this.result.set(`Account created: user ${user.id}`);
    } catch (error) {
      this.error.set(errorText(error));
    } finally {
      this.saving.set(false);
    }
  }
}
