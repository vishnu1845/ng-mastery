import { Component, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { DEMO_JWT, payloadOf, withPayload } from './jwt';
import { localToken, SessionApi } from './session-api';

/** The demo cookies a script on this page can see in document.cookie. */
const scriptSees = () =>
  document.cookie
    .split(';')
    .map((part) => part.trim())
    .filter((part) => /^demo_/.test(part))
    .join('; ') || 'nothing';

/** Where to keep a login token: localStorage (scripts can read it) or an httpOnly cookie. */
@Component({
  imports: [CaseList],
  selector: 'app-jwt-storage-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
    '../_shared/security-lesson.scss',
  ],
  templateUrl: './jwt-storage-demo.html',
})
export default class JwtStorageDemo {
  private readonly session = inject(SessionApi);
  protected readonly stolen = signal('');
  protected readonly cookieView = signal('');

  protected saveToken(): void {
    localToken.save(DEMO_JWT);
    this.stolen.set('');
  }

  /** What an injected script does: read storage and send it away. */
  protected steal(): void {
    const token = localToken.read();
    this.stolen.set(
      token
        ? `stole ${token.slice(0, 24)}… → ${JSON.stringify(payloadOf(token))}`
        : 'nothing to steal',
    );
  }

  protected async login(): Promise<void> {
    await firstValueFrom(this.session.login());
    await this.readCookies();
  }

  protected async logout(): Promise<void> {
    await firstValueFrom(this.session.logout());
    localToken.clear();
    this.stolen.set('');
    await this.readCookies();
  }

  protected async readCookies(): Promise<void> {
    const { cookies } = await firstValueFrom(this.session.me());
    this.cookieView.set(
      `a script reads: ${scriptSees()} · the server got: ${cookies.join(', ') || 'nothing'}`,
    );
  }

  protected readonly cases: Case[] = [
    {
      code: "localStorage.setItem('access_token', jwt) · then any script: getItem()",
      run: () => {
        localToken.save(DEMO_JWT);
        const read = localToken.read();
        localToken.clear();
        return `read: ${read === DEMO_JWT} · ${read?.split('.').length} parts, ${read?.length} characters`;
      },
    },
    {
      code: 'atob() on the middle part of the JWT',
      run: () => JSON.stringify(payloadOf(DEMO_JWT)),
    },
    {
      code: "Change role to 'kage', keep the signature, decode again",
      run: () => {
        const forged = withPayload(DEMO_JWT, { ...payloadOf(DEMO_JWT), role: 'kage' });
        return `role: ${payloadOf(forged)['role']} · signature unchanged: ${forged.split('.')[2] === DEMO_JWT.split('.')[2]}`;
      },
    },
    {
      code: "document.cookie = 'demo_session=forged; HttpOnly; Path=/'",
      run: () => {
        document.cookie = 'demo_session=forged; HttpOnly; Path=/';
        const kept = document.cookie.includes('demo_session');
        return `the cookie exists after: ${kept}`;
      },
    },
    {
      code: 'Log in: the server sets demo_session (HttpOnly) and demo_theme',
      run: async () => {
        await firstValueFrom(this.session.login());
        const { cookies } = await firstValueFrom(this.session.me());
        return `document.cookie shows: ${scriptSees()} · the server got: ${cookies.join(', ')}`;
      },
    },
    {
      code: "An injected script after login: document.cookie, then fetch('/demo-session/me')",
      run: async () => {
        await firstValueFrom(this.session.login());
        const response = await fetch('/demo-session/me');
        const { cookies } = (await response.json()) as { cookies: string[] };
        return `can read the session: ${scriptSees().includes('demo_session')} · can use it while on the page: ${cookies.includes('demo_session')}`;
      },
    },
    {
      code: 'Log out: the server expires the cookies',
      run: async () => {
        await firstValueFrom(this.session.logout());
        const { cookies } = await firstValueFrom(this.session.me());
        return `the server got: ${cookies.join(', ') || 'nothing'}`;
      },
    },
  ];
}
