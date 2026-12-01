import { Component } from '@angular/core';
import { RouteReuseStrategy } from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { inSandbox } from '../../28-routing-basics/_shared/sandbox';
import { HomePage } from '../../28-routing-basics/_shared/sandbox-pages';
import { KeepAliveStrategy } from './keep-alive-strategy';

let lists = 0;

/** A list page with a search box, in the test apps. */
@Component({
  selector: 'app-list-page',
  template: '<p>List #{{ instance }}</p><input aria-label="Search" />',
})
class ListPage {
  protected readonly instance = ++lists;
}

/** Types in the list's search box, opens another page, comes back, and reports. */
function listRoundTrip(keepAlive: boolean): Promise<string> {
  lists = 0;
  return inSandbox(
    [
      { path: 'list', component: ListPage, data: { keepAlive: true } },
      { path: 'item', component: HomePage },
    ],
    async (box) => {
      await box.go('/list');
      box.host.querySelector('input')!.value = 'phone';
      await box.go('/item');
      await box.go('/list');
      const shown = box.host.querySelector('p')?.textContent;
      const typed = box.host.querySelector('input')?.value;
      return `back on the list: "${shown}", search box "${typed}", lists created: ${lists}`;
    },
    keepAlive ? { providers: [{ provide: RouteReuseStrategy, useClass: KeepAliveStrategy }] } : {},
  );
}

/** Keeping a page alive between visits with a RouteReuseStrategy. */
@Component({
  imports: [CaseList],
  selector: 'app-route-reuse-demo',
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
  templateUrl: './route-reuse-demo.html',
})
export default class RouteReuseDemo {
  protected readonly cases: Case[] = [
    {
      code: '// the default RouteReuseStrategy\n/list → type "phone" → /item → /list',
      run: () => listRoundTrip(false),
    },
    {
      code: '{ provide: RouteReuseStrategy, useClass: KeepAliveStrategy }\n/list → type "phone" → /item → /list',
      run: () => listRoundTrip(true),
    },
  ];
}
