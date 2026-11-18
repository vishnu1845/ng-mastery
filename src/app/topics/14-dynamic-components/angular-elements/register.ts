import { Injector } from '@angular/core';
import { createCustomElement } from '@angular/elements';
import { LikeBadge } from './like-badge';

export const LIKE_BADGE_TAG = 'mastery-like-badge';

/**
 * Registers <mastery-like-badge> with the browser. After this, the tag works anywhere:
 * plain HTML, document.createElement, React, Vue. Only in the browser: customElements
 * does not exist on the server.
 */
export function registerLikeBadge(injector: Injector): void {
  // A tag can be defined only once per page
  if (customElements.get(LIKE_BADGE_TAG)) return;
  customElements.define(LIKE_BADGE_TAG, createCustomElement(LikeBadge, { injector }));
}
