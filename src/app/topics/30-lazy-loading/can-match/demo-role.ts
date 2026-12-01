import { Service, signal } from '@angular/core';

/** Who is "logged in" in the can-match demo. */
@Service()
export class DemoRole {
  readonly admin = signal(false);
}
