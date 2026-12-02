import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet, Routes } from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { MiniBrowser } from '../../28-routing-basics/_shared/mini-browser';
import { inSandbox } from '../../28-routing-basics/_shared/sandbox';
import { HomePage, ShopPage } from '../../28-routing-basics/_shared/sandbox-pages';
import { FeatureFlags } from './feature-flags';

/**
 * Opens /admin three times in a test app: not allowed, allowed, not allowed again.
 * Reports what each visit showed and how often the guard ran.
 */
function threeVisits(guard: 'canLoad' | 'canMatch'): Promise<string> {
  let allowed = false;
  let runs = 0;
  const check = () => {
    runs++;
    return allowed;
  };
  const routes: Routes = [
    { path: '', component: HomePage },
    {
      path: 'admin',
      [guard]: [check],
      loadChildren: () => Promise.resolve([{ path: '', component: ShopPage }]),
    },
    { path: '**', redirectTo: '' },
  ];
  return inSandbox(routes, async (box) => {
    const shown: string[] = [];
    for (const permission of [false, true, false]) {
      allowed = permission;
      await box.go('/').catch(() => false);
      await box.go('/admin').catch(() => false);
      shown.push(
        `${permission ? 'allowed' : 'not allowed'}: ${box.host.textContent?.includes('Shop') ? 'admin' : 'home'}`,
      );
    }
    return `${shown.join(' · ')} · guard ran ${runs} time(s)`;
  });
}

/** Feature flags with canMatch, and why canLoad was replaced. */
@Component({
  imports: [RouterLink, RouterOutlet, MiniBrowser, CaseList],
  selector: 'app-can-match-demo',
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
  templateUrl: './can-match-demo.html',
})
export default class CanMatchDemo {
  protected readonly flags = inject(FeatureFlags);

  constructor() {
    this.flags.newCheckout.set(false);
  }

  protected readonly cases: Case[] = [
    {
      code: "{ path: 'admin', loadChildren: …, canLoad: [check] }  // deprecated",
      run: () => threeVisits('canLoad'),
    },
    {
      code: "{ path: 'admin', loadChildren: …, canMatch: [check] }",
      run: () => threeVisits('canMatch'),
    },
  ];
}
