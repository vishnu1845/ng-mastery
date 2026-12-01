import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  BaseRouteReuseStrategy,
  DetachedRouteHandle,
  Route,
} from '@angular/router';

/**
 * Keeps pages marked with data: { keepAlive: true } alive when you leave them,
 * and puts the same instance back when you return.
 */
@Injectable()
export class KeepAliveStrategy extends BaseRouteReuseStrategy {
  private readonly stored = new Map<Route, DetachedRouteHandle>();

  // LEAVING: should this page be kept instead of destroyed?
  override shouldDetach(route: ActivatedRouteSnapshot): boolean {
    return route.data['keepAlive'] === true;
  }

  override store(route: ActivatedRouteSnapshot, handle: DetachedRouteHandle | null): void {
    if (handle) this.stored.set(route.routeConfig!, handle);
  }

  // COMING BACK: is there a kept instance to put back?
  override shouldAttach(route: ActivatedRouteSnapshot): boolean {
    return this.stored.has(route.routeConfig!);
  }

  override retrieve(route: ActivatedRouteSnapshot): DetachedRouteHandle | null {
    return this.stored.get(route.routeConfig!) ?? null;
  }
}
