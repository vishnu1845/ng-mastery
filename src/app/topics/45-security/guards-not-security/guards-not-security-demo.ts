import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { Routes } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { inSandbox } from '../../28-routing-basics/_shared/sandbox';
import { loads, PAYROLL_MATCH_ROUTES, PAYROLL_ROUTES } from './payroll-routes';

const screenOf = (host: HTMLElement) =>
  [...host.querySelectorAll('h4, p')].map((element) => element.textContent).join(' / ');

/** Navigates a sandbox app to /payroll as `role` and reports where it ended up. */
async function visit(role: 'guest' | 'admin', routes: Routes = PAYROLL_ROUTES) {
  localStorage.setItem('demo_role', role);
  loads.count = 0;
  try {
    return await inSandbox(routes, async (app) => {
      await app.go('/payroll');
      return `url: ${app.router.url} · screen: "${screenOf(app.host)}" · page downloads: ${loads.count}`;
    });
  } finally {
    localStorage.removeItem('demo_role');
  }
}

/** A guard only shapes the UI. The code and the data must be protected by the server. */
@Component({
  imports: [CaseList],
  selector: 'app-guards-not-security-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
    '../_shared/security-lesson.scss',
  ],
  templateUrl: './guards-not-security-demo.html',
})
export default class GuardsNotSecurityDemo {
  private readonly http = inject(HttpClient);
  protected readonly role = signal<'guest' | 'admin'>('guest');
  protected readonly screen = signal('');

  protected async open(): Promise<void> {
    this.screen.set(await visit(this.role()));
  }

  protected async importPage(): Promise<void> {
    const page = (await import('./payroll-page')).default;
    this.screen.set(`import() gave ${page.name}, no guard asked`);
  }

  protected readonly cases: Case[] = [
    {
      code: "A guest: router.navigateByUrl('/payroll')",
      run: () => visit('guest'),
    },
    {
      code: "localStorage.setItem('demo_role', 'admin') in DevTools, then navigate",
      run: () => visit('admin'),
    },
    {
      code: "No router at all: await import('./payroll-page')",
      run: async () => {
        const page = (await import('./payroll-page')).default as unknown as {
          ɵcmp: { template: () => void };
        };
        return `downloaded: true · the salary is in the code: ${page.ɵcmp.template.toString().includes('9,000,000')}`;
      },
    },
    {
      code: 'The same guest with canMatch instead of canActivate',
      run: () => visit('guest', PAYROLL_MATCH_ROUTES),
    },
    {
      code: "The data: http.get('api/users?page=1&limit=3') as a guest, no guard involved",
      run: async () => {
        const users = await firstValueFrom(
          this.http.get<{ name: string }[]>('api/users?page=1&limit=3&delay=0'),
        );
        return `the API answered: ${users.length} users (${users.map((user) => user.name).join(', ')})`;
      },
    },
  ];
}
