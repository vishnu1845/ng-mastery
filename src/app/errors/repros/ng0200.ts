import { Component, createEnvironmentInjector, inject, Service, signal } from '@angular/core';
import {
  ControlValueAccessor,
  FormControl,
  NG_VALUE_ACCESSOR,
  NgControl,
  ReactiveFormsModule,
} from '@angular/forms';
import { render, ReproPair } from './repro';

// BROKEN: two services that inject each other
@Service()
class AuthStore {
  private readonly users = inject(UserStore);
}

@Service()
class UserStore {
  private readonly auth = inject(AuthStore);
}

// FIXED: both inject a third service
@Service()
class SessionStore {
  readonly userId = signal<number | null>(null);
}

@Service()
class AuthStoreFixed {
  private readonly session = inject(SessionStore);
}

@Service()
class UserStoreFixed {
  private readonly session = inject(SessionStore);
}

// CASE 2, BROKEN: a form control that provides NG_VALUE_ACCESSOR and injects NgControl
@Component({
  selector: 'app-guest-stepper',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: GuestStepper, multi: true }],
  template: '…',
})
class GuestStepper implements ControlValueAccessor {
  private readonly ngControl = inject(NgControl);
  writeValue(): void {
    // not needed for this example
  }
  registerOnChange(): void {
    // not needed for this example
  }
  registerOnTouched(): void {
    // not needed for this example
  }
}

@Component({
  selector: 'app-booking',
  imports: [ReactiveFormsModule, GuestStepper],
  template: '<app-guest-stepper [formControl]="guests" />',
})
class Booking {
  readonly guests = new FormControl(2);
}

// CASE 2, FIXED: no provider; the control hands itself to its NgControl
@Component({ selector: 'app-guest-stepper-fixed', template: '…' })
class GuestStepperFixed implements ControlValueAccessor {
  private readonly ngControl = inject(NgControl, { self: true, optional: true });
  constructor() {
    if (this.ngControl) this.ngControl.valueAccessor = this;
  }
  writeValue(): void {
    // not needed for this example
  }
  registerOnChange(): void {
    // not needed for this example
  }
  registerOnTouched(): void {
    // not needed for this example
  }
}

@Component({
  selector: 'app-booking-fixed',
  imports: [ReactiveFormsModule, GuestStepperFixed],
  template: '<app-guest-stepper-fixed [formControl]="guests" />',
})
class BookingFixed {
  readonly guests = new FormControl(2);
}

// A child injector keeps these instances out of the app's root injector
export default [
  {
    broken: (env) => {
      const injector = createEnvironmentInjector([AuthStore, UserStore], env);
      try {
        injector.get(AuthStore);
      } finally {
        injector.destroy();
      }
    },
    fixed: (env) => {
      const injector = createEnvironmentInjector(
        [SessionStore, AuthStoreFixed, UserStoreFixed],
        env,
      );
      injector.get(AuthStoreFixed);
      injector.get(UserStoreFixed);
      injector.destroy();
    },
  },
  { broken: (env) => render(Booking, env), fixed: (env) => render(BookingFixed, env) },
] satisfies ReproPair[];
