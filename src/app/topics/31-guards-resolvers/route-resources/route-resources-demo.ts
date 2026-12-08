import { Component, input, resource } from '@angular/core';
import {
  nonBlocking,
  ResourceContext,
  Routes,
  withComponentInputBinding,
  withRouterResources,
} from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { inSandbox } from '../../28-routing-basics/_shared/sandbox';
import { HomePage } from '../../28-routing-basics/_shared/sandbox-pages';

const NAMES: Record<string, string> = { '1': 'Naruto', '2': 'Goku' };

/** A fake API: 300 ms per user. */
const loadName = (id: string) =>
  new Promise<string>((done) => setTimeout(() => done(NAMES[id] ?? 'nobody'), 300));

/** The page: shows what its `user` input received. */
@Component({ selector: 'app-user-page', template: '{{ describe() }}' })
class UserPage {
  readonly user = input<unknown>();

  protected describe(): string {
    const value = this.user();
    if (value && typeof value === 'object' && 'value' in value) {
      return `got a Resource, its value: ${(value as { value: () => unknown }).value() ?? 'undefined'}`;
    }
    return `got the value "${value}"`;
  }
}

/** A route whose `resources` load the user from :id, blocking or not. */
function userRoutes(blocking: boolean): Routes {
  const user = ({ params }: ResourceContext) =>
    resource({ params: () => params()['id'] as string, loader: ({ params: id }) => loadName(id) });
  return [
    { path: 'home', component: HomePage },
    {
      path: 'users/:id',
      component: UserPage,
      resources: (context) => ({ user: blocking ? user(context) : nonBlocking(user(context)) }),
    },
  ];
}

/** Opens /users/1 then /users/2, timing each navigation and reading the page. */
function openUsers(blocking: boolean): Promise<string> {
  return inSandbox(
    userRoutes(blocking),
    async (box) => {
      await box.go('/home');
      const steps: string[] = [];
      for (const url of ['/users/1', '/users/2']) {
        // time the navigation itself (box.go would also wait for the resource to settle)
        const started = performance.now();
        await box.router.navigateByUrl(url);
        const ms = Math.round((performance.now() - started) / 100) * 100;
        await new Promise((done) => setTimeout(done, 20)); // let the screen update
        const now = box.host.textContent;
        await new Promise((done) => setTimeout(done, 400));
        steps.push(`${url}: ~${ms} ms, the page ${now}; 400 ms later: ${box.host.textContent}`);
      }
      return steps.join(' · ');
    },
    { features: [withRouterResources(), withComponentInputBinding()] },
  );
}

/** Route resources (Angular 22.2, developer preview): resources that belong to a route. */
@Component({
  imports: [CaseList],
  selector: 'app-route-resources-demo',
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
  templateUrl: './route-resources-demo.html',
})
export default class RouteResourcesDemo {
  protected readonly cases: Case[] = [
    {
      code: "resources: ({ params }) => ({ user: resource({ params: () => params()['id'], loader }) })",
      run: () => openUsers(true),
    },
    {
      code: 'resources: ({ params }) => ({ user: nonBlocking(resource({ … })) })',
      run: () => openUsers(false),
    },
  ];
}
