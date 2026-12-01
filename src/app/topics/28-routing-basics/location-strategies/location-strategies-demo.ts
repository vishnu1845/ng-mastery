import { DOCUMENT } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink, withHashLocation } from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { inSandbox, SandboxOptions } from '../_shared/sandbox';
import { HomePage } from '../_shared/sandbox-pages';

/** A page with one link, in the sandbox apps below. */
@Component({
  selector: 'app-link-page',
  imports: [RouterLink],
  template: '<a routerLink="/products/2">Product 2</a>',
})
class LinkPage {}

/** Renders the link, clicks it, and reports the href and the address bar. */
function clickTheLink(options: SandboxOptions): Promise<string> {
  const routes = [
    { path: '', component: LinkPage },
    { path: 'products/:id', component: HomePage },
  ];
  return inSandbox(
    routes,
    async (box) => {
      const link = box.host.querySelector('a')!;
      const href = link.getAttribute('href');
      link.click();
      await new Promise((done) => setTimeout(done, 50));
      const { pathname, hash } = box.address;
      return `href="${href}" · the address bar shows ${pathname || '/'}${hash}`;
    },
    options,
  );
}

/** Path URLs vs hash URLs, and what the base href does. */
@Component({
  imports: [CaseList],
  selector: 'app-location-strategies-demo',
  styleUrl: '../_shared/routing.scss',
  templateUrl: './location-strategies-demo.html',
})
export default class LocationStrategiesDemo {
  private readonly document = inject(DOCUMENT);

  protected readonly strategies: Case[] = [
    {
      code: 'provideRouter(routes)  // PathLocationStrategy\n<a routerLink="/products/2">',
      run: () => clickTheLink({}),
    },
    {
      code: 'provideRouter(routes, withHashLocation())\n<a routerLink="/products/2">',
      run: () => clickTheLink({ features: [withHashLocation()] }),
    },
    {
      code: '<base href="/shop/">  // or APP_BASE_HREF\n<a routerLink="/products/2">',
      run: () => clickTheLink({ baseHref: '/shop/' }),
    },
  ];

  protected readonly server: Case[] = [
    {
      code: "// this site: <base href> in index.html\ndocument.querySelector('base').getAttribute('href')",
      run: () => `"${this.document.querySelector('base')?.getAttribute('href')}"`,
    },
    {
      code: "// a deep link, typed in the address bar or reloaded\nfetch('/routing-basics/location-strategies')",
      run: async () => {
        const response = await fetch('/routing-basics/location-strategies');
        const html = await response.text();
        return `${response.status}, ${html.includes('<app-root') ? 'the app’s HTML' : 'other HTML'}: the server must know this URL`;
      },
    },
    {
      code: "// the part after # never reaches the server\nfetch('/demo-data/users.json#/products/2')",
      run: async () => {
        const response = await fetch('/demo-data/users.json#/products/2');
        return `${response.status}, the server was asked for ${new URL(response.url).pathname}`;
      },
    },
  ];
}
