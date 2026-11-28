import { inject, Service, signal } from '@angular/core';
import { InstanceIds } from '../_shared/instance-ids';

/** One instance for the whole app, created the first time something injects it. */
@Service()
export class LikeStore {
  readonly id = inject(InstanceIds).next('LikeStore');
  /** Seconds after the page loaded, when this instance was created. */
  readonly createdAfter = (performance.now() / 1000).toFixed(1);
  readonly likes = signal(0);
}
