import { Component } from '@angular/core';
import { RunGuardsAndResolvers } from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { inSandbox } from '../../28-routing-basics/_shared/sandbox';
import { HomePage } from '../../28-routing-basics/_shared/sandbox-pages';

const URLS = [
  '/users/1',
  '/users/1?tab=posts',
  '/users/2',
  '/users/2;mode=edit',
  '/users/2;mode=edit#top',
];

/** Visits URLS with this policy on 'users/:id', and lists after which ones the resolver ran. */
function resolverRuns(policy?: RunGuardsAndResolvers): Promise<string> {
  const ranFor: string[] = [];
  const routes = [
    {
      path: 'users/:id',
      component: HomePage,
      ...(policy ? { runGuardsAndResolvers: policy } : {}),
      resolve: {
        user: () => {
          ranFor.push('');
          return true;
        },
      },
    },
  ];
  return inSandbox(routes, async (box) => {
    const marks: string[] = [];
    for (const url of URLS) {
      const before = ranFor.length;
      await box.go(url);
      marks.push(`${url} ${ranFor.length > before ? '✓' : '·'}`);
    }
    return `${marks.join(', ')} (${ranFor.length} runs)`;
  });
}

/** When guards and resolvers run again on a route that stays open. */
@Component({
  imports: [CaseList],
  selector: 'app-run-guards-resolvers-demo',
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
  templateUrl: './run-guards-resolvers-demo.html',
})
export default class RunGuardsResolversDemo {
  protected readonly cases: Case[] = [
    { code: "// default ('paramsChange')", run: () => resolverRuns() },
    {
      code: "runGuardsAndResolvers: 'pathParamsChange'",
      run: () => resolverRuns('pathParamsChange'),
    },
    {
      code: "runGuardsAndResolvers: 'paramsOrQueryParamsChange'",
      run: () => resolverRuns('paramsOrQueryParamsChange'),
    },
    { code: "runGuardsAndResolvers: 'always'", run: () => resolverRuns('always') },
    {
      code: "runGuardsAndResolvers: (from, to) => from.queryParamMap.get('tab') !== to.queryParamMap.get('tab')",
      run: () =>
        resolverRuns((from, to) => from.queryParamMap.get('tab') !== to.queryParamMap.get('tab')),
    },
  ];
}
