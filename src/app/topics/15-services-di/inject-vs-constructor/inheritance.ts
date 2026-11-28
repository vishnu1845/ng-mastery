import { Directive, inject } from '@angular/core';
import { InstanceIds } from '../_shared/instance-ids';
import { GreetingStore } from './greeting-store';

// INHERITANCE WITH inject(): the subclass writes no constructor at all
@Directive()
export abstract class TrackedCard {
  protected readonly store = inject(GreetingStore);
  protected readonly ids = inject(InstanceIds);
}

@Directive()
export class ProfileCard extends TrackedCard {}

// INHERITANCE WITH CONSTRUCTOR INJECTION: every subclass repeats the parent's
// parameters and passes them to super(), and must change when the parent does
/* eslint-disable @angular-eslint/prefer-inject -- the old way, shown on purpose */
@Directive()
export abstract class OldTrackedCard {
  constructor(
    protected readonly store: GreetingStore,
    protected readonly ids: InstanceIds,
  ) {}
}

@Directive()
export class OldProfileCard extends OldTrackedCard {
  constructor(store: GreetingStore, ids: InstanceIds) {
    super(store, ids);
  }
}
/* eslint-enable @angular-eslint/prefer-inject */
