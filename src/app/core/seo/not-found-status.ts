import { effect, inject, RESPONSE_INIT } from '@angular/core';

/**
 * In a page's injection context: an unknown /:param page (a glossary term, an error code or an
 * interview topic that doesn't exist) gets a real 404 status from the server, so search engines
 * don't index it. RESPONSE_INIT is null in the browser and while prerendering.
 */
export function notFoundStatus(missing: () => boolean): void {
  const response = inject(RESPONSE_INIT, { optional: true });
  if (!response) return;
  effect(() => {
    if (missing()) response.status = 404;
  });
}
