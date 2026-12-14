import { Component } from '@angular/core';
import { hydrate } from '@topics/40-ssr-hydration/_shared/hydration-sandbox';
import { ReproPair } from './repro';

/** What the server rendered for the card: a <p> first. */
const SERVER = { html: '<p class="name">Mikasa</p>', ngh: [{}] };

// BROKEN: the browser's template starts with a <div>
@Component({ selector: 'app-name-card', template: '<div class="name">Mikasa</div>' })
class NameCard {}

// FIXED: the same template on both sides
@Component({ selector: 'app-name-card-fixed', template: '<p class="name">Mikasa</p>' })
class NameCardFixed {}

export default [
  {
    broken: async () => (await hydrate(NameCard, SERVER)).destroy(),
    fixed: async () => (await hydrate(NameCardFixed, SERVER)).destroy(),
  },
] satisfies ReproPair[];
