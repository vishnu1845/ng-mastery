import { Component } from '@angular/core';
import { RouterLink, RouterOutlet, Routes } from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { MiniBrowser } from '../../28-routing-basics/_shared/mini-browser';
import { inSandbox } from '../../28-routing-basics/_shared/sandbox';
import { HomePage } from '../../28-routing-basics/_shared/sandbox-pages';
import { deepest, show } from '../_shared/route-tools';

const userRoutes: Routes = [
  { path: 'users/:id', component: HomePage },
  { path: 'users/:id/posts/:postId', component: HomePage },
];

/** Opens a URL in a test app and returns the params of the page it lands on. */
function paramsOf(url: string): Promise<string> {
  return inSandbox(userRoutes, async (box) => {
    await box.go(url);
    return `params ${show(deepest(box.router).params)}`;
  });
}

/** One route, many URLs: the part after "users/" becomes the id. */
@Component({
  imports: [RouterLink, RouterOutlet, MiniBrowser, CaseList],
  selector: 'app-path-params-demo',
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
  templateUrl: './path-params-demo.html',
})
export default class PathParamsDemo {
  protected readonly ids = ['1', '2', '3', 'abc'];

  protected readonly cases: Case[] = [
    { code: "router.navigateByUrl('/users/2/posts/7')", run: () => paramsOf('/users/2/posts/7') },
    { code: "router.navigateByUrl('/users/a%20b')", run: () => paramsOf('/users/a%20b') },
    {
      code: "router.navigateByUrl('/users/2;tab=posts')  // matrix param",
      run: () => paramsOf('/users/2;tab=posts'),
    },
    { code: "router.navigateByUrl('/users')  // no id", run: () => paramsOf('/users') },
  ];
}
