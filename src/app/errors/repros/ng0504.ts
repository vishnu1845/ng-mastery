import { Component } from '@angular/core';
import { hydrate } from '@topics/40-ssr-hydration/_shared/hydration-sandbox';
import { ReproPair } from './repro';

@Component({ selector: 'app-clock', template: '<p>12:00</p>' })
class Clock {}

// BROKEN: ngSkipHydration on a plain <div>
@Component({
  selector: 'app-profile',
  template: '<div ngSkipHydration><p>12:00</p></div>',
})
class Profile {}

// FIXED: ngSkipHydration on a component host
@Component({
  selector: 'app-profile-fixed',
  imports: [Clock],
  template: '<app-clock ngSkipHydration />',
})
class ProfileFixed {}

export default [
  {
    broken: async () =>
      (
        await hydrate(Profile, { html: '<div ngskiphydration=""><p>12:00</p></div>', ngh: [{}] })
      ).destroy(),
    fixed: async () =>
      (
        await hydrate(ProfileFixed, {
          html: '<app-clock ngskiphydration=""><p>12:00</p></app-clock>',
          ngh: [{}],
        })
      ).destroy(),
  },
] satisfies ReproPair[];
