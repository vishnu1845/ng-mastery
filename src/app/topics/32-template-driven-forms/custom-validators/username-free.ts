import { Directive, inject, Service, signal } from '@angular/core';
import {
  AbstractControl,
  AsyncValidator,
  NG_ASYNC_VALIDATORS,
  ValidationErrors,
} from '@angular/forms';
import { map, Observable, timer } from 'rxjs';

/** A pretend server: answers after 500 ms, and counts the requests. */
@Service()
export class UsernameApi {
  readonly started = signal(0);
  readonly answered = signal(0);
  private readonly taken = ['admin', 'naruto', 'goku'];

  isTaken(name: string): Observable<boolean> {
    this.started.update((n) => n + 1);
    return timer(500).pipe(
      map(() => {
        this.answered.update((n) => n + 1);
        return this.taken.includes(name.toLowerCase());
      }),
    );
  }

  resetCounts(): void {
    this.started.set(0);
    this.answered.set(0);
  }
}

// AN ASYNC VALIDATOR DIRECTIVE: NG_ASYNC_VALIDATORS; return an Observable (or Promise) of errors
@Directive({
  selector: '[appUsernameFree]',
  providers: [{ provide: NG_ASYNC_VALIDATORS, useExisting: UsernameFree, multi: true }],
})
export class UsernameFree implements AsyncValidator {
  private readonly api = inject(UsernameApi);

  validate(control: AbstractControl<string | null>): Observable<ValidationErrors | null> {
    return this.api
      .isTaken(control.value ?? '')
      .pipe(map((taken) => (taken ? { taken: 'That username is taken.' } : null)));
  }
}
