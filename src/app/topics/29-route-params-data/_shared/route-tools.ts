import { ActivatedRouteSnapshot, Router } from '@angular/router';

/** The deepest route that is open now: the page on screen. */
export function deepest(router: Router): ActivatedRouteSnapshot {
  let route = router.routerState.snapshot.root;
  while (route.firstChild) route = route.firstChild;
  return route;
}

/** { id: '2' } → "{ id: '2' }", the way it would print in code. */
export function show(value: Record<string, unknown>): string {
  const entries = Object.entries(value).map(
    ([key, item]) => `${key}: ${JSON.stringify(item).replaceAll('"', "'")}`,
  );
  return entries.length ? `{ ${entries.join(', ')} }` : '{}';
}
