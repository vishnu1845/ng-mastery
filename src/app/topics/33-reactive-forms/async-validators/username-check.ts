import { inject, Service, signal } from '@angular/core';
import { AbstractControl, AsyncValidatorFn, ValidationErrors } from '@angular/forms';
import { defer, map, Observable, switchMap, timer } from 'rxjs';

/** A pretend server: counts each request when it is sent, answers 400 ms later. */
@Service()
export class UsernameServer {
  readonly requests = signal(0);
  private readonly taken = ['admin', 'naruto', 'goku'];

  isTaken(name: string): Observable<boolean> {
    return defer(() => {
      this.requests.update((n) => n + 1); // sent, even if the answer is never used
      return timer(400).pipe(map(() => this.taken.includes(name.toLowerCase())));
    });
  }
}

// AN ASYNC VALIDATOR FACTORY: inject the service here (in an injection context), use it later
export function usernameFree(): AsyncValidatorFn {
  const server = inject(UsernameServer);
  return (control: AbstractControl<string>): Observable<ValidationErrors | null> =>
    server
      .isTaken(control.value)
      .pipe(map((taken) => (taken ? { taken: 'That username is taken.' } : null)));
}

// THE SAME, DEBOUNCED: wait 300 ms first; a newer value cancels the wait, so no request is sent
export function usernameFreeDebounced(): AsyncValidatorFn {
  const server = inject(UsernameServer);
  return (control: AbstractControl<string>): Observable<ValidationErrors | null> =>
    timer(300).pipe(
      switchMap(() => server.isTaken(control.value)),
      map((taken) => (taken ? { taken: 'That username is taken.' } : null)),
    );
}
