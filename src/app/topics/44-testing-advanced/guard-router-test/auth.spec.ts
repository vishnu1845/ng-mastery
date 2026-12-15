import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { authGuard, KitchenPage, ROUTES, Session } from './auth';

describe('authGuard', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter(ROUTES)] }));

  it('sends a guest to /login', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/kitchen');

    expect(TestBed.inject(Session).user()).toBeNull();
    expect(harness.routeNativeElement?.textContent).toContain('Login');
  });

  it('lets a signed-in user in', async () => {
    TestBed.inject(Session).user.set('Sanji');
    const harness = await RouterTestingHarness.create();

    expect(await harness.navigateByUrl('/kitchen', KitchenPage)).toBeInstanceOf(KitchenPage);
  });

  it('can be called as a plain function', () => {
    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );

    expect((result as UrlTree).toString()).toBe('/login');
  });
});
