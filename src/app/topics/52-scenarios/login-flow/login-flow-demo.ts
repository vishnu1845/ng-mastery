import { HttpClient, withInterceptors } from '@angular/common/http';
import {
  afterNextRender,
  ApplicationRef,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { NavigationEnd } from '@angular/router';
import { filter, firstValueFrom } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { inSandbox, Sandbox, sandbox } from '../../28-routing-basics/_shared/sandbox';
import { wait } from '../../36-change-detection/_shared/zone-app';
import {
  errorText,
  requests,
  scenarioProviders,
  ScenarioServer,
  until,
} from '../_shared/scenario-api';
import { authInterceptor } from './auth-interceptor';
import { AUTH_ROUTES } from './auth-pages';
import { AuthStore } from './auth-store';

const providers = (delay?: number) =>
  scenarioProviders({ features: [withInterceptors([authInterceptor])], delay });

const text = (box: Sandbox, selector: string) =>
  box.host.querySelector(selector)?.textContent?.trim() ?? '(none)';

/** Types the password into the sandbox's login form, submits, and waits for the answer. */
async function signIn(box: Sandbox, password: string): Promise<void> {
  const input = box.host.querySelector<HTMLInputElement>('#login-password')!;
  input.value = password;
  input.dispatchEvent(new Event('input'));
  box.host.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
  await until(() => !box.router.url.startsWith('/login') || !!box.host.querySelector('.error'));
  await box.injector.get(ApplicationRef).whenStable();
}

/** What api/echo sends back: the request headers it saw. */
interface Echo {
  headers: Record<string, string | null>;
}

@Component({
  selector: 'app-login-flow-demo',
  imports: [CaseList],
  templateUrl: './login-flow-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class LoginFlowDemo {
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  protected readonly address = signal('/');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(async () => {
      const box = await sandbox(AUTH_ROUTES, { providers: providers(400) });
      this.stage().nativeElement.append(box.host);
      const events = box.router.events
        .pipe(filter((event) => event instanceof NavigationEnd))
        .subscribe(() => this.address.set(box.router.url));
      destroyRef.onDestroy(() => {
        events.unsubscribe();
        box.destroy();
      });
    });
  }

  private flow(run: (box: Sandbox, server: ScenarioServer) => Promise<string>): Promise<string> {
    return inSandbox(AUTH_ROUTES, (box) => run(box, box.injector.get(ScenarioServer)), {
      providers: providers(),
    });
  }

  protected readonly cases: Case[] = [
    {
      code: 'Signed out: open /account',
      run: () =>
        this.flow(async (box) => {
          await box.go('/account');
          return `URL: ${box.router.url}`;
        }),
    },
    {
      code: 'Sign in with a wrong password',
      run: () =>
        this.flow(async (box) => {
          await box.go('/login');
          await signIn(box, 'ramen');
          return `${text(box, '.error')} · URL: ${box.router.url}`;
        }),
    },
    {
      code: "Open /account, get sent to /login, sign in with 'angular'",
      run: () =>
        this.flow(async (box, server) => {
          await box.go('/account');
          await signIn(box, 'angular');
          await until(() => !!box.host.querySelector('.me'));
          return `URL: ${box.router.url} · ${text(box, 'p')} · ${text(box, '.me')} · ${requests(server)}`;
        }),
    },
    {
      code: 'Signed in: the interceptor on api/echo vs https://cdn.example/api/echo',
      run: () =>
        this.flow(async (box) => {
          await box.go('/login');
          await signIn(box, 'angular');
          const http = box.injector.get(HttpClient);
          const ours = await firstValueFrom(http.get<Echo>('api/echo'));
          const theirs = await firstValueFrom(http.get<Echo>('https://cdn.example/api/echo'));
          const header = (echo: Echo) =>
            echo.headers['Authorization']?.slice(0, 13) ?? 'no Authorization header';
          return `api/echo: ${header(ours)}… · cdn.example: ${header(theirs)}`;
        }),
    },
    {
      code: 'Signed in, click Log out, then open /account',
      run: () =>
        this.flow(async (box) => {
          await box.go('/login');
          await signIn(box, 'angular');
          box.host.querySelector<HTMLButtonElement>('.logout')!.click();
          await until(() => box.router.url === '/');
          await box.go('/account');
          return `URL: ${box.router.url} · token: ${box.injector.get(AuthStore).token()}`;
        }),
    },
    {
      code: 'A token that lives 1 second (?ttl=1): wait 1.2 s, then GET api/me',
      run: () =>
        this.flow(async (box) => {
          const http = box.injector.get(HttpClient);
          const auth = box.injector.get(AuthStore);
          const answer = await firstValueFrom(
            http.post<{ token: string }>('api/auth/login?ttl=1', {
              username: 'Naruto',
              password: 'angular',
            }),
          );
          auth.token.set(answer.token);
          await wait(1200);
          let result = '';
          try {
            await firstValueFrom(http.get('api/me'));
          } catch (error) {
            result = errorText(error);
          }
          return `${result} · signed in after the 401: ${auth.loggedIn()}`;
        }),
    },
    {
      code: 'An attacker link: /login?returnUrl=//evil.example',
      run: () =>
        this.flow(async (box) => {
          await box.go('/login?returnUrl=%2F%2Fevil.example');
          await signIn(box, 'angular');
          return `URL after sign-in: ${box.router.url}`;
        }),
    },
  ];
}
