import { Component, inject } from '@angular/core';
import { ActivatedRoute, Routes, withRouterConfig } from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { MiniBrowser } from '../../28-routing-basics/_shared/mini-browser';
import { inSandbox } from '../../28-routing-basics/_shared/sandbox';
import { HomePage, ShopPage } from '../../28-routing-basics/_shared/sandbox-pages';
import { RouterLink, RouterOutlet } from '@angular/router';
import { deepest, show } from '../_shared/route-tools';

/** users/:id with a 'posts' child (own path) and an '' child (empty path). */
const routes = (): Routes => [
  {
    path: 'users/:id',
    component: ShopPage,
    data: { section: 'users' },
    children: [
      { path: '', component: HomePage },
      { path: 'posts', component: HomePage },
    ],
  },
];

/** Opens a URL with an inheritance strategy, and shows the page's own params and data. */
function seenBy(url: string, strategy?: 'emptyOnly' | 'always'): Promise<string> {
  return inSandbox(
    routes(),
    async (box) => {
      await box.go(url);
      const page = deepest(box.router);
      return `params ${show(page.params)} · data ${show(page.data)}`;
    },
    { features: strategy ? [withRouterConfig({ paramsInheritanceStrategy: strategy })] : [] },
  );
}

/** Which params and data a child route sees from its parents. */
@Component({
  imports: [RouterLink, RouterOutlet, MiniBrowser, CaseList],
  selector: 'app-params-inheritance-demo',
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
  templateUrl: './params-inheritance-demo.html',
})
export default class ParamsInheritanceDemo {
  // THIS LESSON'S ROUTE: what it inherited from the topic route above it
  protected readonly lessonData = Object.keys(inject(ActivatedRoute).snapshot.data).join(', ');

  protected readonly cases: Case[] = [
    { code: '// Angular 22 default\nURL: /users/2/posts', run: () => seenBy('/users/2/posts') },
    {
      code: "withRouterConfig({ paramsInheritanceStrategy: 'emptyOnly' })  // before v22\nURL: /users/2/posts",
      run: () => seenBy('/users/2/posts', 'emptyOnly'),
    },
    {
      code: "withRouterConfig({ paramsInheritanceStrategy: 'emptyOnly' })\nURL: /users/2  // the '' child",
      run: () => seenBy('/users/2', 'emptyOnly'),
    },
  ];
}
