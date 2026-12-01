import { Component, input } from '@angular/core';
import {
  RouterFeatures,
  RouterLink,
  RouterOutlet,
  Routes,
  withComponentInputBinding,
} from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { MiniBrowser } from '../../28-routing-basics/_shared/mini-browser';
import { inSandbox } from '../../28-routing-basics/_shared/sandbox';

/** A page in the test apps: shows its two inputs. */
@Component({
  selector: 'app-item-page',
  template: 'id={{ show(id()) }} tab={{ show(tab()) }}',
})
class ItemPage {
  readonly id = input('none');
  readonly tab = input('none');

  protected show(value: string | undefined): string {
    return value === undefined ? 'undefined' : `"${value}"`;
  }
}

const itemRoutes: Routes = [{ path: 'items/:id', component: ItemPage, data: { tab: 'from data' } }];

/** Opens a URL in a test app with these router features, and shows what the inputs got. */
function inputsAfter(
  url: string,
  features: RouterFeatures[],
  routes = itemRoutes,
): Promise<string> {
  return inSandbox(
    routes,
    async (box) => {
      await box.go(url);
      return box.host.querySelector('app-item-page')?.textContent ?? '';
    },
    { features },
  );
}

/** Route params, query params and data, straight into input(). */
@Component({
  imports: [RouterLink, RouterOutlet, MiniBrowser, CaseList],
  selector: 'app-input-binding-demo',
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
  templateUrl: './input-binding-demo.html',
})
export default class InputBindingDemo {
  protected readonly cases: Case[] = [
    {
      code: 'provideRouter(routes)  // no withComponentInputBinding()\nURL: /items/7?tab=specs',
      run: () =>
        inputsAfter('/items/7?tab=specs', [], [{ path: 'items/:id', component: ItemPage }]),
    },
    {
      code: 'provideRouter(routes, withComponentInputBinding())\nURL: /items/7?tab=specs',
      run: () =>
        inputsAfter(
          '/items/7?tab=specs',
          [withComponentInputBinding()],
          [{ path: 'items/:id', component: ItemPage }],
        ),
    },
    {
      code: "// the same name in the query, the path and data: { tab: 'from data' }\nURL: /items/7?tab=specs&id=99",
      run: () => inputsAfter('/items/7?tab=specs&id=99', [withComponentInputBinding()]),
    },
    {
      code: 'withComponentInputBinding({ queryParams: false })\nURL: /items/7?tab=specs',
      run: () =>
        inputsAfter(
          '/items/7?tab=specs',
          [withComponentInputBinding({ queryParams: false })],
          [{ path: 'items/:id', component: ItemPage }],
        ),
    },
    {
      code: "withComponentInputBinding({ unmatchedInputBehavior: 'undefinedIfStale' })\nURL: /items/7",
      run: () =>
        inputsAfter(
          '/items/7',
          [withComponentInputBinding({ unmatchedInputBehavior: 'undefinedIfStale' })],
          [{ path: 'items/:id', component: ItemPage }],
        ),
    },
  ];
}
